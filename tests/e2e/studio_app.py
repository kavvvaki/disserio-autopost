"""e2e: studio.disserio.com — пример, превью по площадкам с лимитами, проверка бренда, кадры картинки, пакет .zip, окно публикации X, доска согласования.
Запуск: python3 tests/e2e/studio_app.py  (после build_units.py)"""
import asyncio, functools, http.server, os, sys, threading, zipfile
from playwright.async_api import async_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(HERE, "..", "..", "ecosystem", "dist", "studio.disserio.com")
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
            await page.goto(base + "/"); await page.wait_for_selector(".st-pv")
            ok(await page.locator(".st-pv").count() == 5 and await page.is_visible("#st-sample"), f"{tag}: пример — 5 превью")
            xh = await page.inner_text(".st-pv[data-net=x] header span"); ok(int(xh.split("/")[0]) <= 280, f"{tag}: X в пределах 280: {xh}")
            ig = await page.inner_text(".st-pv[data-net=instagram] .st-ptext"); ok("https://" not in ig and "в профиле" in ig, f"{tag}: Instagram — без ссылки, «ссылка в профиле»")
            href = await page.get_attribute(".st-pv[data-net=x] a", "href"); ok(href.startswith("https://x.com/intent/post?text="), f"{tag}: окно публикации X")
            await page.click(".st-brand summary"); await page.fill("#st-b-banned", "ручной, гарантия"); await page.fill("#st-text", "ЛУЧШАЯ гарантия!!! #кофе")
            c = await page.inner_text("#st-checks"); ok("гарантия" in c and "призыва" in c and "капслок" in c, f"{tag}: проверка по бренду: {c!r}")
            await page.fill("#st-b-banned", ""); await page.fill("#st-text", "Новая коллекция. Пишите в директ. #керамика"); await page.click(".st-brand summary")
            await page.set_input_files("#st-file", os.path.join(HERE, "fixtures", "photo.jpg")); await page.wait_for_selector(".st-pimg img[src^='data:image']")
            await page.check(".st-chip input[value=stories]"); await page.wait_for_timeout(200)
            dims = await page.evaluate("[...document.querySelectorAll('.st-pimg img')].map(i=>[i.dataset.crop,i.naturalWidth,i.naturalHeight])")
            r = {d[0]: d[1] / d[2] for d in dims}; ok(abs(r["instagram"] - 0.8) < 0.01 and abs(r["stories"] - 0.5625) < 0.01 and abs(r["x"] - 16 / 9) < 0.01, f"{tag}: кадры 4:5, 9:16, 16:9")
            async with page.expect_download() as d: await page.click("#st-pack")
            names = zipfile.ZipFile(await (await d.value).path()).namelist(); ok("x.txt" in names and "stories-9x16.jpg" in names and len(names) == 12, f"{tag}: пакет: {len(names)} файлов")
            await page.locator("[data-copy=x]").click(); ok("#керамика" in await page.evaluate("navigator.clipboard.readText()"), f"{tag}: текст копируется")
            await page.fill("#st-who", "Анна"); await page.click("#st-save"); ok(await page.locator(".st-col[data-stage=draft] .st-card").count() == 1, f"{tag}: пост на доске")
            await page.click(".st-card [data-mv=review]"); await page.click(".st-card [data-mv=approved]")
            ok(await page.locator(".st-col[data-stage=approved] .st-card").count() == 1 and "Анна" in await page.text_content(".st-card details"), f"{tag}: согласование с журналом")
            await page.reload(); await page.wait_for_selector(".st-card"); ok(await page.locator(".st-col[data-stage=approved] .st-card").count() == 1 and "Новая коллекция" in await page.input_value("#st-text"), f"{tag}: всё сохраняется")
            ok(await page.evaluate("document.documentElement.scrollWidth<=innerWidth"), f"{tag}: нет горизонтальной прокрутки")
            await page.goto(base + "/en/"); ok("five feeds" in await page.inner_text("h1"), f"{tag}: EN")
            ok(not ext, f"{tag}: нет внешних запросов {ext[:2]}"); ok(not errs, f"{tag}: нет ошибок JS {errs[:2]}")
            await ctx.close()
        await b.close()
    print("ИТОГО:", "OK" if not fails else f"{len(fails)} ошибок"); sys.exit(1 if fails else 0)

if __name__ == "__main__":
    asyncio.run(main())
