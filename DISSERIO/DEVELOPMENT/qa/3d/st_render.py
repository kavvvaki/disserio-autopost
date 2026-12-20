# Рендер кадров для портфолио 3D Studio из живой сцены (headless Chromium, WebGL через SwiftShader) и скриншоты приёмки.
import asyncio, base64, functools, http.server, os, sys, threading
from playwright.async_api import async_playwright
D, OUT = sys.argv[1], sys.argv[2]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Q, directory=D)); threading.Thread(target=srv.serve_forever, daemon=True).start()
base = f"http://127.0.0.1:{srv.server_address[1]}"
SHOTS = {"gearbox": ([3.0, 1.9, 3.4], 0.45, 1.3), "bottle": ([2.0, 1.2, 3.6], 0.0, 0.85), "pavilion": ([3.6, 1.6, 3.2], 0.0, 0.62)}
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
        errs = []
        for name, (cam, ex, k) in SHOTS.items():
            c = await b.new_context(viewport={"width": 1600, "height": 1000}, device_scale_factor=1, color_scheme="dark")
            pg = await c.new_page(); pg.on("pageerror", lambda e: errs.append(str(e)))
            await pg.goto(f"{base}/?still=1&model={name}&mode=render&ex={ex}")
            await pg.wait_for_function("window.__st", timeout=30000)
            await pg.add_style_tag(content=".st-rail,.st-readout,.st-copy,.st-explode,.k-top{display:none!important}.st-hero{height:1000px!important;max-height:none!important}")
            await pg.evaluate(f"window.__st.camera({cam}, {k})"); await pg.wait_for_timeout(1500)
            url = await pg.evaluate("window.__st.snapshot()")
            open(os.path.join(OUT, f"{name}.webp"), "wb").write(base64.b64decode(url.split(",")[1]))
            await c.close(); print("ok", name, flush=True)
        print("errors:", errs[:3])
        await b.close()
asyncio.run(main())
