"""room.disserio.com — «зал»: тёмная сцена с трибуной, вопрос как табличка над ней, кольцо таймера.
Ответ текстом или голосом (микрофон только после нажатия и разрешения; кнопка выключения всегда видна).
Разбор — только по измеримым признакам: темп, слова-паразиты, паузы, названные ключевые пункты."""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(os.path.dirname(HERE), "_kit")); sys.path.insert(0, HERE)
import kit  # noqa: E402
from t_room import S, BANK  # noqa: E402

E = kit.E
UID = "room"
LANGS = ["ru", "en", "kk"]
PAGES = [""]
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
        nav = [(kit.url(lang, ""), s["nav_app"]), (kit.url(lang, "") + "#how", s["nav_how"]), (kit.url(lang, "") + "#help", s["nav_help"])]
        keep = {k: v for k, v in s.items() if k not in ("t_home", "d_home")}
        rel = kit.url(lang, "")
        title, desc = s["t_home"], s["d_home"]
        ok = is_indexable(u, rel, page_indexable)
        ld = [{"@context": "https://schema.org", "@type": "WebApplication", "name": title.split(" | ")[0], "url": f"https://{kit.host(UID)}{rel}", "inLanguage": lang,
               "applicationCategory": "EducationalApplication", "operatingSystem": "Any", "isAccessibleForFree": True, "description": desc}]
        data = {"s": keep, "lang": lang, "bank": BANK[lang], "wl": {"ru": "russian", "en": "english", "kk": "kazakh"}[lang]}
        site["scripts_html"] = (f'<script type="application/json" id="r-data">{json.dumps(data, ensure_ascii=False).replace("</", "<" + chr(92) + "/")}</script>'
                                f'<script src="/assets/room-engine.js?v={ahash}" defer></script><script src="/assets/room.js?v={ahash}" defer></script>')
        html = kit.doc(site=site, lang=lang, path="", title=title, desc=desc, body=app(s, lang) + tail(s, lang) + related(s, lang), robots="index,follow" if ok else "noindex,nofollow",
                       langs=LANGS, ahash=ahash, nav=nav, ld=ld, body_class="room")
        dd = os.path.join(d, rel.strip("/")); os.makedirs(dd, exist_ok=True)
        open(os.path.join(dd, "index.html"), "w", encoding="utf-8").write(html)
        out[rel] = ok
    kit.write_404(d, site, ahash)
    return out
