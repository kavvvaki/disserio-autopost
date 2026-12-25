"""write.disserio.com — «бумага и красный карандаш»: корректор с правками на полях, счётчик, регистр, транслит.
Всё считается в браузере (assets/engine.js). Заявка на редактуру человеком — через kit.lead_form → Supabase."""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(os.path.dirname(HERE), "_kit")); sys.path.insert(0, HERE)
import kit  # noqa: E402
from t_write import S  # noqa: E402

E = kit.E
UID = "write"
PAGES = ["", "counter", "text-utils", "translit"]   # text-utils — прежний адрес инструмента, сохраняем
OWN_PAGES = True
FONTS = [("Literata", "literata"), ("Onest", "onest")]
LIGHT = {"bg": "#fffefa", "fg": "#1f1e1c", "accent": "#c2410c", "link": "#b23a0a", "onacc": "#ffffff"}
DARK = {"bg": "#151413", "fg": "#eceae6", "accent": "#fb7a3c", "link": "#fb8a52", "onacc": "#151413"}


def records(u):
    pages = u.get("pages", {})
    return {kit.url(l, p): (u.get("home") if (l == "ru" and not p) else pages.get("/".join(x for x in (l if l != "ru" else "", p) if x))) for l in LANGS for p in PAGES}


def is_indexable(u, rel, page_indexable):
    return page_indexable(u, records(u).get(rel))


def tabs(s, lang, cur):
    items = [("", s["nav_check"]), ("counter", s["nav_count"]), ("text-utils", s["nav_case"]), ("translit", s["nav_translit"])]
    return '<nav class="w-tabs" aria-label="' + E(s["name"]) + '">' + "".join(
        f'<a href="{kit.url(lang, p)}"{" aria-current=page" if p == cur else ""}>{E(t)}</a>' for p, t in items) + "</nav>"


def home(s, lang):
    rules = "".join(f"<li>{E(r)}</li>" for r in s["rules"])
    faq = "".join(f"<details><summary>{E(s[f'q{i}'])}</summary><p>{E(s[f'a{i}'])}</p></details>" for i in range(1, 5))
    return f"""<section class="w-hero"><h1>{E(s['h1'])}</h1><p class="w-lead">{E(s['lead'])}</p></section>
<section class="w-desk" id="check" data-page="check">
<div class="w-sheet">
<div class="w-bar"><span class="w-meta" id="w-meta" aria-live="polite"></span>
<div class="w-btns"><button type="button" class="w-ghost" id="w-ex">{E(s['example'])}</button><button type="button" class="w-ghost" id="w-clear">{E(s['clear'])}</button><button type="button" class="w-ghost" id="w-copy">{E(s['copy'])}</button><button type="button" class="w-pen" id="w-fixall">{E(s['fix_all'])}</button></div></div>
<div class="w-paper"><div class="w-back" id="w-back" aria-hidden="true"></div>
<textarea id="w-text" spellcheck="true" aria-label="{E(s['editor_label'])}">{E(s['sample'])}</textarea></div>
</div>
<aside class="w-margin" aria-label="{E(s['notes'])}"><div class="w-mhead"><h2>{E(s['notes'])}</h2><div class="w-legend"><span class="lg typo">{E(s['n_typo'])}</span><span class="lg error">{E(s['n_error'])}</span><span class="lg style">{E(s['n_style'])}</span></div></div>
<ol class="w-notes" id="w-notes"></ol><p class="w-clean" id="w-clean" hidden>{E(s['clean'])}</p></aside>
</section>
<section class="w-two"><div><h2>{E(s['rules_h'])}</h2><ul class="w-list">{rules}</ul></div><div><h2>{E(s['limits_h'])}</h2><p>{E(s['limits'])}</p></div></section>
<section class="w-human" id="human"><div class="w-human-txt"><h2>{E(s['human_h'])}</h2><p>{E(s['human_p'])}</p></div>
<div class="w-human-form">{kit.lead_form(lang, "write-edit", fields=("name", "contact", "message", "deadline"), placeholder=s['human_ph'])}</div></section>
<section class="w-faq" id="faq"><h2>{E(s['faq_h'])}</h2>{faq}</section>"""


def counter(s, lang):
    cells = [("chars", s["s_chars"]), ("nospace", s["s_nospace"]), ("words", s["s_words"]), ("sent", s["s_sent"]), ("para", s["s_para"]),
             ("read", s["s_read"]), ("speak", s["s_speak"]), ("avg", s["s_avg"]), ("ease", s["s_ease"])]
    grid = "".join(f'<div class="w-stat" data-k="{k}"><b id="st-{k}">0</b><span>{E(t)}</span></div>' for k, t in cells)
    lims = [("X / Twitter", 280), ("Telegram", 4096), ("Instagram", 2200), ("SMS", 70), ("Meta description", 160), ("Title", 60)]
    bars = "".join(f'<li data-max="{m}"><span>{E(n)}</span><i><em></em></i><small>0 / {m}</small></li>' for n, m in lims)
    return f"""<section class="w-hero w-hero-s"><h1>{E(s['c_h1'])}</h1><p class="w-lead">{E(s['c_lead'])}</p></section>
<section class="w-tool" data-page="counter"><div class="w-paper w-paper-plain"><textarea id="w-text" aria-label="{E(s['editor_label'])}" placeholder="{E(s['editor_label'])}…"></textarea></div>
<div class="w-side"><div class="w-stats">{grid}</div><p class="w-hint">{E(s['ease_hint'])}</p>
<h2 class="w-h3">{E(s['limits_tw'])}</h2><ul class="w-limits" id="w-limits">{bars}</ul>
<h2 class="w-h3">{E(s['s_top'])}</h2><ol class="w-top" id="w-top"></ol></div></section>"""


def case(s, lang):
    ops = ["up", "low", "sent", "title", "swap", "spaces", "empty", "unwrap", "typo", "dedupe", "sort"]
    b = "".join(f'<button type="button" class="w-op" data-op="{o}">{E(s["op_" + o])}</button>' for o in ops)
    return f"""<section class="w-hero w-hero-s"><h1>{E(s['r_h1'])}</h1><p class="w-lead">{E(s['r_lead'])}</p></section>
<section class="w-tool w-tool-col" data-page="case"><div class="w-ops" role="group">{b}<span class="w-sep"></span><button type="button" class="w-ghost" id="w-undo" disabled>↶ {E(s['undo'])}</button><button type="button" class="w-ghost" id="w-copy">{E(s['copy'])}</button></div>
<div class="w-paper w-paper-plain"><textarea id="w-text" aria-label="{E(s['editor_label'])}" placeholder="{E(s['editor_label'])}…"></textarea></div><p class="w-meta" id="w-meta" aria-live="polite"></p></section>"""


def translit(s, lang):
    sy = [("icao", s["sys_icao"]), ("gost", s["sys_gost"]), ("slug", s["sys_slug"]), ("kk", s["sys_kk"])]
    first = "kk" if lang == "kk" else "icao"
    r = "".join(f'<label class="w-radio"><input type="radio" name="sys" value="{k}"{" checked" if k == first else ""}><span>{E(t)}</span></label>' for k, t in sy)
    ex = "Қазақстан Республикасы" if lang == "kk" else "Щукина Юлия Сергеевна"
    return f"""<section class="w-hero w-hero-s"><h1>{E(s['tr_h1'])}</h1><p class="w-lead">{E(s['tr_lead'])}</p></section>
<section class="w-tool w-tool-col" data-page="translit"><fieldset class="w-sys"><legend class="sr-only">{E(s['tr_h1'])}</legend>{r}</fieldset>
<div class="w-pair"><label class="w-paper w-paper-plain"><span class="w-cap">{E(s['tr_in'])}</span><textarea id="w-text">{E(ex)}</textarea></label>
<div class="w-paper w-paper-plain w-out"><span class="w-cap">{E(s['tr_out'])}</span><output id="w-out" for="w-text"></output><button type="button" class="w-ghost" id="w-copy">{E(s['copy'])}</button></div></div>
<p class="w-note">{E(s['tr_note'])}</p></section>"""


def related(s, lang, p):
    links = [(kit.url(lang, x), s[k]) for x, k in (("", "nav_check"), ("counter", "nav_count"), ("text-utils", "nav_case"), ("translit", "nav_translit")) if x != p]
    links += [("https://convert.disserio.com/" + ("" if lang == "ru" else lang + "/"), s["rel_convert"]), ("https://study.disserio.com/", s["rel_study"])]
    return f'<section class="w-rel"><h2>{E(s["related"])}</h2><div>' + "".join(f'<a href="{h}">{E(t)}</a>' for h, t in links) + "</div></section>"


def build(d, u, page_indexable, tools=()):
    font_css, files = kit.fonts(FONTS)
    ahash = kit.copy_assets(HERE, d, files, font_css)
    site = {"uid": UID, "name": {l: S[l]["name"] for l in LANGS}, "light": LIGHT, "dark": DARK, "preload": ["literata-latin.woff2"], "sb_key": kit.sb_key()}
    out = {}
    for lang in LANGS:
        s = S[lang]
        nav = [(kit.url(lang, ""), s["nav_check"]), (kit.url(lang, "counter"), s["nav_count"]), (kit.url(lang, "translit"), s["nav_translit"]), ((kit.url(lang, "") + "#human"), s["nav_human"])]
        for p in PAGES:
            rel = kit.url(lang, p)
            title, desc = {"": (s["t_home"], s["d_home"]), "counter": (s["c_t"], s["c_d"]), "text-utils": (s["r_t"], s["r_d"]), "translit": (s["tr_t"], s["tr_d"])}[p]
            body = tabs(s, lang, p) + {"": home, "counter": counter, "text-utils": case, "translit": translit}[p](s, lang) + related(s, lang, p)
            ok = is_indexable(u, rel, page_indexable)
            ld = [{"@context": "https://schema.org", "@type": "WebApplication", "name": title.split(" | ")[0].split(":")[0], "url": f"https://{kit.host(UID)}{rel}", "inLanguage": lang,
                   "applicationCategory": "UtilitiesApplication", "operatingSystem": "Any", "isAccessibleForFree": True, "description": desc}]
            if not p:
                ld.append({"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": s[f"q{i}"], "acceptedAnswer": {"@type": "Answer", "text": s[f"a{i}"]}} for i in range(1, 5)]})
            ws = {k: v for k, v in s.items() if k.startswith(("k_", "n_", "count_", "copied", "copy", "fix", "skip", "lang_detected", "s_min", "s_sec"))}
            site["scripts_html"] = (f'<script>window.__W={json.dumps({"s": ws, "lang": lang}, ensure_ascii=False)}</script>'
                                    f'<script src="/assets/engine.js?v={ahash}" defer></script><script src="/assets/write.js?v={ahash}" defer></script>')
            html = kit.doc(site=site, lang=lang, path=p, title=title, desc=desc, body=body, robots="index,follow" if ok else "noindex,nofollow",
                           langs=LANGS, ahash=ahash, nav=nav, ld=ld, body_class="write")
            dd = os.path.join(d, rel.strip("/")); os.makedirs(dd, exist_ok=True)
            open(os.path.join(dd, "index.html"), "w", encoding="utf-8").write(html)
            out[rel] = ok
    kit.write_404(d, site, ahash)
    return out


LANGS = kit.languages(UID, globals())
