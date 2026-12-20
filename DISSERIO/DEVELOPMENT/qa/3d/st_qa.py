# Приёмка 3D Studio: реальные скриншоты сборки (Playwright + SwiftShader WebGL).
import asyncio, functools, http.server, os, sys, threading, json
from playwright.async_api import async_playwright
D, OUT = sys.argv[1], sys.argv[2]; os.makedirs(OUT, exist_ok=True)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Q, directory=D)); threading.Thread(target=srv.serve_forever, daemon=True).start()
base = f"http://127.0.0.1:{srv.server_address[1]}"
VIEWS = [("desktop-1440", 1440, 900), ("laptop-1280", 1280, 760), ("tablet-834", 834, 1112), ("mobile-390", 390, 844)]
async def main():
    res = {}
    async with async_playwright() as p:
        b = await p.chromium.launch(args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
        for theme in ("dark", "light"):
            for name, w, h in VIEWS:
                c = await b.new_context(viewport={"width": w, "height": h}, device_scale_factor=1)
                await c.add_init_script(f"localStorage.setItem('theme','{theme}')")
                pg = await c.new_page(); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
                await pg.goto(base + "/"); await pg.wait_for_function("window.__st", timeout=30000); await pg.wait_for_timeout(1800)
                await pg.screenshot(path=f"{OUT}/{theme}-{name}-hero.jpg", type="jpeg", quality=78)
                if name in ("desktop-1440", "mobile-390"):
                    await pg.screenshot(path=f"{OUT}/{theme}-{name}-full.jpg", type="jpeg", quality=70, full_page=True)
                if theme == "dark" and name == "desktop-1440":
                    for m in ("wire", "draw"):
                        await pg.click(f".st-rail [data-mode={m}]"); await pg.wait_for_timeout(1400)
                        await pg.screenshot(path=f"{OUT}/dark-1440-mode-{m}.jpg", type="jpeg", quality=78)
                    await pg.click(".st-rail [data-mode=render]"); await pg.click("#st-exb"); await pg.wait_for_timeout(1800)
                    await pg.screenshot(path=f"{OUT}/dark-1440-exploded.jpg", type="jpeg", quality=78)
                    await pg.click(".st-tabs [data-work=bottle]"); await pg.click(".st-work[data-work=bottle] .st-open"); await pg.wait_for_timeout(1800)
                    await pg.screenshot(path=f"{OUT}/dark-1440-model-bottle.jpg", type="jpeg", quality=78)
                    ok_scroll = await pg.evaluate("document.documentElement.scrollWidth<=innerWidth")
                    res["no_hscroll_1440"] = ok_scroll
                res[f"{theme}-{name}"] = {"errors": errs, "hscroll_ok": await pg.evaluate("document.documentElement.scrollWidth<=innerWidth")}
                await c.close()
        await b.close()
    json.dump(res, open(f"{OUT}/result.json", "w"), ensure_ascii=False, indent=1); print(json.dumps(res, ensure_ascii=False)[:600])
asyncio.run(main())
