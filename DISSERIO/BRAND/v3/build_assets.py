"""Готовые файлы знака v3: SVG, favicon.ico (16/32/48), PNG-иконки, логотипы со словом. Запуск: python3 build_assets.py"""
import asyncio, base64, io, os, sys
from PIL import Image
from playwright.async_api import async_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from make_mark import mark, HERE
OUT = os.path.join(HERE, "out"); os.makedirs(OUT, exist_ok=True)
FONT = "/tmp/fonts/unbounded/files/unbounded-latin-wght-normal.woff2"

def tile_full(p="fm"):
    """Квадрат без скругления (для apple-touch и maskable): плитка на всю площадь, блоки в безопасной зоне."""
    s = mark(True, p)
    return s.replace('rx="8" fill="url(#%st)"' % p, 'rx="0" fill="url(#%st)"' % p).replace('<rect x=".5" y=".5" width="31" height="31" rx="7.5" fill="none" stroke="#fff" stroke-opacity=".07"/>', "")

async def main():
    open(os.path.join(OUT, "mark-tile.svg"), "w").write(mark(True))
    open(os.path.join(OUT, "mark.svg"), "w").write(mark(False))
    font = base64.b64encode(open(FONT, "rb").read()).decode()
    css = f"@font-face{{font-family:U;src:url(data:font/woff2;base64,{font}) format('woff2');font-weight:200 900}}*{{font-feature-settings:'liga' 0,'calt' 0,'kern' 1}}"
    async with async_playwright() as p:
        b = await p.chromium.launch()
        async def shot(svg, w, h, name, bg="transparent", omit=True):
            pg = await b.new_page(viewport={"width": w, "height": h})
            await pg.set_content(f'<style>{css}html,body{{margin:0;background:{bg}}}svg{{display:block}}</style>{svg}')
            await pg.wait_for_timeout(150)
            await pg.screenshot(path=os.path.join(OUT, name), omit_background=omit); await pg.close()
        for n in (16, 32, 48, 64, 96, 192, 512, 1024):
            await shot(mark(True, size=n), n, n, f"favicon-{n}.png")
        full = tile_full()
        for n, name in ((180, "apple-touch-icon.png"), (192, "icon-maskable-192.png"), (512, "icon-maskable-512.png")):
            await shot(full.replace("<svg ", f'<svg width="{n}" height="{n}" ', 1), n, n, name, omit=False)
        for dark, name in ((True, "logo-horizontal-dark.png"), (False, "logo-horizontal-light.png")):
            ink = "#F5F7FB" if dark else "#0E1320"
            html = (f'<div style="display:flex;align-items:center;gap:22px;padding:24px 34px;background:{"#0B101C" if dark else "#ffffff"};width:max-content">'
                    f'{mark(True, "w"+str(dark), size=96)}<span style="font:700 60px U;letter-spacing:2px;color:{ink}">DISSERIO</span></div>')
            pg = await b.new_page(viewport={"width": 760, "height": 150}); await pg.set_content(f"<style>{css}body{{margin:0}}</style>{html}")
            await pg.wait_for_timeout(200); el = await pg.query_selector("div"); await el.screenshot(path=os.path.join(OUT, name)); await pg.close()
        og = (f'<div style="width:1200px;height:630px;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:34px;'
              f'background:radial-gradient(900px 500px at 20% 10%,#25305a,transparent),radial-gradient(800px 500px at 90% 100%,#3a1f3a,transparent),#0B101C">'
              f'{mark(True, "og", size=220)}<span style="font:700 92px U;letter-spacing:4px;color:#F5F7FB">DISSERIO</span></div>')
        pg = await b.new_page(viewport={"width": 1200, "height": 630}); await pg.set_content(f"<style>{css}body{{margin:0}}</style>{og}")
        await pg.wait_for_timeout(200); await pg.screenshot(path=os.path.join(OUT, "og-image.png")); await pg.close()
        await b.close()
    ims = [Image.open(os.path.join(OUT, f"favicon-{n}.png")).convert("RGBA") for n in (16, 32, 48)]
    ims[2].save(os.path.join(OUT, "favicon.ico"), sizes=[(16, 16), (32, 32), (48, 48)], append_images=ims[:2])
    print("ok", sorted(os.listdir(OUT)))

asyncio.run(main())
