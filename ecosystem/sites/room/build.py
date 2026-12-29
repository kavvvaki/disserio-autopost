"""room.disserio.com — «зал»: тёмная сцена с трибуной, вопрос как табличка над ней, кольцо таймера.
Ответ текстом или голосом (микрофон только после нажатия и разрешения; кнопка выключения всегда видна).
Разбор — только по измеримым признакам: темп, слова-паразиты, паузы, названные ключевые пункты."""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(os.path.dirname(HERE), "_kit")); sys.path.insert(0, HERE)
import kit  # noqa: E402
from t_room import S, BANK  # noqa: E402
import t_pages as TT  # noqa: E402
import t_hall as TH  # noqa: E402  модулем, а не именами: иначе kit.languages ждёт эти словари в файлах перевода

E = kit.E
UID = "room"
PAGES = [""] + TT.TOOLS   # готовые инструменты подготовки: t_pages.py + assets/tools.js
OWN_PAGES = True
FONTS = [("Nunito", "nunito")]
LIGHT = {"bg": "#ffffff", "fg": "#1d2433", "accent": "#b23a1e", "link": "#a33318", "onacc": "#ffffff"}
DARK = {"bg": "#17142b", "fg": "#f1eefb", "accent": "#ffb454", "link": "#ffc67d", "onacc": "#1b1408"}
def records(u):
    pages = u.get("pages", {})
    return {kit.url(l, p): (u.get("home") if (l == "ru" and not p) else pages.get("/".join(x for x in (l if l != "ru" else "", p) if x))) for l in LANGS for p in PAGES}


def is_indexable(u, rel, page_indexable):
    return page_indexable(u, records(u).get(rel))


def app(lang):
    """Зал: сцена на весь экран, панель и нижняя строка. Всё остальное рисует assets/hall.js (исходник src/hall.js)."""
    h = TH.HALL[lang]
    return f"""<section class="h-app" id="h-app" data-view="lobby"><video class="h-main-cam" id="h-big" muted playsinline autoplay aria-hidden="true"></video><div class="h-veil"></div><div class="h-stage" id="h-stage"><canvas id="h-canvas" aria-hidden="true"></canvas><div class="h-plates" id="h-plates"></div></div><canvas class="h-mini" id="h-mini" aria-hidden="true"></canvas><canvas class="h-pal" id="h-pal" aria-hidden="true"></canvas>
<div class="h-panel" id="h-panel"><h1>{E(h['h1'])}</h1><p class="h-lead">{E(h['lead'])}</p></div>
<button type="button" class="h-cam" id="h-cam" hidden aria-label="{E(h['you'])}"><video id="h-me" muted playsinline autoplay></video></button><p class="h-pet" id="h-pet" role="status" hidden></p>
<div class="h-bar" id="h-bar" hidden><div class="h-cap"><b id="h-who"></b><p id="h-line" aria-live="polite"></p><p id="h-heard"></p></div><div class="h-ctl"><time id="h-time"></time><div class="h-act" id="h-act"></div><button type="button" class="h-leave" id="h-leave">{E(h['leave'])}</button></div></div></section>"""


def page(lang, k): return dict(zip(TT.TOOLS, TT.P[lang]))[k]


def questions(lang, k):
    u, sc = TT.U[lang], "defense" if k.startswith("thesis") else "interview"; from urllib.parse import quote
    go = f'<a class="r-btn r-primary" href="{kit.url(lang, "")}?q={quote(TH.PRESETS[lang][0 if sc == "defense" else 1][0])}">{E(u["practice"])}</a>'
    return f'<div class="r-row r-go">{go}</div><ol class="r-ql">' + "".join(f'<li><h2>{E(q)}</h2><p><b>{E(u["tip"])}.</b> {E(a)}</p></li>' for q, a in TT.Q[lang][sc]) + f'</ol><div class="r-row r-go">{go}</div>'


def num(i, label, lo, hi, v, step=1): return f'<label class="r-f"><span>{E(label)}</span><input type="number" inputmode="decimal" id="{i}" min="{lo}" max="{hi}" step="{step}" value="{v}"></label>'


def speech_timer(lang, k):
    u = TT.U[lang]; chips = "".join(f'<button type="button" class="r-btn r-sm" data-wpm="{n}">{n}</button>' for n in (100, 130, 160))
    return f"""<div class="r-tool"><div class="r-form"><label class="r-f"><span>{E(u['text'])}</span><textarea id="s-text" rows="14" placeholder="{E(u['text_ph'])}"></textarea></label></div>
<div class="r-form"><div class="r-two">{num('s-min', u['goal'], 0.5, 240, 5, 0.5)}{num('s-wpm', u['own'], 40, 300, 130)}</div><div class="r-row">{chips}<button type="button" class="r-btn r-sm" id="s-measure" disabled>{E(u['measure'])}</button></div>
<div class="r-mbox" id="s-mbox" hidden><p class="r-note">{E(u['measure_p'])}</p><blockquote id="s-read"></blockquote><button type="button" class="r-btn r-primary" id="s-done">{E(u['done'])}</button></div>
<div id="s-out" aria-live="polite" hidden><div class="r-kpi"><div><b id="s-time"></b><span>{E(u['takes'])}</span></div><div><b id="s-words"></b><span>{E(u['words'])}</span></div></div><p class="r-verdict" id="s-verdict"></p>
<h2 class="r-h">{E(u['parts'])}</h2><ol class="r-parts" id="s-parts"></ol><a class="r-btn r-primary" href="{kit.url(lang, 'teleprompter')}">{E(u['to_prompt'])}</a></div></div></div>"""


def teleprompter(lang, k):
    u = TT.U[lang]; chk = lambda i, t: f'<label class="r-chk"><input type="checkbox" id="{i}"> {E(t)}</label>'
    return f"""<div class="r-tool"><div class="r-form"><label class="r-f"><span>{E(u['text'])}</span><textarea id="p-text" rows="14" placeholder="{E(u['text_ph'])}"></textarea></label></div>
<div class="r-form">{num('p-wpm', u['speed'], 40, 300, 130, 5)}<label class="r-f"><span>{E(u['size'])}</span><input type="range" id="p-size" min="28" max="120" step="4" value="56"></label>{chk('p-mirror', u['mirror'])}{chk('p-cam', u['cam'])}
<button type="button" class="r-btn r-primary" id="p-go" disabled>{E(u['start'])}</button><p class="r-note">{E(u['keys'])}</p><p class="r-msg" id="p-msg" role="status"></p>
<div id="p-out" hidden><video id="p-res" controls playsinline></video><a class="r-btn r-primary" id="p-dl">{E(u['dl'])}</a></div></div></div>
<div class="p-stage" id="p-stage" role="dialog" aria-modal="true" aria-label="{E(page(lang, k)[3])}" hidden><div class="p-view"><div class="p-roll" id="p-roll"></div></div><i class="p-line" aria-hidden="true"></i><b class="p-count" id="p-count" hidden></b><video id="p-video" muted autoplay playsinline hidden></video>
<div class="p-bar"><button type="button" class="r-btn" id="p-main">{E(u['pause'])}</button><button type="button" class="r-btn" id="p-slow" aria-label="{E(u['speed'])}: −5">−</button><span id="p-now"></span><button type="button" class="r-btn" id="p-fast" aria-label="{E(u['speed'])}: +5">+</button><span id="p-left"></span><button type="button" class="r-btn" id="p-close">{E(u['close'])}</button></div></div>"""


def exam_tickets(lang, k):
    u = TT.U[lang]
    return f"""<div class="r-tool"><div class="r-form"><label class="r-f"><span>{E(u['list'])}</span><textarea id="e-list" rows="12" placeholder="{E(u['list_ph'])}"></textarea></label><div class="r-row"><button type="button" class="r-btn r-sm" id="e-demo">{E(u['example'])}</button></div></div>
<div class="r-form"><div class="r-two">{num('e-per', u['per'], 1, 10, 2)}{num('e-prep', u['prep'], 1, 180, 10)}</div><div class="r-row"><button type="button" class="r-btn r-primary" id="e-draw" disabled>{E(u['draw'])}</button><button type="button" class="r-btn" id="e-print" disabled>{E(u['print'])}</button></div><p class="r-msg" id="e-msg" role="status"></p>
<div class="e-card" id="e-card" hidden><div class="e-top"><h2 id="e-no"></h2><b id="e-clock"></b></div><ol id="e-qs"></ol></div>
<div class="e-bar" id="e-bar"><i></i></div><p class="r-note" id="e-rest" aria-live="polite"></p><div class="r-row"><button type="button" class="r-btn r-sm" id="e-reset" hidden>{E(u['reset'])}</button></div></div></div><div class="e-sheet" id="e-sheet"></div>"""


VIEW = {"speech-timer": speech_timer, "teleprompter": teleprompter, "exam-tickets": exam_tickets}


def tool(lang, k):
    p, u = page(lang, k), TT.U[lang]
    return f'<section class="r-page"><h1>{E(p[3])}</h1><p class="r-lead">{E(p[4])}</p>{VIEW.get(k, questions)(lang, k)}</section><section class="r-faq"><h2>{E(u["faq"])}</h2>' + "".join(f"<details{' open' if i == 0 else ''}><summary>{E(q)}</summary><p>{E(a)}</p></details>" for i, (q, a) in enumerate(p[5])) + "</section>"


def tool_grid(s, lang, cur=""):
    L = ([("", TH.HALL[lang]["h1"], TH.HALL[lang]["lead"])] if cur else []) + [(k, p[3], p[4]) for k, p in zip(TT.TOOLS, TT.P[lang])]
    return f'<section class="r-grid"><h2>{E(TT.U[lang]["all"])}</h2><div>' + "".join(f'<a href="{kit.url(lang, k)}"><b>{E(t)}</b><span>{E(d)}</span></a>' for k, t, d in L if k != cur) + "</div></section>"


def tail(s, lang):
    return f"""<section class="r-help" id="help"><div><h2>{E(s['help_h'])}</h2><p>{E(s['help_p'])}</p></div><div>{kit.lead_form(lang, "room-help", fields=("name", "contact", "message"), placeholder=s['help_ph'])}</div></section>"""


def related(s, lang):
    sfx = "" if lang == "ru" else lang + "/"
    L = [("https://science.disserio.com/" + sfx, s["rel_sci"]), ("https://study.disserio.com/" + sfx, s["rel_study"]), ("https://write.disserio.com/" + sfx, s["rel_write"])]
    return f'<section class="r-rel"><h2>{E(s["related"])}</h2><div>' + "".join(f'<a href="{h}">{E(t)}</a>' for h, t in L) + "</div></section>"


def build(d, u, page_indexable, tools=()):
    font_css, files = kit.fonts(FONTS)
    ahash = kit.copy_assets(HERE, d, files, font_css)
    site = {"uid": UID, "name": {l: S[l]["name"] for l in LANGS}, "light": LIGHT, "dark": DARK, "preload": ["nunito-latin.woff2"], "sb_key": kit.sb_key()}
    out = {}
    for lang in LANGS:
        s = S[lang]
        nav = [(kit.url(lang, ""), s["nav_app"])] + [(kit.url(lang, k), p[0]) for k, p in zip(TT.TOOLS, TT.P[lang]) if k != "interview-questions"]
        for p in PAGES:
            rel = kit.url(lang, p); tp = page(lang, p) if p else None
            title, desc = (tp[1], tp[2]) if p else TH.HOME[lang]
            ok = is_indexable(u, rel, page_indexable)
            app_ld = {"@context": "https://schema.org", "@type": "WebApplication", "name": title.split(" | ")[0], "url": f"https://{kit.host(UID)}{rel}", "inLanguage": lang,
                      "applicationCategory": "EducationalApplication", "operatingSystem": "Any", "isAccessibleForFree": True, "description": desc}
            faq = (list(tp[5]) if p else [])
            ld = ([] if p in TT.TOOLS[:2] else [app_ld]) + ([{"@context": "https://schema.org", "@type": "FAQPage", "inLanguage": lang, "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in faq]}] if p else [])
            if p in VIEW: data = {"u": TT.U[lang], "tool": p, "demo": [q for q, _ in TT.Q[lang]["defense"]]}
            else: data = {"s": TH.HALL[lang], "lang": lang, "presets": TH.PRESETS[lang], "fillers": s["fillers"], "assets": "/assets/", "voice": {k: json.load(open(f"{HERE}/assets/voice/{lang}/{k}.json")) for k in ("cat", "dog", "redpanda", "owl", "panda", "goose", "hog") if os.path.exists(f"{HERE}/assets/voice/{lang}/{k}.json")}, "v": ahash}
            js = "" if p in TT.TOOLS[:2] else (f'<script type="application/json" id="r-data">{json.dumps(data, ensure_ascii=False).replace("</", "<" + chr(92) + "/")}</script>'
                 f'<script src="/assets/room-engine.js?v={ahash}" defer></script><script src="/assets/{"tools" if p else "hall"}.js?v={ahash}" defer></script>')
            site["scripts_html"] = js
            body = (tool(lang, p) + tool_grid(s, lang, p) if p else app(lang) + tool_grid(s, lang) + tail(s, lang)) + related(s, lang)
            html = kit.doc(site=site, lang=lang, path=p, title=title, desc=desc, body=body, robots="index,follow" if ok else "noindex,nofollow",
                           langs=LANGS, ahash=ahash, nav=nav, ld=ld, body_class="room")
            dd = os.path.join(d, rel.strip("/")); os.makedirs(dd, exist_ok=True)
            open(os.path.join(dd, "index.html"), "w", encoding="utf-8").write(html)
            out[rel] = ok
    kit.write_404(d, site, ahash)
    return out


LANGS = kit.languages(UID, globals())
