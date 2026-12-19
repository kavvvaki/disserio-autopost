"""e2e: cad.disserio.com — пример, STL, STEP (OpenCascade в WASM), DXF со слоями, замер, разрез, экспорт; DWG — честное сообщение.
Запуск: python3 tests/e2e/cad_tools.py  (после build_units.py)"""
import asyncio, functools, http.server, os, sys, threading
from playwright.async_api import async_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(HERE, "..", "..", "ecosystem", "dist", "cad.disserio.com")
FX = lambda n: os.path.join(HERE, "fixtures", n)
fails = []


def ok(c, m):
    print(("PASS " if c else "FAIL ") + m)
    if not c: fails.append(m)


async def main():
    class Q(http.server.SimpleHTTPRequestHandler):
        extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, ".wasm": "application/wasm", ".js": "text/javascript"}
        def log_message(self, *a): pass
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Q, directory=ROOT)); port = srv.server_address[1]
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    base = f"http://127.0.0.1:{port}"
    open("/tmp/x.dwg", "wb").write(b"AC1032fake")
    async with async_playwright() as p:
        b = await p.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        for vw, vh, tag in [(1440, 900, "desktop"), (390, 844, "mobile")]:
            ctx = await b.new_context(viewport={"width": vw, "height": vh}, reduced_motion="reduce", accept_downloads=True)
            await ctx.route("**/cdn-cgi/trace", lambda r: r.fulfill(status=200, body="fl=1\nloc=KZ\n"))
            ext = []; ctx.on("request", lambda r: ext.append(r.url) if not r.url.startswith(base) and not r.url.startswith(("data:", "blob:", "about:")) else None)
            page = await ctx.new_page(); errs = []
            page.on("pageerror", lambda e: errs.append(str(e)))
            txt = lambda q: page.inner_text(q)
            await page.goto(base + "/"); await page.wait_for_function("document.querySelector('#p-size').textContent.includes('80')")
            size = (await txt("#p-size")).replace("\u00a0", " ")
            ok(size.startswith("80 × 50 × 56") and await txt("#p-closed") == "замкнута", f"{tag}: пример — кронштейн 80×50×56, замкнут: {size}")
            ok("г" in await txt("#p-mass"), f"{tag}: масса посчитана")
            await page.set_input_files("#c-file", FX("cube.stl")); await page.wait_for_function("document.querySelector('#c-fname').textContent==='cube.stl'")
            ok((await txt("#p-size")).replace("\u00a0", " ").startswith("10 × 20 × 30") and (await txt("#p-vol")).startswith("6 ") and (await txt("#p-area")).startswith("22 "), f"{tag}: STL куб: габарит, объём 6 см³, площадь 22 см²")
            await page.select_option("#c-mat", "steel"); await page.select_option("#c-fill", "1"); ok((await txt("#p-mass")).startswith("47"), f"{tag}: сталь 6 см³ ≈ 47 г: {await txt('#p-mass')}")
            await page.select_option("#c-units", "25.4"); ok((await txt("#p-size")).replace("\u00a0", " ").startswith("254 × 508 × 762"), f"{tag}: дюймы → мм")
            await page.select_option("#c-units", "1")
            async with page.expect_download() as d: await page.click("[data-exp=stl]")
            ok(os.path.getsize(await (await d.value).path()) == 84 + 50 * 12, f"{tag}: экспорт STL — 12 треугольников")
            async with page.expect_download() as d: await page.click("[data-exp=glb]")
            ok(open(await (await d.value).path(), "rb").read(4) == b"glTF", f"{tag}: экспорт GLB")
            # замер: два щелчка по модели
            await page.click("[data-view=front]"); await page.click("#c-measure")
            bb = await page.locator("#c-cv").bounding_box(); cx, cy = bb["x"] + bb["width"] / 2, bb["y"] + bb["height"] / 2
            await page.mouse.click(cx - 5, cy - 40); await page.mouse.click(cx + 5, cy + 40); await page.wait_for_timeout(150)
            ok(await page.is_visible("#c-mlabel") and "мм" in await txt("#c-mlabel"), f"{tag}: замер показан: {await txt('#c-mlabel') if await page.is_visible('#c-mlabel') else '-'}")
            await page.click("#c-measure")
            await page.check("#c-sec"); ok(await page.evaluate("document.querySelector('#c-sec').checked"), f"{tag}: разрез включается")
            if tag == "desktop":
                await page.set_input_files("#c-file", FX("plate.step"))
                await page.wait_for_function("document.querySelector('#c-fname').textContent==='plate.step' || document.querySelector('#c-msg').textContent.includes('Не удалось')", timeout=60000)
                vol = (await txt("#p-vol")).replace("\u00a0", " "); ok(vol.startswith("10,8") or vol.startswith("10,9"), f"desktop: STEP через OpenCascade: объём {vol} (≈10,87)")
                ok((await txt("#p-size")).replace("\u00a0", " ").startswith("40 × 30 × 10"), "desktop: STEP: габарит 40×30×10")
            await page.set_input_files("#c-file", FX("part.dxf")); await page.wait_for_function("document.querySelector('#c-fname').textContent==='part.dxf'")
            ok(await page.locator("#c-laylist input").count() == 2 and "TEXT" in await txt("#c-laylist"), f"{tag}: DXF: 2 слоя, текст отмечен как не показанный")
            ok((await txt("#p-size")).replace("\u00a0", " ").startswith("100 × 60"), f"{tag}: DXF габарит 100×60")
            await page.set_input_files("#c-file", "/tmp/x.dwg"); ok("DXF" in await txt("#c-msg"), f"{tag}: DWG — объяснение, как открыть")
            ok(await page.evaluate("document.documentElement.scrollWidth<=innerWidth"), f"{tag}: нет горизонтальной прокрутки")
            if tag == "desktop": await page.screenshot(path="/tmp/v/cad_dxf.png")
            ok(not ext, f"{tag}: нет внешних запросов {ext[:2]}"); ok(not errs, f"{tag}: нет ошибок JS {errs[:2]}")
            await ctx.close()
        await b.close()
    print("ИТОГО:", "OK" if not fails else f"{len(fails)} ошибок"); sys.exit(1 if fails else 0)

if __name__ == "__main__":
    asyncio.run(main())
