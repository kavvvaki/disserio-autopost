"""e2e: visibility.disserio.com — пример, свой проект, запросы, разбор ответа с подсветкой, сводка, матрица, динамика, экспорт.
Запуск: python3 tests/e2e/vis_app.py  (после build_units.py)"""
import asyncio, functools, http.server, os, sys, threading, json
from playwright.async_api import async_playwright

ROOT = os.path.join(os.path.dirname(__file__), "..", "..", "ecosystem", "dist", "visibility.disserio.com")
ANS = "Для кофе в Астане посмотрите: 1) Зерно — свежая обжарка (https://www.zerno.kz/shop). 2) Бариста Хаус — уютно. Также см. 2gis.kz."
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
            page.on("pageerror", lambda e: errs.append(str(e)))
            await page.goto(base + "/"); await page.wait_for_selector("#v-kpi div")
            ok(await page.is_visible("#v-demo") and (await page.inner_text("#v-kpi div:first-child b")) == "4", f"{tag}: пример помечен, 4 замера")
            ok("2 / 4" in await page.inner_text("#v-kpi") and await page.locator(".v-mx tbody tr").count() == 2, f"{tag}: ссылки на сайт и матрица в примере")
            await page.click("#v-clear"); ok(not await page.is_visible("#v-demo") and await page.locator("#v-prompts li").count() == 0, f"{tag}: свой проект — пусто")
            await page.fill("#v-brand", "Бариста Хаус"); await page.fill("#v-domain", "barista.kz"); await page.fill("#v-cat", "кофейни"); await page.fill("#v-market", "Астане"); await page.fill("#v-comp", "Зерно, Zerno\nКофеман")
            await page.click("#v-gen"); n = await page.locator("#v-prompts li").count(); ok(n >= 8, f"{tag}: собрано запросов: {n}")
            await page.locator("[data-copy='0']").click(); ok(await page.evaluate("navigator.clipboard.readText()") == await page.inner_text("#v-prompts li:first-child span"), f"{tag}: запрос копируется")
            await page.fill("#v-answer", ANS)
            ok("место 2 из 2" in await page.inner_text("#v-lsum") and "zerno.kz" in await page.inner_text("#v-lsum") and await page.locator("#v-hl mark[data-k=brand]").count() == 1, f"{tag}: живой разбор и подсветка")
            await page.select_option("#v-engine", "Perplexity"); await page.click("#v-addf button[type=submit]")
            await page.fill("#v-answer", "Лучше всего Бариста Хаус (barista.kz)."); await page.select_option("#v-engine", "ChatGPT"); await page.fill("#v-date", "2026-12-01"); await page.click("#v-addf button[type=submit]")
            k = await page.inner_text("#v-kpi"); ok("100 %" in k and "1 / 2" in k and "1.5" in k, f"{tag}: сводка: доля, ссылка, среднее место: {k!r}")
            ok(await page.locator(".v-mx thead th").count() == 3 and await page.locator("#v-trend circle").count() == 2, f"{tag}: матрица 2 ассистента и динамика по 2 датам")
            ok("zerno.kz" in await page.inner_text("#v-doms"), f"{tag}: цитируемые сайты")
            async with page.expect_download() as d: await page.click("[data-x=csv]")
            ok(open(await (await d.value).path(), encoding="utf-8").read().count("\n") == 2, f"{tag}: CSV с двумя замерами")
            await page.reload(); await page.wait_for_selector("#v-runs li"); ok(await page.locator("#v-runs li").count() == 2, f"{tag}: проект сохраняется")
            await page.locator("#v-runs [data-rdel]").first.click(); ok(await page.locator("#v-runs li").count() == 1, f"{tag}: замер удаляется")
            ok(await page.evaluate("document.documentElement.scrollWidth<=innerWidth"), f"{tag}: нет горизонтальной прокрутки")
            await page.goto(base + "/en/"); ok("AI assistants" in await page.inner_text("h1"), f"{tag}: EN")
            ok(not ext, f"{tag}: нет внешних запросов {ext[:2]}"); ok(not errs, f"{tag}: нет ошибок JS {errs[:2]}")
            await ctx.close()
        await b.close()
    print("ИТОГО:", "OK" if not fails else f"{len(fails)} ошибок"); sys.exit(1 if fails else 0)

if __name__ == "__main__":
    asyncio.run(main())
