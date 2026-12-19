"""software.disserio.com — «инженерный минимализм»: конфигуратор проекта. Выбираете тип и функции — справа растёт схема продукта
из блоков и ориентир по срокам. Стоимость — только после оценки (цены владельцем не утверждены)."""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(os.path.dirname(HERE), "_kit"))
import kit, svc  # noqa: E402

E = kit.E
UID = "software"
OWN_PAGES = True

# тип: (недели мин, макс, базовые блоки, услуга); функция: (+недели мин, макс, блок)
TYPES = {"site": (3, 6, ["ui", "cms"], "corporate-site"), "shop": (6, 12, ["ui", "catalog", "cms"], "shop-integrations"), "saas": (10, 20, ["ui", "api", "db"], "saas-webapp"),
         "internal": (6, 14, ["ui", "api", "db"], "excel-to-app"), "etl": (4, 10, ["etl", "db"], "data-engineering"), "desktop": (8, 18, ["app", "db"], "desktop-engineering")}
FEATS = {"auth": (1, 2, "auth"), "pay": (1, 3, "pay"), "admin": (2, 3, "admin"), "erp": (2, 5, "erp"), "i18n": (1, 2, "i18n"), "pwa": (1, 3, "pwa"), "analytics": (1, 2, "analytics"), "api": (1, 3, "pubapi")}
T = {
 "ru": dict(types={"site": "Сайт компании", "shop": "Интернет-магазин", "saas": "SaaS / веб-сервис", "internal": "Внутренняя система", "etl": "Данные и интеграции", "desktop": "Десктоп-приложение"},
            feats={"auth": "Личный кабинет", "pay": "Онлайн-оплата", "admin": "Админ-панель", "erp": "1С / CRM / ERP", "i18n": "Несколько языков", "pwa": "Мобильная версия / PWA", "analytics": "Аналитика и отчёты", "api": "Открытый API"},
            blocks={"ui": "Интерфейс", "cms": "Управление контентом", "catalog": "Каталог", "api": "Серверный API", "db": "База данных", "etl": "Загрузка и обработка данных", "app": "Приложение", "auth": "Вход и роли", "pay": "Платёжный шлюз", "admin": "Админка", "erp": "Обмен с 1С / CRM", "i18n": "Локализация", "pwa": "PWA", "analytics": "Отчёты", "pubapi": "API для партнёров", "user": "Пользователи"},
            kind="Что делаем", with_="Что внутри", schema="Схема продукта", weeks="Ориентир по срокам", wk="нед.", svc_link="Подходящая услуга", est_note="Ориентир по опыту похожих проектов, не оферта. Точный срок и стоимость — после брифа и разбора требований.", send="Отправить конфигурацию в бриф"),
 "en": dict(types={"site": "Company website", "shop": "Online store", "saas": "SaaS / web service", "internal": "Internal system", "etl": "Data & integrations", "desktop": "Desktop app"},
            feats={"auth": "User accounts", "pay": "Online payments", "admin": "Admin panel", "erp": "ERP / CRM sync", "i18n": "Multiple languages", "pwa": "Mobile / PWA", "analytics": "Analytics & reports", "api": "Public API"},
            blocks={"ui": "Interface", "cms": "Content management", "catalog": "Catalog", "api": "Server API", "db": "Database", "etl": "Data loading & processing", "app": "Application", "auth": "Sign-in & roles", "pay": "Payment gateway", "admin": "Admin", "erp": "ERP / CRM sync", "i18n": "Localization", "pwa": "PWA", "analytics": "Reports", "pubapi": "Partner API", "user": "Users"},
            kind="What we build", with_="What's inside", schema="Product schema", weeks="Timeline guide", wk="wks", svc_link="Matching service", est_note="A guide based on similar projects, not an offer. Exact timeline and cost follow the brief and requirements review.", send="Send this setup to the brief"),
 "kk": dict(types={"site": "Компания сайты", "shop": "Интернет-дүкен", "saas": "SaaS / веб-сервис", "internal": "Ішкі жүйе", "etl": "Деректер және интеграциялар", "desktop": "Десктоп қосымша"},
            feats={"auth": "Жеке кабинет", "pay": "Онлайн төлем", "admin": "Әкімші панелі", "erp": "1С / CRM / ERP", "i18n": "Бірнеше тіл", "pwa": "Мобильді нұсқа / PWA", "analytics": "Аналитика және есептер", "api": "Ашық API"},
            blocks={"ui": "Интерфейс", "cms": "Контентті басқару", "catalog": "Каталог", "api": "Серверлік API", "db": "Дерекқор", "etl": "Деректерді жүктеу және өңдеу", "app": "Қосымша", "auth": "Кіру және рөлдер", "pay": "Төлем шлюзі", "admin": "Әкімші", "erp": "1С / CRM алмасу", "i18n": "Локализация", "pwa": "PWA", "analytics": "Есептер", "pubapi": "Серіктестерге API", "user": "Пайдаланушылар"},
            kind="Не жасаймыз", with_="Ішінде не бар", schema="Өнім схемасы", weeks="Мерзім бағдары", wk="апта", svc_link="Сәйкес қызмет", est_note="Ұқсас жобалар тәжірибесі бойынша бағдар, оферта емес. Нақты мерзім мен құн — брифтен кейін.", send="Конфигурацияны брифке жіберу"),
}
S = {
"ru": dict(name="Разработка ПО", t_home="Разработка ПО на заказ: веб-приложения, SaaS, интеграции, внутренние системы | DISSERIO",
  d_home="Веб-приложения и SaaS, внутренние системы вместо Excel, интернет-магазины с интеграциями, ETL, модернизация, автотесты и DevOps. Конфигуратор проекта со схемой и ориентиром по срокам.",
  h1="Соберите проект — увидите схему и срок", lead="Выберите, что нужно сделать, и отметьте функции. Схема продукта и ориентир по срокам строятся сразу, без заявки.", cat_h="Услуги",
  form_ph="Что делаем, для кого, какие системы уже есть, сроки, ссылки на ТЗ или примеры",
  process=[("Discovery", "Разбираем задачу, пользователей и ограничения, фиксируем требования."), ("Архитектура и UI", "Схема системы, прототип интерфейса, план релизов."), ("Разработка и тесты", "Итерации по 1–2 недели с демонстрацией, автотесты на ключевые сценарии."), ("Запуск и поддержка", "Развёртывание, мониторинг, передача кода и документации.")],
  principles=["Код и права на него — ваши: репозиторий с первого дня.", "Показываем работающий результат каждые 1–2 недели, а не в конце.", "Не обещаем «сделать за неделю» то, что требует месяц.", "Безопасность по умолчанию: секреты вне кода, резервные копии, журналы."],
  faq=[("Какой стек?", "Подбираем под задачу: чаще TypeScript, Python, PostgreSQL, Cloudflare, Supabase. Если у вас уже есть стек — работаем в нём."), ("Можно ли начать с прототипа?", "Да, часто это лучший первый шаг: кликабельный прототип и оценка до разработки."), ("Работаете по договору?", "Да, с этапами и приёмкой. Условия обсуждаем после брифа.")]),
"en": dict(name="Software", t_home="Custom software development: web apps, SaaS, integrations, internal systems | DISSERIO",
  d_home="Web apps and SaaS, internal systems that replace spreadsheets, online stores with integrations, ETL, modernization, test automation and DevOps. A project configurator with a schema and timeline guide.",
  h1="Configure a project — see the schema and timeline", lead="Pick what you need and tick the features. A product schema and timeline guide appear instantly, no form required.", cat_h="Services",
  form_ph="What we're building, for whom, existing systems, deadline, links to specs or examples",
  process=[("Discovery", "We study the task, users and constraints and fix the requirements."), ("Architecture & UI", "System schema, interface prototype, release plan."), ("Build & test", "1–2 week iterations with demos, automated tests on key flows."), ("Launch & support", "Deployment, monitoring, handover of code and docs.")],
  principles=["The code and its rights are yours: a repository from day one.", "Working results every 1–2 weeks, not at the end.", "We don't promise a week for what takes a month.", "Secure by default: secrets out of code, backups, logs."],
  faq=[("Which stack?", "Whatever fits: usually TypeScript, Python, PostgreSQL, Cloudflare, Supabase. If you already have a stack, we work in it."), ("Can we start with a prototype?", "Yes, often the best first step: a clickable prototype and estimate before development."), ("Do you work under contract?", "Yes, with milestones and acceptance. Terms are discussed after the brief.")]),
"kk": dict(name="БЖ әзірлеу", t_home="Тапсырыспен бағдарламалық жасақтама: веб-қосымшалар, SaaS, интеграциялар | DISSERIO",
  d_home="Веб-қосымшалар және SaaS, Excel орнына ішкі жүйелер, интеграциялары бар интернет-дүкендер, ETL, жаңғырту, автотесттер және DevOps.",
  h1="Жобаны жинаңыз — схема мен мерзімді көресіз", lead="Не керегін таңдап, функцияларды белгілеңіз. Өнім схемасы мен мерзім бағдары өтінімсіз бірден құрылады.", cat_h="Қызметтер",
  form_ph="Не жасаймыз, кім үшін, қандай жүйелер бар, мерзім, ТТ сілтемелері",
  process=[("Discovery", "Тапсырманы, пайдаланушылар мен шектеулерді талдап, талаптарды бекітеміз."), ("Архитектура және UI", "Жүйе схемасы, интерфейс прототипі, релиз жоспары."), ("Әзірлеу және тест", "Көрсетілімі бар 1–2 апталық итерациялар."), ("Іске қосу және қолдау", "Орналастыру, мониторинг, код пен құжаттаманы беру.")],
  principles=["Код және оған құқықтар — сіздікі.", "Жұмыс істейтін нәтижені әр 1–2 апта сайын көрсетеміз.", "Бір айлық жұмысты «бір аптада» деп уәде етпейміз.", "Әдепкі қауіпсіздік: құпиялар кодтан тыс, сақтық көшірмелер."],
  faq=[("Қандай стек?", "Тапсырмаға қарай: көбіне TypeScript, Python, PostgreSQL, Cloudflare, Supabase."), ("Прототиптен бастауға бола ма?", "Иә, көбіне бұл ең жақсы бірінші қадам."), ("Шартпен жұмыс істейсіз бе?", "Иә, кезеңдермен және қабылдаумен.")]),
}
for l in S: S[l]["js"] = T[l]
NAMES = {
 "en": {"excel-to-app": ("Internal web systems, Excel → apps", "Turn spreadsheets and manual processes into a proper web system."), "b2b-catalog": ("B2B catalogs, PIM, e-commerce integrations", "Product catalogs for dealers with prices, stock and integrations."),
        "saas-webapp": ("SaaS and web application development", "From MVP to a production web service with accounts and billing."), "data-engineering": ("Data engineering and ETL", "Pipelines that collect, clean and load your data."),
        "wcag-audit": ("WCAG accessibility audit and fixes", "Find and fix accessibility barriers on your site."), "shop-integrations": ("Online stores with integrations", "Stores connected to inventory, ERP, payments and delivery."),
        "localization-seo": ("Multilingual localization and SEO", "Language versions with correct hreflang and local content."), "corporate-site": ("Corporate websites", "Fast, accessible company sites you can edit yourself."),
        "test-automation": ("Software and API test automation", "Automated tests for key user flows and APIs."), "legacy-modernization": ("Legacy software modernization", "Move old systems to a maintainable stack step by step."),
        "desktop-engineering": ("Desktop engineering applications", "Desktop tools for engineering calculations and CAD workflows."), "product-data": ("Product data management, B2B catalogs", "Clean, structured product data across channels."),
        "basic-security": ("Basic cyber protection and backups", "Backups, access control and basic hardening for small teams."), "devops-monitoring": ("DevOps and cloud monitoring", "CI/CD, infrastructure as code, monitoring and alerts.")},
 "kk": {"excel-to-app": ("Ішкі веб-жүйелер, Excel → қосымшалар", "Кестелер мен қолмен жұмысты толыққанды веб-жүйеге айналдыру."), "b2b-catalog": ("B2B каталогтар, PIM, интеграциялар", "Бағалары, қалдықтары және интеграциялары бар дилер каталогтары."),
        "saas-webapp": ("SaaS және веб-қосымшалар әзірлеу", "MVP-ден кабинеті мен төлемі бар жұмыс сервисіне дейін."), "data-engineering": ("Data Engineering және ETL", "Деректерді жинайтын, тазартатын және жүктейтін құбырлар."),
        "wcag-audit": ("WCAG қолжетімділік аудиті", "Сайттағы қолжетімділік кедергілерін табу және түзету."), "shop-integrations": ("Интеграциялары бар интернет-дүкендер", "Қоймаға, ERP-ге, төлем мен жеткізуге қосылған дүкендер."),
        "localization-seo": ("Көптілді локализация және SEO", "Дұрыс hreflang пен жергілікті мазмұны бар тілдік нұсқалар."), "corporate-site": ("Корпоративтік сайттар", "Өзіңіз өңдей алатын жылдам компания сайттары."),
        "test-automation": ("БЖ және API автотестілеу", "Негізгі сценарийлер мен API үшін автотесттер."), "legacy-modernization": ("Ескірген БЖ-ны жаңғырту", "Ескі жүйелерді қолдауға ыңғайлы стекке кезең-кезеңімен көшіру."),
        "desktop-engineering": ("Десктоп инженерлік қосымшалар", "Инженерлік есептер мен CAD үшін десктоп құралдар."), "product-data": ("Тауар деректерін басқару", "Арналар бойынша таза, құрылымды тауар деректері."),
        "basic-security": ("Базалық киберқорғау, сақтық көшірме", "Шағын командаларға сақтық көшірме және қолжетімділікті басқару."), "devops-monitoring": ("DevOps және бұлтты мониторинг", "CI/CD, инфрақұрылым код ретінде, мониторинг.")}}
TAGS = {"excel-to-app": ["build"], "b2b-catalog": ["build", "data"], "saas-webapp": ["build"], "data-engineering": ["data"], "wcag-audit": ["quality"], "shop-integrations": ["build"], "localization-seo": ["quality"], "corporate-site": ["build"],
        "test-automation": ["quality", "ops"], "legacy-modernization": ["build", "ops"], "desktop-engineering": ["build"], "product-data": ["data"], "basic-security": ["ops"], "devops-monitoring": ["ops"]}
FILTERS = {"ru": [("build", "Разработка"), ("data", "Данные"), ("quality", "Качество"), ("ops", "Эксплуатация")], "en": [("build", "Build"), ("data", "Data"), ("quality", "Quality"), ("ops", "Operations")], "kk": [("build", "Әзірлеу"), ("data", "Деректер"), ("quality", "Сапа"), ("ops", "Пайдалану")]}


def hero(lang, s):
    t = T[lang]
    types = "".join(f'<label class="sw-opt"><input type="radio" name="sw-type" value="{k}"{" checked" if k == "saas" else ""}><span>{E(v)}</span></label>' for k, v in t["types"].items())
    feats = "".join(f'<label class="sw-opt sw-chk"><input type="checkbox" name="sw-feat" value="{k}"{" checked" if k in ("auth", "admin") else ""}><span>{E(v)}</span></label>' for k, v in t["feats"].items())
    model = json.dumps({"types": TYPES, "feats": FEATS})
    return f"""<section class="sw-hero"><div class="sw-intro"><h1>{E(s['h1'])}</h1><p class="v-lead">{E(s['lead'])}</p></div>
<script type="application/json" id="sw-model">{model}</script><div class="sw-conf" id="sw-conf">
<div class="sw-left"><fieldset><legend>{E(t['kind'])}</legend><div class="sw-opts">{types}</div></fieldset><fieldset><legend>{E(t['with_'])}</legend><div class="sw-opts">{feats}</div></fieldset></div>
<div class="sw-right"><p class="sw-k">{E(t['schema'])}</p><div class="sw-schema" id="sw-schema" aria-live="polite"></div>
<div class="sw-est"><div><p class="sw-k">{E(t['weeks'])}</p><p class="sw-w" id="sw-weeks"></p></div><div><p class="sw-k">{E(t['svc_link'])}</p><a id="sw-svc" class="sw-svc" href="#"></a></div></div>
<p class="sw-note">{E(t['est_note'])}</p><button type="button" class="v-cta sw-send" id="sw-send">{E(t['send'])}</button></div></div></section>"""


CFG = dict(uid=UID, here=HERE, S=S, svc_names=NAMES, tags=TAGS, filters=FILTERS, hero=hero, fonts=[("Geologica", "geologica"), ("JetBrains Mono", "jetbrains-mono")],
           light={"bg": "#ffffff", "fg": "#0e1116", "accent": "#0b7a5c", "link": "#0b7a5c", "onacc": "#ffffff"}, dark={"bg": "#0b0d10", "fg": "#e6e9ed", "accent": "#34d3a0", "link": "#5ee0b6", "onacc": "#0b0d10"},
           preload=["geologica-latin.woff2"])


def records(u): return svc.records_for(UID, u)
def is_indexable(u, rel, page_indexable): return page_indexable(u, records(u).get(rel))
def build(d, u, page_indexable, tools=()): return svc.build(CFG, d, u, page_indexable)
