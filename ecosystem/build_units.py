"""Генератор сайтов-единиц экосистемы Disserio (этап S3). Читает план (темы), реестры услуг и инструментов,
пишет ecosystem/dist/<id>/index.html + favicon + robots.txt. Пока всё закрыто noindex (LAUNCH=1 снимает) и честно помечено «в разработке».
Запуск: python3 ecosystem/build_units.py  (затем python3 ecosystem/check_units.py)"""
import csv, html, json, os, re, shutil

ROOT = os.path.dirname(os.path.abspath(__file__)); REPO = os.path.dirname(ROOT)
DEV = os.path.join(REPO, "DISSERIO", "DEVELOPMENT"); BRAND = os.path.join(REPO, "DISSERIO", "BRAND")
OUT = os.path.join(ROOT, "dist"); LAUNCH = os.getenv("LAUNCH") == "1"
E = html.escape

def lum(h):
    h = h.lstrip("#"); r, g, b = [int(h[i:i+2], 16) / 255 for i in (0, 2, 4)]
    f = lambda c: c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b)
def cr(a, b):
    la, lb = sorted((lum(a), lum(b)), reverse=True); return (la + 0.05) / (lb + 0.05)
def mix(a, b, t):
    a, b = a.lstrip("#"), b.lstrip("#")
    return "#" + "".join(f"{round(int(a[i:i+2],16)*(1-t)+int(b[i:i+2],16)*t):02x}" for i in (0, 2, 4))
def readable(color, bg, target=4.5):
    """Подтягивает цвет к тексту, пока контраст с фоном не достигнет target."""
    fg = "#ffffff" if lum(bg) < 0.4 else "#000000"; c = color
    for t in [i / 20 for i in range(21)]:
        c = mix(color, fg, t)
        if cr(c, bg) >= target: return c
    return c

# --- темы из плана
plan = open(os.path.join(DEV, "MASTER_PLAN.md"), encoding="utf-8").read()
THEME = {}
KEY = {"портал": "portal", "science": "science", "engineering": "engineering", "software": "software", "automation": "automation",
       "social media": "social", "business": "business", "3d и чертежи": "3d", "technical": "technical", "write.": "write", "images.": "images",
       "video.": "video", "convert.": "convert", "cad.": "cad", "seo.": "seo", "post.": "post", "shop.": "shop", "dev.": "dev", "plant.": "plant",
       "study.": "study", "bots.": "bots", "store.": "store", "social studio": "studio", "ai studio": "room", "passport": "passport",
       "visibility": "visibility", "growth": "grow", "соавтор": None}
for line in plan.splitlines():
    if not line.startswith("|") or "#" not in line: continue
    c = [x.strip() for x in line.strip("|").split("|")]
    if len(c) < 5: continue
    name = c[0].lower(); uid = next((v for k, v in KEY.items() if name.startswith(k)), "?")
    if uid in (None, "?"): continue
    pal = re.findall(r"#[0-9A-Fa-f]{6}", c[2])
    if len(pal) >= 3: THEME[uid] = dict(idea=c[1], pal=pal[:3], fonts=c[3], detail=c[4], title=re.sub(r"^\w+\.\s*", "", c[0]))

# --- содержимое
S = list(csv.DictReader(open(os.path.join(DEV, "SERVICES_REGISTRY.csv"), encoding="utf-8")))
T = list(csv.DictReader(open(os.path.join(DEV, "TOOLS_REGISTRY.csv"), encoding="utf-8")))
DIR = {"software": "software", "technical": "technical", "automation": "automation", "business": "business", "social-media": "social",
       "engineering": "engineering", "3d": "3d", "science": "science"}
HUB = {"TXT": "write", "IMG": "images", "VID": "video", "DOC": "convert", "CAD": "cad", "SEO": "seo", "SOC": "post", "ECO": "shop",
       "DEV": "dev", "BIZ": "plant", "SCI": "study", "BOT": "bots", "DIG": "store"}
ITEMS = {}
for r in S: ITEMS.setdefault(DIR[r["site"]], []).append(("service", r["service"]))
for r in T: ITEMS.setdefault(HUB[r["hub"]], []).append(("tool", r["tool"], r["phase"]))
PROD = {"studio": ("Social Studio", "Планирование и публикация контента в соцсети по расписанию, одобренному владельцем аккаунта, через официальные API."),
        "room": ("AI Studio «Комната»", "Тренажёр выступлений и защиты: вопросы, таймер, разбор ответов."),
        "passport": ("Passport", "Паспорта оборудования с QR-кодами и журналом ремонтов (CMMS Lite)."),
        "visibility": ("Visibility", "Проверка того, как бренд виден в ответах ИИ-поиска."),
        "grow": ("Growth", "Рост аккаунтов YouTube, Instagram и TikTok без накруток: аудит, идеи, лучшее время, A/B заголовков, отчёты.")}
NAMES = {"portal": "Disserio", "science": "Science", "engineering": "Engineering", "software": "Software", "automation": "Automation", "social": "Social Media",
         "business": "Business", "3d": "3D и чертежи", "technical": "Technical"}
HOST = {"portal": "disserio.com"}
LEAD = {"science": "Научные статьи, оформление, подбор журналов.", "engineering": "Инженерные расчёты и проектная документация.",
        "software": "Сайты, приложения, интеграции и боты на заказ.", "automation": "Автоматизация процессов и AI-ассистенты для бизнеса.",
        "social": "Ведение и продвижение соцсетей без накруток.", "business": "Бизнес-планы, анализ рынка, расчёты.",
        "3d": "3D-модели и чертежи на заказ.", "technical": "Техническая документация и паспорта.", "portal": "Экосистема сервисов Disserio."}
UNITS = [u for u in json.load(open(os.path.join(ROOT, "units.json"), encoding="utf-8"))]
def uid_of(u):
    i = u["id"]; return i[6:] if i.startswith("tools-") else i
LIVE = {"portal"}
PUBLIC = {"soavtor": "Соавтор", "portal": "Портал"}  # подписи для посетителей (служебные пометки из реестра не показываем)

CSS = """*{box-sizing:border-box}html{scroll-behavior:smooth}body{margin:0;background:var(--bg);color:var(--fg);font:17px/1.6 var(--body);-webkit-font-smoothing:antialiased}
a{color:var(--link)}a:focus-visible,button:focus-visible{outline:3px solid var(--accent);outline-offset:2px}
.bar{display:flex;gap:.8rem;align-items:center;padding:.6rem 1.2rem;border-bottom:1px solid var(--line);font-size:.9rem;flex-wrap:wrap}
.bar a{color:var(--fg);text-decoration:none;opacity:.85}.bar a:hover{opacity:1;text-decoration:underline}.bar img{height:30px;width:auto}.bar .sp{flex:1}
.hero{padding:clamp(2.5rem,8vw,6rem) 1.2rem 2rem;max-width:62rem;margin:0 auto}
h1{font:700 clamp(2rem,6vw,3.6rem)/1.1 var(--head);margin:.2em 0}h2{font:700 1.5rem/1.2 var(--head);margin:2.2rem 0 1rem}
.kick{font:.8rem var(--mono);letter-spacing:.12em;text-transform:uppercase;color:var(--link)}
.lead{font-size:1.2rem;max-width:40rem}.badge{display:inline-block;border:1px solid var(--accent);border-radius:var(--r);padding:.15rem .6rem;font:.8rem var(--mono)}
.btn{display:inline-block;margin-top:1rem;background:var(--accent);color:var(--onacc);padding:.75rem 1.3rem;border-radius:var(--r);text-decoration:none;font-weight:700}
main{max-width:62rem;margin:0 auto;padding:0 1.2rem 3rem}.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(16rem,1fr));gap:.8rem;padding:0;list-style:none}
.grid li{border:1px solid var(--line);border-radius:var(--r);padding:.8rem 1rem;background:var(--card)}.grid small{display:block;font:.75rem var(--mono);opacity:.7;margin-top:.3rem}
.note{border-left:4px solid var(--accent);padding:.6rem 1rem;background:var(--card);margin:1.5rem 0}footer{border-top:1px solid var(--line);padding:1.5rem 1.2rem;font-size:.9rem;max-width:62rem;margin:0 auto}
@media (prefers-reduced-motion:no-preference){.grid li{transition:transform .15s}.grid li:hover{transform:translateY(-2px)}}"""

def fam(s):
    names = [x.strip() for x in s.split(",")]; return names
def page(uid, th, title, lead, items, kind, host):
    bg, fg, ac = th["pal"]
    # плана: первая — фон, вторая — текст, третья — акцент. Контраст проверяем и подтягиваем.
    if cr(fg, bg) < 7: fg = readable(fg, bg, 7)
    link = readable(ac, bg, 4.5); onacc = "#000000" if cr("#000000", ac) >= cr("#ffffff", ac) else "#ffffff"
    card = mix(bg, fg, 0.06); line = mix(bg, fg, 0.22)
    f = fam(th["fonts"]); head = f[0]; body = f[1] if len(f) > 1 else f[0]
    mono = next((x for x in f if any(k in x for k in ("Mono", "Code", "Terminal"))), "ui-monospace")
    radius = {"portal": "2px", "technical": "0", "engineering": "0", "3d": "0", "social": "0", "studio": "0", "study": "10px", "bots": "16px", "post": "14px", "store": "14px"}.get(uid, "6px")
    logo = os.path.join(BRAND, "units", f"{uid}.svg"); logo = logo if os.path.exists(logo) else os.path.join(BRAND, "mark.svg")
    lis = ""
    for it in items:
        if it[0] == "tool": lis += f'<li>{E(it[1])}<small>инструмент · этап {E(it[2])} · в разработке</small></li>'
        else: lis += f'<li>{E(it[1])}<small>услуга · по заявке</small></li>'
    bars = "".join(f'<a href="https://{E(u["host"])}/">{E(PUBLIC.get(u["id"], u["name"]))}</a>' for u in UNITS if u["state"] in ("live", "external") and u["host"] != host)
    robots = "index,follow" if LAUNCH else "noindex,nofollow"
    state = "" if uid in LIVE else '<p><span class="badge">в разработке</span></p>'
    h2 = {"service": "Услуги", "tool": "Инструменты"}.get(kind, "")
    sec = f"<h2>{h2}</h2><ul class=\"grid\">{lis}</ul>" if lis else ""
    cta = '<a class="btn" href="https://disserio.com/kontakty/">Оставить заявку</a>'
    if kind == "tool": cta = ""
    return f"""<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{E(title)} | DISSERIO</title><meta name="description" content="{E(lead)}"><meta name="robots" content="{robots}">
<link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="canonical" href="https://{E(host)}/">
<meta name="theme-color" content="{bg}"><style>:root{{--bg:{bg};--fg:{fg};--accent:{ac};--link:{link};--onacc:{onacc};--card:{card};--line:{line};--r:{radius};
--head:"{head}",system-ui,sans-serif;--body:"{body}",system-ui,sans-serif;--mono:"{mono}",ui-monospace,monospace}}{CSS}</style></head><body>
<nav class="bar" aria-label="Экосистема"><img src="/favicon.svg" alt=""><strong>DISSERIO</strong><span class="sp"></span>{bars}</nav>
<header class="hero"><p class="kick">{E(th["idea"])}</p><h1>{E(title)}</h1><p class="lead">{E(lead)}</p>{state}{cta}</header>
<main>{sec}<div class="note">Сайт собирается по плану экосистемы. Всё, что помечено «в разработке», пока не работает; цены и сроки появятся после запуска.</div></main>
<footer>© DISSERIO. Независимый сервис консультаций. Фирменная деталь стиля: {E(th["detail"])}</footer></body></html>"""

def main():
    shutil.rmtree(OUT, ignore_errors=True); n = 0; rep = []
    for u in UNITS:
        uid = uid_of(u)
        if u["id"] in ("soavtor", "id", "pay", "admin", "status", "portal") or uid not in THEME: continue
        th = THEME[uid]
        if uid in PROD: title, lead = PROD[uid]; items = []; kind = "product"
        elif uid in NAMES: title = NAMES[uid]; lead = LEAD[uid]; items = ITEMS.get(uid, []); kind = "service"
        else: title = th["title"]; lead = f"Онлайн-инструменты группы «{th['title']}»."; items = ITEMS.get(uid, []); kind = "tool"
        if uid == "portal": items = []; kind = "portal"
        d = os.path.join(OUT, u["host"]); os.makedirs(d)
        open(os.path.join(d, "index.html"), "w", encoding="utf-8").write(page(uid, th, title, lead, items, kind, u["host"]))
        src = os.path.join(BRAND, "units", f"{uid}.svg"); shutil.copy(src if os.path.exists(src) else os.path.join(BRAND, "mark.svg"), os.path.join(d, "favicon.svg"))
        open(os.path.join(d, "robots.txt"), "w").write("User-agent: *\nAllow: /\n"); n += 1; rep.append((u["host"], len(items)))
    print(f"собрано сайтов: {n}"); [print(" ", h, c) for h, c in rep]

if __name__ == "__main__": main()
