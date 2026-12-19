"""e2e: room.disserio.com — репетиция текстом (вопросы по материалу, таймер, разбор: темп, паразиты, пункты, сравнение попыток)
и голосом на тестовом микрофоне (микрофон не запрашивается до «Начать», индикатор, выключение, паузы по громкости).
Запуск: python3 tests/e2e/room_app.py  (после build_units.py)"""
import asyncio, functools, http.server, os, sys, threading
from playwright.async_api import async_playwright

ROOT = os.path.join(os.path.dirname(__file__), "..", "..", "ecosystem", "dist", "room.disserio.com")
MAT = "Цифровой паспорт оборудования упрощает обслуживание. Цифровой паспорт хранит историю ремонтов. Обслуживание по графику снижает простои."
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
        b = await p.chromium.launch(args=["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream", "--autoplay-policy=no-user-gesture-required"])
        for vw, vh, tag in [(1440, 900, "desktop"), (390, 844, "mobile")]:
            ctx = await b.new_context(viewport={"width": vw, "height": vh}, reduced_motion="reduce", accept_downloads=True)
            await ctx.grant_permissions(["microphone"])
            await ctx.add_init_script("window.__gum=0;const g=navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);navigator.mediaDevices.getUserMedia=(c)=>{window.__gum++;return g(c)}")
            await ctx.route("**/cdn-cgi/trace", lambda r: r.fulfill(status=200, body="fl=1\nloc=KZ\n"))
            ext = []; ctx.on("request", lambda r: ext.append(r.url) if not r.url.startswith(base) and not r.url.startswith(("data:", "blob:", "about:")) else None)
            page = await ctx.new_page(); errs = []
            page.on("pageerror", lambda e: errs.append(str(e)))
            await page.goto(base + "/"); await page.wait_for_selector("#r-form")
            await page.select_option("#r-count", "3"); await page.fill("#r-mat", MAT); await page.fill("#r-points", "цель работы\nметоды исследования")
            await page.click("#r-form button[type=submit]"); await page.wait_for_selector("#r-session:not([hidden])")
            ok(await page.evaluate("window.__gum") == 0, f"{tag}: в текстовом режиме микрофон не запрашивается")
            ok("1 из 3" in await page.inner_text("#r-qn") and int(await page.inner_text("#r-time")) in (89, 90), f"{tag}: вопрос 1 из 3, таймер 90 с")
            qs = []
            for i in range(3):
                qs.append(await page.inner_text("#r-q"))
                await page.fill("#r-ans", "Ну цель работы, как бы, в том, чтобы сократить простои. Мы сравнили методы исследования и выбрали график обслуживания, потому что он проще." if i == 0 else "Коротко: да.")
                await page.click("#r-next")
            ok(any("«" in q for q in qs), f"{tag}: вопрос по термину из материала: {qs}")
            await page.wait_for_selector("#r-report:not([hidden])")
            first = (await page.inner_text("#r-items li:first-child"))
            ok("«ну» ×1" in first and "«как бы» ×1" in first and "✓ цель работы" in first.replace("\n", " ") and "✓ методы" in first.replace("\n", " "), f"{tag}: разбор: паразиты и названные пункты")
            ok("короткий" in await page.inner_text("#r-items > li:nth-child(2)"), f"{tag}: совет к короткому ответу")
            async with page.expect_download() as d: await page.click("#r-dl")
            ok("Разбор репетиции" in open(await (await d.value).path(), encoding="utf-8").read(), f"{tag}: разбор скачан")
            await page.click("#r-again")
            for i in range(3): await page.fill("#r-ans", "Мы сравнили методы исследования и выбрали график обслуживания."); await page.click("#r-next")
            await page.wait_for_selector("#r-report:not([hidden])"); ok("прошлой попытке" in await page.inner_text("#r-vs"), f"{tag}: сравнение с прошлой попыткой")
            # голосом
            await page.click("#r-new"); await page.check("[name=mode][value=voice]"); ok(await page.is_visible("#r-vnote"), f"{tag}: предупреждение о микрофоне")
            await page.select_option("#r-count", "3"); await page.click("#r-form button[type=submit]"); await page.wait_for_selector("#r-mic:not([hidden])")
            ok(await page.evaluate("window.__gum") == 1 and not await page.is_visible("#r-answrap"), f"{tag}: микрофон включён после «Начать», индикатор виден")
            await page.wait_for_timeout(2500); await page.click("#r-next"); await page.wait_for_timeout(1500)
            await page.click("#r-micoff"); ok(not await page.is_visible("#r-mic") and await page.is_visible("#r-answrap"), f"{tag}: микрофон выключен одной кнопкой, дальше текстом")
            ok(await page.evaluate("navigator.mediaDevices && true"), f"{tag}: ок")
            await page.fill("#r-ans", "Второй ответ текстом после выключения микрофона, коротко и по делу."); await page.click("#r-next"); await page.click("#r-skip")
            await page.wait_for_selector("#r-report:not([hidden])")
            ok("Паузы" in await page.inner_text("#r-kpi") and not await page.is_hidden("#r-trbox"), f"{tag}: голосовой ответ: длительность речи и паузы, кнопка распознавания")
            ok(await page.evaluate("document.documentElement.scrollWidth<=innerWidth"), f"{tag}: нет горизонтальной прокрутки")
            await page.goto(base + "/en/"); ok("podium" in await page.inner_text("h1"), f"{tag}: EN")
            ok(not ext, f"{tag}: нет внешних запросов {ext[:2]}"); ok(not errs, f"{tag}: нет ошибок JS {errs[:2]}")
            await ctx.close()
        await b.close()
    print("ИТОГО:", "OK" if not fails else f"{len(fails)} ошибок"); sys.exit(1 if fails else 0)

if __name__ == "__main__":
    asyncio.run(main())
