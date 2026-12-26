"""Сборка images.disserio.com: главная и страницы площадок на 17 языках.

Адреса: /  (английский, x-default), /<lang>/, /<площадка>/, /<lang>/<площадка>/.
Индексация — как у всей экосистемы: страница открыта, только если сайт и запись страницы в units.json помечены indexable
(записи: u["home"] для «/», u["pages"]["<lang>" | "<lang>/<mp>" | "<mp>"] для остальных). Сейчас весь сайт noindex.
Вызывается из ecosystem/build_units.py: build(dist_dir, unit, page_indexable, tools)."""
import hashlib, html, json, os, shutil, sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
sys.path.insert(0, os.path.join(HERE, "i18n"))
sys.path.append(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '_kit'))
from kit import fit_title  # noqa: E402
from strings import LANGS, RTL, NATIVE, REVIEWED, LOCALE, K as K0  # noqa: E402
from strings_a import K as KA  # noqa: E402
from strings_b import K as KB  # noqa: E402
from strings_c import K as KC  # noqa: E402
from strings_d import K as KD  # noqa: E402

HOST = "images.disserio.com"
E = html.escape
DATA = json.load(open(os.path.join(HERE, "data", "marketplaces.json"), encoding="utf-8"))
MPS = DATA["items"]
MPI = {m["id"]: m for m in MPS}
FEATURED = ["amazon", "ebay", "etsy", "walmart", "aliexpress", "shopee", "tiktok", "google"]
LANG_COUNTRY = {"ru": "RU", "kk": "KZ", "uk": "UA", "zh": "CN", "es": "MX", "pt": "BR", "id": "ID", "vi": "VN", "tr": "TR", "ar": "AE",
                "de": "DE", "fr": "FR", "ja": "JP", "ko": "KR", "it": "IT", "pl": "PL", "en": "US"}
UNITS = {l: ("КБ", "МБ") for l in ("ru", "kk", "uk")}
UNITS.update({"ar": ("ك.ب", "م.ب"), "fr": ("Ko", "Mo")})
SETTINGS = {"en": "Settings", "ru": "Настройки", "kk": "Баптаулар", "zh": "设置", "es": "Ajustes", "pt": "Ajustes", "id": "Pengaturan", "vi": "Cài đặt",
            "tr": "Ayarlar", "ar": "الإعدادات", "de": "Einstellungen", "fr": "Réglages", "ja": "設定", "ko": "설정", "uk": "Налаштування", "it": "Impostazioni", "pl": "Ustawienia"}
OGL = {"en": "en_US", "ru": "ru_RU", "kk": "kk_KZ", "zh": "zh_CN", "es": "es_ES", "pt": "pt_BR", "id": "id_ID", "vi": "vi_VN", "tr": "tr_TR", "ar": "ar_AE",
       "de": "de_DE", "fr": "fr_FR", "ja": "ja_JP", "ko": "ko_KR", "uk": "uk_UA", "it": "it_IT", "pl": "pl_PL"}


def strings(lang):
    s = {**K0["en"], **K0.get(lang, {}), **KA.get(lang, {}), **KB.get(lang, {}), **KC["en"], **KC.get(lang, {}), **KD["en"], **KD.get(lang, {})}
    s["settings"] = SETTINGS[lang]
    return s


def url(lang, mp=None):
    return ("" if lang == "en" else f"/{lang}") + "/" + (f"{mp}/" if mp else "")


def key(lang, mp=None):
    """Ключ записи страницы в units.json → pages."""
    return "/".join(x for x in (lang, mp) if x)


def records(u):
    """Адрес → запись index_status для всех страниц сайта (для build_units и check_units)."""
    pages = u.get("pages", {})
    rec = {}
    for lang in LANGS:
        rec[url(lang)] = u.get("home") if lang == "en" else pages.get(key(lang))
        for m in MPS:
            rec[url(lang, m["id"])] = pages.get(key(lang, m["id"]) if lang != "en" else m["id"])
    for lang in ("en", "ru", "kk"):  # /cutout/ — пока всегда noindex (решение владельца)
        rec[url(lang) + "cutout/"] = {"index_status": "noindex"}
    return rec


# ---- те же формулировки требований, что и в studio.js ----
def ratio_text(r):
    for d in range(1, 21):
        n = round(r * d)
        if n and abs(n / d - r) < 0.004: return f"{n}:{d}"
    return f"{r:.2f}"


def nbytes(b, lang):
    kb, mb = UNITS.get(lang, ("KB", "MB"))
    if b >= 1048576:
        v = round(b / 1048576, 1); v = int(v) if v == int(v) else v
        return f"{v} {mb}".replace(".", "," if lang in ("ru", "kk", "uk", "de", "fr", "es", "pt", "it", "pl", "tr", "id", "vi") else ".")
    return f"{max(1, round(b / 1024))} {kb}"


def spec_parts(m, s, lang):
    p = []
    if m.get("minW") and m.get("minH"): p.append(s["s_min"].format(w=m["minW"], h=m["minH"]))
    if m.get("minLong"): p.append(s["s_minlong"].format(l=m["minLong"]))
    if m.get("maxW") and m.get("maxH"): p.append(s["s_max"].format(w=m["maxW"], h=m["maxH"]))
    if m.get("maxLong"): p.append(s["s_maxlong"].format(l=m["maxLong"]))
    if m.get("maxMP"): p.append(s["s_maxmp"].format(v=m["maxMP"]))
    if m.get("ratio"): p.append(s["s_ratio"].format(r=ratio_text(m["ratio"])))
    if m.get("ratioRec"): p.append(s["s_rec"].format(v=ratio_text(m["ratioRec"])))
    if m.get("maxBytes"): p.append(s["s_file"].format(s=nbytes(m["maxBytes"], lang)))
    if m.get("white"): p.append(s["white"])
    return p


def size_cell(m, s):
    a = []
    if m.get("minW"): a.append(s["s_min"].format(w=m["minW"], h=m["minH"]))
    if m.get("minLong"): a.append(s["s_minlong"].format(l=m["minLong"]))
    if m.get("maxW"): a.append(s["s_max"].format(w=m["maxW"], h=m["maxH"]))
    if m.get("maxLong"): a.append(s["s_maxlong"].format(l=m["maxLong"]))
    if m.get("maxMP"): a.append(s["s_maxmp"].format(v=m["maxMP"]))
    return "; ".join(a) or s["any"]


def short_spec(m, lang):
    a = []
    if m.get("ratio"): a.append(ratio_text(m["ratio"]))
    elif m.get("ratioRec"): a.append(ratio_text(m["ratioRec"]))
    mn = f"{m['minW']}×{m['minH']}" if m.get("minW") else (f"{m['minLong']}px" if m.get("minLong") else "")
    if mn: a.append("≥ " + mn)
    return " · ".join(a)


# национальные площадки страны — первыми, затем порядок по языку
COUNTRY_TOP = {"KZ": ["kaspi", "wildberries", "ozon"], "RU": ["wildberries", "ozon", "yandexmarket"], "BY": ["wildberries", "ozon"], "UZ": ["wildberries", "ozon", "yandexmarket"],
               "TR": ["trendyol"], "PL": ["allegro"], "CZ": ["allegro"], "IN": ["flipkart", "amazon"], "AE": ["noon", "amazon"], "SA": ["noon", "amazon"], "EG": ["noon", "amazon"],
               "MX": ["mercadolibre", "amazon"], "BR": ["mercadolibre", "shopee", "amazon"], "AR": ["mercadolibre"], "ID": ["shopee", "tiktok", "lazada"], "VN": ["shopee", "lazada", "tiktok"],
               "TH": ["shopee", "lazada"], "PH": ["shopee", "lazada"], "MY": ["shopee", "lazada"], "SG": ["shopee", "lazada", "amazon"], "US": ["amazon", "walmart", "ebay", "etsy"],
               "DE": ["amazon", "zalando", "ebay"], "SE": ["cdon", "amazon"], "NO": ["cdon"], "DK": ["cdon"], "FI": ["cdon"]}


def local_ids(country, lang):
    pref = COUNTRY_TOP.get(country, []) + LOCALE.get(lang, [])
    ids = [m["id"] for m in MPS if country in m["countries"]]
    return sorted(ids, key=lambda i: pref.index(i) if i in pref else 99)


REGIONS = ["cis", "eu", "na", "latam", "sea", "in", "mena", "tr", "global"]


def asset_hash(d):
    h = hashlib.sha256()
    for f in sorted(os.listdir(d)):
        p = os.path.join(d, f)
        if os.path.isfile(p): h.update(open(p, "rb").read())
    return h.hexdigest()[:10]


MARK = '<svg class="mk" viewBox="0 0 32 32" width="30" height="30" aria-hidden="true"><defs><linearGradient id="bmtl" x1="0" y1="0" x2="0.4" y2="1"><stop offset="0" stop-color="#7C8CFF"/><stop offset="1" stop-color="#4F5BF0"/></linearGradient><linearGradient id="bmtr" x1="0" y1="0" x2="0.4" y2="1"><stop offset="0" stop-color="#FF7A6B"/><stop offset="1" stop-color="#F2423F"/></linearGradient><linearGradient id="bmbl" x1="0" y1="0" x2="0.4" y2="1"><stop offset="0" stop-color="#FFD25E"/><stop offset="1" stop-color="#FFAE1A"/></linearGradient><linearGradient id="bmbr" x1="0" y1="0" x2="0.4" y2="1"><stop offset="0" stop-color="#3BE6BE"/><stop offset="1" stop-color="#10B98F"/></linearGradient><linearGradient id="bmt" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1F2942"/><stop offset="1" stop-color="#0B101C"/></linearGradient></defs><rect width="32" height="32" rx="8" fill="url(#bmt)"/><rect x=".5" y=".5" width="31" height="31" rx="7.5" fill="none" stroke="#fff" stroke-opacity=".07"/><g fill="url(#bmtl)"><rect x="7" y="7" width="8.4" height="8.4" rx="1.6"/></g><g fill="url(#bmtr)"><path d="M18.8,7 H19.400000000000002 A6.2,6.2 0 0 1 25.6,13.2 V13.8 A1.6,1.6 0 0 1 24.0,15.4 H18.8 A1.6,1.6 0 0 1 17.2,13.8 V8.6 A1.6,1.6 0 0 1 18.8,7 Z"/></g><g fill="url(#bmbl)"><rect x="7" y="17.2" width="8.4" height="8.4" rx="1.6"/></g><g fill="url(#bmbr)"><path d="M18.8,17.2 H24.0 A1.6,1.6 0 0 1 25.6,18.8 V19.400000000000002 A6.2,6.2 0 0 1 19.400000000000002,25.6 H18.8 A1.6,1.6 0 0 1 17.2,24.0 V18.8 A1.6,1.6 0 0 1 18.8,17.2 Z"/></g></svg>'
def _grad(stops, n):
    out = []
    for k in range(n):
        t = k / (n - 1) * (len(stops) - 1); a = int(t); b = min(a + 1, len(stops) - 1); f = t - a
        ca = [int(stops[a][i:i+2], 16) for i in (1, 3, 5)]; cb = [int(stops[b][i:i+2], 16) for i in (1, 3, 5)]
        out.append("#" + "".join(f"{round(x + (y - x) * f):02x}" for x, y in zip(ca, cb)))
    return out
CC = _grad(["#5b6cff", "#a06bff", "#ff5a5f", "#ffb31a", "#10b98f"], 24)
# предмет в макете-превью: флакон на нейтральном фоне (рисунок, не фото)
PRODUCT = """<svg class="prod" viewBox="0 0 120 200" aria-hidden="true"><defs>
<linearGradient id="gl" x1="0" x2="1"><stop offset="0" stop-color="#2b3a55"/><stop offset=".45" stop-color="#4a6390"/><stop offset=".55" stop-color="#6f8cc0"/><stop offset="1" stop-color="#25324a"/></linearGradient>
<linearGradient id="gc" x1="0" x2="1"><stop offset="0" stop-color="#8b7355"/><stop offset=".5" stop-color="#d9c29b"/><stop offset="1" stop-color="#7a6449"/></linearGradient></defs>
<ellipse cx="60" cy="192" rx="44" ry="5" fill="#000" opacity=".12"/>
<rect x="44" y="8" width="32" height="34" rx="4" fill="url(#gc)"/><rect x="50" y="40" width="20" height="12" fill="#5c4a35"/>
<path d="M22 70q0-18 18-18h40q18 0 18 18v104q0 14-14 14H36q-14 0-14-14z" fill="url(#gl)"/>
<path d="M30 74q0-12 12-12h6v118h-6q-12 0-12-12z" fill="#fff" opacity=".14"/>
<rect x="36" y="104" width="48" height="44" rx="2" fill="#f4efe6"/><rect x="44" y="114" width="32" height="3" fill="#2b3a55"/><rect x="48" y="122" width="24" height="2" fill="#8a8f99"/><rect x="50" y="130" width="20" height="2" fill="#8a8f99"/></svg>"""


SCENE = ('<svg class="scene" viewBox="0 0 300 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>'
         '<radialGradient id="sk" cx=".35" cy=".25" r="1"><stop offset="0" stop-color="#efe6d6"/><stop offset=".6" stop-color="#d6c6ab"/><stop offset="1" stop-color="#b9a685"/></radialGradient>'
         '<linearGradient id="fl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c9b594"/><stop offset="1" stop-color="#a8936f"/></linearGradient></defs>'
         '<rect width="300" height="300" fill="url(#sk)"/><path d="M0 222 Q150 205 300 222 V300 H0z" fill="url(#fl)"/>'
         '<ellipse cx="150" cy="236" rx="62" ry="9" fill="#4a3b25" opacity=".28"/>'
         '<g transform="translate(108 52) scale(.7)">' + PRODUCT.split('aria-hidden="true">', 1)[1].replace('</svg>', '') + '</g></svg>')


def page(lang, mp, s, tools, robots, ahash):
    m = MPI.get(mp)
    rtl = lang in RTL
    if m:
        title = s["t_mp"].format(mp=m["name"]); desc = s["d_mp"].format(mp=m["name"])
        h1 = s["h1_mp"].format(mp=m["name"]); lead = s["lead_mp"].format(mp=m["name"])
    else:
        title = s["t_home"]; desc = s["d_home"]; h1 = s["h1_home"]; lead = s["lead_home"]
    canon = f"https://{HOST}{url(lang, mp)}"
    alts = "".join(f'<link rel="alternate" hreflang="{l}" href="https://{HOST}{url(l, mp)}">' for l in LANGS)
    alts += f'<link rel="alternate" hreflang="x-default" href="https://{HOST}{url("en", mp)}">'

    # плитки (без JS — порядок по языку; studio.js пересоберёт по стране посетителя)
    country = LANG_COUNTRY[lang]
    loc = local_ids(country, lang); glob = [x for x in FEATURED if x not in loc]
    sel = mp or (loc[0] if loc else "amazon")
    def tile(i, cls):
        return (f'<button type="button" class="tile{cls}" data-mp="{i}" aria-pressed="{str(i == sel).lower()}"><span class="t-name">{E(MPI[i].get("short", MPI[i]["name"]))}</span>'
                f'<span class="t-spec">{E(short_spec(MPI[i], lang))}</span><span class="t-tick" aria-hidden="true"></span></button>')
    tiles_loc = "".join(tile(i, " loc") for i in loc)
    tiles_glob = "".join(tile(i, "") for i in glob)

    # требования выбранной площадки — текстом (страница площадки)
    spec_block = ""
    if m:
        parts = spec_parts(m, s, lang)
        badge = s["official"] if m.get("official") else s["unofficial"]
        spec_block = (f'<section class="mp-spec" aria-labelledby="mpspec"><h2 id="mpspec">{E(s["spec_h"].format(mp=m["name"]))}</h2><ul>'
                      + "".join(f"<li>{E(x)}</li>" for x in parts)
                      + f'</ul><p class="src{"" if m.get("official") else " warn"}"><a href="{E(m["url"])}" rel="noopener nofollow" target="_blank">{E(s["open_src"])}: {E(m["src"])}</a> · {E(badge)} · <time datetime="{m.get("checked", DATA["checked"])}">{E(s["s_checked"].format(d=m.get("checked", DATA["checked"])))}</time></p></section>')

    # таблица требований
    chips = f'<button type="button" data-r="" aria-pressed="true">{E(s["region_all"])}</button>' + "".join(
        f'<button type="button" data-r="{r}" aria-pressed="false">{E(s["r_" + r])}</button>' for r in REGIONS if any(x["region"] == r for x in MPS))
    rows = ""
    for n_row, x in enumerate(sorted(MPS, key=lambda x: (REGIONS.index(x["region"]), x["name"]))):
        ratio = ratio_text(x["ratio"]) if x.get("ratio") else (s["s_rec"].format(v=ratio_text(x["ratioRec"])) if x.get("ratioRec") else s["free"])
        file_ = s["s_file"].format(s=nbytes(x["maxBytes"], lang)) if x.get("maxBytes") else s["any"]
        fm = ", ".join(f.upper() for f in x.get("formats", [])) if x.get("formats") else ""
        rows += (f'<tr data-r="{x["region"]}"{' class="extra"' if n_row >= 6 else ''}><th scope="row"><a href="{url(lang, x["id"])}">{E(x["name"])}</a><small>{E(s["r_" + x["region"]])}</small></th>'
                 f'<td data-l="{E(s["th_size"])}">{E(size_cell(x, s))}</td><td data-l="{E(s["th_ratio"])}">{E(ratio)}</td>'
                 f'<td data-l="{E(s["th_file"])}">{E(file_)}{(" · " + E(fm)) if fm else ""}</td><td data-l="{E(s["th_bg"])}">{E(s["white"] if x.get("white") else s["any"])}</td>'
                 f'<td data-l="{E(s["th_src"])}"><a class="{"src" if x.get("official") else "src warn"}" href="{E(x["url"])}" rel="noopener nofollow" target="_blank">{E(s["official"] if x.get("official") else s["unofficial"])}</a></td></tr>')

    # вопросы
    if m:
        faq = [(s["q_size"].format(mp=m["name"]), "; ".join(spec_parts(m, s, lang)) + "."),
               (s["q_white"].format(mp=m["name"]), s["a_white_yes"] if m.get("white") else s["a_white_no"]),
               (s["q_ratio"], s["a_ratio"]),
               (s["q_upload"], s["a_upload"].format(mp=m["name"]))]
        faq_h = s["faq_h"].format(mp=m["name"])
    else:
        faq = [(s["q_upload"], s["privacy_1"]), (s["q_ratio"], s["a_ratio"])] + [
            (s["q_size"].format(mp=MPI[i]["name"]), "; ".join(spec_parts(MPI[i], s, lang)) + ".") for i in (loc[:2] + glob[:2])]
        faq_h = s["nav_faq"]
    faq_html = "".join(f"<details><summary>{E(q)}</summary><p>{E(a)}</p></details>" for q, a in faq)

    ld = [{"@context": "https://schema.org", "@type": "WebApplication", "name": h1, "url": canon, "description": desc, "inLanguage": lang,
           "applicationCategory": "MultimediaApplication", "operatingSystem": "Any", "browserRequirements": "Requires JavaScript",
           "provider": {"@type": "Organization", "name": "DISSERIO", "url": "https://disserio.com/"}},
          {"@context": "https://schema.org", "@type": "FAQPage", "inLanguage": lang,
           "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in faq]}]
    if m:
        ld.append({"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": s["site"], "item": f"https://{HOST}{url(lang)}"},
            {"@type": "ListItem", "position": 2, "name": m["name"], "item": canon}]})
    ld_html = "".join('<script type="application/ld+json">' + json.dumps(x, ensure_ascii=False).replace("</", "<\\/") + "</script>" for x in ld)

    langs_menu = "".join(f'<li><a href="{url(l, mp)}" hreflang="{l}" lang="{l}" data-setlang="{l}"{" aria-current=\"true\"" if l == lang else ""}>{E(NATIVE[l])}</a></li>' for l in LANGS)
    mp_links = "".join(f'<li><a href="{url(lang, x["id"])}">{E(x["name"])}</a></li>' for x in sorted(MPS, key=lambda x: x["name"].lower()))
    tools_html = ""
    if tools and lang == "ru":
        tools_html = (f'<section class="tools" aria-labelledby="tools-h"><h2 id="tools-h">{E(s["tools_h"])}</h2><p>{E(s["tools_intro"])}</p><div class="tool-list">'
                      + "".join(f'<a href="/{E(t["slug"])}/"><b>{E(t["title"])}</b><span>{E(t["lead"])}</span></a>' for t in tools) + "</div></section>")
    crumbs = f'<nav class="crumbs" aria-label="breadcrumb"><a href="{url(lang)}">{E(s["site"])}</a> / <span>{E(m["name"])}</span></nav>' if m else ""

    data = {"lang": lang, "mp": mp, "root": lang == "en", "langs": LANGS, "native": NATIVE,
            "locale": LOCALE.get(lang, []), "top": COUNTRY_TOP, "units": list(UNITS.get(lang, ("KB", "MB"))),
            "suggest": {l: strings(l)["suggest"] for l in LANGS}, "suggestGo": {l: strings(l)["suggest_go"] for l in LANGS},
            "s": {k: v for k, v in s.items() if not k.startswith(("t_", "d_", "q_", "a_", "privacy", "rules_", "faq", "h1_", "lead_", "tools", "s1", "s2", "s3", "how", "footer"))},
            "mps": [{k: v for k, v in x.items() if k not in ("src", "apparelMinW", "apparelMinH", "noPadding", "firstLandscapeOrSquare", "displayMax", "recShort", "recW", "recH", "recLong", "fill")} for x in MPS]}
    data_js = json.dumps(data, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")

    cc = "".join(f'<i style="--c:{c}"></i>' for c in CC)
    fit_opts = (f'<option value="auto" id="fit-auto">{E(s["per_mp"])}</option><option value="pad">{E(s["fit_pad"])}</option><option value="cover">{E(s["fit_cover"])}</option>'
                f'<option value="keep">{E(s["fit_keep"])}</option><option value="long">{E(s["fit_long"])}</option>')
    fmt_opts = '<option value="auto" id="fmt-auto">JPEG</option><option value="image/jpeg">JPEG</option><option value="image/webp">WebP</option><option value="image/png">PNG</option>'

    names = "".join(f"<span>{E(x.get('short', x['name']))}</span>" for x in MPS)
    bento = (
        f'<article class="bn b-wide" data-reveal><div class="bn-art art-lock" aria-hidden="true"><i></i><b></b></div><h3>{E(s["b1_t"])}</h3><p>{E(s["privacy_1"])}</p></article>'
        f'<article class="bn" data-reveal><div class="bn-art art-zip" aria-hidden="true"><i>amazon/</i><i>wildberries/</i><i>shopee/</i></div><h3>{E(s["b2_t"])}</h3><p>{E(s["multi_hint"])}</p></article>'
        f'<article class="bn" data-reveal><div class="bn-art art-pin" aria-hidden="true"><i></i><i></i><i></i><b></b></div><h3>{E(s["b3_t"])}</h3><p>{E(s["b3_d"])}</p></article>'
        f'<article class="bn" data-reveal><div class="bn-art art-check" aria-hidden="true"><i class="ok"></i><i class="bad"></i><i class="ok"></i></div><h3>{E(s["b4_t"])}</h3><p>{E(s["s2_d"])}</p></article>'
        f'<article class="bn" data-reveal><div class="bn-art art-src" aria-hidden="true"><i></i><i></i><b>{DATA["checked"]}</b></div><h3>{E(s["b5_t"])}</h3><p>{E(s["rules_intro"])}</p></article>'
        f'<article class="bn b-wide" data-reveal><div class="bn-art art-lang" aria-hidden="true">' + "".join(f"<i>{E(NATIVE[l])}</i>" for l in LANGS) + f'</div><h3>{E(s["b6_t"])}</h3><p>{E(s["b6_d"])}</p></article>')

    return f"""<!doctype html>
<html lang="{lang}" dir="{"rtl" if rtl else "ltr"}" data-theme="auto"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{E(fit_title(title))}</title><meta name="description" content="{E(desc)}"><meta name="robots" content="{robots}">
<link rel="canonical" href="{canon}">{alts}
<meta property="og:type" content="website"><meta property="og:title" content="{E(title)}"><meta property="og:description" content="{E(desc)}"><meta property="og:url" content="{canon}"><meta property="og:locale" content="{OGL[lang]}"><meta property="og:image" content="https://{HOST}/assets/og.png">
<meta name="theme-color" content="#f6f7fb" media="(prefers-color-scheme: light)"><meta name="theme-color" content="#070a12" media="(prefers-color-scheme: dark)">
<link rel="icon" href="/favicon.ico" sizes="48x48"><link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">
<script>try{{var t=localStorage.getItem("theme");if(t)document.documentElement.dataset.theme=t}}catch(e){{}}</script>
<style>:root{{--bg:#f6f7fb;--fg:#0d1222;--accent:#4b55e8;--link:#4b55e8;--onacc:#ffffff}}[data-theme=dark]{{--bg:#070a12;--fg:#eef1f8;--accent:#8b96ff;--link:#8b96ff;--onacc:#0a0d18}}@media (prefers-color-scheme:dark){{[data-theme=auto]{{--bg:#070a12;--fg:#eef1f8;--accent:#8b96ff;--link:#8b96ff;--onacc:#0a0d18}}}}</style>
<link rel="preload" href="/assets/f/unb-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/site.css?v={ahash}">{ld_html}</head>
<body>
<div class="sky" aria-hidden="true"><i class="a1"></i><i class="a2"></i><i class="a3"></i></div>
<a class="skip" href="#bench">{E(s["skip"])}</a>
<div class="cc" aria-hidden="true">{cc}</div>
<div class="suggest" id="suggest" hidden><span></span><a href="/"></a><button type="button" aria-label="{E(s["close"])}">×</button></div>
<header class="top"><div class="top-in"><a class="brand" href="{url(lang)}">{MARK}<b>DISSERIO</b><span>{E(s["site"])}</span></a>
<nav class="nav" aria-label="{E(s["menu"])}"><a href="#work">{E(s["where"])}</a><a href="#rules">{E(s["nav_rules"])}</a><a href="#how">{E(s["nav_how"])}</a><a href="#faq">{E(s["nav_faq"])}</a></nav>
<div class="tools-top"><details class="lang"><summary aria-label="{E(s["lang_label"])}"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18" fill="none" stroke="currentColor" stroke-width="1.6"/></svg><span>{lang.upper()}</span></summary><ul>{langs_menu}</ul></details>
<button type="button" class="theme" id="theme" aria-label="{E(s["theme"])}"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><circle class="sun" cx="12" cy="12" r="4.2" fill="currentColor"/><g class="rays" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/></g><path class="moon" d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" fill="currentColor"/><path class="auto" d="M12 3a9 9 0 0 0 0 18z" fill="currentColor"/><circle class="auto" cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.6"/></svg></button></div></div>
</header>
<main>
<section class="hero" aria-labelledby="h1">
<div class="intro">{crumbs}<p class="eyebrow"><i></i>{E(s["eyebrow"].format(n=len(MPS), l=len(LANGS)))}</p><h1 id="h1">{E(h1)}</h1><p class="lead">{E(lead)}</p>
<div class="cta"><label class="btn-glow" for="file"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M12 16V4m0 0-5 5m5-5 5 5M5 20h14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>{E(s["pick"])}</label><a class="btn-line" href="#how">{E(s["nav_how"])}</a></div></div>
<div class="showcase" aria-hidden="true"><div class="sc-card"><div class="sc-top"><span class="sc-live"><i></i>{E(s["demo_live"])}</span><span class="sc-mp" id="sc-mp">Amazon</span></div>
<div class="sc-stage"><div class="sc-frame" id="sc-frame"><div class="sc-before">{SCENE}</div><div class="sc-after">{PRODUCT}</div><span class="sc-scan"></span><span class="sc-dim sc-dw" id="sc-dw">2000 px</span><span class="sc-dim sc-dh" id="sc-dh">2000 px</span></div></div>
<ul class="sc-checks" id="sc-checks"><li></li><li></li><li></li></ul></div>
<span class="fl f1">1:1</span><span class="fl f2">3:4</span><span class="fl f3">JPEG · ≤ 10 MB</span></div>
</section>
<div class="marquee" aria-hidden="true"><div class="mq">{names}{names}</div></div>
<section class="work" id="work" aria-labelledby="where-h">
<div class="picker" role="group" aria-labelledby="where-h">
<div class="pk-head"><h2 id="where-h">{E(s["where"])}</h2><button type="button" class="country" id="country"><span class="c-lbl">{E(s["country_for"])}</span> <b id="country-name">{country}</b><svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.6"/></svg></button><small id="detected">{E(s["detected"])}</small></div>
<div class="pk-group" id="grp-local"><h3>{E(s["local_h"])}</h3><div class="tiles" id="tiles-local">{tiles_loc}</div></div>
<div class="pk-group"><h3>{E(s["global_h"])}</h3><div class="tiles" id="tiles-global">{tiles_glob}</div></div>
<div class="pk-foot"><button type="button" class="ghost" id="all">{E(s["all_btn"].format(n=len(MPS)))}</button><span class="sep" aria-hidden="true"></span><button type="button" class="pill" data-special="limit" aria-pressed="false">{E(s["limit_name"])}</button><button type="button" class="pill" data-special="custom" aria-pressed="false">{E(s["custom_name"])}</button><p id="selnote">{E(s["multi_hint"])}</p></div>
</div>
<div class="h-drop"><label class="drop" id="drop" for="file"><span class="drop-ic" aria-hidden="true"><svg viewBox="0 0 48 48" width="34" height="34"><rect x="6" y="10" width="36" height="28" rx="5" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="17" cy="20" r="3.5" fill="currentColor"/><path d="M8 34l10-9 7 6 6-5 9 8" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/></svg></span><b>{E(s["drop"])}</b><span>{E(s["drop_sub"])}</span><span class="btn">{E(s["pick"])}</span><input type="file" id="file" accept="image/*,.heic,.heif" multiple></label></div>
</section>
{spec_block}
<section class="bench" id="bench" aria-label="{E(s["queue"])}">
<div class="b-queue"><div class="q-head"><h2>{E(s["queue"])} <span id="count"></span></h2><button type="button" class="link" id="clear" disabled>{E(s["clear"])}</button></div><p class="empty" id="empty">{E(s["empty"])}</p><ol class="queue" id="queue"></ol></div>
<figure class="stage" id="stage">
<div class="demo" id="demo"><div class="frame-wrap"><div class="frame" id="frame" data-mode="pad"><span class="dim dim-w" id="dim-w"></span><span class="dim dim-h" id="dim-h"></span>{PRODUCT}</div></div><figcaption><b id="demo-cap"></b><span class="tags" id="demo-tags"></span><small>{E(s["demo_hint"])}</small></figcaption></div>
<div class="cmp" id="cmp" hidden style="--cut:50%"><div class="cmp-box"><canvas id="after" aria-label="{E(s["after"])}"></canvas><img id="before" alt="{E(s["before"])}"><span class="cut" aria-hidden="true"></span><input type="range" id="slider" min="0" max="100" value="50" aria-label="{E(s["compare"])}"></div><figcaption><span id="cap-before"></span><span id="cap-after"></span></figcaption><button type="button" class="ghost" id="one" disabled>{E(s["one"])}</button></div>
</figure>
<aside class="panel">
<ul class="spec" id="spec"></ul>
<div class="tabs" id="tabs" hidden role="group"></div>
<div id="checks-wrap" hidden><ul class="checks" id="checks"></ul></div>
<details class="settings"><summary>{E(s["settings"])}</summary>
<label>{E(s["fit"])}<select id="fit">{fit_opts}</select></label>
<label>{E(s["format"])}<select id="fmt">{fmt_opts}</select></label>
<label>{E(s["quality"])} <output id="q-out">90</output><input type="range" id="quality" min="40" max="100" value="90"></label>
<label id="row-bg">{E(s["bg"])}<input type="color" id="bg" value="#ffffff"></label>
<div id="row-size" class="two" hidden><label>{E(s["width"])}<input type="number" id="w" min="16" max="10000" value="1080"></label><label>{E(s["height"])}<input type="number" id="h" min="16" max="10000" value="1080"></label></div>
<label id="row-kb" hidden>{E(s["limit_kb"])}<input type="number" id="kb" min="10" max="50000" value="200"></label>
</details>
<div class="acts"><button type="button" class="primary" data-act="run" disabled>{E(s["run"])}</button><button type="button" class="ghost" data-act="stop" hidden>{E(s["stop"])}</button><button type="button" class="ghost" data-act="zip" disabled>{E(s["download"])}</button></div>
<p class="live" id="live" role="status" aria-live="polite"></p>
</aside>
</section>
<section class="feat" aria-labelledby="feat-h"><h2 id="feat-h" data-reveal>{E(s["feat_h"])}</h2><div class="bento">{bento}</div></section>
<section class="how" id="how" aria-labelledby="how-h"><h2 id="how-h" data-reveal>{E(s["how_h"])}</h2><ol>
<li data-reveal><b>{E(s["s1_t"])}</b><p>{E(s["s1_d"])}</p></li><li data-reveal><b>{E(s["s2_t"])}</b><p>{E(s["s2_d"])}</p></li><li data-reveal><b>{E(s["s3_t"])}</b><p>{E(s["s3_d"])}</p></li></ol></section>
<section class="rules" id="rules" aria-labelledby="rules-h"><h2 id="rules-h" data-reveal>{E(s["rules_h"])}</h2><p>{E(s["rules_intro"])}</p>
<div class="chips" id="rules-chips" role="group">{chips}</div>
<div class="tbl"><table><thead><tr><th scope="col">{E(s["th_mp"])}</th><th scope="col">{E(s["th_size"])}</th><th scope="col">{E(s["th_ratio"])}</th><th scope="col">{E(s["th_file"])}</th><th scope="col">{E(s["th_bg"])}</th><th scope="col">{E(s["th_src"])}</th></tr></thead><tbody>{rows}</tbody></table></div>
<button type="button" class="ghost more" id="rules-more">{E(s["all_btn"].format(n=len(MPS)))}</button><p class="checked"><time datetime="{DATA["checked"]}">{E(s["s_checked"].format(d=DATA["checked"]))}</time></p></section>
{tools_html}
<section class="faq" id="faq" aria-labelledby="faq-h"><h2 id="faq-h" data-reveal>{E(faq_h)}</h2>{faq_html}</section>
</main>
<footer class="foot"><div class="foot-brand">{MARK}<b>DISSERIO</b><span>{E(s["site"])}</span></div><div><h2>{E(s["all_mp"])}</h2><ul class="mp-links">{mp_links}</ul></div><div><h2>{E(s["lang_label"])}</h2><ul class="lang-links">{langs_menu}</ul></div><p>{E(s["footer"])}</p></footer>
<div class="dock" id="dock"><label class="primary dock-add" for="file">{E(s["pick"])}</label><button type="button" class="primary" data-act="run" disabled>{E(s["run"])}</button><button type="button" class="ghost" data-act="stop" hidden>{E(s["stop"])}</button><button type="button" class="ghost" data-act="zip" disabled>{E(s["download"])}</button></div>
<dialog id="dlg-all" aria-labelledby="all-h"><div class="dlg-head"><h2 id="all-h">{E(s["all_mp"])}</h2><button type="button" class="x" data-close aria-label="{E(s["close"])}">×</button></div>
<input type="search" id="all-q" placeholder="{E(s["search_ph"])}" aria-label="{E(s["search"])}"><div class="chips" id="all-regions" role="group">{chips}</div><ul class="list" id="all-list"></ul>
<p class="dlg-note">{E(s["multi_hint"])}</p></dialog>
<dialog id="dlg-country" aria-labelledby="c-h"><div class="dlg-head"><h2 id="c-h">{E(s["country_pick"])}</h2><button type="button" class="x" data-close aria-label="{E(s["close"])}">×</button></div>
<input type="search" id="c-q" aria-label="{E(s["country_pick"])}"><ul class="list" id="c-list"></ul></dialog>
<script>window.__IMG={data_js}</script>
<script>document.getElementById("rules-chips").addEventListener("click",function(e){{var b=e.target.closest("button");if(!b)return;var r=b.dataset.r;this.querySelectorAll("button").forEach(function(c){{c.setAttribute("aria-pressed",String(c===b))}});document.querySelectorAll("#rules tbody tr").forEach(function(t){{t.hidden=!!r&&t.dataset.r!==r}});document.querySelector("#rules .tbl").classList.add("open")}});document.getElementById("rules-more").onclick=function(){{document.querySelector("#rules .tbl").classList.add("open");this.hidden=true}};</script>
<script src="/assets/studio.js?v={ahash}" defer></script><script src="/assets/fx.js?v={ahash}" defer></script><script src="/assets/lang.js?v={ahash}" defer></script>
</body></html>
"""


def lang_of(rel):
    first = rel.strip("/").split("/")[0]
    return first if first in LANGS else "en"


def is_indexable(u, rel, page_indexable):
    """Открыта ли страница для поиска: сайт и запись страницы indexable, и перевод проверен (RU/KK/EN — первая волна)."""
    return page_indexable(u, records(u).get(rel)) and lang_of(rel) in REVIEWED


def build(d, u, page_indexable, tools=()):
    """Пишет все страницы в d (папка сайта в dist). Возвращает {адрес: индексируется ли}."""
    src = os.path.join(HERE, "assets")
    dst = os.path.join(d, "assets")
    if os.path.exists(dst): shutil.rmtree(dst)
    shutil.copytree(src, dst)
    shutil.copy(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..', 'portfolio', 'tools', 'lang.js'), os.path.join(dst, 'lang.js'))  # панель языков одна на все сайты
    # Cloudflare не принимает файлы больше 25 МиБ: большая модель уходит частями, cutout.js склеивает их
    big = os.path.join(dst, "cutout", "isnet.onnx")
    with open(big, "rb") as f: data = f.read()
    step = 20 * 1024 * 1024
    for i in range(0, len(data), step):
        with open(f"{big}.part{i // step}", "wb") as f: f.write(data[i:i + step])
    os.remove(big)
    ahash = asset_hash(src)
    out = {}
    for lang in LANGS:
        s = strings(lang)
        for mp in [None] + [m["id"] for m in MPS]:
            rel = url(lang, mp)
            ok = is_indexable(u, rel, page_indexable)
            p = os.path.join(d, rel.strip("/"))
            os.makedirs(p, exist_ok=True)
            open(os.path.join(p, "index.html"), "w", encoding="utf-8").write(
                page(lang, mp, s, list(tools), "index,follow" if ok else "noindex,nofollow", ahash))
            out[rel] = ok
    import cutout_page
    cutout_page.build(d, ahash)
    return out
