"""visibility.disserio.com — «обсерватория»: тёмная карта ответов (матрица запросов × ассистентов), радар доли упоминаний,
список цитируемых сайтов, динамика. Ответы вставляет пользователь; пример помечен."""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(os.path.dirname(HERE), "_kit")); sys.path.insert(0, HERE)
import kit  # noqa: E402
from t_vis import S, ENGINES, DEMO  # noqa: E402

E = kit.E
UID = "visibility"
PAGES = [""]
OWN_PAGES = True
FONTS = [("Geologica", "geologica"), ("Fira Code", "fira-code")]
LIGHT = {"bg": "#f5f7fb", "fg": "#0e1726", "accent": "#0f8f82", "link": "#0b7a6f", "onacc": "#ffffff"}
DARK = {"bg": "#0a0f1a", "fg": "#e3e8f2", "accent": "#14b8a6", "link": "#5eead4", "onacc": "#0a0f1a"}


def records(u):
    pages = u.get("pages", {})
    return {kit.url(l, p): (u.get("home") if (l == "ru" and not p) else pages.get("/".join(x for x in (l if l != "ru" else "", p) if x))) for l in LANGS for p in PAGES}


def is_indexable(u, rel, page_indexable):
    return page_indexable(u, records(u).get(rel))


def app(s, lang):
    f = lambda k, i, tag="input", extra="": f'<label class="v-f v-f-{i}"><span>{E(s[k])}</span>' + (f'<textarea id="{i}" rows="3"{extra}></textarea>' if tag == "ta" else f'<input id="{i}"{extra}>') + "</label>"
    eng = "".join(f'<option>{E(e)}</option>' for e in ENGINES) + f'<option value="other">{E(s["other"])}</option>'
    return f"""<section class="v-hero"><h1>{E(s['h1'])}</h1><p class="v-lead">{E(s['lead'])}</p></section>
<section class="v-app" data-page="vis">
<div class="v-demo" id="v-demo" hidden><b>{E(s['sample'])}</b> {E(s['sample_note'])} <button type="button" class="v-btn v-sm" id="v-clear">{E(s['clear'])}</button></div>
<div class="v-grid">
 <div class="v-col">
  <div class="v-card"><div class="v-two">{f('p_brand', 'v-brand')}{f('p_domain', 'v-domain', extra=' inputmode="url" spellcheck="false"')}</div>{f('p_aliases', 'v-aliases')}<div class="v-two">{f('p_cat', 'v-cat')}{f('p_market', 'v-market')}</div>{f('p_comp', 'v-comp', 'ta')}
   <button type="button" class="v-btn" id="v-gen">{E(s['gen'])}</button></div>
  <div class="v-card"><h2>{E(s['prompts'])}</h2><ol class="v-prompts" id="v-prompts"></ol><form class="v-addp" id="v-addpf"><input id="v-addp" placeholder="{E(s['add_p'])}" aria-label="{E(s['add_p'])}"><button class="v-btn v-sm" type="submit">+</button></form></div>
 </div>
 <div class="v-col">
  <form class="v-card" id="v-addf"><h2>{E(s['add_h'])}</h2><div class="v-two"><label class="v-f"><span>{E(s['engine'])}</span><select id="v-engine">{eng}</select></label><label class="v-f"><span>{E(s['date'])}</span><input type="date" id="v-date"></label></div>
   <label class="v-f"><span>{E(s['prompt'])}</span><select id="v-prompt"></select></label><label class="v-f"><span>{E(s['answer'])}</span><textarea id="v-answer" rows="7" required></textarea></label>
   <div class="v-live" id="v-live" hidden><h3>{E(s['live'])}</h3><p id="v-lsum"></p><div class="v-hl" id="v-hl"></div></div><button class="v-btn v-primary" type="submit">{E(s['add'])}</button></form>
 </div>
</div>
<div class="v-dash" id="v-dash"><h2>{E(s['dash'])}</h2><div class="v-kpi" id="v-kpi"></div><p class="v-none" id="v-none">{E(s['none'])}</p>
 <div class="v-panels"><div class="v-card"><h3>{E(s['sov'])}</h3><div id="v-sov"></div></div><div class="v-card"><h3>{E(s['trend'])}</h3><div id="v-trend"></div></div>
 <div class="v-card v-wide"><h3>{E(s['matrix'])}</h3><div class="v-mwrap" id="v-matrix"></div></div><div class="v-card"><h3>{E(s['doms'])}</h3><ol class="v-doms" id="v-doms"></ol></div>
 <div class="v-card"><h3>{E(s['runs_h'])}</h3><ul class="v-runs" id="v-runs"></ul><div class="v-row"><button type="button" class="v-btn v-sm" data-x="csv">{E(s['csv'])}</button><button type="button" class="v-btn v-sm" data-x="json">{E(s['json'])}</button><label class="v-btn v-sm">{E(s['imp'])}<input type="file" id="v-imp" accept=".json,application/json" hidden></label></div></div></div></div>
</section>
<section class="v-method" id="method"><h2>{E(s['method_h'])}</h2><ul>{''.join(f'<li>{E(x)}</li>' for x in s['method'])}</ul></section>"""


def tail(s, lang):
    return f"""<section class="v-help" id="help"><div><h2>{E(s['help_h'])}</h2><p>{E(s['help_p'])}</p></div><div>{kit.lead_form(lang, "visibility-help", fields=("name", "contact", "message"), placeholder=s['help_ph'])}</div></section>"""


def related(s, lang):
    sfx = "" if lang == "ru" else lang + "/"
    L = [("https://seo.disserio.com/" + sfx, s["rel_seo"]), ("https://social.disserio.com/" + sfx, s["rel_soc"]), ("https://business.disserio.com/" + sfx, s["rel_biz"])]
    return f'<section class="v-rel"><h2>{E(s["related"])}</h2><div>' + "".join(f'<a href="{h}">{E(t)}</a>' for h, t in L) + "</div></section>"


def build(d, u, page_indexable, tools=()):
    font_css, files = kit.fonts(FONTS)
    ahash = kit.copy_assets(HERE, d, files, font_css)
    site = {"uid": UID, "name": {l: S[l]["name"] for l in LANGS}, "light": LIGHT, "dark": DARK, "preload": ["geologica-latin.woff2"], "sb_key": kit.sb_key()}
    out = {}
    for lang in LANGS:
        s = S[lang]
        nav = [(kit.url(lang, ""), s["nav_app"]), (kit.url(lang, "") + "#method", s["nav_method"]), (kit.url(lang, "") + "#help", s["nav_help"])]
        keep = {k: v for k, v in s.items() if k not in ("t_home", "d_home")}
        rel = kit.url(lang, "")
        title, desc = s["t_home"], s["d_home"]
        ok = is_indexable(u, rel, page_indexable)
        ld = [{"@context": "https://schema.org", "@type": "WebApplication", "name": title.split(" | ")[0], "url": f"https://{kit.host(UID)}{rel}", "inLanguage": lang,
               "applicationCategory": "BusinessApplication", "operatingSystem": "Any", "isAccessibleForFree": True, "description": desc}]
        data = {"s": keep, "lang": lang, "demo": DEMO[lang]}
        site["scripts_html"] = (f'<script type="application/json" id="v-data">{json.dumps(data, ensure_ascii=False).replace("</", "<" + chr(92) + "/")}</script>'
                                f'<script src="/assets/vis-engine.js?v={ahash}" defer></script><script src="/assets/vis.js?v={ahash}" defer></script>')
        html = kit.doc(site=site, lang=lang, path="", title=title, desc=desc, body=app(s, lang) + tail(s, lang) + related(s, lang), robots="index,follow" if ok else "noindex,nofollow",
                       langs=LANGS, ahash=ahash, nav=nav, ld=ld, body_class="vis")
        dd = os.path.join(d, rel.strip("/")); os.makedirs(dd, exist_ok=True)
        open(os.path.join(dd, "index.html"), "w", encoding="utf-8").write(html)
        out[rel] = ok
    kit.write_404(d, site, ahash)
    return out


LANGS = kit.languages(UID, globals())
