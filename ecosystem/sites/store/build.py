"""store.disserio.com — «бумажная лавка»: каждый шаблон — лист в стопке с ярлыком цены и живым предпросмотром,
под ним настройки и скачивание. Пока все шаблоны бесплатные — платёжных кнопок нет."""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(os.path.dirname(HERE), "_kit")); sys.path.insert(0, HERE)
import kit  # noqa: E402
from t_store import S  # noqa: E402

E = kit.E
UID = "store"
PAGES = [""]
OWN_PAGES = True
FONTS = [("Cormorant", "cormorant"), ("Onest", "onest")]
LIGHT = {"bg": "#faf7f2", "fg": "#1e1b18", "accent": "#8a2fa3", "link": "#7a2891", "onacc": "#ffffff"}
DARK = {"bg": "#15120f", "fg": "#efe9e1", "accent": "#d18ae6", "link": "#e1aef0", "onacc": "#15120f"}
PRODUCTS = [("ue", "xlsx", "xl_works"), ("cp", "xlsx", "xl_works"), ("eq", "xlsx", "xl_works"), ("fr", "dxf", "dxf_works")]


def records(u):
    pages = u.get("pages", {})
    return {kit.url(l, p): (u.get("home") if (l == "ru" and not p) else pages.get("/".join(x for x in (l if l != "ru" else "", p) if x))) for l in LANGS for p in PAGES}


def is_indexable(u, rel, page_indexable):
    return page_indexable(u, records(u).get(rel))


def card(s, k, ext, works):
    opt = ""
    if k == "cp": opt = f'<label class="s-f"><span>{E(s["start"])}</span><input type="date" id="o-cp-start"></label>'
    if k == "fr": opt = f'<label class="s-f"><span>{E(s["fmt"])}</span><select id="o-fr-fmt"><option>A4</option><option>A3</option></select></label>'
    dl = (f'<button type="button" class="s-btn s-primary" data-get="{k}">{E(s["get"])} .xlsx</button>' if ext == "xlsx"
          else f'<button type="button" class="s-btn s-primary" data-get="fr-dxf">{E(s["get"])} .dxf</button><button type="button" class="s-btn" data-get="fr-svg">{E(s["get"])} .svg</button>')
    return f"""<article class="s-item" id="{k}"><div class="s-sheet" data-prev="{k}"><div class="s-paper" id="pv-{k}"></div><span class="s-tag">{E(s['free'])}</span></div>
<div class="s-info"><h2>{E(s['p_' + k])}</h2><p>{E(s['p_' + k + '_d'])}</p>
<dl><dt>{E(s['inside'])}</dt><dd>{E(s['p_' + k + '_i'])}</dd><dt>{E(s['works'])}</dt><dd>{E(s[works])}</dd></dl>
{f'<div class="s-opts">{opt}</div>' if opt else ''}<div class="s-row">{dl}</div><small class="s-ver">{E(s['ver'])}</small></div></article>"""


def page(s, lang):
    return f"""<section class="s-hero"><div><h1>{E(s['h1'])}</h1><p class="s-lead">{E(s['lead'])}</p></div><div class="s-stack" aria-hidden="true"><i></i><i></i><i></i></div></section>
<section class="s-cat" data-page="store">{''.join(card(s, k, e, w) for k, e, w in PRODUCTS)}</section>
<section class="s-lic" id="licence"><h2>{E(s['lic_h'])}</h2><p>{E(s['lic'])}</p><p class="s-note">{E(s['note'])}</p></section>"""


def tail(s, lang):
    return f"""<section class="s-help" id="help"><div><h2>{E(s['help_h'])}</h2><p>{E(s['help_p'])}</p></div><div>{kit.lead_form(lang, "store-help", fields=("name", "contact", "message"), placeholder=s['help_ph'])}</div></section>"""


def related(s, lang):
    sfx = "" if lang == "ru" else lang + "/"
    L = [("https://shop.disserio.com/" + sfx, s["rel_shop"]), ("https://post.disserio.com/" + sfx, s["rel_post"]), ("https://plant.disserio.com/" + sfx, s["rel_plant"]), ("https://cad.disserio.com/" + sfx, s["rel_cad"])]
    return f'<section class="s-rel"><h2>{E(s["related"])}</h2><div>' + "".join(f'<a href="{h}">{E(t)}</a>' for h, t in L) + "</div></section>"


def build(d, u, page_indexable, tools=()):
    font_css, files = kit.fonts(FONTS)
    ahash = kit.copy_assets(HERE, d, files, font_css)
    site = {"uid": UID, "name": {l: S[l]["name"] for l in LANGS}, "light": LIGHT, "dark": DARK, "preload": ["onest-latin.woff2"], "sb_key": kit.sb_key()}
    out = {}
    for lang in LANGS:
        s = S[lang]
        nav = [(kit.url(lang, ""), s["nav_cat"]), (kit.url(lang, "") + "#licence", s["nav_lic"]), (kit.url(lang, "") + "#help", s["nav_help"])]
        keep = {k: v for k, v in s.items() if k not in ("t_home", "d_home")}
        rel = kit.url(lang, "")
        title, desc = s["t_home"], s["d_home"]
        ok = is_indexable(u, rel, page_indexable)
        ld = [{"@context": "https://schema.org", "@type": "ItemList", "name": title.split(" | ")[0], "url": f"https://{kit.host(UID)}{rel}", "inLanguage": lang,
               "itemListElement": [{"@type": "ListItem", "position": i + 1, "item": {"@type": "DigitalDocument", "name": s["p_" + k], "description": s["p_" + k + "_d"], "isAccessibleForFree": True}} for i, (k, _, _) in enumerate(PRODUCTS)]}]
        site["scripts_html"] = (f'<script type="application/json" id="s-data">{json.dumps({"s": keep, "lang": lang}, ensure_ascii=False).replace("</", "<\\/")}</script>'
                                f'<script src="/assets/vendor/jszip.min.js?v={ahash}" defer></script><script src="/assets/store-engine.js?v={ahash}" defer></script><script src="/assets/store.js?v={ahash}" defer></script>')
        html = kit.doc(site=site, lang=lang, path="", title=title, desc=desc, body=page(s, lang) + tail(s, lang) + related(s, lang), robots="index,follow" if ok else "noindex,nofollow",
                       langs=LANGS, ahash=ahash, nav=nav, ld=ld, body_class="store")
        dd = os.path.join(d, rel.strip("/")); os.makedirs(dd, exist_ok=True)
        open(os.path.join(dd, "index.html"), "w", encoding="utf-8").write(html)
        out[rel] = ok
    kit.write_404(d, site, ahash)
    return out


LANGS = kit.languages(UID, globals())
