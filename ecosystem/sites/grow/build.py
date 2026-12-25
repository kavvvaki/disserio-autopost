"""grow.disserio.com — «тренировочный дневник»: график недель с отметками решений, тепловая карта дней и часов,
форматы и заголовки, лучшие и слабые публикации; /ab/ — калькулятор A/B-теста CTR."""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(os.path.dirname(HERE), "_kit")); sys.path.insert(0, HERE)
import kit  # noqa: E402
from t_grow import S, DEMO_TITLES, DEMO_DEC  # noqa: E402

E = kit.E
UID = "grow"
PAGES = ["", "ab"]
OWN_PAGES = True
FONTS = [("Manrope", "manrope")]
LIGHT = {"bg": "#f8f9f4", "fg": "#1a1d16", "accent": "#4d7c0f", "link": "#3f6212", "onacc": "#ffffff"}
DARK = {"bg": "#12140f", "fg": "#e8ebe2", "accent": "#a3d65c", "link": "#bef264", "onacc": "#12140f"}


def records(u):
    pages = u.get("pages", {})
    return {kit.url(l, p): (u.get("home") if (l == "ru" and not p) else pages.get("/".join(x for x in (l if l != "ru" else "", p) if x))) for l in LANGS for p in PAGES}


def is_indexable(u, rel, page_indexable):
    return page_indexable(u, records(u).get(rel))


def tabs(s, lang, cur):
    return '<nav class="g-tabs" aria-label="' + E(s["name"]) + '">' + "".join(f'<a href="{kit.url(lang, p)}"{" aria-current=page" if p == cur else ""}>{E(t)}</a>' for p, t in (("", s["nav_lab"]), ("ab", s["nav_ab"]))) + "</nav>"


def lab(s, lang):
    return f"""<section class="g-hero"><h1>{E(s['h1'])}</h1><p class="g-lead">{E(s['lead'])}</p></section>
<section class="g-app" data-page="lab">
<div class="g-load"><label class="g-btn g-primary">{E(s['load'])}<input type="file" id="g-file" accept=".csv,.tsv,text/csv" hidden></label><details><summary>{E(s['paste'])}</summary><textarea id="g-paste" rows="5" spellcheck="false"></textarea><button type="button" class="g-btn" id="g-parse">{E(s['parse'])}</button></details><span class="g-cols" id="g-cols"></span></div>
<p class="g-demo" id="g-demo" hidden><b>{E(s['sample'])}.</b> {E(s['sample_note'])}</p><p class="g-err" id="g-err" role="status"></p>
<div class="g-kpi" id="g-kpi"></div>
<article class="g-page"><h2>{E(s['chart'])}</h2><div id="g-chart" class="g-chart"></div>
<form class="g-dec" id="g-decf"><b>{E(s['dec'])}</b><label><span>{E(s['dec_date'])}</span><input type="date" name="date" required></label><label class="g-grow"><span>{E(s['dec_text'])}</span><input name="text" required></label><button class="g-btn g-sm" type="submit">{E(s['dec_add'])}</button></form>
<ul class="g-decs" id="g-decs"></ul><p class="g-note">{E(s['dec_note'])}</p></article>
<div class="g-two"><article class="g-page"><h2>{E(s['heat'])}</h2><div id="g-heat"></div><p class="g-best" id="g-best"></p><p class="g-note">{E(s['heat_note'])}</p></article>
<article class="g-page"><h2>{E(s['fmt'])}</h2><div id="g-fmt"></div><h2>{E(s['tit'])}</h2><div id="g-tit"></div></article></div>
<div class="g-two"><article class="g-page"><h2>{E(s['topb'])}</h2><ol class="g-top" id="g-topb"></ol></article><article class="g-page"><h2>{E(s['topw'])}</h2><ol class="g-top" id="g-topw"></ol></article></div>
<div class="g-row"><button type="button" class="g-btn" id="g-rep">{E(s['rep'])}</button></div>
<p class="g-note">{E(s['local'])} {E(s['limits'])}</p></section>"""


def ab(s, lang):
    v = lambda k, n, c: f'<fieldset class="g-var"><legend>{E(s[k])}</legend><label><span>{E(s["shows"])}</span><input type="number" min="0" id="ab-n{k[-1]}" value="{n}"></label><label><span>{E(s["clicks"])}</span><input type="number" min="0" id="ab-c{k[-1]}" value="{c}"></label><b class="g-ctr" id="ab-ctr{k[-1]}"></b></fieldset>'
    return f"""<section class="g-hero"><h1>{E(s['ab_h1'])}</h1><p class="g-lead">{E(s['ab_lead'])}</p></section>
<section class="g-app" data-page="ab"><article class="g-page"><div class="g-vars">{v('va', 8200, 340)}{v('vb', 8050, 402)}</div><div class="g-abres" id="ab-res" aria-live="polite"></div></article>
<article class="g-page"><h2>{E(s['ss_h'])}</h2><div class="g-vars"><label><span>{E(s['ss_base'])}</span><input type="number" step="0.1" min="0.1" id="ss-b" value="4"></label><label><span>{E(s['ss_lift'])}</span><input type="number" step="1" min="1" id="ss-l" value="15"></label></div><p class="g-best" id="ss-res"></p></article>
<p class="g-note">{E(s['limits'])}</p></section>"""


def tail(s, lang):
    return f"""<section class="g-help" id="help"><div><h2>{E(s['help_h'])}</h2><p>{E(s['help_p'])}</p></div><div>{kit.lead_form(lang, "grow-help", fields=("name", "contact", "message"), placeholder=s['help_ph'])}</div></section>"""


def related(s, lang):
    sfx = "" if lang == "ru" else lang + "/"
    L = [("https://post.disserio.com/" + sfx, s["rel_post"]), ("https://social.disserio.com/" + sfx, s["rel_soc"]), ("https://visibility.disserio.com/" + sfx, s["rel_vis"])]
    return f'<section class="g-rel"><h2>{E(s["related"])}</h2><div>' + "".join(f'<a href="{h}">{E(t)}</a>' for h, t in L) + "</div></section>"


def build(d, u, page_indexable, tools=()):
    font_css, files = kit.fonts(FONTS)
    ahash = kit.copy_assets(HERE, d, files, font_css)
    site = {"uid": UID, "name": {l: S[l]["name"] for l in LANGS}, "light": LIGHT, "dark": DARK, "preload": ["manrope-latin.woff2"], "sb_key": kit.sb_key()}
    out = {}
    for lang in LANGS:
        s = S[lang]
        nav = [(kit.url(lang, ""), s["nav_lab"]), (kit.url(lang, "ab"), s["nav_ab"]), (kit.url(lang, "") + "#help", s["nav_help"])]
        keep = {k: v for k, v in s.items() if not k.endswith(("_t", "_d")) and k not in ("t_home", "d_home")}
        for p in PAGES:
            rel = kit.url(lang, p)
            title, desc = (s["t_home"], s["d_home"]) if p == "" else (s["ab_t"], s["ab_d"])
            body = tabs(s, lang, p) + (lab(s, lang) if p == "" else ab(s, lang)) + tail(s, lang) + related(s, lang)
            ok = is_indexable(u, rel, page_indexable)
            ld = [{"@context": "https://schema.org", "@type": "WebApplication", "name": title.split(" | ")[0], "url": f"https://{kit.host(UID)}{rel}", "inLanguage": lang,
                   "applicationCategory": "BusinessApplication", "operatingSystem": "Any", "isAccessibleForFree": True, "description": desc}]
            data = {"s": keep, "lang": lang, "titles": DEMO_TITLES[lang], "dec": DEMO_DEC[lang]}
            site["scripts_html"] = (f'<script type="application/json" id="g-data">{json.dumps(data, ensure_ascii=False).replace("</", "<" + chr(92) + "/")}</script>'
                                    f'<script src="/assets/grow-engine.js?v={ahash}" defer></script><script src="/assets/grow.js?v={ahash}" defer></script>')
            html = kit.doc(site=site, lang=lang, path=p, title=title, desc=desc, body=body, robots="index,follow" if ok else "noindex,nofollow",
                           langs=LANGS, ahash=ahash, nav=nav, ld=ld, body_class="grow")
            dd = os.path.join(d, rel.strip("/")); os.makedirs(dd, exist_ok=True)
            open(os.path.join(dd, "index.html"), "w", encoding="utf-8").write(html)
            out[rel] = ok
    kit.write_404(d, site, ahash)
    return out


LANGS = kit.languages(UID, globals())
