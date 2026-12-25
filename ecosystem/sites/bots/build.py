"""bots.disserio.com — «конструктор сценария»: слева схема шагов и редактор, справа живой чат в рамке телефона
(свой нейтральный мессенджер, без копирования чужих интерфейсов). Код бота скачивается, токен не вводится."""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(os.path.dirname(HERE), "_kit")); sys.path.insert(0, HERE)
import kit  # noqa: E402
from t_bots import S, TEMPLATES  # noqa: E402

E = kit.E
UID = "bots"
PAGES = [""]
OWN_PAGES = True
FONTS = [("Nunito", "nunito")]
LIGHT = {"bg": "#eef3f8", "fg": "#14202b", "accent": "#0a6fd6", "link": "#085bb0", "onacc": "#ffffff"}
DARK = {"bg": "#0f1720", "fg": "#e6edf4", "accent": "#3d9bff", "link": "#7ab8ff", "onacc": "#0f1720"}


def records(u):
    pages = u.get("pages", {})
    return {kit.url(l, p): (u.get("home") if (l == "ru" and not p) else pages.get("/".join(x for x in (l if l != "ru" else "", p) if x))) for l in LANGS for p in PAGES}


def is_indexable(u, rel, page_indexable):
    return page_indexable(u, records(u).get(rel))


def app(s, lang):
    tpls = "".join(f'<option value="{k}">{E(s["tpl_" + k])}</option>' for k in ("book", "faq", "lead", "empty"))
    return f"""<section class="b-hero"><h1>{E(s['h1'])}</h1><p class="b-lead">{E(s['lead'])}</p></section>
<section class="b-app" data-page="build">
<div class="b-left">
 <div class="b-bar"><label class="b-f b-inline"><span>{E(s['tpl'])}</span><select id="b-tpl">{tpls}</select></label><button type="button" class="b-btn" id="b-add">+ {E(s['add'])}</button></div>
 <div class="b-scheme" id="b-scheme" aria-label="{E(s['scheme'])}"><svg id="b-wires" aria-hidden="true"></svg><div id="b-nodes"></div></div>
 <div class="b-edit" id="b-edit"></div>
</div>
<aside class="b-right"><div class="b-phone"><div class="b-ph-top"><span class="b-ph-av">B</span><b id="b-bname"></b><button type="button" class="b-btn b-sm" id="b-restart">{E(s['restart'])}</button></div>
 <div class="b-chat" id="b-chat" aria-live="polite"></div>
 <form class="b-say" id="b-sayf"><input id="b-say" placeholder="{E(s['say'])}" autocomplete="off" aria-label="{E(s['say'])}"><button type="submit" class="b-btn b-primary">{E(s['send'])}</button></form></div></aside>
</section>
<section class="b-out"><div class="b-issues"><h2>{E(s['issues'])}</h2><ul id="b-issues"></ul></div>
<div class="b-exp"><h2>{E(s['exp'])}</h2><div class="b-row"><button type="button" class="b-btn b-primary" data-exp="py">{E(s['exp_py'])}</button><button type="button" class="b-btn" data-exp="js">{E(s['exp_js'])}</button><button type="button" class="b-btn" data-exp="json">{E(s['exp_json'])}</button><label class="b-btn">{E(s['imp'])}<input type="file" id="b-imp" accept=".json,application/json" hidden></label></div>
<h3>{E(s['run_h'])}</h3><ol class="b-run"><li>{E(s['run1'])}</li><li>{E(s['run2'])}</li><li>{E(s['run3'])}</li></ol><p class="b-note">{E(s['local'])}</p></div></section>
<script type="application/json" id="b-templates">{json.dumps(TEMPLATES[lang], ensure_ascii=False).replace("</", "<\\/")}</script>"""


def tail(s, lang):
    return f"""<section class="b-help" id="help"><div><h2>{E(s['help_h'])}</h2><p>{E(s['help_p'])}</p></div><div>{kit.lead_form(lang, "bots-help", fields=("name", "contact", "message"), placeholder=s['help_ph'])}</div></section>"""


def related(s, lang):
    sfx = "" if lang == "ru" else lang + "/"
    L = [("https://automation.disserio.com/" + sfx, s["rel_auto"]), ("https://software.disserio.com/" + sfx, s["rel_soft"]), ("https://post.disserio.com/" + sfx, s["rel_post"])]
    return f'<section class="b-rel"><h2>{E(s["related"])}</h2><div>' + "".join(f'<a href="{h}">{E(t)}</a>' for h, t in L) + "</div></section>"


def build(d, u, page_indexable, tools=()):
    font_css, files = kit.fonts(FONTS)
    ahash = kit.copy_assets(HERE, d, files, font_css)
    site = {"uid": UID, "name": {l: S[l]["name"] for l in LANGS}, "light": LIGHT, "dark": DARK, "preload": ["nunito-latin.woff2"], "sb_key": kit.sb_key()}
    out = {}
    for lang in LANGS:
        s = S[lang]
        nav = [(kit.url(lang, ""), s["nav_build"]), (kit.url(lang, "") + "#help", s["nav_help"])]
        keep = {k: v for k, v in s.items() if k not in ("t_home", "d_home")}
        rel = kit.url(lang, "")
        title, desc = s["t_home"], s["d_home"]
        ok = is_indexable(u, rel, page_indexable)
        ld = [{"@context": "https://schema.org", "@type": "WebApplication", "name": title.split(" | ")[0], "url": f"https://{kit.host(UID)}{rel}", "inLanguage": lang,
               "applicationCategory": "DeveloperApplication", "operatingSystem": "Any", "isAccessibleForFree": True, "description": desc}]
        site["scripts_html"] = (f'<script>window.__B={json.dumps({"s": keep, "lang": lang}, ensure_ascii=False)}</script>'
                                f'<script src="/assets/bots-engine.js?v={ahash}" defer></script><script src="/assets/bots.js?v={ahash}" defer></script>')
        html = kit.doc(site=site, lang=lang, path="", title=title, desc=desc, body=app(s, lang) + tail(s, lang) + related(s, lang), robots="index,follow" if ok else "noindex,nofollow",
                       langs=LANGS, ahash=ahash, nav=nav, ld=ld, body_class="bots")
        dd = os.path.join(d, rel.strip("/")); os.makedirs(dd, exist_ok=True)
        open(os.path.join(dd, "index.html"), "w", encoding="utf-8").write(html)
        out[rel] = ok
    kit.write_404(d, site, ahash)
    return out


LANGS = kit.languages(UID, globals())
