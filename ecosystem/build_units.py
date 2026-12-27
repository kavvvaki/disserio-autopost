"""Генератор сайтов-единиц экосистемы Disserio (этап S3). Читает план (темы), реестры услуг и инструментов,
пишет ecosystem/dist/<id>/index.html + favicon + robots.txt. Индексация — только через index_status в units.json (сайт)
и в записи страницы (страница): draft | review | indexable | noindex | redirect | retired. Страница индексируется, только если
и сайт, и страница indexable. Глобального флага LAUNCH больше нет (решение D-P0-6).
Запуск: python3 ecosystem/build_units.py  (затем python3 ecosystem/check_units.py)"""
import csv, html, json, os, re, shutil

ROOT = os.path.dirname(os.path.abspath(__file__)); REPO = os.path.dirname(ROOT)
DEV = os.path.join(REPO, "DISSERIO", "DEVELOPMENT"); BRAND = os.path.join(REPO, "DISSERIO", "BRAND")
OUT = os.path.join(ROOT, "dist")
INDEX_STATES = ("draft", "review", "indexable", "noindex", "redirect", "retired")
if os.getenv("LAUNCH"):
    raise SystemExit("LAUNCH больше не поддерживается: индексация включается по одному сайту через index_status в ecosystem/units.json")

SEC_HEADERS = {
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
    "Strict-Transport-Security": "max-age=31536000",
    "Content-Security-Policy": "frame-ancestors 'none'",
}
HOST_POLICY = {"room.disserio.com": {"Permissions-Policy": "camera=(self), microphone=(self), geolocation=(), display-capture=()"}}


def headers_file(host):
    """Файл _headers сайта: те же заголовки, что ставит общий Worker (ecosystem/worker/index.js)."""
    h = {**SEC_HEADERS, **HOST_POLICY.get(host, {})}
    return "/*\n" + "".join(f"  {k}: {v}\n" for k, v in h.items())


INDEXNOW_KEY = "7283de5e64ab4456aae820d4d8931785"   # открытый ключ IndexNow (Bing, Яндекс): тот же, что у сайтов портфеля

def llms(d, u, urls, title, lead):
    """llms.txt: что это за сайт и какие на нём страницы — названия и описания берём из самих страниц."""
    out = [f"# {title} — {u['host']}", f"> {lead}", "", "Часть Disserio (https://disserio.com/).", "", "## Страницы"]
    for x in sorted(urls):
        s = open(os.path.join(d, x.strip("/"), "index.html"), encoding="utf-8").read()
        t, m = re.search(r"<title>([^<]*)", s), re.search(r'<meta name="description" content="([^"]*)"', s)
        out.append(f"- [{html.unescape(t.group(1)).split(' | ')[0] if t else x}](https://{u['host']}{x}): {html.unescape(m.group(1)) if m else ''}")
    return "\n".join(out) + "\n"


def shared_files(hosts):
    """Корень dist для общего Worker: файлы отдаются напрямую (без кода), поэтому заголовки задаёт _headers.
    Адреса уже переписаны правилом Cloudflare: /<host>/<путь> (см. DISSERIO/DEVELOPMENT/HOSTING_SCALE.md)."""
    out = headers_file("")
    for h in hosts:
        own = HOST_POLICY.get(h, {})
        if own: out += f"/{h}/*\n" + "".join(f"  ! {k}\n  {k}: {v}\n" for k, v in own.items())
    open(os.path.join(OUT, "_headers"), "w", encoding="utf-8", newline="\n").write(out)
    open(os.path.join(OUT, ".assetsignore"), "w", encoding="utf-8", newline="\n").write("*/_headers\n")   # служебные файлы отдельных сайтов наружу не отдаём


def custom_home(uid, u, indexable, title, lead):
    """Собственная главная сайта (ecosystem/sites/<uid>/home.html) — отдельный дизайн вместо общего шаблона.
    Подстановки: __ROBOTS__, __LD__ (JSON-LD), __TOOLS__ (ссылки на инструменты этого сайта)."""
    f = os.path.join(ROOT, "sites", uid, "home.html")
    if not os.path.exists(f): return None
    s = open(f, encoding="utf-8").read()
    tools = "".join(f'<a href="/{p["slug"]}/"><b>{E(p["title"])}</b><span>{E(p["lead"])}</span></a>' for p in PAGES if p["unit"] == uid)
    ld = {"@context": "https://schema.org", "@type": "WebApplication", "name": title, "url": f"https://{u['host']}/",
          "description": lead, "applicationCategory": "MultimediaApplication", "operatingSystem": "Any", "inLanguage": "ru",
          "isAccessibleForFree": True, "provider": {"@type": "Organization", "name": "DISSERIO", "url": "https://disserio.com/"}}
    return (s.replace("__ROBOTS__", "index,follow" if indexable else "noindex,nofollow")
             .replace("__LD__", json.dumps(ld, ensure_ascii=False).replace("</", "<\\/"))
             .replace("__TOOLS__", tools))


def site_builder(uid):
    """Собственный сборщик сайта (ecosystem/sites/<uid>/build.py) — многоязычные сайты со своими страницами."""
    f = os.path.join(ROOT, "sites", uid, "build.py")
    if not os.path.exists(f): return None
    import importlib.util
    spec = importlib.util.spec_from_file_location(f"site_{uid}", f); mod = importlib.util.module_from_spec(spec); spec.loader.exec_module(mod)
    return mod


def unit_indexable(u):
    st = u.get("index_status", "noindex")
    if st not in INDEX_STATES: raise SystemExit(f"{u['host']}: неизвестный index_status {st!r}")
    return st == "indexable"

def page_indexable(u, rec=None):
    """Страница открыта для поиска, только если открыт сайт и сама страница помечена indexable."""
    if not unit_indexable(u): return False
    # pages_status сайта — значение по умолчанию для страниц без своей записи (сайт открыт целиком, решение владельца 24.12.2026)
    st = (rec or {}).get("index_status", u.get("pages_status", "noindex"))
    if st not in INDEX_STATES: raise SystemExit(f"{u['host']}: неизвестный index_status страницы {st!r}")
    return st == "indexable"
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
def load_pages():
    out = []; d = os.path.join(ROOT, "tools", "pages")
    for fn in sorted(os.listdir(d)) if os.path.isdir(d) else []:
        raw = open(os.path.join(d, fn), encoding="utf-8").read()
        m = re.match(r"<!--(\{.*?\})-->\n?", raw, re.S); meta = json.loads(m.group(1)); meta["body"] = raw[m.end():]; out.append(meta)
    return out
PAGES = load_pages()
def load_services():
    out = {}; d = os.path.join(ROOT, "services")
    for fn in sorted(os.listdir(d)) if os.path.isdir(d) else []:
        if fn.endswith(".json"): out[fn[:-5]] = json.load(open(os.path.join(d, fn), encoding="utf-8"))
    return out
SVC = load_services()
# Публичные тексты карточек каталога disserio.com/servisy/ (паспорт v4 §2.3: без внутренних названий стилей и без обещаний того, чего нет).
# en/kk — черновой перевод; страницы /en/servisy/ и /kk/servisy/ закрыты noindex до редакторской проверки.
CATALOG_TEXT = {
 "write": {"title": "Текст", "title_en": "Text", "title_kk": "Мәтін", "ru": "Корректор с правками на полях, счётчик знаков с лимитами площадок, транслитерация.", "en": "Proofreader with margin notes, character counter with platform limits, transliteration.", "kk": "Жиектегі түзетулері бар корректор, платформа шектеулері бар таңба санағыш, транслитерация."},
 "images": {"title": "Изображения", "title_en": "Images", "title_kk": "Суреттер", "ru": "Подготовка фото товаров под требования маркетплейсов, сжатие, обрезка, QR-коды.", "en": "Product photos prepared to marketplace requirements, compression, cropping, QR codes.", "kk": "Маркетплейс талаптарына сай тауар фотолары, сығу, қию, QR-кодтар."},
 "video": {"title": "Видео", "title_en": "Video", "title_kk": "Бейне", "ru": "Субтитры на таймлайне, распознавание речи в браузере, запись экрана, обрезка звука.", "en": "Subtitles on a timeline, in-browser speech recognition, screen recording, audio trimming.", "kk": "Уақыт жолындағы субтитрлер, браузерде сөйлеуді тану, экранды жазу, дыбысты қию."},
 "convert": {"title": "Документы", "title_en": "Documents", "title_kk": "Құжаттар", "ru": "Конвертер файлов: Word, PDF, Markdown, EPUB, FB2, Excel, CSV, JSON, HEIC, SVG; сжать, объединить и разделить PDF; штрихкоды.", "en": "File converter: Word, PDF, Markdown, EPUB, FB2, Excel, CSV, JSON, HEIC, SVG; compress, merge and split PDF; barcodes.", "kk": "Файл түрлендіргіш: Word, PDF, Markdown, EPUB, FB2, Excel, CSV, JSON, HEIC, SVG; PDF сығу, біріктіру, бөлу; штрихкодтар."},
 "cad": {"title": "CAD и 3D", "title_en": "CAD & 3D", "title_kk": "CAD және 3D", "ru": "Просмотр STEP, STL, OBJ, DXF в браузере: разрез, замеры, объём и масса, экспорт.", "en": "View STEP, STL, OBJ, DXF in the browser: section, measure, volume and mass, export.", "kk": "STEP, STL, OBJ, DXF браузерде қарау: қима, өлшеу, көлем мен масса, экспорт."},
 "seo": {"title": "SEO", "title_en": "SEO", "title_kk": "SEO", "ru": "Проверка страницы для поиска и ИИ-ответов, метатеги с предпросмотром, robots и llms.txt.", "en": "Page check for search and AI answers, meta tags with preview, robots and llms.txt.", "kk": "Іздеу және ЖИ жауаптары үшін бетті тексеру, алдын ала қарауы бар метатегтер, robots және llms.txt."},
 "post": {"title": "Соцсети", "title_en": "Social posts", "title_kk": "Әлеуметтік желілер", "ru": "Планер публикаций на неделю и месяц, хештеги, страница ссылок, UTM-метки.", "en": "Weekly and monthly post planner, hashtags, link-in-bio page, UTM tags.", "kk": "Апталық және айлық жарияланым жоспарлағышы, хэштегтер, сілтемелер беті, UTM-белгілер."},
 "shop": {"title": "E-commerce", "title_en": "E-commerce", "title_kk": "E-commerce", "ru": "Юнит-экономика продажи на маркетплейсах, наценка, карточка товара, фиды, счёт и КП.", "en": "Marketplace unit economics, markup, product card, feeds, invoice and quote.", "kk": "Маркетплейстегі сатудың юнит-экономикасы, үстеме баға, тауар карточкасы, фидтер, шот."},
 "dev": {"title": "Разработчики", "title_en": "Developers", "title_kk": "Әзірлеушілер", "ru": "JSON, JWT, регулярные выражения, cron и другие преобразования прямо в браузере.", "en": "JSON, JWT, regex, cron and other transforms right in the browser.", "kk": "JSON, JWT, тұрақты өрнектер, cron және басқа түрлендірулер браузерде."},
 "plant": {"title": "Производство", "title_en": "Plant", "title_kk": "Өндіріс", "ru": "Бирки и шильдики с QR для оборудования, инженерные калькуляторы.", "en": "QR tags and nameplates for equipment, engineering calculators.", "kk": "Жабдыққа арналған QR бирколар мен тақтайшалар, инженерлік калькуляторлар."},
 "study": {"title": "Наука и учёба", "title_en": "Study", "title_kk": "Ғылым және оқу", "ru": "Список литературы по ГОСТ и APA по DOI, карточки, статистика, проверка оформления .docx.", "en": "Reference lists in GOST and APA from DOI, flashcards, statistics, .docx formatting check.", "kk": "DOI бойынша ГОСТ және APA әдебиеттер тізімі, карточкалар, статистика, .docx рәсімдеуін тексеру."},
 "bots": {"title": "Боты", "title_en": "Bots", "title_kk": "Боттар", "ru": "Конструктор сценария Telegram-бота с живым чатом и выгрузкой кода.", "en": "Telegram bot flow builder with a live chat preview and code export.", "kk": "Тікелей чат пен код экспорты бар Telegram-бот сценарийінің конструкторы."},
 "store": {"title": "Цифровые продукты", "title_en": "Templates", "title_kk": "Цифрлық өнімдер", "ru": "Бесплатные шаблоны таблиц и чертёжных рамок, собираются в браузере.", "en": "Free spreadsheet and drawing-frame templates, built in the browser.", "kk": "Браузерде жиналатын тегін кесте және сызба жақтау үлгілері."},
 "studio": {"ru": "Один пост — превью и пакет для всех соцсетей, кадрирование, доска согласования. Публикует сам пользователь.", "en": "One post — previews and a package for every network, cropping, approval board. You publish it yourself.", "kk": "Бір пост — барлық желілерге алдын ала қарау мен пакет, кадрлау, келісу тақтасы. Жариялауды пайдаланушы өзі жасайды."},
 "room": {"en": "Practice for talks and defences: questions, timer, answer review.", "kk": "Сөз сөйлеу мен қорғауға жаттығу: сұрақтар, таймер, жауаптарды талдау."},
 "passport": {"en": "Equipment passports with QR codes and a repair log (CMMS Lite).", "kk": "QR-кодтары мен жөндеу журналы бар жабдық паспорттары (CMMS Lite)."},
 "visibility": {"en": "Check how your brand appears in AI search answers.", "kk": "Брендіңіз ЖИ-іздеу жауаптарында қалай көрінетінін тексеру."},
 "grow": {"ru": "Дневник роста по выгрузке статистики: лучшее время, форматы, решения до и после, A/B заголовков.", "en": "Growth diary from your stats export: best time, formats, before/after decisions, title A/B.", "kk": "Статистика экспорты бойынша өсу күнделігі: ең жақсы уақыт, форматтар, A/B тақырыптар."},
 "science": {"en": "Scientific articles, formatting, journal selection.", "kk": "Ғылыми мақалалар, рәсімдеу, журнал таңдау."},
 "engineering": {"en": "Engineering calculations and design documentation.", "kk": "Инженерлік есептеулер және жобалық құжаттама."},
 "software": {"en": "Websites, apps, integrations and bots to order.", "kk": "Тапсырыс бойынша сайттар, қосымшалар, интеграциялар және боттар."},
 "automation": {"en": "Process automation and AI assistants for business.", "kk": "Бизнеске арналған процестерді автоматтандыру және ЖИ көмекшілері."},
 "social": {"en": "Social media management and promotion without fake engagement.", "kk": "Жалған белсенділіксіз әлеуметтік желілерді жүргізу және ілгерілету."},
 "business": {"en": "Business plans, market analysis, calculations.", "kk": "Бизнес-жоспарлар, нарықты талдау, есептеулер."},
 "3d": {"title_en": "3D & drawings", "title_kk": "3D және сызбалар", "en": "3D models and drawings to order.", "kk": "Тапсырыс бойынша 3D-модельдер мен сызбалар."},
 "technical": {"en": "Technical documentation and passports.", "kk": "Техникалық құжаттама және паспорттар."},
}
import csv as _csv
TRACE = list(_csv.DictReader(open(os.path.join(REPO, "DISSERIO", "DEVELOPMENT", "TRACEABILITY.csv"), encoding="utf-8")))
def svc_slug(uid, name):
    for x in SVC.get(uid, []):
        if x["service"] == name: return x["slug"]
    return None
def svc_body(x):
    ul = lambda a: "<ul>" + "".join(f"<li>{E(i)}</li>" for i in a) + "</ul>"
    ol = lambda a: "<ol>" + "".join(f"<li>{E(i)}</li>" for i in a) + "</ol>"
    faq = "".join(f"<h3>{E(f['q'])}</h3><p>{E(f['a'])}</p>" for f in x["faq"])
    return (f"<style>main section h3{{font:700 1.1rem var(--head);margin:1.4rem 0 .3rem}}main section ul,main section ol{{padding-left:1.3rem}}</style><section>"
            f"<h2>Кому подходит</h2>{ul(x['for'])}<h2>Что нужно от вас</h2>{ul(x['need'])}<h2>Что вы получите</h2>{ul(x['result'])}"
            f"<h2>Как проходит работа</h2>{ol(x['steps'])}<h2>Ограничения и честные условия</h2>{ul(x['limits'])}<h2>Частые вопросы</h2>{faq}"
            f"<div class=\"note\">Цена и сроки называются после разбора задачи: заранее мы их не обещаем. Данные и доступы передаются по договорённости, пароли в переписку не отправляйте.</div>"
            f"<p><a class=\"btn\" href=\"https://disserio.com/kontakty/\">Оставить заявку</a></p></section>")
class _Live(dict):  # (unit, имя инструмента из реестра) -> slug
    pass
def live_slug(uid, name):
    if uid == "study" and name.startswith("Citation and Bibliography"): return "citation"
    for p in PAGES:
        if p["unit"] == uid and p["match"] in name: return p["slug"]
    return None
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
def page(uid, th, title, lead, items, kind, host, custom=None, path="", indexable=False):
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
        if it[0] == "tool" and live_slug(uid, it[1]): lis += f'<li><a href="/{live_slug(uid, it[1])}/">{E(it[1])}</a><small>инструмент · работает в браузере</small></li>'
        elif it[0] == "tool": continue   # неготовое публично не показываем (аудит дизайна 19.12.2026)
        elif svc_slug(uid, it[1]): lis += f'<li><a href="/{svc_slug(uid, it[1])}/">{E(it[1])}</a><small>услуга · подробнее</small></li>'
        else: lis += f'<li>{E(it[1])}<small>услуга · по заявке</small></li>'
    bars = '<a href="https://disserio.com/servisy/">Все сервисы</a>' + "".join(f'<a href="https://{E(u["host"])}/">{E(PUBLIC.get(u["id"], u["name"]))}</a>' for u in UNITS if u["state"] in ("live", "external") and u["host"] != host)
    robots = "index,follow" if indexable else "noindex,nofollow"
    state = ""
    h2 = {"service": "Услуги", "tool": "Инструменты"}.get(kind, "")
    sec = f"<h2>{h2}</h2><ul class=\"grid\">{lis}</ul>" if lis else ""
    cta = '<a class="btn" href="https://disserio.com/kontakty/">Оставить заявку</a>'
    if kind == "tool" or custom: cta = ""
    ld = ""
    if path:
        is_svc = any(x["slug"] + "/" == path for x in SVC.get(uid, []))
        node = {"@context": "https://schema.org", "@type": "Service" if is_svc else "WebApplication", "name": title, "description": lead, "url": f"https://{host}/{path}",
                "inLanguage": "ru", "provider": {"@type": "Organization", "name": "DISSERIO", "url": "https://disserio.com/"}}
        if not is_svc: node.update({"applicationCategory": "UtilitiesApplication", "operatingSystem": "Any", "isAccessibleForFree": True})
        bc = {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "DISSERIO", "item": "https://disserio.com/"},
            {"@type": "ListItem", "position": 2, "name": NAMES.get(uid, uid), "item": f"https://{host}/"},
            {"@type": "ListItem", "position": 3, "name": title, "item": f"https://{host}/{path}"}]}
        ld = "".join('<script type="application/ld+json">' + json.dumps(x, ensure_ascii=False).replace("</", "<\\/") + "</script>" for x in (node, bc))
    og = f'<meta property="og:type" content="website"><meta property="og:title" content="{E(title)} | DISSERIO"><meta property="og:description" content="{E(lead)}"><meta property="og:url" content="https://{E(host)}/{path}"><meta property="og:locale" content="ru_RU">'
    return f"""<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{E(title)} | DISSERIO</title><meta name="description" content="{E(lead)}"><meta name="robots" content="{robots}">{og}{ld}
<link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="canonical" href="https://{E(host)}/{path}">
<meta name="theme-color" content="{bg}"><style>:root{{--bg:{bg};--fg:{fg};--accent:{ac};--link:{link};--onacc:{onacc};--card:{card};--line:{line};--r:{radius};
--head:"{head}",system-ui,sans-serif;--body:"{body}",system-ui,sans-serif;--mono:"{mono}",ui-monospace,monospace}}{CSS}</style></head><body>
<nav class="bar" aria-label="Экосистема"><img src="/favicon.svg" alt=""><strong>DISSERIO</strong><span class="sp"></span>{bars}</nav>
<header class="hero"><p class="kick">{E(th["idea"])}</p><h1>{E(title)}</h1><p class="lead">{E(lead)}</p>{state}{cta}</header>
<main>{custom or ''}{sec}</main>
<footer>© DISSERIO. Независимый сервис консультаций. Фирменная деталь стиля: {E(th["detail"])}</footer></body></html>"""

CSS_TOOL = ".f{display:grid;gap:.8rem;grid-template-columns:repeat(auto-fit,minmax(14rem,1fr))}label{display:block;font-size:.9rem}input,select,textarea{width:100%;padding:.55rem .7rem;border:1px solid var(--line);border-radius:var(--r);background:var(--card);color:var(--fg);font:inherit}textarea{min-height:5rem}.out{white-space:pre-wrap;border:1px dashed var(--accent);border-radius:var(--r);padding:1rem;margin-top:1rem;min-height:3rem}.row{display:flex;gap:.6rem;flex-wrap:wrap;margin-top:.8rem}button{background:var(--accent);color:var(--onacc);border:0;border-radius:var(--r);padding:.6rem 1.1rem;font:inherit;font-weight:700;cursor:pointer}button.s{background:transparent;color:var(--fg);border:1px solid var(--line)}"
def citation_body():
    js = open(os.path.join(ROOT, "tools", "citation.js"), encoding="utf-8").read()
    return f'''<style>{CSS_TOOL}</style><section aria-labelledby="t"><h2 id="t">Заполните поля</h2>
<div class="f"><label>Стиль<select id="st"><option value="gost">ГОСТ Р 7.0.100-2018</option><option value="apa">APA 7</option></select></label>
<label>Тип источника<select id="ty"><option value="book">Книга</option><option value="article">Статья в журнале</option><option value="web">Сайт</option></select></label></div>
<div class="f" style="margin-top:.8rem"><label>Авторы (по одному на строку: Фамилия И. О.)<textarea id="authors"></textarea></label><label>Заглавие<input id="title"></label>
<label class="b">Город<input id="city"></label><label class="b">Издательство<input id="publisher"></label><label class="b">Страниц всего<input id="pages_b"></label>
<label class="a">Журнал<input id="journal"></label><label class="a">Том<input id="volume"></label><label class="a">Номер<input id="issue"></label><label class="a">Страницы (10-20)<input id="pages_a"></label><label class="a">DOI<input id="doi"></label>
<label class="w">Название сайта<input id="site"></label><label class="w">Адрес (URL)<input id="url"></label><label class="w">Дата обращения (ДД.ММ.ГГГГ)<input id="accessed"></label>
<label>Год<input id="year"></label></div>
<div class="row"><button id="add" type="button">Добавить в список</button><button class="s" id="copy" type="button">Копировать список</button><button class="s" id="clr" type="button">Очистить</button></div>
<div class="out" id="out" aria-live="polite">Список пока пуст.</div>
<p><small>Всё считается в вашем браузере, данные никуда не отправляются. Проверьте результат по требованиям вашей кафедры: правила могут отличаться. Список сортируется по алфавиту.</small></p></section>
<script>{js}
(function(){{const $=i=>document.getElementById(i);let list=[];
function vis(){{const t=$("ty").value;document.querySelectorAll(".b").forEach(e=>e.hidden=t!=="book");document.querySelectorAll(".a").forEach(e=>e.hidden=t!=="article");document.querySelectorAll(".w").forEach(e=>e.hidden=t!=="web");}}
$("ty").onchange=vis;vis();
function val(){{const t=$("ty").value;return{{authors:$("authors").value,title:$("title").value,city:$("city").value,publisher:$("publisher").value,pages:t==="book"?$("pages_b").value:$("pages_a").value,journal:$("journal").value,volume:$("volume").value,issue:$("issue").value,doi:$("doi").value,site:$("site").value,url:$("url").value,accessed:$("accessed").value,year:$("year").value}}}}
function draw(){{const o=$("out");o.textContent=list.length?list.slice().sort((a,b)=>a.localeCompare(b,"ru")).map((x,i)=>(i+1)+". "+x).join("\\n"):"Список пока пуст."}}
$("add").onclick=()=>{{const f=val();if(!f.title.trim()){{$("title").focus();return}}list.push(Cite[$("st").value]($("ty").value,f));draw()}};
$("clr").onclick=()=>{{list=[];draw()}};
$("copy").onclick=()=>{{if(navigator.clipboard)navigator.clipboard.writeText($("out").textContent)}};}})();
</script>'''

def main():
    shutil.rmtree(OUT, ignore_errors=True); n = 0; rep = []; cat = []
    for u in UNITS:
        uid = uid_of(u)
        if u["id"] in ("soavtor", "id", "pay", "admin", "status", "portal") or uid not in THEME: continue
        th = THEME[uid]
        if uid in PROD: title, lead = PROD[uid]; items = []; kind = "product"
        elif uid in NAMES: title = NAMES[uid]; lead = LEAD[uid]; items = ITEMS.get(uid, []); kind = "service"
        else: title = th["title"]; lead = th.get("lead") or th["idea"]; items = ITEMS.get(uid, []); kind = "tool"
        if uid == "portal": items = []; kind = "portal"
        d = os.path.join(OUT, u["host"]); os.makedirs(d)
        sb = site_builder(uid)
        if sb:
            tools = [{"slug": p["slug"], "title": p["title"], "lead": p["lead"]} for p in PAGES if p["unit"] == uid]
            idx = sb.build(d, u, page_indexable, tools)
        else:
            home = custom_home(uid, u, page_indexable(u, u.get("home")), title, lead)
            open(os.path.join(d, "index.html"), "w", encoding="utf-8").write(home or page(uid, th, title, lead, items, kind, u["host"], indexable=page_indexable(u, u.get("home"))))
            if home and os.path.isdir(os.path.join(ROOT, "sites", uid, "assets")):
                shutil.copytree(os.path.join(ROOT, "sites", uid, "assets"), os.path.join(d, "assets"))
            idx = {"/": page_indexable(u, u.get("home"))}
        src = os.path.join(BRAND, "units", f"{uid}.svg"); shutil.copy(src if os.path.exists(src) else os.path.join(BRAND, "mark-tile.svg"), os.path.join(d, "favicon.svg"))
        # свой значок у каждого сайта (владелец, 25.12.2026): его берут Google, Яндекс, Bing и экран телефона. Рисует DISSERIO/BRAND/make_unit_icons.py
        ico = os.path.join(BRAND, "units", f"{uid}.ico"); shutil.copy(ico if os.path.exists(ico) else os.path.join(BRAND, "favicon.ico"), os.path.join(d, "favicon.ico"))
        tch = os.path.join(BRAND, "units", f"{uid}-180.png")
        if os.path.exists(tch): os.makedirs(os.path.join(d, "assets"), exist_ok=True); shutil.copy(tch, os.path.join(d, "assets", "apple-touch-icon.png")); shutil.copy(tch, os.path.join(d, "apple-touch-icon.png"))
        # для отдельного Worker «только статика» на каждый сайт (D-P0-7): заголовки и страница 404 — файлами
        open(os.path.join(d, "_headers"), "w", encoding="utf-8").write(headers_file(u["host"]))
        own = bool(sb and getattr(sb, "OWN_PAGES", False))   # сайт сам собирает все свои страницы (и свою 404)
        if not (own and os.path.exists(os.path.join(d, "404.html"))): open(os.path.join(d, "404.html"), "w", encoding="utf-8").write(page(uid, th, "Страница не найдена", "Такой страницы нет. Вернитесь на главную сайта.", [], "tool", u["host"], custom=f'<p><a class="btn" href="/">На главную</a></p>', path="404.html"))
        if uid == "study" and not own:
            os.makedirs(os.path.join(d, "citation"))
            open(os.path.join(d, "citation", "index.html"), "w", encoding="utf-8").write(page(uid, th, "Генератор списка литературы", "ГОСТ Р 7.0.100-2018 и APA 7: книга, статья, сайт. Работает в браузере.", [], "tool", u["host"], custom=citation_body(), path="citation/", indexable=page_indexable(u, u.get("pages", {}).get("citation"))))
            idx["/citation/"] = page_indexable(u, u.get("pages", {}).get("citation"))
        for p in PAGES:
            if p["unit"] != uid or own: continue
            os.makedirs(os.path.join(d, p["slug"]))
            open(os.path.join(d, p["slug"], "index.html"), "w", encoding="utf-8").write(page(uid, th, p["title"], p["lead"], [], "tool", u["host"], custom=f"<style>{CSS_TOOL}</style>" + p["body"], path=p["slug"] + "/", indexable=page_indexable(u, p)))
            idx["/" + p["slug"] + "/"] = page_indexable(u, p)
            for a in p.get("assets", []): shutil.copy(os.path.join(ROOT, "tools", "vendor", a), os.path.join(d, p["slug"], a))
        for x in ([] if own else SVC.get(uid, [])):
            os.makedirs(os.path.join(d, x["slug"]))
            open(os.path.join(d, x["slug"], "index.html"), "w", encoding="utf-8").write(page(uid, th, x["service"], x["lead"], [], "tool", u["host"], custom=svc_body(x), path=x["slug"] + "/", indexable=page_indexable(u, x)))
            idx["/" + x["slug"] + "/"] = page_indexable(u, x)
        # счётчики инструментов — из единого статуса TRACEABILITY.csv (паспорт v4 §10), а не из старых tools/pages
        tr = [x for x in TRACE if x["тип"] == "инструмент" and x["сайт (поддомен)"] == uid]
        tw = sum(x["статус"].startswith("РАБОТАЕТ") for x in tr); tp = sum(x["статус"].startswith("ЧАСТИЧНО") for x in tr)
        tl = tw + tp; tt = len(tr)
        grp = "products" if uid in PROD else ("directions" if (uid in NAMES and uid != "portal") else "tools")
        cl = CATALOG_TEXT.get(uid, {})
        cat.append({"group": grp, "uid": uid, "host": u["host"], "title": cl.get("title", title), "lead": cl.get("ru", lead), "i18n": {k: v for k, v in cl.items() if k in ("en", "kk", "title_en", "title_kk")}, "services": len(SVC.get(uid, [])), "tools_live": tl, "tools_working": tw, "tools_partial": tp, "tools_total": tt})
        # в sitemap — только канонические индексируемые адреса; черновики и noindex туда не попадают
        urls = [x for x, ok in idx.items() if ok]
        sm = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + "".join(f"<url><loc>https://{u['host']}{x}</loc></url>\n" for x in sorted(set(urls))) + "</urlset>\n"
        open(os.path.join(d, "sitemap.xml"), "w", encoding="utf-8").write(sm)
        open(os.path.join(d, INDEXNOW_KEY + ".txt"), "w").write(INDEXNOW_KEY)
        if urls: open(os.path.join(d, "llms.txt"), "w", encoding="utf-8", newline="\n").write(llms(d, u, urls, cl.get("title", title), cl.get("ru", lead)))
        open(os.path.join(d, "robots.txt"), "w").write("User-agent: *\nAllow: /\nDisallow: /api/\n" + (f"Sitemap: https://{u['host']}/sitemap.xml\n" if urls else "")); n += 1; rep.append((u["host"], len(items)))
    import ads
    adn = {u["host"]: ads.inject(os.path.join(OUT, u["host"]), uid_of(u)) for u in UNITS if os.path.isdir(os.path.join(OUT, u["host"]))}
    print("реклама (Social Bar):", sum(1 for v in adn.values() if v), "сайтов,", sum(adn.values()), "страниц")
    shared_files([h for h, _ in rep])
    json.dump(cat, open(os.path.join(ROOT, "catalog.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(f"собрано сайтов: {n}"); [print(" ", h, c) for h, c in rep]

if __name__ == "__main__": main()
