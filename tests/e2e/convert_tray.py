"""e2e: convert.disserio.com — лоток реально делает файлы в браузере (без сети).
Запуск: python3 tests/e2e/convert_tray.py  (после build_units.py)"""
import asyncio, functools, http.server, io, os, sys, tempfile, threading, zipfile
from playwright.async_api import async_playwright

ROOT = os.path.join(os.path.dirname(__file__), "..", "..", "ecosystem", "dist", "convert.disserio.com")
fails = []


def ok(cond, msg):
    print(("PASS " if cond else "FAIL ") + msg)
    if not cond: fails.append(msg)


def make_inputs(tmp):
    from PIL import Image
    paths = {}
    for i, c in enumerate([(200, 40, 40), (40, 160, 90)]):
        p = os.path.join(tmp, f"img{i}.png"); Image.new("RGB", (640, 420), c).save(p); paths[f"png{i}"] = p
    # PDF из трёх страниц (Pillow умеет писать PDF)
    pages = [Image.new("RGB", (600, 800), (255, 255, 255)) for _ in range(3)]
    p = os.path.join(tmp, "doc.pdf"); pages[0].save(p, save_all=True, append_images=pages[1:]); paths["pdf"] = p
    p2 = os.path.join(tmp, "doc2.pdf"); pages[0].save(p2); paths["pdf2"] = p2
    return paths


async def run_action(page, files, action, tmp):
    await page.click("#c-clear") if await page.is_visible("#c-clear") else None
    await page.set_input_files("#c-input", files)
    await page.wait_for_selector(f'.c-act[data-act="{action}"]', timeout=5000)
    await page.click(f'.c-act[data-act="{action}"]')
    await page.click("#c-run")
    await page.wait_for_selector("#c-reslist li", timeout=60000)
    n = await page.locator("#c-reslist li").count()
    async with page.expect_download() as dl:
        await page.locator("#c-reslist li .c-dl").first.click()
    d = await dl.value; out = os.path.join(tmp, "out-" + d.suggested_filename); await d.save_as(out)
    return n, out


async def main():
    class Q(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Q, directory=ROOT)); port = srv.server_address[1]
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    tmp = tempfile.mkdtemp(); f = make_inputs(tmp)
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for vw, vh, tag in [(1440, 900, "desktop"), (390, 844, "mobile")]:
            ctx = await b.new_context(viewport={"width": vw, "height": vh}, accept_downloads=True, reduced_motion="reduce")
            # никаких внешних запросов: файлы не уходят с устройства
            ext = []
            ctx.on("request", lambda r: ext.append(r.url) if not r.url.startswith(f"http://127.0.0.1:{port}") and not r.url.startswith(("data:", "blob:")) else None)
            page = await ctx.new_page(); errs = []
            page.on("pageerror", lambda e: errs.append(str(e)))
            await page.goto(f"http://127.0.0.1:{port}/")
            ok(await page.locator("h1").count() == 1, f"{tag}: один h1")
            ok(await page.evaluate("document.documentElement.scrollWidth<=innerWidth"), f"{tag}: нет горизонтальной прокрутки")
            n, out = await run_action(page, [f["pdf"], f["pdf2"]], "merge", tmp)
            from pypdf import PdfReader
            ok(len(PdfReader(out).pages) == 4, f"{tag}: объединение 3+1 = 4 страницы")
            n, out = await run_action(page, [f["png0"], f["png1"]], "img2pdf", tmp)
            ok(len(PdfReader(out).pages) == 2, f"{tag}: 2 картинки → PDF из 2 страниц")
            n, out = await run_action(page, [f["png0"]], "jpg", tmp)
            ok(open(out, "rb").read(3) == b"\xff\xd8\xff", f"{tag}: PNG → JPG даёт JPEG")
            n, out = await run_action(page, [f["pdf"]], "pdf2img", tmp)
            ok(n == 3, f"{tag}: PDF из 3 страниц → 3 картинки")
            ok(not errs, f"{tag}: нет ошибок JS {errs[:2]}")
            ok(not ext, f"{tag}: нет внешних запросов {ext[:2]}")
            await ctx.close()
        # штрихкод
        ctx = await b.new_context(accept_downloads=True); page = await ctx.new_page()
        await page.goto(f"http://127.0.0.1:{port}/barcode/"); await page.wait_for_timeout(500)
        ok("ok" in (await page.get_attribute("#bo", "class") or ""), "штрихкод EAN по умолчанию валиден")
        await page.fill("#bv", "abc"); await page.select_option("#bt", "EAN13")
        ok(await page.is_disabled("#bd"), "неверный EAN-13 — скачать нельзя")
        await ctx.close(); await b.close()
    print("ИТОГО:", "OK" if not fails else f"{len(fails)} ошибок"); sys.exit(1 if fails else 0)

asyncio.run(main())
