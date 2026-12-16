"""Страница заказа 3D / 10D / чертежей на 22 языках (assets/d3.css, assets/3d/*). Вызывается из gen.main()."""
import json, os, re
from html import escape as E
import d3_i18n_a, d3_i18n_b, d3_i18n_c, d3_i18n_d  # noqa: F401
from d3_i18n_core import L, KEYS
from d3_i18n_x import X, XK

LANGS = ["ru", "en", "kk", "zh", "hi", "es", "ar", "fr", "pt", "bn", "ur", "id", "de", "ja", "tr", "vi", "ko", "it", "th", "pl", "fa", "nl"]
NAME = {"ru": "Русский", "en": "English", "kk": "Қазақша", "zh": "中文", "hi": "हिन्दी", "es": "Español", "ar": "العربية", "fr": "Français", "pt": "Português", "bn": "বাংলা", "ur": "اردو", "id": "Indonesia", "de": "Deutsch", "ja": "日本語", "tr": "Türkçe", "vi": "Tiếng Việt", "ko": "한국어", "it": "Italiano", "th": "ไทย", "pl": "Polski", "fa": "فارسی", "nl": "Nederlands"}
RTL = {"ar", "ur", "fa"}
CAT_IC = ["📱", "💻", "🏠", "🤖", "🎧", "🚁", "🪑", "🧙", "💍", "⚙️", "🎮", "🏛️"]
GAL = [("ph17", "c_phone"), ("phduo_open", "c_phone"), ("ph18", "c_phone"), ("phduo_closed", "c_phone")]
STY = [("ph18", "st_real"), ("ph_clay", "st_clay"), ("ph_wire", "st_wire")]


def path(l):
    return "3d/" if l == "ru" else f"{l}/3d/"


def home(l):
    return {"ru": "/", "kk": "/kk/", "en": "/en/"}.get(l, "/en/")


def blog(l):
    return {"ru": "/blog/", "kk": "/kk/blog/", "en": "/en/blog/"}.get(l, "/en/blog/")


def tr(l):
    t = dict(zip(KEYS, L[l]))
    t.update(zip(XK, X[l]))
    return t


GEO = "<script>" + open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "assets", "geo.js"), encoding="utf-8").read() + "</script>"


def page(g, l):
    t = tr(l)
    en = tr("en")
    url = f"{g.BASE}/{path(l)}"
    d = "rtl" if l in RTL else "ltr"
    hl = "".join(f'<link rel="alternate" hreflang="{x}" href="{g.BASE}/{path(x)}">' for x in LANGS) + f'<link rel="alternate" hreflang="x-default" href="{g.BASE}/{path("en")}">'
    langs = "".join(f'<a href="/{path(x)}" hreflang="{x}" lang="{x}"{" aria-current=\"true\"" if x == l else ""}>{NAME[x]}</a>' for x in LANGS)
    cats = "".join(f'<div class="card cat"><i>{CAT_IC[i]}</i><span>{E(t[k])}</span></div>' for i, k in enumerate(KEYS[KEYS.index('c_phone'):KEYS.index('c_arch') + 1]))
    gal = "".join(f'<figure class="fig"><img src="/assets/3d/{n}_s.jpg" width="600" height="450" loading="lazy" alt="{E(t[k])} — 3D"><figcaption>{E(t[k])}</figcaption></figure>' for n, k in GAL)
    sty = "".join(f'<figure class="fig"><img src="/assets/3d/{n}_s.jpg" width="600" height="450" loading="lazy" alt="{E(t[k])}"><figcaption>{E(t[k])}</figcaption></figure>' for n, k in STY)
    lv = "".join(f'<div class="card lv"><b>{E(t[k].split(" ", 1)[0])}</b>{E(t[k].split(" ", 1)[1])}</div>' for k in [f"l{i}" for i in range(1, 9)])
    rows = [("3D Basic", (1, 5, "u_d")), ("4D Motion", (3, 7, "u_d")), ("5D Interactive", (1, 2, "u_w")), ("7D Spatial", (1, 3, "u_w")), ("8D Engineering", (2, 4, "u_w")), ("10D Twin", (3, None, "u_w"))]
    trs = ""
    for i, (nm, (a, b, u)) in enumerate(rows):
        tm = f'{t["from"]} {a} {t[u]}' if b is None else f'{a}–{b} {t[u]}'
        trs += f'<tr><td>{nm}</td><td>{E(t[f"i{i + 1}"])}</td><td>{E(tm)}</td><td>{E(t["price_val"])}</td></tr>'
    fm = "".join(f'<span><b>{c}</b> — {E(t[k])}</span>' for c, k in (((".blend"), "f1"), (".glb", "f2"), (".fbx", "f3"), (".obj + .mtl", "f4"), ("PBR", "f5"), ("PNG / JPG", "f6")))
    dirs = "".join(f'<div class="card"><b>{n}</b><p style="margin-top:8px;color:var(--mu)">{E(t[k])}</p></div>' for n, k in (("Marketplace", "d1"), ("3D Studio", "d2"), ("Digital Twin Lab", "d3")))
    proc = "".join(f'<div class="card">{E(t[k])}</div>' for k in ("p1", "p2", "p3", "p4"))
    dl = "".join(f'<div class="card cat"><i>📐</i><span>{E(x.strip())}</span></div>' for x in t["draw_list"].split("·"))
    faq = "".join(f'<details class="q"><summary>{E(t[q])}</summary><p>{E(t[a])}</p></details>' for q, a in (("q1", "a1"), ("q2", "a2"), ("q3", "a3")))
    sw = "".join(f'<button class="sw{" on" if i == 0 else ""}" data-c="{c}" style="background:{c}" aria-label="color {c}"></button>' for i, c in enumerate(("#6a4cff", "#ff5a3c", "#16c79a", "#e8e6ee")))
    msg = lambda: t["h_cta"]
    wa = f"https://wa.me/{g.WHATSAPP}?text="
    tg = f"https://t.me/{g.TELEGRAM}?text="
    ld = [
        {"@context": "https://schema.org", "@type": "Service", "name": t["h1"], "description": t["desc"], "serviceType": "3D modeling", "inLanguage": l, "url": url,
         "areaServed": "Worldwide", "provider": {"@type": "Organization", "name": g.BRAND, "url": g.BASE, "telephone": g.PHONE, "email": g.EMAIL},
         "hasOfferCatalog": {"@type": "OfferCatalog", "name": t["s_cat"], "itemListElement": [{"@type": "Offer", "itemOffered": {"@type": "Service", "name": t[k]}} for k in KEYS[KEYS.index('c_phone'):KEYS.index('c_arch') + 1]]}},
        {"@context": "https://schema.org", "@type": "FAQPage", "inLanguage": l, "mainEntity": [{"@type": "Question", "name": t[q], "acceptedAnswer": {"@type": "Answer", "text": t[a]}} for q, a in (("q1", "a1"), ("q2", "a2"), ("q3", "a3"))]},
        {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [{"@type": "ListItem", "position": 1, "name": g.BRAND, "item": g.BASE + home(l)}, {"@type": "ListItem", "position": 2, "name": t["h1"], "item": url}]},
    ]
    analytics = ""
    try:
        idx = open(os.path.join(g.OUT, "index.html"), encoding="utf-8").read()
        for m in re.finditer(r"<script[^>]*>[^<]*(?:window\.YM_ID|gtag)[^<]*</script>|<script async src=\"https://www\.googletagmanager[^>]*></script>|<noscript><div><img src=\"https://mc\.yandex[^>]*></div></noscript>", idx):
            analytics += m.group(0)
    except Exception:
        pass
    html = f'''<!DOCTYPE html>
<html lang="{l}" dir="{d}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{E(t["title"])}</title><meta name="description" content="{E(t["desc"])}">
<link rel="canonical" href="{url}">{hl}
<meta property="og:type" content="website"><meta property="og:site_name" content="{g.BRAND}"><meta property="og:title" content="{E(t["title"])}"><meta property="og:description" content="{E(t["desc"])}"><meta property="og:url" content="{url}"><meta property="og:image" content="{g.BASE}/assets/3d/og3d.jpg"><meta property="og:locale" content="{l}">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="{g.BASE}/assets/3d/og3d.jpg">
<meta name="theme-color" content="#070d1a">{f'<meta name="yandex-verification" content="{g.YANDEX_VERIFY}">' if getattr(g, "YANDEX_VERIFY", "") else ""}{f'<meta name="google-site-verification" content="{g.GOOGLE_VERIFY}">' if getattr(g, "GOOGLE_VERIFY", "") else ""}
<link rel="icon" href="/favicon.ico" sizes="48x48"><link rel="icon" href="/assets/favicon-96.png" type="image/png" sizes="96x96"><link rel="icon" href="/assets/favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">
<link rel="preload" as="image" href="/assets/3d/phone_real_s.jpg">
<link rel="stylesheet" href="/assets/d3.css">
{GEO}{"".join(f'<script type="application/ld+json">{json.dumps(s, ensure_ascii=False)}</script>' for s in ld)}{analytics}
</head><body>
<header class="top"><div class="w"><a class="brand" href="{home(l)}">Disser<b>io</b> 3D</a>
<details class="lg"><summary>🌐 {NAME[l]}</summary><div>{langs}</div></details></div></header>
<main>
<nav class="sn"><div class="w"><a href="#cat">{E(t["s_cat"])}</a><a href="#d10">{E(t["s_10d"])}</a><a href="#price">{E(t["s_time"])}</a><a href="#draw">{E(t["s_draw"])}</a><a href="#order" class="hot">{E(t["s_order"])}</a></div></nav>
<section class="hero"><div class="w"><div><span class="eb">{E(t["exp"])}</span><h1>{E(t["h1"])}</h1><p class="lead">{E(t["lead"])}</p>
<div class="cta"><a class="btn" href="#order">{E(t["cta_quote"])}</a><a class="btn o" href="#cat">{E(t["cta_models"])}</a></div>
<div class="chips"><span>.blend</span><span>.glb</span><span>.fbx</span><span>.obj</span><span>STEP</span><span>DWG</span><span>PDF</span></div></div>
<div class="v3d" id="v3d"><canvas></canvas><div class="vbar"><button data-m="pro" class="on">Pro</button><button data-m="promax">Pro Max</button><button data-m="fold">Fold</button><button data-act="wire">{E(t["v_wire"])}</button><button data-act="spin" class="on">{E(t["v_spin"])}</button><span class="vinfo">360° ↔</span></div></div></div></section>
<section id="cat"><div class="w"><h2>{E(t["s_cat"])}</h2><div class="grid g4" style="margin:16px 0 22px">{cats}</div><div class="grid g4">{gal}</div></div></section>
<section style="background:var(--bg2)"><div class="w"><h2>{E(t["s_style"])}</h2><div class="grid g3" style="margin-top:20px">{sty}</div></div></section>
<section style="background:var(--bg2)" id="d10"><div class="w"><h2>{E(t["s_10d"])}</h2><p class="sub">{E(t["lead_10d"])}</p><div class="grid g4">{lv}</div><p class="note">{E(t["note_10d"])}</p>
<h2 style="margin-top:40px">{E(t["s_dir"])}</h2><div class="grid g3" style="margin-top:14px">{dirs}</div></div></section>
<section id="price"><div class="w"><h2>{E(t["s_time"])}</h2><div class="tw" style="margin-top:16px"><table><thead><tr><th>{E(t["col_pkg"])}</th><th>{E(t["col_incl"])}</th><th>{E(t["col_time"])}</th><th>{E(t["col_price"])}</th></tr></thead><tbody>{trs}</tbody></table></div><p class="note">{E(t["time_note"])}</p>
<h2 style="margin-top:40px">{E(t["s_fmt"])}</h2><div class="fm" style="margin-top:14px">{fm}</div></div></section>
<section style="background:var(--bg2)" id="draw"><div class="w"><h2>{E(t["s_draw"])}</h2><p class="sub">{E(t["draw_lead"])}</p>
<div class="grid g2 dr"><figure class="fig"><img src="/assets/3d/draw_flange.png" width="1200" height="900" loading="lazy" alt="{E(t["s_draw"])} 1"></figure><figure class="fig"><img src="/assets/3d/draw_bracket.png" width="1200" height="900" loading="lazy" alt="{E(t["s_draw"])} 2"></figure></div>
<div class="grid g3" style="margin-top:20px">{dl}</div><div class="chips" style="margin-top:18px"><span>ЕСКД / ГОСТ</span><span>ISO</span><span>DWG</span><span>DXF</span><span>PDF</span><span>STEP</span><span>AutoCAD</span><span>KOMPAS-3D</span><span>SolidWorks</span><span>Fusion 360</span><span>Revit</span></div><div class="cta" style="margin-top:22px"><a class="btn" href="#order">{E(t["cta_quote"])}</a></div></div></section>
<section><div class="w"><h2>{E(t["s_proc"])}</h2><div class="grid g4 st" style="margin-top:16px">{proc}</div></div></section>
<section style="background:var(--bg2)" id="order"><div class="w"><h2>{E(t["s_order"])}</h2>
<form id="f" onsubmit="return false"><label>{E(t["fl_name"])}<input name="n" autocomplete="name"></label><label>{E(t["fl_contact"])}<input name="c"></label><label>{E(t["fl_what"])}<textarea name="w" rows="4"></textarea></label><label>{E(t["fl_when"])}<input name="d"></label>
<div class="cta"><a class="btn wa" id="bwa" href="{wa}{E(msg())}" target="_blank" rel="noopener">{E(t["b_wa"])}</a><a class="btn tg" id="btg" href="{tg}{E(msg())}" target="_blank" rel="noopener">{E(t["b_tg"])}</a><a class="btn o" id="bml" href="mailto:{g.EMAIL}">{E(t["b_mail"])}</a></div><p class="note">{E(t["fl_note"])}</p></form></div></section>
<section><div class="w"><h2>{E(t["s_faq"])}</h2><div style="margin-top:16px">{faq}</div></div></section>
</main>
<footer><div class="w"><a href="{home(l)}">{E(t["back"])}</a> · <a href="{blog(l)}">Blog</a><div class="ls">{langs}</div><p>{E(t["legal"])}</p><p>© {g.BRAND}</p></div></footer>
<div class="bar"><a class="btn wa" href="{wa}{E(msg())}" target="_blank" rel="noopener">WhatsApp</a><a class="btn tg" href="{tg}{E(msg())}" target="_blank" rel="noopener">Telegram</a></div>
<script>
(function(){{var f=document.getElementById("f"),M={json.dumps(t["h_cta"], ensure_ascii=False)},L={json.dumps([t["fl_name"], t["fl_contact"], t["fl_what"], t["fl_when"]], ensure_ascii=False)};
function txt(){{var v=[f.n.value,f.c.value,f.w.value,f.d.value],s=M;for(var i=0;i<4;i++)if(v[i])s+="\\n"+L[i]+": "+v[i];return s}}
function up(){{var s=encodeURIComponent(txt());document.getElementById("bwa").href="{wa}"+s;document.getElementById("btg").href="{tg}"+s;document.getElementById("bml").href="mailto:{g.EMAIL}?subject="+encodeURIComponent(M)+"&body="+s}}
f.addEventListener("input",up);
var b=document.getElementById("v3d"),loaded=0;function load(){{if(loaded)return;loaded=1;var m=document.createElement("script");m.type="importmap";m.textContent=JSON.stringify({{imports:{{three:"/assets/3d/three.min.js"}}}});document.head.appendChild(m);var s=document.createElement("script");s.type="module";s.src="/assets/3d/viewer.js";document.head.appendChild(s)}}
if("IntersectionObserver" in window){{new IntersectionObserver(function(e,o){{if(e[0].isIntersecting){{load();o.disconnect()}}}},{{rootMargin:"600px"}}).observe(b)}}else load()}})();
</script></body></html>'''
    return html


def build(g):
    for l in LANGS:
        p = path(l)
        os.makedirs(os.path.join(g.OUT, p), exist_ok=True)
        open(os.path.join(g.OUT, p, "index.html"), "w", encoding="utf-8").write(page(g, l))
        g.PAGES.append(p)
    print("[3d] страниц:", len(LANGS))
