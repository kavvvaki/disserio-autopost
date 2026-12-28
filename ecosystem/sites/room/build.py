"""room.disserio.com — «зал»: тёмная сцена с трибуной, вопрос как табличка над ней, кольцо таймера.
Ответ текстом или голосом (микрофон только после нажатия и разрешения; кнопка выключения всегда видна).
Разбор — только по измеримым признакам: темп, слова-паразиты, паузы, названные ключевые пункты."""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(os.path.dirname(HERE), "_kit")); sys.path.insert(0, HERE)
import kit  # noqa: E402
from t_room import S, BANK  # noqa: E402
import t_pages as TT  # noqa: E402

E = kit.E
UID = "room"
PAGES = [""] + TT.TOOLS   # готовые инструменты подготовки: t_pages.py + assets/tools.js
OWN_PAGES = True
FONTS = [("Cormorant", "cormorant"), ("Onest", "onest")]
LIGHT = {"bg": "#f6f3ee", "fg": "#1d1a22", "accent": "#a5650a", "link": "#8a5408", "onacc": "#ffffff"}
DARK = {"bg": "#141218", "fg": "#eeeaf2", "accent": "#f4b740", "link": "#f8cd73", "onacc": "#141218"}
SCEN = ("defense", "interview", "exam", "speech")


def records(u):
    pages = u.get("pages", {})
    return {kit.url(l, p): (u.get("home") if (l == "ru" and not p) else pages.get("/".join(x for x in (l if l != "ru" else "", p) if x))) for l in LANGS for p in PAGES}


def is_indexable(u, rel, page_indexable):
    return page_indexable(u, records(u).get(rel))


STAGE = """<svg class="r-stage" viewBox="0 0 640 300" aria-hidden="true"><defs><radialGradient id="rs" cx="50%" cy="0%" r="80%"><stop offset="0" style="stop-color:var(--spot)" stop-opacity=".55"/><stop offset="1" style="stop-color:var(--spot)" stop-opacity="0"/></radialGradient></defs>
<path d="M200 0 L440 0 L560 300 L80 300Z" fill="url(#rs)"/><rect x="0" y="262" width="640" height="38" style="fill:var(--floor)"/>
<path d="M270 170h100l-12 92h-76z" style="fill:var(--podium)"/><rect x="258" y="160" width="124" height="14" rx="3" style="fill:var(--podium2)"/><rect x="314" y="136" width="4" height="26" style="fill:var(--podium2)"/><circle cx="316" cy="132" r="6" style="fill:var(--podium2)"/>
<g style="fill:var(--seat)">""" + "".join(f'<rect x="{30 + i * 60}" y="{280 - (i % 2) * 4}" width="44" height="20" rx="8"/>' for i in range(10)) + "</g></svg>"


def app(s, lang):
    scs = "".join(f'<label class="r-sc"><input type="radio" name="sc" value="{k}"{" checked" if k == "defense" else ""}><span>{E(s["sc_" + k])}</span></label>' for k in SCEN)
    return f"""<section class="r-hall" data-page="room">
<div class="r-setup" id="r-setup"><div class="r-intro"><h1>{E(s['h1'])}</h1><p class="r-lead">{E(s['lead'])}</p>{STAGE}</div>
<form class="r-form" id="r-form"><fieldset class="r-scs"><legend>{E(s['sc'])}</legend>{scs}</fieldset>
<div class="r-two"><label class="r-f"><span>{E(s['count'])}</span><select id="r-count"><option>3</option><option selected>5</option><option>7</option></select></label>
<label class="r-f"><span>{E(s['limit'])}</span><select id="r-limit"><option value="45">45 {E(s['sec'])}</option><option value="60">60 {E(s['sec'])}</option><option value="90" selected>90 {E(s['sec'])}</option><option value="120">120 {E(s['sec'])}</option></select></label></div>
<label class="r-f"><span>{E(s['mat'])}</span><textarea id="r-mat" rows="4" placeholder="{E(s['mat_h'])}"></textarea></label>
<label class="r-f"><span>{E(s['points'])}</span><textarea id="r-points" rows="3" placeholder="{E(s['points_h'])}"></textarea></label>
<fieldset class="r-mode"><legend>{E(s['mode'])}</legend><label><input type="radio" name="mode" value="text" checked> {E(s['m_text'])}</label><label><input type="radio" name="mode" value="voice"> {E(s['m_voice'])}</label></fieldset>
<p class="r-note" id="r-vnote" hidden>{E(s['voice_note'])}</p><button type="submit" class="r-btn r-primary">{E(s['start'])}</button></form></div>
<div class="r-session" id="r-session" hidden>
 <div class="r-top"><span id="r-qn"></span><span class="r-mic" id="r-mic" hidden><i></i>{E(s['rec_on'])} <button type="button" class="r-btn r-sm" id="r-micoff">{E(s['rec_off'])}</button></span></div>
 <div class="r-qwrap"><svg class="r-ring" viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="54" class="r-ring-bg"/><circle cx="60" cy="60" r="54" class="r-ring-fg" id="r-ring"/></svg><b class="r-time" id="r-time" aria-live="off"></b>
  <h2 class="r-q" id="r-q" aria-live="polite"></h2></div>
 <label class="r-f r-ans" id="r-answrap"><span>{E(s['answer'])}</span><textarea id="r-ans" rows="6"></textarea></label>
 <div class="r-row"><button type="button" class="r-btn r-primary" id="r-next">{E(s['next_'])}</button><button type="button" class="r-btn" id="r-skip">{E(s['skip'])}</button><span class="r-msg" id="r-msg" role="status"></span></div></div>
<div class="r-report" id="r-report" hidden><h2>{E(s['report'])}</h2><div class="r-kpi" id="r-kpi"></div><p class="r-vs" id="r-vs"></p>
 <div class="r-tr" id="r-trbox" hidden><p class="r-note">{E(s['transcribe_h'])}</p><button type="button" class="r-btn" id="r-tr">{E(s['transcribe'])}</button><span class="r-msg" id="r-trmsg" role="status"></span></div>
 <ol class="r-items" id="r-items"></ol><div class="r-row"><button type="button" class="r-btn r-primary" id="r-again">{E(s['again'])}</button><button type="button" class="r-btn" id="r-new">{E(s['newset'])}</button><button type="button" class="r-btn" id="r-dl">{E(s['dl'])}</button></div></div>
</section>
<section class="r-limits" id="how"><h2>{E(s['limits_h'])}</h2><ul>{''.join(f'<li>{E(x)}</li>' for x in s['limits'])}</ul></section>"""


def bank(lang):
    """Вопросы репетиции: на защиту и собеседование — те же, что на страницах с подсказками, плюс вопросы с термином из материала."""
    return {k: ([q for q, _ in TT.Q[lang][k]] + [q for q in v if "{term}" in q]) if k in TT.Q[lang] else v for k, v in BANK[lang].items()}


def page(lang, k): return dict(zip(TT.TOOLS, TT.P[lang]))[k]


def questions(lang, k):
    u, sc = TT.U[lang], "defense" if k.startswith("thesis") else "interview"
    go = f'<a class="r-btn r-primary" href="{kit.url(lang, "")}?sc={sc}">{E(u["practice"])}</a>'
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
    L = ([("", s["nav_app"], s["lead"])] if cur else []) + [(k, p[3], p[4]) for k, p in zip(TT.TOOLS, TT.P[lang])]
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
    site = {"uid": UID, "name": {l: S[l]["name"] for l in LANGS}, "light": LIGHT, "dark": DARK, "preload": ["onest-latin.woff2"], "sb_key": kit.sb_key()}
    out = {}
    for lang in LANGS:
        s = S[lang]
        nav = [(kit.url(lang, ""), s["nav_app"])] + [(kit.url(lang, k), p[0]) for k, p in zip(TT.TOOLS, TT.P[lang])]
        keep = {k: v for k, v in s.items() if k not in ("t_home", "d_home")}
        for p in PAGES:
            rel = kit.url(lang, p); tp = page(lang, p) if p else None
            title, desc = (tp[1], tp[2]) if p else (s["t_home"], s["d_home"])
            ok = is_indexable(u, rel, page_indexable)
            app_ld = {"@context": "https://schema.org", "@type": "WebApplication", "name": title.split(" | ")[0], "url": f"https://{kit.host(UID)}{rel}", "inLanguage": lang,
                      "applicationCategory": "EducationalApplication", "operatingSystem": "Any", "isAccessibleForFree": True, "description": desc}
            faq = (list(tp[5]) if p else [])
            ld = ([] if p in TT.TOOLS[:2] else [app_ld]) + ([{"@context": "https://schema.org", "@type": "FAQPage", "inLanguage": lang, "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in faq]}] if p else [])
            if p in VIEW: data = {"u": TT.U[lang], "tool": p, "demo": [q for q, _ in TT.Q[lang]["defense"]]}
            else: data = {"s": keep, "u": {k: TT.U[lang][k] for k in ("words", "tip")}, "lang": lang, "bank": bank(lang), "tips": dict(TT.Q[lang]["defense"] + TT.Q[lang]["interview"]), "wl": kit.WHISPER.get(lang, "")}
            js = "" if p in TT.TOOLS[:2] else (f'<script type="application/json" id="r-data">{json.dumps(data, ensure_ascii=False).replace("</", "<" + chr(92) + "/")}</script>'
                 f'<script src="/assets/room-engine.js?v={ahash}" defer></script><script src="/assets/{"tools" if p else "room"}.js?v={ahash}" defer></script>')
            site["scripts_html"] = js
            body = (tool(lang, p) + tool_grid(s, lang, p) if p else app(s, lang) + tool_grid(s, lang) + tail(s, lang)) + related(s, lang)
            html = kit.doc(site=site, lang=lang, path=p, title=title, desc=desc, body=body, robots="index,follow" if ok else "noindex,nofollow",
                           langs=LANGS, ahash=ahash, nav=nav, ld=ld, body_class="room")
            dd = os.path.join(d, rel.strip("/")); os.makedirs(dd, exist_ok=True)
            open(os.path.join(dd, "index.html"), "w", encoding="utf-8").write(html)
            out[rel] = ok
    kit.write_404(d, site, ahash)
    return out


LANGS = kit.languages(UID, globals())
