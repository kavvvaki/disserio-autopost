"""Анимированный Reels 1080×1920: фото с плавным наездом, текст появляется по словам,
полоска прогресса как в сторис, озвучка голосом + фоновая музыка.
Кадры рисуются в браузере (CSS-анимации) и собираются в видео через ffmpeg."""
import os, re, shutil, subprocess
from design import BASE_CSS, LOGO_SVG, E, doc, mesh
import music
import voice

FPS = 24
W, H = 1080, 1920

CSS = """
body{background:linear-gradient(135deg,#061226 0%,#0b2245 55%,#081a36 100%);color:#fff}
.mesh{position:absolute;inset:-20%;filter:blur(90px);opacity:.95}.mesh i{position:absolute;border-radius:50%}
.bg{position:absolute;inset:-2%;background-size:cover;background-position:center;animation:kb var(--d) linear both}
@keyframes kb{from{transform:scale(1.02) translate(0,0)}to{transform:scale(1.14) translate(-1.5%,-1%)}}
.shade{position:absolute;inset:0;background:linear-gradient(180deg,rgba(5,12,22,.6) 0%,rgba(5,12,22,.05) 22%,rgba(5,12,22,.15) 45%,rgba(5,12,22,.85) 72%,rgba(5,12,22,.95) 100%)}
.bars{position:absolute;left:56px;right:56px;top:70px;display:flex;gap:10px;z-index:5}
.bars b{flex:1;height:8px;border-radius:8px;background:rgba(255,255,255,.3);overflow:hidden;position:relative}
.bars b.done::after{content:"";position:absolute;inset:0;background:#fff}
.bars b.now::after{content:"";position:absolute;inset:0;background:#fff;transform-origin:left;animation:fill var(--d) linear both}
@keyframes fill{from{transform:scaleX(0)}to{transform:scaleX(1)}}
.brand{position:absolute;left:56px;top:110px;z-index:5;display:flex;align-items:center;gap:14px;padding:10px 22px 10px 10px;border-radius:999px;
 background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.28);font:800 30px Fira;letter-spacing:.05em;animation:fade .5s ease-out both}
.brand svg{width:50px;height:50px}.brand i{font-style:normal;color:#ff8a1f}
.box{position:absolute;left:64px;right:150px;bottom:430px;z-index:5}
.kick{display:inline-block;background:#ff8a1f;font-family:Mont;color:#1a0d00;font:800 28px Fira;letter-spacing:.12em;text-transform:uppercase;padding:12px 24px;border-radius:12px;
 animation:pop .45s cubic-bezier(.2,1.4,.4,1) .05s both}
h1{font:900 100px/1.04 Mont;letter-spacing:-.035em;margin-top:30px}
.scr{width:62%;height:40px;color:#FF8A1F;margin-top:8px;animation:fade .5s ease-out both}
h1 .w{display:inline-block;animation:up .55s cubic-bezier(.2,.8,.2,1) both;margin-right:.22em}
h1 .hl{color:#121212;font-style:italic;background:linear-gradient(180deg,#FFB52E,#FF9A1F) no-repeat;background-size:0 100%;padding:0 .12em;border-radius:6px;
 animation:up .55s cubic-bezier(.2,.8,.2,1) both, sweep .45s ease-out both}
.sub{font:500 42px/1.4 Fira;color:rgba(255,255,255,.88);margin-top:28px;animation:fade .6s ease-out both}
@keyframes up{from{transform:translateY(70px);opacity:0;filter:blur(6px)}to{transform:none;opacity:1;filter:none}}
@keyframes pop{from{transform:scale(.5);opacity:0}to{transform:none;opacity:1}}
@keyframes fade{from{opacity:0}to{opacity:1}}
@keyframes sweep{from{background-size:0 100%}to{background-size:100% 100%}}
.btn{display:inline-flex;align-items:center;gap:16px;margin-top:44px;background:#fff;color:#0a1a2f;font:800 46px Fira;padding:30px 48px;border-radius:999px;
 box-shadow:0 20px 50px rgba(0,0,0,.4);animation:pop .5s cubic-bezier(.2,1.4,.4,1) .9s both, pulse 1.2s ease-in-out 1.6s 3}
@keyframes pulse{0%,100%{transform:scale(1)}50%{transform:scale(1.06)}}
.wa{display:inline-flex;margin-top:26px;background:#25d366;color:#04210f;font:800 40px Fira;padding:22px 36px;border-radius:999px;animation:pop .5s cubic-bezier(.2,1.4,.4,1) 1.2s both}
.num{position:absolute;right:56px;top:200px;z-index:5;font:900 220px/1 Fira;color:rgba(255,255,255,.14);animation:fade .6s both}
"""


_OBJ_CSS = """
.glow{position:absolute;border-radius:50%;filter:blur(110px)}
.sphere{position:absolute;border-radius:50%;background:radial-gradient(circle at 32% 28%,#fff3e6 0%,#ffc58a 8%,#FF8A1F 30%,#b04a00 62%,#2a1000 92%);box-shadow:0 60px 120px rgba(255,138,31,.25),inset -30px -40px 80px rgba(0,0,0,.55)}
.sphere.blue{background:radial-gradient(circle at 32% 28%,#eef1ff 0%,#9aa9ff 10%,#4964FF 34%,#1a2785 66%,#05081e 94%)}
.sphere.chrome{background:radial-gradient(circle at 32% 26%,#fff 0%,#dfe5ee 12%,#8c96a6 38%,#2c323d 70%,#0b0e14 95%)}
.ring{position:absolute;border-radius:50%;border:26px solid transparent;background:conic-gradient(from 210deg,#3a1a00,#FF8A1F,#ffe0bf,#FF8A1F,#3a1a00,#1a0d00,#3a1a00) border-box;
 -webkit-mask:linear-gradient(#000 0 0) padding-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude;filter:drop-shadow(0 0 30px rgba(255,138,31,.35))}
"""


def _words(title, start=0.25, step=0.08):
    out = []
    i = 0
    for chunk in re.split(r"(\*[^*]+\*)", title):
        if not chunk:
            continue
        hl = chunk.startswith("*")
        for w in chunk.strip("*").split():
            d = start + i * step
            cls = "w hl" if hl else "w"
            extra = f";animation-delay:{d:.2f}s,{d + 0.3:.2f}s" if hl else f";animation-delay:{d:.2f}s"
            out.append(f'<span class="{cls}" style="{extra}">{E(w)}</span>')
            i += 1
    return "".join(out), start + i * step


def scene_html(sc, idx, total, lang):
    d = sc["dur"]
    if sc.get("photo") and os.path.exists(sc["photo"]):
        bg = f'<div class="bg" style="background-image:url(\'file://{sc["photo"]}\')"></div>'
    else:
        import ds
        bg = ('<div class="glow" style="width:800px;height:600px;left:140px;top:300px;background:#FF8A1F;opacity:.28"></div>'
              + ds.objects3d(idx, 260, 420, 1.3))
    bars = "".join(f'<b class="{"done" if i < idx else ("now" if i == idx else "")}"></b>' for i in range(total))
    words, t_end = _words(sc["title"])
    from ds import SCRIBBLE
    scr = f'<div class="scr" style="animation-delay:{t_end:.2f}s">{SCRIBBLE}</div>'
    sub = f'<div class="sub" style="animation-delay:{t_end + 0.1:.2f}s">{E(sc["sub"])}</div>' if sc.get("sub") else ""
    cta = ""
    if sc.get("final"):
        dm = "✉️ Пиши в Direct" if lang == "ru" else "✉️ Direct-ке жаз"
        cta = f'<div class="btn">{dm}</div><br><div class="wa">WhatsApp +7 776 620 29 09</div>'
    num = f'<div class="num">{idx:02d}</div>' if sc.get("number") else ""
    body = (f'{bg}<div class="shade"></div><div class="bars">{bars}</div>'
            f'<div class="brand">{LOGO_SVG}<span>DISSER<i>IO</i></span></div>{num}'
            f'<div class="box"><span class="kick">{E(sc.get("kicker", "Disserio"))}</span><h1>{words}</h1>{scr}{sub}{cta}</div>')
    import ds
    return doc(ds.BASE.split("*{{")[0].replace("{{", "{").replace("}}", "}") + _OBJ_CSS + CSS.replace("var(--d)", f"{d:.2f}s"), body, W, H)


def build(renderer, scenes, lang, out_path, workdir, seed=0, with_voice=True):
    """scenes: [{title, kicker, sub, photo, voice, final, number}]"""
    shutil.rmtree(workdir, ignore_errors=True)
    os.makedirs(workdir)
    # 1) озвучка — по ней считаем длительность сцен
    clips = voice.speak([s.get("voice") or s["title"] for s in scenes], lang, os.path.join(workdir, "voice")) if with_voice else None
    for i, s in enumerate(scenes):
        base = 3.2 if s.get("final") else 2.6
        s["dur"] = max(base, (voice.duration(clips[i]) + 0.6) if clips else base)
    # 2) кадры
    frames_dir = os.path.join(workdir, "f")
    os.makedirs(frames_dir)
    n = 0
    html_path = os.path.join(workdir, "scene.html")
    for i, s in enumerate(scenes):
        open(html_path, "w", encoding="utf-8").write(scene_html(s, i, len(scenes), lang))
        pg = renderer.b.new_page(viewport={"width": W, "height": H})
        pg.goto("file://" + html_path)
        pg.evaluate("document.fonts.ready")
        pg.wait_for_timeout(200)
        for k in range(int(s["dur"] * FPS)):
            ms = k * 1000 / FPS
            pg.evaluate(f"document.getAnimations().forEach(a=>{{a.pause();a.currentTime={ms}}})")
            pg.screenshot(path=os.path.join(frames_dir, f"{n:05d}.jpg"), type="jpeg", quality=88)
            n += 1
        pg.close()
    total = n / FPS
    # 3) звук: музыка + голос
    mus = music.generate(os.path.join(workdir, "music.wav"), total + 0.5, seed=seed)
    inputs = ["-framerate", str(FPS), "-i", os.path.join(frames_dir, "%05d.jpg"), "-i", mus]
    fl = []
    if clips:
        t = 0.0
        mix = []
        for i, (s, c) in enumerate(zip(scenes, clips)):
            inputs += ["-i", c]
            ms = int((t + 0.25) * 1000)
            fl.append(f"[{i + 2}:a]aresample=44100,aformat=channel_layouts=stereo,adelay={ms}|{ms}[v{i}]")
            mix.append(f"[v{i}]")
            t += s["dur"]
        fl.append(f"{''.join(mix)}amix=inputs={len(mix)}:normalize=0[voice]")
        fl.append("[1:a]volume=0.22[m]")
        fl.append("[m][voice]amix=inputs=2:normalize=0,loudnorm=I=-14:TP=-1.5[a]")
    else:
        fl.append("[1:a]volume=0.9,loudnorm=I=-16:TP=-1.5[a]")
    cmd = ["ffmpeg", "-y", "-loglevel", "error", *inputs, "-filter_complex", ";".join(fl),
           "-map", "0:v", "-map", "[a]", "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-pix_fmt", "yuv420p",
           "-c:a", "aac", "-b:a", "160k", "-t", f"{total:.2f}", "-movflags", "+faststart", out_path]
    subprocess.run(cmd, check=True)
    print(f"[reel] {total:.1f} c, кадров {n}, озвучка: {'да' if clips else 'нет'}")
    return out_path
