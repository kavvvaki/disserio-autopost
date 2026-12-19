"""e2e: grow.disserio.com — пример, загрузка выгрузки YouTube Studio, тепловая карта и лучшее время, форматы, решения до/после, отчёт; A/B-калькулятор.
Запуск: python3 tests/e2e/grow_app.py  (после build_units.py)"""
import asyncio, functools, http.server, os, sys, threading
from playwright.async_api import async_playwright

ROOT = os.path.join(os.path.dirname(__file__), "..", "..", "ecosystem", "dist", "grow.disserio.com")
rows = ["Video publish time,Video title,Views,Likes,Comments,Format"]
import datetime as dt
d0 = dt.date(2026, 9, 7)  # понедельник
for w in range(10):
    for wd, h, base in ((0, 18, 1000), (2, 9, 400), (4, 18, 900)):
        day = d0 + dt.timedelta(days=w * 7 + wd); v = base * (1.5 if w >= 5 else 1) + w * 3
        rows.append(f'{day.isoformat()} {h:02d}:00,"Выпуск {w}-{wd}{"?" if wd == 0 else ""}",{int(v)},{int(v*0.05)},{int(v*0.01)},{"Shorts" if wd != 2 else "Video"}')
CSV = "\n".join(rows)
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
    open("/tmp/yt.csv", "w", encoding="utf-8").write(CSV)
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for vw, vh, tag in [(1440, 900, "desktop"), (390, 844, "mobile")]:
            ctx = await b.new_context(viewport={"width": vw, "height": vh}, reduced_motion="reduce", accept_downloads=True, timezone_id="Asia/Almaty")
            await ctx.route("**/cdn-cgi/trace", lambda r: r.fulfill(status=200, body="fl=1\nloc=KZ\n"))
            ext = []; ctx.on("request", lambda r: ext.append(r.url) if not r.url.startswith(base) and not r.url.startswith(("data:", "blob:", "about:")) else None)
            page = await ctx.new_page(); errs = []
            page.on("pageerror", lambda e: errs.append(str(e)))
            await page.goto(base + "/"); await page.wait_for_selector("#g-chart svg")
            ok(await page.is_visible("#g-demo") and await page.locator("#g-decs li").count() == 1, f"{tag}: пример помечен, есть отметка решения")
            await page.set_input_files("#g-file", "/tmp/yt.csv"); await page.wait_for_function("!document.querySelector('#g-demo').checkVisibility()")
            ok(await page.inner_text("#g-kpi div:first-child b") == "30" and "просмотры" in await page.inner_text("#g-cols"), f"{tag}: выгрузка YouTube: 30 публикаций, столбцы найдены")
            ok("Пн, 18–21" in await page.inner_text("#g-best"), f"{tag}: лучшее время: {await page.inner_text('#g-best')}")
            ok(await page.locator("#g-heat td:not(:empty)").count() == 3, f"{tag}: тепловая карта — 3 заполненных окна")
            ok((await page.inner_text("#g-fmt tbody tr:first-child th")) == "Shorts", f"{tag}: Shorts — лучший формат")
            await page.fill("#g-decf [name=date]", "2026-10-12"); await page.fill("#g-decf [name=text]", "Новые обложки"); await page.click("#g-decf button")
            ok("+50 %" in await page.inner_text("#g-decs") or "+49 %" in await page.inner_text("#g-decs") or "+51 %" in await page.inner_text("#g-decs"), f"{tag}: эффект до/после: {await page.inner_text('#g-decs')}")
            ok(await page.locator("#g-chart .dec").count() == 1, f"{tag}: решение отмечено на графике")
            async with page.expect_download() as d: await page.click("#g-rep")
            ok("Новые обложки" in open(await (await d.value).path(), encoding="utf-8").read(), f"{tag}: отчёт скачан")
            await page.reload(); await page.wait_for_selector("#g-chart svg"); ok(await page.inner_text("#g-kpi div:first-child b") == "30", f"{tag}: данные сохраняются")
            ok(await page.evaluate("document.documentElement.scrollWidth<=innerWidth"), f"{tag}: нет горизонтальной прокрутки")
            await page.goto(base + "/ab/"); await page.wait_for_selector("#ab-res .g-kpi")
            ok("значима" in await page.inner_text("#ab-res") and "4,15" in await page.inner_text("#ab-ctra"), f"{tag}: A/B — значимая разница на примере")
            await page.fill("#ab-cb", "345"); ok("случайной" in await page.inner_text("#ab-res"), f"{tag}: A/B — незначимая разница")
            ok("показов" in await page.inner_text("#ss-res"), f"{tag}: размер выборки")
            await page.goto(base + "/en/"); await page.wait_for_selector("#g-chart svg"); ok("growth diary" in await page.inner_text("h1"), f"{tag}: EN")
            ok(not ext, f"{tag}: нет внешних запросов {ext[:2]}"); ok(not errs, f"{tag}: нет ошибок JS {errs[:2]}")
            await ctx.close()
        await b.close()
    print("ИТОГО:", "OK" if not fails else f"{len(fails)} ошибок"); sys.exit(1 if fails else 0)

if __name__ == "__main__":
    asyncio.run(main())
