"""Проверка собранных сайтов-единиц: noindex до запуска, контраст, заголовок, favicon, нет пустых страниц."""
import os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from build_units import cr, OUT, LAUNCH
bad = 0; n = 0
for h in sorted(os.listdir(OUT)):
    p = os.path.join(OUT, h, "index.html"); s = open(p, encoding="utf-8").read(); n += 1; err = []
    v = dict(re.findall(r"--(bg|fg|accent|link|onacc):(#[0-9a-f]{6})", s, re.I))
    if cr(v["fg"], v["bg"]) < 7: err.append("текст/фон < 7")
    if cr(v["link"], v["bg"]) < 4.5: err.append("ссылка/фон < 4.5")
    if cr(v["onacc"], v["accent"]) < 4.5: err.append("текст на кнопке < 4.5")
    if (not LAUNCH) and "noindex" not in s: err.append("нет noindex")
    if not re.search(r"<h1>.+</h1>", s): err.append("нет h1")
    if not os.path.exists(os.path.join(OUT, h, "favicon.svg")): err.append("нет favicon")
    if "{" in re.sub(r"<style>.*?</style>", "", s, flags=re.S): err.append("остались шаблонные скобки")
    if err: bad += 1; print("FAIL", h, err)
for dp, dn, fn in os.walk(OUT):
    if "index.html" in fn and os.path.dirname(dp) != OUT and os.path.relpath(dp, OUT).count(os.sep) >= 1:
        t = open(os.path.join(dp, "index.html"), encoding="utf-8").read()
        if not re.search(r"<h1>.+</h1>", t) or "noindex" not in t and not LAUNCH: bad += 1; print("FAIL страница инструмента:", dp)
print(f"сайтов: {n}; с ошибками: {bad}"); sys.exit(1 if bad else 0)
