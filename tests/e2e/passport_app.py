"""e2e: passport.disserio.com — пример, паспорт и правка, журнал, заявки (авария → стоит → закрытие), план ТО и .ics, документы, QR-ссылка (/v/), CSV, резервная копия.
Запуск: python3 tests/e2e/passport_app.py  (после build_units.py)"""
import asyncio, functools, http.server, os, sys, threading, json
from playwright.async_api import async_playwright

ROOT = os.path.join(os.path.dirname(__file__), "..", "..", "ecosystem", "dist", "passport.disserio.com")
CSV = "Инв. №;Наименование;Место;Интервал ТО;Последнее ТО\nINV-777;Котёл водогрейный;Котельная;180;01.09.2026\nINV-00142;Насос (обновлён);Насосная;60;2026-11-01"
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
    open("/tmp/pp.csv", "w", encoding="utf-8").write(CSV); open("/tmp/pp-doc.txt", "w").write("manual")
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for vw, vh, tag in [(1440, 900, "desktop"), (390, 844, "mobile")]:
            ctx = await b.new_context(viewport={"width": vw, "height": vh}, reduced_motion="reduce", accept_downloads=True)
            await ctx.route("**/cdn-cgi/trace", lambda r: r.fulfill(status=200, body="fl=1\nloc=KZ\n"))
            ext = []; ctx.on("request", lambda r: ext.append(r.url) if not r.url.startswith(base) and not r.url.startswith(("data:", "blob:", "about:")) else None)
            page = await ctx.new_page(); errs = []
            page.on("pageerror", lambda e: errs.append(str(e))); page.on("dialog", lambda d: asyncio.ensure_future(d.accept()))
            await page.goto(base + "/"); await page.wait_for_selector("#pp-rows tr")
            ok(await page.locator("#pp-rows tr").count() == 6 and await page.is_visible("#pp-demo"), f"{tag}: пример — 6 единиц")
            ok(await page.inner_text("[data-k=down] b") == "1" and await page.inner_text("[data-k=open] b") == "1", f"{tag}: сводка: 1 стоит, 1 заявка")
            await page.fill("#pp-q", "компрессор"); ok(await page.locator("#pp-rows tr").count() == 1, f"{tag}: поиск"); await page.fill("#pp-q", "")
            await page.locator("#pp-rows tr", has_text="INV-00201").click(); await page.wait_for_selector("#pp-drawer:not([hidden])")
            ok("Компрессор" in await page.inner_text("#pp-dtitle"), f"{tag}: паспорт открыт")
            await page.click("[data-d=orders]"); await page.locator(".pp-close input").first.fill("заменён сальник"); await page.locator(".pp-close button").first.click()
            ok("Закрыта" in await page.inner_text("#pp-dbody") and await page.inner_text("[data-k=down] b") == "0", f"{tag}: заявка закрыта, оборудование снова работает")
            await page.click("[data-d=log]"); ok("заменён сальник" in await page.inner_text(".pp-log"), f"{tag}: закрытие попало в журнал")
            await page.fill("#pp-evf [name=text]", "Плановое ТО выполнено"); await page.select_option("#pp-evf [name=type]", "service"); await page.click("#pp-evf button")
            await page.click("[data-d=card]"); ok("через 30" in await page.inner_text(".pp-duebox") or "через 29" in await page.inner_text(".pp-duebox"), f"{tag}: ТО сдвинулось на интервал: {await page.inner_text('.pp-duebox')}")
            await page.fill("#pp-form [name=place]", "Компрессорная №2"); await page.click("#pp-form button[type=submit]")
            ok("Компрессорная №2" in await page.inner_text("#pp-rows"), f"{tag}: правка видна в таблице")
            await page.click("[data-d=orders]"); await page.fill("#pp-of [name=title]", "Сильный шум"); await page.select_option("#pp-of [name=priority]", "urgent"); await page.click("#pp-of button[type=submit]")
            ok(await page.inner_text("[data-k=down] b") == "1", f"{tag}: аварийная заявка → «стоит»")
            await page.click("[data-d=docs]"); await page.set_input_files("#pp-files", "/tmp/pp-doc.txt"); await page.wait_for_selector(".pp-docs li")
            async with page.expect_download() as d: await page.click("[data-dopen]")
            ok(open(await (await d.value).path()).read() == "manual", f"{tag}: документ сохранён и открывается")
            await page.click("[data-d=qr]"); href = await page.get_attribute("#pp-qlink", "href")
            ok("/v/#" in href and await page.locator(".pp-qrimg svg path").count() == 1, f"{tag}: QR со ссылкой на паспорт")
            await page.click("#pp-dclose")
            v = await ctx.new_page(); await v.goto(href); await v.wait_for_selector(".pp-vname")
            ok("Компрессор" in await v.inner_text(".pp-vname") and "Компрессорная №2" in await v.inner_text(".pp-vcard") and "заменён сальник" in await v.inner_text(".pp-log"), f"{tag}: паспорт по QR-ссылке без базы")
            await v.close()
            await page.click("[data-tab=plan]"); ok(await page.locator("#pp-plan .pp-order").count() >= 3, f"{tag}: план ТО на 90 дней")
            async with page.expect_download() as d: await page.click("#pp-ics")
            ok("BEGIN:VEVENT" in open(await (await d.value).path(), encoding="utf-8").read(), f"{tag}: план в .ics")
            await page.click("[data-tab=assets]"); await page.set_input_files("#pp-csv", "/tmp/pp.csv")
            await page.wait_for_function("document.querySelector('#pp-msg').textContent.length>0"); ok(await page.locator("#pp-rows tr").count() == 7 and "Насос (обновлён)" in await page.inner_text("#pp-rows"), f"{tag}: CSV: новая единица добавлена, INV-00142 обновлён (пример уже правили — он стал своим реестром)")
            await page.click(".pp-menu summary")
            async with page.expect_download() as d: await page.click("[data-x=json]")
            bk = json.load(open(await (await d.value).path(), encoding="utf-8")); ok(len(bk["assets"]) == 7, f"{tag}: резервная копия")
            await page.reload(); await page.wait_for_selector("#pp-rows tr"); ok(await page.locator("#pp-rows tr").count() == 7 and not await page.is_visible("#pp-demo"), f"{tag}: данные сохраняются")
            ok(await page.evaluate("document.documentElement.scrollWidth<=innerWidth"), f"{tag}: нет горизонтальной прокрутки")
            await page.goto(base + "/en/"); await page.wait_for_selector("#pp-rows tr"); ok("Equipment, maintenance" in await page.inner_text("h1"), f"{tag}: EN")
            ok(not ext, f"{tag}: нет внешних запросов {ext[:2]}"); ok(not errs, f"{tag}: нет ошибок JS {errs[:2]}")
            await ctx.close()
        await b.close()
    print("ИТОГО:", "OK" if not fails else f"{len(fails)} ошибок"); sys.exit(1 if fails else 0)

if __name__ == "__main__":
    asyncio.run(main())
