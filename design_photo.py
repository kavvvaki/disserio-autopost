"""Шаблоны с фото: пост, обложка/слайды/финал карусели, сторис, кадры Reels.
Фото передаётся путём к файлу (или None — тогда красивый градиент вместо фото)."""
import os
from design import BASE_CSS, LOGO_SVG, E, mark, plain, doc, mesh, GL_CSS

WA_TXT = "+7 776 620 29 09"

L = {
    "ru": {"swipe": "Листай", "direct": "Пиши в Direct", "wa": "WhatsApp", "save": "Сохрани, чтобы не потерять",
           "need": "Нужна помощь?", "need_s": "Пришлите задание — подскажем сроки и стоимость",
           "story_cta": "Напиши в Direct", "link": "Ссылка в профиле", "step": "Шаг"},
    "kk": {"swipe": "Парақта", "direct": "Direct-ке жаз", "wa": "WhatsApp", "save": "Жоғалтпау үшін сақта",
           "need": "Көмек керек пе?", "need_s": "Тапсырманы жіберіңіз — мерзімі мен бағасын айтамыз",
           "story_cta": "Direct-ке жаз", "link": "Сілтеме профильде", "step": "Қадам"},
}

PH_CSS = """
body{background:#0b1626;color:#fff}
.mesh{position:absolute;inset:-20%;filter:blur(90px);opacity:.95}.mesh i{position:absolute;border-radius:50%}
.bg{position:absolute;inset:0;background-size:cover;background-position:center}
.shade{position:absolute;inset:0;background:linear-gradient(180deg,rgba(6,14,26,.55) 0%,rgba(6,14,26,0) 24%,rgba(6,14,26,0) 38%,rgba(6,14,26,.78) 64%,rgba(6,14,26,.96) 100%)}
.top{position:absolute;left:72px;right:72px;top:64px;display:flex;justify-content:space-between;align-items:center;z-index:3}
.brand{display:flex;align-items:center;gap:14px;padding:12px 22px 12px 12px;border-radius:999px;background:rgba(255,255,255,.14);
 border:1px solid rgba(255,255,255,.28);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);font:800 30px Fira;letter-spacing:.05em}
.brand svg{width:52px;height:52px}.brand i{font-style:normal;color:#ff8a1f}
.kick{display:inline-block;background:#ff8a1f;color:#1a0d00;font:800 26px Fira;letter-spacing:.12em;text-transform:uppercase;padding:12px 24px;border-radius:12px}
.btm{position:absolute;left:72px;right:72px;bottom:64px;z-index:3}
h1{font:800 96px/1.0 Fira;letter-spacing:-.035em;margin-top:26px;text-wrap:balance}
h1 mark{background:none;color:#ffb15c}
.sub{font:500 38px/1.38 Fira;color:rgba(255,255,255,.86);margin-top:22px;max-width:900px}
.cta{display:flex;gap:14px;margin-top:38px;flex-wrap:wrap}
.cta span{display:inline-flex;align-items:center;gap:12px;font:700 28px Fira;padding:16px 26px;border-radius:999px;background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.3);backdrop-filter:blur(14px)}
.cta span.hot{background:#25d366;border-color:#25d366;color:#04210f}
.ico{width:30px;height:30px}
.swipe{position:absolute;right:72px;top:50%;transform:translateY(-50%);z-index:3;width:110px;height:110px;border-radius:50%;background:rgba(255,255,255,.18);border:1px solid rgba(255,255,255,.35);backdrop-filter:blur(14px);display:grid;place-items:center;font:700 54px Fira}
/* split */
.split{background:#f4efe6;color:#0a1a2f}
.ph{position:absolute;left:48px;right:48px;top:48px;border-radius:44px;background-size:cover;background-position:center;box-shadow:0 30px 60px rgba(10,26,47,.25)}
.sticker{position:absolute;z-index:4;background:#ff8a1f;color:#1a0d00;font:900 40px/1.05 Fira;padding:26px 30px;border-radius:26px;transform:rotate(-6deg);box-shadow:0 18px 40px rgba(0,0,0,.25);text-align:center}
.sticker small{display:block;font:700 22px Fira;letter-spacing:.08em;text-transform:uppercase;opacity:.8}
.split h1{color:#0a1a2f}.split h1 mark{color:#e46f06}
.split .sub{color:#33465a}
.split .cta span{background:#fff;border-color:#e3dccf;color:#0a1a2f;backdrop-filter:none}
.split .cta span.hot{background:#25d366;border-color:#25d366;color:#04210f}
/* slides */
.sl{background:#f4efe6;color:#0a1a2f}
.sl .num{font:900 230px/0.8 Fira;color:#ff8a1f;letter-spacing:-.05em}
.sl h2{font:800 84px/1.04 Fira;letter-spacing:-.025em;margin-top:30px;text-wrap:balance}
.sl p{font:500 46px/1.45 Fira;color:#33465a;margin-top:30px}
.sl .thumb{position:absolute;right:72px;top:64px;width:150px;height:150px;border-radius:50%;background-size:cover;background-position:center;border:6px solid #fff;box-shadow:0 10px 30px rgba(10,26,47,.2)}
.prog{position:absolute;left:72px;right:72px;bottom:64px;display:flex;gap:10px;align-items:center}
.prog b{flex:1;height:8px;border-radius:8px;background:#e1d9cb}.prog b.on{background:#0a1a2f}
.prog em{font:700 26px Fira;font-style:normal;margin-left:18px;color:#0a1a2f;white-space:nowrap}
.tipbox{margin-top:40px;background:#fff;border-radius:28px;padding:30px 34px;font:600 34px/1.35 Fira;color:#0a1a2f;border-left:10px solid #16675c}
/* story */
.st .glass{position:absolute;left:64px;right:64px;top:50%;transform:translateY(-46%);z-index:3;background:rgba(9,20,36,.55);border:1px solid rgba(255,255,255,.22);border-radius:48px;padding:64px 56px;backdrop-filter:blur(22px);-webkit-backdrop-filter:blur(22px)}
.st h1{font-size:86px}
.st .btn{position:absolute;left:64px;right:64px;bottom:250px;z-index:3;text-align:center;background:#fff;color:#0a1a2f;font:800 44px Fira;padding:34px;border-radius:999px;box-shadow:0 20px 50px rgba(0,0,0,.35)}
.st .wa{position:absolute;left:0;right:0;bottom:180px;text-align:center;z-index:3;font:700 32px Fira;color:#fff;text-shadow:0 2px 10px rgba(0,0,0,.5)}
"""

WA_SVG = ('<svg class="ico" viewBox="0 0 24 24"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.9c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.3 2.2 2.2 0 0 0 .1-1.3c0-.1-.2-.2-.5-.3z"/></svg>')
DM_SVG = ('<svg class="ico" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" d="M22 3 2 10.5l7.5 3L12.5 21z M9.5 13.5 22 3"/></svg>')


def _bg(photo, seed=0):
    if photo and os.path.exists(photo):
        return f'<div class="bg" style="background-image:url(\'file://{photo}\')"></div>'
    return mesh(seed)


def _brand():
    return f'<div class="brand">{LOGO_SVG}<span>DISSER<i>IO</i></span></div>'


def _cta(lang, light=False):
    t = L[lang]
    return f'<div class="cta"><span>{DM_SVG}{t["direct"]}</span><span class="hot">{WA_SVG}{WA_TXT}</span></div>'


def post_full(d, photo, lang, w=1080, h=1350, seed=0, swipe=False):
    sub = f'<div class="sub">{plain(d["sub"])}</div>' if d.get("sub") else ""
    sw = '<div class="swipe">→</div>' if swipe else ""
    body = (f'{_bg(photo, seed)}<div class="shade"></div><div class="top">{_brand()}</div>{sw}'
            f'<div class="btm"><span class="kick">{E(d.get("kicker", "Disserio"))}</span><h1>{mark(d["title"])}</h1>{sub}'
            f'{_cta(lang)}</div>')
    return doc(PH_CSS, body, w, h)


def post_split(d, photo, lang, w=1080, h=1350, seed=0):
    ph_h = int(h * (0.52 if h < 1500 else 0.5))
    sticker = ""
    if d.get("sticker"):
        top, bottom = (d["sticker"] + "|").split("|")[:2]
        sticker = (f'<div class="sticker" style="right:80px;top:{ph_h - 40}px">'
                   f'{"<small>" + E(bottom) + "</small>" if bottom else ""}{E(top)}</div>')
    bg = f"background-image:url('file://{photo}')" if photo and os.path.exists(photo) else "background:linear-gradient(135deg,#16675c,#0a1a2f)"
    sub = f'<div class="sub">{plain(d["sub"])}</div>' if d.get("sub") else ""
    body = (f'<div class="ph" style="height:{ph_h}px;{bg}"></div>'
            f'<div class="top" style="top:84px;left:96px">{_brand()}</div>{sticker}'
            f'<div class="btm" style="top:{ph_h + 90}px;bottom:auto"><span class="kick">{E(d.get("kicker", "Disserio"))}</span>'
            f'<h1 style="font-size:{78 if h < 1500 else 90}px">{mark(d["title"])}</h1>{sub}{_cta(lang)}</div>')
    return doc(PH_CSS, body, w, h, "split")


def slide(s, photo, lang, page, total, w=1080, h=1350):
    import re
    s = dict(s, h=re.sub(r"^\s*\d+[.)]\s*", "", s["h"]))
    tall = h > 1500
    thumb = f'<div class="thumb" style="background-image:url(\'file://{photo}\')"></div>' if photo and os.path.exists(photo) else ""
    tip = f'<div class="tipbox">💡 {plain(s["tip"])}</div>' if s.get("tip") else ""
    bars = "".join(f'<b class="{"on" if i <= page else ""}"></b>' for i in range(1, total + 1))
    body = (f'<div style="position:absolute;left:72px;top:64px">{_brand().replace("rgba(255,255,255,.14)", "#fff")}</div>{thumb}'
            f'<div style="position:absolute;left:72px;right:72px;top:220px;bottom:150px;display:flex;flex-direction:column;justify-content:center">'
            f'<div class="num">{page - 1:02d}</div><h2>{plain(s["h"])}</h2><p>{plain(s["t"])}</p>{tip}</div>'
            f'<div class="prog">{bars}<em>{L[lang]["swipe"]} →</em></div>')
    css = PH_CSS + ".sl .brand{background:#fff;border-color:#e3dccf;color:#0a1a2f}"
    return doc(css, body, w, h, "sl")


def final(photo, lang, w=1080, h=1350, seed=0):
    t = L[lang]
    d = {"kicker": "disserio.com", "title": t["need"], "sub": t["need_s"]}
    return post_full(d, photo, lang, w, h, seed)


def story(d, photo, lang, w=1080, h=1920, seed=0):
    t = L[lang]
    sub = f'<div class="sub">{plain(d["sub"])}</div>' if d.get("sub") else ""
    body = (f'{_bg(photo, seed)}<div class="shade" style="opacity:.55"></div>'
            f'<div class="top" style="top:150px">{_brand()}</div>'
            f'<div class="glass"><span class="kick">{E(d.get("kicker", "Disserio"))}</span><h1>{mark(d["title"])}</h1>{sub}</div>'
            f'<div class="btn">✉️ {t["story_cta"]}</div><div class="wa">WhatsApp {WA_TXT} · disserio.com</div>')
    return doc(PH_CSS, body, w, h, "st")


def reel_frame(text, photo, lang, idx, total, w=1080, h=1920, seed=0, kicker=""):
    """Кадр ролика: фото на весь экран + крупная фраза в стеклянной карточке."""
    d = {"kicker": kicker or f"{idx}/{total}", "title": text}
    body = (f'{_bg(photo, seed + idx)}<div class="shade" style="opacity:.7"></div>'
            f'<div class="top" style="top:150px">{_brand()}</div>'
            f'<div class="glass"><span class="kick">{E(d["kicker"])}</span><h1 style="font-size:84px">{mark(d["title"])}</h1></div>')
    return doc(PH_CSS, body, w, h, "st")
