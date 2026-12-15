"""Гибрид: нейросеть рисует сцену без текста, но со «свободной зоной», а точный текст набираем мы — в фирменной
типографике стиля (красные плашки комикса, кисть, стикеры, таблетки с номерами, неон и т. д.).
Так надписи всегда без ошибок (Qwen и FLUX плохо пишут кириллицей), а постер выглядит цельным."""
import html, os, random
from design import doc

HERE = os.path.dirname(os.path.abspath(__file__))
FONTS = "file://" + os.path.join(HERE, "assets", "fonts")
E = html.escape

FF = f"""
@font-face{{font-family:FXC;src:url({FONTS}/FiraSansExtraCondensed-Black.ttf);font-weight:900}}
@font-face{{font-family:FXC;src:url({FONTS}/FiraSansExtraCondensed-ExtraBold.ttf);font-weight:800}}
@font-face{{font-family:ID;src:url({FONTS}/InterDisplay-Black.otf);font-weight:900}}
@font-face{{font-family:ID;src:url({FONTS}/InterDisplay-Bold.otf);font-weight:700}}
@font-face{{font-family:ID;src:url({FONTS}/InterDisplay-SemiBold.otf);font-weight:600}}
@font-face{{font-family:Cav;src:url({FONTS}/Caveat.ttf);font-weight:400 700}}
@font-face{{font-family:Cor;src:url({FONTS}/CormorantGaramond.ttf);font-weight:300 700}}
@font-face{{font-family:CorI;src:url({FONTS}/CormorantGaramond-Italic.ttf);font-weight:300 700}}
@font-face{{font-family:Mono;src:url({FONTS}/GeistMono-Bold.ttf);font-weight:700}}
@font-face{{font-family:Lob;src:url({FONTS}/Lobster-Regular.ttf)}}
"""

# зона, которую нейросеть оставляет пустой, и «кожа» типографики
ZONE = {
    "top": "Composition: the upper 38% of the image is a calm, clean, uncluttered area (plain wall, sky, backdrop or paper) with no objects; the subject is in the lower part.",
    "left": "Composition: the left 46% of the image is a calm, clean, uncluttered area (plain wall or backdrop); the subject is on the right side.",
    "bottom": "Composition: the lower 40% of the image is a calm dark uncluttered area (floor, table or shadow); the subject is in the upper part.",
}
# стиль -> (зона, кожа)
MAP = {"comic_noir": ("left", "comic"), "neon_studio": ("top", "neon"), "dark_editorial": ("top", "grunge"), "cozy_steps": ("top", "cozy"),
       "meme_cat": ("top", "meme"), "cartoon_animals": ("top", "poster"), "pop_illustration": ("top", "brush"), "surreal_billboard": ("top", "hand"),
       "app_card": ("left", "app"), "landing_green": ("left", "serif"), "coupon_board": ("top", "coupon"), "magazine_cover": ("top", "magazine"),
       "blueprint": ("top", "stencil"), "chalkboard": ("top", "chalk"), "sticky_wall": ("top", "sticky"), "scrapbook": ("top", "scrap"),
       "isometric_3d": ("top", "round3d"), "claymation": ("top", "poster"), "retro_70s": ("top", "retro"), "swiss_minimal": ("left", "swiss"),
       "y2k_chrome": ("top", "chrome"), "newspaper": ("top", "news"),
       "gradient_3d": ("top", "bold"), "color_block": ("left", "bold"), "glass_dark": ("top", "neon"),
       "lifestyle_photo": ("top", "bold"), "iso_desk": ("top", "round3d"), "night_neon": ("top", "neon")}

SKIN = {
    # шрифт заголовка, цвет, цвет акцента, оформление выносок
    "comic":    dict(hf="FXC", hw=900, up=True, col="#111", acc="#E01E1E", bg="rgba(255,255,255,.0)", chip="label_red", sub="Cav", subcol="#111"),
    "neon":     dict(hf="ID", hw=900, up=True, col="#fff", acc="#FF4FB4", chip="glass", sub="ID", subcol="#fff", glow="0 0 24px rgba(255,79,180,.55)"),
    "grunge":   dict(hf="FXC", hw=900, up=True, col="#fff", acc="#E8312F", chip="dot_red", sub="Cav", subcol="#fff"),
    "cozy":     dict(hf="ID", hw=900, up=True, col="#1F3354", acc="#1F3354", accbg="#E9B949", chip="pill_num", sub="ID", subcol="#1F3354"),
    "meme":     dict(hf="ID", hw=900, up=True, col="#151515", acc="#F07A1A", band="#F5EBDD", chip="tag_orange", sub="ID", subcol="#151515"),
    "poster":   dict(hf="Lob", hw=400, up=False, col="#1E5BB8", acc="#F08A1A", band="#FFF8E6", chip="sticky", sub="Cav", subcol="#333", rot=-2),
    "brush":    dict(hf="ID", hw=900, up=True, col="#fff", acc="#FFD43B", chip="brush", sub="ID", subcol="#111", brush=True),
    "hand":     dict(hf="Lob", hw=400, up=False, col="#141414", acc="#FF3D8B", chip="sticky", sub="Cav", subcol="#141414", rot=-3),
    "app":      dict(hf="ID", hw=900, up=False, col="#23402F", acc="#3F7A55", chip="app", sub="ID", subcol="#5B6B60", card=True),
    "serif":    dict(hf="Cor", hw=600, up=False, col="#F4EEDC", acc="#E2C275", chip="pill_gold", sub="ID", subcol="#E9E2CE"),
    "coupon":   dict(hf="ID", hw=900, up=True, col="#fff", acc="#FFE08A", chip="coupon", sub="ID", subcol="#fff"),
    "magazine": dict(hf="CorI", hw=700, up=False, col="#fff", acc="#fff", chip="cover", sub="ID", subcol="#fff", big=1.25),
    "stencil":  dict(hf="Mono", hw=700, up=True, col="#fff", acc="#FF8A1F", chip="box_orange", sub="Mono", subcol="#cfe3ff"),
    "chalk":    dict(hf="Cav", hw=700, up=False, col="#F5F5EE", acc="#F7E26B", chip="chalk", sub="Cav", subcol="#F5F5EE", big=1.2),
    "sticky":   dict(hf="Cav", hw=700, up=False, col="#1A1A1A", acc="#D7263D", chip="sticky", sub="Cav", subcol="#1A1A1A", note="#FFE45C", rot=-2),
    "scrap":    dict(hf="FXC", hw=900, up=True, col="#1A1A1A", acc="#C2410C", chip="tape", sub="Cav", subcol="#1A1A1A", cut=True),
    "round3d":  dict(hf="ID", hw=900, up=False, col="#3B2A8C", acc="#F26B1D", chip="bubble", sub="ID", subcol="#3B2A8C"),
    "retro":    dict(hf="Lob", hw=400, up=False, col="#FFF1D6", acc="#FFF1D6", chip="star", sub="ID", subcol="#FFF1D6", shadow="5px 5px 0 #6B2E0E"),
    "swiss":    dict(hf="ID", hw=900, up=False, col="#111", acc="#E3262B", chip="num", sub="ID", subcol="#111"),
    "chrome":   dict(hf="ID", hw=900, up=True, col="#fff", acc="#BFE6FF", chip="glass", sub="ID", subcol="#fff", chrome=True),
    "bold":     dict(hf="ID", hw=900, up=True, col="#fff", acc="#FFD43B", chip="glass", sub="ID", subcol="#fff"),
    "news":     dict(hf="Cor", hw=700, up=False, col="#111", acc="#B91C1C", band="#EFE7D6", chip="news", sub="Cor", subcol="#222", stamp=True),
}

CSS = """
*{box-sizing:border-box;margin:0;padding:0}
body{width:var(--w);height:var(--h);position:relative;overflow:hidden;background:#000}
.bg{position:absolute;inset:0;background-size:cover;background-position:center}
.shade{position:absolute;inset:0}
.box{position:absolute;display:flex;flex-direction:column;gap:22px}
.h{line-height:.95;letter-spacing:-.01em}
.h .a{color:var(--acc)}
.sub{font-size:38px;line-height:1.15}
.chips{display:flex;flex-wrap:wrap;gap:14px;max-width:100%}
.c{font:700 30px/1.1 ID;padding:14px 20px}
.label_red .c{background:#E01E1E;color:#fff;transform:rotate(-1.5deg)}
.glass .c{background:rgba(30,10,30,.55);color:#fff;border:1.5px solid rgba(255,255,255,.35);border-radius:20px;backdrop-filter:blur(6px)}
.dot_red .c{background:transparent;color:#fff;padding-left:0;display:flex;align-items:center;gap:14px}
.dot_red .c:before{content:"";width:46px;height:46px;border-radius:50%;background:#E8312F;flex:none;box-shadow:0 6px 16px rgba(0,0,0,.4)}
.pill_num{flex-direction:column}
.pill_num .c{background:#fff;color:#1F3354;border-radius:40px;display:flex;align-items:center;gap:16px;box-shadow:0 8px 24px rgba(0,0,0,.12)}
.pill_num .c b{background:#E9B949;color:#1F3354;border-radius:50%;width:46px;height:46px;display:flex;align-items:center;justify-content:center;flex:none}
.tag_orange .c{background:#F07A1A;color:#fff;border-radius:4px;transform:rotate(-2deg)}
.sticky .c{background:var(--note,#FFE45C);color:#1a1a1a;font-family:Cav;font-size:40px;box-shadow:0 10px 18px rgba(0,0,0,.25);transform:rotate(var(--r,-3deg))}
.sticky .c:nth-child(2n){--r:2.5deg;background:#9BE7FF}.sticky .c:nth-child(3n){--r:-1deg;background:#FFB3C7}
.brush .c{background:#111;color:#fff;transform:skew(-6deg) rotate(-1.5deg);font-size:34px}
.app .c{background:#EEF3EC;color:#23402F;border-radius:16px}
.pill_gold .c{background:transparent;color:#E2C275;border:2px solid #E2C275;border-radius:40px}
.coupon .c{background:#D7261E;color:#fff;border-radius:18px;border:3px dashed rgba(255,255,255,.7)}
.cover .c{background:transparent;color:#fff;font-size:34px;padding:0;text-shadow:0 2px 12px rgba(0,0,0,.5)}
.box_orange .c{background:#FF8A1F;color:#0B2545;font-family:Mono}
.chalk .c{background:transparent;color:#F5F5EE;font-family:Cav;font-size:44px;padding:0 0 0 8px}
.chalk .c:before{content:"✓ ";color:#F7E26B}
.tape .c{background:#FFF8EA;color:#1a1a1a;font-family:Cav;font-size:40px;box-shadow:0 6px 14px rgba(0,0,0,.2);position:relative}
.tape .c:after{content:"";position:absolute;top:-12px;left:30%;width:70px;height:24px;background:rgba(255,225,140,.75);transform:rotate(-4deg)}
.bubble .c{background:#fff;color:#3B2A8C;border-radius:30px;box-shadow:0 8px 0 #D9D2FF}
.star .c{background:#F2A900;color:#3B1F0E;border-radius:40px}
.num{flex-direction:column;gap:10px}.num .c{background:none;color:#111;padding:0;font-size:32px}.num .c b{color:#E3262B;margin-right:12px}
.news .c{background:none;color:#111;font-family:Cor;font-weight:700;font-size:36px;padding:0;border-top:2px solid #111;padding-top:8px}
.band{position:absolute;left:0;right:0;top:0}
.brand{position:absolute;left:70px;top:56px;font:700 28px ID;letter-spacing:.18em;color:#fff;display:flex;align-items:center;gap:12px;text-shadow:0 2px 10px rgba(0,0,0,.4)}
.brand i{font-style:normal;background:#0E5A4E;border-radius:10px;width:44px;height:44px;display:flex;align-items:center;justify-content:center;letter-spacing:0}
.ad{position:absolute;left:70px;right:70px;bottom:calc(var(--h) * .1);display:flex;flex-direction:column;gap:22px}
.adrow{display:flex;gap:56px}.adrow small{display:block;font:700 22px ID;letter-spacing:.16em;color:rgba(255,255,255,.75)}
.adrow b{font:900 50px ID;color:#fff}
.adbtn{display:flex;gap:16px;flex-wrap:wrap}.adbtn span{font:700 28px ID;padding:18px 30px;border-radius:60px}
.b1{background:#fff;color:#C2271C}.b2{border:2px solid rgba(255,255,255,.8);color:#fff}
.card{background:rgba(255,255,255,.92);border-radius:36px;padding:44px;box-shadow:0 20px 60px rgba(0,0,0,.18)}
.stamp{position:absolute;right:60px;top:60px;border:5px solid #B91C1C;color:#B91C1C;font:900 40px ID;padding:8px 20px;transform:rotate(12deg);opacity:.85}
.chrome .h{background:linear-gradient(180deg,#fff 0%,#c9d6e8 40%,#7f8da6 55%,#f2f6ff 70%,#aab7cc 100%);-webkit-background-clip:text;color:transparent;filter:drop-shadow(0 4px 10px rgba(0,0,0,.35))}
.brushbg{display:inline;background:#111;box-decoration-break:clone;-webkit-box-decoration-break:clone;padding:4px 18px}
.cut span.w{display:inline-block;background:#fff;padding:2px 10px;margin:4px;transform:rotate(var(--r));box-shadow:0 4px 10px rgba(0,0,0,.2)}
"""


def _headline(h, acc, sk):
    words = h.split()
    out = []
    for w in words:
        t = E(w.upper() if sk.get("up") else w)
        if acc and w.strip("?!.,").lower() == acc.strip("?!.,").lower():
            t = f'<span class="a">{t}</span>'
        if sk.get("cut"):
            t = f'<span class="w" style="--r:{random.choice([-3, -2, 2, 3])}deg">{t}</span>'
        out.append(t)
    return " ".join(out)


def page(img_path, c, style, kind, W, H):
    zone, skin = MAP.get(style, ("top", "poster"))
    sk = SKIN[skin]
    size = int((150 if kind == "story" else 132) * sk.get("big", 1.0))
    n = len(c["headline"])
    size = int(size * (1 if n <= 14 else 0.86 if n <= 22 else 0.74 if n <= 30 else 0.62))
    pad = 70
    shade = ""
    if zone == "top":
        box = f"left:{pad}px;right:{pad}px;top:{pad + 90}px"
        shade = "background:linear-gradient(180deg,rgba(0,0,0,.45),rgba(0,0,0,0) 48%)" if sk["col"] == "#fff" or sk["col"].startswith("#F") else ""
    elif zone == "left":
        box = f"left:{pad}px;top:{pad + 110}px;width:{int(W * 0.5)}px"
        shade = "background:linear-gradient(90deg,rgba(0,0,0,.45),rgba(0,0,0,0) 60%)" if sk["col"] == "#fff" else ""
    else:
        box = f"left:{pad}px;right:{pad}px;bottom:{int(H * 0.1)}px"
        shade = "background:linear-gradient(0deg,rgba(0,0,0,.6),rgba(0,0,0,0) 55%)"
    band = f'<div class="band" style="height:{int(H * 0.36)}px;background:{sk["band"]}"></div>' if sk.get("band") and zone == "top" else ""
    hstyle = (f"font-family:{sk['hf']};font-weight:{sk['hw']};font-size:{size}px;color:{sk['col']};"
              f"text-shadow:{sk.get('glow') or sk.get('shadow') or ('0 3px 18px rgba(0,0,0,.35)' if sk['col'] in ('#fff', '#FFF1D6', '#F5F5EE', '#F4EEDC') else 'none')};"
              f"transform:rotate({sk.get('rot', 0)}deg)")
    head = _headline(c["headline"], c.get("accent"), sk)
    if sk.get("brush"):
        head = f'<span class="brushbg">{head}</span>'
    sub = f'<div class="sub" style="font-family:{sk["sub"]};color:{sk["subcol"]};font-weight:600">{E(c.get("sub", ""))}</div>' if c.get("sub") else ""
    items = c.get("bullets", [])[:4]
    chips = "".join(f'<div class="c">{"<b>" + str(i + 1) + "</b>" if sk["chip"] in ("pill_num", "num") else ""}{E(b)}</div>' for i, b in enumerate(items))
    inner = f'<div class="h" style="{hstyle}">{head}</div>{sub}<div class="chips {sk["chip"]}" style="--note:{sk.get("note", "#FFE45C")}">{chips}</div>'
    if sk.get("card"):
        inner = f'<div class="card">{inner}</div>'
    stamp = f'<div class="stamp">{E((c.get("accent") or "").upper())}</div>' if sk.get("stamp") and c.get("accent") else ""
    ad = ""
    if c.get("price") or c.get("days"):
        lang = c.get("lang", "ru")
        L = {"ru": ("ЦЕНА", "СРОК", "от", "дн.", "Написать в Direct"), "kk": ("БАҒАСЫ", "МЕРЗІМІ", "", "күннен", "Direct-ке жазыңыз")}[lang]
        price = (f"от {c['price']:,} ₸" if lang == "ru" else f"{c['price']:,} ₸-ден").replace(",", " ") if c.get("price") else ""
        days = (f"от {c['days']} {L[3]}" if lang == "ru" else f"{c['days']} {L[3]}") if c.get("days") else ""
        cols = "".join(f'<div><small>{E(k)}</small><b>{E(v)}</b></div>' for k, v in ((L[0], price), (L[1], days)) if v)
        ad = (f'<div class="ad"><div class="adrow">{cols}</div><div class="adbtn"><span class="b1">➤ {E(L[4])}</span>'
              f'<span class="b2">WhatsApp +7 776 620 29 09</span></div></div>')
    brand = '<div class="brand"><i>D</i>DISSERIO</div>'
    body = (f'<div class="bg" style="background-image:url(\'file://{img_path}\')"></div><div class="shade" style="{shade}"></div>'
            f'<div class="shade" style="background:linear-gradient(0deg,rgba(0,0,0,.72),rgba(0,0,0,0) 34%)"></div>{band}{brand}{ad}'
            f'<div class="box {"chrome" if sk.get("chrome") else ""} {"cut" if sk.get("cut") else ""}" style="{box};--acc:{sk["acc"]}">{inner}</div>{stamp}')
    return doc(FF + CSS, body, W, H)


def clean_prompt(style_prompt, style, kind):
    """Промпт для «чистой» сцены: без текста, с пустой зоной под типографику."""
    zone, _ = MAP.get(style, ("top", "poster"))
    return (f"{style_prompt}\nIMPORTANT: absolutely no text, no letters, no words, no numbers, no logos anywhere in the image; "
            f"all signs, labels, screens, mugs and papers are blank. {ZONE[zone]}")


def compose(renderer, img_path, c, style, kind, out_path):
    W, H = (1080, 1920) if kind == "story" else (1080, 1350)
    return renderer.shot(page(img_path, c, style, kind, W, H), W, H, out_path)
