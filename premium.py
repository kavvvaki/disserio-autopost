"""Премиальная библиотека стилей Disserio v7 — 16 арт-направлений.
Каждый стиль: обложка, слайд, финальный оффер, сторис, одиночный пост. У каждого 2 варианта компоновки.
Все стили тёмные, фирменный оранжевый — главный акцент. Стиль выбирается по теме/услуге/формату
и не повторяется 8 публикаций подряд (см. pick)."""
import os, random, re
from ds import E, LOGO, WA, WA_ICO, DM_ICO, doc, has, FONTS

OR = "#FF8A1F"

FONTS2 = f"""
@font-face{{font-family:ID;src:url({FONTS}/InterDisplay-Light.otf);font-weight:300}}
@font-face{{font-family:ID;src:url({FONTS}/InterDisplay-LightItalic.otf);font-weight:300;font-style:italic}}
@font-face{{font-family:ID;src:url({FONTS}/InterDisplay-Regular.otf);font-weight:400}}
@font-face{{font-family:ID;src:url({FONTS}/InterDisplay-Medium.otf);font-weight:500}}
@font-face{{font-family:ID;src:url({FONTS}/InterDisplay-SemiBold.otf);font-weight:600}}
@font-face{{font-family:ID;src:url({FONTS}/InterDisplay-Bold.otf);font-weight:700}}
@font-face{{font-family:ID;src:url({FONTS}/InterDisplay-BoldItalic.otf);font-weight:700;font-style:italic}}
@font-face{{font-family:ID;src:url({FONTS}/InterDisplay-ExtraBold.otf);font-weight:800}}
@font-face{{font-family:ID;src:url({FONTS}/InterDisplay-Black.otf);font-weight:900}}
@font-face{{font-family:Lora;src:url({FONTS}/Lora-Regular.ttf);font-weight:400}}
@font-face{{font-family:Lora;src:url({FONTS}/Lora-Italic.ttf);font-weight:400;font-style:italic}}
@font-face{{font-family:Lora;src:url({FONTS}/Lora-Bold.ttf);font-weight:700}}
@font-face{{font-family:Lora;src:url({FONTS}/Lora-BoldItalic.ttf);font-weight:700;font-style:italic}}
@font-face{{font-family:Plex;src:url({FONTS}/IBMPlexSerif-Regular.ttf);font-weight:400}}
@font-face{{font-family:Plex;src:url({FONTS}/IBMPlexSerif-Bold.ttf);font-weight:700}}
@font-face{{font-family:Plex;src:url({FONTS}/IBMPlexSerif-Italic.ttf);font-weight:400;font-style:italic}}
@font-face{{font-family:GM;src:url({FONTS}/GeistMono-Regular.ttf);font-weight:400}}
@font-face{{font-family:GM;src:url({FONTS}/GeistMono-Bold.ttf);font-weight:700}}
@font-face{{font-family:Tek;src:url({FONTS}/Tektur-Regular.ttf);font-weight:400}}
@font-face{{font-family:Tek;src:url({FONTS}/Tektur-Medium.ttf);font-weight:600}}
"""

L = {
    "ru": {"swipe": "Листайте", "direct": "Написать в Direct", "from": "от {} ₸", "days": "от {} дн.", "help": "Поможем",
           "issue": "Выпуск", "price": "Стоимость", "term": "Срок", "save": "Сохраните", "free": "Расчёт цены — бесплатно",
           "ask": "так выглядит заказ", "now": "сейчас", "typing": "печатает…", "pres": "Disserio представляет", "page": "Лист"},
    "kk": {"swipe": "Парақтаңыз", "direct": "Direct-ке жазу", "from": "{} ₸-ден", "days": "{} күннен", "help": "Көмектесеміз",
           "issue": "Шығарылым", "price": "Бағасы", "term": "Мерзімі", "save": "Сақтап қойыңыз", "free": "Бағаны есептеу — тегін",
           "ask": "тапсырыс осылай беріледі", "now": "қазір", "typing": "жазып жатыр…", "pres": "Disserio ұсынады", "page": "Парақ"},
}

BASE2 = FONTS2 + """
body{background:var(--bg);color:var(--fg);font-family:ID,Fira,Emo,sans-serif}
.hl{color:var(--acc)}
.hd{position:absolute;left:var(--px);right:var(--px);top:var(--top);display:flex;justify-content:space-between;align-items:center;z-index:30}
.lg{display:flex;align-items:center;gap:14px;font:700 25px ID;letter-spacing:.26em;color:var(--fg)}
.lg svg{width:44px;height:44px;flex:none}
.lab{font:600 20px ID;letter-spacing:.24em;text-transform:uppercase;color:var(--mut)}
.ft{position:absolute;left:var(--px);right:var(--px);bottom:var(--bot);display:flex;justify-content:space-between;align-items:center;
 font:600 20px ID;letter-spacing:.24em;text-transform:uppercase;color:var(--mut);z-index:30}
.ft .ln{flex:1;height:1px;background:var(--rule);margin:0 24px}
.cta{display:flex;gap:16px;flex-wrap:wrap}
.btn{display:inline-flex;align-items:center;gap:14px;font:600 30px ID;padding:22px 34px;border-radius:999px;white-space:nowrap}
.btn .i{width:32px;height:32px}
.b1{background:var(--acc);color:var(--onacc)}
.b2{border:1.5px solid var(--rule2);color:var(--fg)}
.of h2{margin-top:22px}
.of .ofs{font:400 34px/1.45 ID;color:var(--mut2);margin-top:20px}
.of ul{list-style:none;margin-top:26px}
.of li{display:flex;gap:18px;align-items:center;font:500 32px/1.3 ID;margin-top:14px}
.of li::before{content:"";width:12px;height:12px;border-radius:50%;background:var(--acc);flex:none}
.pr{display:flex;gap:40px;margin:36px 0 38px;padding:26px 0;border-top:1px solid var(--rule);border-bottom:1px solid var(--rule)}
.pr div{font:400 22px ID;letter-spacing:.18em;text-transform:uppercase;color:var(--mut)}
.pr b{display:block;margin-top:10px;font:700 42px ID;letter-spacing:-.01em;text-transform:none;color:var(--fg)}
.kick{font:600 22px ID;letter-spacing:.24em;text-transform:uppercase;color:var(--acc)}
.vig{opacity:.4}.noise{opacity:.16}
"""


def mark(t, cls="hl"):
    return re.sub(r"\*(.+?)\*", rf'<span class="{cls}">\1</span>', E(t or ""))


def plain(t):
    return E((t or "").replace("*", ""))


class C:
    """Контекст отрисовки одного кадра."""
    def __init__(self, kind, d, lang, w, h, v, photo, page, total, issue, offer):
        self.kind, self.d, self.lang, self.w, self.h, self.v = kind, d, lang, w, h, v
        self.photo = photo if has(photo) else None
        self.page, self.total, self.issue, self.offer = page, total, issue, offer or {}
        self.tall = h > 1500
        self.t = L[lang]
        self.top = 250 if self.tall else 80
        self.bot = 300 if self.tall else 70

    def rb(self, x):
        """Нижняя граница текста: в сторис и одиночном посте снизу место под цену и кнопки."""
        if self.kind in ("single", "story"):
            return self.bot + (240 if self.tall else 310)
        return self.bot + x

    @property
    def rub(self):
        return plain(self.d.get("kicker") or "Disserio")

    def head(self, right=None, cls=""):
        r = right if right is not None else f'{self.rub} · № {self.issue:03d}'
        return f'<div class="hd {cls}"><span class="lg">{LOGO}<span>DISSERIO</span></span><span class="lab">{r}</span></div>'

    def foot(self, left=None, right=None, cls=""):
        if self.tall:
            return f'<div class="ft {cls}" style="justify-content:center;bottom:200px"><span>disserio.com · WhatsApp {WA}</span></div>'
        left = "disserio.com" if left is None else left
        if right is None:
            right = (f'{self.t["swipe"]} →' if self.kind == "cover" else
                     f'{self.page:02d} / {self.total:02d}' if self.kind == "slide" else self.rub)
        return f'<div class="ft {cls}"><span>{left}</span><span class="ln"></span><span>{right}</span></div>'

    def cta(self, center=False):
        return (f'<div class="cta" style="{"justify-content:center" if center else ""}">'
                f'<span class="btn b1">{DM_ICO}{self.t["direct"]}</span><span class="btn b2">{WA_ICO}{WA}</span></div>')

    def price_row(self):
        o = self.offer
        if not o.get("price"):
            return ""
        return (f'<div class="pr"><div>{self.t["price"]}<b>{self.t["from"].format(f"{o["price"]:,}".replace(",", " "))}</b></div>'
                f'<div>{self.t["term"]}<b>{self.t["days"].format(o["days"])}</b></div></div>')

    def offer_block(self, h2_style=""):
        o = self.offer
        bl = "".join(f"<li>{plain(b)}</li>" for b in (o.get("bullets") or [])[:3])
        return (f'<div class="of"><div class="kick">{self.t["help"]} · {plain(o.get("name", ""))}</div>'
                f'<h2 data-fit="48" style="max-height:330px;{h2_style}">{mark(o.get("title") or o.get("name", ""))}</h2>'
                f'<div class="ofs" data-opt>{plain(o.get("sub", ""))}</div>'
                + (f'<ul data-opt>{bl}</ul>' if bl else "") + self.price_row() + self.cta() + '</div>')

    def sub(self):
        return plain(self.d.get("sub", ""))

    def items(self, n=4):
        return [plain(x) for x in (self.d.get("items") or [])[:n]]

    def num(self):
        return f"{max(1, self.page - 1):02d}"

    def bg_photo(self, extra=""):
        return f"background-image:url('file://{self.photo}');background-size:cover;background-position:center;{extra}"


def _page(css, vars_, body, c, cls=""):
    root = (f":root{{--px:{84}px;--top:{c.top}px;--bot:{c.bot}px;" + vars_ + "}")
    html = doc(BASE2 + root + css, body, c.w, c.h)
    if cls:
        html = html.replace('<body class="', f'<body class="{cls} ', 1)
    return html


# переменные по умолчанию (тёмная схема)
DARK = ("--bg:#0A0C11;--fg:#F4F1EC;--mut:rgba(244,241,236,.5);--mut2:rgba(244,241,236,.72);--acc:#FF8A1F;--onacc:#160A00;"
        "--rule:rgba(255,255,255,.12);--rule2:rgba(255,255,255,.28);")


# ============================================================ 1. NOIR — люкс-сериф
NOIR = """
body{background:radial-gradient(900px 600px at 50% -10%,rgba(255,150,60,.13),transparent 60%),#070707}
h1{font:400 112px/1.02 Lora;font-style:italic;letter-spacing:-.02em}
h1 .hl,h2 .hl{background:linear-gradient(180deg,#FFC27A,#FF8A1F 60%,#C9550A);-webkit-background-clip:text;color:transparent}
h2{font:400 76px/1.06 Lora;font-style:italic}
.rule{height:1px;background:linear-gradient(90deg,transparent,rgba(255,170,90,.6),transparent)}
.arch{position:absolute;border-radius:400px 400px 18px 18px;overflow:hidden;box-shadow:0 0 0 1px rgba(255,170,90,.35),0 0 0 14px #070707,0 0 0 15px rgba(255,170,90,.18)}
.rn{font:400 96px Lora;font-style:italic;color:#FF8A1F}
.row{display:flex;gap:26px;padding:24px 0;border-top:1px solid rgba(255,255,255,.1);font:400 34px/1.35 ID;color:rgba(244,241,236,.85)}
.row b{font:400 30px Lora;font-style:italic;color:#FF8A1F;flex:none;width:44px}
p.body{font:300 38px/1.55 ID;color:rgba(244,241,236,.75)}
"""


def noir_cover(c):
    ph = ""
    tt = 560 if not c.tall else 900
    if c.photo:
        aw, ah = ((500, 600) if c.kind == "cover" else (380, 440)) if not c.tall else (560, 680)
        top = c.top + 110
        ph = f'<div class="arch" style="left:{(c.w - aw) // 2}px;top:{top}px;width:{aw}px;height:{ah}px;{c.bg_photo("filter:saturate(.85) contrast(1.05)")}"></div>'
        tt = top + ah + 60
    box_b = c.rb(110)
    return (ph + c.head(f'{c.t["issue"]} {c.issue:03d}')
            + f'<div class="abs" style="left:96px;right:96px;top:{tt if c.photo else c.top + 200}px;bottom:{box_b}px;text-align:center;'
            f'display:flex;flex-direction:column;justify-content:{"flex-start" if c.photo else "center"};overflow:hidden" data-box>'
            f'<div class="kick">— {c.rub} —</div>'
            f'<h1 data-fit="54" style="margin-top:26px;max-height:{330 if c.photo else 560}px;{"font-size:88px" if c.photo else ""}">{mark(c.d["title"])}</h1>'
            f'<div class="rule" style="margin:34px auto 0;width:60%"></div>'
            + (f'<div data-opt style="margin-top:28px;font:300 34px/1.45 ID;color:var(--mut2)">{c.sub()}</div>' if c.sub() else "")
            + '</div>')


def noir_slide(c):
    rows = "".join(f'<div class="row"><b>{i + 1}</b><span>{x}</span></div>' for i, x in enumerate(c.items()))
    return (c.head(f'{c.page:02d} / {c.total:02d}')
            + f'<div class="abs" style="left:96px;right:96px;top:200px;bottom:170px;display:flex;flex-direction:column;justify-content:safe center;overflow:hidden" data-box>'
            f'<div class="rn">{c.num()}</div><h2 data-fit="46" style="margin-top:18px;max-height:330px">{mark(c.d["h"])}</h2>'
            f'<div class="rule" style="margin:30px 0;width:40%;background:linear-gradient(90deg,rgba(255,170,90,.7),transparent)"></div>'
            + (f'<p class="body" data-fit="30" style="max-height:380px">{plain(c.d.get("t"))}</p>' if c.d.get("t") else "")
            + (f'<div style="margin-top:22px">{rows}</div>' if rows else "")
            + (f'<div data-opt style="margin-top:26px;font:400 32px Lora;font-style:italic;color:#FFB36B">{plain(c.d["tip"])}</div>' if c.d.get("tip") else "")
            + '</div>')


# ============================================================ 2. AURORA — стекло и северное сияние
AURORA = """
body{background:#05070F}
.bl{position:absolute;border-radius:50%;filter:blur(120px)}
h1{font:800 108px/1.0 ID;letter-spacing:-.045em}
h2{font:800 74px/1.04 ID;letter-spacing:-.035em}
h1 .hl,h2 .hl{background:linear-gradient(90deg,#FFB36B,#FF8A1F);-webkit-background-clip:text;color:transparent}
.gl{background:linear-gradient(160deg,rgba(255,255,255,.13),rgba(255,255,255,.04));border:1px solid rgba(255,255,255,.18);
 border-radius:40px;backdrop-filter:blur(30px);-webkit-backdrop-filter:blur(30px);box-shadow:0 40px 100px rgba(0,0,0,.45),inset 0 1px 0 rgba(255,255,255,.25)}
.pill{display:inline-flex;align-items:center;gap:12px;padding:14px 26px;border-radius:999px;font:600 22px ID;letter-spacing:.2em;text-transform:uppercase}
.pill::before{content:"";width:10px;height:10px;border-radius:50%;background:#FF8A1F;box-shadow:0 0 16px #FF8A1F}
p.body{font:400 38px/1.5 ID;color:rgba(244,241,236,.8)}
.it{display:flex;gap:20px;align-items:center;padding:20px 26px;margin-top:14px;border-radius:22px;background:rgba(255,255,255,.06);font:500 32px/1.3 ID}
.it i{font-style:normal;width:40px;height:40px;border-radius:12px;background:#FF8A1F;color:#160A00;display:grid;place-items:center;font:800 22px ID;flex:none}
"""


def aurora_bg(c):
    pos = [[("-200px", "-150px", "#4964FF", .55), ("620px", "350px", "#FF8A1F", .5), ("100px", "900px", "#147568", .45)],
           [("500px", "-200px", "#FF8A1F", .5), ("-250px", "500px", "#4964FF", .5), ("600px", "1000px", "#5a3cff", .35)]][c.v % 2]
    return "".join(f'<div class="bl" style="left:{x};top:{y};width:720px;height:720px;background:{col};opacity:{o}"></div>' for x, y, col, o in pos)


def aurora_cover(c):
    ph = (f'<div class="abs" style="inset:0;{c.bg_photo("opacity:.38;mix-blend-mode:luminosity")}"></div>' if c.photo else "")
    cb = c.rb(110)
    return (aurora_bg(c) + ph + c.head()
            + f'<div class="abs" style="left:84px;right:84px;top:{c.top + 170}px;bottom:{cb + 230}px;'
            f'display:flex;flex-direction:column;justify-content:safe center;overflow:hidden" data-box>'
            f'<span class="pill gl" style="align-self:flex-start;border-radius:999px">{c.rub}</span>'
            f'<h1 data-fit="56" style="margin-top:36px;max-height:{560 if not c.tall else 760}px">{mark(c.d["title"])}</h1></div>'
            + f'<div class="abs gl" style="left:84px;right:84px;bottom:{cb}px;padding:38px 44px;z-index:20">'
            + (f'<div style="font:400 34px/1.45 ID;color:rgba(244,241,236,.85)">{c.sub()}</div>' if c.sub() else "")
            + (f'<div style="margin-top:18px;font:600 22px ID;letter-spacing:.22em;text-transform:uppercase;color:#FF8A1F">{c.t["swipe"]} →</div>' if c.kind == "cover" else "")
            + '</div>')


def aurora_slide(c):
    its = "".join(f'<div class="it"><i>{i + 1}</i><span>{x}</span></div>' for i, x in enumerate(c.items()))
    return (aurora_bg(c) + c.head(f'{c.page:02d} / {c.total:02d}')
            + f'<div class="abs gl" style="left:72px;right:72px;top:190px;bottom:150px;padding:60px 58px;display:flex;flex-direction:column;justify-content:safe center;overflow:hidden" data-box>'
            f'<span class="pill" style="align-self:flex-start;background:rgba(255,138,31,.12);border:1px solid rgba(255,138,31,.4);color:#FFB36B">{c.num()}</span>'
            f'<h2 data-fit="46" style="margin-top:30px;max-height:300px">{mark(c.d["h"])}</h2>'
            + (f'<p class="body" data-fit="30" style="margin-top:24px;max-height:360px">{plain(c.d.get("t"))}</p>' if c.d.get("t") else "")
            + (f'<div style="margin-top:18px">{its}</div>' if its else "")
            + (f'<div data-opt style="margin-top:26px;font:500 30px ID;color:#FFB36B">→ {plain(c.d["tip"])}</div>' if c.d.get("tip") else "")
            + '</div>')


# ============================================================ 3. SWISS — швейцарская сетка
SWISS = """
body{background:#0E0E0F}
.cols{position:absolute;inset:0;background-image:linear-gradient(90deg,rgba(255,255,255,.045) 1px,transparent 1px);background-size:90px 100%;background-position:84px 0}
h1{font:900 104px/.98 ID;letter-spacing:-.05em}
h2{font:900 78px/1.0 ID;letter-spacing:-.045em}
.big{font:900 360px/.8 ID;letter-spacing:-.07em;color:#FF8A1F}
.mono{font:400 22px GM;letter-spacing:.06em;text-transform:uppercase;color:rgba(244,241,236,.5)}
.blk{background:#FF8A1F;color:#120900}
.meta{display:grid;grid-template-columns:repeat(3,1fr);border-top:2px solid #F4F1EC;padding-top:18px;gap:20px}
.meta b{display:block;margin-top:8px;font:700 28px ID;color:#F4F1EC;text-transform:none;letter-spacing:0}
p.body{font:400 37px/1.5 ID;color:rgba(244,241,236,.78)}
.li{display:flex;gap:22px;padding:22px 0;border-top:1px solid rgba(255,255,255,.14);font:500 33px/1.3 ID}
.li i{font-style:normal;font:400 24px GM;color:#FF8A1F;padding-top:5px;flex:none}
"""


def swiss_cover(c):
    v = c.v % 2
    ph = (f'<div class="abs" style="right:84px;top:{c.top + 130}px;width:{450 if not c.tall else 560}px;height:{520 if not c.tall else 700}px;'
          f'{c.bg_photo("filter:grayscale(1) contrast(1.15)")}"></div><div class="abs" style="right:84px;top:{c.top + 130}px;width:{450 if not c.tall else 560}px;'
          f'height:{520 if not c.tall else 700}px;background:#FF8A1F;mix-blend-mode:multiply;opacity:.55"></div>' if c.photo else
          f'<div class="abs big" style="right:{40 if v else 60}px;top:{c.top + 90}px">{c.issue % 100:02d}</div>')
    mb = c.rb(110)
    return ('<div class="cols"></div>' + c.head(f'№ {c.issue:03d}')
            + f'<div class="abs blk" style="left:84px;top:{c.top + 130}px;padding:18px 26px;font:700 24px ID;letter-spacing:.18em;text-transform:uppercase">{c.rub}</div>'
            + ph
            + f'<div class="abs" style="left:84px;right:84px;bottom:{mb}px;max-height:{620 if not c.tall else 820}px;overflow:hidden" data-box>'
            f'<h1 data-fit="56" style="max-height:{430 if not c.tall else 600}px">{mark(c.d["title"])}</h1>'
            f'<div class="meta mono" data-opt style="margin-top:40px"><div>{c.t["help"]}<b>{plain(c.offer.get("name", "Disserio"))[:26]}</b></div>'
            f'<div>{c.t["term"]}<b>{c.t["days"].format(c.offer.get("days", 1))}</b></div><div>{c.t["issue"]}<b>{c.issue:03d}</b></div></div></div>')


def swiss_slide(c):
    lis = "".join(f'<div class="li"><i>{i + 1:02d}</i><span>{x}</span></div>' for i, x in enumerate(c.items()))
    return ('<div class="cols"></div>' + c.head(f'{c.page:02d} / {c.total:02d}')
            + f'<div class="abs big" style="left:70px;top:170px;font-size:260px">{c.num()}</div>'
            + f'<div class="abs" style="left:84px;right:84px;top:420px;bottom:160px;display:flex;flex-direction:column;justify-content:safe center;overflow:hidden" data-box>'
            f'<h2 data-fit="46" style="max-height:290px">{mark(c.d["h"])}</h2>'
            + (f'<p class="body" data-fit="30" style="margin-top:24px;max-height:330px">{plain(c.d.get("t"))}</p>' if c.d.get("t") else "")
            + (f'<div style="margin-top:22px">{lis}</div>' if lis else "")
            + (f'<div data-opt class="mono" style="margin-top:24px;color:#FF8A1F;font-size:24px">→ {plain(c.d["tip"])}</div>' if c.d.get("tip") else "")
            + '</div>')


# ============================================================ 4. MAGAZINE — обложка журнала
MAG = """
body{background:#0B0B0D}
.mast{font:900 214px/.8 ID;letter-spacing:-.075em;color:#F4F1EC;text-align:center}
h1{font:800 92px/1.0 ID;letter-spacing:-.04em}
h2{font:800 72px/1.04 ID;letter-spacing:-.035em}
.cl{font:700 26px/1.25 ID;letter-spacing:.02em;text-transform:uppercase}
.cl b{display:block;color:#FF8A1F;font:900 42px ID;letter-spacing:-.02em}
.bars{height:70px;width:170px;background:repeating-linear-gradient(90deg,#F4F1EC 0 3px,transparent 3px 6px,#F4F1EC 6px 7px,transparent 7px 11px)}
p.body{font:400 37px/1.55 Lora;color:rgba(244,241,236,.82)}
p.body.dc::first-letter{float:left;font:700 132px/.82 Lora;color:#FF8A1F;margin:10px 18px 0 0}
.li{display:flex;gap:20px;margin-top:20px;font:600 33px/1.3 ID}
.li::before{content:"";width:28px;height:4px;background:#FF8A1F;margin-top:20px;flex:none}
"""


def mag_cover(c):
    bg = (f'<div class="abs" style="inset:0;{c.bg_photo("filter:contrast(1.06) saturate(.92)")}"></div>'
          '<div class="abs" style="inset:0;background:linear-gradient(180deg,rgba(8,8,10,.55),transparent 30%,transparent 45%,rgba(8,8,10,.92) 78%)"></div>'
          if c.photo else
          '<div class="abs" style="inset:0;background:radial-gradient(700px 700px at 75% 40%,rgba(255,138,31,.35),transparent 60%),radial-gradient(600px 600px at 10% 90%,rgba(73,100,255,.25),transparent 60%),#0B0B0D"></div>')
    mb = c.rb(100)
    return (bg + f'<div class="abs mast" style="left:0;right:0;top:{c.top + 10}px">DISSERIO</div>'
            + f'<div class="abs cl" style="left:84px;top:{c.top + 220}px;color:rgba(244,241,236,.85)">{c.t["issue"]} {c.issue:03d}</div>'
            + f'<div class="abs cl" style="right:84px;top:{c.top + 220}px;text-align:right;max-width:330px" data-opt><b>+{max(3, len(c.d.get("slides", [])) or 3)}</b>{c.rub}</div>'
            + f'<div class="abs" style="left:84px;right:84px;bottom:{mb}px;max-height:{600 if not c.tall else 800}px;overflow:hidden" data-box>'
            f'<div class="kick" style="margin-bottom:22px">{c.rub}</div>'
            f'<h1 data-fit="54" style="max-height:{400 if not c.tall else 560}px">{mark(c.d["title"])}</h1>'
            + (f'<div data-opt style="margin-top:22px;font:500 32px/1.4 ID;color:rgba(244,241,236,.85);max-width:760px">{c.sub()}</div>' if c.sub() else "")
            + '</div>'
            + ('' if c.kind in ("single", "story") or c.tall else f'<div class="abs bars" style="right:84px;bottom:120px"></div>'))


def mag_slide(c):
    lis = "".join(f'<div class="li"><span>{x}</span></div>' for x in c.items())
    return (c.head(f'{c.t["page"]} {c.page:02d}')
            + f'<div class="abs" style="left:84px;right:84px;top:180px;height:2px;background:#F4F1EC"></div>'
            + f'<div class="abs" style="left:84px;right:84px;top:220px;bottom:160px;display:flex;flex-direction:column;justify-content:safe center;overflow:hidden" data-box>'
            f'<div class="kick">{c.num()} · {c.rub}</div><h2 data-fit="46" style="margin-top:20px;max-height:300px">{mark(c.d["h"])}</h2>'
            + (f'<p class="body{" dc" if (c.d.get("t") or " ")[0].isalpha() else ""}" data-fit="30" style="margin-top:30px;max-height:420px">{plain(c.d.get("t"))}</p>' if c.d.get("t") else "")
            + (f'<div style="margin-top:14px">{lis}</div>' if lis else "")
            + (f'<div data-opt style="margin-top:30px;padding:22px 26px;border-left:4px solid #FF8A1F;font:italic 400 32px Lora;color:#FFB36B">{plain(c.d["tip"])}</div>' if c.d.get("tip") else "")
            + '</div>')


# ============================================================ 5. MONOLITH — 3D-объект (ИИ-рендер)
MONO = """
body{background:#0A0A0C}
h1{font:800 96px/1.0 ID;letter-spacing:-.045em;text-align:center}
h2{font:800 72px/1.04 ID;letter-spacing:-.035em}
.floor{position:absolute;left:-10%;right:-10%;height:500px;background:radial-gradient(ellipse at 50% 0%,rgba(255,138,31,.28),transparent 62%)}
.obj{position:absolute;border-radius:50%;background:radial-gradient(circle at 34% 28%,#fff4e6 0%,#ffc58a 7%,#FF8A1F 30%,#a54400 62%,#1d0b00 92%);
 box-shadow:0 80px 140px rgba(255,138,31,.25),inset -40px -50px 90px rgba(0,0,0,.55)}
.slab{position:absolute;border-radius:36px;background:linear-gradient(150deg,rgba(255,255,255,.22),rgba(255,255,255,.04));border:1px solid rgba(255,255,255,.3);
 backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);box-shadow:inset 0 1px 0 rgba(255,255,255,.4),0 40px 80px rgba(0,0,0,.4)}
p.body{font:400 37px/1.5 ID;color:rgba(244,241,236,.78)}
.li{display:flex;gap:20px;align-items:center;margin-top:18px;font:500 33px/1.3 ID}
.li::before{content:"";width:16px;height:16px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#ffd6a8,#FF8A1F 50%,#7a3200);flex:none}
"""


def mono_hero(c, height):
    if c.photo:
        return (f'<div class="abs" style="left:0;right:0;top:0;height:{height}px;{c.bg_photo()};'
                f'-webkit-mask-image:linear-gradient(180deg,#000 60%,transparent)"></div>')
    cx = c.w // 2
    s = 1.0 if not c.tall else 1.25
    a = [(cx - 190, 180), (cx - 230, 200)][c.v % 2]
    return (f'<div class="floor" style="top:{int(height * .78)}px"></div>'
            f'<div class="slab" style="left:{a[0] + 40}px;top:{int(a[1] * s + 220 * s)}px;width:{int(360 * s)}px;height:{int(200 * s)}px;transform:rotate(-12deg)"></div>'
            f'<div class="obj" style="left:{a[0]}px;top:{int(a[1] * s)}px;width:{int(380 * s)}px;height:{int(380 * s)}px"></div>'
            f'<div class="slab" style="left:{a[0] + 300}px;top:{int(a[1] * s + 40)}px;width:{int(170 * s)}px;height:{int(170 * s)}px;border-radius:50%"></div>')


def mono_cover(c):
    hh = 820 if not c.tall else 1150
    tb = c.rb(110)
    return (mono_hero(c, hh) + c.head()
            + f'<div class="abs" style="left:84px;right:84px;bottom:{tb}px;max-height:{470 if not c.tall else 600}px;overflow:hidden;text-align:center" data-box>'
            f'<div class="kick">{c.rub}</div>'
            f'<h1 data-fit="54" style="margin-top:22px;max-height:{330 if not c.tall else 420}px">{mark(c.d["title"])}</h1>'
            + (f'<div data-opt style="margin-top:22px;font:400 32px/1.45 ID;color:var(--mut2)">{c.sub()}</div>' if c.sub() else "")
            + '</div>')


def mono_slide(c):
    lis = "".join(f'<div class="li"><span>{x}</span></div>' for x in c.items())
    return (f'<div class="obj" style="right:-160px;top:-140px;width:520px;height:520px;opacity:.9"></div>'
            f'<div class="slab" style="right:120px;top:250px;width:200px;height:200px;border-radius:50%"></div>' + c.head(f'{c.page:02d} / {c.total:02d}')
            + f'<div class="abs" style="left:84px;right:84px;top:300px;bottom:160px;display:flex;flex-direction:column;justify-content:safe center;overflow:hidden" data-box>'
            f'<div style="font:800 130px/1 ID;letter-spacing:-.06em;color:transparent;-webkit-text-stroke:2px rgba(255,255,255,.5)">{c.num()}</div>'
            f'<h2 data-fit="46" style="margin-top:20px;max-height:300px">{mark(c.d["h"])}</h2>'
            + (f'<p class="body" data-fit="30" style="margin-top:24px;max-height:330px">{plain(c.d.get("t"))}</p>' if c.d.get("t") else "")
            + (f'<div style="margin-top:10px">{lis}</div>' if lis else "")
            + (f'<div data-opt style="margin-top:26px;font:500 30px ID;color:#FFB36B">→ {plain(c.d["tip"])}</div>' if c.d.get("tip") else "")
            + '</div>')


# ============================================================ 6. NEON — неоновый контур
NEON = """
body{background:#040509}
.scan{position:absolute;inset:0;background:repeating-linear-gradient(0deg,rgba(255,255,255,.025) 0 2px,transparent 2px 5px);z-index:2;pointer-events:none}
.nf{position:absolute;border:2px solid #FF8A1F;border-radius:34px;box-shadow:0 0 18px rgba(255,138,31,.75),0 0 60px rgba(255,138,31,.35),inset 0 0 30px rgba(255,138,31,.2)}
h1{font:700 96px/1.04 ID;letter-spacing:-.035em;color:#FFF6EC;text-shadow:0 0 30px rgba(255,138,31,.35)}
h2{font:700 70px/1.06 ID;letter-spacing:-.03em;color:#FFF6EC}
h1 .hl,h2 .hl{color:#FFB36B;text-shadow:0 0 12px #FF8A1F,0 0 40px #FF8A1F,0 0 80px rgba(255,138,31,.6)}
.bglow{position:absolute;border-radius:50%;filter:blur(120px);background:#4964FF;opacity:.28}
p.body{font:400 36px/1.5 ID;color:rgba(244,241,236,.78)}
.li{display:flex;gap:20px;align-items:center;margin-top:20px;font:500 33px/1.3 ID}
.li::before{content:"";width:14px;height:14px;border-radius:50%;background:#FF8A1F;box-shadow:0 0 12px #FF8A1F,0 0 30px #FF8A1F;flex:none}
"""


def neon_cover(c):
    fb = c.rb(100)
    return ('<div class="bglow" style="left:-200px;bottom:-200px;width:700px;height:700px"></div>'
            + (f'<div class="abs" style="inset:0;{c.bg_photo("opacity:.22;filter:grayscale(1)")}"></div>' if c.photo else "")
            + c.head() + f'<div class="nf" style="left:84px;right:84px;top:{c.top + 120}px;bottom:{fb}px"></div>'
            + f'<div class="abs" style="left:140px;right:140px;top:{c.top + 180}px;bottom:{fb + 60}px;display:flex;flex-direction:column;justify-content:safe center;overflow:hidden;z-index:5" data-box>'
            f'<div class="kick" style="text-shadow:0 0 14px #FF8A1F">{c.rub}</div>'
            f'<h1 data-fit="52" style="margin-top:28px;max-height:{560 if not c.tall else 780}px">{mark(c.d["title"])}</h1>'
            + (f'<div data-opt style="margin-top:30px;font:400 34px/1.45 ID;color:var(--mut2)">{c.sub()}</div>' if c.sub() else "")
            + '</div><div class="scan"></div>')


def neon_slide(c):
    lis = "".join(f'<div class="li"><span>{x}</span></div>' for x in c.items())
    return ('<div class="bglow" style="right:-260px;top:-200px;width:700px;height:700px"></div>' + c.head(f'{c.page:02d} / {c.total:02d}')
            + f'<div class="abs" style="left:84px;right:84px;top:200px;bottom:160px;display:flex;flex-direction:column;justify-content:safe center;overflow:hidden;z-index:5" data-box>'
            f'<div style="font:600 120px/1 Tek;color:transparent;-webkit-text-stroke:2px #FF8A1F;filter:drop-shadow(0 0 14px rgba(255,138,31,.8))">{c.num()}</div>'
            f'<h2 data-fit="44" style="margin-top:24px;max-height:300px">{mark(c.d["h"])}</h2>'
            + (f'<p class="body" data-fit="30" style="margin-top:24px;max-height:340px">{plain(c.d.get("t"))}</p>' if c.d.get("t") else "")
            + (f'<div style="margin-top:8px">{lis}</div>' if lis else "")
            + (f'<div data-opt style="margin-top:28px;font:400 30px Tek;color:#FFB36B">&gt; {plain(c.d["tip"])}</div>' if c.d.get("tip") else "")
            + '</div><div class="scan"></div>')


# ============================================================ 7. BENTO — плитки
BENTO = """
body{background:#08090D}
.g{position:absolute;display:grid;gap:18px}
.t{border-radius:34px;background:#141720;border:1px solid rgba(255,255,255,.07);padding:38px;position:relative;overflow:hidden}
.t.or{background:linear-gradient(150deg,#FFA445,#FF8A1F 60%,#E06E05);color:#160A00;border:0}
.t.ph{background-size:cover;background-position:center}
.t .s{font:600 20px ID;letter-spacing:.22em;text-transform:uppercase;opacity:.6}
.t .n{font:800 84px/1 ID;letter-spacing:-.04em;margin-top:10px}
h1{font:800 84px/1.02 ID;letter-spacing:-.04em}
h2{font:800 64px/1.05 ID;letter-spacing:-.035em}
.ic{width:64px;height:64px}
p.body{font:400 34px/1.45 ID;color:rgba(244,241,236,.78)}
"""
ARROW = '<svg class="ic" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="2" d="M5 12h14M13 6l6 6-6 6"/></svg>'
SPARK = '<svg class="ic" viewBox="0 0 24 24"><path fill="currentColor" d="M12 2l2.2 6.8L21 11l-6.8 2.2L12 20l-2.2-6.8L3 11l6.8-2.2z"/></svg>'


def bento_cover(c):
    o = c.offer
    top = c.top + 110
    bot = c.rb(100)
    rows = "1.55fr 1fr" if not c.tall else "1.6fr 1fr 1fr"
    t3 = (f'<div class="t ph" style="{c.bg_photo()}"></div>' if c.photo else
          f'<div class="t"><div class="s">{c.t["term"]}</div><div class="n">{c.t["days"].format(o.get("days", 1))}</div></div>')
    extra = (f'<div class="t" style="grid-column:span 2"><div style="font:400 32px/1.45 ID;color:var(--mut2)">{c.sub()}</div></div>' if c.tall else "")
    return (c.head() + f'<div class="g" style="left:72px;right:72px;top:{top}px;bottom:{bot}px;grid-template-columns:1.25fr 1fr;grid-template-rows:{rows}">'
            f'<div class="t" style="grid-column:span 2;display:flex;flex-direction:column;justify-content:flex-end" data-box>'
            f'<div class="kick">{c.rub}</div><h1 data-fit="50" style="margin-top:18px;max-height:{390 if not c.tall else 560}px">{mark(c.d["title"])}</h1></div>'
            f'<div class="t or" style="display:flex;flex-direction:column;justify-content:space-between"><div class="s">{c.t["price"]}</div>'
            f'<div class="n" style="font-size:64px">{c.t["from"].format(f"{o.get("price", 0):,}".replace(",", " ")) if o.get("price") else "Disserio"}</div></div>'
            + t3 + extra + '</div>')


def bento_slide(c):
    its = c.items()
    cells = "".join(f'<div class="t" style="padding:30px"><div class="s" style="color:#FF8A1F;opacity:1">{i + 1:02d}</div>'
                    f'<div style="margin-top:14px;font:600 31px/1.3 ID">{x}</div></div>' for i, x in enumerate(its[:4]))
    return (c.head(f'{c.page:02d} / {c.total:02d}')
            + f'<div class="g" style="left:72px;right:72px;top:180px;bottom:150px;grid-template-columns:1fr 1fr;grid-auto-rows:auto;align-content:center">'
            f'<div class="t" style="grid-column:span 2" data-box><div class="s" style="color:#FF8A1F;opacity:1">{c.num()}</div>'
            f'<h2 data-fit="44" style="margin-top:16px;max-height:260px">{mark(c.d["h"])}</h2>'
            + (f'<p class="body" data-fit="28" style="margin-top:18px;max-height:300px">{plain(c.d.get("t"))}</p>' if c.d.get("t") else "")
            + '</div>' + cells
            + (f'<div class="t or" style="grid-column:span 2;padding:30px 38px;font:600 31px/1.35 ID" data-opt>→ {plain(c.d["tip"])}</div>' if c.d.get("tip") else "")
            + '</div>')


# ============================================================ 8. SPLIT — оранжевый блок + фото
SPLIT = """
body{background:#0B0B0E}
.ob{position:absolute;background:#FF8A1F;color:#140900}
h1{font:900 98px/.98 ID;letter-spacing:-.05em}
h1 .hl{color:#fff}
h2{font:900 72px/1.0 ID;letter-spacing:-.045em}
h2 .hl{color:#FF8A1F}
.ob h2 .hl{color:#fff}
.out{font:900 520px/.8 ID;letter-spacing:-.08em;color:transparent;-webkit-text-stroke:2px rgba(255,138,31,.55)}
p.body{font:400 37px/1.5 ID;color:rgba(244,241,236,.8)}
.li{display:flex;gap:20px;margin-top:20px;font:600 33px/1.3 ID}
.li b{color:#FF8A1F;font:800 33px ID;flex:none}
"""


def split_cover(c):
    if c.tall:
        ob = f'<div class="ob" style="left:0;right:0;top:0;height:1100px"></div>'
        side = (f'<div class="abs" style="left:0;right:0;top:1100px;bottom:0;{c.bg_photo("filter:contrast(1.05) brightness(.55)")}"></div>' if c.photo else "")
        box = f'left:84px;right:84px;top:{c.top + 130}px;height:{1100 - c.top - 180}px'
    else:
        lw = 600 if c.v % 2 == 0 else 640
        ob = f'<div class="ob" style="left:0;top:0;bottom:0;width:{lw}px"></div>'
        side = (f'<div class="abs" style="left:{lw}px;right:0;top:0;bottom:0;{c.bg_photo("filter:contrast(1.05) saturate(.9)")}"></div>' if c.photo else
                f'<div class="abs out" style="left:{lw - 60}px;top:300px">{c.issue % 100:02d}</div>')
        box = f'left:70px;width:{lw - 130}px;top:200px;bottom:{c.rb(50)}px'
    return (ob + side + c.head(cls="").replace('class="lg"', 'class="lg" style="color:#140900"').replace('class="lab"', 'class="lab" style="color:#fff"')
            + f'<div class="abs" style="{box};display:flex;flex-direction:column;justify-content:safe center;overflow:hidden;color:#140900;z-index:10" data-box>'
            f'<div style="font:700 22px ID;letter-spacing:.22em;text-transform:uppercase">{c.rub}</div>'
            f'<h1 data-fit="50" style="margin-top:26px;max-height:{620 if not c.tall else 560}px">{mark(c.d["title"])}</h1>'
            + (f'<div data-opt style="margin-top:28px;font:500 32px/1.4 ID;color:rgba(20,9,0,.75)">{c.sub()}</div>' if c.sub() else "")
            + '</div>')


def split_slide(c):
    lis = "".join(f'<div class="li"><b>—</b><span>{x}</span></div>' for x in c.items())
    return (f'<div class="ob" style="left:0;right:0;top:0;height:400px"></div>'
            + c.head(f'{c.page:02d} / {c.total:02d}').replace('class="lg"', 'class="lg" style="color:#140900"').replace('class="lab"', 'class="lab" style="color:#140900"')
            + f'<div class="abs" style="left:84px;top:170px;font:900 210px/.8 ID;letter-spacing:-.07em;color:#140900">{c.num()}</div>'
            + f'<div class="abs" style="right:84px;top:300px;font:700 22px ID;letter-spacing:.22em;text-transform:uppercase;color:#140900">{c.rub}</div>'
            + f'<div class="abs" style="left:84px;right:84px;top:450px;bottom:160px;display:flex;flex-direction:column;justify-content:safe center;overflow:hidden" data-box>'
            f'<h2 data-fit="44" style="max-height:290px">{mark(c.d["h"])}</h2>'
            + (f'<p class="body" data-fit="30" style="margin-top:24px;max-height:330px">{plain(c.d.get("t"))}</p>' if c.d.get("t") else "")
            + (f'<div style="margin-top:12px">{lis}</div>' if lis else "")
            + (f'<div data-opt style="margin-top:28px;font:600 30px ID;color:#FF8A1F">→ {plain(c.d["tip"])}</div>' if c.d.get("tip") else "")
            + '</div>')


# ============================================================ 9. TERMINAL — окно редактора
TERM = """
body{background:radial-gradient(800px 600px at 80% 0%,rgba(73,100,255,.18),transparent 60%),#07090D}
.win{position:absolute;border-radius:28px;background:#0E1117;border:1px solid rgba(255,255,255,.1);box-shadow:0 50px 120px rgba(0,0,0,.6);overflow:hidden}
.bar{display:flex;align-items:center;gap:12px;padding:22px 28px;background:#151922;border-bottom:1px solid rgba(255,255,255,.07);font:400 22px GM;color:rgba(244,241,236,.5)}
.bar i{width:16px;height:16px;border-radius:50%;display:inline-block}
.code{font:400 28px/1.75 GM;color:rgba(244,241,236,.55)}
.code .k{color:#FF8A1F}.code .s{color:#7FD6C8}.code .c{color:rgba(244,241,236,.35)}
h1{font:800 88px/1.02 ID;letter-spacing:-.04em;color:#F4F1EC}
h2{font:800 66px/1.05 ID;letter-spacing:-.035em}
.prog{height:10px;border-radius:10px;background:rgba(255,255,255,.08);overflow:hidden}
.prog b{display:block;height:100%;width:100%;background:linear-gradient(90deg,#4964FF,#FF8A1F)}
p.body{font:400 34px/1.5 ID;color:rgba(244,241,236,.78)}
.li{display:flex;gap:18px;margin-top:16px;font:400 29px/1.4 GM;color:#F4F1EC}
.li b{color:#7FD6C8;font-weight:400}
"""


def term_cover(c):
    q = c.sub() or plain(c.d["title"])
    wb = c.rb(100)
    return (c.head() + f'<div class="win" style="left:72px;right:72px;top:{c.top + 120}px;bottom:{wb}px">'
            f'<div class="bar"><i style="background:#ff5f57"></i><i style="background:#febc2e"></i><i style="background:#28c840"></i>'
            f'<span style="margin-left:14px">disserio.ai — {c.rub.lower()}</span></div>'
            f'<div style="position:absolute;inset:80px 50px 50px;display:flex;flex-direction:column;justify-content:safe center;overflow:hidden" data-box>'
            f'<div class="code"><span class="c">// {c.t["issue"].lower()} {c.issue:03d}</span><br><span class="k">запрос</span> = <span class="s">"{q[:70]}"</span></div>'
            f'<h1 data-fit="50" style="margin-top:34px;max-height:{420 if not c.tall else 620}px">{mark(c.d["title"])}</h1>'
            f'<div data-opt style="margin-top:40px"><div class="code" style="display:flex;justify-content:space-between"><span><span class="k">✓</span> готово</span><span>100%</span></div>'
            f'<div class="prog" style="margin-top:12px"><b></b></div></div></div></div>')


def term_slide(c):
    lis = "".join(f'<div class="li"><b>✓</b><span>{x}</span></div>' for x in c.items())
    return (c.head(f'{c.page:02d} / {c.total:02d}')
            + f'<div class="win" style="left:72px;right:72px;top:180px;bottom:140px">'
            f'<div class="bar"><i style="background:#ff5f57"></i><i style="background:#febc2e"></i><i style="background:#28c840"></i>'
            f'<span style="margin-left:14px">step_{c.num()}.md</span></div>'
            f'<div style="position:absolute;inset:90px 50px 40px;display:flex;flex-direction:column;justify-content:safe center;overflow:hidden" data-box>'
            f'<div class="code"><span class="k">#</span> <span class="c">шаг {c.num()}</span></div>'
            f'<h2 data-fit="42" style="margin-top:14px;max-height:280px">{mark(c.d["h"])}</h2>'
            + (f'<p class="body" data-fit="28" style="margin-top:22px;max-height:330px">{plain(c.d.get("t"))}</p>' if c.d.get("t") else "")
            + (f'<div style="margin-top:14px">{lis}</div>' if lis else "")
            + (f'<div data-opt class="code" style="margin-top:22px"><span class="c">// {plain(c.d["tip"])}</span></div>' if c.d.get("tip") else "")
            + '</div></div>')


# ============================================================ 10. KINETIC — гигантская типографика
KIN = """
body{background:#0A0A0B}
.gw{position:absolute;font:900 400px/.8 ID;letter-spacing:-.07em;color:transparent;-webkit-text-stroke:2px rgba(255,138,31,.45);white-space:nowrap}
h1{font:900 112px/.95 ID;letter-spacing:-.055em;text-transform:uppercase}
h2{font:900 78px/1.0 ID;letter-spacing:-.045em}
.bar{height:16px;background:#FF8A1F}
p.body{font:400 37px/1.5 ID;color:rgba(244,241,236,.8)}
.li{display:flex;gap:20px;margin-top:18px;font:700 34px/1.25 ID;text-transform:uppercase;letter-spacing:-.01em}
.li b{color:#FF8A1F}
"""


def first_word(t):
    w = re.findall(r"[\wӘәҒғҚқҢңӨөҰұҮүҺһІі]{4,}", (t or "").replace("*", ""))
    return (max(w, key=len) if w else "DISSERIO").upper()


def kin_cover(c):
    word = first_word(c.d.get("title"))
    rot = [-8, 6][c.v % 2]
    tb = c.rb(100)
    return (f'<div class="gw" style="left:-60px;top:{c.top + 160}px;transform:rotate({rot}deg)">{word}</div>'
            f'<div class="gw" style="left:-300px;top:{c.top + 520}px;transform:rotate({rot}deg);opacity:.5">{word}</div>'
            + (f'<div class="abs" style="right:0;top:0;width:460px;height:100%;{c.bg_photo("filter:grayscale(1) contrast(1.2);opacity:.5")}"></div>' if c.photo and not c.tall else "")
            + c.head()
            + f'<div class="abs" style="left:84px;right:84px;bottom:{tb}px;max-height:{700 if not c.tall else 900}px;overflow:hidden" data-box>'
            f'<div class="bar" style="width:160px;margin-bottom:34px"></div>'
            f'<h1 data-fit="56" style="max-height:{520 if not c.tall else 700}px">{mark(c.d["title"])}</h1>'
            + (f'<div data-opt style="margin-top:28px;font:500 32px/1.4 ID;color:var(--mut2)">{c.sub()}</div>' if c.sub() else "")
            + '</div>')


def kin_slide(c):
    lis = "".join(f'<div class="li"><b>/</b><span>{x}</span></div>' for x in c.items())
    return (f'<div class="gw" style="right:-80px;top:120px;font-size:620px">{c.num()}</div>' + c.head(f'{c.page:02d} / {c.total:02d}')
            + f'<div class="abs" style="left:84px;right:84px;top:240px;bottom:160px;display:flex;flex-direction:column;justify-content:safe center;overflow:hidden" data-box>'
            f'<div class="bar" style="width:110px;margin-bottom:30px"></div><h2 data-fit="46" style="max-height:310px">{mark(c.d["h"])}</h2>'
            + (f'<p class="body" data-fit="30" style="margin-top:26px;max-height:340px">{plain(c.d.get("t"))}</p>' if c.d.get("t") else "")
            + (f'<div style="margin-top:10px">{lis}</div>' if lis else "")
            + (f'<div data-opt style="margin-top:26px;font:600 30px ID;color:#FF8A1F">→ {plain(c.d["tip"])}</div>' if c.d.get("tip") else "")
            + '</div>')


# ============================================================ 11. CARD — премиальная карта-пропуск
CARD = """
body{background:radial-gradient(700px 500px at 50% 62%,rgba(255,138,31,.22),transparent 65%),#07080B}
.mc{position:absolute;border-radius:40px;background:linear-gradient(135deg,#1d1f26 0%,#0c0d11 45%,#24180c 100%);border:1px solid rgba(255,190,120,.35);
 box-shadow:0 60px 120px rgba(0,0,0,.7),inset 0 1px 0 rgba(255,255,255,.18);overflow:hidden}
.mc::before{content:"";position:absolute;inset:0;background:repeating-linear-gradient(115deg,rgba(255,255,255,.025) 0 2px,transparent 2px 6px)}
.mc::after{content:"";position:absolute;left:-30%;top:-60%;width:80%;height:220%;background:linear-gradient(90deg,transparent,rgba(255,255,255,.08),transparent);transform:rotate(20deg)}
.chip{width:96px;height:74px;border-radius:14px;background:linear-gradient(135deg,#ffd49a,#c98a2e 50%,#ffe2b5);box-shadow:inset 0 0 0 2px rgba(0,0,0,.2)}
h1{font:800 90px/1.02 ID;letter-spacing:-.04em;text-align:center}
h2{font:800 70px/1.05 ID;letter-spacing:-.035em}
.cm{font:500 24px GM;letter-spacing:.14em;text-transform:uppercase;color:rgba(255,220,180,.65)}
p.body{font:400 37px/1.5 ID;color:rgba(244,241,236,.8)}
.li{display:flex;justify-content:space-between;gap:20px;padding:22px 0;border-bottom:1px dashed rgba(255,190,120,.3);font:500 32px/1.3 ID}
.li b{font:500 24px GM;color:#FFB36B;flex:none}
"""


def card_cover(c):
    o = c.offer
    cw, ch = 820, 500
    ct = c.top + (560 if not c.tall else 560)
    pr = f'{o.get("price", 0):,}'.replace(",", " ")
    return (c.head()
            + f'<div class="abs" style="left:84px;right:84px;top:{c.top + 130}px;height:400px;display:flex;flex-direction:column;justify-content:safe center;overflow:hidden;text-align:center" data-box>'
            f'<div class="kick">{c.rub}</div><h1 data-fit="50" style="margin-top:22px;max-height:330px">{mark(c.d["title"])}</h1></div>'
            + f'<div class="mc" style="left:{(c.w - cw) // 2}px;top:{ct}px;width:{cw}px;height:{ch}px;transform:perspective(1400px) rotateX(14deg) rotateZ(-4deg)">'
            f'<div style="position:absolute;left:54px;top:50px;right:54px;display:flex;justify-content:space-between;align-items:center">'
            f'<span class="lg">{LOGO}<span>DISSERIO</span></span><span class="cm">pass</span></div>'
            f'<div class="chip" style="position:absolute;left:54px;top:170px"></div>'
            f'<div style="position:absolute;left:54px;right:54px;bottom:50px">'
            f'<div class="cm">{plain(o.get("name", ""))[:34]}</div>'
            f'<div style="display:flex;justify-content:space-between;margin-top:14px;font:700 40px ID;color:#FFE2BF">'
            f'<span>{c.t["from"].format(pr) if o.get("price") else "disserio.com"}</span><span>{c.t["days"].format(o.get("days", 1)) if o.get("days") else ""}</span></div></div></div>')


def card_slide(c):
    lis = "".join(f'<div class="li"><span>{x}</span><b>✓</b></div>' for x in c.items())
    return (c.head(f'{c.page:02d} / {c.total:02d}')
            + f'<div class="mc" style="left:72px;right:72px;top:180px;bottom:150px;transform:none"></div>'
            + f'<div class="abs" style="left:130px;right:130px;top:230px;bottom:200px;display:flex;flex-direction:column;justify-content:safe center;overflow:hidden;z-index:5" data-box>'
            f'<div class="cm">№ {c.num()} · {c.rub}</div><h2 data-fit="44" style="margin-top:20px;max-height:290px">{mark(c.d["h"])}</h2>'
            + (f'<p class="body" data-fit="30" style="margin-top:24px;max-height:330px">{plain(c.d.get("t"))}</p>' if c.d.get("t") else "")
            + (f'<div style="margin-top:14px">{lis}</div>' if lis else "")
            + (f'<div data-opt class="cm" style="margin-top:24px;color:#FFB36B">→ {plain(c.d["tip"])}</div>' if c.d.get("tip") else "")
            + '</div>')


# ============================================================ 12. CHAT — переписка в телефоне
CHAT = """
body{background:radial-gradient(800px 700px at 50% 30%,rgba(73,100,255,.16),transparent 60%),#07080C}
.phone{position:absolute;border-radius:70px;background:#000;border:10px solid #23252c;box-shadow:0 60px 140px rgba(0,0,0,.7),0 0 0 2px #3a3d46;overflow:hidden}
.ph-top{height:120px;display:flex;align-items:center;gap:18px;padding:40px 36px 0;border-bottom:1px solid rgba(255,255,255,.08);background:#0c0d12}
.ph-top svg{width:56px;height:56px}
.bub{max-width:78%;padding:22px 28px;border-radius:30px;font:500 31px/1.35 ID;margin-top:18px}
.me{background:#24262e;color:#F4F1EC;border-bottom-left-radius:8px}
.us{background:linear-gradient(135deg,#FFA445,#FF8A1F);color:#160A00;margin-left:auto;border-bottom-right-radius:8px}
.dots{display:inline-flex;gap:8px;padding:24px 28px;border-radius:30px;background:#24262e;margin-top:18px}
.dots i{width:12px;height:12px;border-radius:50%;background:rgba(255,255,255,.5)}
h1{font:800 76px/1.04 ID;letter-spacing:-.035em}
h2{font:800 64px/1.05 ID;letter-spacing:-.03em}
p.body{font:400 34px/1.5 ID;color:rgba(244,241,236,.8)}
"""


def chat_cover(c):
    pw = 660 if not c.tall else 760
    pt = c.top + (330 if not c.tall else 520)
    q = plain(c.d["title"])
    a = c.sub() or plain(c.offer.get("sub", ""))
    return (c.head()
            + f'<div class="abs" style="left:84px;right:84px;top:{c.top + 110}px;height:{200 if not c.tall else 380}px;overflow:hidden;display:flex;flex-direction:column;justify-content:center" data-box>'
            f'<div class="kick">{c.rub}</div><h1 data-fit="44" style="margin-top:14px;max-height:{170 if not c.tall else 320}px;font-size:{64 if not c.tall else 80}px">{mark(c.offer.get("title") or c.d["title"])}</h1></div>'
            + f'<div class="phone" style="left:{(c.w - pw) // 2}px;top:{pt}px;width:{pw}px;bottom:{-120 if c.kind == "cover" else c.rb(0) + 20}px">'
            f'<div class="ph-top">{LOGO}<div><div style="font:700 28px ID">disserio.pro</div><div style="font:400 20px ID;color:#5ad27a">● online</div></div></div>'
            f'<div style="padding:16px 30px">'
            f'<div style="text-align:center;font:500 20px ID;color:rgba(255,255,255,.35);margin-top:10px">{c.t["ask"]}</div>'
            f'<div class="bub me">{q}</div><div class="bub us">{a}</div>'
            f'<div class="bub me" style="max-width:60%">👍</div><div class="dots" style="margin-left:auto;display:flex;width:max-content"><i></i><i></i><i></i></div>'
            f'</div></div>')


def chat_slide(c):
    its = c.items()
    bubbles = "".join(f'<div class="bub {"me" if i % 2 == 0 else "us"}">{x}</div>' for i, x in enumerate(its))
    return (c.head(f'{c.page:02d} / {c.total:02d}')
            + f'<div class="abs" style="left:84px;right:84px;top:190px;bottom:150px;display:flex;flex-direction:column;justify-content:safe center;overflow:hidden" data-box>'
            f'<div class="kick">{c.num()}</div><h2 data-fit="44" style="margin-top:16px;max-height:290px">{mark(c.d["h"])}</h2>'
            + (f'<div class="bub me" style="max-width:100%;margin-top:30px;font-weight:400" data-fit="26">{plain(c.d.get("t"))}</div>' if c.d.get("t") else "")
            + bubbles
            + (f'<div data-opt class="bub us" style="max-width:90%">💡 {plain(c.d["tip"])}</div>' if c.d.get("tip") else "")
            + '</div>')


# ============================================================ 13. STAT — большая цифра
STAT = """
body{background:#08090D}
.ring{position:absolute}
.num{font:900 230px/.85 ID;letter-spacing:-.07em}
.num small{font:800 64px ID;letter-spacing:-.03em;color:#FF8A1F;margin-left:6px}
h1{font:800 82px/1.04 ID;letter-spacing:-.04em}
h2{font:800 66px/1.05 ID;letter-spacing:-.035em}
p.body{font:400 36px/1.5 ID;color:rgba(244,241,236,.78)}
.li{display:flex;gap:20px;align-items:center;margin-top:18px;font:500 32px/1.3 ID}
.li i{font-style:normal;flex:none;font:800 30px ID;color:#FF8A1F;width:54px}
"""


def stat_value(c):
    t = plain(c.d.get("title", "")) + " " + c.sub()
    m = re.search(r"(\d{1,3})\s*(%|ч|час|сағ|дн|день|дней|күн|шаг|қадам|ошиб|қате)?", t)
    if m:
        unit = {"ч": "ч", "час": "ч", "сағ": "сағ", "дн": "дн", "день": "дн", "дней": "дн", "күн": "күн", "шаг": "", "қадам": "", "ошиб": "", "қате": ""}.get(m.group(2) or "", m.group(2) or "")
        return m.group(1), unit
    return str(c.offer.get("days", 24) if c.offer.get("days", 0) > 1 else 24), ("дн" if c.offer.get("days", 0) > 1 else "ч") if c.lang == "ru" else ("күн" if c.offer.get("days", 0) > 1 else "сағ")


def ring(size, pct, stroke=18):
    r = size / 2 - stroke
    L_ = 2 * 3.14159 * r
    return (f'<svg width="{size}" height="{size}" viewBox="0 0 {size} {size}" style="transform:rotate(-90deg)">'
            f'<defs><linearGradient id="rg" x1="0" x2="1"><stop offset="0" stop-color="#FFB36B"/><stop offset="1" stop-color="#FF8A1F"/></linearGradient></defs>'
            f'<circle cx="{size / 2}" cy="{size / 2}" r="{r}" fill="none" stroke="rgba(255,255,255,.08)" stroke-width="{stroke}"/>'
            f'<circle cx="{size / 2}" cy="{size / 2}" r="{r}" fill="none" stroke="url(#rg)" stroke-width="{stroke}" stroke-linecap="round" '
            f'stroke-dasharray="{L_ * pct:.0f} {L_:.0f}" style="filter:drop-shadow(0 0 18px rgba(255,138,31,.6))"/></svg>')


def stat_cover(c):
    val, unit = stat_value(c)
    rs = (560 if c.kind == "cover" else 440) if not c.tall else 620
    rt = c.top + 120
    tb = c.rb(100)
    return (c.head()
            + f'<div class="ring" style="left:{(c.w - rs) // 2}px;top:{rt}px">{ring(rs, [.72, .86][c.v % 2])}</div>'
            + f'<div class="abs num" style="left:0;right:0;top:{rt + rs // 2 - 110}px;text-align:center">{val}<small>{unit}</small></div>'
            + f'<div class="abs" style="left:84px;right:84px;top:{rt + rs + 50}px;bottom:{tb}px;overflow:hidden;text-align:center" data-box>'
            f'<div class="kick">{c.rub}</div><h1 data-fit="48" style="margin-top:18px;max-height:{260 if not c.tall else 420}px">{mark(c.d["title"])}</h1>'
            + (f'<div data-opt style="margin-top:18px;font:400 31px/1.4 ID;color:var(--mut2)">{c.sub()}</div>' if c.sub() else "")
            + '</div>')


def stat_slide(c):
    lis = "".join(f'<div class="li"><i>{i + 1:02d}</i><span>{x}</span></div>' for i, x in enumerate(c.items()))
    pct = (c.page - 1) / max(1, c.total - 2)
    return (c.head(f'{c.page:02d} / {c.total:02d}')
            + f'<div class="ring" style="right:84px;top:170px">{ring(220, min(1, pct), 14)}</div>'
            + f'<div class="abs" style="right:84px;top:250px;width:220px;text-align:center;font:900 64px ID">{c.num()}</div>'
            + f'<div class="abs" style="left:84px;right:84px;top:420px;bottom:160px;display:flex;flex-direction:column;justify-content:safe center;overflow:hidden" data-box>'
            f'<h2 data-fit="44" style="max-height:290px">{mark(c.d["h"])}</h2>'
            + (f'<p class="body" data-fit="30" style="margin-top:24px;max-height:330px">{plain(c.d.get("t"))}</p>' if c.d.get("t") else "")
            + (f'<div style="margin-top:10px">{lis}</div>' if lis else "")
            + (f'<div data-opt style="margin-top:26px;font:600 30px ID;color:#FFB36B">→ {plain(c.d["tip"])}</div>' if c.d.get("tip") else "")
            + '</div>')


# ============================================================ 14. BLUEPRINT — инженерный чертёж
BLUE = """
body{background:#06142A}
.grid{position:absolute;inset:0;background-image:linear-gradient(rgba(120,170,255,.08) 1px,transparent 1px),linear-gradient(90deg,rgba(120,170,255,.08) 1px,transparent 1px),
 linear-gradient(rgba(120,170,255,.16) 1px,transparent 1px),linear-gradient(90deg,rgba(120,170,255,.16) 1px,transparent 1px);background-size:30px 30px,30px 30px,150px 150px,150px 150px}
.frame{position:absolute;inset:40px;border:2px solid rgba(180,210,255,.45)}
.stamp{position:absolute;display:grid;grid-template-columns:1.6fr 1fr 1fr;border:2px solid rgba(180,210,255,.55);font:400 18px GM;color:rgba(200,220,255,.8);text-transform:uppercase}
.stamp div{border:1px solid rgba(180,210,255,.35);padding:10px 14px}
h1{font:700 88px/1.04 ID;letter-spacing:-.035em;color:#EAF2FF}
h2{font:700 66px/1.06 ID;letter-spacing:-.03em;color:#EAF2FF}
.an{font:400 22px GM;color:#FF8A1F;letter-spacing:.06em;text-transform:uppercase}
p.body{font:400 35px/1.5 ID;color:rgba(220,232,255,.82)}
.li{display:flex;gap:18px;margin-top:18px;font:500 32px/1.3 ID;color:#EAF2FF}
.li b{font:400 24px GM;color:#FF8A1F;padding-top:5px;flex:none}
"""


def bp_drawing(x, y, s=1.0):
    return (f'<svg class="abs" style="left:{x}px;top:{y}px" width="{int(520 * s)}" height="{int(360 * s)}" viewBox="0 0 520 360" fill="none" stroke="rgba(190,215,255,.75)" stroke-width="2">'
            '<rect x="60" y="70" width="300" height="200"/><circle cx="210" cy="170" r="62"/><circle cx="210" cy="170" r="24"/>'
            '<path d="M60 170h300M210 70v200" stroke-dasharray="10 6" stroke="rgba(190,215,255,.4)"/>'
            '<path d="M60 310h300M60 300v20M360 300v20" stroke="#FF8A1F"/><text x="185" y="300" fill="#FF8A1F" stroke="none" font-family="GM" font-size="20">300</text>'
            '<path d="M400 70v200M390 70h20M390 270h20" stroke="#FF8A1F"/><text x="412" y="178" fill="#FF8A1F" stroke="none" font-family="GM" font-size="20">200</text>'
            '<path d="M260 120l80-60h90" stroke="rgba(190,215,255,.6)"/><text x="350" y="52" fill="rgba(200,220,255,.85)" stroke="none" font-family="GM" font-size="18">Ø124</text></svg>')


def bp_stamp(c, right, bottom):
    return (f'<div class="stamp" style="right:{right}px;bottom:{bottom}px;width:520px">'
            f'<div style="grid-column:span 3;font:700 22px GM;color:#EAF2FF">DISSERIO · {c.rub}</div>'
            f'<div>{c.t["page"]} {max(1, c.page):02d}</div><div>№ {c.issue:03d}</div><div>1:1</div></div>')


def bp_cover(c):
    tb = c.rb(300)
    return ('<div class="grid"></div><div class="frame"></div>' + c.head()
            + bp_drawing(c.w - 600, c.top + 110, 1.0 if not c.tall else 1.1)
            + f'<div class="abs an" style="left:84px;top:{c.top + 140}px">← {c.rub}</div>'
            + f'<div class="abs" style="left:84px;right:84px;bottom:{tb}px;max-height:{560 if not c.tall else 760}px;overflow:hidden" data-box>'
            f'<h1 data-fit="52" style="max-height:{400 if not c.tall else 560}px">{mark(c.d["title"])}</h1>'
            + (f'<div data-opt style="margin-top:22px;font:400 32px/1.45 ID;color:rgba(220,232,255,.8)">{c.sub()}</div>' if c.sub() else "")
            + '</div>' + ("" if c.tall or c.kind == "single" else bp_stamp(c, 84, 120)))


def bp_slide(c):
    lis = "".join(f'<div class="li"><b>{i + 1}.</b><span>{x}</span></div>' for i, x in enumerate(c.items()))
    return ('<div class="grid"></div><div class="frame"></div>' + c.head(f'{c.page:02d} / {c.total:02d}')
            + f'<div class="abs" style="left:84px;right:84px;top:190px;bottom:280px;display:flex;flex-direction:column;justify-content:safe center;overflow:hidden" data-box>'
            f'<div class="an">{c.t["page"]} {c.num()} ———</div><h2 data-fit="44" style="margin-top:18px;max-height:290px">{mark(c.d["h"])}</h2>'
            + (f'<p class="body" data-fit="30" style="margin-top:24px;max-height:330px">{plain(c.d.get("t"))}</p>' if c.d.get("t") else "")
            + (f'<div style="margin-top:8px">{lis}</div>' if lis else "")
            + (f'<div data-opt class="an" style="margin-top:24px;font-size:24px">⚠ {plain(c.d["tip"])}</div>' if c.d.get("tip") else "")
            + '</div>' + bp_stamp(c, 84, 120))


# ============================================================ 15. GOLD — чёрное золото
GOLD = """
body{background:radial-gradient(900px 700px at 50% 40%,#17110a,#050403 70%)}
.gf{position:absolute;border:1.5px solid rgba(214,170,100,.55)}
.gf2{position:absolute;border:1px solid rgba(214,170,100,.25)}
.orn{position:absolute;width:60px;height:60px;border-color:#D6AA64;border-style:solid}
h1,h2{background:linear-gradient(180deg,#FFF0D2 0%,#E8C27E 35%,#B7832F 60%,#F6DDA5 85%);-webkit-background-clip:text;color:transparent}
h1{font:600 100px/1.06 Lora;letter-spacing:-.01em;text-align:center}
h2{font:600 72px/1.08 Lora}
h1 .hl,h2 .hl{font-style:italic}
.sc{font:600 22px ID;letter-spacing:.42em;text-transform:uppercase;color:#D6AA64}
p.body{font:400 36px/1.55 ID;color:rgba(240,226,200,.78)}
.li{display:flex;gap:22px;margin-top:20px;font:400 33px/1.35 Lora;color:#F0E2C8}
.li::before{content:"◆";color:#D6AA64;font-size:22px;padding-top:8px}
"""


def gold_frame(c):
    o = "".join(f'<div class="orn" style="{p}"></div>' for p in (
        "left:58px;top:58px;border-width:3px 0 0 3px", "right:58px;top:58px;border-width:3px 3px 0 0",
        "left:58px;bottom:58px;border-width:0 0 3px 3px", "right:58px;bottom:58px;border-width:0 3px 3px 0"))
    return '<div class="gf" style="inset:44px"></div><div class="gf2" style="inset:58px"></div>' + o


def gold_cover(c):
    ph = (f'<div class="abs" style="left:50%;top:{c.top + 160}px;width:300px;height:300px;margin-left:-150px;border-radius:50%;{c.bg_photo("filter:sepia(.5) saturate(.9) contrast(1.1)")};'
          f'box-shadow:0 0 0 2px #D6AA64,0 0 0 14px #0a0806,0 0 0 15px rgba(214,170,100,.4)"></div>' if c.photo else "")
    tt = c.top + (520 if c.photo else 220)
    tb = c.rb(130)
    return (gold_frame(c) + c.head(f'№ {c.issue:03d}').replace('class="lab"', 'class="lab sc"') + ph
            + f'<div class="abs" style="left:110px;right:110px;top:{tt}px;bottom:{tb}px;display:flex;flex-direction:column;justify-content:safe center;overflow:hidden;text-align:center" data-box>'
            f'<div class="sc">{c.rub}</div><div style="margin:26px auto;width:120px;height:1px;background:#D6AA64"></div>'
            f'<h1 data-fit="54" style="max-height:{520 if not c.tall else 760}px">{mark(c.d["title"])}</h1>'
            + (f'<div data-opt style="margin-top:30px;font:italic 400 34px/1.45 Lora;color:rgba(240,226,200,.75)">{c.sub()}</div>' if c.sub() else "")
            + '</div>')


def gold_slide(c):
    lis = "".join(f'<div class="li"><span>{x}</span></div>' for x in c.items())
    return (gold_frame(c) + c.head(f'{c.page:02d} / {c.total:02d}').replace('class="lab"', 'class="lab sc"')
            + f'<div class="abs" style="left:110px;right:110px;top:200px;bottom:170px;display:flex;flex-direction:column;justify-content:safe center;overflow:hidden" data-box>'
            f'<div class="sc">{c.num()}</div><h2 data-fit="46" style="margin-top:22px;max-height:300px">{mark(c.d["h"])}</h2>'
            f'<div style="margin:28px 0;width:120px;height:1px;background:#D6AA64"></div>'
            + (f'<p class="body" data-fit="30" style="max-height:340px">{plain(c.d.get("t"))}</p>' if c.d.get("t") else "")
            + (f'<div style="margin-top:10px">{lis}</div>' if lis else "")
            + (f'<div data-opt style="margin-top:26px;font:italic 400 32px Lora;color:#E8C27E">{plain(c.d["tip"])}</div>' if c.d.get("tip") else "")
            + '</div>')


# ============================================================ 16. CINEMA — кадр из фильма
CINE = """
body{background:#050506}
.lb{position:absolute;left:0;right:0;background:#000;z-index:25}
.cone{position:absolute;left:50%;top:-200px;width:1200px;height:1700px;margin-left:-600px;
 background:conic-gradient(from 160deg at 50% 0%,transparent 0deg,rgba(255,200,150,.10) 12deg,rgba(255,200,150,.2) 20deg,rgba(255,200,150,.10) 28deg,transparent 40deg);filter:blur(14px)}
h1{font:900 104px/.98 ID;letter-spacing:-.05em;text-align:center;text-shadow:0 10px 60px rgba(0,0,0,.6)}
h2{font:800 72px/1.04 ID;letter-spacing:-.035em}
.cr{font:500 22px ID;letter-spacing:.5em;text-transform:uppercase;color:rgba(244,241,236,.7);text-align:center}
p.body{font:400 37px/1.5 ID;color:rgba(244,241,236,.8)}
.li{display:flex;gap:20px;margin-top:18px;font:500 33px/1.3 ID}
.li::before{content:"";width:40px;height:2px;background:#FF8A1F;margin-top:22px;flex:none}
"""


def cine_cover(c):
    bars = 120 if not c.tall else 190
    bg = (f'<div class="abs" style="inset:0;{c.bg_photo("filter:contrast(1.15) saturate(.85) brightness(.75)")}"></div>'
          '<div class="abs" style="inset:0;background:linear-gradient(180deg,rgba(0,0,0,.2),rgba(0,0,0,.25) 40%,rgba(0,0,0,.85))"></div>'
          '<div class="abs" style="inset:0;background:linear-gradient(160deg,rgba(20,80,90,.35),transparent 50%,rgba(255,138,31,.25));mix-blend-mode:soft-light"></div>'
          if c.photo else '<div class="cone"></div>')
    tb = bars + (260 if c.kind in ("single", "story") else 90) + (110 if c.tall else 0)
    return (bg + f'<div class="lb" style="top:0;height:{bars}px"></div><div class="lb" style="bottom:0;height:{bars}px"></div>'
            + c.head().replace('class="hd ', 'class="hd " style="top:' + str(bars + 40) + 'px" data-x="')
            + f'<div class="abs" style="left:84px;right:84px;bottom:{tb}px;max-height:{620 if not c.tall else 820}px;overflow:hidden" data-box>'
            f'<div class="cr">{c.t["pres"]}</div>'
            f'<h1 data-fit="54" style="margin-top:28px;max-height:{440 if not c.tall else 620}px">{mark(c.d["title"])}</h1>'
            + (f'<div data-opt style="margin-top:26px;text-align:center;font:400 32px/1.45 ID;color:rgba(244,241,236,.82)">{c.sub()}</div>' if c.sub() else "")
            + '</div>')


def cine_slide(c):
    lis = "".join(f'<div class="li"><span>{x}</span></div>' for x in c.items())
    return ('<div class="cone" style="opacity:.6"></div><div class="lb" style="top:0;height:110px"></div><div class="lb" style="bottom:0;height:110px"></div>'
            + c.head(f'{c.page:02d} / {c.total:02d}').replace('class="hd ', 'class="hd " style="top:150px" data-x="')
            + f'<div class="abs" style="left:84px;right:84px;top:240px;bottom:200px;display:flex;flex-direction:column;justify-content:safe center;overflow:hidden" data-box>'
            f'<div class="cr" style="text-align:left">{c.t["page"]} {c.num()}</div><h2 data-fit="46" style="margin-top:22px;max-height:300px">{mark(c.d["h"])}</h2>'
            + (f'<p class="body" data-fit="30" style="margin-top:24px;max-height:330px">{plain(c.d.get("t"))}</p>' if c.d.get("t") else "")
            + (f'<div style="margin-top:10px">{lis}</div>' if lis else "")
            + (f'<div data-opt style="margin-top:26px;font:600 30px ID;color:#FFB36B">→ {plain(c.d["tip"])}</div>' if c.d.get("tip") else "")
            + '</div>')


# ============================================================ реестр
# name: (css, vars, cover, slide, нужна картинка: None|"photo"|"ai3d", подсказка для ИИ-картинки)
AI3D = (", premium 3D render, one sculptural abstract object, glossy orange and frosted glass materials, dark charcoal studio background, "
        "soft rim light, centered composition, minimal, octane render, high detail, no text, no letters")
PHOTO = (", cinematic editorial photography, dramatic soft light, deep shadows, dark moody background, warm orange highlights, "
         "shallow depth of field, high-end magazine look, no text, no letters, no watermark")
REG = {
    "noir": (NOIR, DARK + "--bg:#070707;--acc:#FF9A3C;", noir_cover, noir_slide, "photo", PHOTO),
    "aurora": (AURORA, DARK, aurora_cover, aurora_slide, None, PHOTO),
    "swiss": (SWISS, DARK + "--bg:#0E0E0F;", swiss_cover, swiss_slide, None, PHOTO),
    "magazine": (MAG, DARK, mag_cover, mag_slide, "photo", PHOTO),
    "monolith": (MONO, DARK, mono_cover, mono_slide, "ai3d", AI3D),
    "neon": (NEON, DARK + "--bg:#040509;", neon_cover, neon_slide, None, PHOTO),
    "bento": (BENTO, DARK, bento_cover, bento_slide, None, PHOTO),
    "split": (SPLIT, DARK, split_cover, split_slide, "photo", PHOTO),
    "terminal": (TERM, DARK, term_cover, term_slide, None, PHOTO),
    "kinetic": (KIN, DARK, kin_cover, kin_slide, None, PHOTO),
    "card": (CARD, DARK, card_cover, card_slide, None, PHOTO),
    "chat": (CHAT, DARK, chat_cover, chat_slide, None, PHOTO),
    "stat": (STAT, DARK, stat_cover, stat_slide, None, PHOTO),
    "blueprint": (BLUE, DARK + "--bg:#06142A;--mut:rgba(200,220,255,.55);--rule:rgba(180,210,255,.25);", bp_cover, bp_slide, None, PHOTO),
    "gold": (GOLD, DARK + "--acc:#D6AA64;--onacc:#120c02;--mut:rgba(214,170,100,.7);", gold_cover, gold_slide, "photo", PHOTO),
    "cinema": (CINE, DARK + "--bg:#050506;", cine_cover, cine_slide, "photo", PHOTO),
}
STYLES = list(REG)

# какие стили лучше подходят услугам и форматам (усиливают выбор, но не запрещают остальные)
FIT_SERVICE = {
    "chertezhi": ["blueprint", "swiss"], "programmirovanie": ["terminal", "neon"], "statistika": ["terminal", "stat", "bento"],
    "dissertatsiya": ["gold", "noir", "magazine"], "monografiya": ["gold", "noir"], "nauchnaya-statya": ["magazine", "noir", "swiss"],
    "podbor-zhurnala": ["magazine", "bento"], "antiplagiat": ["stat", "terminal", "kinetic"], "podgotovka-k-zashchite": ["cinema", "monolith"],
    "kursovaya": ["aurora", "split", "kinetic"], "vkr-diplom": ["cinema", "magazine", "split"], "zadaniya": ["bento", "neon", "kinetic"],
}
FIT_FORMAT = {
    "process": ["chat", "bento"], "objection": ["chat", "noir"], "price": ["card", "stat", "bento"], "service": ["card", "split", "bento", "monolith"],
    "deadline": ["kinetic", "stat", "neon", "cinema"], "case": ["magazine", "chat"], "myth": ["kinetic", "swiss"], "compare": ["split", "bento"],
    "mistakes": ["swiss", "kinetic", "aurora"], "checklist": ["aurora", "swiss", "bento"], "relatable": ["chat", "cinema"],
}


def pick(history_styles, fmt=None, service=None, kind="post"):
    """Стиль, которого не было в последних 8 публикациях; подходящие теме — в приоритете."""
    recent = list(history_styles)[-8:]
    pool = [s for s in STYLES if s not in recent] or STYLES
    if kind == "story":
        pool = [s for s in pool if s not in ("bento",)] or pool
    w = []
    for s in pool:
        k = 1.0
        if s in FIT_SERVICE.get(service, []):
            k += 2.5
        if s in FIT_FORMAT.get(fmt, []):
            k += 2.0
        w.append(k)
    return random.choices(pool, weights=w)[0]


def needs(style):
    return REG[style][4], REG[style][5]


def render(style, kind, d, lang, w=1080, h=1350, v=0, photo=None, page=1, total=1, issue=1, offer=None):
    css, vars_, cover, slide, _, _ = REG[style]
    c = C(kind, d, lang, w, h, v, photo, page, total, issue, offer)
    if kind == "slide":
        body = slide(c) + c.foot()
    elif kind == "final":
        body = final(c, style)
    else:
        body = cover(c)
        if kind in ("single", "story"):
            body += (f'<div class="abs" style="left:84px;right:84px;bottom:{260 if c.tall else c.bot + 60}px;z-index:40">'
                     + c.price_row().replace('class="pr"', 'class="pr" style="margin:0 0 26px;border-color:rgba(255,255,255,.18)"')
                     + c.cta(center=c.tall) + '</div>')
        body += c.foot()
    return _page(css, vars_, body, c)


def final(c, style):
    """Последний слайд карусели — оффер: что сделаем, цена «от», срок, кнопки."""
    css, vars_, cover, slide, _, _ = REG[style]
    deco = {
        "aurora": aurora_bg(c), "swiss": '<div class="cols"></div>', "neon": '<div class="bglow" style="left:-200px;top:-200px;width:700px;height:700px"></div>',
        "blueprint": '<div class="grid"></div><div class="frame"></div>', "gold": gold_frame(c), "cinema": '<div class="cone" style="opacity:.7"></div>',
        "monolith": '<div class="obj" style="right:-180px;top:-160px;width:560px;height:560px"></div>',
        "kinetic": f'<div class="gw" style="left:-80px;top:180px;transform:rotate(-8deg);opacity:.35">{first_word(c.offer.get("title") or "DISSERIO")}</div>',
        "magazine": '<div class="abs" style="inset:0;background:radial-gradient(700px 700px at 80% 20%,rgba(255,138,31,.3),transparent 60%)"></div>',
        "split": '<div class="ob" style="left:0;top:0;bottom:0;width:22px"></div>',
        "card": '<div class="mc" style="left:72px;right:72px;top:180px;bottom:150px;transform:none"></div>',
        "stat": f'<div class="ring" style="right:-120px;top:-120px;opacity:.6">{ring(520, .8)}</div>',
    }.get(style, "")
    pad = 130 if style in ("card", "gold") else 84
    return (deco + c.head(f'{c.page:02d} / {c.total:02d}')
            + f'<div class="abs" style="left:{pad}px;right:{pad}px;top:190px;bottom:150px;display:flex;flex-direction:column;justify-content:safe center;overflow:hidden;z-index:10" data-box>'
            + c.offer_block() + '</div>' + c.foot(right=L[c.lang]["free"]))
