"""dev.disserio.com — «рабочее место разработчика»: палитра команд (Ctrl+K), два окна вход/результат и строка состояния редактора.
16 преобразований в браузере (assets/dev-engine.js). Прежний адрес /toolkit/ сохранён; отдельные страницы для частых запросов: /json/ /jwt/ /regex/ /cron/."""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(os.path.dirname(HERE), "_kit")); sys.path.insert(0, HERE)
import kit  # noqa: E402
from t_dev import S, TOOLS, SAMPLES, DIFF_B  # noqa: E402

E = kit.E
UID = "dev"
PAGES = ["", "toolkit", "json", "jwt", "regex", "cron"]
OWN_PAGES = True
FONTS = [("JetBrains Mono", "jetbrains-mono"), ("Inter Tight", "inter-tight")]
LIGHT = {"bg": "#ffffff", "fg": "#1f2328", "accent": "#1a7f37", "link": "#0b6e2e", "onacc": "#ffffff"}
DARK = {"bg": "#0d1117", "fg": "#e6edf3", "accent": "#3fb950", "link": "#56d364", "onacc": "#0d1117"}
START = {"": "json", "toolkit": "json", "json": "json", "jwt": "jwt", "regex": "regex", "cron": "cron"}


def records(u):
    pages = u.get("pages", {})
    return {kit.url(l, p): (u.get("home") if (l == "ru" and not p) else pages.get("/".join(x for x in (l if l != "ru" else "", p) if x))) for l in LANGS for p in PAGES}


def is_indexable(u, rel, page_indexable):
    return page_indexable(u, records(u).get(rel))


def workbench(s, lang, start):
    rail = "".join(f'<li><button type="button" data-tool="{t}"{" aria-current=true" if t == start else ""}><span class="nm">{E(s["tool_" + t])}</span></button></li>' for t in TOOLS)
    return f"""<section class="d-bench" id="bench" data-start="{start}">
<aside class="d-rail"><button type="button" class="d-palette-btn" id="d-pal-open"><span>{E(s['palette'])}</span><kbd>Ctrl K</kbd></button><ol class="d-tools" id="d-tools">{rail}</ol></aside>
<div class="d-main">
<header class="d-head"><div><h2 id="d-title"></h2><p id="d-desc"></p></div><div class="d-opts" id="d-opts"></div></header>
<div class="d-panes" id="d-panes">
<div class="d-pane"><div class="d-pane-h"><label for="d-in">{E(s['input'])}</label><span class="d-acts"><button type="button" class="d-x" id="d-sample">{E(s['sample'])}</button><button type="button" class="d-x" id="d-clear">{E(s['clear'])}</button></span></div>
<textarea id="d-in" spellcheck="false" autocapitalize="off" autocomplete="off"></textarea>
<div class="d-b" id="d-bwrap" hidden><div class="d-pane-h"><label for="d-in-b">{E(s['input_b'])}</label></div><textarea id="d-in-b" spellcheck="false" wrap="off"></textarea></div></div>
<div class="d-pane"><div class="d-pane-h"><span>{E(s['output'])}</span><span class="d-acts"><button type="button" class="d-x" id="d-swap">{E(s['swap'])}</button><button type="button" class="d-x" id="d-dl">{E(s['download'])}</button><button type="button" class="d-x d-x-main" id="d-copy">{E(s['copy'])}</button></span></div>
<pre class="d-out" id="d-out" tabindex="0" aria-live="polite"></pre></div>
</div>
<footer class="d-status" id="d-status" role="status"><span class="d-dot"></span><span id="d-st-msg">{E(s['ready'])}</span><span class="d-st-r" id="d-st-r"></span></footer>
</div></section>
<dialog class="d-pal" id="d-pal" aria-label="{E(s['palette'])}"><input id="d-pal-q" placeholder="{E(s['palette_ph'])}" autocomplete="off" spellcheck="false"><ol id="d-pal-list"></ol></dialog>"""


def body(s, lang, p):
    h1, lead = {"": (s["h1"], s["lead"]), "toolkit": (s["tk_h1"], s["tk_lead"]), "json": (s["json_h1"], s["json_lead"]), "jwt": (s["jwt_h1"], s["jwt_lead"]),
                "regex": (s["regex_h1"], s["regex_lead"]), "cron": (s["cron_h1"], s["cron_lead"])}[p]
    cat = "".join(f'<li><a href="{kit.url(lang, "toolkit")}#{t}" data-go="{t}"><b>{E(s["tool_" + t])}</b><span>{E(s["desc_" + t])}</span></a></li>' for t in TOOLS)
    faq = "".join(f"<details><summary>{E(s[f'q{i}'])}</summary><p>{E(s[f'a{i}'])}</p></details>" for i in range(1, 5))
    rel = [("https://convert.disserio.com/" + ("" if lang == "ru" else lang + "/"), s["rel_convert"]), ("https://seo.disserio.com/", s["rel_seo"]), ("https://software.disserio.com/", s["rel_software"])]
    return (f'<section class="d-hero"><h1>{E(h1)}</h1><p class="d-lead">{E(lead)}</p></section>' + workbench(s, lang, START[p])
            + f'<section class="d-cat"><h2>{E(s["cat_h"])}</h2><ul>{cat}</ul></section>'
            + f'<section class="d-two"><div><h2>{E(s["priv_h"])}</h2><p>{E(s["priv_p"])}</p></div><div class="d-faq" id="faq"><h2>{E(s["faq_h"])}</h2>{faq}</div></section>'
            + f'<section class="d-dev" id="dev"><div><h2>{E(s["dev_h"])}</h2><p>{E(s["dev_p"])}</p><a class="d-arrow" href="https://software.disserio.com/">{E(s["dev_link"])}</a></div><div>{kit.lead_form(lang, "dev-build", fields=("name", "contact", "message"), placeholder=s["dev_ph"])}</div></section>'
            + f'<section class="d-rel"><h2>{E(s["related"])}</h2><div>' + "".join(f'<a href="{h}">{E(t)}</a>' for h, t in rel) + "</div></section>")


def build(d, u, page_indexable, tools=()):
    font_css, files = kit.fonts(FONTS)
    ahash = kit.copy_assets(HERE, d, files, font_css)
    site = {"uid": UID, "name": {l: S[l]["name"] for l in LANGS}, "light": LIGHT, "dark": DARK, "preload": ["jetbrains-mono-latin.woff2"], "sb_key": kit.sb_key()}
    out = {}
    for lang in LANGS:
        s = S[lang]
        nav = [(kit.url(lang, "toolkit"), s["nav_tools"]), (kit.url(lang, "json"), s["nav_json"]), (kit.url(lang, "jwt"), s["nav_jwt"]), (kit.url(lang, "regex"), s["nav_regex"]), (kit.url(lang, "cron"), s["nav_cron"]), (kit.url(lang, "") + "#dev", s["nav_dev"])]
        skip = ("t_", "d_home", "q1", "q2", "q3", "q4", "a1", "a2", "a3", "a4", "faq", "priv", "dev_", "cat_h", "related", "rel_", "nav_", "h1", "lead", "json_h1", "json_lead", "jwt_h1", "jwt_lead", "regex_h1", "regex_lead", "cron_h1", "cron_lead", "tk_")
        ws = {k: v for k, v in s.items() if not k.startswith(skip)}
        for p in PAGES:
            rel = kit.url(lang, p)
            title = {"": s["t_home"], "toolkit": s["tk_h1"] + " | DISSERIO", "json": s["json_h1"] + " | DISSERIO", "jwt": s["jwt_h1"] + " | DISSERIO", "regex": s["regex_h1"] + " | DISSERIO", "cron": s["cron_h1"] + " | DISSERIO"}[p]
            desc = {"": s["d_home"], "toolkit": s["d_home"], "json": s["json_lead"] + " " + s["desc_json"], "jwt": s["jwt_lead"] + " " + s["jwt_note"], "regex": s["regex_lead"] + " " + s["a2"], "cron": s["cron_lead"] + " " + s["a4"]}[p]
            ok = is_indexable(u, rel, page_indexable)
            ld = [{"@context": "https://schema.org", "@type": "WebApplication", "name": title.split(" | ")[0], "url": f"https://{kit.host(UID)}{rel}", "inLanguage": lang,
                   "applicationCategory": "DeveloperApplication", "operatingSystem": "Any", "isAccessibleForFree": True, "description": desc},
                  {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": s[f"q{i}"], "acceptedAnswer": {"@type": "Answer", "text": s[f"a{i}"]}} for i in range(1, 5)]}]
            site["scripts_html"] = (f'<script>window.__D={json.dumps({"s": ws, "lang": lang, "samples": SAMPLES, "diffB": DIFF_B, "tools": TOOLS}, ensure_ascii=False)}</script>'
                                    f'<script src="/assets/vendor/js-yaml.min.js" defer></script><script src="/assets/vendor/sql-formatter.min.js" defer></script>'
                                    f'<script src="/assets/dev-engine.js?v={ahash}" defer></script><script src="/assets/dev.js?v={ahash}" defer></script>')
            html = kit.doc(site=site, lang=lang, path=p, title=title, desc=desc, body=body(s, lang, p), robots="index,follow" if ok else "noindex,nofollow",
                           langs=LANGS, ahash=ahash, nav=nav, ld=ld, body_class="dev")
            dd = os.path.join(d, rel.strip("/")); os.makedirs(dd, exist_ok=True)
            open(os.path.join(dd, "index.html"), "w", encoding="utf-8").write(html)
            out[rel] = ok
    kit.write_404(d, site, ahash)
    return out


LANGS = kit.languages(UID, globals())
