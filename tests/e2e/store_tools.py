"""e2e: store.disserio.com — предпросмотр листов и скачивание: XLSX (формулы и значения проверяет openpyxl), рамка DXF/SVG.
Запуск: python3 tests/e2e/store_tools.py  (после build_units.py)"""
import asyncio, functools, http.server, os, sys, threading
from playwright.async_api import async_playwright
import openpyxl, shutil

ROOT = os.path.join(os.path.dirname(__file__), "..", "..", "ecosystem", "dist", "store.disserio.com")
fails = []


def ok(c, m):
    print(("PASS " if c else "FAIL ") + m)
    if not c: fails.append(m)


async def xl(d, data_only=False):
    p = await (await d.value).path(); q = str(p) + ".xlsx"; shutil.copy(p, q); return openpyxl.load_workbook(q, data_only=data_only)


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
            await page.goto(base + "/"); await page.wait_for_selector("#pv-ue table")
            ok("Кружка" in await page.inner_text("#pv-ue") and await page.locator("#pv-ue td.f").count() >= 5, f"{tag}: предпросмотр юнит-экономики с формулами")
            async with page.expect_download() as d: await page.click("[data-get=ue]")
            wb = await xl(d); ws = wb.active
            ok(ws["K2"].value == "=B2-C2-H2-E2-I2-J2" and ws["A1"].value == "Товар" and ws.auto_filter.ref == "A1:L4", f"{tag}: XLSX юнит-экономики: формулы и фильтр")
            wbv = await xl(d, True); ok(abs(wbv.active["K2"].value - (4990 - 1400 - 4990 * .15 - 550 - 4990 * .05 - 4990 * .03)) < 1e-6, f"{tag}: сохранённое значение прибыли")
            await page.fill("#o-cp-start", "2027-02-01"); ok("01.02.2027" in await page.inner_text("#pv-cp"), f"{tag}: контент-план с 1 февраля 2027 (понедельник)")
            async with page.expect_download() as d: await page.click("[data-get=cp]")
            ws = (await xl(d)).active
            ok(ws.max_row == 13 and len(ws.data_validations.dataValidation) == 2, f"{tag}: план — 12 строк и 2 списка")
            async with page.expect_download() as d: await page.click("[data-get=eq]")
            ws = (await xl(d)).active; ok(ws["F2"].value == "=E2+D2" and ws["G2"].value == "=F2-TODAY()", f"{tag}: график ТО — формулы")
            await page.select_option("#o-fr-fmt", "A3"); ok('aspect-ratio:420/297' in (await page.inner_html("#pv-fr")).replace(" ", ""), f"{tag}: рамка A3 в предпросмотре")
            async with page.expect_download() as d: await page.click("[data-get=fr-dxf]")
            dxf = open(await (await d.value).path(), encoding="utf-8", newline="").read(); ok(dxf.startswith("0\r\nSECTION") and "FRAME_THICK" in dxf and "Масштаб" in dxf and dxf.rstrip().endswith("EOF"), f"{tag}: DXF рамки")
            ok(await page.evaluate("document.documentElement.scrollWidth<=innerWidth"), f"{tag}: нет горизонтальной прокрутки")
            await page.goto(base + "/en/"); await page.wait_for_selector("#pv-ue table"); ok("Ceramic mug" in await page.inner_text("#pv-ue"), f"{tag}: EN-шаблон")
            ok(not ext, f"{tag}: нет внешних запросов {ext[:2]}"); ok(not errs, f"{tag}: нет ошибок JS {errs[:2]}")
            await ctx.close()
        await b.close()
    print("ИТОГО:", "OK" if not fails else f"{len(fails)} ошибок"); sys.exit(1 if fails else 0)

if __name__ == "__main__":
    asyncio.run(main())
