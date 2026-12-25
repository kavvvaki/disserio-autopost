"""passport.disserio.com — CMMS Lite: плотная живая таблица оборудования, сводка сверху, паспорт в боковой панели
(паспорт, журнал, заявки, документы, QR). /v/ — паспорт из QR-ссылки (данные во фрагменте #, серверу не передаются)."""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(os.path.dirname(HERE), "_kit")); sys.path.insert(0, HERE)
import kit  # noqa: E402
from t_passport import S, DEMO, DEMO_EV  # noqa: E402

E = kit.E
UID = "passport"
PAGES = ["", "v"]
OWN_PAGES = True
FONTS = [("Inter Tight", "inter-tight")]
LIGHT = {"bg": "#ffffff", "fg": "#101828", "accent": "#1570ef", "link": "#175cd3", "onacc": "#ffffff"}
DARK = {"bg": "#0c111d", "fg": "#e4e7ec", "accent": "#53b1fd", "link": "#84caff", "onacc": "#0c111d"}


def records(u):
    pages = u.get("pages", {})
    return {kit.url(l, p): (u.get("home") if (l == "ru" and not p) else pages.get("/".join(x for x in (l if l != "ru" else "", p) if x))) for l in LANGS for p in PAGES}


def is_indexable(u, rel, page_indexable):
    return False if rel.rstrip("/").endswith("/v") else page_indexable(u, records(u).get(rel))


def app(s, lang):
    sts = "".join(f'<option value="{k}">{E(s["st_" + k])}</option>' for k in ("ok", "warn", "down", "off", "over"))
    return f"""<section class="pp-hero"><h1>{E(s['h1'])}</h1><p class="pp-lead">{E(s['lead'])}</p></section>
<section class="pp-app" data-page="app">
<div class="pp-kpi" id="pp-kpi"></div>
<div class="pp-demo" id="pp-demo" hidden><span id="pp-demo-t"></span><button type="button" class="pp-btn pp-sm" id="pp-demo-clear">{E(s['demo_clear'])}</button></div>
<div class="pp-tabs" role="tablist"><button type="button" role="tab" aria-selected="true" data-tab="assets">{E(s['t_assets'])}</button><button type="button" role="tab" aria-selected="false" data-tab="orders">{E(s['t_orders'])} <b id="pp-ocount"></b></button><button type="button" role="tab" aria-selected="false" data-tab="plan">{E(s['t_plan'])}</button></div>
<div class="pp-pane" id="pane-assets">
 <div class="pp-tools"><input type="search" id="pp-q" placeholder="{E(s['search'])}" aria-label="{E(s['search'])}"><select id="pp-st" aria-label="{E(s['c_st'])}"><option value="">{E(s['all'])}</option>{sts}</select>
  <button type="button" class="pp-btn pp-primary" id="pp-add">+ {E(s['add'])}</button><label class="pp-btn">{E(s['imp'])}<input type="file" id="pp-csv" accept=".csv,text/csv" hidden></label>
  <details class="pp-menu"><summary class="pp-btn">{E(s['exp'])}</summary><div><button type="button" data-x="csv">{E(s['csv'])}</button><button type="button" data-x="json">{E(s['backup'])}</button><label>{E(s['restore'])}<input type="file" id="pp-restore" accept=".json,application/json" hidden></label></div></details></div>
 <div class="pp-tablewrap"><table class="pp-table"><thead><tr><th>{E(s['c_st'])}</th><th>{E(s['c_inv'])}</th><th>{E(s['c_name'])}</th><th>{E(s['c_place'])}</th><th>{E(s['c_next'])}</th><th>{E(s['c_open'])}</th></tr></thead><tbody id="pp-rows"></tbody></table>
 <div class="pp-empty" id="pp-empty" hidden><b>{E(s['empty_h'])}</b><p>{E(s['empty_p'])}</p><button type="button" class="pp-btn" id="pp-demo-load">{E(s['load_demo'])}</button></div></div>
 <p class="pp-msg" id="pp-msg" role="status"></p></div>
<div class="pp-pane" id="pane-orders" hidden><div class="pp-list" id="pp-orders"></div></div>
<div class="pp-pane" id="pane-plan" hidden><div class="pp-tools"><b>{E(s['plan_h'])}</b><button type="button" class="pp-btn" id="pp-ics">{E(s['plan_ics'])}</button></div><div class="pp-list" id="pp-plan"></div></div>
<p class="pp-note">{E(s['local'])}</p></section>
<aside class="pp-drawer" id="pp-drawer" hidden aria-modal="false" role="dialog" aria-labelledby="pp-dtitle"><div class="pp-dhead"><div><small id="pp-dinv"></small><h2 id="pp-dtitle"></h2></div><button type="button" class="pp-x" id="pp-dclose" aria-label="{E(s['close'])}">✕</button></div>
<div class="pp-dtabs" role="tablist">{''.join(f'<button type="button" role="tab" data-d="{k}" aria-selected="{str(k == "card").lower()}">{E(s["p_" + k])}</button>' for k in ("card", "log", "orders", "docs", "qr"))}</div><div class="pp-dbody" id="pp-dbody"></div></aside>
<section class="pp-how" id="how"><h2>{E(s['how_h'])}</h2><ol>{''.join(f'<li>{E(x)}</li>' for x in s['how'])}</ol></section>"""


def viewer(s, lang):
    return f"""<section class="pp-view" data-page="view"><h1 class="pp-vh">{E(s['v_title'])}</h1><div class="pp-vcard" id="pp-vcard"><p>{E(s['v_bad'])}</p></div><p class="pp-note">{E(s['v_note'])}</p></section>"""


def tail(s, lang):
    return f"""<section class="pp-help" id="help"><div><h2>{E(s['help_h'])}</h2><p>{E(s['help_p'])}</p></div><div>{kit.lead_form(lang, "passport-help", fields=("name", "contact", "message"), placeholder=s['help_ph'])}</div></section>"""


def related(s, lang):
    sfx = "" if lang == "ru" else lang + "/"
    L = [("https://plant.disserio.com/" + sfx, s["rel_plant"]), ("https://technical.disserio.com/" + sfx, s["rel_tech"]), ("https://store.disserio.com/" + sfx + "#eq", s["rel_store"])]
    return f'<section class="pp-rel"><h2>{E(s["related"])}</h2><div>' + "".join(f'<a href="{h}">{E(t)}</a>' for h, t in L) + "</div></section>"


def build(d, u, page_indexable, tools=()):
    font_css, files = kit.fonts(FONTS)
    ahash = kit.copy_assets(HERE, d, files, font_css)
    site = {"uid": UID, "name": {l: S[l]["name"] for l in LANGS}, "light": LIGHT, "dark": DARK, "preload": ["inter-tight-latin.woff2"], "sb_key": kit.sb_key()}
    out = {}
    for lang in LANGS:
        s = S[lang]
        nav = [(kit.url(lang, ""), s["nav_app"]), (kit.url(lang, "") + "#how", s["nav_how"]), (kit.url(lang, "") + "#help", s["nav_help"])]
        keep = {k: v for k, v in s.items() if k not in ("t_home", "d_home")}
        for p in PAGES:
            rel = kit.url(lang, p)
            title, desc = (s["t_home"], s["d_home"]) if p == "" else (s["v_title"] + " | DISSERIO", s["v_note"])
            body = app(s, lang) + tail(s, lang) + related(s, lang) if p == "" else viewer(s, lang)
            ok = is_indexable(u, rel, page_indexable)
            ld = [{"@context": "https://schema.org", "@type": "WebApplication", "name": title.split(" | ")[0], "url": f"https://{kit.host(UID)}{rel}", "inLanguage": lang,
                   "applicationCategory": "BusinessApplication", "operatingSystem": "Any", "isAccessibleForFree": True, "description": desc}]
            data = {"s": keep, "lang": lang, "demo": DEMO[lang], "demo_ev": DEMO_EV[lang], "view": kit.url(lang, "v")}
            site["scripts_html"] = (f'<script type="application/json" id="pp-data">{json.dumps(data, ensure_ascii=False).replace("</", "<" + chr(92) + "/")}</script>'
                                    f'<script src="/assets/vendor/qrcode.js?v={ahash}" defer></script><script src="/assets/passport-engine.js?v={ahash}" defer></script><script src="/assets/passport.js?v={ahash}" defer></script>')
            html = kit.doc(site=site, lang=lang, path=p, title=title, desc=desc, body=body, robots="index,follow" if ok else "noindex,nofollow",
                           langs=LANGS, ahash=ahash, nav=nav, ld=ld, body_class="passport")
            dd = os.path.join(d, rel.strip("/")); os.makedirs(dd, exist_ok=True)
            open(os.path.join(dd, "index.html"), "w", encoding="utf-8").write(html)
            out[rel] = ok
    kit.write_404(d, site, ahash)
    return out


LANGS = kit.languages(UID, globals())
