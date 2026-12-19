"""e2e: bots.disserio.com — шаблон, схема, чат-проверка с вводом и подстановкой, правка шага, ошибки сценария, экспорт кода (Python компилируется).
Запуск: python3 tests/e2e/bots_tools.py  (после build_units.py)"""
import asyncio, functools, http.server, os, sys, threading, ast, json, subprocess
from playwright.async_api import async_playwright

ROOT = os.path.join(os.path.dirname(__file__), "..", "..", "ecosystem", "dist", "bots.disserio.com")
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
            await ctx.route("**/cdn-cgi/trace", lambda r: r.fulfill(status=200, body="fl=1\nloc=KZ\n"))
            ext = []; ctx.on("request", lambda r: ext.append(r.url) if not r.url.startswith(base) and not r.url.startswith(("data:", "blob:", "about:")) else None)
            page = await ctx.new_page(); errs = []
            page.on("pageerror", lambda e: errs.append(str(e)))
            await page.goto(base + "/"); await page.wait_for_selector(".b-node")
            ok(await page.locator(".b-node").count() == 7 and await page.locator("#b-wires path").count() >= 7, f"{tag}: шаблон «Запись»: 7 шагов и связи")
            ok("Сценарий можно запускать".lower() in (await page.inner_text("#b-issues")).lower() or "Ошибок нет" in await page.inner_text("#b-issues"), f"{tag}: проверка — без ошибок")
            await page.click("[data-btn='Записаться']"); await page.fill("#b-say", "Айгерим"); await page.press("#b-say", "Enter")
            ok("Айгерим, оставьте телефон" in await page.inner_text("#b-chat"), f"{tag}: ввод имени и подстановка {{name}}")
            await page.fill("#b-say", "+7 700 000 0000"); await page.press("#b-say", "Enter"); await page.fill("#b-say", "завтра в 18"); await page.press("#b-say", "Enter")
            chat = await page.inner_text("#b-chat"); ok("+7 700 000 0000" in chat and "завтра в 18" in chat and "Администратору" in chat, f"{tag}: итог с телефоном и временем, заявка админу")
            # правка шага
            await page.click(".b-node[data-id=price]"); await page.fill("#e-text", "Стрижка — 5000 ₸"); await page.wait_for_timeout(500)
            await page.click("#b-restart"); await page.click("[data-btn='Цены']"); ok("5000 ₸" in await page.inner_text("#b-chat"), f"{tag}: правка видна в чате")
            # ошибка: кнопка без цели и пустая подпись
            await page.click("#e-addb"); await page.locator(".b-brow").last.locator("input").fill("")
            iss = await page.inner_text("#b-issues"); ok("без подписи" in iss, f"{tag}: ошибка — кнопка без подписи")
            await page.locator(".b-brow").last.locator("[data-del]").click(); await page.wait_for_timeout(100)
            # новый шаг
            await page.click(".b-node[data-id=addr]"); await page.click("#b-add"); await page.fill("#e-text", "Ждём вас!")
            ok(await page.locator(".b-node").count() == 8, f"{tag}: шаг добавлен и связан")
            # экспорт
            async with page.expect_download() as d: await page.click("[data-exp=py]")
            py = open(await (await d.value).path(), encoding="utf-8").read()
            try: ast.parse(py); okpy = True
            except SyntaxError: okpy = False
            ok(okpy and "Ждём вас!" in py and 'os.environ["BOT_TOKEN"]' in py, f"{tag}: bot.py — корректный Python со сценарием")
            async with page.expect_download() as d: await page.click("[data-exp=js]")
            jp = await (await d.value).path(); r = subprocess.run(["node", "--check", "--input-type=module"], input=open(jp).read(), capture_output=True, text=True)
            ok(r.returncode == 0, f"{tag}: worker.js — корректный JS {r.stderr[:80]}")
            async with page.expect_download() as d: await page.click("[data-exp=json]")
            sc = json.load(open(await (await d.value).path(), encoding="utf-8")); ok(len(sc["steps"]) == 8, f"{tag}: сценарий .json")
            await page.select_option("#b-tpl", "faq"); ok(await page.locator(".b-node").count() == 4, f"{tag}: шаблон FAQ")
            await page.reload(); await page.wait_for_selector(".b-node"); ok(await page.locator(".b-node").count() == 4, f"{tag}: сценарий сохраняется")
            ok(await page.evaluate("document.documentElement.scrollWidth<=innerWidth"), f"{tag}: нет горизонтальной прокрутки")
            await page.goto(base + "/en/"); await page.wait_for_selector(".b-node"); ok("From diagram" in await page.inner_text("h1") or "diagram" in await page.inner_text("h1"), f"{tag}: EN")
            ok(not ext, f"{tag}: нет внешних запросов {ext[:2]}"); ok(not errs, f"{tag}: нет ошибок JS {errs[:2]}")
            await ctx.close()
        await b.close()
    print("ИТОГО:", "OK" if not fails else f"{len(fails)} ошибок"); sys.exit(1 if fails else 0)

if __name__ == "__main__":
    asyncio.run(main())
