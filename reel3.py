"""Reels v3: настоящее стоковое видео (4K → 1080×1920 без потери чёткости) или ИИ-картинка с плавным наездом,
поверх — анимированная типографика в фирменных шрифтах и субтитры озвучки (как у топовых блогеров).
Слои: фон (ffmpeg) + прозрачные кадры текста (браузер) + голос + музыка."""
import json, os, re, shutil, subprocess
from ds import E, LOGO, FONTS
import music
import voice
import poster as PO

FPS = 30
W, H = 1080, 1920


def _run(cmd):
    subprocess.run(cmd, check=True, capture_output=True)


def probe(path):
    out = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height:format=duration",
                          "-of", "json", path], capture_output=True, text=True).stdout
    d = json.loads(out or "{}")
    st = (d.get("streams") or [{}])[0]
    return st.get("width", 0), st.get("height", 0), float(d.get("format", {}).get("duration", 0) or 0)


def bg_segment(src, dur, out, kind, seed=0):
    """Фон сцены: видео — кадрируем по центру в 9:16; картинка — медленный наезд (Ken Burns)."""
    frames = int(dur * FPS) + 2
    grade = "eq=contrast=1.06:saturation=1.08,unsharp=5:5:0.35"
    if kind == "video":
        w, h, vdur = probe(src)
        start = max(0.0, min(vdur - dur - 0.2, (vdur - dur) * ((seed % 5) / 5))) if vdur > dur + 0.5 else 0
        vf = f"scale={W}:{H}:force_original_aspect_ratio=increase:flags=lanczos,crop={W}:{H},fps={FPS},{grade}"
        _run(["ffmpeg", "-y", "-ss", f"{start:.2f}", "-t", f"{dur:.3f}", "-i", src, "-vf", vf, "-an",
              "-c:v", "libx264", "-preset", "medium", "-crf", "16", "-pix_fmt", "yuv420p", out])
    elif kind == "image":
        zdir = ["min(zoom+0.0007,1.12)", "if(eq(on,1),1.12,max(zoom-0.0007,1.0))"][seed % 2]
        vf = (f"scale=2160:3840:force_original_aspect_ratio=increase:flags=lanczos,crop=2160:3840,zoompan=z='{zdir}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d={frames}:s={W}x{H}:fps={FPS},{grade}")
        _run(["ffmpeg", "-y", "-loop", "1", "-i", src, "-vf", vf, "-t", f"{dur:.3f}", "-an",
              "-c:v", "libx264", "-preset", "medium", "-crf", "16", "-pix_fmt", "yuv420p", out])
    else:  # цвет
        _run(["ffmpeg", "-y", "-f", "lavfi", "-i", f"color=c={src}:s={W}x{H}:r={FPS}", "-t", f"{dur:.3f}",
              "-c:v", "libx264", "-preset", "medium", "-crf", "16", "-pix_fmt", "yuv420p", out])
    return out


CSS = PO.FONTFACE + """
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:1080px;height:1920px;overflow:hidden;background:transparent}
body{font-family:var(--b),Emo,sans-serif;color:#fff;-webkit-font-smoothing:antialiased;position:relative}
.abs{position:absolute}
.shade{position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.55) 0%,rgba(0,0,0,0) 22%,rgba(0,0,0,0) 42%,rgba(0,0,0,.72) 70%,rgba(0,0,0,.9) 100%)}
.bars{position:absolute;left:48px;right:48px;top:64px;display:flex;gap:10px}
.bars b{flex:1;height:7px;border-radius:7px;background:rgba(255,255,255,.3);overflow:hidden;position:relative}
.bars b.done::after{content:"";position:absolute;inset:0;background:#fff}
.bars b.now::after{content:"";position:absolute;inset:0;background:#fff;transform-origin:left;animation:fill var(--d) linear both}
@keyframes fill{from{transform:scaleX(0)}to{transform:scaleX(1)}}
.brand{position:absolute;left:48px;top:100px;display:flex;align-items:center;gap:12px;font:800 28px var(--b);letter-spacing:.18em}
.brand svg{width:48px;height:48px}
.kick{display:inline-block;background:var(--acc);color:var(--onacc);font:800 26px var(--b);letter-spacing:.14em;text-transform:uppercase;padding:12px 22px;border-radius:12px;
 animation:pop .45s cubic-bezier(.2,1.4,.4,1) .05s both}
.H{font-family:var(--hf);font-weight:var(--hw);letter-spacing:var(--ls);line-height:var(--lh);text-transform:var(--up);margin-top:26px;
 text-shadow:0 6px 40px rgba(0,0,0,.45)}
.H .w{display:inline-block;margin-right:.2em;animation:up .5s cubic-bezier(.2,.8,.2,1) both}
.H .hl{color:var(--acc)}
.acc{font-family:var(--acf);color:var(--acc);font-weight:700;font-size:82px;line-height:1;margin-top:10px;transform:rotate(-4deg);transform-origin:left;
 animation:fade .5s ease-out both}
.cap{position:absolute;left:60px;right:60px;bottom:250px;text-align:center;font:800 46px/1.28 var(--b)}
.cap span{display:inline-block;margin:0 .14em;opacity:.35;transition:none}
.cap span.on{opacity:1}
.cap span.cur{color:var(--acc)}
.num{position:absolute;right:48px;top:170px;font:900 230px/1 var(--hf);color:rgba(255,255,255,.18)}
.btn{display:inline-flex;align-items:center;gap:16px;margin-top:40px;background:var(--acc);color:var(--onacc);font:800 46px var(--b);padding:28px 46px;border-radius:999px;
 box-shadow:0 20px 50px rgba(0,0,0,.4);animation:pop .5s cubic-bezier(.2,1.4,.4,1) .8s both, pulse 1.2s ease-in-out 1.5s 3}
.wa{display:inline-flex;margin-top:22px;background:#25d366;color:#04210f;font:800 40px var(--b);padding:22px 36px;border-radius:999px;animation:pop .5s cubic-bezier(.2,1.4,.4,1) 1.1s both}
.price{display:inline-block;margin-top:26px;font:800 54px var(--b);color:#fff;border-bottom:6px solid var(--acc);animation:fade .5s .5s both}
@keyframes up{from{transform:translateY(60px);opacity:0;filter:blur(6px)}to{transform:none;opacity:1;filter:none}}
@keyframes pop{from{transform:scale(.5);opacity:0}to{transform:none;opacity:1}}
@keyframes fade{from{opacity:0}to{opacity:1}}
@keyframes pulse{0%,100%{transform:scale(1)}50%{transform:scale(1.06)}}
"""


def _words(title, start=0.2, step=0.07):
    out, i = [], 0
    for chunk in re.split(r"(\*[^*]+\*)", title or ""):
        if not chunk:
            continue
        hl = chunk.startswith("*")
        for w in chunk.strip("*").split():
            out.append(f'<span class="w{" hl" if hl else ""}" style="animation-delay:{start + i * step:.2f}s">{E(w)}</span>')
            i += 1
    return "".join(out), start + i * step


def overlay_html(sc, idx, total, lang, look):
    p = PO.P("story", {}, lang, W, H, None, 1, 1, 1, {}, look["pal"], look["pair"], "top", 0)
    pal = PO.PAL[look["pal"]]
    acc = pal["acc"] if pal["acc"].lower() not in ("#ffffff", "#fff") else "#FF8A1F"
    onacc = "#140A02" if acc.upper() in ("#FF8A1F", "#FFC414", "#FF6A00") else "#FFFFFF"
    vars_ = p.vars().replace(f"--acc:{pal['acc']}", f"--acc:{acc}") + f":root{{--onacc:{onacc};--d:{sc['dur']:.2f}s}}"
    bars = "".join(f'<b class="{"done" if i < idx else ("now" if i == idx else "")}"></b>' for i in range(total))
    words, t_end = _words(sc["title"])
    size = int((92 if not sc.get("final") else 84) * PO.PAIRS[look["pair"]]["k"])
    acc_html = f'<div class="acc" style="animation-delay:{t_end:.2f}s">{E(sc["accent"])}</div>' if sc.get("accent") else ""
    cta = ""
    if sc.get("final") and sc.get("follow"):
        cta = f'<div class="btn">{E(sc["follow"])}</div>'
    elif sc.get("final"):
        dm = "Пишите в Direct" if lang == "ru" else "Direct-ке жазыңыз"
        cta = ((f'<div class="price">{E(sc["price"])}</div><br>' if sc.get("price") else "")
               + f'<div class="btn">✉ {dm}</div><br><div class="wa">WhatsApp +7 776 620 29 09</div>')
    cap_words = (sc.get("caption") or "").split()
    cap = "".join(f'<span data-i="{i}">{E(w)}</span>' for i, w in enumerate(cap_words))
    num = f'<div class="num">{idx:02d}</div>' if sc.get("number") else ""
    top = 640 if sc.get("final") else 980
    body = (f'<div class="shade"></div><div class="bars">{bars}</div><div class="brand">{LOGO}<span>DISSERIO</span></div>{num}'
            f'<div class="abs" style="left:60px;right:90px;top:{top}px"><span class="kick">{E(sc.get("kicker", "Disserio"))}</span>'
            f'<div class="H" style="font-size:{size}px">{words}</div>{acc_html}{cta}</div>'
            + (f'<div class="cap" id="cap">{cap}</div>' if cap and not sc.get("final") else ""))
    js = ("<script>window.capAt=function(t){var s=document.querySelectorAll('#cap span');if(!s.length)return;"
          f"var n=s.length,start=0.25,end={max(0.6, sc['dur'] - 0.5):.2f};var k=Math.floor((t-start)/(end-start)*n);"
          "s.forEach(function(e,i){e.className=i<k?'on':(i==k?'on cur':'')});};</script>")
    return (f'<!doctype html><html><head><meta charset="utf-8"><style>{CSS}{vars_}</style></head><body>{body}{js}</body></html>')


def build(renderer, scenes, lang, out_path, workdir, look, seed=0, with_voice=True):
    """scenes: [{title, kicker, accent, caption(текст озвучки), voice, bg:(kind, src), final, price, number}]"""
    shutil.rmtree(workdir, ignore_errors=True)
    os.makedirs(workdir)
    clips = voice.speak([s.get("voice") or s["title"] for s in scenes], lang, os.path.join(workdir, "voice")) if with_voice else None
    for i, s in enumerate(scenes):
        base = 3.6 if s.get("final") else 2.8
        s["dur"] = max(base, (voice.duration(clips[i]) + 0.55) if clips else base)
    # 1) фон
    segs = []
    for i, s in enumerate(scenes):
        kind, src = s.get("bg") or ("color", PO.PAL[look["pal"]]["bg"])
        seg = os.path.join(workdir, f"bg{i}.mp4")
        try:
            bg_segment(src, s["dur"], seg, kind, seed + i)
        except Exception as e:
            print(f"[reel] фон сцены {i}: {type(e).__name__} — заливка цветом")
            bg_segment("#0B0B0D", s["dur"], seg, "color")
        segs.append(seg)
    lst = os.path.join(workdir, "bg.txt")
    open(lst, "w").write("".join(f"file '{x}'\n" for x in segs))
    bg = os.path.join(workdir, "bg.mp4")
    _run(["ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", lst, "-c", "copy", bg])
    # 2) прозрачные кадры текста
    fdir = os.path.join(workdir, "o")
    os.makedirs(fdir)
    n = 0
    html_path = os.path.join(workdir, "o.html")
    for i, s in enumerate(scenes):
        open(html_path, "w", encoding="utf-8").write(overlay_html(s, i, len(scenes), lang, look))
        pg = renderer.b.new_page(viewport={"width": W, "height": H})
        pg.goto("file://" + html_path)
        pg.evaluate("document.fonts.ready")
        pg.wait_for_timeout(200)
        for k in range(int(s["dur"] * FPS)):
            ms = k * 1000 / FPS
            pg.evaluate(f"document.getAnimations().forEach(a=>{{a.pause();a.currentTime={ms}}});window.capAt&&capAt({ms / 1000:.3f})")
            pg.screenshot(path=os.path.join(fdir, f"{n:05d}.png"), omit_background=True)
            n += 1
        pg.close()
    total = n / FPS
    # 3) звук
    mus = music.generate(os.path.join(workdir, "music.wav"), total + 0.5, seed=seed)
    inputs = ["-i", bg, "-framerate", str(FPS), "-i", os.path.join(fdir, "%05d.png"), "-i", mus]
    fl = ["[0:v][1:v]overlay=0:0:format=auto,format=yuv420p[v]"]
    if clips:
        t, mix = 0.0, []
        for i, (s, c) in enumerate(zip(scenes, clips)):
            inputs += ["-i", c]
            ms = int((t + 0.25) * 1000)
            fl.append(f"[{i + 3}:a]aresample=44100,aformat=channel_layouts=stereo,adelay={ms}|{ms}[v{i}]")
            mix.append(f"[v{i}]")
            t += s["dur"]
        fl.append(f"{''.join(mix)}amix=inputs={len(mix)}:normalize=0[voice]")
        fl.append("[2:a]volume=0.18[m]")
        fl.append("[m][voice]amix=inputs=2:normalize=0,loudnorm=I=-14:TP=-1.5[a]")
    else:
        fl.append("[2:a]volume=0.9,loudnorm=I=-16:TP=-1.5[a]")
    _run(["ffmpeg", "-y", *inputs, "-filter_complex", ";".join(fl), "-map", "[v]", "-map", "[a]",
          "-c:v", "libx264", "-preset", "medium", "-crf", "17", "-profile:v", "high", "-pix_fmt", "yuv420p", "-r", str(FPS),
          "-c:a", "aac", "-b:a", "192k", "-t", f"{total:.2f}", "-movflags", "+faststart", out_path])
    print(f"[reel] {total:.1f} c, кадров {n}, озвучка: {'да' if clips else 'нет'}")
    return out_path
