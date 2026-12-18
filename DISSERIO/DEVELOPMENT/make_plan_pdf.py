"""Собирает MASTER_PLAN.pdf из MASTER_PLAN.md (единственный источник). Запуск: python3 DISSERIO/DEVELOPMENT/make_plan_pdf.py
Нужны пакеты markdown и playwright (Chromium). Шрифт — Inter Tight из assets/fonts репозитория."""
import os, markdown, pathlib
from playwright.sync_api import sync_playwright
DEV = pathlib.Path(__file__).resolve().parent; REPO = DEV.parent.parent
md = (DEV / "MASTER_PLAN.md").read_text(encoding="utf-8")
body = markdown.markdown(md, extensions=["tables", "fenced_code", "sane_lists"])
font = (REPO / "assets" / "fonts" / "InterTight.ttf").as_uri()
html = f"""<!doctype html><html lang="ru"><head><meta charset="utf-8"><style>
@font-face{{font-family:IT;src:url('{font}')}}
body{{font-family:IT,sans-serif;font-size:10.5pt;line-height:1.45;color:#111;margin:0}}
h1{{font-size:20pt;margin:0 0 4pt}}h2{{font-size:14pt;margin:16pt 0 6pt;border-bottom:1px solid #ccc;padding-bottom:3pt}}h3{{font-size:12pt;margin:12pt 0 4pt}}
table{{border-collapse:collapse;width:100%;margin:6pt 0;font-size:9pt}}td,th{{border:1px solid #bbb;padding:3pt 5pt;vertical-align:top}}th{{background:#f1f1f1}}
blockquote{{border-left:3px solid #999;margin:6pt 0;padding:2pt 8pt;color:#333}}code{{font-size:9pt}}
</style></head><body>{body}</body></html>"""
tmp = DEV / "_plan.html"; tmp.write_text(html, encoding="utf-8")
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(); pg.goto(tmp.as_uri()); pg.wait_for_timeout(300)
    pg.pdf(path=str(DEV / "MASTER_PLAN.pdf"), format="A4", margin={"top": "16mm", "bottom": "16mm", "left": "14mm", "right": "14mm"},
           display_header_footer=True, header_template="<span></span>",
           footer_template='<div style="font-size:8px;width:100%;text-align:center;color:#777">DISSERIO Master Plan v2.1 · <span class="pageNumber"></span>/<span class="totalPages"></span></div>')
    b.close()
tmp.unlink()
print("MASTER_PLAN.pdf собран")
