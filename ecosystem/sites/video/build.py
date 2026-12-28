"""video.disserio.com — «монтажная»: плеер, под ним дорожка с волной и репликами, список реплик справа.
Распознавание речи — Whisper в браузере (по кнопке, с предупреждением о загрузке модели). Запись экрана (/screen-recorder/ сохранён), обрезка и громкость звука."""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(os.path.dirname(HERE), "_kit")); sys.path.insert(0, HERE)
import kit  # noqa: E402
from t_video import S, LANGS_STT  # noqa: E402
import t_tools as TT  # noqa: E402

E = kit.E
UID = "video"
PAGES = ["", "screen-recorder", "audio"] + TT.TOOLS   # готовые инструменты для видео: t_tools.py + assets/tools.js
OWN_PAGES = True
FONTS = [("Inter Tight", "inter-tight"), ("JetBrains Mono", "jetbrains-mono")]
LIGHT = {"bg": "#f4f4f5", "fg": "#141518", "accent": "#d9381e", "link": "#b42d16", "onacc": "#ffffff"}
DARK = {"bg": "#0e0f12", "fg": "#edeef0", "accent": "#ff5a3c", "link": "#ff8a73", "onacc": "#0e0f12"}


def records(u):
    pages = u.get("pages", {})
    return {kit.url(l, p): (u.get("home") if (l == "ru" and not p) else pages.get("/".join(x for x in (l if l != "ru" else "", p) if x))) for l in LANGS for p in PAGES}


def is_indexable(u, rel, page_indexable):
    return page_indexable(u, records(u).get(rel))


def tabs(s, lang, cur):
    items = [("", s["nav_sub"]), ("screen-recorder", s["nav_rec"]), ("audio", s["nav_audio"])]
    items += [(x, p[0]) for x, p in zip(TT.TOOLS, TT.P[lang])]
    return '<nav class="v-tabs" aria-label="' + E(s["name"]) + '">' + "".join(f'<a href="{kit.url(lang, p)}"{" aria-current=page" if p == cur else ""}>{E(t)}</a>' for p, t in items) + "</nav>"


def hero(h1, lead): return f'<section class="v-hero"><h1>{E(h1)}</h1><p class="v-lead">{E(lead)}</p></section>'


def drop(s, idv="v-file", accept="video/*,audio/*,.mkv,.mov"):
    return f'<label class="v-drop" id="{idv}-drop"><input type="file" id="{idv}" accept="{accept}" hidden><b>{E(s["open"])}</b><span>{E(s["drop"])}</span></label>'


def editor(s, lang):
    langs = "".join(f'<option value="{k}">{E(v or s["stt_auto"])}</option>' for k, v in LANGS_STT)
    default = kit.WHISPER.get(lang, "")
    langs = langs.replace(f'value="{default}"', f'value="{default}" selected')
    return hero(s["h1"], s["lead"]) + f"""<section class="v-studio" data-page="sub">
<div class="v-top">
 <div class="v-stage"><div class="v-screen" id="v-screen">{drop(s)}<video id="v-video" playsinline hidden></video><div class="v-cap" id="v-cap" aria-live="off"></div></div>
  <div class="v-ctrl"><button type="button" class="v-ic" id="v-play" aria-label="{E(s['play'])}" title="{E(s['play'])}" disabled>▶</button><span class="v-tc" id="v-tc">00:00.000 / 00:00.000</span>
   <button type="button" class="v-btn" id="v-add" disabled>{E(s['add'])}</button><label class="v-zoom">{E(s['zoom'])} <input type="range" id="v-zoom" min="20" max="400" value="60"></label></div></div>
 <aside class="v-side">
  <div class="v-tools"><label class="v-btn v-file2">{E(s['imp'])}<input type="file" id="v-subfile" accept=".srt,.vtt,text/vtt" hidden></label>
   <details class="v-stt" id="v-stt"><summary class="v-btn v-primary">{E(s['stt'])}</summary><div class="v-sttb">
    <label class="v-f"><span>{E(s['stt_lang'])}</span><select id="stt-lang">{langs}</select></label>
    <label class="v-f"><span>{E(s['stt_model'])}</span><select id="stt-model"><option value="onnx-community/whisper-tiny">{E(s['m_tiny'])}</option><option value="onnx-community/whisper-base" selected>{E(s['m_base'])}</option></select></label>
    <p class="v-note">{E(s['stt_note'])}</p><div class="v-row"><button type="button" class="v-btn v-primary" id="stt-go">{E(s['stt'])}</button><button type="button" class="v-btn" id="stt-stop" hidden>{E(s['stt_cancel'])}</button></div>
    <div class="v-prog" id="stt-prog" hidden><i></i></div><p class="v-msg" id="stt-msg" role="status"></p></div></details></div>
  <p class="v-empty" id="v-empty">{E(s['empty'])}</p><ol class="v-list" id="v-list"></ol>
 </aside>
</div>
<div class="v-track" id="v-track" tabindex="0" aria-label="Timeline"><div class="v-inner" id="v-inner"><canvas id="v-wave" height="88"></canvas><div class="v-cues" id="v-cues"></div><div class="v-head" id="v-head"></div><div class="v-ruler" id="v-ruler"></div></div></div>
<div class="v-bottom"><div class="v-row"><span>{E(s['shift'])}</span><input type="number" id="v-shift" value="0" step="100" class="v-num"> <span>{E(s['shift_ms'])}</span><button type="button" class="v-btn" id="v-shift-go">{E(s['apply'])}</button></div>
 <div class="v-row"><span>{E(s['exp'])}:</span><button type="button" class="v-btn" data-exp="srt">SRT</button><button type="button" class="v-btn" data-exp="vtt">VTT</button><button type="button" class="v-btn" data-exp="txt">TXT</button></div></div>
<details class="v-issues" id="v-issues"><summary>{E(s['issues'])}: <b id="v-icount">0</b></summary><ul id="v-ilist"></ul></details>
<p class="v-note">{E(s['local'])}</p></section>"""


def recorder(s, lang):
    return hero(s["r_h1"], s["r_lead"]) + f"""<section class="v-rec" data-page="rec"><div class="v-recpanel">
<div class="v-recscreen" id="r-screen"><span class="v-dot" id="r-dot" hidden></span><span class="v-rtime" id="r-time">00:00</span><video id="r-video" controls playsinline hidden></video></div>
<div class="v-row"><label class="v-chk"><input type="checkbox" id="r-audio"> {E(s['r_audio'])}</label></div>
<div class="v-row"><button type="button" class="v-btn v-primary" id="r-start">{E(s['r_start'])}</button><button type="button" class="v-btn" id="r-stop" disabled>{E(s['r_stop'])}</button></div>
<p class="v-msg" id="r-msg" role="status">{E(s['r_idle'])}</p><div class="v-row" id="r-out" hidden><a class="v-btn v-primary" id="r-dl" download="zapis-ekrana.webm">{E(s['r_dl'])}</a><button type="button" class="v-btn" id="r-sub">{E(s['r_sub'])}</button></div></div></section>"""


def audio(s, lang):
    norms = "".join(f'<option value="{v}"{" selected" if v == "-1" else ""}>{E(s["a_off"]) if v == "" else v + " dBFS"}</option>' for v in ("", "-0.1", "-1", "-3", "-6"))
    num = lambda k, i, v, st="0.1": f'<label class="v-f"><span>{E(s[k])}</span><input type="number" id="{i}" value="{v}" step="{st}" min="0" class="v-num"></label>'
    return hero(s["a_h1"], s["a_lead"]) + f"""<section class="v-aud" data-page="audio">{drop(s, "a-file")}
<div class="v-awork" id="a-work" hidden><div class="v-track v-atrack" id="a-track"><canvas id="a-wave" height="120"></canvas><div class="v-sel" id="a-sel"></div><div class="v-head" id="a-head"></div></div>
<div class="v-row v-agrid">{num('a_from','a-from','0')}{num('a_to','a-to','0')}<label class="v-f"><span>{E(s['a_norm'])}</span><select id="a-norm">{norms}</select></label>{num('a_fin','a-fin','0')}{num('a_fout','a-fout','0')}</div>
<div class="v-row"><label class="v-chk"><input type="checkbox" id="a-mono"> {E(s['a_mono'])}</label><span class="v-tc" id="a-info"></span></div>
<div class="v-row"><button type="button" class="v-btn" id="a-play">{E(s['a_play'])}</button><button type="button" class="v-btn v-primary" id="a-dl">{E(s['a_dl'])}</button></div></div>
<p class="v-msg" id="a-msg" role="status"></p><p class="v-note">{E(s['local'])}</p></section>"""


def seg(idv, items, sel): return f'<select id="o-{idv}">' + "".join(f'<option value="{E(str(v))}"{" selected" if str(v) == str(sel) else ""}>{E(str(t))}</option>' for v, t in items) + "</select>"


def options(u, k):
    f = lambda label, ctl: f'<label class="v-f"><span>{E(label)}</span>{ctl}</label>'
    chk = lambda i, label, on=False: f'<label class="v-chk"><input type="checkbox" id="o-{i}"{" checked" if on else ""}> {E(label)}</label>'
    res = f(u["res_l"], seg("res", [(0, u["asis"]), (1080, "1080p"), (720, "720p"), (480, "480p"), (360, "360p")], 0))
    return {
        "trim-video": chk("exact", u["exact"]) + chk("mute", u["mute"]),
        "compress-video": f(u["mb"], '<input type="number" id="o-mb" class="v-num" min="0.2" step="0.1" value="10">') + '<div class="v-row v-chips">' + "".join(f'<button type="button" class="v-btn" data-mb="{n}">{n} MB</button>' for n in (8, 16, 25, 50)) + "</div>" + res + chk("mute", u["mute"]),
        "video-to-gif": f(u["gw"], seg("gw", [(n, f"{n} px") for n in (240, 320, 480, 640, 720)], 480)) + f(u["gf"], seg("gf", [(n, n) for n in (8, 10, 12, 15, 20)], 12)),
        "video-to-mp4": f(u["fmt"], seg("cfmt", [("mp4", "MP4"), ("webm", "WebM")], "mp4")) + res + chk("mute", u["mute"]),
        "add-subtitles-to-video": f'<div class="v-row"><label class="v-btn v-file2">{E(u["sub"])}<input type="file" id="t-sub" accept=".srt,.vtt,text/vtt" hidden></label><a class="v-btn" href="{{SUB}}">{E(u["sub_ed"])}</a></div>' + f(u["fs"], '<input type="range" id="o-fs" min="3" max="10" step="0.5" value="5.5">') + f(u["look"], seg("look", [("box", u["box"]), ("line", u["line"])], "box")) + f(u["place"], seg("place", [("bottom", u["bottom"]), ("middle", u["middle"]), ("top", u["top"])], "bottom")) + f(u["color"], '<input type="color" id="o-color" value="#ffffff">'),
        "extract-audio": f(u["fmt"], seg("fmt", [("mp3", "MP3"), ("m4a", "M4A"), ("wav", "WAV")], "mp3")) + f(u["rate"], seg("rate", [(n, n) for n in (96, 128, 192, 256, 320)], 192)),
        "vertical-video": f(u["ratio"], seg("ratio", [(x, x) for x in ("9:16", "4:5", "1:1", "16:9")], "9:16")) + f(u["fill"], seg("fill", [("crop", u["crop"]), ("blur", u["blur"])], "crop")) + f(u["pos"], '<input type="range" id="o-pos" min="0" max="100" value="50">'),
    }[k]


def tool(s, lang, k):
    u, p = TT.U[lang], dict(zip(TT.TOOLS, TT.P[lang]))[k]
    media = "video/*,audio/*,.mkv,.mov" if k == "extract-audio" else "video/*,.mkv,.mov"
    nxt = "".join(f'<a class="v-btn" data-to="{x}" href="{kit.url(lang, x)}">{E(q[0])}</a>' for x, q in zip(TT.TOOLS, TT.P[lang]) if x != k and x != "extract-audio") if k not in ("extract-audio", "video-to-gif") else ""
    faq = [(p[5], p[6]), (u["q1"], u["a1"]), (u["q2"], u["a2"]), (u["q3"], u["a3"])]
    return hero(p[3], p[4]) + f"""<section class="v-aud v-tool" data-page="tool" data-kind="{k}">{drop({**s, "drop": "MP4, MOV, WebM, MKV" + (", MP3, WAV, M4A, OGG" if k == "extract-audio" else "")}, "t-file", media)}
<p class="v-msg" id="t-old" hidden>{E(u['old'])}</p>
<div class="t-work" id="t-work" hidden><div class="t-main"><p class="v-note" id="t-name"></p>
 <div class="t-stage" id="t-stage"><canvas id="t-canvas"></canvas><video id="t-video" playsinline></video></div>
 <div class="v-ctrl"><button type="button" class="v-ic" id="t-play" aria-label="{E(s['play'])}" title="{E(s['play'])}">▶</button><span class="v-tc" id="t-tc"></span><span class="v-tc" id="t-len"></span></div>
 <div class="v-track t-track" id="t-track"><canvas id="t-strip"></canvas><div class="v-sel" id="t-sel"><i data-h="l" tabindex="0" role="slider" aria-label="{E(u['start'])}"></i><i data-h="r" tabindex="0" role="slider" aria-label="{E(u['end'])}"></i></div><div class="v-head" id="t-head"></div></div>
 <div class="v-row t-marks"><label class="v-f"><span>{E(u['start'])}</span><input id="t-from" class="v-num" inputmode="decimal"></label><button type="button" class="v-ic" id="t-here-l" title="{E(u['here'])}" aria-label="{E(u['start'])}: {E(u['here'])}">⤓</button><label class="v-f"><span>{E(u['end'])}</span><input id="t-to" class="v-num" inputmode="decimal"></label><button type="button" class="v-ic" id="t-here-r" title="{E(u['here'])}" aria-label="{E(u['end'])}: {E(u['here'])}">⤓</button></div></div>
 <div class="t-side">{options(u, k).replace("{SUB}", kit.url(lang, ""))}<p class="v-tc" id="t-info" aria-live="polite"></p>
 <button type="button" class="v-btn v-primary t-go" id="t-go" disabled>{E(u['make'])}</button><button type="button" class="v-btn t-go" id="t-stop" hidden>{E(u['stop'])}</button></div></div>
<div class="v-prog" id="t-prog" hidden><i></i></div><p class="v-msg" id="t-msg" role="status"></p>
<div class="t-out" id="t-out" hidden><div id="t-prev"></div><div><p id="t-res"></p><a class="v-btn v-primary t-go" id="t-dl">{E(u['dl'])}</a><div id="t-next">{f'<p class="v-note">{E(u["next"])}</p><div class="v-row">{nxt}</div>' if nxt else ''}</div></div></div></section>
<section class="v-text"><div><h2>{E(u['how'])}</h2><ol><li>{E(u['h1'])}</li><li>{E(u['h2'])}</li><li>{E(u['h3'])}</li></ol></div><div><h2>{E(u['faq'])}</h2>""" + "".join(f"<details{' open' if i == 0 else ''}><summary>{E(q)}</summary><p>{E(a)}</p></details>" for i, (q, a) in enumerate(faq)) + "</div></section>", faq


def tool_grid(lang, cur=""):
    return f'<section class="v-grid"><h2>{E(TT.U[lang]["all"])}</h2><div>' + "".join(f'<a href="{kit.url(lang, k)}"><b>{E(p[3])}</b><span>{E(p[4])}</span></a>' for k, p in zip(TT.TOOLS, TT.P[lang]) if k != cur) + "</div></section>"


def tail(s, lang):
    return f"""<section class="v-help" id="help"><div><h2>{E(s['help_h'])}</h2><p>{E(s['help_p'])}</p></div><div>{kit.lead_form(lang, "video-help", fields=("name", "contact", "message"), placeholder=s['help_ph'])}</div></section>"""


def related(s, lang, p):
    L = [(kit.url(lang, x), t) for x, t in (("", s["nav_sub"]), ("screen-recorder", s["nav_rec"]), ("audio", s["nav_audio"])) if x != p]
    return f'<section class="v-rel"><h2>{E(s["related"])}</h2><div>' + "".join(f'<a href="{h}">{E(t)}</a>' for h, t in L) + "</div></section>"


def build(d, u, page_indexable, tools=()):
    font_css, files = kit.fonts(FONTS)
    ahash = kit.copy_assets(HERE, d, files, font_css)
    site = {"uid": UID, "name": {l: S[l]["name"] for l in LANGS}, "light": LIGHT, "dark": DARK, "preload": ["inter-tight-latin.woff2"], "sb_key": kit.sb_key()}
    out = {}
    for lang in LANGS:
        s = S[lang]
        nav = [(kit.url(lang, ""), s["nav_sub"]), (kit.url(lang, "screen-recorder"), s["nav_rec"]), (kit.url(lang, "audio"), s["nav_audio"]), (kit.url(lang, "") + "#help", s["nav_help"])]
        keep = {k: v for k, v in s.items() if not k.endswith(("_t", "_d")) and k not in ("t_home", "d_home")}
        for p in PAGES:
            rel = kit.url(lang, p)
            made = p in TT.TOOLS; tp = dict(zip(TT.TOOLS, TT.P[lang])).get(p)
            title, desc = (tp[1], tp[2]) if made else {"": (s["t_home"], s["d_home"]), "screen-recorder": (s["r_t"], s["r_d"]), "audio": (s["a_t"], s["a_d"])}[p]
            main, faq = tool(s, lang, p) if made else ({"": editor, "screen-recorder": recorder, "audio": audio}[p](s, lang), [])
            body = tabs(s, lang, p) + main + tool_grid(lang, p) + (tail(s, lang) if p == "" else "") + related(s, lang, p)
            ok = is_indexable(u, rel, page_indexable)
            ld = [{"@context": "https://schema.org", "@type": "WebApplication", "name": title.split(" | ")[0], "url": f"https://{kit.host(UID)}{rel}", "inLanguage": lang,
                   "applicationCategory": "MultimediaApplication", "operatingSystem": "Any", "isAccessibleForFree": True, "description": desc}]
            if faq: ld.append({"@context": "https://schema.org", "@type": "FAQPage", "inLanguage": lang, "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in faq]})
            words = {**TT.U[lang], "play": s["play"]} if made else keep
            site["scripts_html"] = (f'<script>window.__V={json.dumps({"s": words, "lang": lang, **({"tool": p} if made else {})}, ensure_ascii=False)}</script>'
                                    f'<script src="/assets/video-engine.js?v={ahash}" defer></script>' + (f'<script type="module" src="/assets/tools.js?v={ahash}"></script>' if made else f'<script src="/assets/video.js?v={ahash}" defer></script>'))
            html = kit.doc(site=site, lang=lang, path=p, title=title, desc=desc, body=body, robots="index,follow" if ok else "noindex,nofollow",
                           langs=LANGS, ahash=ahash, nav=nav, ld=ld, body_class="video")
            dd = os.path.join(d, rel.strip("/")); os.makedirs(dd, exist_ok=True)
            open(os.path.join(dd, "index.html"), "w", encoding="utf-8").write(html)
            out[rel] = ok
    kit.write_404(d, site, ahash)
    return out


LANGS = kit.languages(UID, globals())
