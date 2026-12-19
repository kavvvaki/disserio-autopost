import asyncio, functools, http.server, os, sys, threading
from playwright.async_api import async_playwright
DIST=sys.argv[1]; OUT=sys.argv[2]
VIEWS=[("1440-light",1440,900,"light"),("1440-dark",1440,900,"dark"),("390-light",390,844,"light"),("360-dark",360,780,"dark")]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
def serve(d):
    s=http.server.ThreadingHTTPServer(("127.0.0.1",0),functools.partial(Q,directory=d)); threading.Thread(target=s.serve_forever,daemon=True).start(); return s.server_address[1]
async def main():
    hosts=sorted(os.listdir(DIST))
    async with async_playwright() as p:
        b=await p.chromium.launch()
        for h in hosts:
            port=serve(os.path.join(DIST,h)); sub=h.split('.')[0]
            path="/ru/" if sub=="images" else "/"
            for name,w,hh,cs in VIEWS:
                c=await b.new_context(viewport={"width":w,"height":hh},color_scheme=cs,device_scale_factor=1)
                await c.route("**/*",lambda r: r.continue_() if r.request.url.startswith("http://127.0.0.1") or r.request.url.startswith("data:") else r.abort())
                pg=await c.new_page()
                try:
                    await pg.goto(f"http://127.0.0.1:{port}{path}",wait_until="networkidle",timeout=20000)
                except Exception as e: print("warn",sub,name,str(e)[:80])
                await pg.wait_for_timeout(600)
                await pg.screenshot(path=os.path.join(OUT,f"{sub}__{name}.jpg"),type="jpeg",quality=70)
                await c.close()
            print("ok",sub,flush=True)
        await b.close()
asyncio.run(main())
