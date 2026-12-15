"""Фирменные картинки: пост 1080×1350 (4:5) и вертикаль 1080×1920 для Reels/Stories.
Три стиля чередуются, чтобы лента выглядела живой: dark, light, teal."""
import os, re
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from config import NAVY, NAVY2, TEAL, ORANGE, WHITE, SOFT

HERE = os.path.dirname(os.path.abspath(__file__))
FONT = os.path.join(HERE, "assets", "Montserrat.ttf")
W, H = 1080, 1350
PAD = 90

THEMES = {
    "dark":  {"bg1": NAVY, "bg2": NAVY2, "glow1": TEAL + (150,), "glow2": ORANGE + (60,),
              "title": WHITE, "text": SOFT, "acc": ORANGE, "on_acc": NAVY, "line": (255, 255, 255, 46), "grid": (255, 255, 255, 10)},
    "light": {"bg1": (248, 244, 236), "bg2": (238, 232, 220), "glow1": (255, 190, 120, 90), "glow2": (22, 103, 92, 50),
              "title": NAVY, "text": (60, 76, 92), "acc": ORANGE, "on_acc": NAVY, "line": (10, 26, 47, 40), "grid": (10, 26, 47, 12)},
    "teal":  {"bg1": (12, 74, 68), "bg2": (8, 40, 52), "glow1": (60, 190, 160, 110), "glow2": ORANGE + (70,),
              "title": WHITE, "text": (205, 232, 226), "acc": ORANGE, "on_acc": NAVY, "line": (255, 255, 255, 46), "grid": (255, 255, 255, 12)},
}
THEME_ORDER = ["dark", "light", "teal"]


def set_size(w, h):
    global W, H
    W, H = w, h


def font(size, weight=700):
    f = ImageFont.truetype(FONT, size)
    try:
        f.set_variation_by_axes([weight])
    except Exception:
        pass
    return f


def background(seed=0, th="dark"):
    t = THEMES[th]
    img = Image.new("RGB", (W, H), t["bg1"])
    d = ImageDraw.Draw(img)
    for y in range(H):
        k = y / H
        d.line([(0, y), (W, y)], fill=tuple(int(t["bg1"][i] + (t["bg2"][i] - t["bg1"][i]) * k) for i in range(3)))
    over = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    g = ImageDraw.Draw(over)
    cx = [880, 200, 820, 260][seed % 4]
    g.ellipse([cx - 420, -260, cx + 420, 580], fill=t["glow1"])
    g.ellipse([W - 300 - cx // 4, H - 380, W + 200 - cx // 4, H + 120], fill=t["glow2"])
    over = over.filter(ImageFilter.GaussianBlur(140))
    img.paste(over, (0, 0), over)
    # тонкая сетка — «бумага для чертежей», выглядит аккуратно и по теме
    grid = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    gd = ImageDraw.Draw(grid)
    for x in range(0, W, 54):
        gd.line([(x, 0), (x, H)], fill=t["grid"], width=1)
    for y in range(0, H, 54):
        gd.line([(0, y), (W, y)], fill=t["grid"], width=1)
    img.paste(grid, (0, 0), grid)
    return img


def logo(img, x, y, s=72, th="dark"):
    S = s * 4
    k = S / 48
    layer = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    d.rounded_rectangle([0, 0, S - 1, S - 1], radius=int(13 * k), fill=TEAL)
    d.rectangle([13 * k, 10.5 * k, 24.2 * k, 37.5 * k], fill=WHITE)
    d.pieslice([9.4 * k, 10.5 * k, 39 * k, 37.5 * k], -90, 90, fill=WHITE)
    d.rectangle([18.6 * k, 16 * k, 24 * k, 32 * k], fill=NAVY2)
    d.pieslice([14.9 * k, 16 * k, 33.1 * k, 32 * k], -90, 90, fill=NAVY2)
    d.polygon([(24.6 * k, 18.2 * k), (28.8 * k, 24 * k), (24.6 * k, 29.8 * k), (22.3 * k, 24 * k)], fill=ORANGE)
    layer = layer.resize((s, s), Image.LANCZOS)
    img.paste(layer, (x, y), layer)
    col = THEMES[th]["title"]
    dd = ImageDraw.Draw(img)
    f = font(int(s * 0.62), 800)
    dd.text((x + s + 22, y + s // 2), "DISSER", font=f, fill=col, anchor="lm")
    wdt = dd.textlength("DISSER", font=f)
    dd.text((x + s + 22 + wdt, y + s // 2), "IO", font=f, fill=ORANGE, anchor="lm")


def wrap(d, text, f, maxw):
    lines = []
    for para in str(text).split("\n"):
        cur = ""
        for w in para.split():
            test = (cur + " " + w).strip()
            if d.textlength(test, font=f) <= maxw:
                cur = test
            else:
                if cur:
                    lines.append(cur)
                cur = w
        lines.append(cur)
    return lines


def fit(d, text, maxw, maxh, start, minimum, weight=800, spacing=1.16):
    size = start
    while size >= minimum:
        f = font(size, weight)
        lines = wrap(d, text, f, maxw)
        if len(lines) * size * spacing <= maxh:
            return f, lines, int(size * spacing)
        size -= 4
    f = font(minimum, weight)
    return f, wrap(d, text, f, maxw), int(minimum * spacing)


def draw_lines(d, x, y, lines, f, lh, fill):
    for ln in lines:
        d.text((x, y), ln, font=f, fill=fill)
        y += lh
    return y


def footer(img, th, page=None, total=None):
    t = THEMES[th]
    lay = Image.new("RGBA", img.size, (0, 0, 0, 0))
    ImageDraw.Draw(lay).line([(PAD, H - 150), (W - PAD, H - 150)], fill=t["line"], width=2)
    img.paste(lay, (0, 0), lay)
    d = ImageDraw.Draw(img)
    d.text((PAD, H - 95), "disserio.com", font=font(36, 700), fill=t["title"], anchor="lm")
    if page and total and H < 1500:
        # точки-индикатор страниц, как в Instagram
        x = W - PAD
        for i in range(total, 0, -1):
            r = 9 if i == page else 6
            fill = t["acc"] if i == page else t["line"][:3]
            d.ellipse([x - 2 * r, H - 95 - r, x, H - 95 + r], fill=fill)
            x -= 30
    else:
        d.text((W - PAD, H - 95), "WhatsApp · Telegram", font=font(30, 600), fill=t["text"], anchor="rm")


def pill(d, x, y, text, f, bg, fg):
    w = d.textlength(text, font=f)
    d.rounded_rectangle([x, y, x + w + 56, y + f.size + 34], radius=(f.size + 34) // 2, fill=bg)
    d.text((x + 28, y + 17), text, font=f, fill=fg)
    return y + f.size + 34


def _top(img, th, small=False):
    logo(img, PAD, PAD, 60 if small else 72, th)


def card(title, bullets, label, lang, price=None, seed=0, th="dark"):
    t = THEMES[th]
    img = background(seed, th)
    d = ImageDraw.Draw(img)
    _top(img, th)
    tall = H > 1500
    y = PAD + (260 if tall else 150)
    y = pill(d, PAD, y, label, font(32, 700), t["acc"], t["on_acc"]) + 50
    f, lines, lh = fit(d, title, W - 2 * PAD, 520 if tall else 360, 100 if tall else 92, 54)
    y = draw_lines(d, PAD, y, lines, f, lh, t["title"]) + 30
    d.rounded_rectangle([PAD, y, PAD + 120, y + 10], radius=5, fill=t["acc"])
    y += 60
    fb = font(44 if tall else 40, 600)
    for b in bullets[:3]:
        if y > H - (330 if price else 260):
            break
        d.rounded_rectangle([PAD, y + 8, PAD + 30, y + 38], radius=8, fill=t["acc"])
        d.line([(PAD + 8, y + 23), (PAD + 13, y + 29), (PAD + 23, y + 16)], fill=t["on_acc"], width=4)
        bl = wrap(d, b, fb, W - 2 * PAD - 56)[:2]
        y = draw_lines(d, PAD + 56, y, bl, fb, int(fb.size * 1.3), t["text"]) + 28
    if price:
        d.text((PAD, H - 210), price, font=font(50, 800), fill=t["acc"], anchor="ls")
    footer(img, th)
    return img


def cover(title, lang, total, seed=0, th="dark"):
    t = THEMES[th]
    img = background(seed, th)
    d = ImageDraw.Draw(img)
    _top(img, th)
    pill(d, PAD, PAD + 170, "Полезное" if lang == "ru" else "Пайдалы", font(32, 700), t["acc"], t["on_acc"])
    f, lines, lh = fit(d, title, W - 2 * PAD, H * 0.45, 112, 60)
    y0 = (H - len(lines) * lh) // 2 + 40
    y = draw_lines(d, PAD, y0, lines, f, lh, t["title"])
    d.rounded_rectangle([PAD, y + 30, PAD + 120, y + 40], radius=5, fill=t["acc"])
    if H > 1500:  # в ролике листать нечего
        hint = "Смотрите до конца ▶" if lang == "ru" else "Соңына дейін қараңыз ▶"
    else:
        hint = "Листайте →" if lang == "ru" else "Парақтаңыз →"
    d.text((PAD, H - 210), hint, font=font(40, 700), fill=t["acc"], anchor="ls")
    footer(img, th, 1, total)
    return img


def slide(h, txt, lang, page, total, seed=0, th="dark"):
    t = THEMES[th]
    h = re.sub(r"^\s*\d+[.)]\s*", "", h)
    img = background(seed + page, th)
    d = ImageDraw.Draw(img)
    _top(img, th, small=True)
    d.text((W - PAD, PAD + 30), f"{page - 1:02d}", font=font(120, 800), fill=t["acc"], anchor="rm")
    y = PAD + (330 if H > 1500 else 220)
    f, lines, lh = fit(d, h, W - 2 * PAD, 300, 80, 50)
    y = draw_lines(d, PAD, y, lines, f, lh, t["title"]) + 30
    d.rounded_rectangle([PAD, y, PAD + 120, y + 10], radius=5, fill=t["acc"])
    y += 60
    f2, lines2, lh2 = fit(d, txt, W - 2 * PAD, H - y - 240, 60, 34, weight=500, spacing=1.38)
    draw_lines(d, PAD, y, lines2, f2, lh2, t["text"])
    footer(img, th, page, total)
    return img


def final_slide(lang, total, seed=0, th="dark"):
    t = THEMES[th]
    img = background(seed + 7, th)
    d = ImageDraw.Draw(img)
    _top(img, th)
    if lang == "kk":
        title, sub, btn = "Көмек керек пе?", "Тапсырманы жіберіңіз — мерзімі мен бағасын айтамыз", "Тапсырманы жіберу"
    else:
        title, sub, btn = "Нужна помощь?", "Пришлите задание — подскажем сроки и стоимость", "Отправить задание"
    y = int(H * 0.32)
    f, lines, lh = fit(d, title, W - 2 * PAD, 300, 112, 70)
    y = draw_lines(d, PAD, y, lines, f, lh, t["title"]) + 30
    f2, l2, lh2 = fit(d, sub, W - 2 * PAD, 200, 48, 36, weight=500)
    y = draw_lines(d, PAD, y, l2, f2, lh2, t["text"]) + 60
    y = pill(d, PAD, y, btn, font(42, 800), t["acc"], t["on_acc"]) + 50
    for line in ["disserio.com", "WhatsApp +7 776 620 29 09", "Telegram @soavtorpro"]:
        d.text((PAD, y), line, font=font(40, 600), fill=t["title"])
        y += 64
    footer(img, th, total, total)
    return img
