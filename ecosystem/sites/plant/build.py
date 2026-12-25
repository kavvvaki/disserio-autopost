"""plant.disserio.com — «цех»: шильдик с заклёпками и QR как главный экран, бирки пакетом на А4;
инженерные калькуляторы оформлены как приборные таблички. Адрес /eng-calc/ сохранён."""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(os.path.dirname(HERE), "_kit")); sys.path.insert(0, HERE)
import kit  # noqa: E402
from t_plant import S  # noqa: E402

E = kit.E
UID = "plant"
PAGES = ["", "eng-calc"]
OWN_PAGES = True
FONTS = [("Tektur", "tektur"), ("Commissioner", "commissioner")]
LIGHT = {"bg": "#f1f0ec", "fg": "#1e1f1c", "accent": "#b86e00", "link": "#8a5200", "onacc": "#ffffff"}
DARK = {"bg": "#141412", "fg": "#ecebe6", "accent": "#f59f00", "link": "#ffc14d", "onacc": "#141412"}
FIELDS = ["name", "inv", "model", "serial", "maker", "year", "place", "owner", "next", "url"]


def records(u):
    pages = u.get("pages", {})
    return {kit.url(l, p): (u.get("home") if (l == "ru" and not p) else pages.get("/".join(x for x in (l if l != "ru" else "", p) if x))) for l in LANGS for p in PAGES}


def is_indexable(u, rel, page_indexable):
    return page_indexable(u, records(u).get(rel))


def tabs(s, lang, cur):
    items = [("", s["nav_lab"]), ("eng-calc", s["nav_calc"])]
    return '<nav class="pl-tabs" aria-label="' + E(s["name"]) + '">' + "".join(f'<a href="{kit.url(lang, p)}"{" aria-current=page" if p == cur else ""}>{E(t)}</a>' for p, t in items) + "</nav>"


def labels(s, lang):
    inp = lambda k, typ="text": f'<label class="pl-f pl-f-{k}"><span>{E(s["f_" + k])}</span><input id="l-{k}" type="{typ}" value="{E(s["v_" + k])}"{" inputmode=url spellcheck=false" if k == "url" else ""}></label>'
    sizes = "".join(f'<option value="{w}x{h}"{" selected" if (w, h) == (70, 50) else ""}>{w} × {h} {"мм" if lang in ("ru", "kk") else "mm"}</option>' for w, h in ((58, 40), (70, 50), (100, 70), (100, 150)))
    return f"""<section class="pl-hero"><div class="pl-hero-t"><h1>{E(s['h1'])}</h1><p class="pl-lead">{E(s['lead'])}</p></div>
<div class="pl-stage" id="l-stage"><div id="l-preview" class="pl-preview"></div><p class="pl-qrnote" id="l-qrnote"></p></div></section>
<section class="pl-work" data-page="labels"><div class="pl-mode" role="tablist"><button type="button" role="tab" aria-selected="true" data-mode="one">{E(s['one'])}</button><button type="button" role="tab" aria-selected="false" data-mode="batch">{E(s['batch'])}</button></div>
<div class="pl-form" id="l-one">{''.join(inp(k, "date" if k == "next" else "text") for k in FIELDS)}</div>
<div class="pl-batch" id="l-batch" hidden><p class="pl-hint">{E(s['csv_h'])}</p><textarea id="l-csv" rows="7" spellcheck="false"></textarea>
<div class="pl-row"><label class="pl-btn">{E(s['csv_file'])}<input type="file" id="l-csvfile" accept=".csv,text/csv" hidden></label><button type="button" class="pl-btn" id="l-tpl">{E(s['csvx'])}</button><b id="l-count"></b></div></div>
<div class="pl-row pl-opts"><label class="pl-f"><span>{E(s['size'])}</span><select id="l-size">{sizes}</select></label>
<label class="pl-f"><span>{E(s['style'])}</span><select id="l-style"><option value="plate">{E(s['st_plate'])}</option><option value="tag">{E(s['st_tag'])}</option><option value="warn">{E(s['st_warn'])}</option></select></label>
<label class="pl-f pl-copies"><span>{E(s['copies'])}</span><input type="number" id="l-copies" value="1" min="1" max="50"></label></div>
<div class="pl-row"><button type="button" class="pl-btn pl-primary" id="l-print">{E(s['print_'])}</button><button type="button" class="pl-btn" id="l-svg">{E(s['svg'])}</button></div>
<p class="pl-note">{E(s['note'])}</p></section><div class="pl-sheet" id="l-sheet" aria-hidden="true"></div>"""


UNITS_T = {"ru": ("U, В", "I, А", "R, Ом", "P, Вт"), "kk": ("U, В", "I, А", "R, Ом", "P, Вт"), "en": ("U, V", "I, A", "R, Ω", "P, W")}


def calc(s, lang):
    numr = lambda lab, i, v="", st="any": f'<label class="pl-f"><span>{E(lab)}</span><input type="number" id="{i}" value="{v}" step="{st}" inputmode="decimal"></label>'
    num = lambda k, i, v="", st="any": numr(s[k], i, v, st)
    plate = lambda key, body, formula, note="": f'<article class="pl-plate" id="k-{key}"><header><i></i><h2>{E(s["k_" + key])}</h2><i></i></header>{body}<output class="pl-out" id="o-{key}" aria-live="polite"></output><p class="pl-formula">{E(formula)}</p>{f"<p class=pl-note>{E(note)}</p>" if note else ""}<i class="pl-rv"></i></article>'
    U_ = UNITS_T[lang]
    cats = "".join(f'<option value="{c}">{E(s["c_" + c])}</option>' for c in ("pressure", "flow", "power", "length", "torque", "temperature"))
    return f"""<section class="pl-chero"><h1>{E(s['c_h1'])}</h1><p class="pl-lead">{E(s['c_lead'])}</p></section><section class="pl-grid" data-page="calc">
{plate("ohm", f'<p class="pl-hint">{E(s["k_ohm_n"])}</p><div class="pl-row4">' + numr(U_[0], "c-u", "230") + numr(U_[1], "c-i", "") + numr(U_[2], "c-r", "") + numr(U_[3], "c-p", "2300") + "</div>", s["fo"])}
{plate("3ph", '<div class="pl-row4">' + num("u_line", "c-u3", "400") + num("i_a", "c-i3", "10") + num("cos", "c-c3", "0.85", "0.01") + "</div>", s["f3"])}
{plate("mot", '<div class="pl-row4">' + num("p_kw", "c-pk", "15") + num("u_line", "c-um", "400") + num("cos", "c-cm", "0.85", "0.01") + num("eff", "c-em", "0.9", "0.01") + "</div>", s["fm"])}
{plate("vd", f'<div class="pl-row4"><label class="pl-f"><span>{E(s["phases"])}</span><select id="c-ph"><option value="3">{E(s["ph3"])}</option><option value="1">{E(s["ph1"])}</option></select></label>' + num("u_line", "c-uv", "400") + num("i_a", "c-iv", "50") + num("len_m", "c-l", "100") + num("sec", "c-s", "16") + f'<label class="pl-f"><span>{E(s["mat"])}</span><select id="c-mat"><option value="cu">{E(s["cu"])}</option><option value="al">{E(s["al"])}</option></select></label>' + num("cos", "c-cv", "0.9", "0.01") + "</div>", s["fv"], s["vd_note"])}
{plate("pipe", '<div class="pl-row4">' + num("q_m3h", "c-q", "36") + num("d_mm", "c-d", "100") + num("v_ms", "c-v", "1.5", "0.1") + "</div>", s["fp"], s["pipe_note"])}
{plate("unit", f'<div class="pl-row4"><label class="pl-f"><span>{E(s["cat"])}</span><select id="c-cat">{cats}</select></label>' + num("val", "c-x", "1") + f'<label class="pl-f"><span>{E(s["frm"])}</span><select id="c-from"></select></label><label class="pl-f"><span>{E(s["to"])}</span><select id="c-to"></select></label></div>', "")}
</section>"""


def tail(s, lang):
    return f"""<section class="pl-help" id="help"><div><h2>{E(s['help_h'])}</h2><p>{E(s['help_p'])}</p></div><div>{kit.lead_form(lang, "plant-help", fields=("name", "contact", "message"), placeholder=s['help_ph'])}</div></section>"""


def related(s, lang, p):
    L = [(kit.url(lang, "eng-calc" if p == "" else ""), s["nav_calc"] if p == "" else s["nav_lab"])]
    sfx = "" if lang == "ru" else lang + "/"
    L += [("https://technical.disserio.com/" + sfx, s["rel_tech"]), ("https://engineering.disserio.com/" + sfx, s["rel_eng"]), ("https://cad.disserio.com/", s["rel_cad"])]
    return f'<section class="pl-rel"><h2>{E(s["related"])}</h2><div>' + "".join(f'<a href="{h}">{E(t)}</a>' for h, t in L) + "</div></section>"


def build(d, u, page_indexable, tools=()):
    font_css, files = kit.fonts(FONTS)
    ahash = kit.copy_assets(HERE, d, files, font_css)
    site = {"uid": UID, "name": {l: S[l]["name"] for l in LANGS}, "light": LIGHT, "dark": DARK, "preload": ["commissioner-latin.woff2"], "sb_key": kit.sb_key()}
    out = {}
    for lang in LANGS:
        s = S[lang]
        nav = [(kit.url(lang, ""), s["nav_lab"]), (kit.url(lang, "eng-calc"), s["nav_calc"]), (kit.url(lang, "") + "#help", s["nav_help"])]
        keep = {k: v for k, v in s.items() if not k.endswith(("_t", "_d")) and k not in ("t_home", "d_home")}
        for p in PAGES:
            rel = kit.url(lang, p)
            title, desc = {"": (s["t_home"], s["d_home"]), "eng-calc": (s["c_t"], s["c_d"])}[p]
            body = tabs(s, lang, p) + (labels(s, lang) if p == "" else calc(s, lang)) + tail(s, lang) + related(s, lang, p)
            ok = is_indexable(u, rel, page_indexable)
            ld = [{"@context": "https://schema.org", "@type": "WebApplication", "name": title.split(" | ")[0], "url": f"https://{kit.host(UID)}{rel}", "inLanguage": lang,
                   "applicationCategory": "BusinessApplication", "operatingSystem": "Any", "isAccessibleForFree": True, "description": desc}]
            site["scripts_html"] = (f'<script>window.__PL={json.dumps({"s": keep, "lang": lang}, ensure_ascii=False)}</script>'
                                    f'<script src="/assets/vendor/qrcode.js?v={ahash}" defer></script><script src="/assets/plant-engine.js?v={ahash}" defer></script><script src="/assets/plant.js?v={ahash}" defer></script>')
            html = kit.doc(site=site, lang=lang, path=p, title=title, desc=desc, body=body, robots="index,follow" if ok else "noindex,nofollow",
                           langs=LANGS, ahash=ahash, nav=nav, ld=ld, body_class="plant")
            dd = os.path.join(d, rel.strip("/")); os.makedirs(dd, exist_ok=True)
            open(os.path.join(dd, "index.html"), "w", encoding="utf-8").write(html)
            out[rel] = ok
    kit.write_404(d, site, ahash)
    return out


LANGS = kit.languages(UID, globals())
