"""e2e: dev.disserio.com — палитра, инструменты, ошибки, адрес с инструментом, заявка; без сетевых запросов.
Запуск: python3 tests/e2e/dev_tools.py  (после build_units.py)"""
import asyncio, functools, http.server, json, os, sys, threading
from playwright.async_api import async_playwright

ROOT = os.path.join(os.path.dirname(__file__), "..", "..", "ecosystem", "dist", "dev.disserio.com")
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
            ctx = await b.new_context(viewport={"width": vw, "height": vh}, reduced_motion="reduce")
            await ctx.grant_permissions(["clipboard-read", "clipboard-write"])
            ext = []; sent = []
            ctx.on("request", lambda r: ext.append(r.url) if not r.url.startswith(base) and "supabase" not in r.url and not r.url.startswith(("data:", "blob:")) else None)
            async def rpc(route): sent.append(json.loads(route.request.post_data or "{}")); await route.fulfill(status=200, content_type="application/json", body="5")
            await ctx.route("**/rest/v1/rpc/disserio_submit_lead", rpc)
            page = await ctx.new_page(); errs = []
            page.on("pageerror", lambda e: errs.append(str(e)))
            out = lambda: page.inner_text("#d-out")
            await page.goto(base + "/"); await page.wait_for_function("document.querySelector('#d-out').textContent.length > 10")
            ok('"name": "Айгерим"' in await out(), f"{tag}: JSON по умолчанию отформатирован")
            await page.fill("#d-in", '{\n  "a": 1,\n  "b": }'); await page.wait_for_timeout(150)
            ok(await page.get_attribute("#d-status", "data-kind") == "err", f"{tag}: ошибка JSON в строке состояния")
            # палитра
            await page.keyboard.press("Control+k"); await page.fill("#d-pal-q", "yaml"); await page.keyboard.press("Enter")
            await page.wait_for_timeout(150); ok("service: api" in await out(), f"{tag}: палитра Ctrl+K → JSON↔YAML")
            await page.click("#d-swap"); await page.wait_for_timeout(150); ok('"replicas": 3' in await out(), f"{tag}: результат → вход меняет направление")
            await page.click("[data-tool=jwt]"); await page.wait_for_timeout(100); ok('"name": "Aigerim"' in await out(), f"{tag}: JWT расшифрован")
            await page.click("[data-tool=hash]"); await page.fill("#d-in", "abc"); await page.wait_for_timeout(200)
            h = (await out()).strip(); ok(h == "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad", f"{tag}: SHA-256 {h[:20]}")
            await page.click("[data-tool=regex]"); await page.wait_for_timeout(100); ok(await page.locator("#d-out mark").count() == 3, f"{tag}: regex подсвечивает 3 совпадения")
            await page.click("[data-tool=sql]"); await page.wait_for_timeout(150); ok((await out()).startswith("SELECT"), f"{tag}: SQL отформатирован")
            await page.click("[data-tool=diff]"); await page.wait_for_timeout(150); ok(await page.locator("#d-out .dl.add").count() >= 2, f"{tag}: diff показывает добавленное")
            await page.click("[data-tool=csv]"); await page.wait_for_timeout(150); ok('"city": "Шымкент; юг"' in await out(), f"{tag}: CSV с ; в кавычках")
            await page.click("[data-tool=cron]"); await page.wait_for_timeout(150); ok((await out()).count("\n") >= 8, f"{tag}: cron — ближайшие запуски")
            await page.click("[data-tool=uuid]"); await page.wait_for_timeout(100); ok(len((await out()).strip().split("\n")) == 5, f"{tag}: 5 UUID")
            # адрес с инструментом
            await page.goto(base + "/toolkit/#base"); await page.wait_for_timeout(200); ok("dec  65535" in await out(), f"{tag}: /toolkit/#base открывает инструмент")
            await page.goto(base + "/jwt/"); await page.wait_for_timeout(200); ok(await page.locator("[data-tool=jwt][aria-current]").count() == 1, f"{tag}: /jwt/ открывает JWT")
            ok(await page.evaluate("document.documentElement.scrollWidth<=innerWidth"), f"{tag}: нет горизонтальной прокрутки")
            f = page.locator("form[data-lead]")
            await f.locator("[name=contact]").fill("dev@example.com"); await f.locator("[name=message]").fill("Интеграция с 1С"); await f.locator("[name=consent]").check(); await f.locator("[type=submit]").click()
            await page.wait_for_selector(".k-done", timeout=5000); ok(sent and sent[0]["p_service"] == "dev-build", f"{tag}: заявка отправлена")
            ok(not ext, f"{tag}: нет внешних запросов {ext[:2]}")
            ok(not errs, f"{tag}: нет ошибок JS {errs[:2]}")
            await ctx.close()
        await b.close()
    print("ИТОГО:", "OK" if not fails else f"{len(fails)} ошибок"); sys.exit(1 if fails else 0)

asyncio.run(main())
