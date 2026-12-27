"""Креативный движок v8 (одобрен по тестовой кампании «Курсовая за 3 дня»).

Принцип: ИДЕЯ → арт-направление → своя сцена от нейросети (без букв) → своя компоновка текста под формат.
Разнообразие: направление, компоновка, палитра, услуга и идеи ротируются по истории (hist["creative"]).
Каждый 3-й день — «день автоматизации бизнеса»: реклама сайтов, приложений и автоведения соцсетей
на примере Disserio и Соавтора (без раскрытия, как это устроено).

Картинки: Cloudflare Workers AI. Главные (Instagram-пост/карусель, Facebook, Reels, серия сторис) — lucid-origin
в пределах дневного лимита LUCID_DAY; остальные — flux-1-schnell (дёшево). Нет сцены → фото со стока → типографика.
"""
import base64, datetime, html, json, os, random, re, subprocess, time, urllib.error, urllib.request

import content as C
import strategy as S
from ai import generate_json

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "out")
SC = os.path.join(OUT, "scenes")
FONTS = "file://" + os.path.join(HERE, "assets", "fonts")
E = html.escape
UA = "Mozilla/5.0 (compatible; DisserioCreative/8.0)"

WA = "+7 776 620 29 09"
TG = "@soavtorpro"
SITE = "disserio.com"
ACC = os.getenv("CF_ACCOUNT_ID", "").strip()
TOK = os.getenv("CF_AI_TOKEN", "").strip()
# С 27.12.2026 тариф Cloudflare платный: всё сверх 10 000 нейронов в сутки (00:00 UTC) стоит денег, запрос больше не отклоняется.
# Норма делится: картинки постов до 5 000, Textavera до 4 600. lucid-origin (6 972 за картинку) больше не используется.
HERO, HERO_DAY, CHEAP_DAY = "@cf/black-forest-labs/flux-2-klein-9b", 1, 6   # 1 409 и 326 нейронов за картинку


def enabled():
    return os.getenv("CREATIVE", "1") != "0"


# ================================================================== тема дня
def astana_today():
    return (datetime.datetime.now(datetime.timezone.utc) + datetime.timedelta(hours=5)).date()


def is_biz_day():
    """Через день: один день — учебные/научные услуги, следующий — автоматизация бизнеса (во всех соцсетях)."""
    if os.getenv("BIZ_DAY") in ("0", "1"):
        return os.getenv("BIZ_DAY") == "1"
    return astana_today().toordinal() % 2 == 1


# ================================================================== арт-направления и палитры
DIRECTIONS = {
    "cinema": "Cinematic advertising photograph, 35mm, dramatic motivated lighting, teal-and-amber color grading, shallow depth of field, subtle film grain",
    "sport": "Nike-campaign style hero photography, bold low angle, high contrast, energetic motion, strong rim light, saturated punchy colors",
    "render3d": "Premium photorealistic 3D render, Cinema4D/Octane quality, soft studio lighting, glass and matte materials, gentle caustics, Apple-keynote minimalism",
    "surreal": "Surreal conceptual advertising image, one impossible but elegant visual metaphor, dreamy volumetric light, clean minimal composition",
    "minimal": "Premium minimalist still life, seamless colored backdrop, one hero object, soft shadows, lots of breathing space, luxury brand aesthetic",
    "editorial": "High-end editorial magazine photograph, Vogue/Kinfolk aesthetic, seamless studio backdrop, beauty-dish key light, natural skin texture",
    "neon": "Night neon cityscape mood, magenta and electric-blue light, reflections on wet surfaces, cyber atmosphere, cinematic haze",
    "lifestyle": "Warm natural lifestyle advertising photography, golden window light, authentic candid moment, airy cream and sage palette, 50mm",
    "collage": "Contemporary paper-cut collage art direction, layered torn paper textures, halftone photo cut-outs, bold flat color fields, tactile shadows",
    "flatlay": "Top-down editorial flat lay photograph, carefully arranged objects, hard overhead light with crisp shadows, graphic composition",
}
PAL = {
    "amber": dict(acc="#ffb23e", dark="#05080e", light="#f6f0e4", ink="#141414", word="warm amber and deep navy"),
    "coral": dict(acc="#ff6b4a", dark="#1d0f0c", light="#ffe3d6", ink="#2a1410", word="coral and cream with a deep navy accent"),
    "mint": dict(acc="#5ef2c1", dark="#06231d", light="#e6f6ef", ink="#0f2d25", word="emerald, mint and paper cream"),
    "lime": dict(acc="#c8ff3d", dark="#0c0d0a", light="#f1f5e4", ink="#121410", word="graphite black with acid lime"),
    "blue": dict(acc="#4d8bff", dark="#050b1f", light="#e6eeff", ink="#0b1633", word="electric blue and midnight"),
    "magenta": dict(acc="#ff4fd8", dark="#12051a", light="#fbe6f7", ink="#22082c", word="magenta, violet and black"),
    "olive": dict(acc="#d9c27a", dark="#1c2214", light="#f3ecd9", ink="#1e2416", word="deep olive green and champagne gold"),
    "red": dict(acc="#ff3b30", dark="#0d0b0b", light="#f3efe8", ink="#151313", word="charcoal black, white paper and signal red"),
}

# где сцена должна оставить пустое место под текст
SPACE = {
    "top": "The upper 42% of the frame is clean, calm, uncluttered negative space (plain backdrop, sky or dark wall) for a headline.",
    "left": "The subject sits in the right 55% of the frame; the left 45% is clean uncluttered negative space for text.",
    "bottom": "The subject is in the upper 55% of the frame; the lower 40% is calm, simple and darker for text.",
    "center": "The subject is placed low or small; the central area has a clean smooth backdrop for a large headline.",
    "any": "Balanced composition with one clear focal point.",
}
NEG = (" Absolutely no text, letters, numbers, logos or watermarks anywhere; all screens, papers, calendars and signs are blank or blurred. "
       "Professional advertising art direction, high detail, no distortions, natural hands and faces.")


def _recent(hist, key, n):
    return [x.get(key) for x in hist.get("creative", [])[-n:]]


def _pick(options, recent):
    """Самый давно не использованный вариант (с небольшой случайностью)."""
    opts = list(options)
    random.shuffle(opts)
    opts.sort(key=lambda o: (len(recent) - recent[::-1].index(o)) if o in recent else -1)
    return opts[0] if random.random() < 0.8 else random.choice(opts[:3])


# ================================================================== генерация сцен (Cloudflare)
def _cf(model, prompt, w, h):
    url = f"https://api.cloudflare.com/client/v4/accounts/{ACC}/ai/run/{model}"
    if "flux-1-schnell" in model:
        fields = {"prompt": prompt[:2048], "steps": 8}
    else:
        fields = {"prompt": prompt[:2400], "width": w, "height": h}
        if "lucid" in model or "phoenix" in model:
            fields.update({"num_steps": 30, "guidance": 4.5})
    bnd = "----dsr" + str(random.randint(10**8, 10**9))
    multi = b"".join(f'--{bnd}\r\nContent-Disposition: form-data; name="{k}"\r\n\r\n{v}\r\n'.encode() for k, v in fields.items()) + f"--{bnd}--\r\n".encode()
    body = (multi, f"multipart/form-data; boundary={bnd}") if "flux-2" in model else (json.dumps(fields).encode(), "application/json")
    req = urllib.request.Request(url, data=body[0], headers={"Authorization": f"Bearer {TOK}", "Content-Type": body[1], "User-Agent": UA})
    raw = urllib.request.urlopen(req, timeout=240).read()
    if raw[:1] == b"{":
        r = json.loads(raw).get("result") or {}
        img = r.get("image") if isinstance(r, dict) else None
        return base64.b64decode(img) if img else None
    return raw if len(raw) > 20000 else None


def _budget(hist):
    day = astana_today().isoformat()
    b = hist.setdefault("cf_budget", {})
    if b.get("day") != day:
        b.clear()
        b.update({"day": day, "lucid": 0, "cheap": 0, "dead": False})
    return b


def scene(hist, name, prompt, w, h, hero):
    """Путь к картинке сцены или None."""
    if not (ACC and TOK):
        return None
    b = _budget(hist)
    if b.get("dead"):
        return None
    os.makedirs(SC, exist_ok=True)
    chain = ["@cf/black-forest-labs/flux-1-schnell"]
    if b["cheap"] >= CHEAP_DAY:
        chain = []
    if hero and b["lucid"] < HERO_DAY:
        chain = [HERO] + chain
    for m in chain:
        t = time.time()
        b["lucid" if m == HERO else "cheap"] += 1   # считаем попытку, а не удачу: платится и неудачная
        try:
            data = _cf(m, prompt + " " + NEG, w, h)
        except urllib.error.HTTPError as e:
            msg = e.read().decode(errors="ignore")[:200]
            print(f"[scene] {m}: HTTP {e.code} {msg}")
            if e.code == 429 and "daily" in msg:
                b["dead"] = True
                return None
            continue
        except Exception as e:
            print(f"[scene] {m}: {type(e).__name__} {str(e)[:150]}")
            continue
        if data:
            p = os.path.join(SC, f"{name}_{random.randint(1000, 9999)}.png")
            open(p, "wb").write(data)
            print(f"[scene] {name}: {m.split('/')[-1]} {time.time() - t:.0f} с")
            return p
    return None


# ================================================================== типографика и страница
FF = f"""
@font-face{{font-family:Inter;src:url({FONTS}/InterDisplay-Black.otf);font-weight:900}}
@font-face{{font-family:Inter;src:url({FONTS}/InterDisplay-ExtraBold.otf);font-weight:800}}
@font-face{{font-family:Inter;src:url({FONTS}/InterDisplay-Bold.otf);font-weight:700}}
@font-face{{font-family:Inter;src:url({FONTS}/InterDisplay-SemiBold.otf);font-weight:600}}
@font-face{{font-family:Inter;src:url({FONTS}/InterDisplay-Medium.otf);font-weight:500}}
@font-face{{font-family:Cond;src:url({FONTS}/FiraSansExtraCondensed-Black.ttf);font-weight:900}}
@font-face{{font-family:Serif;src:url({FONTS}/CormorantGaramond.ttf);font-weight:300 700}}
@font-face{{font-family:SerifI;src:url({FONTS}/CormorantGaramond-Italic.ttf);font-weight:300 700}}
@font-face{{font-family:Mono;src:url({FONTS}/GeistMono-Bold.ttf);font-weight:700}}
@font-face{{font-family:Hand;src:url({FONTS}/Caveat.ttf);font-weight:400 700}}
@font-face{{font-family:Unbounded;src:url({FONTS}/RubikMonoOne-Regular.ttf)}}
"""
LOGO = ('<svg viewBox="0 0 48 48"><rect width="48" height="48" rx="13" fill="#0F3D3A"/>'
        '<path d="M13 10.5h11.2C33 10.5 39 16.2 39 24s-6 13.5-14.8 13.5H13z" fill="#fff"/>'
        '<path d="M18.6 16v16h5.4c5.6 0 9.1-3.3 9.1-8s-3.5-8-9.1-8z" fill="#0f2f43"/><path d="M24.6 18.2l4.2 5.8-4.2 5.8-2.3-5.8z" fill="#ff8a1f"/></svg>')
BASE = """*{box-sizing:border-box;margin:0;padding:0}body{width:var(--w);height:var(--h);position:relative;overflow:hidden;font-family:Inter;color:#fff;
-webkit-font-smoothing:antialiased;background:radial-gradient(circle at 85% 12%,color-mix(in srgb,var(--acc) 30%,transparent),transparent 45%),radial-gradient(circle at 10% 95%,color-mix(in srgb,var(--acc) 16%,transparent),transparent 40%),var(--dark)}.bg{position:absolute;inset:0;background-size:cover;background-position:center}
.brand{display:flex;align-items:center;gap:14px;font:800 28px Inter;letter-spacing:.2em}.brand svg{width:50px;height:50px}
.abs{position:absolute}.mono{font:700 22px Mono;letter-spacing:.14em;text-transform:uppercase}em{font-style:normal;color:var(--acc)}
.frame{position:absolute;inset:0;padding:var(--pad);display:flex;flex-direction:column}.grow{flex:1}
.row{display:flex;justify-content:space-between;align-items:center;gap:24px}"""
FIT = """<script>document.fonts.ready.then(()=>{let bad=0;
document.querySelectorAll('[data-fit]').forEach(el=>{let m=+el.dataset.fit;if(!m)return;let fs=parseFloat(getComputedStyle(el).fontSize),i=0;
while((el.scrollHeight>m||el.scrollWidth>el.clientWidth+2)&&i<45){fs*=0.94;el.style.fontSize=fs+'px';i++}
if(el.scrollHeight>m+2||el.scrollWidth>el.clientWidth+2)bad++});
const z=[...document.querySelectorAll('[data-zone]')].map(e=>e.getBoundingClientRect());
for(let i=0;i<z.length;i++)for(let j=i+1;j<z.length;j++){const a=z[i],b=z[j];if(a.left<b.right-2&&b.left<a.right-2&&a.top<b.bottom-2&&b.top<a.bottom-2)bad++}
z.forEach(r=>{if(r.bottom>innerHeight+1||r.right>innerWidth+1||r.top<-1||r.left<-1)bad++});
window.__overflow=bad;document.body.dataset.ready='1'})</script>"""


def brand(color="#fff"):
    return f'<div class="brand" style="color:{color}">{LOGO}<span>DISSERIO</span></div>'


def page(css, body, w, h, p):
    return (f'<!doctype html><html><head><meta charset="utf-8"><style>:root{{--w:{w}px;--h:{h}px;--acc:{p["acc"]};--dark:{p["dark"]};'
            f'--light:{p["light"]};--ink:{p["ink"]};--pad:{64 if h < 1600 else 76}px}}{FF}{BASE}{css}</style></head>'
            f'<body>{body}{FIT}</body></html>')


def bgi(img, extra=""):
    return f'<div class="bg" style="background-image:url(\'file://{img}\');{extra}"></div>' if img else ""


def rich(s):
    """*слово* → акцент."""
    return re.sub(r"\*(.+?)\*", r"<em>\1</em>", E((s or "").strip()))


def plain(s):
    return re.sub(r"\*", "", s or "").strip()


# ================================================================== компоновки (пост 4:5 и сторис 9:16)
def _foot(t, color="#fff", line="rgba(255,255,255,.35)", zone=True):
    price = (f'<div><div class="mono" style="opacity:.65">{E(t["label"])}</div>'
             f'<div style="font:800 54px Inter;letter-spacing:-.02em">{E(t["price"])}</div></div>') if t.get("price") else \
            f'<div style="font:800 40px Inter;letter-spacing:-.02em;max-width:520px">{E(t["label"])}</div>'
    cta = (f'<div style="text-align:right;font:600 25px/1.5 Inter">{E(t["cta"])}<br>'
           f'<span style="opacity:.8">WhatsApp {WA} · {E(t["site"])}</span></div>')
    return f'<div class="row" {"data-zone" if zone else ""} style="color:{color};border-top:2px solid {line};padding-top:24px">{price}{cta}</div>'


def L_cinema(t, img, p, W, H):
    css = """.v{position:absolute;inset:0;background:linear-gradient(180deg,rgba(4,6,10,.82) 0%,rgba(4,6,10,.3) 40%,rgba(4,6,10,0) 56%,rgba(4,6,10,.9) 100%)}
.h{font:900 128px/.9 Cond;text-transform:uppercase;margin-top:56px}.s{margin-top:26px;max-width:720px;font:500 32px/1.32 Inter;color:rgba(255,255,255,.88)}"""
    body = (f'{bgi(img)}<div class="v"></div><div class="frame"><div class="row">{brand()}<div class="mono" style="color:var(--acc)">● {E(t["kicker"])}</div></div>'
            f'<div data-zone><div class="h" data-fit="{int(H * .3)}">{rich(t["headline"])}</div><div class="s" data-fit="{int(H * .14)}">{E(t["sub"])}</div></div>'
            f'<div class="grow"></div>{_foot(t)}</div>')
    return css, body


def L_hero(t, img, p, W, H):
    g = E(t.get("giant") or "")
    css = f""".v{{position:absolute;inset:0;background:linear-gradient(180deg,{p['light']}e6 0%,{p['light']}88 34%,{p['light']}00 55%)}}
.c{{text-align:center;color:var(--ink);margin-top:40px}}.g{{font:900 {300 if len(g) <= 3 else 190}px/.8 Inter;letter-spacing:-.05em;color:var(--ink)}}
.h{{font:800 84px/1 Inter;letter-spacing:-.045em;margin-top:18px}}.h em{{color:var(--ink);background:var(--acc);padding:0 14px;border-radius:14px}}
.s{{font:500 30px/1.3 Inter;color:var(--ink);opacity:.8;margin-top:18px}}
.pill{{display:flex;justify-content:space-between;align-items:center;background:var(--ink);color:#fff;border-radius:999px;padding:22px 22px 22px 40px;gap:20px}}
.pill b{{font:800 40px Inter;letter-spacing:-.02em}}.pill span{{background:var(--acc);color:var(--ink);font:700 24px Inter;padding:16px 26px;border-radius:999px}}"""
    price = E(t.get("price") or t["label"])
    gdiv = f'<div class="g">{g}</div>' if g else ""
    body = (f'{bgi(img)}<div class="v"></div><div class="frame"><div class="row" style="color:var(--ink)">{brand(p["ink"])}<div class="mono">{E(t["kicker"])}</div></div>'
            f'<div class="c" data-zone>{gdiv}<div class="h" data-fit="{int(H * .2)}">{rich(t["headline"])}</div>'
            f'<div class="s" data-fit="{int(H * .1)}">{E(t["sub"])}</div></div><div class="grow"></div>'
            f'<div class="pill" data-zone><b>{price}</b><span>{E(t["cta"])}</span></div>'
            f'<div class="mono" style="color:var(--ink);text-align:center;margin-top:18px;font-size:19px">WhatsApp {WA} · Telegram {TG} · {E(t["site"])}</div></div>')
    return css, body


def L_editorial(t, img, p, W, H):
    pts = "".join(f'<div class="ln"><b>{E(a)}</b></div>' for a in t["points"][:3])
    css = """.mast{font:700 150px/1 Serif;letter-spacing:.06em;color:var(--light);display:flex;justify-content:space-between;align-items:flex-end}
.mast small{font:700 19px Mono;letter-spacing:.14em;margin-bottom:24px;text-align:right;line-height:1.6;opacity:.85}
.rule{height:2px;background:var(--light);opacity:.5;margin-top:8px}.l{width:46%;margin-top:40px;display:flex;flex-direction:column;gap:24px}
.h{font:600 80px/.96 Serif;color:var(--light)}.h em{font-family:SerifI;font-weight:500}
.ln{font:500 25px/1.3 Inter;color:var(--light);border-top:1px solid rgba(255,255,255,.35);padding-top:14px}.ln b{font-weight:700}
.v{position:absolute;inset:0;background:linear-gradient(90deg,rgba(0,0,0,.45),rgba(0,0,0,0) 55%)}"""
    m = astana_today()
    body = (f'{bgi(img)}<div class="v"></div><div class="frame"><div class="mast">DISSERIO<small>№ {m.isocalendar()[1]} · {m.strftime("%m.%Y")}<br>{E(t["kicker"])}</small></div>'
            f'<div class="rule"></div><div class="l" data-zone><div class="mono" style="color:var(--acc)">{E(t["label"])}</div>'
            f'<div class="h" data-fit="{int(H * .3)}">{rich(t["headline"])}</div>{pts}</div><div class="grow"></div>{_foot(t, p["light"])}</div>')
    return css, body


def L_split(t, img, p, W, H):
    css = f""".ph{{position:absolute;left:0;right:0;top:0;height:56%;background-size:cover;background-position:center}}
.pn{{position:absolute;left:0;right:0;bottom:0;height:44%;background:var(--acc);color:var(--ink);padding:44px var(--pad) var(--pad);display:flex;flex-direction:column}}
.h{{font:900 88px/.95 Inter;letter-spacing:-.045em;margin-top:14px}}.h em{{color:var(--ink);font-family:SerifI;font-weight:600;letter-spacing:-.01em}}
.s{{font:500 28px/1.3 Inter;margin-top:14px;opacity:.85}}.br{{left:var(--pad);top:56px}}"""
    body = (f'<div class="ph" style="background-image:url(\'file://{img}\')"></div><div class="abs br">{brand()}</div>'
            f'<div class="pn"><div data-zone><div class="mono">{E(t["kicker"])}</div><div class="h" data-fit="{int(H * .16)}">{rich(t["headline"])}</div>'
            f'<div class="s" data-fit="{int(H * .07)}">{E(t["sub"])}</div></div><div class="grow"></div>{_foot(t, p["ink"], "rgba(0,0,0,.25)")}</div>')
    return css, body


def L_side(t, img, p, W, H):
    pts = "".join(f"<div>{E(a)}</div>" for a in t["points"][:3])
    css = """.v{position:absolute;inset:0;background:linear-gradient(90deg,rgba(6,6,8,.93) 0%,rgba(6,6,8,.55) 48%,rgba(6,6,8,0) 72%)}
.c{width:56%;margin-top:70px}.h{font:800 80px/1 Inter;letter-spacing:-.035em;margin-top:18px}
.l{margin-top:34px;display:flex;flex-direction:column;gap:18px;font:500 29px/1.3 Inter;color:rgba(255,255,255,.88)}
.l div{border-left:5px solid var(--acc);padding-left:20px}"""
    body = (f'{bgi(img)}<div class="v"></div><div class="frame">{brand()}<div class="c" data-zone><div class="mono" style="color:var(--acc)">{E(t["kicker"])}</div>'
            f'<div class="h" data-fit="{int(H * .28)}">{rich(t["headline"])}</div><div class="l" data-fit="{int(H * .22)}">{pts}</div></div>'
            f'<div class="grow"></div>{_foot(t)}</div>')
    return css, body


def L_swiss(t, img, p, W, H):
    css = f""".in{{position:absolute;inset:34px;background-size:cover;background-position:center;border-radius:6px}}body{{background:var(--acc)}}
.band{{position:absolute;left:34px;right:34px;bottom:34px;background:var(--acc);color:var(--ink);padding:34px 40px 30px}}
.h{{font:900 100px/.9 Cond;text-transform:uppercase}}.h em{{color:#fff;-webkit-text-stroke:3px var(--ink)}}
.idx{{right:70px;top:66px;font:900 150px/1 Cond;color:var(--acc);text-shadow:0 8px 40px rgba(0,0,0,.35)}}.br{{left:70px;top:66px}}"""
    body = (f'<div class="in" style="background-image:url(\'file://{img}\')"></div><div class="abs br">{brand()}</div>'
            f'<div class="abs idx">{E(t.get("giant") or "")}</div><div class="band" data-zone><div class="mono">{E(t["kicker"])}</div>'
            f'<div class="h" data-fit="{int(H * .24)}">{rich(t["headline"])}</div><div style="font:500 27px/1.3 Inter;margin:12px 0 22px">{E(t["sub"])}</div>'
            f'{_foot(t, p["ink"], "rgba(0,0,0,.3)", zone=False)}</div>')
    return css, body


def L_tape(t, img, p, W, H):
    css = """.v{position:absolute;inset:0;background:rgba(10,8,8,.35)}
.card{margin-top:auto;margin-bottom:auto;background:#fff;color:#141414;padding:54px;border-radius:6px;transform:rotate(-2deg);box-shadow:0 30px 80px rgba(0,0,0,.45);position:relative}
.card .q{font:900 82px/.95 Cond;text-transform:uppercase}.card .q em{color:#141414;background:var(--acc);padding:0 10px}
.card p{margin-top:22px;font:500 30px/1.35 Inter;color:#333}.tape{position:absolute;left:42%;top:-26px;width:210px;height:54px;background:rgba(255,226,140,.88);transform:rotate(3deg)}
.hand{font:700 50px Hand;color:var(--acc);transform:rotate(-3deg);margin:-10px 0 24px 20px}"""
    body = (f'{bgi(img)}<div class="v"></div><div class="frame">{brand()}<div class="card" data-zone><div class="tape"></div>'
            f'<div class="q" data-fit="{int(H * .3)}">{rich(t["headline"])}</div><p>{E(t["sub"])}</p></div>'
            f'<div class="hand">{E(t.get("accent") or "")}</div>{_foot(t)}</div>')
    return css, body


def L_bottom(t, img, p, W, H):
    css = """.v{position:absolute;inset:0;background:linear-gradient(0deg,rgba(5,6,10,.92) 0%,rgba(5,6,10,.55) 38%,rgba(5,6,10,0) 60%),linear-gradient(180deg,rgba(5,6,10,.5),rgba(5,6,10,0) 22%)}
.h{font:600 96px/.95 Serif}.h em{font-family:SerifI;font-weight:600}.s{font:500 30px/1.32 Inter;color:rgba(255,255,255,.88);margin:18px 0 30px;max-width:820px}"""
    body = (f'{bgi(img)}<div class="v"></div><div class="frame"><div class="row">{brand()}<div class="mono">{E(t["kicker"])}</div></div><div class="grow"></div>'
            f'<div data-zone><div class="mono" style="color:var(--acc);margin-bottom:14px">{E(t["label"])}</div><div class="h" data-fit="{int(H * .26)}">{rich(t["headline"])}</div>'
            f'<div class="s" data-fit="{int(H * .12)}">{E(t["sub"])}</div></div>{_foot(t)}</div>')
    return css, body


def L_typo(t, img, p, W, H):
    g = E(t.get("giant") or plain(t["headline"]).split()[0])
    pts = "".join(f"<div><b>0{i + 1}</b>{E(a)}</div>" for i, a in enumerate(t["points"][:4]))
    css = f""".ghost{{position:absolute;right:-40px;top:120px;font:900 520px/.8 Cond;color:transparent;-webkit-text-stroke:3px {p['acc']}55;text-transform:uppercase;white-space:nowrap}}
.h{{font:900 112px/.9 Cond;text-transform:uppercase;margin-top:80px}}.l{{margin-top:40px;display:grid;grid-template-columns:1fr 1fr;gap:16px}}
.l div{{background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.14);border-radius:24px;padding:24px;font:600 27px/1.25 Inter}}
.l b{{display:block;font:700 22px Mono;color:var(--acc);margin-bottom:8px}}"""
    body = (f'<div class="ghost">{g}</div><div class="frame"><div class="row">{brand()}<div class="mono" style="color:var(--acc)">{E(t["kicker"])}</div></div>'
            f'<div data-zone><div class="h" data-fit="{int(H * .28)}">{rich(t["headline"])}</div><div class="l">{pts}</div></div><div class="grow"></div>{_foot(t)}</div>')
    return css, body


LAYOUTS = {  # имя: (функция, где нужна пустота в сцене, нужна ли сцена)
    "cinema": (L_cinema, "top", True), "hero": (L_hero, "top", True), "editorial": (L_editorial, "left", True),
    "split": (L_split, "any", True), "side": (L_side, "left", True), "swiss": (L_swiss, "bottom", True),
    "tape": (L_tape, "any", True), "bottom": (L_bottom, "bottom", True), "typo": (L_typo, "any", False),
}
DARK_ONLY = {"hero": False}  # hero — светлая подложка, остальные поверх тёмных/градиентов


# ================================================================== тексты (ИИ)
BIZ = {
    "ru": ("Автоматизация бизнеса под ключ: сайт с SEO на нескольких языках, мобильное приложение Android/iOS, новые соцсети с нуля или ведение "
           "ваших (Instagram, Facebook, Threads, Telegram, TikTok, YouTube Shorts, VK, LinkedIn). Посты, карусели, сторис и Reels выходят САМИ каждый день — "
           "месяц, год, без вашего участия: один раз заказали и всё работает. Любой дизайн и стиль под бренд; по желанию — виртуальный ведущий "
           "(реалистичный человек в роликах). Честно: новые аккаунты первые недели набирают охват, затем растут и приводят всё больше клиентов. "
           "Живые примеры — наши проекты: Disserio (disserio.com — сайт и соцсети, которые ведутся автоматически каждый день) и приложение "
           "Соавтор (soavtor.org — приложение для учёных на Android и iPhone и сайт на 10 языках). Стоимость — по задаче, расчёт бесплатно."),
}
BIZ["kk"] = BIZ["ru"]  # смысл тот же, ИИ переводит
RULES = ("Ты — креативный директор и копирайтер топового рекламного агентства. Это РЕКЛАМНОЕ ОБЪЯВЛЕНИЕ, не блог с советами. "
         "ГЛАВНОЕ — ПОНЯТНОСТЬ: человек за 2 секунды должен понять, ЧТО мы предлагаем и что сделать дальше. Подзаголовок «sub» ОБЯЗАТЕЛЬНО "
         "прямо называет услугу простыми словами (например «Поможем с курсовой по методичке вашей кафедры» или «Сделаем сайт и соцсети, "
         "которые ведутся сами»). Первая строка подписи тоже прямо говорит, что мы делаем. Метафоры — только в картинке, текст — ясный. "
         "Тексты понятны любому человеку с первого прочтения, без жаргона и канцелярита, без орфографических и пунктуационных ошибок. "
         "Заголовок 3–6 слов, бьёт в эмоцию или выгоду, одно ключевое слово в *звёздочках*. Не выдумывай отзывы, имена клиентов, "
         "статистику, гарантии оценок и результатов. Учебные услуги — это помощь, консультации, сопровождение (никогда «напишем за вас», «купить»). "
         "Не раскрывай, какими программами и нейросетями всё сделано. "
         "НИКОГДА не называй цены, суммы, «₸», «тенге», скидки — вместо цены интрига и выгода: «стоимость рассчитаем под вашу задачу», "
         "«узнайте цену за пару минут в Direct», «оценка бесплатно». ")
CTA_RULE = ("В конце подписи ОБЯЗАТЕЛЬНО понятный призыв с несколькими способами связи: написать в Direct, в WhatsApp {wa}, в Telegram {tg} "
            "или зайти на сайт {site}. ")


def _svc_pick(hist):
    rec = [x.get("service") for x in hist.get("creative", [])[-12:]]
    return S.SVC[_pick([s["slug"] for s in S.SERVICES], rec)]


def brief(hist, lang):
    """Тема: услуга Disserio или автоматизация бизнеса."""
    if is_biz_day():
        return {"biz": True, "slug": "biz", "name": "Автоматизация бизнеса" if lang == "ru" else "Бизнесті автоматтандыру",
                "price": None, "days": None, "about": BIZ[lang], "site": "disserio.com"}
    s = _svc_pick(hist)
    return {"biz": False, "slug": s["slug"], "name": s[lang]["name"], "short": s[lang]["short"], "price": None, "days": s["days"],
            "about": f'{s[lang]["name"]}: {s[lang]["short"]}. Срок от {s["days"]} дн.', "site": SITE}


SHAPES = {
    "post": "",
    "fb": "\"text\": \"текст поста для Facebook 700–1100 символов: крючок, 3–5 коротких абзацев/пунктов с эмодзи о выгодах, призыв\", ",
    "threads": "\"text\": \"текст для Threads 250–380 символов: живо, как от человека, с вопросом или призывом в конце\", ",
    "carousel": ("\"slides\": {\"problem\": {\"h\": \"заголовок проблемы до 40 символов\", \"items\": [\"3 боли до 34 символов\"]}, "
                 "\"solution\": {\"h\": \"решение до 60 символов, 1 слово в *звёздочках*\"}, "
                 "\"benefits\": [{\"b\": \"крупно 1–4 символа (100%, ∞, 24/7, 1:1, ✓)\", \"t\": \"выгода до 40 символов\"} — ровно 4], "
                 "\"steps\": [\"4 шага «как заказать/как работаем» до 40 символов\"], \"bonus\": {\"h\": \"бонус до 44 символов\", \"t\": \"до 110 символов\"}}, "
                 "\"scene2\": \"английский арт-промпт сцены ПРОБЛЕМЫ (тот же стиль)\", \"scene3\": \"английский арт-промпт сцены РЕШЕНИЯ (спокойно, светло)\", "),
    "series": ("\"frames\": [ровно 4 объекта {\"big\": \"крупно до 18 символов\", \"small\": \"до 70 символов\"}: 1 — крючок, 2 — боль, 3 — как мы решаем, "
               "4 — оффер], \"scene2\": \"английский арт-промпт сцены для оффера (радость, результат)\", "),
    "reel": ("\"beats\": [ровно 6 объектов {\"a\": \"крупный текст на экране до 24 символов\", \"b\": \"подпись до 44 символов\"}: "
             "крючок → проблема → решение → выгоды → оффер → призыв], "
             "\"voice\": [ровно 6 фраз закадрового голоса как в рекламе на ТВ: уверенно, живо, по-человечески, 7–14 слов, по одной на кадр; последняя — призыв написать в Direct, WhatsApp или Telegram; без цен], "
             "\"video_queries\": [ровно 6 английских запросов 2–4 слова для РЕАЛИСТИЧНОГО стокового видео под каждый кадр: люди, "
             "эмоции, действия СТРОГО по смыслу кадра — студенты, учёба, ноутбук, библиотека, документы, офис, телефон; никаких животных, птиц, природы и пейзажей (например «student stressed laptop night», «woman smiling phone», «team office meeting»)], "
             "\"scenes\": [ровно 4 английских арт-промпта (вертикальный кадр 9:16, фотореализм) — запасные кадры 1, 2, 3 и 6], "),
}


def concept(kind, lang, b, direction, layout, hist):
    recent = [x.get("idea", "")[:70] for x in hist.get("creative", [])[-25:]]
    heads = [x.get("headline", "") for x in hist.get("creative", [])[-40:]]
    space = SPACE[LAYOUTS.get(layout, (0, "any"))[1]] if layout in LAYOUTS else SPACE["any"]
    aud = ("владельцы бизнеса, предприниматели, эксперты, блогеры" if b["biz"] else
           "студенты колледжей и вузов, магистранты, докторанты, учёные и преподаватели Казахстана")
    prompt = (f"Рекламный креатив {S.LANG[lang]} для бренда Disserio. Аудитория: {aud}. Сейчас: {S.MONTH_CONTEXT[astana_today().month]}.\n"
              f"ЧТО РЕКЛАМИРУЕМ: {b['about']}\n"
              f"АРТ-НАПРАВЛЕНИЕ сцены: {DIRECTIONS[direction]}.\n" + RULES + CTA_RULE.format(wa=WA, tg=TG, site=b["site"]) +
              ("В дни автоматизации говори на языке выгоды бизнеса: экономия времени, заявки каждый день, всё работает само. "
               "Покажи Disserio и Соавтор как живые примеры нашей работы. " if b["biz"] else "") +
              f"Сначала придумай сильную НОВУЮ рекламную ИДЕЮ (метафору), не похожую на прошлые: {'; '.join(recent) or '—'}.\n"
              f"Не повторяй прошлые заголовки: {'; '.join(heads) or '—'}.\n"
              "JSON: {\"idea\": \"идея в 1 предложении по-русски\", "
              "\"scene\": \"подробный английский арт-промпт сцены, которая передаёт идею: объекты, персонаж (если нужен; люди — казахстанская "
              "внешность), действие, ракурс, объектив, свет, палитра, материалы. 60–110 слов. Без текста и надписей. " + space + "\", "
              "\"kicker\": \"рубрика 1–3 слова\", \"headline\": \"заголовок 3–6 слов, 1 слово в *звёздочках*\", "
              "\"giant\": \"число или слово до 5 символов для огромного шрифта (например 3, 24/7, 72Ч) или пусто\", "
              "\"sub\": \"подзаголовок до 90 символов: прямо называет услугу + выгода\", \"points\": [\"4 выгоды до 30 символов\"], "
              "\"accent\": \"рукописный акцент 1–3 слова\", \"cta\": \"короткий призыв до 26 символов (например «Пишите в Direct»)\", "
              + SHAPES[kind] +
              "\"caption\": \"подпись 450–900 символов: 1-я строка — крючок; затем выгоды (эмодзи-список); затем " +
              ("абзац про примеры Disserio и Соавтор; " if b["biz"] else "срок и интрига вместо цены (стоимость — под задачу, оценка бесплатно); ") +
              "в конце понятный призыв: Direct, WhatsApp, Telegram или сайт\", "
              "\"hashtags\": [\"12 хэштегов без #\"], \"photo_query\": \"2–4 английских слова для фотостока\"}")

    def v(d):
        assert d["headline"].strip() and len(plain(d["headline"])) <= 48, "заголовок"
        assert len(d["scene"]) > 120 and len(d["caption"]) > 250 and len(d["points"]) >= 3, "поля"
        assert not S.is_repeat(plain(d["headline"]), {"titles": [S.norm(h) for h in heads]}), "повтор"
        assert not PRICE_RE.search(json.dumps(d, ensure_ascii=False)), "цена"
        if kind == "carousel":
            assert len(d["slides"]["benefits"]) >= 4 and len(d["slides"]["steps"]) >= 3 and d.get("scene2") and d.get("scene3")
        if kind == "series":
            assert len(d["frames"]) >= 4 and d.get("scene2")
        if kind == "reel":
            assert len(d["beats"]) >= 6 and len(d["scenes"]) >= 4 and len(d.get("video_queries") or []) >= 6 and len(d.get("voice") or []) >= 6
        if kind in ("fb", "threads"):
            assert len(d["text"]) > (180 if kind == "threads" else 450)
    return generate_json(C.SYSTEM, prompt, v)


PRICE_RE = re.compile(r"₸|тенге|теңге|\b\d{1,3}[\s ]?000\b|\d+\s?(тыс|мың)", re.I)


def texts(d, b, lang):
    """Поля для макета."""
    ru = lang == "ru"
    price = (f"от {b['price']:,} ₸" if ru else f"{b['price']:,} ₸-ден").replace(",", " ") if b.get("price") else None
    label = (("Стоимость — под вашу задачу" if ru else "Құны — тапсырмаңызға қарай") if not b["biz"] else ("Расчёт — бесплатно" if ru else "Есептеу — тегін"))
    kick = b["name"] if not b["biz"] else ("Сайты · приложения · соцсети на автопилоте" if ru else "Сайт · қосымша · автопилоттағы желілер")
    return {"kicker": kick, "headline": d["headline"], "giant": (d.get("giant") or "")[:5], "sub": d.get("sub", ""),
            "points": [p for p in d.get("points", []) if p][:4], "accent": d.get("accent", ""), "cta": d.get("cta") or ("Пишите в Direct" if ru else "Direct-ке жазыңыз"),
            "price": price, "label": label, "site": b["site"],
            "term": (f"от {b['days']} дн." if ru else f"{b['days']} күннен") if b.get("days") else ""}


# ================================================================== сборка одного кадра с проверкой
def _shoot(ctx, layout, t, img, p, W, H, name):
    fn = LAYOUTS[layout][0]
    css, body = fn(t, img, p, W, H)
    ctx.n += 1
    path = os.path.join(OUT, f"{ctx.n:02d}_{name}_{layout}.jpg")
    ctx.r.shot(page(css, body, W, H, p), W, H, path)
    return path, getattr(ctx.r, "last_overflow", 0)


def frame(ctx, layout, t, img, p, W, H, name):
    """Рисует; если текст не влез или налез — другая компоновка, в конце типографика."""
    from PIL import Image
    tries = [layout] + [x for x in ("bottom", "cinema", "split") if x != layout] + ["typo"]
    for lay in tries:
        if LAYOUTS[lay][2] and not img:
            continue
        path, bad = _shoot(ctx, lay, t, img, p, W, H, name)
        if not bad:
            return Image.open(path).convert("RGB"), lay
        print(f"[qa] {name}/{lay}: текст не помещается или налезает — пробую другую компоновку")
    return Image.open(path).convert("RGB"), lay


# ================================================================== публичные функции для tasks.py
def _choose(hist, kind):
    direction = _pick(DIRECTIONS, _recent(hist, "direction", 8))
    lays = [k for k in LAYOUTS if k != "typo"] if kind != "story" else ["cinema", "tape", "bottom", "side", "hero", "split"]
    layout = _pick(lays, _recent(hist, "layout", 7))
    # типографский стиль (крупный заголовок, фоновое слово-контур, 4 карточки) — понравился, даём ему ~каждый 4-й креатив
    if "typo" not in _recent(hist, "layout", 2) and random.random() < 0.28:
        layout = "typo"
    pal = _pick(PAL, _recent(hist, "palette", 6))
    return direction, layout, pal


def _art(d, direction, layout, pal):
    sp = SPACE[LAYOUTS[layout][1]]
    if layout == "hero":
        sp += f" Seamless light {PAL[pal]['word']} backdrop."
    return f"{d['scene']} {DIRECTIONS[direction]}. Color palette: {PAL[pal]['word']}. {sp}"


def _remember(hist, task, lang, b, d, direction, layout, pal):
    hist.setdefault("creative", []).append({"task": task, "day": astana_today().isoformat(), "lang": lang, "service": b["slug"], "direction": direction, "layout": layout,
                                            "palette": pal, "idea": d.get("idea", "")[:120], "headline": plain(d.get("headline"))})
    hist["creative"] = hist["creative"][-200:]
    hist.setdefault("titles", []).append(S.norm(plain(d.get("headline", ""))))


def _bg_fallback(ctx, d, W, H):
    """Стоковые фото отключены: попадались чужие бренды и надписи. Без сцены — фирменная типографика."""
    return None


def caption(d, b, lang, kind="ig"):
    ru = lang == "ru"
    tail = ("\n\n📩 Пишите в Direct, в WhatsApp " + WA + " или в Telegram " + TG + "\n🌐 Сайт: " + b["site"] + " (ссылка в профиле)") if ru else \
           ("\n\n📩 Direct-ке, WhatsApp " + WA + " немесе Telegram " + TG + " жазыңыз\n🌐 Сайт: " + b["site"] + " (сілтеме профильде)")
    if b["biz"]:
        tail += "\n💼 Примеры: disserio.com · soavtor.org" if ru else "\n💼 Мысалдар: disserio.com · soavtor.org"
    tags = " ".join("#" + str(x).lstrip("#").replace(" ", "") for x in (d.get("hashtags") or [])[:12])
    body = (d.get("text") if kind in ("fb", "threads") else d["caption"]).strip()
    if kind == "threads":
        short = ("\n\n📩 Direct · WhatsApp " + WA + " · " + b["site"]) if ru else ("\n\n📩 Direct · WhatsApp " + WA + " · " + b["site"])
        return (body[:495 - len(short)].rsplit(" ", 1)[0] + "…" if len(body) + len(short) > 495 else body) + short
    if kind == "fb":
        site = "https://" + b["site"]
        return body + (f"\n\n💬 WhatsApp: https://wa.me/77766202909\n✈️ Telegram: https://t.me/soavtorpro\n🌐 {site}" +
                       ("\n💼 Примеры: https://disserio.com · https://soavtor.org" if b["biz"] else ""))
    return (body + tail + ("\n\n" + tags if tags else ""))[:2150]


def single(ctx, task, lang, W=1080, H=1350, hero=True, kind="post"):
    """Один креатив: (Image, d, b, meta)."""
    b = brief(ctx.hist, lang)
    direction, layout, pal = _choose(ctx.hist, "story" if H > 1500 else "post")
    d, ai = concept(kind, lang, b, direction, layout, ctx.hist)
    if not d:
        raise RuntimeError("ИИ не дал концепцию")
    img = scene(ctx.hist, task, _art(d, direction, layout, pal), 1024, 1280 if H < 1500 else 1792, hero) if LAYOUTS[layout][2] else None
    if LAYOUTS[layout][2] and not img:
        layout = "typo"   # без своей сцены — чистая типографика (случайное фото со стока не по смыслу)
    t = texts(d, b, lang)
    im, used = frame(ctx, layout, t, img, PAL[pal], W, H, f"{task}_{lang}")
    _remember(ctx.hist, task, lang, b, d, direction, used, pal)
    return im, d, b, {"ai": ai, "direction": direction, "layout": used, "palette": pal, "service": b["slug"], "theme": "biz" if b["biz"] else "study"}


# ---------------------------------------------------------------- карусель 7 слайдов
def carousel(ctx, task, lang):
    from PIL import Image
    W, H = 1080, 1350
    b = brief(ctx.hist, lang)
    direction, layout, pal = _choose(ctx.hist, "post")
    d, ai = concept("carousel", lang, b, direction, layout, ctx.hist)
    if not d:
        raise RuntimeError("ИИ не дал карусель")
    p, t, sl = PAL[pal], texts(d, b, lang), d["slides"]
    art = lambda s, sp: f"{s} {DIRECTIONS[direction]}. Color palette: {p['word']}. {SPACE[sp]}"
    i1 = scene(ctx.hist, "car1", _art(d, direction, layout, pal), 1024, 1280, True) or _bg_fallback(ctx, d, W, H)
    i2 = scene(ctx.hist, "car2", art(d["scene2"], "left"), 1024, 1280, True) or i1
    i3 = scene(ctx.hist, "car3", art(d["scene3"], "top"), 1024, 1280, True) or i1
    ims = [frame(ctx, layout, t, i1, p, W, H, f"car1_{lang}")[0]]
    n = 7

    def shot(css, body, k):
        ctx.n += 1
        path = os.path.join(OUT, f"{ctx.n:02d}_car{k}_{lang}.jpg")
        pg = (f'<div class="abs" style="left:64px;top:56px">{brand(css[1])}</div>'
              f'<div class="abs mono" style="right:64px;top:66px;color:{css[1]}">{k:02d}/{n:02d}</div>' + body)
        ctx.r.shot(page(css[0], pg, W, H, p), W, H, path)
        ims.append(Image.open(path).convert("RGB"))

    items = "".join(f"<div>{E(x)}</div>" for x in sl["problem"]["items"][:3])
    shot((""".v{position:absolute;inset:0;background:linear-gradient(90deg,rgba(8,8,10,.93) 0%,rgba(8,8,10,.45) 50%,rgba(8,8,10,0) 72%)}
.k{left:64px;top:200px;color:var(--acc)}.h{left:64px;top:250px;width:540px;font:800 74px/1 Inter;letter-spacing:-.03em}
.l{left:64px;top:600px;width:520px;display:flex;flex-direction:column;gap:22px;font:500 30px/1.3 Inter;color:rgba(255,255,255,.88)}
.l div{border-left:5px solid var(--acc);padding-left:20px}""", "#fff"),
         f'{bgi(i2)}<div class="v"></div><div class="abs k mono">{"Проблема" if lang == "ru" else "Мәселе"}</div>'
         f'<div class="abs h" data-fit="330">{rich(sl["problem"]["h"])}</div><div class="abs l" data-fit="420">{items}</div>', 2)
    shot((f""".v{{position:absolute;inset:0;background:linear-gradient(180deg,{p['light']}f0 0%,{p['light']}99 36%,{p['light']}00 56%)}}
.k{{left:64px;top:200px;color:var(--ink);opacity:.7}}.h{{left:64px;right:64px;top:250px;font:800 82px/1 Inter;letter-spacing:-.04em;color:var(--ink)}}
.h em{{font-family:SerifI;font-weight:600;color:var(--ink);background:var(--acc);padding:0 10px}}""", p["ink"]),
         f'{bgi(i3)}<div class="v"></div><div class="abs k mono">{"Решение" if lang == "ru" else "Шешім"}</div>'
         f'<div class="abs h" data-fit="330">{rich(sl["solution"]["h"])}</div>', 3)
    g = "".join(f'<div><b>{E(x.get("b", "✓"))}</b><span>{E(x.get("t", ""))}</span></div>' for x in sl["benefits"][:4])
    shot(("""body{background:var(--dark)}.k{left:64px;top:190px;color:var(--acc)}.h{left:64px;top:240px;font:900 96px/.95 Cond;text-transform:uppercase}
.g{left:64px;right:64px;top:520px;display:grid;grid-template-columns:1fr 1fr;gap:20px}
.g div{background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.14);border-radius:28px;padding:32px;height:300px}
.g b{display:block;font:900 64px Inter;color:var(--acc);letter-spacing:-.03em}.g span{font:600 28px/1.3 Inter}""", "#fff"),
         f'<div class="abs k mono">{"Что вы получаете" if lang == "ru" else "Сіз не аласыз"}</div>'
         f'<div class="abs h">{"Выгоды" if lang == "ru" else "Артықшылықтар"}</div><div class="abs g">{g}</div>', 4)
    st = "".join(f'<div><b>{i + 1}</b><span>{E(x)}</span></div>' for i, x in enumerate(sl["steps"][:4]))
    shot(("""body{background:var(--light)}.k{left:64px;top:190px;color:var(--ink);opacity:.65}
.h{left:64px;top:236px;font:800 84px/1 Inter;letter-spacing:-.04em;color:var(--ink)}
.s{left:64px;right:64px;top:430px;display:flex;flex-direction:column;gap:18px}
.s div{display:flex;align-items:center;gap:28px;background:#fff;border-radius:26px;padding:26px 30px;color:var(--ink);box-shadow:0 10px 30px rgba(0,0,0,.06)}
.s b{flex:none;width:78px;height:78px;border-radius:50%;background:var(--ink);color:var(--acc);font:800 38px Inter;display:grid;place-items:center}
.s span{font:600 31px/1.25 Inter}""", p["ink"]),
         f'<div class="abs k mono">{"Как это работает" if lang == "ru" else "Қалай жұмыс істейді"}</div>'
         f'<div class="abs h">{"4 простых шага" if lang == "ru" else "4 қарапайым қадам"}</div><div class="abs s" data-fit="760">{st}</div>', 5)
    shot(("""body{background:var(--dark)}.q{left:64px;right:64px;top:300px;font:600 96px/1 Serif;color:var(--light)}
.q:before{content:"“";display:block;font:700 220px/.6 Serif;color:var(--acc)}.t{left:64px;right:64px;top:820px;font:500 34px/1.4 Inter;color:rgba(255,255,255,.85)}""", "#fff"),
         f'<div class="abs q" data-fit="480">{rich(sl["bonus"]["h"])}</div><div class="abs t" data-fit="300">{E(sl["bonus"]["t"])}</div>', 6)
    offer = (f'<div class="big">{E(t["price"])}</div><div class="mid">{E(t["label"])} · {E(t["term"])}</div>' if t["price"] else
             f'<div class="big" style="font-size:96px">{rich(d["headline"])}</div><div class="mid">{E(t["label"])}</div>')
    shot((f"""body{{background:var(--acc)}}.c{{left:64px;right:64px;top:230px;color:var(--ink)}}.big{{font:900 130px/.95 Inter;letter-spacing:-.05em}}
.c em{{color:var(--ink);font-family:SerifI;font-weight:600}}.mid{{font:600 36px Inter;margin-top:20px}}.ct{{left:64px;right:64px;bottom:64px;display:flex;flex-direction:column;gap:14px}}
.ct div{{background:var(--ink);color:#fff;border-radius:22px;padding:24px 30px;font:700 32px Inter;display:flex;justify-content:space-between}}
.ct span{{color:var(--acc)}}""", p["ink"]),
         f'<div class="abs c" data-zone>{offer}</div><div class="abs ct" data-zone><div>Direct<span>→</span></div><div>WhatsApp<span>{WA}</span></div>'
         f'<div>Telegram<span>{TG}</span></div><div>{"Сайт" if lang == "ru" else "Сайт"}<span>{E(b["site"])}</span></div></div>', 7)
    _remember(ctx.hist, task, lang, b, d, direction, layout, pal)
    return ims, d, b, {"ai": ai, "direction": direction, "layout": layout, "palette": pal, "service": b["slug"], "theme": "biz" if b["biz"] else "study",
                       "kind": "carousel7"}


# ---------------------------------------------------------------- серия сторис из 4
def series(ctx, task, lang):
    from PIL import Image
    W, H = 1080, 1920
    b = brief(ctx.hist, lang)
    direction, layout, pal = _choose(ctx.hist, "story")
    d, ai = concept("series", lang, b, direction, "cinema", ctx.hist)
    if not d:
        raise RuntimeError("ИИ не дал серию")
    p, t, fr = PAL[pal], texts(d, b, lang), d["frames"][:4]
    i1 = scene(ctx.hist, "st1", _art(d, direction, "cinema", pal), 1024, 1792, True) or _bg_fallback(ctx, d, W, H)
    i2 = scene(ctx.hist, "st2", f"{d['scene2']} {DIRECTIONS[direction]}. Color palette: {p['word']}. {SPACE['top']}", 1024, 1792, True) or i1
    ims = []

    def shot(css, body, k, img, blur=False):
        ctx.n += 1
        path = os.path.join(OUT, f"{ctx.n:02d}_story{k}_{lang}.jpg")
        bgx = bgi(img, "filter:blur(14px) brightness(.6);transform:scale(1.08)" if blur else "")
        pg = (bgx + f'<div class="abs" style="left:76px;top:76px">{brand()}</div>'
              f'<div class="abs mono" style="right:76px;top:88px;color:rgba(255,255,255,.75)">{k}/4</div>' + body)
        ctx.r.shot(page(css, pg, W, H, p), W, H, path)
        ims.append(Image.open(path).convert("RGB"))

    shot(""".v{position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.6),rgba(0,0,0,0) 52%)}
.t{left:76px;right:76px;top:200px}.big{font:900 200px/.88 Cond;text-transform:uppercase}.sub{margin-top:30px;font:500 38px/1.3 Inter;max-width:820px}""",
         f'<div class="v"></div><div class="abs t" data-zone><div class="mono" style="color:var(--acc)">{E(t["kicker"])}</div>'
         f'<div class="big" data-fit="520">{rich(fr[0]["big"])}</div><div class="sub">{E(fr[0]["small"])}</div></div>', 1, i1)
    shot(""".card{left:72px;right:72px;top:560px;background:#fff;color:#141414;padding:60px;border-radius:6px;transform:rotate(-2deg);box-shadow:0 30px 80px rgba(0,0,0,.45)}
.q{font:900 96px/.95 Cond;text-transform:uppercase}.card p{margin-top:26px;font:500 34px/1.35 Inter;color:#333}
.tape{left:430px;top:530px;width:220px;height:56px;background:rgba(255,226,140,.88);transform:rotate(3deg)}
.hand{left:96px;top:1240px;font:700 58px Hand;color:var(--acc);transform:rotate(-3deg)}""",
         f'<div class="abs card" data-zone><div class="q" data-fit="360">{rich(fr[1]["big"])}</div><p>{E(fr[1]["small"])}</p></div>'
         f'<div class="abs tape"></div><div class="abs hand">↓ {E(t["accent"] or ("есть решение" if lang == "ru" else "шешім бар"))}</div>', 2, i1, blur=True)
    pts = "".join(f"<div><b>0{i + 1}</b>{E(x)}</div>" for i, x in enumerate(t["points"][:4]))
    shot(""".t{left:76px;right:76px;top:240px}.h{font:800 100px/.98 Inter;letter-spacing:-.04em;margin-top:20px}
.list{margin-top:50px;display:flex;flex-direction:column;gap:20px}.list div{display:flex;gap:24px;align-items:center;font:600 38px/1.2 Inter;
background:rgba(255,255,255,.14);backdrop-filter:blur(18px);border:1px solid rgba(255,255,255,.2);padding:26px 30px;border-radius:26px}
.list b{font:700 30px Mono;color:var(--acc)}""",
         f'<div class="abs t" data-zone><div class="mono" style="color:var(--acc)">{"Как мы работаем" if lang == "ru" else "Біз қалай жұмыс істейміз"}</div>'
         f'<div class="h" data-fit="300">{rich(fr[2]["big"])}</div><div class="list">{pts}</div></div>', 3, i2, blur=True)
    pr = f'<div><small>{"ОЦЕНКА" if lang == "ru" else "БАҒАЛАУ"}</small><b>{"бесплатно" if lang == "ru" else "тегін"}</b></div><div><small>{"СРОК" if lang == "ru" else "МЕРЗІМ"}</small><b>{E(t["term"])}</b></div>' \
        if t["term"] else f'<div><small>{"РАСЧЁТ" if lang == "ru" else "ЕСЕПТЕУ"}</small><b>{"бесплатно" if lang == "ru" else "тегін"}</b></div>'
    shot(""".v{position:absolute;inset:0;background:linear-gradient(0deg,rgba(8,10,25,.92) 0%,rgba(8,10,25,0) 50%),linear-gradient(180deg,rgba(8,10,25,.5),rgba(8,10,25,0) 30%)}
.t{left:76px;right:76px;top:200px}.h{font:900 128px/.9 Cond;text-transform:uppercase}.s{font:500 36px/1.3 Inter;margin-top:20px}
.offer{left:76px;right:76px;bottom:330px;display:flex;gap:70px}.offer small{display:block;font:700 22px Mono;letter-spacing:.16em;opacity:.75}
.offer b{font:800 66px Inter;letter-spacing:-.03em;white-space:nowrap}
.cta{left:76px;right:76px;bottom:90px;border-top:2px solid rgba(255,255,255,.35);padding-top:26px;font:700 31px/1.5 Inter}.cta span{color:var(--acc)}""",
         f'<div class="v"></div><div class="abs t" data-zone><div class="h" data-fit="420">{rich(fr[3]["big"])}</div><div class="s">{E(fr[3]["small"])}</div></div>'
         f'<div class="abs offer" data-zone>{pr}</div><div class="abs cta" data-zone>Direct · <span>WhatsApp {WA}</span><br>Telegram {TG} · {E(b["site"])}</div>',
         4, i2)
    _remember(ctx.hist, task, lang, b, d, direction, "series4", pal)
    return ims, d, b, {"ai": ai, "direction": direction, "layout": "series4", "palette": pal, "service": b["slug"], "theme": "biz" if b["biz"] else "study"}


# ---------------------------------------------------------------- Reels по сценарию
TRANS = ["fadeblack", "slideleft", "circleopen", "smoothup", "dissolve", "wipeleft", "slideup"]
XF = 0.35


def _tshot(r, html_str, w, h, path):
    tmp = os.path.join(OUT, "_ov.html")
    open(tmp, "w", encoding="utf-8").write(html_str)
    pg = r.b.new_page(viewport={"width": w, "height": h}, device_scale_factor=1)
    pg.goto("file://" + tmp)
    pg.evaluate("document.fonts.ready")
    pg.wait_for_timeout(300)
    pg.screenshot(path=path, omit_background=True, type="png")
    pg.close()
    return path


def _stock_video(ctx, q):
    import photos
    used = set(ctx.hist.get("videos", [])[-300:])
    try:
        r = photos.pixabay_video(q, used)
        if r:
            ctx.hist.setdefault("videos", []).append(r[1])
            return r[0]
    except Exception as e:
        print(f"[video] {type(e).__name__}: {str(e)[:120]}")
    return None


def reel(ctx, task, lang):
    """Reels v8.1: реалистичное стоковое видео в каждом кадре + закадровый голос + насыщенный текст.
    Возвращает (путь_reels, путь_tiktok, d, b, meta). TikTok — тот же ролик, финал «ссылка в профиле»."""
    import music, voice
    if os.getenv("MOTION_REELS", "0") == "1":
        # Все Reels — моушн с мужским голосом. День автоматизации: 1-й ролик дня — автоматизация, 2-й — учебная услуга.
        import motion
        day = astana_today().isoformat()
        today = [x for x in ctx.hist.get("creative", []) if x.get("task") == "ig_reel" and x.get("day") == day]
        return motion.make(ctx, lang, study=not (is_biz_day() and not today))
    b = brief(ctx.hist, lang)
    direction, _, pal = _choose(ctx.hist, "story")
    d, ai = concept("reel", lang, b, direction, "cinema", ctx.hist)
    if not d:
        raise RuntimeError("ИИ не дал сценарий")
    p, t = PAL[pal], texts(d, b, lang)
    ru = lang == "ru"
    beats = [dict(x) for x in d["beats"][:6]]
    fps, W, H = 30, 1080, 1920
    work = os.path.join(OUT, "reel8")
    os.makedirs(work, exist_ok=True)

    # 1) фоны: стоковое видео → ИИ-сцена → предыдущий фон → цвет
    bgs = []
    for i in range(6):
        v = _stock_video(ctx, d["video_queries"][i])
        if v:
            bgs.append(("video", v))
            continue
        k = {0: 0, 1: 1, 2: 2, 5: 3}.get(i)
        img = scene(ctx.hist, f"reel{i}", f"{d['scenes'][k if k is not None else i % 4]} Photorealistic, {DIRECTIONS['cinema']}. Vertical 9:16 frame. "
                                          f"{SPACE['top' if i % 2 == 0 else 'bottom']}", 1024, 1792, True)
        if img:
            bgs.append(("image", img))
        elif bgs:
            bgs.append(bgs[-1])
        else:
            bgs.append(("color", None))
    if all(k == "color" for k, _ in bgs):
        print("[reel] нет ни видео, ни сцен — ролик из цветных кадров")

    # 2) голос
    lines = [str(x) for x in d["voice"][:6]]
    vo = None
    try:
        vo = voice.speak_script(lines, lang, os.path.join(work, "voice"), male=random.random() < 0.5)
    except Exception as e:
        print(f"[voice] {e}")
    secs = [max(2.8, voice.duration(vo[i]) + 0.6) if vo else (2.6, 2.9, 2.9, 3.2, 3.2, 3.4)[i] for i in range(6)]

    # 3) оверлеи — каждый кадр заполнен
    contacts = (f'<div class="ct"><div>Direct<span>→</span></div><div>WhatsApp<span>{WA}</span></div>'
                f'<div>Telegram<span>{TG}</span></div><div>{"Сайт" if ru else "Сайт"}<span>{E(b["site"])}</span></div></div>')
    pts = "".join(f"<div><b>0{j + 1}</b>{E(x)}</div>" for j, x in enumerate(t["points"][:4]))
    offer = (f'<div class="of"><div><small>{"ОЦЕНКА" if ru else "БАҒАЛАУ"}</small><b>{"бесплатно" if ru else "тегін"}</b></div>'
             + (f'<div><small>{"СРОК" if ru else "МЕРЗІМ"}</small><b>{E(t["term"])}</b></div>' if t["term"] else "") + "</div>")
    css = """body{background:transparent}.sh{position:absolute;left:0;right:0;height:62%}.sh.t{top:0;background:linear-gradient(180deg,rgba(0,0,0,.78),rgba(0,0,0,.45) 55%,rgba(0,0,0,0))}
.sh.b{bottom:0;background:linear-gradient(0deg,rgba(0,0,0,.85),rgba(0,0,0,.5) 55%,rgba(0,0,0,0))}
.w{position:absolute;left:76px;right:76px;display:flex;flex-direction:column;gap:22px}.w.t{top:250px}.w.b{bottom:260px}
.k{font:700 24px Mono;letter-spacing:.16em;color:var(--acc);text-transform:uppercase}
.a{font:900 124px/.92 Cond;text-transform:uppercase;color:#fff;text-shadow:0 6px 40px rgba(0,0,0,.5)}
.bb{font:700 40px/1.25 Inter;color:var(--ink);background:var(--acc);width:fit-content;padding:14px 26px;border-radius:16px}
.l{display:flex;flex-direction:column;gap:14px;margin-top:10px}.l div{display:flex;gap:22px;align-items:center;font:600 36px/1.2 Inter;color:#fff;
background:rgba(255,255,255,.14);backdrop-filter:blur(16px);border:1px solid rgba(255,255,255,.2);padding:22px 26px;border-radius:22px}.l b{font:700 28px Mono;color:var(--acc)}
.of{display:flex;gap:60px;color:#fff;margin-top:6px}.of small{display:block;font:700 22px Mono;letter-spacing:.16em;opacity:.75}.of b{font:800 60px Inter;white-space:nowrap}
.ct{display:flex;flex-direction:column;gap:12px;margin-top:6px}.ct div{background:rgba(10,10,14,.82);color:#fff;border-radius:20px;padding:22px 28px;font:700 32px Inter;display:flex;justify-content:space-between}
.ct span{color:var(--acc)}.br{left:76px;top:86px}.n{right:76px;top:96px;color:rgba(255,255,255,.85)}
.sub{position:absolute;left:60px;right:60px;bottom:120px;text-align:center;font:600 34px/1.3 Inter;color:#fff;text-shadow:0 2px 14px rgba(0,0,0,.9)}"""
    kick = [t["kicker"], "Проблема" if ru else "Мәселе", "Решение" if ru else "Шешім", "Что вы получаете" if ru else "Сіз аласыз",
            "Условия" if ru else "Шарттар", "Пишите сейчас" if ru else "Қазір жазыңыз"]

    def ov(i, a, bb, extra, top, path):
        sub = "" if extra else f'<div class="sub">{E(lines[i]) if vo else ""}</div>'
        body = (f'<div class="sh {"t" if top else "b"}"></div><div class="abs br">{brand()}</div><div class="abs n mono">{i + 1}/6</div>'
                f'<div class="w {"t" if top else "b"}"><div class="k">{E(kick[i])}</div><div class="a" data-fit="{520 if not extra else 300}">{rich(a)}</div>'
                f'{f"<div class=bb>{E(bb)}</div>" if bb else ""}{extra}</div>{sub}')
        return _tshot(ctx.r, page(css, body, W, H, p), W, H, path)

    def clip(i, a, bb, extra, top, out):
        o = ov(i, a, bb, extra, top, out[:-4] + ".png")
        kind, src = bgs[i]
        sec = secs[i]
        if kind == "video":
            inp = ["-stream_loop", "-1", "-ss", "0.4", "-i", src]
            base = (f"[0:v]scale={int(W * 1.12)}:{int(H * 1.12)}:force_original_aspect_ratio=increase,crop={int(W * 1.12)}:{int(H * 1.12)},"
                    f"crop={W}:{H}:x='(iw-{W})*{'t' if i % 2 else f'({sec:.2f}-t)'}/{sec:.2f}':y='(ih-{H})/2',fps={fps},eq=contrast=1.05:saturation=1.08,setsar=1[bg];")
        elif kind == "image":
            n = int(sec * fps)
            z = "min(1.0+0.0016*on,1.25)" if i % 2 == 0 else "max(1.25-0.0016*on,1.0)"
            inp = ["-loop", "1", "-i", src]
            base = (f"[0:v]scale={W * 2}:{H * 2}:force_original_aspect_ratio=increase,crop={W * 2}:{H * 2},"
                    f"zoompan=z='{z}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d={n}:s={W}x{H}:fps={fps}[bg];")
        else:
            inp = ["-f", "lavfi", "-i", f"color=c={p['dark'].lstrip('#')}:s={W}x{H}:r={fps}"]
            base = "[0:v]format=yuv420p[bg];"
        flt = base + "[1:v]format=rgba,fade=t=in:st=0.15:d=0.35:alpha=1[ov];[bg][ov]overlay=x=0:y='if(lt(t,0.5),40*(1-t/0.5),0)'[v]"
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error"] + inp + ["-loop", "1", "-i", o, "-filter_complex", flt, "-map", "[v]",
                        "-t", f"{sec:.2f}", "-r", str(fps), "-pix_fmt", "yuv420p", "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", out], check=True)
        return out

    J = lambda n: os.path.join(work, n)
    ig = [clip(0, beats[0]["a"], beats[0]["b"], "", True, J("c0.mp4")),
          clip(1, beats[1]["a"], beats[1]["b"], "", False, J("c1.mp4")),
          clip(2, beats[2]["a"], beats[2]["b"], "", True, J("c2.mp4")),
          clip(3, beats[3]["a"], "", f'<div class="l">{pts}</div>', True, J("c3.mp4")),
          clip(4, beats[4]["a"], beats[4]["b"], offer, False, J("c4.mp4")),
          clip(5, beats[5]["a"], "", contacts, False, J("c5.mp4"))]
    tt_last = clip(5, "Ссылка в профиле" if ru else "Сілтеме профильде", "Подписывайтесь — каждый день новое" if ru else "Жазылыңыз — күн сайын жаңа",
                   "", False, J("c5_tt.mp4"))

    total = sum(secs) - XF * 5
    mus = os.path.join(work, "music.wav")
    import openverse
    credit = openverse.bed(ctx.hist, work, mus, total + 1)
    if credit:
        d["caption"] = d["caption"] + "\n\n" + credit
    starts = [sum(secs[:i]) - XF * i for i in range(6)]

    def join(cl, out):
        inputs = []
        for c in cl:
            inputs += ["-i", c]
        inputs += ["-i", mus]
        n = len(cl)
        trans = random.sample(TRANS, len(TRANS))
        flt, last = [], "0:v"
        for i in range(1, n):
            flt.append(f"[{last}][{i}:v]xfade=transition={trans[(i - 1) % len(trans)]}:duration={XF}:offset={starts[i]:.2f}[x{i}]")
            last = f"x{i}"
        if vo:
            for i, f in enumerate(vo):
                inputs += ["-i", f]
                ms = int((starts[i] + 0.25) * 1000)
                flt.append(f"[{n + 1 + i}:a]aresample=44100,aformat=channel_layouts=stereo,adelay={ms}|{ms}[v{i}]")
            flt.append("".join(f"[v{i}]" for i in range(len(vo))) + f"amix=inputs={len(vo)}:normalize=0[vo]")
            flt.append(f"[{n}:a]volume=0.16[m]")
            flt.append("[m][vo]amix=inputs=2:normalize=0,loudnorm=I=-14:TP=-1.5[a]")
        else:
            flt.append(f"[{n}:a]volume=0.9,loudnorm=I=-16:TP=-1.5[a]")
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error"] + inputs + ["-filter_complex", ";".join(flt), "-map", f"[{last}]", "-map", "[a]",
                        "-t", f"{total:.2f}", "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-pix_fmt", "yuv420p",
                        "-c:a", "aac", "-b:a", "160k", "-ar", "48000", "-movflags", "+faststart", out], check=True)
        return out

    ig_out = join(ig, os.path.join(OUT, f"reel8_{lang}.mp4"))
    tt_out = join(ig[:5] + [tt_last], os.path.join(OUT, f"tiktok8_{lang}.mp4"))
    _remember(ctx.hist, task, lang, b, d, direction, "reel6", pal)
    d["hook"] = plain(beats[0]["a"])
    return ig_out, tt_out, d, b, {"ai": ai, "direction": direction, "palette": pal, "service": b["slug"], "theme": "biz" if b["biz"] else "study",
                                  "bg": ",".join(k for k, _ in bgs), "voice": bool(vo)}
