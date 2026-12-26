"""e2e: post.disserio.com — планер недели (добавление, перетаскивание, превью, лимиты, экспорт), месяц, хештеги, страница ссылок, UTM.
Запуск: python3 tests/e2e/post_tools.py  (после build_units.py)"""
import asyncio, functools, http.server, os, sys, threading
from playwright.async_api import async_playwright

ROOT = os.path.join(os.path.dirname(__file__), "..", "..", "ecosystem", "dist", "post.disserio.com")
fails = []


def ok(c, m):
    print(("PASS " if c else "FAIL ") + m)
    if not c: fails.append(m)


async def main():
    class Q(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Q, directory=ROOT)); port = srv.server_address[1]
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    base = f"http://127.0.0.1:{port}"
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for vw, vh, tag in [(1440, 900, "desktop"), (390, 844, "mobile")]:
            ctx = await b.new_context(viewport={"width": vw, "height": vh}, reduced_motion="reduce", accept_downloads=True)
            await ctx.grant_permissions(["clipboard-read", "clipboard-write"])
            await ctx.route("**/cdn-cgi/trace", lambda r: r.fulfill(status=200, body="fl=1\nloc=KZ\n"))
            ext = []; ctx.on("request", lambda r: ext.append(r.url) if not r.url.startswith(base) and not r.url.startswith(("data:", "blob:", "about:")) else None)
            page = await ctx.new_page(); errs = []
            # фиксируем воскресенье: пример поста ставится на «сегодня», в понедельник тест иначе видит 2 карточки
            await page.clock.set_fixed_time("2026-12-27T12:00:00")
            page.on("pageerror", lambda e: errs.append(str(e)))
            await page.goto(base + "/"); await page.wait_for_selector(".p-day-col")
            ok(await page.locator(".p-day-col").count() == 7, f"{tag}: 7 дней недели")
            ok(await page.locator(".p-card").count() == 1 and await page.is_visible("#p-edit"), f"{tag}: пример поста открыт в редакторе")
            # новый пост в понедельник
            await page.locator("[data-add]").first.click()
            await page.select_option("#e-net", "x"); await page.fill("#e-text", "Анонс " + "а" * 300)
            ok("is-bad" in (await page.get_attribute("#e-count", "class") or ""), f"{tag}: лимит X 280 превышен")
            await page.fill("#e-text", "Короткий пост для X https://example.com/" + "p" * 60 + " #запуск")
            cnt = await page.inner_text("#e-count"); ok("/ 280" in cnt and "is-bad" not in (await page.get_attribute("#e-count", "class") or ""), f"{tag}: ссылка считается как 23: {cnt}")
            ok(await page.get_attribute("#p-prev-frame", "data-net") == "x" and await page.locator(".pv-tag").count() == 1, f"{tag}: превью в рамке X с хештегом")
            ok(await page.locator(".p-day-col").first.locator(".p-card").count() == 1, f"{tag}: пост в понедельнике")
            if tag == "desktop":
                await page.evaluate("scrollTo(0, document.querySelector('#p-week').getBoundingClientRect().top + scrollY - 120)")
                await page.locator(".p-day-col").first.locator(".p-card").drag_to(page.locator(".p-day-col").nth(2))
                ok(await page.locator(".p-day-col").nth(2).locator(".p-card").count() == 1, "desktop: перетаскивание мышью на среду")
            # перенос: Alt+→ (на десктопе пост сначала перетащен мышью на среду)
            col = 2 if tag == "desktop" else 0
            await page.locator(".p-day-col").nth(col).locator(".p-card").focus(); await page.keyboard.press("Alt+ArrowRight")
            ok(await page.locator(".p-day-col").nth(col + 1).locator(".p-card").count() == 1, f"{tag}: перенос на день вперёд с клавиатуры")
            # экспорт
            async with page.expect_download() as d: await page.click("#p-ics")
            ics = open(await (await d.value).path(), encoding="utf-8").read()
            ok(ics.count("BEGIN:VEVENT") == 2 and "SUMMARY:[X]" in ics, f"{tag}: .ics с двумя событиями")
            await page.reload(); await page.wait_for_selector(".p-card"); ok(await page.locator(".p-card").count() == 2, f"{tag}: посты сохраняются")
            ok(await page.evaluate("document.documentElement.scrollWidth<=innerWidth"), f"{tag}: нет горизонтальной прокрутки страницы")
            # месяц
            await page.goto(base + "/calendar/"); await page.wait_for_selector(".p-mc")
            ok(await page.locator(".p-mc").count() == 42 and await page.locator(".p-dots i").count() >= 2, f"{tag}: месяц с метками постов")
            # хештеги
            await page.goto(base + "/hashtags/"); await page.fill("#h-words", "Цифровой паспорт, qr, qr")
            ok(await page.locator("#h-chips span").all_inner_texts() == ["#цифровойпаспорт", "#цифровой", "#паспорт", "#qr"], f"{tag}: хештеги без повторов")
            ok((await page.inner_text("#h-out")).endswith("#qr"), f"{tag}: подпись собрана")
            # ссылки
            await page.goto(base + "/link-in-bio/"); await page.fill("#b-links", "Сайт | https://a.kz\nПлохо | javascript:alert(1)")
            fr = page.frame_locator("#b-frame"); await fr.locator("a").first.wait_for(); await page.wait_for_timeout(300); ok(await fr.locator("a").count() == 1, f"{tag}: только http(s)-ссылки в превью")
            async with page.expect_download() as d: await page.click("#b-dl")
            ok("https://a.kz" in open(await (await d.value).path(), encoding="utf-8").read(), f"{tag}: index.html скачан")
            # UTM
            await page.goto(base + "/utm/"); await page.fill("#u-camp", "Зимняя Акция"); out = await page.inner_text("#u-out")
            ok("utm_source=instagram" in out and "utm_campaign=%D0%B7" in out, f"{tag}: UTM-ссылка собрана: {out[:70]}")
            await page.fill("#u-med", ""); ok("utm_medium" in await page.inner_text("#u-warn"), f"{tag}: нехватка метки показана")
            await page.fill("#u-url", "example"); ok(await page.inner_text("#u-out") == "", f"{tag}: неполный адрес не принят")
            await page.goto(base + "/en/"); await page.wait_for_selector(".p-day-col"); ok("Mon" in await page.inner_text(".p-week"), f"{tag}: EN-версия")
            ok(not ext, f"{tag}: нет внешних запросов {ext[:2]}"); ok(not errs, f"{tag}: нет ошибок JS {errs[:2]}")
            await ctx.close()
        await b.close()
    print("ИТОГО:", "OK" if not fails else f"{len(fails)} ошибок"); sys.exit(1 if fails else 0)

if __name__ == "__main__":
    asyncio.run(main())
