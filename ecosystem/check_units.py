"""Строгая проверка собранных сайтов-единиц (ecosystem/dist).

Падает (код 1), если:
- набор папок в dist не совпадает с ожидаемым списком из units.json (state=staging|live, кроме портала/Соавтора/ядра);
- сайтов не ровно EXPECTED_SITES (26) или страниц меньше минимума;
- у страницы нет h1, favicon, есть шаблонные скобки, плохой контраст;
- страница открыта для поиска (index,follow), хотя сайт или страница не помечены indexable — и наоборот;
- в sitemap.xml есть адрес, который не indexable, или robots.txt ссылается на пустой sitemap.
Запуск: python3 ecosystem/build_units.py && python3 ecosystem/check_units.py"""
import json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from build_units import cr, OUT, ROOT, unit_indexable, page_indexable, PAGES, SVC, uid_of, site_builder

EXPECTED_SITES = 26
MIN_PAGES = int(os.getenv("MIN_UNIT_PAGES", "100"))   # сейчас ~113; резкое падение — признак сломанной сборки
SKIP = {"portal", "soavtor", "id", "pay", "admin", "status"}


def expected_units():
    units = json.load(open(os.path.join(ROOT, "units.json"), encoding="utf-8"))
    return {u["host"]: u for u in units if u["id"] not in SKIP and u["state"] in ("staging", "live")}


def page_records(u):
    """Адрес → запись страницы (для index_status), как их собирает build_units."""
    uid = uid_of(u); rec = {"/": u.get("home")}
    sb = site_builder(uid)
    if sb: rec = dict(sb.records(u))
    if sb and getattr(sb, "OWN_PAGES", False): return rec
    if uid == "study": rec["/citation/"] = u.get("pages", {}).get("citation")
    for p in PAGES:
        if p["unit"] == uid: rec["/" + p["slug"] + "/"] = p
    for x in SVC.get(uid, []): rec["/" + x["slug"] + "/"] = x
    return rec


def check_page(path, s, want_index):
    err = []
    m = re.search(r'<meta name="robots" content="([^"]+)"', s)
    robots = m.group(1) if m else ""
    if want_index and robots != "index,follow": err.append(f"{path}: должна индексироваться, robots={robots!r}")
    if not want_index and "noindex" not in robots: err.append(f"{path}: открыта для поиска без index_status=indexable")
    if not re.search(r"<h1[^>]*>.+</h1>", s): err.append(f"{path}: нет h1")
    if "{" in re.sub(r"<(style|script)[^>]*>.*?</\1>", "", s, flags=re.S): err.append(f"{path}: остались шаблонные скобки")
    return err


def main():
    if not os.path.isdir(OUT): print("FAIL: нет папки dist — сначала build_units.py"); sys.exit(1)
    exp = expected_units(); errs = []
    got = {h for h in os.listdir(OUT) if os.path.isdir(os.path.join(OUT, h))}
    if len(exp) != EXPECTED_SITES: errs.append(f"в units.json ожидаемых сайтов {len(exp)}, а должно быть {EXPECTED_SITES}")
    for h in sorted(set(exp) - got): errs.append(f"{h}: сайт не собран")
    for h in sorted(got - set(exp)): errs.append(f"{h}: лишняя папка в dist")
    pages = 0
    for h in sorted(got & set(exp)):
        u = exp[h]; d = os.path.join(OUT, h); recs = page_records(u)
        p = os.path.join(d, "index.html")
        if not os.path.exists(p): errs.append(f"{h}: нет index.html"); continue
        s = open(p, encoding="utf-8").read()
        v = dict(re.findall(r"--(bg|fg|accent|link|onacc):(#[0-9a-f]{6})", s, re.I))
        if len(v) < 5: errs.append(f"{h}: нет переменных цвета")
        else:
            if cr(v["fg"], v["bg"]) < 7: errs.append(f"{h}: текст/фон < 7")
            if cr(v["link"], v["bg"]) < 4.5: errs.append(f"{h}: ссылка/фон < 4.5")
            if cr(v["onacc"], v["accent"]) < 4.5: errs.append(f"{h}: текст на кнопке < 4.5")
        if not os.path.exists(os.path.join(d, "favicon.svg")): errs.append(f"{h}: нет favicon")
        built = {}
        for dp, _, fn in os.walk(d):
            if "index.html" in fn:
                rel = "/" + os.path.relpath(dp, d).replace(os.sep, "/") + "/"
                built["/" if rel == "/./" else rel] = os.path.join(dp, "index.html")
        for rel in sorted(set(recs) - set(built)): errs.append(f"{h}{rel}: страница не собрана")
        for rel in sorted(set(built) - set(recs)): errs.append(f"{h}{rel}: неизвестная страница (нет записи для index_status)")
        indexable = set()
        sb = site_builder(uid_of(u))
        for rel, fp in built.items():
            want = sb.is_indexable(u, rel, page_indexable) if sb and rel in sb.records(u) else page_indexable(u, recs.get(rel)); pages += 1
            if want: indexable.add(rel)
            errs += [f"{h}{e}" for e in check_page(rel, open(fp, encoding="utf-8").read(), want)]
        sm = os.path.join(d, "sitemap.xml"); rb = os.path.join(d, "robots.txt")
        locs = set(re.findall(rf"<loc>https://{re.escape(h)}([^<]*)</loc>", open(sm, encoding="utf-8").read())) if os.path.exists(sm) else set()
        for x in sorted(locs - indexable): errs.append(f"{h}: в sitemap неиндексируемый адрес {x}")
        for x in sorted(indexable - locs): errs.append(f"{h}: индексируемый адрес {x} не в sitemap")
        robots = open(rb, encoding="utf-8").read() if os.path.exists(rb) else ""
        if not robots: errs.append(f"{h}: нет robots.txt")
        if ("Sitemap:" in robots) != bool(locs): errs.append(f"{h}: robots.txt и sitemap не согласованы")
        if not unit_indexable(u) and indexable: errs.append(f"{h}: сайт закрыт, но есть индексируемые страницы")
    if pages < MIN_PAGES: errs.append(f"страниц {pages} < минимума {MIN_PAGES}")
    for e in errs[:80]: print("FAIL", e)
    print(f"сайтов: {len(got)} из {EXPECTED_SITES}; страниц: {pages}; ошибок: {len(errs)}")
    sys.exit(1 if errs else 0)


if __name__ == "__main__":
    main()
