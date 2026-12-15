"""Постер-движок Disserio v9 — как у топовых агентских дизайнов:
1) ИИ придумывает визуальную метафору (ленивец за ноутбуком, плавящийся будильник, шахматный король в ленте…);
2) картинку генерирует ИИ как рекламный 3D-рендер/фото на чистом цветном фоне, с пустой зоной под текст;
3) поверх — выразительная типографика: 8 композиций × 8 шрифтовых пар × 8 палитр, плюс рукописные акценты,
   выноски со стрелками, плашки, контакты как у агентств.
Картинку и макет согласуем заранее: макет говорит ИИ, где должен стоять объект и где оставить пустое место."""
import random, re
from ds import E, LOGO, WA, WA_ICO, DM_ICO, doc, has, FONTS

# ---------------------------------------------------------------- шрифты (все с казахскими буквами)
FONTFACE = f"""
@font-face{{font-family:Osw;src:url({FONTS}/Oswald.ttf);font-weight:200 700}}
@font-face{{font-family:FXC;src:url({FONTS}/FiraSansExtraCondensed-Black.ttf);font-weight:900}}
@font-face{{font-family:FXC;src:url({FONTS}/FiraSansExtraCondensed-ExtraBold.ttf);font-weight:800}}
@font-face{{font-family:Rub;src:url({FONTS}/Rubik.ttf);font-weight:300 900}}
@font-face{{font-family:Rub;src:url({FONTS}/Rubik-Italic.ttf);font-weight:300 900;font-style:italic}}
@font-face{{font-family:IT;src:url({FONTS}/InterTight.ttf);font-weight:100 900}}
@font-face{{font-family:IT;src:url({FONTS}/InterTight-Italic.ttf);font-weight:100 900;font-style:italic}}
@font-face{{font-family:Gol;src:url({FONTS}/GolosText.ttf);font-weight:400 900}}
@font-face{{font-family:Ons;src:url({FONTS}/Onest.ttf);font-weight:100 900}}
@font-face{{font-family:PF;src:url({FONTS}/PlayfairDisplay.ttf);font-weight:400 900}}
@font-face{{font-family:PF;src:url({FONTS}/PlayfairDisplay-Italic.ttf);font-weight:400 900;font-style:italic}}
@font-face{{font-family:CG;src:url({FONTS}/CormorantGaramond.ttf);font-weight:300 700}}
@font-face{{font-family:CG;src:url({FONTS}/CormorantGaramond-Italic.ttf);font-weight:300 700;font-style:italic}}
@font-face{{font-family:Pra;src:url({FONTS}/Prata-Regular.ttf)}}
@font-face{{font-family:Yes;src:url({FONTS}/YesevaOne-Regular.ttf)}}
@font-face{{font-family:Cav;src:url({FONTS}/Caveat.ttf);font-weight:400 700}}
@font-face{{font-family:Pac;src:url({FONTS}/Pacifico-Regular.ttf)}}
@font-face{{font-family:Lob;src:url({FONTS}/Lobster-Regular.ttf)}}
@font-face{{font-family:MA;src:url({FONTS}/MontserratAlternates-Black.ttf);font-weight:900}}
@font-face{{font-family:RMO;src:url({FONTS}/RubikMonoOne-Regular.ttf)}}
@font-face{{font-family:Geo;src:url({FONTS}/Geologica.ttf);font-weight:100 900}}
@font-face{{font-family:Mon;src:url({FONTS}/Montserrat.ttf);font-weight:100 900}}
@font-face{{font-family:Emo;src:url({FONTS}/NotoColorEmoji.ttf)}}
"""

# шрифтовые пары: заголовок, вес, регистр, межбуквенный, акцент-скрипт, текст
PAIRS = {
    # как в примерах: геометрический гротеск (Gilroy/Montserrat) — основа
    "mont": {"h": "Mon", "w": 800, "up": False, "ls": "-.035em", "lh": 1.0, "acc": "Pac", "b": "Mon", "k": 0.98, "thin": False},
    "mont-mix": {"h": "Mon", "w": 300, "up": False, "ls": "-.03em", "lh": 1.02, "acc": "Pac", "b": "Mon", "k": 1.0, "thin": True},
    "mont-caps": {"h": "Mon", "w": 900, "up": True, "ls": "-.03em", "lh": .98, "acc": "Cav", "b": "Mon", "k": .86, "thin": False},
    # узкий плакатный («AVERAGE», «HIRING», «DESIGN THAT BUILDS BRANDS»)
    "oswald": {"h": "Osw", "w": 700, "up": True, "ls": "-.005em", "lh": .96, "acc": "Pac", "b": "Mon", "k": 1.3, "thin": False},
    "condensed": {"h": "FXC", "w": 900, "up": True, "ls": "0", "lh": .92, "acc": "Lob", "b": "Mon", "k": 1.32, "thin": False},
    # люкс-сериф для диссертаций/статей
    "playfair": {"h": "PF", "w": 700, "up": False, "ls": "-.02em", "lh": 1.04, "acc": "PF-i", "b": "Mon", "k": 1.0, "thin": False},
}

# палитры: фон, текст, акцент, вторичный текст, цвет фона для ИИ-картинки
PAL = {
    "orange": {"bg": "#FF7417", "ink": "#140A02", "acc": "#FFFFFF", "mut": "rgba(20,10,2,.72)", "line": "rgba(20,10,2,.25)",
               "img": "vivid saturated orange (#FF7417)", "btn": "#140A02", "btnt": "#FFFFFF"},
    "black": {"bg": "#0B0B0D", "ink": "#FFFFFF", "acc": "#FF8A1F", "mut": "rgba(255,255,255,.7)", "line": "rgba(255,255,255,.2)",
              "img": "deep matte black (#0B0B0D) with a soft warm spotlight", "btn": "#FF8A1F", "btnt": "#140A02"},
    "yellow": {"bg": "#FFC414", "ink": "#121212", "acc": "#1B2EA8", "mut": "rgba(18,18,18,.72)", "line": "rgba(18,18,18,.25)",
               "img": "bright sunflower yellow (#FFC414)", "btn": "#121212", "btnt": "#FFC414"},
    "red": {"bg": "#D41F2B", "ink": "#FFFFFF", "acc": "#FFC414", "mut": "rgba(255,255,255,.78)", "line": "rgba(255,255,255,.25)",
            "img": "rich crimson red (#D41F2B)", "btn": "#FFFFFF", "btnt": "#D41F2B"},
    "blue": {"bg": "#1D3BF5", "ink": "#FFFFFF", "acc": "#FFC414", "mut": "rgba(255,255,255,.78)", "line": "rgba(255,255,255,.25)",
             "img": "electric royal blue (#1D3BF5)", "btn": "#FFC414", "btnt": "#0B1550"},
    "white": {"bg": "#F1F0EC", "ink": "#111111", "acc": "#FF6A00", "mut": "rgba(17,17,17,.66)", "line": "rgba(17,17,17,.18)",
              "img": "clean light grey-white studio (#F1F0EC)", "btn": "#111111", "btnt": "#FFFFFF"},
    "graphite": {"bg": "#1C1D22", "ink": "#FFFFFF", "acc": "#FF8A1F", "mut": "rgba(255,255,255,.68)", "line": "rgba(255,255,255,.18)",
                 "img": "dark graphite grey (#1C1D22) with dramatic side light", "btn": "#FF8A1F", "btnt": "#140A02"},
    "navy": {"bg": "#0D1838", "ink": "#FFFFFF", "acc": "#FF8A1F", "mut": "rgba(255,255,255,.7)", "line": "rgba(255,255,255,.2)",
             "img": "deep navy blue (#0D1838) with subtle orange rim light", "btn": "#FF8A1F", "btnt": "#140A02"},
}
PAL_W = {"orange": 3, "black": 3, "yellow": 2.5, "red": 1.5, "blue": 1.5, "white": 2, "graphite": 2, "navy": 2}

RENDER = [
    "hyper-realistic 3D render, octane render, soft studio lighting, realistic materials and soft contact shadow, premium advertising key visual",
    "surreal conceptual advertising photography, high-end campaign, photorealistic, crisp detail, studio lighting",
    "cinematic product photography, dramatic rim light, ultra sharp, luxury commercial look",
    "playful 3D character illustration in Pixar quality, cute but premium, soft global illumination, studio backdrop",
]

# композиции: где объект на картинке и где пусто (под текст)
LAYOUTS = {
    "top": {"pos": "in the lower 60% of the frame, centered", "empty": "upper 40%"},
    "left": {"pos": "on the right half of the frame", "empty": "left half"},
    "bottom": {"pos": "in the upper 55% of the frame, centered", "empty": "lower 45%"},
    "callout": {"pos": "exactly in the center of the frame, medium size, with free space around it on all sides", "empty": "top 22% and both sides"},
    "giant": {"pos": "in the lower 65% of the frame, centered, large", "empty": "upper 35%"},
    "right": {"pos": "on the left half of the frame", "empty": "right half"},
    "editorial": {"pos": "in the lower right part of the frame", "empty": "upper left 55%"},
    "quote": {"pos": "on the right 45% of the frame, cropped by the right edge", "empty": "left 55%"},
}

L = {"ru": {"direct": "Пишите в Direct", "swipe": "Листайте", "from": "от {} ₸", "days": "от {} дн.", "help": "Поможем", "free": "Расчёт — бесплатно",
            "price": "Стоимость", "term": "Срок"},
     "kk": {"direct": "Direct-ке жазыңыз", "swipe": "Парақтаңыз", "from": "{} ₸-ден", "days": "{} күннен", "help": "Көмектесеміз", "free": "Есептеу — тегін",
            "price": "Бағасы", "term": "Мерзімі"}}

ARROW = ('<svg viewBox="0 0 120 70" style="width:{w}px;height:{h}px;transform:{t}" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round">'
         '<path d="M6 10 C 40 60, 80 64, 108 40"/><path d="M92 34 L108 40 L100 56"/></svg>')
SPARK = ('<svg viewBox="0 0 60 60" style="width:{s}px;height:{s}px" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round">'
         '<path d="M30 4v14M30 42v14M4 30h14M42 30h14"/></svg>')
DASH = ('<svg viewBox="0 0 60 40" style="width:{s}px;height:{s}px" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round">'
        '<path d="M8 30l10-22M26 32l4-26M44 30l-2-24"/></svg>')
UNDER = ('<svg viewBox="0 0 400 30" preserveAspectRatio="none" style="width:100%;height:22px;display:block" fill="none" stroke="currentColor" '
         'stroke-width="6" stroke-linecap="round"><path d="M4 20 C 120 6, 260 4, 396 14"/></svg>')
ICONS = {
    "bolt": '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>', "shield": '<path d="M12 2.5 4 5.5v6c0 5 3.4 8.6 8 10 4.6-1.4 8-5 8-10v-6z"/><path d="m8.5 12 2.5 2.5 4.5-5"/>',
    "globe": '<circle cx="12" cy="12" r="9.5"/><path d="M2.5 12h19M12 2.5c3 3.2 3 15.8 0 19M12 2.5c-3 3.2-3 15.8 0 19"/>',
    "clock": '<circle cx="12" cy="12" r="9.5"/><path d="M12 6.5V12l3.5 2.5"/>', "chat": '<path d="M4 5h16v11H9l-5 4z"/>',
    "doc": '<path d="M6 2.5h8l4 4v15H6z"/><path d="M14 2.5v4h4M9 12h6M9 16h6"/>',
}
FEATS = {"ru": [("bolt", "Срочно от 24 ч"), ("shield", "Конфиденциально"), ("globe", "RU · KZ · EN"), ("doc", "По ГОСТу")],
         "kk": [("bolt", "Шұғыл 24 сағ."), ("shield", "Құпия"), ("globe", "RU · KZ · EN"), ("doc", "МЕМСТ бойынша")]}


def icon(name, size=34):
    return (f'<svg viewBox="0 0 24 24" style="width:{size}px;height:{size}px;flex:none" fill="none" stroke="currentColor" '
            f'stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">{ICONS.get(name, ICONS["bolt"])}</svg>')


def esc(t):
    return E((t or "").replace("*", ""))


def mark(t, cls="hl"):
    return re.sub(r"\*(.+?)\*", rf'<span class="{cls}">\1</span>', E(t or ""))


def img_prompt(scene, layout, palette, render_i=0):
    lay, pal = LAYOUTS[layout], PAL[palette]
    light = ("dramatic warm spotlight from above, soft glow behind the subject, subtle reflection on a glossy dark floor"
             if palette in ("black", "graphite", "navy") else "soft even studio light, gentle contact shadow on a seamless floor")
    return (f"{scene}. {RENDER[render_i % len(RENDER)]}, {light}. Seamless solid {pal['img']} background filling the whole frame, "
            f"same color everywhere at the edges. Main subject placed {lay['pos']}; the {lay['empty']} of the frame must be completely empty, "
            "plain background reserved for a headline. Vertical 4:5 composition, single clear focal point, bold and memorable visual metaphor. "
            "Absolutely no text, no letters, no numbers, no logos, no watermark.")


# ---------------------------------------------------------------- базовые стили
CSS = FONTFACE + """
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:var(--w);height:var(--h);overflow:hidden}
body{background:var(--bg);color:var(--ink);font-family:var(--b),Emo,sans-serif;-webkit-font-smoothing:antialiased;position:relative}
.abs{position:absolute}
.img{position:absolute;inset:0;background-size:cover;background-position:center}
.scrim{position:absolute;pointer-events:none}
.H{font-family:var(--hf);font-weight:var(--hw);letter-spacing:var(--ls);line-height:var(--lh);text-transform:var(--up);color:var(--ink)}
.H{width:100%;overflow-wrap:normal}
.H .hl{color:var(--acc)}
.thin .H{font-weight:300}.thin .H .hl{font-weight:900}
.pre{font:600 22px var(--b);letter-spacing:.55em;text-transform:uppercase;color:var(--mut);margin-bottom:18px}
.tag{display:inline-flex;align-items:center;gap:12px;border:2px solid var(--acc);border-radius:12px;padding:10px 20px;font:600 26px var(--b);color:var(--ink)}
.tag b{color:var(--acc);font-weight:900;letter-spacing:-.15em;margin-right:6px}
.vig{position:absolute;inset:0;pointer-events:none;z-index:5;background:radial-gradient(ellipse at 50% 55%,transparent 55%,rgba(0,0,0,var(--vg)) 100%)}
.cut{position:absolute;inset:0;background-size:cover;background-position:center;z-index:16;pointer-events:none}
.doodle{position:absolute;color:var(--acc);z-index:22}
.acc{font-family:var(--acf);color:var(--acc);font-weight:700;line-height:1;white-space:nowrap}
.acc.pfi{font-family:PF;font-style:italic;font-weight:600}.acc.cgi{font-family:CG;font-style:italic;font-weight:600}
.sub{font-family:var(--b);font-weight:500;color:var(--mut);line-height:1.38}
.lab{font:700 20px var(--b);letter-spacing:.22em;text-transform:uppercase;color:var(--mut)}
.brand{display:flex;align-items:center;gap:12px;font:800 24px var(--b);letter-spacing:.2em;color:var(--ink)}
.brand svg{width:44px;height:44px}
.pill{display:inline-flex;align-items:center;gap:12px;border:2px solid var(--ink);border-radius:999px;padding:12px 26px;font:700 24px var(--b);color:var(--ink)}
.chip{display:inline-flex;align-items:center;gap:10px;background:var(--ink);color:var(--bg);border-radius:12px;padding:10px 20px;font:800 22px var(--b);letter-spacing:.14em;text-transform:uppercase}
.bar{position:absolute;left:56px;right:56px;bottom:46px;display:flex;align-items:center;justify-content:space-between;gap:18px;
 font:600 22px var(--b);color:var(--ink);z-index:30}
.bar .it{display:flex;align-items:center;gap:10px;white-space:nowrap}
.bar .i{width:30px;height:30px}
.bar.box{background:rgba(0,0,0,.35);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);border:1px solid var(--line);border-radius:999px;padding:16px 28px;color:#fff}
.btn{display:inline-flex;align-items:center;gap:14px;background:var(--btn);color:var(--btnt);font:800 30px var(--b);padding:22px 36px;border-radius:999px;white-space:nowrap}
.btn .i{width:32px;height:32px}
.btn2{display:inline-flex;align-items:center;gap:14px;border:2px solid var(--ink);color:var(--ink);font:700 30px var(--b);padding:20px 32px;border-radius:999px;white-space:nowrap}
.btn2 .i{width:32px;height:32px}
.feat{display:flex;gap:26px;align-items:center;font:600 22px var(--b);color:var(--ink)}
.feat span{display:flex;align-items:center;gap:10px}
.feat i{width:1.5px;height:30px;background:var(--line)}
.co{position:absolute;font:800 26px var(--b);text-transform:uppercase;letter-spacing:.02em;line-height:1.12;color:var(--ink);z-index:20}
.co::after{content:"";position:absolute;top:50%;height:2px;background:var(--ink);width:var(--l)}
.co.l::after{left:calc(100% + 14px)}.co.r::after{right:calc(100% + 14px)}
.co.l::before,.co.r::before{content:"";position:absolute;top:calc(50% - 5px);width:10px;height:10px;border-radius:50%;background:var(--acc)}
.co.l::before{left:calc(100% + 14px + var(--l))}.co.r::before{right:calc(100% + 14px + var(--l))}
p.body{font:400 37px/1.5 var(--b);color:var(--mut)}
.num{font-family:var(--hf);font-weight:var(--hw);color:var(--acc);line-height:.85}
.li{display:flex;gap:20px;align-items:flex-start;margin-top:20px;font:600 34px/1.3 var(--b);color:var(--ink)}
.li b{flex:none;width:44px;height:44px;border-radius:50%;background:var(--acc);color:var(--bg);display:grid;place-items:center;font:800 22px var(--b)}
.pr{display:flex;gap:46px;margin:30px 0 34px}
.pr div{font:700 20px var(--b);letter-spacing:.18em;text-transform:uppercase;color:var(--mut)}
.pr b{display:block;margin-top:8px;font:800 46px var(--b);letter-spacing:-.02em;text-transform:none;color:var(--ink)}
.noise{position:absolute;inset:0;pointer-events:none;opacity:.08;mix-blend-mode:overlay;z-index:60;
 background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2'/></filter><rect width='100%' height='100%' filter='url(%23n)' opacity='.9'/></svg>")}
"""


class P:
    def __init__(self, kind, d, lang, w, h, photo, page, total, issue, offer, pal, pair, layout, v):
        self.kind, self.d, self.lang, self.w, self.h = kind, d, lang, w, h
        self.photo = photo if has(photo) else None
        self.page, self.total, self.issue, self.offer = page, total, issue, offer or {}
        self.pal, self.pair, self.layout, self.v = PAL[pal], PAIRS[pair], layout, v
        self.pname, self.prname = pal, pair
        self.tall = h > 1500
        self.t = L[lang]
        self.top = 230 if self.tall else 60
        self.bot = 290 if self.tall else 0
        # нижняя граница текста: в сторис и одиночном посте снизу цена и кнопки
        self.rb = (520 if self.tall else 390) if kind in ("single", "story") else self.bot + 130

    def vars(self):
        p, f = self.pal, self.pair
        acc = {"PF-i": "PF", "CG-i": "CG"}.get(f["acc"], f["acc"])
        return (f":root{{--w:{self.w}px;--h:{self.h}px;--bg:{p['bg']};--ink:{p['ink']};--acc:{p['acc']};--mut:{p['mut']};--line:{p['line']};"
                f"--btn:{p['btn']};--btnt:{p['btnt']};--hf:{f["h"]};--hw:{f['w']};--ls:{f['ls']};--lh:{f['lh']};--up:{'uppercase' if f['up'] else 'none'};"
                f"--acf:{acc};--b:{f['b']};--vg:{'.5' if self.pname in ('black', 'graphite', 'navy') else '.18'}}}")

    def hs(self, px):
        """Размер заголовка с поправкой на ширину шрифта."""
        return int(px * self.pair["k"])

    def accent(self, size=70, extra=""):
        a = esc(self.d.get("accent"))
        if not a:
            return ""
        cls = {"PF-i": "acc pfi", "CG-i": "acc cgi"}.get(self.pair["acc"], "acc")
        return f'<div class="{cls}" style="font-size:{size}px;{extra}">{a}</div>'

    def head(self, light=None):
        return (f'<div class="abs" style="left:56px;right:56px;top:{self.top + 4}px;display:flex;justify-content:space-between;align-items:center;z-index:30">'
                f'<span class="brand">{LOGO}<span>DISSERIO</span></span><span class="lab">{esc(self.d.get("kicker"))}</span></div>')

    def bar(self):
        if self.tall:
            return ""
        right = f'<span class="it">{self.t["swipe"]} →</span>' if self.kind == "cover" else f'<span class="it">{DM_ICO}{self.t["direct"]}</span>'
        sep = '<i style="width:1.5px;height:26px;background:var(--line)"></i>'
        return (f'<div class="bar"><span class="it">{WA_ICO}{WA}</span>{sep}<span class="it">{icon("globe", 26)}disserio.com</span>{sep}{right}</div>')

    def img(self):
        if not self.photo:
            return ""
        return f'<div class="img" style="background-image:url(\'file://{self.photo}\')"></div>'

    def scrim(self, side, size):
        """Мягкая заливка цветом фона там, где текст — на случай, если ИИ не оставил пустое место."""
        bg = self.pal["bg"]
        g = {"top": f"linear-gradient(180deg,{bg} 0%,{bg}cc 45%,transparent 100%)",
             "bottom": f"linear-gradient(0deg,{bg} 0%,{bg}cc 45%,transparent 100%)",
             "left": f"linear-gradient(90deg,{bg} 0%,{bg}cc 50%,transparent 100%)",
             "right": f"linear-gradient(270deg,{bg} 0%,{bg}cc 50%,transparent 100%)"}[side]
        pos = {"top": f"left:0;right:0;top:0;height:{size}px", "bottom": f"left:0;right:0;bottom:0;height:{size}px",
               "left": f"left:0;top:0;bottom:0;width:{size}px", "right": f"right:0;top:0;bottom:0;width:{size}px"}[side]
        return f'<div class="scrim" style="{pos};background:{g}"></div>'

    def cta_row(self):
        return (f'<div style="display:flex;gap:16px;flex-wrap:wrap"><span class="btn">{DM_ICO}{self.t["direct"]}</span>'
                f'<span class="btn2">{WA_ICO}{WA}</span></div>')

    def price(self):
        o = self.offer
        if not o.get("price"):
            return ""
        return (f'<div class="pr"><div>{self.t["price"]}<b>{self.t["from"].format(f"{o["price"]:,}".replace(",", " "))}</b></div>'
                f'<div>{self.t["term"]}<b>{self.t["days"].format(o["days"])}</b></div></div>')

    def pre(self, center=False):
        t = esc(self.d.get("pre"))
        return f'<div class="pre" style="{"text-align:center" if center else ""}">{t}</div>' if t else ""

    def tagline(self):
        t = esc(self.d.get("sub"))
        return f'<span class="tag"><b>&gt;&gt;</b>{t}</span>' if t else ""

    def cut(self):
        c = self.d.get("_cutout")
        return f'<div class="cut" style="background-image:url(\'file://{c}\')"></div>' if c and has(c) else ""

    def labels(self):
        return [esc(x) for x in (self.d.get("labels") or self.d.get("items") or [])[:4]]

    def title(self):
        return mark(self.d.get("title"))


# ---------------------------------------------------------------- 8 композиций обложки
def lay_top(p):
    s = p.hs(118)
    return (p.img() + p.scrim("top", 620 if not p.tall else 900) + p.head()
            + f'<div class="abs" style="left:64px;right:64px;top:{p.top + 120}px;text-align:center;z-index:20;max-height:{470 if not p.tall else 640}px;overflow:hidden" data-box>'
            + p.pre(True) + f'<div class="H" data-fit="54" style="font-size:{s}px;max-height:{330 if not p.tall else 460}px">{p.title()}</div>'
            + (f'<div data-opt style="margin-top:26px">{p.tagline()}</div>' if p.d.get("sub") else "")
            + '</div>')


def lay_left(p):
    s = p.hs(124)
    return (p.img() + p.scrim("left", 700) + p.head()
            + f'<div class="abs" style="left:64px;width:{560 if not p.tall else 600}px;top:{p.top + 150}px;bottom:{p.rb}px;display:flex;flex-direction:column;justify-content:safe center;z-index:20;overflow:hidden" data-box>'
            + (f'<div style="margin-bottom:22px"><span class="chip">{esc(p.d.get("kicker"))}</span></div>' if p.d.get("kicker") else "")
            + p.pre() + f'<div class="H" data-fit="54" style="font-size:{s}px;max-height:{560 if not p.tall else 760}px">{p.title()}</div>'
            + p.accent(84, "margin-top:14px;transform:rotate(-5deg);transform-origin:left")
            + f'<div data-opt style="color:var(--acc);margin:4px 0 0 6px">{ARROW.format(w=120, h=70, t="rotate(10deg)")}</div>'
            + (f'<div class="sub" data-opt style="margin-top:26px;font-size:31px;max-width:500px">{esc(p.d.get("sub"))}</div>' if p.d.get("sub") else "")
            + '</div>')


def lay_bottom(p):
    s = p.hs(104)
    return (p.img() + p.scrim("bottom", 720 if not p.tall else 1000) + p.head()
            + f'<div class="abs" style="left:64px;right:64px;bottom:{p.rb}px;z-index:20;max-height:{520 if not p.tall else 700}px;overflow:hidden" data-box>'
            + p.pre() + f'<div class="H" data-fit="52" style="font-size:{s}px;max-height:{330 if not p.tall else 460}px">{p.title()}</div>'
            + p.accent(78, "margin-top:10px;transform:rotate(-4deg);transform-origin:left")
            + f'<div style="width:120px;height:6px;background:var(--acc);margin:26px 0 22px"></div>'
            + (f'<div class="sub" data-opt style="font-size:31px;max-width:820px">{esc(p.d.get("sub"))}</div>' if p.d.get("sub") else "")
            + '</div>')


def lay_callout(p):
    s = p.hs(96)
    labs = p.labels()
    pos = [("l", 70, 470, 150), ("r", 70, 470, 150), ("l", 70, 860, 120), ("r", 70, 860, 120)]
    if p.tall:
        pos = [(a, x, y + 300, l) for a, x, y, l in pos]
    cos = ""
    for i, txt in enumerate(labs[:4]):
        side, x, y, ln = pos[i]
        cos += (f'<div class="co {side}" data-opt style="{"left" if side == "l" else "right"}:{x}px;top:{y}px;max-width:260px;--l:{ln}px;'
                f'text-align:{"left" if side == "l" else "right"}">{txt}</div>')
    return (p.img() + p.scrim("top", 380 if not p.tall else 640) + p.head()
            + f'<div class="abs" style="left:64px;right:64px;top:{p.top + 110}px;text-align:center;z-index:20;max-height:{300 if not p.tall else 420}px;overflow:hidden" data-box>'
            f'<div class="H" data-fit="44" style="font-size:{s}px;max-height:{230 if not p.tall else 360}px">{p.title()}</div>'
            f'<div style="width:220px;margin:6px auto 0;color:var(--acc)">{UNDER}</div></div>' + cos)


def lay_giant(p):
    """Огромное слово ЗА объектом (как BRAND / SONY / Big Steps): объект вырезан и стоит поверх слова."""
    words = re.findall(r"[\wӘәҒғҚқҢңӨөҰұҮүҺһІі%-]{2,}", (p.d.get("giant") or p.d.get("title") or "").replace("*", ""))
    g = (p.d.get("giant") or (max(words, key=len) if words else "DISSERIO")).upper()[:10]
    gs = max(150, min(330, int(1900 / max(4, len(g)))))
    return (p.img() + p.scrim("top", 260 if p.d.get("_cutout") else 560) + p.head()
            + f'<div class="abs" style="left:-10px;right:-10px;top:{p.top + (300 if p.d.get("_cutout") else 130)}px;text-align:center;font:700 {gs}px/.82 Osw;letter-spacing:-.01em;'
            f'color:var(--ink);z-index:12;white-space:nowrap">{E(g)}</div>' + p.cut()
            + p.scrim("bottom", 420).replace('class="scrim"', 'class="scrim" data-z style="z-index:17;') .replace('style="z-index:17; style="', 'style="z-index:17;')
            + f'<div class="abs" style="left:64px;right:64px;bottom:{p.rb + 10}px;text-align:center;z-index:20;max-height:260px;overflow:hidden" data-box>'
            + f'<div class="H" data-fit="34" style="font-size:{p.hs(62)}px;max-height:170px">{p.title()}</div>'
            + p.accent(60, "margin-top:6px") + '</div>')


def lay_right(p):
    s = p.hs(112)
    return (p.img() + p.scrim("right", 680) + p.head()
            + f'<div class="abs" style="right:64px;width:{560 if not p.tall else 600}px;top:{p.top + 160}px;bottom:{p.rb}px;display:flex;flex-direction:column;justify-content:safe center;text-align:right;z-index:20;overflow:hidden" data-box>'
            + f'<div class="lab" style="margin-bottom:22px;color:var(--acc)">— {esc(p.d.get("kicker"))}</div>' + p.pre()
            + f'<div class="H" data-fit="52" style="font-size:{s}px;max-height:{560 if not p.tall else 760}px">{p.title()}</div>'
            + (f'<div class="sub" data-opt style="margin-top:26px;font-size:30px;max-width:520px">{esc(p.d.get("sub"))}</div>' if p.d.get("sub") else "")
            + f'<div data-opt style="margin-top:30px;color:var(--acc);align-self:flex-end">{SPARK.format(s=50)}</div>'
            + '</div>')


def lay_editorial(p):
    s = p.hs(100)
    feats = "<i></i>".join(f'<span>{icon(i, 28)}{E(t)}</span>' for i, t in FEATS[p.lang][:3])
    return (p.img() + p.scrim("top", 600 if not p.tall else 900) + p.scrim("left", 520)
            + f'<div class="abs" style="left:56px;right:56px;top:{p.top + 4}px;display:flex;justify-content:space-between;z-index:30">'
            f'<span class="lab">{p.issue:02d}</span><span class="brand">{LOGO}<span>DISSERIO</span></span><span class="lab">2026</span></div>'
            + f'<div class="abs" style="left:64px;width:640px;top:{p.top + 150}px;z-index:20;max-height:{640 if not p.tall else 860}px;overflow:hidden" data-box>'
            f'<div class="lab" style="color:var(--acc);margin-bottom:18px">{esc(p.d.get("kicker"))}</div>' + p.pre() +
            f'<div class="H" data-fit="50" style="font-size:{s}px;max-height:{420 if not p.tall else 600}px">{p.title()}</div>'
            + (f'<div class="sub" data-opt style="margin-top:24px;font-size:29px;max-width:560px">{esc(p.d.get("sub"))}</div>' if p.d.get("sub") else "")
            + f'<div class="feat" data-opt style="margin-top:34px;flex-wrap:wrap">{feats}</div></div>')


def lay_quote(p):
    s = p.hs(96)
    return (p.img() + p.scrim("left", 720) + p.head()
            + f'<div class="abs" style="left:64px;width:{600 if not p.tall else 640}px;top:{p.top + 140}px;bottom:{p.rb}px;display:flex;flex-direction:column;justify-content:safe center;z-index:20;overflow:hidden" data-box>'
            f'<div style="font:900 200px/0.6 PF;color:var(--acc);height:110px">“</div>'
            f'<div class="H" data-fit="48" style="font-size:{s}px;max-height:{520 if not p.tall else 720}px">{p.title()}</div>'
            + (f'<div class="sub" data-opt style="margin-top:26px;font-size:30px;padding-left:22px;border-left:5px solid var(--acc)">{esc(p.d.get("sub"))}</div>' if p.d.get("sub") else "")
            + '</div>')


COVERS = {"top": lay_top, "left": lay_left, "bottom": lay_bottom, "callout": lay_callout, "giant": lay_giant,
          "right": lay_right, "editorial": lay_editorial, "quote": lay_quote}


# ---------------------------------------------------------------- слайды и оффер (в том же стиле)
def slide(p):
    d = p.d
    its = "".join(f'<div class="li"><b>{i + 1}</b><span>{esc(x)}</span></div>' for i, x in enumerate((d.get("items") or [])[:4]))
    big = p.hs(240)
    side_img = (f'<div class="abs" style="right:-120px;top:-120px;width:520px;height:520px;border-radius:50%;overflow:hidden;opacity:.95">'
                f'<div class="img" style="background-image:url(\'file://{p.photo}\')"></div></div>' if p.photo and p.v % 2 == 0 else "")
    return (side_img + p.head()
            + f'<div class="abs" style="left:64px;top:{p.top + 120}px;font-size:{big}px" class="num"><span class="num">{max(1, p.page - 1):02d}</span></div>'
            + f'<div class="abs" style="left:64px;right:64px;top:{p.top + 140 + int(big * .8)}px;bottom:130px;display:flex;flex-direction:column;justify-content:safe center;overflow:hidden" data-box>'
            f'<div class="H" data-fit="44" style="font-size:{p.hs(76)}px;max-height:300px">{mark(d.get("h"))}</div>'
            + (f'<p class="body" data-fit="28" style="margin-top:24px;max-height:330px">{esc(d.get("t"))}</p>' if d.get("t") else "")
            + its
            + (f'<div data-opt style="margin-top:28px;font:700 31px var(--b);color:var(--acc)">→ {esc(d["tip"])}</div>' if d.get("tip") else "")
            + '</div>' + p.bar().replace(DM_ICO + p.t["direct"], f'{p.page:02d} / {p.total:02d}'))


def final(p):
    o = p.offer
    bl = "".join(f'<div class="li"><b>✓</b><span>{esc(x)}</span></div>' for x in (o.get("bullets") or [])[:3])
    img = (f'<div class="img" style="background-image:url(\'file://{p.photo}\');opacity:.35"></div>' if p.photo else "")
    return (img + p.scrim("left", 1080) + p.head()
            + f'<div class="abs" style="left:64px;right:64px;top:{p.top + 130}px;bottom:{p.bot + 130}px;display:flex;flex-direction:column;justify-content:safe center;overflow:hidden;z-index:20" data-box>'
            f'<span class="chip" style="align-self:flex-start">{p.t["help"]} · {esc(o.get("name"))}</span>'
            f'<div class="H" data-fit="48" style="margin-top:28px;font-size:{p.hs(92)}px;max-height:330px">{mark(o.get("title") or o.get("name"))}</div>'
            + (f'<div class="sub" data-opt style="margin-top:22px;font-size:33px">{esc(o.get("sub"))}</div>' if o.get("sub") else "")
            + (f'<div data-opt style="margin-top:10px">{bl}</div>' if bl else "")
            + p.price() + p.cta_row()
            + f'<div class="lab" style="margin-top:28px">{p.t["free"]}</div></div>')


def cta_overlay(p):
    """Для сторис и одиночного поста: цена и кнопки внизу."""
    return (f'<div class="abs" style="left:64px;right:64px;bottom:{260 if p.tall else 120}px;z-index:40">'
            + p.price().replace('class="pr"', 'class="pr" style="margin:0 0 22px"') + p.cta_row() + '</div>')


def pick(hist_log, fmt=None):
    """Палитра, шрифтовая пара и композиция — без повторов подряд (смотрим последние публикации)."""
    rec = [x for x in hist_log[-12:] if x.get("poster")]
    used = lambda k, n: [x["poster"][k] for x in rec[-n:] if k in x.get("poster", {})]
    pals = [k for k in PAL if k not in used("pal", 2)]
    pal = random.choices(pals, weights=[PAL_W[k] for k in pals])[0]
    pair = random.choice([k for k in PAIRS if k not in used("pair", 4)])
    lays = [k for k in LAYOUTS if k not in used("layout", 4)]
    if fmt in ("mistakes", "checklist", "service", "compare"):
        lays = sorted(lays, key=lambda k: k != "callout")[:4]
    if fmt in ("objection", "myth"):
        lays = sorted(lays, key=lambda k: k != "quote")[:4]
    layout = random.choice(lays)
    return {"pal": pal, "pair": pair, "layout": layout, "render": random.randint(0, len(RENDER) - 1)}


def render(look, kind, d, lang, w=1080, h=1350, photo=None, page=1, total=1, issue=1, offer=None, v=0):
    layout = look["layout"] if kind in ("cover", "single", "story") else look["layout"]
    p = P(kind, d, lang, w, h, photo, page, total, issue, offer, look["pal"], look["pair"], layout, v)
    if kind == "slide":
        body = slide(p)
    elif kind == "final":
        body = final(p)
    else:
        if kind in ("single", "story") and layout in ("callout", "giant"):
            p.layout = layout = "top" if layout == "giant" else "bottom"
        body = COVERS[layout](p)
        if kind in ("single", "story"):
            body += cta_overlay(p)
        body += p.bar()
    html = doc(CSS + p.vars(), '<div class="vig"></div>' + body + '<div class="noise"></div>', w, h)
    html = html.replace('<div class="vig"></div><div class="noise"></div>', "")
    if p.pair.get("thin"):
        html = html.replace('<body class="', '<body class="thin ', 1)
    return html
