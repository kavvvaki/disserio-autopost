"""Тестовая рекламная кампания DISSERIO «Курсовая работа» — демонстрация новой креативной системы.

Принцип: сначала рекламная идея → затем сцена (подробный арт-промпт: объекты, ракурс, свет, палитра, материалы, композиция
со свободной зоной под текст) → затем своя композиция текста под КАЖДЫЙ макет и формат. Нейросеть не пишет буквы.

Запуск (GitHub Actions, секреты CF_ACCOUNT_ID + CF_AI_TOKEN): python campaign_test.py → папка campaign_out/
"""
import base64, html, json, os, random, subprocess, sys, time, urllib.error, urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "campaign_out")
IMG = os.path.join(OUT, "_scenes")
os.makedirs(IMG, exist_ok=True)
E = html.escape
UA = "Mozilla/5.0 (compatible; DisserioCampaign/1.0)"
FONTS = "file://" + os.path.join(HERE, "assets", "fonts")

PRICE = "от 25 000 ₸"
TERM = "от 3 дней"          # срочный режим; стандартный срок по прайсу — от 5 дней
WA = "+7 776 620 29 09"

# ------------------------------------------------------------------ генератор сцен (Cloudflare Workers AI)
ACC, TOK = os.getenv("CF_ACCOUNT_ID", "").strip(), os.getenv("CF_AI_TOKEN", "").strip()
LOG = []


def cf_models():
    try:
        req = urllib.request.Request(f"https://api.cloudflare.com/client/v4/accounts/{ACC}/ai/models/search?task=Text-to-Image&per_page=100",
                                     headers={"Authorization": f"Bearer {TOK}", "User-Agent": UA})
        res = json.loads(urllib.request.urlopen(req, timeout=60).read()).get("result", [])
        return [m["name"] for m in res]
    except Exception as e:
        print("[cf] список моделей:", e)
        return []


PREF = ["leonardo/lucid-origin", "leonardo/phoenix-1.0", "black-forest-labs/flux-2-dev", "black-forest-labs/flux-2-klein-9b",
        "black-forest-labs/flux-1-schnell", "bytedance/stable-diffusion-xl-lightning"]


def _call(model, prompt, w, h):
    url = f"https://api.cloudflare.com/client/v4/accounts/{ACC}/ai/run/{model}"
    fields = {"prompt": prompt[:2400], "width": w, "height": h}
    if "flux-1-schnell" in model:
        fields = {"prompt": prompt[:2048], "steps": 8}
    if "lucid" in model or "phoenix" in model:
        fields.update({"num_steps": 30, "guidance": 4.5})
    bnd = "----disserio" + str(random.randint(10**8, 10**9))
    multi = b"".join(f'--{bnd}\r\nContent-Disposition: form-data; name="{k}"\r\n\r\n{v}\r\n'.encode() for k, v in fields.items()) + f"--{bnd}--\r\n".encode()
    variants = [(json.dumps(fields).encode(), "application/json"), (multi, f"multipart/form-data; boundary={bnd}")]
    if "flux-2" in model:
        variants.reverse()
    for data, ctype in variants:
        try:
            req = urllib.request.Request(url, data=data, headers={"Authorization": f"Bearer {TOK}", "Content-Type": ctype, "User-Agent": UA})
            raw = urllib.request.urlopen(req, timeout=300).read()
            if raw[:1] == b"{":
                r = json.loads(raw).get("result") or {}
                img = r.get("image") if isinstance(r, dict) else None
                if img:
                    return base64.b64decode(img)
            elif len(raw) > 20000:
                return raw
        except urllib.error.HTTPError as e:
            print(f"[cf] {model}: HTTP {e.code} {e.read().decode(errors='ignore')[:220]}")
        except Exception as e:
            print(f"[cf] {model}: {type(e).__name__} {str(e)[:160]}")
    return None


ORDER = []


def scene(name, prompt, w, h):
    """Рисует сцену; первая сработавшая модель становится основной для всей кампании (единый почерк)."""
    path = os.path.join(IMG, name + ".png")
    if os.path.exists(path):
        return path
    for m in ORDER:
        t = time.time()
        data = _call(m, prompt + NEG, w, h)
        if data:
            open(path, "wb").write(data)
            LOG.append({"scene": name, "model": m, "sec": round(time.time() - t, 1)})
            print(f"[scene] {name}: {m} ({time.time() - t:.0f} с)")
            if ORDER[0] != m:   # закрепляем рабочую модель первой
                ORDER.remove(m); ORDER.insert(0, m)
            return path
    raise RuntimeError(f"сцена {name} не нарисовалась")


NEG = (" — Absolutely no text, letters, numbers, logos or watermarks anywhere; all screens, papers, calendars and signs are blank or blurred. "
       "Professional advertising photography / art direction, high detail, no distortions, natural hands and faces.")

# ------------------------------------------------------------------ типографика
FF = f"""
@font-face{{font-family:Inter;src:url({FONTS}/InterDisplay-Black.otf);font-weight:900}}
@font-face{{font-family:Inter;src:url({FONTS}/InterDisplay-ExtraBold.otf);font-weight:800}}
@font-face{{font-family:Inter;src:url({FONTS}/InterDisplay-Bold.otf);font-weight:700}}
@font-face{{font-family:Inter;src:url({FONTS}/InterDisplay-SemiBold.otf);font-weight:600}}
@font-face{{font-family:Inter;src:url({FONTS}/InterDisplay-Medium.otf);font-weight:500}}
@font-face{{font-family:Inter;src:url({FONTS}/InterDisplay-Regular.otf);font-weight:400}}
@font-face{{font-family:Cond;src:url({FONTS}/FiraSansExtraCondensed-Black.ttf);font-weight:900}}
@font-face{{font-family:Serif;src:url({FONTS}/CormorantGaramond.ttf);font-weight:300 700}}
@font-face{{font-family:SerifI;src:url({FONTS}/CormorantGaramond-Italic.ttf);font-weight:300 700}}
@font-face{{font-family:Mono;src:url({FONTS}/GeistMono-Bold.ttf);font-weight:700}}
@font-face{{font-family:MonoR;src:url({FONTS}/GeistMono-Regular.ttf);font-weight:400}}
@font-face{{font-family:Hand;src:url({FONTS}/Caveat.ttf);font-weight:400 700}}
"""
LOGO = ('<svg viewBox="0 0 48 48"><rect width="48" height="48" rx="13" fill="#0F3D3A"/>'
        '<path d="M13 10.5h11.2C33 10.5 39 16.2 39 24s-6 13.5-14.8 13.5H13z" fill="#fff"/>'
        '<path d="M18.6 16v16h5.4c5.6 0 9.1-3.3 9.1-8s-3.5-8-9.1-8z" fill="#0f2f43"/><path d="M24.6 18.2l4.2 5.8-4.2 5.8-2.3-5.8z" fill="#ff8a1f"/></svg>')
BASE = """*{box-sizing:border-box;margin:0;padding:0}body{width:var(--w);height:var(--h);position:relative;overflow:hidden;font-family:Inter;color:#fff;
-webkit-font-smoothing:antialiased}.bg{position:absolute;inset:0;background-size:cover;background-position:center}
.brand{display:flex;align-items:center;gap:14px;font:800 30px Inter;letter-spacing:.2em}.brand svg{width:52px;height:52px}
.abs{position:absolute}"""


def brand(color="#fff"):
    return f'<div class="brand" style="color:{color}">{LOGO}<span>DISSERIO</span></div>'


def page(css, body, w, h):
    return (f'<!doctype html><html><head><meta charset="utf-8"><style>:root{{--w:{w}px;--h:{h}px}}{FF}{BASE}{css}</style></head>'
            f'<body>{body}</body></html>')


class R:
    def __enter__(self):
        from playwright.sync_api import sync_playwright
        self.p = sync_playwright().start()
        try:
            self.b = self.p.chromium.launch(channel="chrome", args=["--allow-file-access-from-files"])
        except Exception:
            self.b = self.p.chromium.launch(args=["--allow-file-access-from-files"])
        return self

    def __exit__(self, *a):
        self.b.close(); self.p.stop()

    def shot(self, html_str, w, h, path, transparent=False):
        tmp = os.path.join(OUT, "_page.html")
        open(tmp, "w", encoding="utf-8").write(html_str)
        pg = self.b.new_page(viewport={"width": w, "height": h}, device_scale_factor=1)
        pg.goto("file://" + tmp)
        pg.evaluate("document.fonts.ready")
        pg.wait_for_timeout(250)
        pg.screenshot(path=path, omit_background=transparent, type="png" if transparent or path.endswith(".png") else "jpeg",
                      **({} if transparent or path.endswith(".png") else {"quality": 93}))
        pg.close()
        return path


def bg(p):
    return f'<div class="bg" style="background-image:url(\'file://{p}\')"></div>'


# ================================================================== КОНЦЕПЦИИ (3 поста 4:5)
POSTS = {
    "A_deadline": dict(
        idea="«Дедлайн» — кинематографичное фото стола студента в 2 часа ночи: время на исходе. Мы — те, кто превращает ночь паники в спокойное утро.",
        prompt=("Cinematic advertising photograph, 3/4 high angle shot of a student's wooden desk at 2 a.m.: an open laptop glowing cold blue, "
                "a wall calendar behind with three days circled in red marker, scattered handwritten notes and printed methodology pages, a half-empty "
                "glass of cold tea, a vintage brass desk lamp casting one warm pool of light, a smartphone face-down. Deep shadows, teal-and-amber color "
                "grading, shallow depth of field, 35mm lens, subtle film grain, moody tension of a deadline. The upper 40% of the frame is a dark, "
                "softly lit wall with nothing on it (clean negative space for a headline). Photographed by an award-winning advertising photographer."),
        w=1024, h=1280),
    "B_three_days": dict(
        idea="«Три дня» — 3D-метафора: три стеклянных куба-ступени, в каждом — день работы над курсовой. Путь от хаоса к готовой работе ощутим за секунду.",
        prompt=("Premium photorealistic 3D render, low-angle hero shot: three translucent frosted-glass cubes arranged as ascending steps on a "
                "seamless warm coral backdrop. Inside the first cube — a chaotic pile of open books and loose papers; inside the second — a tiny laptop "
                "with soft glowing screen and neat notes; inside the third — a perfectly bound thesis document with a satin ribbon bookmark. Soft studio "
                "key light from the left, gentle caustics and refractions through glass, long soft shadows, cream and coral palette with one deep navy "
                "accent, Cinema4D/Octane quality, Apple-keynote minimalism. The cubes occupy the lower 60% of the frame; the upper 38% is a clean "
                "smooth coral gradient for typography."),
        w=1024, h=1280),
    "C_editorial": dict(
        idea="«Academic Editorial» — обложка журнала: уверенная студентка после защиты. Курсовая как повод для гордости, а не стресса.",
        prompt=("High-end editorial magazine cover photograph: a confident young Kazakh woman university student (early 20s, natural makeup, "
                "dark hair in a low bun, oversized camel blazer over a white t-shirt) holding a bound coursework folder against her chest, slight smile, "
                "looking straight into the camera. Seamless deep olive-green studio backdrop, soft beauty-dish key light with subtle rim light, "
                "Vogue/Kinfolk editorial aesthetic, medium shot from the waist up, subject placed in the right 60% of the frame, the left 40% is clean "
                "olive backdrop for cover lines, generous headroom at the top for a masthead. Ultra sharp, natural skin texture."),
        w=1024, h=1280),
}

POST_CSS = {
    "A_deadline": """
.v{position:absolute;inset:0;background:linear-gradient(180deg,rgba(4,8,14,.78) 0%,rgba(4,8,14,.25) 42%,rgba(4,8,14,0) 58%,rgba(4,8,14,.88) 100%)}
.top{left:64px;right:64px;top:56px;display:flex;justify-content:space-between;align-items:center}
.time{font:700 26px Mono;color:#ff5a3c;letter-spacing:.08em;display:flex;gap:12px;align-items:center}
.time:before{content:"";width:14px;height:14px;border-radius:50%;background:#ff5a3c;box-shadow:0 0 18px #ff5a3c}
.col{left:64px;right:64px;top:160px;display:flex;flex-direction:column;gap:28px}
.h{font:900 132px/.9 Cond;text-transform:uppercase;letter-spacing:-.01em}
.h em{font-style:normal;color:#ffb23e}
.s{width:640px;font:500 32px/1.3 Inter;color:rgba(255,255,255,.86)}
.bot{left:64px;right:64px;bottom:56px;display:flex;justify-content:space-between;align-items:flex-end}
.p small{display:block;font:600 20px Mono;letter-spacing:.14em;color:rgba(255,255,255,.6)}
.p b{font:800 58px Inter;letter-spacing:-.02em}
.cta{font:600 26px Inter;text-align:right;line-height:1.5}.cta u{text-decoration:none;border-bottom:2px solid #ffb23e;padding-bottom:2px}
""",
    "B_three_days": """
.top{left:64px;right:64px;top:58px;display:flex;justify-content:space-between;align-items:center;color:#2a1410}
.col{left:0;right:0;top:140px;display:flex;flex-direction:column;align-items:center;gap:22px;color:#2a1410;text-align:center}
.h{font:800 92px/1 Inter;letter-spacing:-.045em;display:flex;align-items:center;gap:26px}
.h .n{font:900 230px/.8 Inter;color:#fff;text-shadow:0 12px 50px rgba(120,30,10,.3)}
.h .t{text-align:left}
.s{font:500 30px Inter;color:#5a2a20}
.d{left:64px;right:64px;bottom:150px;display:flex;justify-content:space-between;font:700 22px Mono;letter-spacing:.12em;color:#2a1410}
.bot{left:64px;right:64px;bottom:56px;display:flex;justify-content:space-between;align-items:center;color:#2a1410}
.price{font:800 44px Inter;letter-spacing:-.02em}.cta{font:700 24px Inter;background:#2a1410;color:#fff;padding:18px 28px;border-radius:999px}
""",
    "C_editorial": """
.mast{left:56px;right:56px;top:40px;font:700 150px/1 Serif;letter-spacing:.06em;color:#f3ecd9;display:flex;justify-content:space-between;align-items:flex-end}
.mast small{font:600 20px Mono;letter-spacing:.14em;margin-bottom:22px;text-align:right;line-height:1.6;opacity:.85}
.rule{left:56px;right:56px;top:204px;height:2px;background:rgba(243,236,217,.55)}
.l{left:56px;width:430px;top:250px;display:flex;flex-direction:column;gap:30px}
.k{font:600 20px Mono;letter-spacing:.18em;color:#d9c27a}
.h{font:600 84px/.95 Serif;color:#f6f0de}.h i{font-family:SerifI;font-weight:500;color:#d9c27a}
.line{font:500 26px/1.35 Inter;color:rgba(246,240,222,.9);border-top:1px solid rgba(246,240,222,.35);padding-top:16px}
.line b{display:block;font:800 30px Inter;color:#fff;margin-bottom:4px}
.bot{left:56px;right:56px;bottom:44px;display:flex;justify-content:space-between;align-items:flex-end;color:#f6f0de}
.price{font:600 50px Serif}.price small{display:block;font:600 18px Mono;letter-spacing:.16em;opacity:.8}
.cta{font:600 22px Mono;letter-spacing:.08em;text-align:right;line-height:1.6}
""",
}


def post_html(key, img, w, h):
    if key == "A_deadline":
        body = (f'{bg(img)}<div class="v"></div><div class="abs top">{brand()}<div class="time">02:47 · ДО СДАЧИ 72 Ч</div></div>'
                '<div class="abs col"><div class="h">Дедлайн горит?<br><em>Мы — в деле.</em></div>'
                '<div class="s">Курсовая по методичке вашей кафедры. Срочно — от трёх дней, с правками до самой сдачи.</div></div>'
                f'<div class="abs bot"><div class="p"><small>КУРСОВАЯ РАБОТА</small><b>{PRICE}</b></div>'
                f'<div class="cta">Пишите в <u>Direct</u><br>WhatsApp {WA}</div></div>')
    elif key == "B_three_days":
        body = (f'{bg(img)}<div class="abs top">{brand("#2a1410")}<div style="font:700 22px Mono;letter-spacing:.14em">КУРСОВАЯ · СРОЧНО</div></div>'
                '<div class="abs col"><div class="h"><span class="t">Курсовая<br>за</span><span class="n">3</span><span class="t">дня</span></div>'
                '<div class="s">Хаос → черновик → готовая работа по ГОСТ</div></div>'
                '<div class="abs d"><span>ДЕНЬ 1 · ТЕОРИЯ</span><span>ДЕНЬ 2 · РАСЧЁТЫ</span><span>ДЕНЬ 3 · ГОТОВО</span></div>'
                f'<div class="abs bot"><div class="price">{PRICE}</div><div class="cta">Написать в Direct →</div></div>')
    else:
        body = (f'{bg(img)}<div class="abs mast">DISSERIO<small>№ 12 · ДЕКАБРЬ<br>СЕССИЯ 2026</small></div><div class="abs rule"></div>'
                '<div class="abs l"><div class="k">ТЕМА НОМЕРА</div><div class="h">Курсовая,<br>за которую <i>не стыдно</i></div>'
                '<div class="line"><b>По методичке</b>вашей кафедры и ГОСТ</div>'
                '<div class="line"><b>Правки до сдачи</b>бесплатно и без лимита</div>'
                '<div class="line"><b>Объясним</b>материал, чтобы вы защитили</div></div>'
                f'<div class="abs bot"><div class="price"><small>КУРСОВАЯ РАБОТА</small>{PRICE}</div>'
                f'<div class="cta">DIRECT · WHATSAPP<br>{WA}</div></div>')
    return page(POST_CSS[key], body, w, h)


# ================================================================== STORIES (серия из 4, 9:16)
STORY = [
    dict(k="s1_hook", prompt=("Dramatic cinematic close-up in a dark bedroom at night: a young student's face lit only by the cold blue glow of a "
                              "smartphone held in her hand, wide anxious eyes, strands of hair, everything else in deep darkness, teal and black palette, "
                              "85mm lens, shallow depth of field, film grain. The face is in the lower half; the upper 45% is pure darkness for text."),
         css=""".v{position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.5),rgba(0,0,0,0) 50%)}
.t{left:72px;right:72px;top:150px}.k{font:700 26px Mono;letter-spacing:.16em;color:#7fd3ff}
.big{font:900 260px/.86 Cond;letter-spacing:-.02em;margin-top:30px}.big small{display:block;font:900 96px/.9 Cond;letter-spacing:0}
.sub{margin-top:28px;font:500 34px/1.3 Inter;color:rgba(255,255,255,.85);max-width:760px}.br{left:72px;top:70px}
.n{right:72px;top:76px;font:700 24px Mono;color:rgba(255,255,255,.6)}""",
         body='<div class="v"></div><div class="abs br">{brand}</div><div class="abs n">1/4</div><div class="abs t"><div class="k">ДО СДАЧИ КУРСОВОЙ</div>'
              '<div class="big">72<small>ЧАСА</small></div><div class="sub">А у вас ещё нет ни введения, ни расчётов?</div></div>'),
    dict(k="s2_problem", prompt=("Top-down flat lay photograph of a chaotic student desk: crumpled draft pages with red pen corrections, an open "
                                 "university methodology booklet, sticky notes, an empty energy drink can, a calculator, tangled earphones, a laptop corner. "
                                 "Harsh overhead desk-lamp light with hard shadows, desaturated paper whites with red accents, editorial still-life style. "
                                 "The central-left area of the frame is slightly less cluttered."),
         css=""".v{position:absolute;inset:0;background:rgba(10,8,8,.35)}
.card{left:64px;right:64px;top:520px;background:#fff;color:#141414;padding:56px 56px 60px;border-radius:6px;transform:rotate(-2deg);
box-shadow:0 30px 80px rgba(0,0,0,.45)}.card .q{font:900 86px/.95 Cond;text-transform:uppercase}
.card .q s{text-decoration-color:#e3262b;text-decoration-thickness:8px}.card p{margin-top:26px;font:500 32px/1.35 Inter;color:#333}
.tape{left:420px;top:490px;width:220px;height:56px;background:rgba(255,226,140,.85);transform:rotate(3deg)}
.br{left:72px;top:70px}.n{right:72px;top:76px;font:700 24px Mono;color:rgba(255,255,255,.75)}
.hand{left:90px;top:1080px;font:700 54px Hand;color:#ffd84a;transform:rotate(-3deg)}""",
         body='<div class="v"></div><div class="abs br">{brand}</div><div class="abs n">2/4</div><div class="abs card"><div class="q">Методичка. ГОСТ. '
              '<s>Сон.</s> Антиплагиат.</div><p>Знакомо? Половина времени уходит не на смысл, а на оформление и правки научрука.</p></div>'
              '<div class="abs tape"></div><div class="abs hand">↓ есть способ проще</div>'),
    dict(k="s3_benefits", prompt=("Bright calm morning photograph of the same student desk, now perfectly tidy: a neatly bound coursework document "
                                  "with a satin ribbon, a closed laptop, a small green plant, a ceramic cup of coffee with steam, soft golden sunlight "
                                  "streaming through a window casting long window-frame shadows. Warm cream, sage and honey palette, airy, 50mm, "
                                  "lifestyle advertising photography. Objects in the lower 45%; the upper half is a sunlit plain cream wall."),
         css=""".t{left:72px;right:72px;top:180px;color:#1e2a22}.k{font:700 24px Mono;letter-spacing:.16em;color:#6a7f5f}
.h{margin-top:22px;font:800 92px/.98 Inter;letter-spacing:-.04em}.list{margin-top:44px;display:flex;flex-direction:column;gap:18px}
.list div{display:flex;gap:22px;align-items:center;font:600 36px Inter;background:rgba(255,255,255,.72);backdrop-filter:blur(10px);
padding:22px 28px;border-radius:24px;width:fit-content}.list b{font:800 30px Mono;color:#6a7f5f}
.br{left:72px;top:70px}.n{right:72px;top:76px;font:700 24px Mono;color:#6a7f5f}""",
         body='<div class="abs br">{brand_dark}</div><div class="abs n">3/4</div><div class="abs t"><div class="k">КАК ЭТО У НАС</div>'
              '<div class="h">Спокойно.<br>По плану.</div><div class="list"><div><b>01</b>По методичке кафедры</div><div><b>02</b>Правки до сдачи</div>'
              '<div><b>03</b>Проверка антиплагиата</div><div><b>04</b>Объясним материал</div></div></div>'),
    dict(k="s4_offer", prompt=("Joyful low-angle photograph of a young student walking out of a modern university building at golden hour, "
                               "backpack on one shoulder, holding a bound folder, laughing, lens flare from the setting sun, warm orange and deep blue "
                               "sky, wide 24mm lens, motion and freedom, Nike-campaign energy. The student stands in the lower 55% of the frame; the "
                               "upper part is open evening sky."),
         css=""".v{position:absolute;inset:0;background:linear-gradient(0deg,rgba(8,10,25,.85) 0%,rgba(8,10,25,0) 42%),linear-gradient(180deg,rgba(8,10,25,.45),rgba(8,10,25,0) 30%)}
.t{left:72px;right:72px;top:170px}.h{font:900 120px/.9 Cond;text-transform:uppercase}.h em{font-style:normal;color:#ffb23e}
.offer{left:72px;right:72px;bottom:190px;display:flex;gap:60px}.offer small{display:block;font:700 22px Mono;letter-spacing:.16em;opacity:.7}
.offer b{font:800 64px Inter;letter-spacing:-.03em}
.cta{left:72px;right:72px;bottom:80px;display:flex;justify-content:space-between;align-items:center;font:700 30px Inter;
border-top:2px solid rgba(255,255,255,.35);padding-top:28px}.cta span:last-child{color:#ffb23e}
.br{left:72px;top:70px}.n{right:72px;top:76px;font:700 24px Mono;color:rgba(255,255,255,.75)}""",
         body='<div class="v"></div><div class="abs br">{brand}</div><div class="abs n">4/4</div><div class="abs t"><div class="h">Сдал.<br>'
              '<em>Свободен.</em></div></div><div class="abs offer"><div><small>КУРСОВАЯ</small><b>' + PRICE + '</b></div><div><small>СРОЧНО</small>'
              '<b>' + TERM + '</b></div></div><div class="abs cta"><span>Напишите «КУРСОВАЯ» в Direct</span><span>WA ' + WA + '</span></div>'),
]

# ================================================================== КАРУСЕЛЬ (7 слайдов, 4:5)
CAR_SCENES = {
    "c1": ("Surreal conceptual advertising photograph: a giant paper airplane folded from a printed thesis page soaring over a sunrise city "
           "skyline, seen from a low angle, sharp paper texture, warm peach and blue sky, dreamy volumetric light, minimalist composition. The "
           "airplane is in the lower-right; the upper-left half is open sky."),
    "c2": ("Dramatic slow-motion photograph of a tall stack of textbooks and papers toppling over on a dark desk, pages flying in the air, frozen "
           "motion, dark charcoal background with a single hard spotlight from above, high contrast, red and white accents. The falling stack "
           "is on the right side; the left 45% is dark empty space."),
    "c3": ("Close-up photograph of two pairs of hands over a light oak table: one hand passes a neatly bound document to the other, a pencil and "
           "a laptop edge in soft focus, natural window light, calm cream and sage palette, trust and collaboration, 50mm, shallow depth of field. "
           "Hands in the lower half; upper half is soft blurred light background."),
    "c5": ("Macro photograph of a glass magnifying lens resting on a printed page with neat paragraphs blurred beyond recognition, a green fountain "
           "pen next to it, soft side light, deep emerald and paper-cream palette, premium editorial still life. Objects in the right half; "
           "left half is soft out-of-focus paper."),
}
CAR_CSS = """
.v{position:absolute;inset:0}.br{left:60px;top:54px}.pg{right:60px;top:62px;font:700 22px Mono;letter-spacing:.12em}
.swipe{right:60px;bottom:52px;font:700 22px Mono;letter-spacing:.12em}
"""


def carousel_slides(img):
    W, H = 1080, 1350
    s = []
    s.append(page(CAR_CSS + """.v{background:linear-gradient(135deg,rgba(10,20,40,.55),rgba(10,20,40,0) 55%)}
.h{left:60px;top:170px;width:700px;font:900 118px/.92 Cond;text-transform:uppercase}.h em{font-style:normal;color:#ffcf5a}
.s{left:60px;top:560px;width:560px;font:500 32px/1.35 Inter}""",
        f'{bg(img["c1"])}<div class="v"></div><div class="abs br">{brand()}</div><div class="abs pg">01/07</div>'
        '<div class="abs h">Курсовая,<br>которая<br><em>взлетит</em></div><div class="abs s">7 причин не тратить на неё последние ночи</div>'
        '<div class="abs swipe">ЛИСТАЙТЕ →</div>', W, H))
    s.append(page(CAR_CSS + """.v{background:linear-gradient(90deg,rgba(8,8,10,.92) 0%,rgba(8,8,10,.4) 50%,rgba(8,8,10,0) 70%)}
.k{left:60px;top:200px;font:700 24px Mono;letter-spacing:.16em;color:#ff4d3d}.h{left:60px;top:250px;width:520px;font:800 76px/1 Inter;letter-spacing:-.03em}
.l{left:60px;top:560px;width:500px;display:flex;flex-direction:column;gap:22px;font:500 30px/1.3 Inter;color:rgba(255,255,255,.85)}
.l div{border-left:4px solid #ff4d3d;padding-left:20px}""",
        f'{bg(img["c2"])}<div class="v"></div><div class="abs br">{brand()}</div><div class="abs pg">02/07</div><div class="abs k">ПРОБЛЕМА</div>'
        '<div class="abs h">Всё рушится в последнюю неделю</div><div class="abs l"><div>Научрук вернул на доработку</div>'
        '<div>Оригинальность 42%</div><div>Расчёты не сходятся</div></div>', W, H))
    s.append(page(CAR_CSS + """.v{background:linear-gradient(180deg,rgba(250,246,238,.9) 0%,rgba(250,246,238,.55) 38%,rgba(250,246,238,0) 55%)}
.k{left:60px;top:200px;font:700 24px Mono;letter-spacing:.16em;color:#5d7a5a}.h{left:60px;right:60px;top:250px;font:800 84px/1 Inter;letter-spacing:-.04em;color:#1e2a22}
.h i{font-family:SerifI;font-weight:600;font-style:normal;color:#5d7a5a}.pg{color:#1e2a22}.swipe{color:#1e2a22}""",
        f'{bg(img["c3"])}<div class="v"></div><div class="abs br">{brand("#1e2a22")}</div><div class="abs pg">03/07</div><div class="abs k">РЕШЕНИЕ</div>'
        '<div class="abs h">Передайте задачу тем, <i>кто делает это каждый день</i></div><div class="abs swipe">ДАЛЕЕ →</div>', W, H))
    s.append(page(CAR_CSS + """body{background:#0f3d3a}.k{left:60px;top:190px;font:700 24px Mono;letter-spacing:.16em;color:#9ee0c9}
.h{left:60px;top:240px;font:900 96px/.95 Cond;text-transform:uppercase}.g{left:60px;right:60px;top:520px;display:grid;grid-template-columns:1fr 1fr;gap:20px}
.g div{background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.14);border-radius:28px;padding:34px}
.g b{display:block;font:900 64px Inter;color:#ffb23e;letter-spacing:-.03em}.g span{font:600 28px/1.3 Inter}""",
        f'<div class="abs br">{brand()}</div><div class="abs pg">04/07</div><div class="abs k">ПРЕИМУЩЕСТВА</div><div class="abs h">Что вы<br>получаете</div>'
        '<div class="abs g"><div><b>100%</b><span>по методичке и ГОСТ вашей кафедры</span></div><div><b>∞</b><span>правок до сдачи — бесплатно</span></div>'
        '<div><b>1:1</b><span>личный исполнитель на связи</span></div><div><b>✓</b><span>проверка антиплагиата</span></div></div>', W, H))
    s.append(page(CAR_CSS + """.v{background:linear-gradient(90deg,rgba(6,40,30,.9) 0%,rgba(6,40,30,.5) 45%,rgba(6,40,30,0) 65%)}
.k{left:60px;top:200px;font:700 24px Mono;letter-spacing:.16em;color:#9ee0c9}.h{left:60px;top:250px;width:520px;font:600 84px/1 Serif;color:#f4efe2}
.s{left:60px;top:560px;width:470px;font:500 30px/1.4 Inter;color:rgba(255,255,255,.85)}""",
        f'{bg(img["c5"])}<div class="v"></div><div class="abs br">{brand()}</div><div class="abs pg">05/07</div><div class="abs k">БОНУС</div>'
        '<div class="abs h">Вы поймёте каждую страницу</div><div class="abs s">Объясняем расчёты и логику работы — чтобы на защите вы отвечали уверенно.</div>', W, H))
    s.append(page(CAR_CSS + """body{background:#f4efe2;color:#141414}.k{left:60px;top:190px;font:700 24px Mono;letter-spacing:.16em;color:#c2271c}
.price{left:60px;top:250px;font:900 190px/.85 Cond;letter-spacing:-.02em}.price small{display:block;font:700 40px Inter;letter-spacing:0;margin-bottom:10px}
.row{left:60px;right:60px;top:660px;display:flex;gap:0;border-top:3px solid #141414}
.row div{flex:1;padding:28px 0;border-right:1px solid rgba(0,0,0,.2)}.row div:last-child{border:0;padding-left:30px}
.row small{display:block;font:700 22px Mono;letter-spacing:.14em;color:#777}.row b{font:800 46px Inter}
.note{left:60px;right:60px;top:880px;font:500 28px/1.4 Inter;color:#444}.pg,.swipe{color:#141414}""",
        f'<div class="abs br">{brand("#141414")}</div><div class="abs pg">06/07</div><div class="abs k">ПРЕДЛОЖЕНИЕ</div>'
        f'<div class="abs price"><small>Курсовая работа</small>{PRICE.replace("от ", "от&nbsp;")}</div>'
        f'<div class="abs row"><div><small>СРОЧНО</small><b>{TERM}</b></div><div><small>ПРАВКИ</small><b>бесплатно</b></div></div>'
        '<div class="abs note">Точную цену назовём за 15 минут — бесплатно, после того как посмотрим задание и методичку.</div>', W, H))
    s.append(page(CAR_CSS + """body{background:#141414}.h{left:60px;right:60px;top:300px;font:900 150px/.88 Cond;text-transform:uppercase}
.h em{font-style:normal;color:#ffb23e}.s{left:60px;top:780px;font:500 34px/1.4 Inter;color:rgba(255,255,255,.8);width:800px}
.c{left:60px;right:60px;bottom:90px;display:flex;flex-direction:column;gap:16px}.c div{font:700 34px Inter;padding:26px 34px;border-radius:20px;
display:flex;justify-content:space-between}.c .a{background:#ffb23e;color:#141414}.c .b{border:2px solid rgba(255,255,255,.35)}""",
        f'<div class="abs br">{brand()}</div><div class="abs pg">07/07</div><div class="abs h">Напишите<br><em>«Курсовая»</em></div>'
        '<div class="abs s">Ответим за 15 минут: срок, цена и план работы.</div>'
        f'<div class="abs c"><div class="a"><span>Direct Instagram</span><span>→</span></div><div class="b"><span>WhatsApp</span><span>{WA}</span></div></div>', W, H))
    return s


# ================================================================== REELS (6 сцен, 9:16, ~16 с)
REEL = [
    dict(k="r1_hook", sec=2.4, move="in", prompt=("Extreme close-up of a classic twin-bell alarm clock falling and bouncing on a dark wooden desk in slow motion, "
         "frozen splash of scattered paper clips, dramatic rim light, dark teal background, high-speed advertising photography."),
         text=("ДЕДЛАЙН", "через 3 дня"), pos="top"),
    dict(k="r2_problem", sec=2.6, move="left", prompt=("A tired university student asleep with her head on a pile of open books and printed pages at night, "
         "laptop glow on her face, desk lamp warm light, blue-amber cinematic grading, 35mm, empathetic mood."),
         text=("Ночь. Методичка.", "И ни одной строчки"), pos="top"),
    dict(k="r3_solution", sec=2.6, move="in", prompt=("Hands opening a laptop on a clean white desk at sunrise, soft warm light rays, a cup of coffee, fresh calm "
         "atmosphere, shallow depth of field, lifestyle tech advertising."),
         text=("Подключаем DISSERIO", "помощь с курсовой"), pos="top"),
    dict(k="r4_benefits", sec=2.8, move="right", prompt=("Macro shot of a neatly bound thesis document with a satin ribbon, crisp paper edges, a fountain pen "
         "beside it, soft studio light, cream and emerald palette, premium still life."),
         text=("По методичке · ГОСТ", "Правки до сдачи бесплатно"), pos="top"),
    dict(k="r5_offer", sec=2.8, move="out", prompt=("Three paper calendar pages flying through the air against a vivid coral studio backdrop, playful dynamic "
         "3D-like photography, soft shadows, clean minimal composition."),
         text=(PRICE, "срочно " + TERM), pos="top"),
    dict(k="r6_cta", sec=3.2, move="in", prompt=("Smiling young student holding a smartphone near her face, standing in a bright modern university hallway, "
         "golden backlight, bokeh, happy relieved expression, fashion campaign photography, medium shot."),
         text=("Напишите «КУРСОВАЯ»", "Direct · WA " + WA), pos="bottom"),
]


def reel_overlay(r, t, path, i):
    """Прозрачный слой с текстом сцены (анимируется в ffmpeg)."""
    h1, h2 = t["text"]
    top = t["pos"] == "top"
    css = f""".w{{position:absolute;left:72px;right:72px;{'top:220px' if top else 'bottom:300px'};display:flex;flex-direction:column;gap:18px}}
.a{{font:900 {124 if len(h1) < 14 else 96}px/.92 Cond;text-transform:uppercase;color:#fff;text-shadow:0 6px 40px rgba(0,0,0,.55)}}
.b{{font:700 40px Inter;color:#111;background:#ffb23e;width:fit-content;padding:14px 24px;border-radius:14px}}
.br{{left:72px;top:80px}}.n{{right:72px;top:90px;font:700 24px Mono;color:rgba(255,255,255,.8)}}"""
    body = (f'<div class="abs br">{brand()}</div><div class="abs n">{i}/6</div><div class="w"><div class="a">{E(h1)}</div><div class="b">{E(h2)}</div></div>')
    return r.shot(page("body{background:transparent}" + css, body, 1080, 1920), 1080, 1920, path, transparent=True)


def build_reel(r, imgs):
    import music
    fps, W, H = 30, 1080, 1920
    clips = []
    for i, t in enumerate(REEL):
        ov = reel_overlay(r, t, os.path.join(OUT, f"_ov{i}.png"), i + 1)
        n = int(t["sec"] * fps)
        z = {"in": "min(1.0+0.0016*on,1.25)", "out": "max(1.25-0.0016*on,1.0)", "left": "1.15", "right": "1.15"}[t["move"]]
        x = {"left": f"(iw-iw/zoom)*(1-on/{n})", "right": f"(iw-iw/zoom)*on/{n}"}.get(t["move"], "iw/2-(iw/zoom/2)")
        out = os.path.join(OUT, f"_clip{i}.mp4")
        flt = (f"[0:v]scale={W * 2}:{H * 2}:force_original_aspect_ratio=increase,crop={W * 2}:{H * 2},"
               f"zoompan=z='{z}':x='{x}':y='ih/2-(ih/zoom/2)':d={n}:s={W}x{H}:fps={fps},eq=contrast=1.04:saturation=1.06[bg];"
               f"[1:v]format=rgba,fade=t=in:st=0.25:d=0.35:alpha=1[ov];"
               f"[bg][ov]overlay=x=0:y='if(lt(t,0.6),40*(1-t/0.6),0)'[v]")
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-loop", "1", "-i", imgs[t["k"]], "-loop", "1", "-i", ov, "-filter_complex", flt,
                        "-map", "[v]", "-t", str(t["sec"]), "-r", str(fps), "-pix_fmt", "yuv420p", "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", out],
                       check=True)
        clips.append((out, t["sec"]))
    # склейка с переходами
    trans = ["fadeblack", "slideleft", "circleopen", "smoothup", "dissolve"]
    inputs, flt, last, off = [], "", "0:v", 0.0
    for c, _ in clips:
        inputs += ["-i", c]
    for i in range(1, len(clips)):
        off += clips[i - 1][1] - 0.35
        lab = f"x{i}"
        flt += f"[{last}][{i}:v]xfade=transition={trans[(i - 1) % len(trans)]}:duration=0.35:offset={off:.2f}[{lab}];"
        last = lab
    total = sum(s for _, s in clips) - 0.35 * (len(clips) - 1)
    mus = os.path.join(OUT, "_music.wav")
    music.generate(mus, total + 1, seed=7)
    out = os.path.join(OUT, "reel_kursovaya.mp4")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error"] + inputs + ["-i", mus, "-filter_complex", flt.rstrip(";"), "-map", f"[{last}]",
                    "-map", f"{len(clips)}:a", "-t", f"{total:.2f}", "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-pix_fmt", "yuv420p",
                    "-c:a", "aac", "-b:a", "160k", "-shortest", out], check=True)
    return out


# ================================================================== запуск
def contact_sheet(files, path, cols, th):
    from PIL import Image
    ims = [Image.open(f).convert("RGB") for f in files]
    ims = [im.resize((int(im.width * th / im.height), th)) for im in ims]
    rows = [ims[i:i + cols] for i in range(0, len(ims), cols)]
    W = max(sum(i.width for i in r) + 20 * (len(r) + 1) for r in rows)
    sheet = Image.new("RGB", (W, len(rows) * (th + 20) + 20), "#e9e6df")
    y = 20
    for r in rows:
        x = 20
        for im in r:
            sheet.paste(im, (x, y)); x += im.width + 20
        y += th + 20
    sheet.save(path, quality=90)


def main():
    if not (ACC and TOK):
        sys.exit("нет CF_ACCOUNT_ID / CF_AI_TOKEN")
    avail = cf_models()
    print("[cf] модели Text-to-Image:", ", ".join(avail) or "—")
    ORDER.extend([f"@cf/{m}" for m in PREF if any(a.endswith(m) for a in avail)] or [f"@cf/{m}" for m in PREF])
    print("[cf] порядок:", ORDER)
    imgs = {}
    for k, p in POSTS.items():
        imgs[k] = scene(k, p["prompt"], p["w"], p["h"])
    for s in STORY:
        imgs[s["k"]] = scene(s["k"], s["prompt"], 1024, 1792)
    for k, p in CAR_SCENES.items():
        imgs[k] = scene(k, p, 1024, 1280)
    for t in REEL:
        imgs[t["k"]] = scene(t["k"], t["prompt"], 1024, 1792)
    files = {"posts": [], "stories": [], "carousel": []}
    with R() as r:
        for k, p in POSTS.items():
            f = os.path.join(OUT, f"post_{k}.jpg")
            r.shot(post_html(k, imgs[k], 1080, 1350), 1080, 1350, f)
            files["posts"].append(f)
        for s in STORY:
            body = s["body"].replace("{brand}", brand()).replace("{brand_dark}", brand("#1e2a22"))
            f = os.path.join(OUT, f"story_{s['k']}.jpg")
            r.shot(page(s["css"], bg(imgs[s["k"]]) + body, 1080, 1920), 1080, 1920, f)
            files["stories"].append(f)
        for i, h in enumerate(carousel_slides(imgs), 1):
            f = os.path.join(OUT, f"carousel_{i:02d}.jpg")
            r.shot(h, 1080, 1350, f)
            files["carousel"].append(f)
        reel = build_reel(r, imgs)
    contact_sheet(files["posts"], os.path.join(OUT, "_sheet_posts.jpg"), 3, 700)
    contact_sheet(files["stories"], os.path.join(OUT, "_sheet_stories.jpg"), 4, 900)
    contact_sheet(files["carousel"], os.path.join(OUT, "_sheet_carousel.jpg"), 4, 560)
    ideas = "\n".join(f"- **{k}**: {p['idea']}" for k, p in POSTS.items())
    open(os.path.join(OUT, "README.md"), "w", encoding="utf-8").write(
        f"# Тестовая кампания «Курсовая работа»\n\nМодели сцен: {json.dumps(LOG, ensure_ascii=False)}\n\n## Концепции\n{ideas}\n\nReels: {reel}\n")
    print("[ok] готово:", json.dumps(LOG, ensure_ascii=False))


if __name__ == "__main__":
    main()
