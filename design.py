"""Стильные шаблоны постов на HTML/CSS (рендер через Chromium/Playwright).
Стили: editorial, glass, notebook, chat. Размеры: 1080×1350 (пост) и 1080×1920 (Reels/Stories).
В заголовке слово в *звёздочках* выделяется маркером."""
import html, os, re

HERE = os.path.dirname(os.path.abspath(__file__))
FONTS = "file://" + os.path.join(HERE, "assets", "fonts")

E = html.escape


def mark(text):
    t = E(text)
    return re.sub(r"\*(.+?)\*", r"<mark>\1</mark>", t)


def plain(text):
    return E(text.replace("*", ""))


BASE_CSS = f"""
@font-face{{font-family:Fira;src:url({FONTS}/FiraSans-Regular.ttf);font-weight:400}}
@font-face{{font-family:Fira;src:url({FONTS}/FiraSans-Medium.ttf);font-weight:500}}
@font-face{{font-family:Fira;src:url({FONTS}/FiraSans-SemiBold.ttf);font-weight:600}}
@font-face{{font-family:Fira;src:url({FONTS}/FiraSans-Bold.ttf);font-weight:700}}
@font-face{{font-family:Fira;src:url({FONTS}/FiraSans-ExtraBold.ttf);font-weight:800}}
@font-face{{font-family:Fira;src:url({FONTS}/FiraSans-Black.ttf);font-weight:900}}
@font-face{{font-family:Bitter;src:url({FONTS}/Bitter.ttf);font-weight:100 900}}
@font-face{{font-family:Bitter;src:url({FONTS}/Bitter-Italic.ttf);font-weight:100 900;font-style:italic}}
@font-face{{font-family:Mont;src:url({FONTS}/Montserrat.ttf);font-weight:100 900}}
@font-face{{font-family:Emo;src:url({FONTS}/NotoColorEmoji.ttf)}}
*{{margin:0;padding:0;box-sizing:border-box}}
html,body{{width:var(--w);height:var(--h);overflow:hidden}}
body{{font-family:Fira,Emo,sans-serif;-webkit-font-smoothing:antialiased;position:relative}}
.emo{{font-family:Emo}}
.logo{{display:flex;align-items:center;gap:18px;font:800 38px Fira;letter-spacing:.04em}}
.logo i{{font-style:normal;color:#ff8a1f}}
.logo svg{{width:64px;height:64px}}
.grain::after{{content:"";position:absolute;inset:0;pointer-events:none;opacity:.18;mix-blend-mode:multiply;
 background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 .55 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>")}}
"""

LOGO_SVG = ('<svg viewBox="0 0 48 48"><defs><linearGradient id="lg" x1="0" y1="0" x2="1" y2="1">'
            '<stop offset="0" stop-color="#16675c"/><stop offset="1" stop-color="#0a1a2f"/></linearGradient></defs>'
            '<rect width="48" height="48" rx="13" fill="url(#lg)"/><path d="M13 10.5h11.2C33 10.5 39 16.2 39 24s-6 13.5-14.8 13.5H13z" fill="#fff"/>'
            '<path d="M18.6 16v16h5.4c5.6 0 9.1-3.3 9.1-8s-3.5-8-9.1-8z" fill="#0f2f43"/><path d="M24.6 18.2l4.2 5.8-4.2 5.8-2.3-5.8z" fill="#ff8a1f"/></svg>')


def logo(color="#0a1a2f"):
    return f'<div class="logo" style="color:{color}">{LOGO_SVG}<span>DISSER<i>IO</i></span></div>'


def doc(css, body, w, h, extra_cls=""):
    return (f'<!doctype html><html><head><meta charset="utf-8"><style>:root{{--w:{w}px;--h:{h}px}}{BASE_CSS}{css}</style></head>'
            f'<body class="{extra_cls}">{body}</body></html>')


T = {
    "ru": {"save": "Сохрани", "swipe": "Листай", "watch": "Смотри до конца", "need": "Нужна помощь<br>с учёбой?",
           "need_s": "Пришлите задание — подскажем сроки и стоимость", "btn": "Написать в WhatsApp",
           "useful": "Полезное", "from": "от"},
    "kk": {"save": "Сақтап қой", "swipe": "Парақта", "watch": "Соңына дейін қара", "need": "Оқуға көмек<br>керек пе?",
           "need_s": "Тапсырманы жіберіңіз — мерзімі мен бағасын айтамыз", "btn": "WhatsApp-қа жазу",
           "useful": "Пайдалы", "from": ""},
}
CONTACTS = "disserio.com · +7 776 620 29 09 · @soavtorpro"


# ------------------------------------------------------------------ EDITORIAL
ED_CSS = """
body{background:#f3eee4;color:#0a1a2f}
.wrap{position:absolute;inset:0;padding:84px 84px 0;z-index:1}
.top{display:flex;justify-content:space-between;align-items:center}
.tag{font:700 26px Fira;letter-spacing:.14em;text-transform:uppercase;border:3px solid #0a1a2f;border-radius:999px;padding:12px 26px}
h1{font:900 128px/0.98 Fira;letter-spacing:-.035em;margin-top:120px;text-transform:uppercase}
h1 mark{background:none;color:inherit;position:relative;z-index:0;white-space:nowrap}
h1 mark::before{content:"";position:absolute;left:-8px;right:-8px;bottom:6px;height:44%;background:#ff8a1f;z-index:-1;transform:rotate(-1.5deg);border-radius:6px}
.sticker{position:absolute;z-index:3;right:70px;background:#0a1a2f;color:#f3eee4;font:800 34px Fira;padding:22px 34px;border-radius:18px;transform:rotate(6deg);box-shadow:0 18px 40px rgba(10,26,47,.25)}
.num{font:900 300px/0.8 Fira;color:transparent;-webkit-text-stroke:4px #0a1a2f;letter-spacing:-.04em;margin-top:70px}
h2{font:900 84px/1.0 Fira;letter-spacing:-.03em;margin-top:40px;text-transform:uppercase}
p{font:500 46px/1.42 Fira;color:#2a3a4a;margin-top:44px;max-width:900px}
.bar{position:absolute;z-index:2;left:84px;right:84px;bottom:70px;display:flex;justify-content:space-between;align-items:center;font:700 30px Fira;border-top:3px solid #0a1a2f;padding-top:28px}
.dots{display:flex;gap:12px}.dots b{width:16px;height:16px;border-radius:50%;border:3px solid #0a1a2f}.dots b.on{background:#ff8a1f;border-color:#ff8a1f}
.blob{position:absolute;z-index:0;width:560px;height:560px;border-radius:50%;background:#16675c;right:-200px;bottom:-160px;opacity:.95}
.li{display:flex;gap:26px;align-items:flex-start;font:600 46px/1.3 Fira;margin-top:34px}
.li span.k{flex:none;width:56px;height:56px;border-radius:14px;background:#ff8a1f;display:grid;place-items:center;font:900 30px Fira}
.price{display:inline-block;margin-top:56px;font:900 64px Fira;background:#0a1a2f;color:#f3eee4;padding:18px 34px;border-radius:20px;transform:rotate(-2deg)}
.cta{display:inline-block;margin-top:60px;background:#ff8a1f;color:#0a1a2f;font:800 44px Fira;padding:30px 50px;border-radius:999px}
"""


def ed_bar(page, total, w):
    dots = "".join(f'<b class="{"on" if i == page else ""}"></b>' for i in range(1, total + 1)) if page else ""
    return f'<div class="bar"><span>disserio.com</span><span class="dots">{dots}</span></div>'


def editorial(kind, d, lang, w, h, page=0, total=0, seed=0):
    t = T[lang]
    tall = h > 1500
    if kind == "cover":
        body = (f'<div class="wrap"><div class="top">{logo()}<span class="tag">{t["useful"]}</span></div>'
                f'<h1 style="margin-top:{340 if tall else 210}px">{mark(d["title"])}</h1>'
                f'<div class="sticker" style="bottom:{420 if tall else 250}px">{t["save"]} <span class="emo">📌</span></div></div>'
                f'<div class="blob"></div>{ed_bar(page, total, w) if not tall else ""}')
    elif kind == "slide":
        body = (f'<div class="wrap"><div class="top">{logo()}<span class="tag">{page - 1:02d} / {total - 2:02d}</span></div>'
                f'<div class="num" style="margin-top:{200 if tall else 70}px">{page - 1:02d}</div><h2>{plain(d["h"])}</h2><p>{plain(d["t"])}</p></div>'
                f'{ed_bar(page, total, w) if not tall else ""}')
    elif kind == "card":
        lis = "".join(f'<div class="li"><span class="k">✓</span><span>{plain(b)}</span></div>' for b in d["bullets"][:3])
        price = f'<div class="price">{E(d["price"])}</div>' if d.get("price") else ""
        body = (f'<div class="wrap"><div class="top">{logo()}<span class="tag">{E(d["label"])}</span></div>'
                f'<h1 style="font-size:100px;margin-top:{240 if tall else 110}px">{mark(d["title"])}</h1>'
                f'<div style="margin-top:50px">{lis}</div>{price}</div><div class="blob" style="opacity:.9"></div>{ed_bar(0, 0, w)}')
    else:  # final
        body = (f'<div class="wrap"><div class="top">{logo()}</div>'
                f'<h1 style="margin-top:{380 if tall else 210}px">{t["need"]}</h1><p>{t["need_s"]}</p>'
                f'<div class="cta">{t["btn"]} →</div></div><div class="blob"></div>'
                f'<div class="bar"><span>{CONTACTS}</span><span></span></div>')
    return doc(ED_CSS, body, w, h, "grain")


# ------------------------------------------------------------------ GLASS
GL_CSS = """
body{background:#071425;color:#fff;overflow:hidden}
.mesh{position:absolute;inset:-20%;filter:blur(90px);opacity:.95}
.mesh i{position:absolute;border-radius:50%}
.wrap{position:absolute;inset:0;padding:84px;display:flex;flex-direction:column;z-index:2}
.glass{background:rgba(255,255,255,.09);border:1.5px solid rgba(255,255,255,.22);border-radius:48px;backdrop-filter:blur(26px);-webkit-backdrop-filter:blur(26px);box-shadow:0 30px 80px rgba(0,0,0,.35), inset 0 1px 0 rgba(255,255,255,.25);padding:70px}
.chip{display:inline-flex;align-items:center;gap:12px;background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.25);border-radius:999px;padding:14px 28px;font:600 28px Fira}
h1{font:800 104px/1.02 Fira;letter-spacing:-.03em;margin-top:34px}
h1 mark{background:linear-gradient(90deg,#ffb15c,#ff8a1f);-webkit-background-clip:text;color:transparent}
h2{font:800 76px/1.05 Fira;letter-spacing:-.02em;margin-top:26px}
p{font:400 44px/1.45 Fira;color:rgba(255,255,255,.82);margin-top:34px}
.big-emo{position:absolute;z-index:5;font-family:Emo;filter:drop-shadow(0 30px 40px rgba(0,0,0,.45))}
.num{font:900 54px Fira;width:110px;height:110px;border-radius:32px;display:grid;place-items:center;background:linear-gradient(135deg,#ff8a1f,#ffb15c);color:#0a1a2f;box-shadow:0 20px 40px rgba(255,138,31,.4)}
.foot{margin-top:auto;display:flex;justify-content:space-between;align-items:center;font:600 30px Fira;color:rgba(255,255,255,.85)}
.prog{display:flex;gap:10px}.prog b{width:46px;height:8px;border-radius:9px;background:rgba(255,255,255,.25)}.prog b.on{background:#ff8a1f}
.li{display:flex;gap:24px;align-items:center;font:500 44px/1.3 Fira;margin-top:30px}
.li .k{flex:none;width:58px;height:58px;border-radius:18px;background:rgba(255,138,31,.2);border:1.5px solid rgba(255,138,31,.6);display:grid;place-items:center;color:#ffb15c;font:800 30px Fira}
.price{margin-top:44px;font:800 62px Fira;color:#ffb15c}
.btn{display:inline-block;margin-top:50px;background:linear-gradient(135deg,#ff8a1f,#ffb15c);color:#0a1a2f;font:800 42px Fira;padding:30px 52px;border-radius:999px;box-shadow:0 20px 50px rgba(255,138,31,.45)}
"""

MESHES = [
    [("#16675c", 900, -100, -100), ("#ff8a1f", 600, 700, 900), ("#2b4fd8", 700, 600, -200), ("#0a1a2f", 800, -200, 900)],
    [("#ff8a1f", 700, -150, -150), ("#16675c", 900, 500, 600), ("#7c3aed", 600, 800, -100), ("#0a1a2f", 700, -100, 1100)],
    [("#2b4fd8", 800, -200, 200), ("#16675c", 800, 600, -200), ("#ff8a1f", 500, 500, 1100), ("#0a1a2f", 600, 900, 700)],
]
EMOJIS = ["🎓", "📚", "✏️", "🧠", "📝", "🚀", "⚡", "🔬", "📐", "💡"]


def mesh(seed):
    m = MESHES[seed % len(MESHES)]
    return '<div class="mesh">' + "".join(
        f'<i style="background:{c};width:{s}px;height:{s}px;left:{x}px;top:{y}px"></i>' for c, s, x, y in m) + "</div>"


def gl_foot(page, total):
    prog = "".join(f'<b class="{"on" if i <= page else ""}"></b>' for i in range(1, total + 1)) if page else ""
    return f'<div class="foot"><span>disserio.com</span><span class="prog">{prog}</span></div>'


def glass(kind, d, lang, w, h, page=0, total=0, seed=0):
    t = T[lang]
    tall = h > 1500
    em = EMOJIS[(seed + page) % len(EMOJIS)]
    if kind == "cover":
        body = (f'{mesh(seed)}<div class="big-emo" style="font-size:300px;right:60px;top:{300 if tall else 170}px;transform:rotate(12deg)">{em}</div>'
                f'<div class="wrap">{logo("#fff")}<div style="margin-top:auto"></div>'
                f'<div class="glass"><span class="chip"><span class="emo">✨</span>{t["useful"]}</span><h1>{mark(d["title"])}</h1>'
                f'<p style="font-size:34px;margin-top:30px">{t["watch" if tall else "swipe"]} →</p></div>'
                f'<div style="height:50px"></div>{gl_foot(page, total) if not tall else gl_foot(0, 0)}</div>')
    elif kind == "slide":
        body = (f'{mesh(seed + page)}<div class="wrap">{logo("#fff")}<div style="margin-top:auto"></div>'
                f'<div class="glass"><div class="num">{page - 1}</div><h2>{plain(d["h"])}</h2><p>{plain(d["t"])}</p></div>'
                f'<div style="height:50px"></div>{gl_foot(page, total) if not tall else gl_foot(0, 0)}</div>')
    elif kind == "card":
        lis = "".join(f'<div class="li"><span class="k">✓</span>{plain(b)}</div>' for b in d["bullets"][:3])
        price = f'<div class="price">{E(d["price"])}</div>' if d.get("price") else ""
        body = (f'{mesh(seed)}<div class="big-emo" style="font-size:240px;right:70px;top:{260 if tall else 120}px;transform:rotate(-10deg)">{em}</div>'
                f'<div class="wrap">{logo("#fff")}<div style="margin-top:auto"></div>'
                f'<div class="glass"><span class="chip">{E(d["label"])}</span><h1 style="font-size:92px">{mark(d["title"])}</h1>{lis}{price}</div>'
                f'<div style="height:50px"></div>{gl_foot(0, 0)}</div>')
    else:
        body = (f'{mesh(seed + 5)}<div class="big-emo" style="font-size:260px;right:80px;top:{320 if tall else 160}px">💬</div>'
                f'<div class="wrap">{logo("#fff")}<div style="margin-top:auto"></div>'
                f'<div class="glass"><h1>{t["need"]}</h1><p>{t["need_s"]}</p><div class="btn">{t["btn"]}</div></div>'
                f'<div style="height:50px"></div><div class="foot"><span>{CONTACTS}</span></div></div>')
    return doc(GL_CSS, body, w, h)


# ------------------------------------------------------------------ NOTEBOOK
NB_CSS = """
body{background:#fdfbf5;color:#1d2a3a}
.paper{position:absolute;inset:0;background-image:linear-gradient(#e6edf5 2px,transparent 2px),linear-gradient(90deg,#e6edf5 2px,transparent 2px);background-size:54px 54px}
.margin{position:absolute;top:0;bottom:0;left:120px;width:3px;background:#f2a3a3}
.wrap{position:absolute;inset:0;padding:84px 84px 0 170px}
.note{position:absolute;background:#ffe27a;box-shadow:0 22px 40px rgba(0,0,0,.14);padding:40px 44px;font:700 38px/1.25 Bitter;transform:rotate(-4deg);color:#3a2b00}
.note::before{content:"";position:absolute;top:-22px;left:50%;width:150px;height:44px;margin-left:-75px;background:rgba(255,255,255,.65);transform:rotate(3deg)}
h1{font:800 100px/1.05 Bitter;letter-spacing:-.02em;margin-top:150px}
h1 mark{background:linear-gradient(transparent 52%,#ffd166 52%,#ffd166 90%,transparent 90%);color:inherit;padding:0 6px}
h2{font:800 78px/1.08 Bitter;margin-top:40px}
h2 u{text-decoration:none;background:linear-gradient(transparent 60%,#a8e6cf 60%)}
p{font:400 46px/1.5 Fira;margin-top:40px;color:#334455}
.circle{display:inline-grid;place-items:center;width:150px;height:150px;border:5px solid #e4572e;border-radius:50%;font:800 74px Bitter;color:#e4572e;transform:rotate(-8deg);margin-top:150px}
.clip{position:absolute;right:120px;top:-20px;width:70px;height:200px;border:9px solid #9aa5b1;border-radius:40px;border-bottom-color:transparent;transform:rotate(14deg)}
.foot{position:absolute;left:170px;right:84px;bottom:70px;display:flex;justify-content:space-between;font:600 30px Fira;color:#5b6b7b}
.li{font:500 46px/1.35 Fira;margin-top:30px;display:flex;gap:22px}
.li b{color:#16a34a;font:900 50px Fira}
.price{display:inline-block;margin-top:50px;font:800 60px Bitter;border:5px solid #e4572e;color:#e4572e;padding:10px 34px;border-radius:60px;transform:rotate(-3deg)}
.cta{display:inline-block;margin-top:56px;background:#1d2a3a;color:#fff;font:700 42px Fira;padding:28px 46px;border-radius:20px;box-shadow:8px 8px 0 #ffd166}
"""


def notebook(kind, d, lang, w, h, page=0, total=0, seed=0):
    t = T[lang]
    tall = h > 1500
    foot = f'<div class="foot"><span>disserio.com</span><span>{f"{page}/{total}" if page and not tall else ""}</span></div>'
    if kind == "cover":
        body = (f'<div class="paper"></div><div class="margin"></div><div class="clip"></div><div class="wrap">{logo()}'
                f'<h1 style="margin-top:{300 if tall else 170}px">{mark(d["title"])}</h1></div>'
                f'<div class="note" style="right:90px;bottom:{360 if tall else 200}px">{t["save"]},<br>пригодится! <span class="emo">📌</span></div>{foot}')
        if lang == "kk":
            body = body.replace("пригодится!", "керек болады!")
    elif kind == "slide":
        body = (f'<div class="paper"></div><div class="margin"></div><div class="wrap">{logo()}'
                f'<div class="circle" style="margin-top:{280 if tall else 120}px">{page - 1}</div>'
                f'<h2><u>{plain(d["h"])}</u></h2><p>{plain(d["t"])}</p></div>{foot}')
    elif kind == "card":
        lis = "".join(f'<div class="li"><b>✓</b><span>{plain(b)}</span></div>' for b in d["bullets"][:3])
        price = f'<div class="price">{E(d["price"])}</div>' if d.get("price") else ""
        body = (f'<div class="paper"></div><div class="margin"></div><div class="clip"></div><div class="wrap">{logo()}'
                f'<h1 style="font-size:90px;margin-top:{260 if tall else 120}px">{mark(d["title"])}</h1>'
                f'<div style="margin-top:40px">{lis}</div>{price}</div>'
                f'<div class="note" style="right:80px;top:{260 if tall else 150}px;font-size:32px;transform:rotate(5deg)">{E(d["label"])}</div>{foot}')
    else:
        body = (f'<div class="paper"></div><div class="margin"></div><div class="wrap">{logo()}'
                f'<h1 style="margin-top:{400 if tall else 220}px">{t["need"]}</h1><p>{t["need_s"]}</p>'
                f'<div class="cta">{t["btn"]} →</div></div><div class="foot"><span>{CONTACTS}</span></div>')
    return doc(NB_CSS, body, w, h)


# ------------------------------------------------------------------ CHAT (для услуг и «срочно»)
CH_CSS = """
body{background:linear-gradient(160deg,#0f2f43,#16675c 55%,#0a1a2f);color:#0a1a2f}
.wrap{position:absolute;inset:0;padding:84px;display:flex;flex-direction:column}
.phone{margin-top:60px;background:#eef2f5;border-radius:56px;padding:46px 40px;box-shadow:0 40px 90px rgba(0,0,0,.4);display:flex;flex-direction:column;gap:26px}
.hd{display:flex;align-items:center;gap:20px;padding-bottom:26px;border-bottom:2px solid #dde3e8}
.hd .av{width:84px;height:84px}.hd b{font:700 36px Fira}.hd small{display:block;font:500 26px Fira;color:#16a34a}
.m{max-width:82%;padding:22px 30px;border-radius:32px;font:500 36px/1.32 Fira}
.in{background:#fff;align-self:flex-start;border-bottom-left-radius:10px}
.out{background:#ff8a1f;color:#1b0d00;align-self:flex-end;border-bottom-right-radius:10px;font-weight:600}
.m small{display:block;text-align:right;font:500 22px Fira;opacity:.55;margin-top:8px}
h1{font:800 76px/1.08 Fira;color:#fff;letter-spacing:-.02em;margin-top:56px}
h1 mark{background:none;color:#ffb15c}
.foot{margin-top:auto;display:flex;justify-content:space-between;font:600 30px Fira;color:rgba(255,255,255,.85)}
.how{font:600 26px Fira;color:#fff;border:2px solid rgba(255,255,255,.4);border-radius:999px;padding:10px 24px}
"""


def chat(kind, d, lang, w, h, page=0, total=0, seed=0):
    tall = h > 1500
    msgs = d.get("chat") or []
    long_t = len(d["title"].replace("*", "")) > 24 and not tall
    tweak = "<style>h1{font-size:64px!important;margin-top:40px!important}.m{font-size:32px!important;padding:18px 26px!important}.phone{gap:18px!important;padding:36px 34px!important}</style>" if long_t else ""
    bubbles = "".join(f'<div class="m {"out" if who == "d" else "in"}">{E(txt)}<small>{["21:47","21:48","21:48","21:49"][i % 4]}</small></div>'
                      for i, (who, txt) in enumerate(msgs[:4]))
    online = "онлайн" if lang == "ru" else "желіде"
    how = "Как это работает" if lang == "ru" else "Қалай жұмыс істейді"
    body = (f'<div class="wrap"><div style="display:flex;justify-content:space-between;align-items:center">{logo("#fff")}<span class="how">{how}</span></div><h1>{mark(d["title"])}</h1>'
            f'<div class="phone" style="margin-top:{90 if tall else 50}px"><div class="hd"><span class="av">{LOGO_SVG}</span><div><b>Disserio</b><small>● {online}</small></div></div>{bubbles}</div>'
            f'<div class="foot"><span>disserio.com</span><span>WhatsApp · Telegram</span></div></div>{tweak}')
    return doc(CH_CSS, body, w, h)


STYLES = {"editorial": editorial, "glass": glass, "notebook": notebook, "chat": chat}


class Renderer:
    """Один браузер на весь запуск."""
    def __enter__(self):
        from playwright.sync_api import sync_playwright
        self._p = sync_playwright().start()
        args = ["--disable-web-security", "--allow-file-access-from-files"]
        try:  # на GitHub уже стоит Google Chrome — так быстрее, чем скачивать браузер
            self.b = self._p.chromium.launch(channel="chrome", args=args)
        except Exception:
            self.b = self._p.chromium.launch(args=args)
        return self

    def shot(self, html_str, w, h, path):
        tmp = os.path.join(HERE, "out", "_page.html")
        os.makedirs(os.path.dirname(tmp), exist_ok=True)
        open(tmp, "w", encoding="utf-8").write(html_str)
        # рендер в 2× и аккуратное уменьшение — чёткий текст и края; лента IG — 1440 px
        pg = self.b.new_page(viewport={"width": w, "height": h}, device_scale_factor=2)
        pg.goto("file://" + tmp)
        pg.evaluate("document.fonts.ready")
        try:  # ждём, пока скрипт подгонит размеры текста (data-fit)
            pg.wait_for_function("document.body.dataset.ready=='1' || !document.querySelector('[data-fit]')", timeout=5000)
        except Exception:
            pass
        pg.wait_for_timeout(150)
        self.last_overflow = pg.evaluate("window.__overflow||0")
        png = path + ".png"
        pg.screenshot(path=png, type="png")
        pg.close()
        from PIL import Image
        im = Image.open(png).convert("RGB")
        out_w = 1440 if (w == 1080 and h <= 1350) else w   # посты/карусели — 1440×1800, сторис — 1080×1920
        im = im.resize((out_w, round(h * out_w / w)), Image.LANCZOS)
        im.save(path, "JPEG", quality=95, subsampling=0, optimize=True)  # 4:4:4 — без размытия цветного текста
        os.remove(png)
        return path

    def __exit__(self, *a):
        self.b.close()
        self._p.stop()
