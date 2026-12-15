"""Фирменный стиль Disserio «Signature»: один узнаваемый шаблон вместо шести разных.
Принципы: тёмный графит + один фирменный оранжевый, крупная типографика, реальное фото,
много воздуха, никаких наклеек, каракулей и 3D-шариков. Каждый 3-й пост — оранжевый
(ритм ленты), остальные — тёмные с фото. Шапка и подвал всегда одинаковые."""
from ds import E, plain, has, LOGO, TXT, WA, WA_ICO, DM_ICO, doc
import re

OR = "#FF8A1F"
INK = "#0B0F17"

RUBRIC = {
    "ru": {"useful": "Советы", "life": "Студенческая жизнь", "expert": "Экспертно", "promo": "Услуги", "case": "Ситуация"},
    "kk": {"useful": "Кеңестер", "life": "Студент өмірі", "expert": "Сарапшы", "promo": "Қызметтер", "case": "Жағдай"},
}

CSS = f"""
body{{background:{INK}}}
.frame{{position:absolute;inset:36px;border:1.5px solid rgba(255,255,255,.07);border-radius:28px;pointer-events:none;z-index:45}}
.glowtr{{position:absolute;right:-260px;top:-260px;width:760px;height:760px;border-radius:50%;background:radial-gradient(circle,rgba(255,138,31,.20),transparent 65%)}}
.sh{{position:absolute;left:84px;right:84px;top:84px;display:flex;justify-content:space-between;align-items:center;z-index:30}}
.lg{{display:flex;align-items:center;gap:14px;font:800 26px Mont;letter-spacing:.22em;color:#fff}}
.lg svg{{width:46px;height:46px}}
.no{{font:600 22px Mont;letter-spacing:.2em;color:rgba(255,255,255,.45)}}
.sf{{position:absolute;left:84px;right:84px;bottom:80px;display:flex;justify-content:space-between;align-items:center;
 font:700 22px Mont;letter-spacing:.2em;text-transform:uppercase;color:rgba(255,255,255,.5);z-index:30}}
.sf .ln{{flex:1;height:1.5px;background:rgba(255,255,255,.14);margin:0 26px}}
.rub{{display:inline-flex;align-items:center;gap:12px;font:700 22px Mont;letter-spacing:.2em;text-transform:uppercase;color:{OR}}}
.rub::before{{content:"";width:34px;height:3px;background:{OR}}}
h1{{font:800 88px/1.04 Mont;letter-spacing:-.03em;color:#fff}}
h1 .hl,h2 .hl{{color:{OR}}}
h2{{font:800 70px/1.08 Mont;letter-spacing:-.025em;color:#fff}}
.sub{{font:400 36px/1.45 Fira;color:rgba(230,236,245,.72)}}
p.body{{font:400 38px/1.5 Fira;color:rgba(230,236,245,.78)}}
.ph{{position:absolute;border-radius:26px;overflow:hidden;background-size:cover;background-position:center;
 filter:saturate(.9) contrast(1.05);box-shadow:0 40px 80px rgba(0,0,0,.45)}}
.ph::after{{content:"";position:absolute;inset:0;background:linear-gradient(180deg,transparent 55%,rgba(11,15,23,.55))}}
.num{{font:900 150px/1 Mont;letter-spacing:-.04em;color:transparent;-webkit-text-stroke:3px {OR}}}
.li{{display:flex;gap:24px;align-items:baseline;margin-top:26px;font:500 38px/1.35 Fira;color:#fff}}
.li b{{flex:none;width:14px;height:14px;background:{OR};transform:translateY(-6px)}}
.tip{{margin-top:40px;padding-top:30px;border-top:1.5px solid rgba(255,255,255,.12);font:500 32px/1.4 Fira;color:rgba(230,236,245,.65)}}
.tip i{{font-style:normal;color:{OR};font-weight:700}}
.btn{{display:inline-flex;align-items:center;gap:16px;font:700 32px Fira;padding:24px 38px;border-radius:999px}}
.btn .i{{width:34px;height:34px}}
.b1{{background:{OR};color:#130a00}}.b2{{border:1.5px solid rgba(255,255,255,.25);color:#fff}}
/* оранжевая версия */
.orng body,body.orng{{background:{OR}}}
body.orng .frame{{border-color:rgba(0,0,0,.12)}}
body.orng .lg,body.orng h1,body.orng h2{{color:#120A02}}
body.orng h1 .hl,body.orng h2 .hl{{color:#fff}}
body.orng .no,body.orng .sf{{color:rgba(18,10,2,.6)}}body.orng .sf .ln{{background:rgba(18,10,2,.2)}}
body.orng .rub{{color:#120A02}}body.orng .rub::before{{background:#120A02}}
body.orng .sub,body.orng p.body{{color:rgba(18,10,2,.78)}}
body.orng .b1{{background:#120A02;color:#fff}}body.orng .b2{{border-color:rgba(18,10,2,.35);color:#120A02}}
body.orng .vig,body.orng .glowtr{{display:none}}
.vig{{opacity:.35}}.noise{{opacity:.18}}
"""


def _mark(t):
    return re.sub(r"\*(.+?)\*", r'<span class="hl">\1</span>', E(t or ""))


def _head(issue, right=None):
    return (f'<div class="sh"><span class="lg">{LOGO}<span>DISSERIO</span></span>'
            f'<span class="no">{right if right is not None else f"№ {issue:03d}"}</span></div>')


def _foot(left, right):
    return f'<div class="sf"><span>{left}</span><span class="ln"></span><span>{right}</span></div>'


def _doc(body, w, h, orange=False):
    html = doc(CSS, '<div class="glowtr"></div>' + body + '<div class="frame"></div>', w, h)
    if orange:
        html = html.replace('<body class="', '<body class="orng ', 1)
    return html


def _btns(lang, center=False):
    t = TXT[lang]
    return (f'<div style="display:flex;gap:18px;flex-wrap:wrap;{"justify-content:center" if center else ""}">'
            f'<span class="btn b1">{DM_ICO}{t["direct"]}</span><span class="btn b2">{WA_ICO}{WA}</span></div>')


def signature(kind, d, lang, w=1080, h=1350, v=0, photo=None, page=0, total=0, issue=1, rubric=None):
    t = TXT[lang]
    tall = h > 1500
    rub = RUBRIC[lang].get(rubric or d.get("category") or "useful", RUBRIC[lang]["useful"])
    top = 84 + (130 if tall else 0)      # безопасная зона сторис
    if kind == "final":
        d = {"title": ("Нужна помощь *с учёбой?*" if lang == "ru" else "Оқуға *көмек керек пе?*"), "sub": t["need_s"]}
    if kind in ("cover", "single", "story", "final"):
        orange = kind == "final" or (not has(photo)) or (issue % 3 == 0 and kind != "story")
        if orange:   # типографская оранжевая обложка — акцент в сетке профиля
            body = (_head(issue) + f'<div class="abs" style="left:84px;right:84px;top:{top + 180}px;bottom:{260 if not tall else 420}px;'
                    f'display:flex;flex-direction:column;justify-content:safe center;overflow:hidden" data-box>'
                    f'<span class="rub">{E(rub)}</span>'
                    f'<h1 data-fit="56" style="font-size:128px;margin-top:34px;max-height:{640 if not tall else 840}px">{_mark(d["title"])}</h1>'
                    + (f'<div class="sub" style="margin-top:34px">{plain(d["sub"])}</div>' if d.get("sub") else "")
                    + (f'<div style="margin-top:46px">{_btns(lang)}</div>' if kind in ("single", "final", "story") else "")
                    + '</div>')
        else:        # тёмная обложка с фото
            ph_h = 570 if not tall else 860
            body = (_head(issue)
                    + f'<div class="ph" style="left:84px;right:84px;top:{top + 90}px;height:{ph_h}px;background-image:url(\'file://{photo}\')"></div>'
                    + f'<div class="abs" style="left:84px;right:84px;top:{top + 90 + ph_h + 54}px;bottom:{170 if not tall else 300}px;overflow:hidden" data-box>'
                    f'<span class="rub">{E(rub)}</span>'
                    f'<h1 data-fit="52" style="font-size:{84 if not tall else 104}px;margin-top:22px;max-height:{280 if not tall else 440}px">{_mark(d["title"])}</h1>'
                    + (f'<div class="sub" data-opt style="margin-top:20px;font-size:{32 if not tall else 38}px">{plain(d["sub"])}</div>' if d.get("sub") and kind != "single" else "")
                    + (f'<div style="margin-top:30px">{_btns(lang)}</div>' if kind in ("single", "story") else "")
                    + '</div>')
        if tall:
            body += f'<div class="sf" style="bottom:230px;justify-content:center"><span>disserio.com</span></div>'
        else:
            body += _foot("disserio.com", f'{t["swipe"]} →' if kind == "cover" else rub)
        return _doc(body, w, h, orange)
    # слайд карусели — всегда тёмный, без карточек
    items = "".join(f'<div class="li"><b></b><span>{plain(x)}</span></div>' for x in (d.get("items") or [])[:4])
    tip = f'<div class="tip" data-opt><i>→</i> {plain(d["tip"])}</div>' if d.get("tip") else ""
    body = (_head(issue, f"{page:02d} / {total:02d}")
            + f'<div class="abs" style="left:84px;right:84px;top:200px;bottom:170px;display:flex;flex-direction:column;justify-content:safe center;overflow:hidden" data-box>'
            f'<div class="num">{page - 1:02d}</div>'
            f'<h2 data-fit="44" style="margin-top:30px;max-height:320px">{_mark(d["h"])}</h2>'
            + (f'<p class="body" data-fit="30" style="margin-top:26px;max-height:380px">{plain(d.get("t", ""))}</p>' if d.get("t") else "")
            + f'{items}{tip}</div>'
            + _foot(E(rub), f'{t["swipe"]} →' if page < total else "disserio.com"))
    return _doc(body, w, h)
