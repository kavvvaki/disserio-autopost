"""DISSERIO — тёмная премиальная дизайн-система v3.
Пять направлений одного бренда (только тёмные фоны, оранжевый — главный акцент):
  tech      — Dark Premium Tech: графит, стекло, оранжевое свечение, тонкие линии (основа)
  cinema    — Cinematic 3D: объёмные объекты, прожектор, отражение пола, глубина (основа)
  digital   — Futuristic Digital: HUD-рамки, интерфейсы, схемы, электрический синий
  editorial — Dark Editorial: огромная типографика, тонкие оранжевые линии, дуотон-фото
  ad        — 3D Commercial: объёмные цифры и цены, сцена со светом, рекламная подача
Фото всегда тонируются в фирменные цвета (дуотон), поэтому лента выглядит цельной.
Без фото вместо него рисуется объёмная 3D-композиция."""
import html, os, re

HERE = os.path.dirname(os.path.abspath(__file__))
FONTS = "file://" + os.path.join(HERE, "assets", "fonts")
E = html.escape
OR, OR2, BLUE, TEAL, SILVER = "#FF8A1F", "#FFB15C", "#4964FF", "#147568", "#C9D1DC"
WA = "+7 776 620 29 09"

TXT = {
    "ru": {"swipe": "Листай", "direct": "Пиши в Direct", "need": "Нужна помощь с учёбой?", "need_s": "Пришлите задание — подскажем сроки и стоимость",
           "save": "Сохрани", "useful": "Полезное", "case": "Типичная ситуация", "case_note": "Пример из практики, без личных данных",
           "sit": "Ситуация", "did": "Что сделали", "res": "Результат", "answer": "Ответь в Direct", "step": "Шаг", "issue": "Выпуск"},
    "kk": {"swipe": "Парақта", "direct": "Direct-ке жаз", "need": "Оқуға көмек керек пе?", "need_s": "Тапсырманы жіберіңіз — мерзімі мен бағасын айтамыз",
           "save": "Сақтап қой", "useful": "Пайдалы", "case": "Жиі кездесетін жағдай", "case_note": "Тәжірибеден мысал, жеке деректерсіз",
           "sit": "Жағдай", "did": "Не істедік", "res": "Нәтиже", "answer": "Direct-ке жауап бер", "step": "Қадам", "issue": "Шығарылым"},
}

LOGO = ('<svg viewBox="0 0 48 48"><defs><linearGradient id="lg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1d8f80"/>'
        '<stop offset="1" stop-color="#0b1626"/></linearGradient></defs><rect width="48" height="48" rx="13" fill="url(#lg)"/>'
        '<path d="M13 10.5h11.2C33 10.5 39 16.2 39 24s-6 13.5-14.8 13.5H13z" fill="#fff"/>'
        '<path d="M18.6 16v16h5.4c5.6 0 9.1-3.3 9.1-8s-3.5-8-9.1-8z" fill="#0b1626"/><path d="M24.6 18.2l4.2 5.8-4.2 5.8-2.3-5.8z" fill="#FF8A1F"/></svg>')
WA_ICO = ('<svg viewBox="0 0 24 24" class="i" style="color:#25D366"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm4.5 12.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.9c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.3 2.2 2.2 0 0 0 .1-1.3c0-.1-.2-.2-.5-.3z"/></svg>')
DM_ICO = '<svg viewBox="0 0 24 24" class="i"><path fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" d="M22 3 2 10.5l7.5 3L12.5 21zM9.5 13.5 22 3"/></svg>'

NOISE = ("url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'>"
         "<feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/></filter>"
         "<rect width='100%' height='100%' filter='url(%23n)' opacity='.55'/></svg>\")")

BASE = f"""
@font-face{{font-family:Fira;src:url({FONTS}/FiraSans-Light.ttf);font-weight:300}}
@font-face{{font-family:Fira;src:url({FONTS}/FiraSans-Regular.ttf);font-weight:400}}
@font-face{{font-family:Fira;src:url({FONTS}/FiraSans-Medium.ttf);font-weight:500}}
@font-face{{font-family:Fira;src:url({FONTS}/FiraSans-SemiBold.ttf);font-weight:600}}
@font-face{{font-family:Fira;src:url({FONTS}/FiraSans-Bold.ttf);font-weight:700}}
@font-face{{font-family:Fira;src:url({FONTS}/FiraSans-ExtraBold.ttf);font-weight:800}}
@font-face{{font-family:Fira;src:url({FONTS}/FiraSans-Black.ttf);font-weight:900}}
@font-face{{font-family:Serif;src:url({FONTS}/Bitter.ttf);font-weight:100 900}}
@font-face{{font-family:Serif;src:url({FONTS}/Bitter-Italic.ttf);font-weight:100 900;font-style:italic}}
@font-face{{font-family:Mont;src:url({FONTS}/Montserrat.ttf);font-weight:100 900}}
@font-face{{font-family:Emo;src:url({FONTS}/NotoColorEmoji.ttf)}}
*{{margin:0;padding:0;box-sizing:border-box}}
html,body{{width:var(--w);height:var(--h);overflow:hidden}}
body{{font-family:Fira,Emo,sans-serif;-webkit-font-smoothing:antialiased;position:relative;background:#06090F;color:#fff}}
.abs{{position:absolute}}
.i{{width:1.05em;height:1.05em;flex:none}}
.noise{{position:absolute;inset:0;background-image:{NOISE};mix-blend-mode:overlay;opacity:.35;pointer-events:none;z-index:50}}
.vig{{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 40%,transparent 40%,rgba(0,0,0,.65) 100%);z-index:40;pointer-events:none}}
.glow{{position:absolute;border-radius:50%;filter:blur(110px);pointer-events:none}}
.brand{{display:inline-flex;align-items:center;gap:14px;font:800 28px Mont;letter-spacing:.14em;color:#fff}}
.brand svg{{width:52px;height:52px;filter:drop-shadow(0 6px 18px rgba(255,138,31,.25))}}.brand i{{font-style:normal;color:{OR}}}
.glass{{background:linear-gradient(160deg,rgba(255,255,255,.10),rgba(255,255,255,.03));border:1px solid rgba(255,255,255,.14);
 box-shadow:0 40px 90px rgba(0,0,0,.55),inset 0 1px 0 rgba(255,255,255,.18);backdrop-filter:blur(22px);-webkit-backdrop-filter:blur(22px)}}
.pill{{display:inline-flex;align-items:center;gap:12px;font:700 26px Mont;letter-spacing:.14em;text-transform:uppercase;padding:13px 24px;border-radius:999px}}
.pill.or{{background:rgba(255,138,31,.14);border:1px solid rgba(255,138,31,.55);color:{OR2}}}
.pill.or::before{{content:"";width:12px;height:12px;border-radius:50%;background:{OR};box-shadow:0 0 14px {OR}}}
.hl{{color:{OR};text-shadow:0 0 40px rgba(255,138,31,.45)}}
.cta{{display:flex;gap:16px;flex-wrap:wrap}}
.cta span{{display:inline-flex;align-items:center;gap:14px;font:700 30px Fira;padding:20px 30px;border-radius:999px}}
.cta .dm{{background:linear-gradient(180deg,#ffa246,{OR});color:#1a0c00;box-shadow:0 14px 40px rgba(255,138,31,.45),inset 0 1px 0 rgba(255,255,255,.5)}}
.cta .wa{{background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.2);color:#fff}}
.photo{{position:absolute;background-size:cover;background-position:center;filter:grayscale(1) contrast(1.15) brightness(.72)}}
.tone{{position:absolute;mix-blend-mode:color;background:linear-gradient(160deg,{BLUE} 0%,#0b1626 45%,{OR} 120%);opacity:.85}}
.tone2{{position:absolute;mix-blend-mode:soft-light;background:radial-gradient(circle at 70% 20%,rgba(255,138,31,.6),transparent 60%)}}
[data-fit]{{overflow:visible}}
.card{{overflow:hidden}}
.tall .hdr,.tall .top{{top:200px!important}}
.sphere{{position:absolute;border-radius:50%;background:radial-gradient(circle at 32% 28%,#fff3e6 0%,#ffc58a 8%,{OR} 30%,#b04a00 62%,#2a1000 92%);
 box-shadow:0 60px 120px rgba(255,138,31,.25),inset -30px -40px 80px rgba(0,0,0,.55)}}
.sphere.blue{{background:radial-gradient(circle at 32% 28%,#eef1ff 0%,#9aa9ff 10%,{BLUE} 34%,#1a2785 66%,#05081e 94%);box-shadow:0 60px 120px rgba(73,100,255,.25),inset -30px -40px 80px rgba(0,0,0,.55)}}
.sphere.chrome{{background:radial-gradient(circle at 32% 26%,#fff 0%,#dfe5ee 12%,#8c96a6 38%,#2c323d 70%,#0b0e14 95%)}}
.ring{{position:absolute;border-radius:50%;border:26px solid transparent;
 background:conic-gradient(from 210deg,#3a1a00,{OR},#ffe0bf,{OR},#3a1a00,#1a0d00,#3a1a00) border-box;
 -webkit-mask:linear-gradient(#000 0 0) padding-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude;
 filter:drop-shadow(0 0 30px rgba(255,138,31,.35))}}
.floor{{position:absolute;left:-10%;right:-10%;height:420px;background:radial-gradient(ellipse at 50% 0%,rgba(255,138,31,.22),transparent 60%);transform:perspective(600px) rotateX(70deg)}}
.beam{{position:absolute;width:900px;height:1400px;background:conic-gradient(from 165deg at 50% 0%,transparent 0deg,rgba(255,200,150,.10) 15deg,rgba(255,200,150,.18) 30deg,rgba(255,200,150,.10) 45deg,transparent 60deg);filter:blur(10px)}}
"""

FIT_JS = """<script>
document.fonts.ready.then(()=>{
 // 1) каждый заголовок/абзац уменьшаем, пока не влезет в свою высоту (без обрезки букв)
 document.querySelectorAll('[data-fit]').forEach(el=>{
   const cs=getComputedStyle(el);let s=parseFloat(cs.fontSize);const min=+el.dataset.fit||26;
   const mh=parseFloat(cs.maxHeight);const lim=()=>isNaN(mh)?el.clientHeight:mh;
   const over=()=>el.scrollHeight>lim()+4||el.scrollWidth>el.clientWidth+4;
   while(over()&&s>min){s-=2;el.style.fontSize=s+'px';}
   if(over()){window.__overflow=(window.__overflow||0)+1;}
 });
 // 2) карточка целиком: если всё вместе не влезает — пропорционально уменьшаем,
 //    затем убираем второстепенное (подсказку, абзац), но никогда не обрезаем текст
 document.querySelectorAll('.card,[data-box]').forEach(box=>{
   const over=()=>box.scrollHeight>box.clientHeight+2;
   if(!over())return;
   const els=[...box.querySelectorAll('h1,h2,p,.chk,.sub,[data-opt],.badge')];
   const base=els.map(e=>parseFloat(getComputedStyle(e).fontSize));
   let k=1;
   while(over()&&k>0.72){k-=0.03;els.forEach((e,i)=>{e.style.fontSize=(base[i]*k)+'px';e.style.maxHeight='none';});}
   for(const e of box.querySelectorAll('[data-opt]')){if(!over())break;e.style.display='none';}
   if(over()){window.__overflow=(window.__overflow||0)+1;}
 });
 document.body.dataset.ready=1;
});
</script>"""


def mark(t):
    return re.sub(r"\*(.+?)\*", r'<span class="hl">\1</span>', E(t or ""))


def plain(t):
    return E((t or "").replace("*", ""))


def doc(css, body, w, h):
    return (f'<!doctype html><html><head><meta charset="utf-8"><style>:root{{--w:{w}px;--h:{h}px}}{BASE}{css}</style></head>'
            f'<body class="{"tall" if h > 1500 else ""}">{body}<div class="vig"></div><div class="noise"></div>{FIT_JS}</body></html>')


def brand():
    return f'<span class="brand">{LOGO}<span>DISSER<i>IO</i></span></span>'


def cta(lang):
    return f'<div class="cta"><span class="dm">{DM_ICO}{TXT[lang]["direct"]}</span><span class="wa">{WA_ICO}{WA}</span></div>'


def has(photo):
    return bool(photo and os.path.exists(photo))


def photo_block(photo, style):
    """Тонированное фото (дуотон) в заданной области."""
    return (f'<div class="photo" style="{style};background-image:url(\'file://{photo}\')"></div>'
            f'<div class="tone" style="{style}"></div><div class="tone2" style="{style}"></div>')


def objects3d(v, x, y, scale=1.0):
    """Объёмная композиция: сфера + кольцо + маленькая сфера (вариант v)."""
    s = scale
    comps = [
        f'<div class="ring" style="left:{x - 40 * s}px;top:{y + 60 * s}px;width:{520 * s}px;height:{520 * s}px;transform:perspective(900px) rotateX(64deg) rotateZ(-18deg)"></div>'
        f'<div class="sphere" style="left:{x + 80 * s}px;top:{y}px;width:{300 * s}px;height:{300 * s}px"></div>'
        f'<div class="sphere blue" style="left:{x + 400 * s}px;top:{y + 300 * s}px;width:{90 * s}px;height:{90 * s}px"></div>',
        f'<div class="sphere chrome" style="left:{x}px;top:{y + 40 * s}px;width:{230 * s}px;height:{230 * s}px"></div>'
        f'<div class="sphere" style="left:{x + 200 * s}px;top:{y - 20 * s}px;width:{340 * s}px;height:{340 * s}px"></div>'
        f'<div class="ring" style="left:{x + 120 * s}px;top:{y + 170 * s}px;width:{420 * s}px;height:{420 * s}px;border-width:{18 * s}px;transform:perspective(900px) rotateX(70deg) rotateZ(20deg)"></div>',
        f'<div class="ring" style="left:{x + 60 * s}px;top:{y}px;width:{420 * s}px;height:{420 * s}px;border-width:{34 * s}px;transform:perspective(900px) rotateY(55deg) rotateZ(10deg)"></div>'
        f'<div class="sphere blue" style="left:{x + 330 * s}px;top:{y + 70 * s}px;width:{150 * s}px;height:{150 * s}px"></div>'
        f'<div class="sphere" style="left:{x}px;top:{y + 300 * s}px;width:{120 * s}px;height:{120 * s}px"></div>',
    ]
    return comps[v % len(comps)]


def visual(photo, v, area, x, y, scale=1.0):
    return photo_block(photo, area) if has(photo) else objects3d(v, x, y, scale)


def head(lang, right=""):
    return (f'<div class="abs hdr" style="left:72px;right:72px;top:64px;display:flex;justify-content:space-between;align-items:center;z-index:30">'
            f'{brand()}<span style="font:700 22px Mont;letter-spacing:.24em;text-transform:uppercase;color:rgba(255,255,255,.55)">{right}</span></div>')


def foot(left, right):
    return (f'<div class="abs" style="left:72px;right:72px;bottom:56px;display:flex;justify-content:space-between;align-items:center;'
            f'font:700 24px Mont;letter-spacing:.16em;text-transform:uppercase;color:rgba(255,255,255,.6);z-index:30">'
            f'<span>{left}</span><span>{right}</span></div>')


def dots(page, total):
    return "".join(f'<b style="display:inline-block;width:{34 if i == page else 12}px;height:12px;border-radius:12px;margin-left:8px;'
                   f'background:{OR if i == page else "rgba(255,255,255,.25)"}"></b>' for i in range(1, total + 1))


# =====================================================================  1. DARK PREMIUM TECH (основа)
TECH = f"""
body{{background:radial-gradient(ellipse at 50% -10%,#1a2232 0%,#0a0f18 45%,#05070c 100%)}}
.lines{{position:absolute;inset:0;background-image:linear-gradient(rgba(255,255,255,.045) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.045) 1px,transparent 1px);
 background-size:90px 90px;-webkit-mask-image:radial-gradient(ellipse at 50% 30%,#000 20%,transparent 75%)}}
h1{{font:900 108px/1.0 Mont;letter-spacing:-.045em}}
.sub{{font:400 38px/1.42 Fira;color:{SILVER}}}
h2{{font:800 78px/1.05 Mont;letter-spacing:-.035em}}
p.body{{font:400 42px/1.48 Fira;color:{SILVER}}}
.n{{font:900 34px Mont;width:84px;height:84px;border-radius:24px;display:grid;place-items:center;color:#1a0c00;
 background:linear-gradient(180deg,#ffb15c,{OR});box-shadow:0 18px 40px rgba(255,138,31,.45),inset 0 1px 0 rgba(255,255,255,.6)}}
.tip{{display:flex;gap:18px;align-items:flex-start;margin-top:34px;padding:26px 30px;border-radius:24px;background:rgba(255,138,31,.08);border:1px solid rgba(255,138,31,.35);font:500 34px/1.4 Fira;color:#ffd9b3}}
.edge{{position:absolute;height:2px;background:linear-gradient(90deg,transparent,{OR},transparent)}}
"""


def tech(kind, d, lang, w=1080, h=1350, v=0, photo=None, page=0, total=0, issue=1):
    t = TXT[lang]
    tall = h > 1500
    bg = (f'<div class="lines"></div><div class="glow" style="width:820px;height:520px;left:130px;top:-260px;background:{OR};opacity:.32"></div>'
          f'<div class="glow" style="width:600px;height:600px;right:-260px;bottom:-200px;background:{BLUE};opacity:.22"></div>')
    if kind in ("cover", "single", "story", "final"):
        if kind == "final":
            d = {"kicker": "disserio.com", "title": t["need"], "sub": t["need_s"]}
        vis_h = 560 if not tall else 820
        vis = visual(photo, v, f"left:72px;right:72px;top:170px;height:{vis_h}px;border-radius:36px", 260, 230 if not tall else 360, 1.0 if not tall else 1.15)
        card_top = 170 + vis_h - 120
        body = (f'{bg}{head(lang, d.get("kicker", ""))}{vis}'
                f'<div class="abs glass" style="left:72px;right:72px;top:{card_top}px;bottom:{170 if kind != "story" else 330}px;border-radius:40px;padding:50px 54px;z-index:20;display:flex;flex-direction:column;justify-content:safe center;overflow:hidden" data-box>'
                f'<span class="pill or" style="align-self:flex-start">{E(d.get("kicker", t["useful"]))}</span>'
                f'<h1 data-fit="52" style="max-height:{330 if not tall else 420}px;margin-top:26px">{mark(d["title"])}</h1>'
                + (f'<div class="sub" style="margin-top:20px">{plain(d["sub"])}</div>' if d.get("sub") else "")
                + (f'<div style="margin-top:30px">{cta(lang)}</div>' if kind in ("single", "final") else "") + '</div>'
                f'<div class="edge" style="left:200px;right:200px;top:{card_top}px;z-index:21"></div>')
        if kind == "story":
            body += (f'<div class="abs" style="left:72px;right:72px;bottom:200px;z-index:25">'
                     f'<div class="cta" style="justify-content:center"><span class="dm" style="font-size:38px;padding:30px 50px;width:100%;justify-content:center">{DM_ICO}{t["direct"]}</span></div></div>')
        else:
            body += foot("disserio.com", f'{t["swipe"]} →' if kind == "cover" else "")
        return doc(TECH, body, w, h)
    # slide
    tip = f'<div class="tip">💡<span>{plain(d["tip"])}</span></div>' if d.get("tip") else ""
    items = ""
    if d.get("items"):
        items = "".join(f'<div style="display:flex;gap:22px;align-items:center;margin-top:26px;font:500 40px/1.35 Fira;color:#e6ebf2">'
                        f'<span style="flex:none;width:16px;height:16px;border-radius:50%;background:{OR};box-shadow:0 0 16px {OR}"></span>{plain(x)}</div>' for x in d["items"][:5])
    body = (f'{bg}{head(lang, t["step"] + f" {page - 1:02d}")}'
            f'<div class="abs glass" style="left:72px;right:72px;top:190px;bottom:160px;border-radius:44px;padding:60px 58px;display:flex;flex-direction:column;justify-content:safe center;overflow:hidden" data-box>'
            f'<div class="n">{page - 1:02d}</div><h2 data-fit="44" style="max-height:290px;margin-top:36px">{mark(d["h"])}</h2>'
            + (f'<p class="body" data-fit="30" style="max-height:360px;margin-top:24px">{plain(d.get("t", ""))}</p>' if d.get("t") else "")
            + f'{items}{tip}</div><div class="edge" style="left:220px;right:220px;top:190px"></div>'
            + foot(f'{page}/{total}', f'<span style="display:inline-flex;align-items:center">{t["swipe"]}&nbsp;{dots(page, total)}</span>'))
    return doc(TECH, body, w, h)


# =====================================================================  2. CINEMATIC 3D (основа)
CINE = f"""
body{{background:radial-gradient(ellipse at 50% 30%,#141b29 0%,#07090f 60%,#030407 100%)}}
h1{{font:900 112px/0.98 Mont;letter-spacing:-.05em;text-shadow:0 10px 40px rgba(0,0,0,.6)}}
.sub{{font:400 38px/1.42 Fira;color:{SILVER}}}
h2{{font:900 84px/1.0 Mont;letter-spacing:-.04em}}
p.body{{font:400 42px/1.48 Fira;color:{SILVER}}}
.big{{font:900 380px/0.8 Mont;letter-spacing:-.06em;background:linear-gradient(180deg,#fff 0%,#c9d1dc 45%,#4a5160 100%);-webkit-background-clip:text;color:transparent;
 filter:drop-shadow(0 30px 40px rgba(0,0,0,.6))}}
"""


def cinema(kind, d, lang, w=1080, h=1350, v=0, photo=None, page=0, total=0, issue=1):
    t = TXT[lang]
    tall = h > 1500
    stage = (f'<div class="beam" style="left:90px;top:-120px"></div>'
             f'<div class="floor" style="top:{(760 if not tall else 1180)}px"></div>'
             f'<div class="glow" style="width:700px;height:400px;left:190px;top:{(560 if not tall else 900)}px;background:{OR};opacity:.25"></div>')
    if kind in ("cover", "single", "story", "final"):
        if kind == "final":
            d = {"kicker": "disserio.com", "title": t["need"], "sub": t["need_s"]}
        if has(photo):
            vis = photo_block(photo, f"left:0;right:0;top:0;height:{900 if not tall else 1300}px;-webkit-mask-image:linear-gradient(#000 55%,transparent)")
        else:
            vis = stage + objects3d(v, 250, 230 if not tall else 420, 1.15 if not tall else 1.35)
        body = (f'{vis}{head(lang, d.get("kicker", ""))}'
                f'<div class="abs" style="left:72px;right:72px;bottom:{(190 if kind != "story" else 360)}px;z-index:20">'
                f'<span class="pill or">{E(d.get("kicker", t["useful"]))}</span>'
                f'<h1 data-fit="54" style="max-height:{340 if not tall else 460}px;margin-top:28px">{mark(d["title"])}</h1>'
                + (f'<div class="sub" style="margin-top:22px">{plain(d["sub"])}</div>' if d.get("sub") else "")
                + (f'<div style="margin-top:34px">{cta(lang)}</div>' if kind in ("single", "final") else "") + '</div>')
        if kind == "story":
            body += (f'<div class="abs" style="left:72px;right:72px;bottom:200px;z-index:25"><div class="cta">'
                     f'<span class="dm" style="font-size:38px;padding:30px 50px;width:100%;justify-content:center">{DM_ICO}{t["direct"]}</span></div></div>')
        else:
            body += foot("disserio.com", f'{t["swipe"]} →' if kind == "cover" else "")
        return doc(CINE, body, w, h)
    body = (f'{stage}{objects3d(v + page, 560, 170, 0.75)}{head(lang, "")}'
            f'<div class="abs" style="left:72px;top:150px"><div class="big">{page - 1:02d}</div></div>'
            f'<div class="abs" style="left:72px;right:72px;bottom:170px;z-index:20">'
            f'<h2 data-fit="44" style="max-height:280px">{mark(d["h"])}</h2>'
            + (f'<p class="body" data-fit="30" style="max-height:330px;margin-top:24px">{plain(d.get("t", ""))}</p>' if d.get("t") else "")
            + '</div>' + foot(f'{page}/{total}', f'<span style="display:inline-flex;align-items:center">{t["swipe"]}&nbsp;{dots(page, total)}</span>'))
    return doc(CINE, body, w, h)


# =====================================================================  3. FUTURISTIC DIGITAL
DIG = f"""
body{{background:linear-gradient(180deg,#070c18,#0a1222 60%,#060a12)}}
.grid{{position:absolute;inset:0;background-image:linear-gradient(rgba(73,100,255,.13) 1px,transparent 1px),linear-gradient(90deg,rgba(73,100,255,.13) 1px,transparent 1px);background-size:60px 60px;
 -webkit-mask-image:linear-gradient(180deg,transparent,#000 25%,#000 70%,transparent)}}
.hud{{position:absolute;width:70px;height:70px;border:4px solid {OR}}}
h1{{font:800 102px/1.02 Mont;letter-spacing:-.04em}}
h1 .hl{{color:transparent;background:linear-gradient(90deg,{OR},#ffc68a);-webkit-background-clip:text;text-shadow:none}}
.win{{background:rgba(12,20,38,.78);border:1px solid rgba(110,135,255,.35);border-radius:28px;box-shadow:0 30px 80px rgba(0,0,0,.5),0 0 0 1px rgba(255,255,255,.03) inset}}
.bar{{display:flex;gap:10px;align-items:center;padding:20px 26px;border-bottom:1px solid rgba(110,135,255,.22)}}
.bar i{{width:15px;height:15px;border-radius:50%;background:#ff5f57}}.bar i:nth-child(2){{background:#febc2e}}.bar i:nth-child(3){{background:#28c840}}
.bar span{{margin-left:14px;font:600 21px Mont;letter-spacing:.16em;color:#8fa2ff;text-transform:uppercase}}
.prompt{{font:500 32px/1.5 Fira;color:#c9d6ff}}.prompt b{{color:{OR}}}
.sub{{font:400 36px/1.42 Fira;color:#aebbe0}}
h2{{font:800 76px/1.06 Mont;letter-spacing:-.03em}}
p.body{{font:400 40px/1.46 Fira;color:#c4cfeb}}
.node{{display:flex;gap:24px;align-items:flex-start;position:relative;padding-bottom:34px}}
.node .dot{{flex:none;width:60px;height:60px;border-radius:18px;background:linear-gradient(180deg,#6e83ff,{BLUE});display:grid;place-items:center;font:800 28px Mont;box-shadow:0 0 30px rgba(73,100,255,.55)}}
.node:not(:last-child)::after{{content:"";position:absolute;left:29px;top:64px;bottom:4px;width:2px;background:linear-gradient({BLUE},transparent)}}
.node span{{font:500 38px/1.35 Fira;color:#e2e8fb;padding-top:8px}}
"""

NET = ('<svg viewBox="0 0 400 400" style="position:absolute;{pos}"><g stroke="#4964FF" stroke-opacity=".6" stroke-width="2" fill="none">'
       '<path d="M60 80 L200 140 L340 70 M200 140 L170 280 L320 300 M170 280 L60 330 M200 140 L320 300"/></g>'
       '<g fill="#0a1222" stroke="#8fa2ff" stroke-width="4"><circle cx="60" cy="80" r="14"/><circle cx="200" cy="140" r="22"/>'
       '<circle cx="340" cy="70" r="12"/><circle cx="170" cy="280" r="16"/><circle cx="320" cy="300" r="14"/><circle cx="60" cy="330" r="10"/></g>'
       '<circle cx="200" cy="140" r="8" fill="#FF8A1F"/></svg>')


def _hud(w, h):
    return (f'<div class="hud" style="left:40px;top:40px;border-right:0;border-bottom:0"></div><div class="hud" style="right:40px;top:40px;border-left:0;border-bottom:0"></div>'
            f'<div class="hud" style="left:40px;bottom:40px;border-right:0;border-top:0"></div><div class="hud" style="right:40px;bottom:40px;border-left:0;border-top:0"></div>')


def digital(kind, d, lang, w=1080, h=1350, v=0, photo=None, page=0, total=0, issue=1):
    t = TXT[lang]
    tall = h > 1500
    bg = (f'<div class="grid"></div><div class="glow" style="width:700px;height:700px;left:-260px;top:-200px;background:{BLUE};opacity:.4"></div>'
          f'<div class="glow" style="width:520px;height:520px;right:-180px;bottom:-160px;background:{OR};opacity:.25"></div>{_hud(w, h)}')
    if kind in ("cover", "single", "story", "final"):
        if kind == "final":
            d = {"kicker": "disserio.com", "title": t["need"], "sub": t["need_s"]}
        prompt = d.get("prompt") or d.get("sub") or ""
        net = NET.format(pos=f"right:60px;top:{170 if not tall else 300}px;width:360px;height:360px")
        if tall:
            net += '<div class="sphere blue" style="left:360px;top:760px;width:300px;height:300px"></div><div class="sphere" style="left:640px;top:930px;width:110px;height:110px"></div>'

        body = (f'{bg}{head(lang, d.get("kicker", ""))}{net}'
                f'<div class="abs" style="left:72px;right:72px;top:{(250 if not tall else 420)}px;z-index:20">'
                f'<h1 data-fit="54" style="max-height:{430 if not tall else 560}px;padding-right:330px">{mark(d["title"])}</h1></div>'
                f'<div class="abs win" style="left:72px;right:72px;{"bottom:200px" if not tall else "top:1160px"};z-index:20">'
                f'<div class="bar"><i></i><i></i><i></i><span>disserio · ai</span></div>'
                f'<div style="padding:30px 36px"><div class="prompt"><b>&gt;</b> {E(prompt)}</div>'
                + (f'<div style="margin-top:28px">{cta(lang)}</div>' if kind in ("single", "final") else "") + '</div></div>')
        if kind == "story":
            body += (f'<div class="abs" style="left:72px;right:72px;bottom:220px;z-index:25"><div class="cta">'
                     f'<span class="dm" style="font-size:38px;padding:30px 50px;width:100%;justify-content:center">{t["answer"]} ↗</span></div></div>')
        else:
            body += foot("disserio.com", f'{t["swipe"]} →' if kind == "cover" else "")
        return doc(DIG, body, w, h)
    items = d.get("items")
    if items:
        nodes = "".join(f'<div class="node"><div class="dot">{i + 1}</div><span>{plain(x)}</span></div>' for i, x in enumerate(items[:4]))
        inner = f'<h2 data-fit="44" style="max-height:220px">{mark(d["h"])}</h2><div style="margin-top:44px">{nodes}</div>'
    else:
        inner = (f'<h2 data-fit="44" style="max-height:280px">{mark(d["h"])}</h2>'
                 f'<p class="body" data-fit="30" style="max-height:420px;margin-top:26px">{plain(d.get("t", ""))}</p>'
                 + (f'<div class="prompt" style="margin-top:30px"><b>&gt;</b> {plain(d["tip"])}</div>' if d.get("tip") else ""))
    body = (f'{bg}{head(lang, "")}<div class="abs win" style="left:72px;right:72px;top:180px;bottom:160px;display:flex;flex-direction:column">'
            f'<div class="bar"><i></i><i></i><i></i><span>{t["step"]} {page - 1:02d}</span></div>'
            f'<div style="padding:46px 50px;flex:1;display:flex;flex-direction:column;justify-content:safe center;overflow:hidden" data-box>{inner}</div></div>'
            + foot(f'{page}/{total}', f'<span style="display:inline-flex;align-items:center">{t["swipe"]}&nbsp;{dots(page, total)}</span>'))
    return doc(DIG, body, w, h)


# =====================================================================  4. DARK EDITORIAL
EDI = f"""
body{{background:#07080B}}
.rule{{position:absolute;height:2px;background:{OR}}}
.kick{{font:700 24px Mont;letter-spacing:.3em;text-transform:uppercase;color:{OR}}}
h1{{font:900 132px/0.92 Mont;letter-spacing:-.055em;text-transform:uppercase}}
h1 .hl{{color:transparent;-webkit-text-stroke:4px {OR};text-shadow:none}}
.lede{{font:italic 400 44px/1.35 Serif;color:#d9dee6}}
h2{{font:900 92px/0.96 Mont;letter-spacing:-.05em;text-transform:uppercase}}
h2 .hl{{color:{OR}}}
p.body{{font:400 42px/1.5 Fira;color:#c4cbd6}}
.num{{font:900 420px/0.75 Mont;color:transparent;-webkit-text-stroke:3px rgba(255,255,255,.18);letter-spacing:-.06em}}
.quote{{font:italic 500 50px/1.3 Serif;color:#fff;border-left:6px solid {OR};padding-left:34px}}
"""


def editorial(kind, d, lang, w=1080, h=1350, v=0, photo=None, page=0, total=0, issue=1):
    t = TXT[lang]
    tall = h > 1500
    hd = (f'<div class="abs hdr" style="left:72px;right:72px;top:64px;display:flex;justify-content:space-between;align-items:center;z-index:30">'
          f'{brand()}<span class="kick">{t["issue"]} {issue:03d}</span></div><div class="rule" style="left:72px;right:72px;top:{150 if not tall else 286}px"></div>')
    if kind in ("cover", "single", "story", "final"):
        if kind == "final":
            d = {"kicker": "disserio.com", "title": t["need"], "sub": t["need_s"]}
        if has(photo):
            area = (f"left:{540 if v % 2 else 0}px;right:{0 if v % 2 else 540}px;top:150px;bottom:0") if not tall else "left:0;right:0;top:150px;height:900px"
            vis = photo_block(photo, area)
        else:
            vis = (f'<div class="glow" style="width:600px;height:600px;right:-120px;top:120px;background:{OR};opacity:.22"></div>'
                   + objects3d(v, 560 if not tall else 470, 190 if not tall else 260, 0.9))
        body = (f'{vis}{hd}<div class="abs" style="left:72px;right:72px;bottom:{(190 if kind != "story" else 360)}px;z-index:20">'
                f'<div class="kick">{E(d.get("kicker", t["useful"]))}</div>'
                f'<h1 data-fit="60" style="max-height:{500 if not tall else 640}px;margin-top:24px">{mark(d["title"])}</h1>'
                + (f'<div class="lede" style="margin-top:26px">{plain(d["sub"])}</div>' if d.get("sub") else "")
                + (f'<div style="margin-top:34px">{cta(lang)}</div>' if kind in ("single", "final") else "") + '</div>')
        if kind == "story":
            body += (f'<div class="abs" style="left:72px;right:72px;bottom:200px;z-index:25"><div class="cta">'
                     f'<span class="dm" style="font-size:38px;padding:30px 50px;width:100%;justify-content:center">{DM_ICO}{t["direct"]}</span></div></div>')
        else:
            body += f'<div class="rule" style="left:72px;right:72px;bottom:130px"></div>' + foot("disserio.com", f'{t["swipe"]} →' if kind == "cover" else "")
        return doc(EDI, body, w, h)
    if d.get("tip") and v % 2:
        inner = (f'<h2 data-fit="48" style="max-height:300px">{mark(d["h"])}</h2>'
                 f'<div class="quote" style="margin-top:40px">«{plain(d["tip"])}»</div>'
                 + (f'<p class="body" data-fit="30" style="max-height:260px;margin-top:34px">{plain(d.get("t", ""))}</p>' if d.get("t") else ""))
    else:
        inner = (f'<h2 data-fit="48" style="max-height:300px">{mark(d["h"])}</h2>'
                 + (f'<p class="body" data-fit="30" style="max-height:420px;margin-top:30px">{plain(d.get("t", ""))}</p>' if d.get("t") else "")
                 + (f'<div class="quote" style="margin-top:36px;font-size:40px">{plain(d["tip"])}</div>' if d.get("tip") else ""))
    body = (f'{hd}<div class="abs num" style="right:40px;top:170px">{page - 1:02d}</div>'
            f'<div class="abs" style="left:72px;right:72px;top:420px;bottom:180px;display:flex;flex-direction:column;justify-content:flex-end;z-index:20">{inner}</div>'
            f'<div class="rule" style="left:72px;right:72px;bottom:130px"></div>'
            + foot(f'{page}/{total}', f'<span style="display:inline-flex;align-items:center">{t["swipe"]}&nbsp;{dots(page, total)}</span>'))
    return doc(EDI, body, w, h)


# =====================================================================  5. 3D COMMERCIAL ADVERTISING
AD = f"""
body{{background:radial-gradient(ellipse at 50% 35%,#1d1410 0%,#0b0a0c 55%,#040405 100%)}}
.x3d{{font:900 200px/0.9 Mont;letter-spacing:-.05em;color:{OR};
 text-shadow:0 2px 0 #e27300,0 4px 0 #c96600,0 6px 0 #b05900,0 8px 0 #974c00,0 10px 0 #7d3f00,0 12px 0 #643200,0 14px 0 #4b2600,0 40px 60px rgba(0,0,0,.7),0 0 80px rgba(255,138,31,.35)}}
.x3d small{{font-size:.42em;letter-spacing:-.02em}}
h1{{font:900 96px/1.0 Mont;letter-spacing:-.045em}}
.sub{{font:400 38px/1.42 Fira;color:{SILVER}}}
.tag{{display:inline-block;font:800 26px Mont;letter-spacing:.2em;text-transform:uppercase;color:#1a0c00;background:linear-gradient(180deg,#ffb15c,{OR});padding:14px 26px;border-radius:14px;box-shadow:0 14px 30px rgba(255,138,31,.4)}}
.card{{background:linear-gradient(160deg,rgba(255,255,255,.09),rgba(255,255,255,.02));border:1px solid rgba(255,255,255,.14);border-radius:34px;padding:40px 44px}}
.row{{display:flex;gap:24px;padding:20px 0;border-bottom:1px solid rgba(255,255,255,.1)}}.row:last-child{{border-bottom:0}}
.row b{{flex:none;width:210px;font:700 22px Mont;letter-spacing:.16em;text-transform:uppercase;color:{OR2};padding-top:8px}}
.row span{{font:500 34px/1.38 Fira;color:#e6ebf2}}
.note{{font:italic 400 24px Fira;color:rgba(255,255,255,.5)}}
h2{{font:900 80px/1.02 Mont;letter-spacing:-.04em}}
p.body{{font:400 42px/1.48 Fira;color:{SILVER}}}
"""


def ad(kind, d, lang, w=1080, h=1350, v=0, photo=None, page=0, total=0, issue=1):
    t = TXT[lang]
    tall = h > 1500
    stage = (f'<div class="beam" style="left:90px;top:-160px"></div><div class="floor" style="top:{(640 if not tall else 1000)}px"></div>'
             f'<div class="glow" style="width:640px;height:380px;left:220px;top:{(460 if not tall else 800)}px;background:{OR};opacity:.28"></div>')
    if d.get("case"):
        c = d["case"]
        rows = "".join(f'<div class="row"><b>{lab}</b><span>{plain(c.get(k, ""))}</span></div>'
                       for lab, k in ((t["sit"], "situation"), (t["did"], "did"), (t["res"], "result")))
        vis = photo_block(photo, "left:0;right:0;top:0;height:640px;-webkit-mask-image:linear-gradient(#000 50%,transparent)") if has(photo) else stage + objects3d(v, 650, 110, 0.7)
        body = (f'{vis}{head(lang, "")}<div class="abs" style="left:72px;right:72px;top:{(200 if not tall else 360)}px;z-index:20">'
                f'<span class="tag">{t["case"]}</span><h1 data-fit="50" style="font-size:84px;max-height:{260 if not tall else 360}px;margin-top:26px;{"" if has(photo) else "padding-right:400px"}">{mark(d["title"])}</h1></div>'
                f'<div class="abs card glass" style="left:72px;right:72px;bottom:{(150 if not tall else 320)}px;z-index:20">{rows}</div>'
                f'<div class="abs note" style="left:72px;bottom:{(96 if not tall else 270)}px;z-index:20">* {t["case_note"]}</div>')
        return doc(AD, body, w, h)
    if kind in ("cover", "single", "story", "final"):
        if kind == "final":
            d = {"kicker": "disserio.com", "title": t["need"], "sub": t["need_s"]}
        big = ""
        if d.get("price"):
            a, b = (d["price"] + "|").split("|")[:2]
            m = re.match(r"(\D*)([\d\s]+)(.*)", a)
            if m:
                pre, num, suf = m.groups()
                big = (f'<div class="abs" style="left:72px;right:72px;top:{(250 if not tall else 420)}px;text-align:center;z-index:20">'
                       f'<div style="font:700 30px Mont;letter-spacing:.24em;text-transform:uppercase;color:{SILVER}">{E(pre.strip() or b)}</div>'
                       f'<div class="x3d">{E(num.strip())}<small>{E(suf.strip())}</small></div></div>')
        vis = stage + ("" if big else objects3d(v, 250, 210 if not tall else 380, 1.1))
        if has(photo) and not big:
            vis = photo_block(photo, f"left:0;right:0;top:0;height:{820 if not tall else 1200}px;-webkit-mask-image:linear-gradient(#000 55%,transparent)")
        body = (f'{vis}{head(lang, d.get("kicker", ""))}{big}'
                f'<div class="abs" style="left:72px;right:72px;bottom:{(190 if kind != "story" else 360)}px;z-index:20">'
                f'<span class="tag">{E(d.get("kicker", "Disserio"))}</span>'
                f'<h1 data-fit="52" style="max-height:{300 if not tall else 420}px;margin-top:26px">{mark(d["title"])}</h1>'
                + (f'<div class="sub" style="margin-top:20px">{plain(d["sub"])}</div>' if d.get("sub") else "")
                + (f'<div style="margin-top:34px">{cta(lang)}</div>' if kind in ("single", "final") else "") + '</div>')
        if kind == "story":
            body += (f'<div class="abs" style="left:72px;right:72px;bottom:200px;z-index:25"><div class="cta">'
                     f'<span class="dm" style="font-size:38px;padding:30px 50px;width:100%;justify-content:center">{DM_ICO}{t["direct"]}</span></div></div>')
        else:
            body += foot("disserio.com", f'{t["swipe"]} →' if kind == "cover" else "")
        return doc(AD, body, w, h)
    body = (f'{stage}{head(lang, "")}<div class="abs" style="left:72px;right:72px;top:200px;text-align:center"><div class="x3d" style="font-size:300px">{page - 1:02d}</div></div>'
            f'<div class="abs" style="left:72px;right:72px;bottom:170px;z-index:20"><h2 data-fit="44" style="max-height:280px">{mark(d["h"])}</h2>'
            + (f'<p class="body" data-fit="30" style="max-height:330px;margin-top:24px">{plain(d.get("t", ""))}</p>' if d.get("t") else "")
            + '</div>' + foot(f'{page}/{total}', f'<span style="display:inline-flex;align-items:center">{t["swipe"]}&nbsp;{dots(page, total)}</span>'))
    return doc(AD, body, w, h)


# =====================================================================  6. BRAND (как фирменный баннер) — главный стиль
BR = f"""
body{{background:linear-gradient(135deg,#061226 0%,#0b2245 55%,#081a36 100%)}}
.bgrid{{position:absolute;inset:0;background-image:linear-gradient(rgba(90,140,255,.07) 1px,transparent 1px),linear-gradient(90deg,rgba(90,140,255,.07) 1px,transparent 1px);background-size:80px 80px;
 -webkit-mask-image:radial-gradient(ellipse at 30% 40%,#000 30%,transparent 80%)}}
.streak{{position:absolute;width:1400px;height:260px;background:linear-gradient(90deg,transparent,rgba(73,120,255,.18),transparent);transform:rotate(-28deg);filter:blur(30px)}}
.dots{{position:absolute;width:300px;height:180px;background-image:radial-gradient(rgba(255,255,255,.35) 2.5px,transparent 3px);background-size:26px 26px}}
.blob{{position:absolute;border-radius:50%;background:radial-gradient(circle at 40% 40%,rgba(255,165,58,.9),rgba(255,138,31,.35) 55%,transparent 72%);filter:blur(40px);opacity:.6}}
.arc{{position:absolute;border-radius:50%;border:3px solid rgba(255,138,31,.35);pointer-events:none}}
.top{{left:72px;right:72px;top:64px;display:flex;align-items:center;gap:30px;z-index:30}}
.top .sep{{width:2px;height:64px;background:rgba(255,255,255,.25)}}
.top .svc{{font:500 22px Mont;letter-spacing:.08em;text-transform:uppercase;color:rgba(255,255,255,.7);line-height:1.4}}
h1{{font:900 112px/1.1 Mont;letter-spacing:-.035em;color:#fff}}
h1 .hl,h2 .hl{{display:inline;color:#121212;text-shadow:none;background:linear-gradient(180deg,#FFB52E,#FF9A1F);padding:0 .14em;line-height:1;
 box-decoration-break:clone;-webkit-box-decoration-break:clone;border-radius:6px;font-style:italic}}
.scr{{position:absolute;height:40px;color:{OR}}}
.hand{{font:italic 700 46px/1.15 Fira;color:#fff;transform:rotate(-8deg)}}
.sub{{font:500 38px/1.42 Fira;color:#d6e0f0}}
.feat{{display:flex;align-items:center;gap:0;margin-top:44px}}
.feat div{{display:flex;align-items:center;gap:16px;font:500 30px/1.25 Fira;color:#fff;padding-right:28px;margin-right:28px;border-right:2px solid rgba(255,255,255,.25)}}
.feat div:last-child{{border-right:0;margin-right:0;padding-right:0}}
.feat svg{{width:58px;height:58px;color:{OR};flex:none}}
.vis{{position:absolute;background-size:cover;background-position:center}}
.card{{background:linear-gradient(160deg,rgba(255,255,255,.10),rgba(255,255,255,.03));border:1px solid rgba(255,255,255,.16);border-radius:36px;box-shadow:0 30px 80px rgba(0,0,0,.4);backdrop-filter:blur(18px)}}
.badge{{display:inline-grid;place-items:center;min-width:110px;height:110px;padding:0 20px;border-radius:26px;background:linear-gradient(180deg,#FFB52E,{OR});color:#121212;font:900 54px Mont;
 transform:rotate(-4deg);box-shadow:0 18px 40px rgba(255,138,31,.4)}}
h2{{font:900 82px/1.1 Mont;letter-spacing:-.03em}}
p.body{{font:400 42px/1.48 Fira;color:#d6e0f0}}
.chk{{display:flex;gap:22px;align-items:flex-start;margin-top:26px;font:500 40px/1.35 Fira;color:#fff}}
.vig{{opacity:.55}}.noise{{opacity:.22}}
.chk i{{flex:none;width:48px;height:48px;border-radius:14px;background:{OR};display:grid;place-items:center;color:#121212;font:900 30px Mont;font-style:normal;margin-top:2px}}
"""

SCRIBBLE = ('<svg viewBox="0 0 600 40" preserveAspectRatio="none" style="width:100%;height:100%"><path d="M6 26 C 120 8, 260 6, 420 16 S 560 30, 594 18" '
            'fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round"/><path d="M40 34 C 200 22, 380 22, 560 30" fill="none" stroke="currentColor" '
            'stroke-width="4" stroke-linecap="round" opacity=".7"/></svg>')
SPARK = ('<svg viewBox="0 0 80 80" style="position:absolute;{pos};width:80px;height:80px;color:#FF8A1F"><g fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round">'
         '<path d="M10 30 L34 40"/><path d="M22 8 L38 30"/><path d="M8 58 L32 52"/></g></svg>')
ICONS = {
    "bolt": '<svg viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" d="M13 2 4 14h7l-1 8 9-12h-7z"/></svg>',
    "globe": '<svg viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9.5"/><path d="M2.5 12h19M12 2.5c3 3.2 3 15.8 0 19M12 2.5c-3 3.2-3 15.8 0 19"/></g></svg>',
    "shield": '<svg viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 2.5 4 5.5v6c0 5 3.4 8.6 8 10 4.6-1.4 8-5 8-10v-6z"/><path d="m8.5 12 2.5 2.5 4.5-5"/></g></svg>',
    "clock": '<svg viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9.5"/><path d="M12 6.5V12l3.5 2.5"/></g></svg>',
    "chat": '<svg viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" d="M4 5h16v11H9l-5 4z"/></svg>',
}
FEATS = {
    "ru": [("bolt", "Срочно<br>от 24 ч"), ("globe", "RU · KZ<br>· EN"), ("shield", "Конфиден-<br>циально")],
    "kk": [("bolt", "Шұғыл<br>24 сағ."), ("globe", "RU · KZ<br>· EN"), ("shield", "Құпия<br>сақталады")],
}
SVC = {"ru": "Задания · курсовые · дипломы<br>диссертации · статьи · чертежи",
       "kk": "Тапсырмалар · курстық · диплом<br>диссертация · мақала · сызба"}
HAND = {"ru": ["С учёбой всегда проще!", "Сохрани себе!", "Это работает!", "Проверено!"],
        "kk": ["Оқу оңай болады!", "Сақтап қой!", "Бұл жұмыс істейді!"]}


def _br_bg(v, tall):
    a = v % 3
    blobs = [
        '<div class="blob" style="left:-170px;bottom:-170px;width:420px;height:420px"></div><div class="blob" style="right:-140px;top:330px;width:240px;height:400px;border-radius:60% 0 0 60%"></div>',
        '<div class="blob" style="right:-180px;bottom:-200px;width:460px;height:460px"></div><div class="blob" style="left:-120px;top:420px;width:200px;height:300px;border-radius:0 60% 60% 0"></div>',
        '<div class="blob" style="left:-150px;top:-150px;width:340px;height:340px"></div><div class="blob" style="right:-200px;bottom:-140px;width:420px;height:420px"></div>',
    ][a]
    return (f'<div class="bgrid"></div><div class="streak" style="left:-300px;top:{300 + a * 120}px"></div><div class="streak" style="left:-100px;top:{900 if tall else 760}px;opacity:.6"></div>'
            f'<div class="dots" style="left:{[600, 80, 640][a]}px;top:{[180, 260, 1000 if tall else 980][a]}px"></div>'
            f'<div class="dots" style="left:{[90, 700, 120][a]}px;bottom:{[60, 120, 80][a]}px;width:220px;height:120px"></div>{blobs}'
            f'<div class="arc" style="{["right:-380px;top:440px", "left:-380px;bottom:-320px", "right:-340px;bottom:-360px"][a]};width:620px;height:620px"></div>')


def _br_top(lang):
    return f'<div class="abs top">{brand()}<div class="sep"></div><div class="svc">{SVC[lang]}</div></div>'


def _feats(lang, items=None):
    items = items or FEATS[lang]
    return '<div class="feat">' + "".join(f'<div>{ICONS.get(i, ICONS["bolt"])}<span>{txt}</span></div>' for i, txt in items) + "</div>"


def brand_style(kind, d, lang, w=1080, h=1350, v=0, photo=None, page=0, total=0, issue=1):
    t = TXT[lang]
    tall = h > 1500
    hand = d.get("hand") or HAND[lang][v % len(HAND[lang])]
    if d.get("case"):
        return ad(kind, d, lang, w, h, v, photo, page, total, issue).replace(AD, AD + BR)
    if kind in ("cover", "single", "story", "final"):
        if kind == "final":
            d = {"kicker": "disserio.com", "title": t["need"].replace(" с ", " *с ").replace("?", "?*") if lang == "ru" else "Оқуға *көмек керек пе?*",
                 "sub": t["need_s"]}
        if has(photo):  # реалистичное фото в цвете, плавно растворяется в фоне
            vis = (f'<div class="vis" style="right:0;{"top:0;width:100%;height:" + ("700" if not tall else "1000") + "px" if v % 2 == 0 or tall else "top:0;bottom:0;width:62%"};'
                   f'background-image:url(\'file://{photo}\');-webkit-mask-image:{"linear-gradient(#000 45%,transparent 92%)" if v % 2 == 0 or tall else "linear-gradient(90deg,transparent,#000 45%)"}"></div>'
                   f'<div class="vis" style="inset:0;background:linear-gradient(180deg,rgba(6,18,38,.35),transparent 30%)"></div>')
        else:
            vis = objects3d(v, 660 if v % 2 and not tall else 300, (380 if v % 2 else 250) if not tall else 420, 0.68 if v % 2 and not tall else 1.0)
        title_top = (600 if not tall else 960) if (v % 2 == 0 or tall) else 300
        body = (f'{_br_bg(v, tall)}{vis}{_br_top(lang)}'
                + SPARK.format(pos=f"left:52px;top:{title_top - 70}px")
                + f'<div class="abs" style="left:72px;right:{72 if v % 2 == 0 or tall else 440}px;top:{title_top}px;z-index:20">'
                f'<h1 data-fit="56" style="max-height:{360 if not tall else 470}px">{mark(d["title"])}</h1>'
                f'<div class="scr" style="position:relative;width:70%;margin-top:6px">{SCRIBBLE}</div>'
                + (f'<div class="sub" style="margin-top:18px">{plain(d["sub"])}</div>' if d.get("sub") else "")
                + (f'<div style="margin-top:30px">{cta(lang)}</div>' if kind in ("single", "final") else _feats(lang, d.get("features")) if kind == "cover" and not tall else "")
                + '</div>'
                f'<div class="abs hand" style="right:70px;top:{170 if not tall else 340}px;z-index:25;text-align:right">{E(hand)}'
                f'<div class="scr" style="position:relative;width:300px;margin:4px 0 0 auto">{SCRIBBLE}</div></div>')
        if kind == "story":
            body += (f'<div class="abs" style="left:72px;right:72px;bottom:200px;z-index:25"><div class="cta">'
                     f'<span class="dm" style="font-size:38px;padding:30px 50px;width:100%;justify-content:center">{DM_ICO}{t["direct"]}</span></div>'
                     f'<div style="text-align:center;margin-top:22px;font:600 30px Fira;color:#d6e0f0">WhatsApp {WA} · disserio.com</div></div>')
        else:
            body += foot("disserio.com", f'{t["swipe"]} →' if kind == "cover" else "")
        return doc(BR, body, w, h)
    # slide
    items = ""
    if d.get("items"):
        items = "".join(f'<div class="chk"><i>✓</i><span>{plain(x)}</span></div>' for x in d["items"][:5])
    tip = (f'<div data-opt style="margin-top:34px;display:flex;gap:18px;align-items:center;font:italic 700 36px/1.3 Fira;color:{OR2}">→ {plain(d["tip"])}</div>'
           if d.get("tip") else "")
    body = (f'{_br_bg(v + page, False)}{_br_top(lang)}'
            f'<div class="abs card" style="left:72px;right:72px;top:200px;bottom:160px;padding:56px 58px;display:flex;flex-direction:column;justify-content:safe center;z-index:20">'
            f'<span class="badge" style="align-self:flex-start">{page - 1:02d}</span>'
            f'<h2 data-fit="44" style="max-height:300px;margin-top:40px">{mark(d["h"])}</h2>'
            f'<div class="scr" style="position:relative;width:55%;margin-top:6px">{SCRIBBLE}</div>'
            + (f'<p class="body" data-fit="30" style="max-height:360px;margin-top:18px">{plain(d.get("t", ""))}</p>' if d.get("t") else "")
            + f'{items}{tip}</div>'
            + foot(f'{page}/{total}', f'<span style="display:inline-flex;align-items:center">{t["swipe"]}&nbsp;{dots(page, total)}</span>'))
    return doc(BR, body, w, h)


STYLES = {"brand": brand_style, "tech": tech, "cinema": cinema, "digital": digital, "editorial": editorial, "ad": ad}
# как часто встречается каждый стиль (фирменный — главный)
WEIGHTS = {"brand": 4, "tech": 2, "cinema": 2, "digital": 1, "editorial": 1, "ad": 1}

KEYS = {
    "digital": ["ии", "ai", "chatgpt", "нейросет", "программ", "python", "код", "plc", "плк", "excel", "spss", "статистик", "данн", "аналит", "технолог", "codesys", "жасанды"],
    "ad": ["услуг", "цена", "стоимост", "заказ", "срочн", "скидк", "ситуац", "кейс", "қызмет", "баға"],
    "editorial": ["статья", "scopus", "журнал", "диссертац", "наук", "мақала", "ғылым", "рецензи"],
    "cinema": ["сесси", "защит", "диплом", "экзамен", "дедлайн", "қорғау", "емтихан"],
}


def pick_style(text, history_styles=(), ai_style=None):
    """Стиль по теме (ключевые слова или выбор ИИ), иначе — фирменный с весами; без повторов подряд."""
    import random
    last = list(history_styles)[-2:]
    cand = None
    if ai_style in STYLES:
        cand = ai_style
    else:
        low = (text or "").lower()
        cand = next((k for k, ws in KEYS.items() if any(w in low for w in ws)), None)
    if cand and not (len(last) == 2 and last[0] == last[1] == cand):
        return cand
    pool = [k for k in STYLES if k != (last[-1] if last else None)]
    return random.choices(pool, weights=[WEIGHTS[k] for k in pool])[0]
