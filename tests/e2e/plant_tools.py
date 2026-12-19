"""e2e: plant.disserio.com — бирки с QR (одна, пакет из CSV, SVG, лист А4) и инженерные калькуляторы.
Запуск: python3 tests/e2e/plant_tools.py  (после build_units.py)"""
import asyncio, functools, http.server, os, sys, threading
from playwright.async_api import async_playwright

ROOT = os.path.join(os.path.dirname(__file__), "..", "..", "ecosystem", "dist", "plant.disserio.com")
CSV = "Наименование;Инв. №;Модель;Ссылка\nНасос К-80;INV-1;K80;https://a.kz/p/1\nКомпрессор винтовой;INV-2;GA-30;\nВентилятор;INV-3;;"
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
            await page.goto(base + "/"); await page.wait_for_selector("#l-preview svg")
            ok(await page.locator("#l-preview svg path").count() >= 1 and "INV-00142" in await page.text_content("#l-preview"), f"{tag}: бирка с QR и инв. номером")
            ok("текст" in await page.inner_text("#l-qrnote"), f"{tag}: без ссылки QR несёт текст")
            await page.fill("#l-url", "https://example.kz/pasport/142"); ok("ссылк" in await page.inner_text("#l-qrnote"), f"{tag}: со ссылкой QR ведёт по ней")
            await page.fill("#l-name", "Очень длинное наименование оборудования для проверки переноса строк на бирке")
            over = await page.evaluate("""(()=>{const sv=document.querySelector('#l-preview svg');const vb=sv.viewBox.baseVal;let bad=0;sv.querySelectorAll('text').forEach(t=>{const b=t.getBBox();if(b.x+b.width>vb.width-1)bad++});return bad})()""")
            ok(over == 0, f"{tag}: текст не вылезает за бирку ({over})")
            async with page.expect_download() as d: await page.click("#l-svg")
            svg = open(await (await d.value).path(), encoding="utf-8").read(); ok(svg.startswith("<?xml") and 'width="70mm"' in svg, f"{tag}: SVG 70×50 мм")
            await page.click("[data-mode=batch]"); await page.fill("#l-csv", CSV)
            ok("3" in await page.inner_text("#l-count"), f"{tag}: из CSV 3 бирки")
            await page.fill("#l-copies", "2"); await page.evaluate("window.print=()=>{}"); await page.click("#l-print")
            ok(await page.locator("#l-sheet .pl-a4").count() == 1 and await page.locator("#l-sheet svg > rect[stroke]").count() == 6, f"{tag}: лист А4, 6 бирок (3×2 копии)")
            await page.select_option("#l-size", "100x150"); await page.click("#l-print"); ok(await page.locator("#l-sheet .pl-a4").count() == 6, f"{tag}: бирки 100×150 — по одной на лист")
            await page.reload(); await page.wait_for_selector("#l-preview svg"); ok(await page.input_value("#l-size") == "100x150", f"{tag}: настройки сохраняются")
            ok(await page.evaluate("document.documentElement.scrollWidth<=innerWidth"), f"{tag}: нет горизонтальной прокрутки")
            # калькуляторы
            await page.goto(base + "/eng-calc/"); await page.wait_for_selector("#o-ohm b")
            ok("10" in await page.inner_text("#o-ohm"), f"{tag}: Ом: 230 В и 2300 Вт → 10 А")
            await page.fill("#c-i", "5"); ok("больше двух" in await page.inner_text("#o-ohm"), f"{tag}: Ом: три поля — подсказка")
            ok("28,3" in await page.inner_text("#o-mot"), f"{tag}: ток двигателя 15 кВт ≈ 28,3 А")
            vd = (await page.inner_text("#o-vd")).replace("\u00a0", " "); ok("8,52 В" in vd and "2,13 %" in vd, f"{tag}: падение напряжения: {vd!r}")
            await page.fill("#c-l", "500"); ok("is-hi" in (await page.get_attribute("#o-vd", "class")), f"{tag}: больше 5 % подсвечено")
            pp = await page.inner_text("#o-pipe"); ok("1,27" in pp and "92,1" in pp, f"{tag}: труба 36 м³/ч, Ø100: {pp!r}")
            ok("14,503774" in await page.inner_text("#o-unit"), f"{tag}: 1 бар = 14,503774 psi")
            await page.select_option("#c-cat", "temperature"); await page.fill("#c-x", "100"); await page.select_option("#c-to", "°F"); ok("212" in await page.inner_text("#o-unit"), f"{tag}: 100 °C = 212 °F")
            await page.goto(base + "/en/eng-calc/"); ok("Engineering calculators" in await page.inner_text("h1"), f"{tag}: EN")
            ok(not ext, f"{tag}: нет внешних запросов {ext[:2]}"); ok(not errs, f"{tag}: нет ошибок JS {errs[:2]}")
            await ctx.close()
        await b.close()
    print("ИТОГО:", "OK" if not fails else f"{len(fails)} ошибок"); sys.exit(1 if fails else 0)

if __name__ == "__main__":
    asyncio.run(main())
