"""business.disserio.com — «деловой отчёт»: мини-финмодель (вложения, цена, объём, расходы) пересчитывает окупаемость,
график денежного потока за 24 месяца меняется вживую. Расчёт по цифрам посетителя, не прогноз."""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(os.path.dirname(HERE), "_kit"))
import kit, svc  # noqa: E402

E = kit.E
UID = "business"
OWN_PAGES = True
FM = {
 "ru": dict(inv="Вложения на старт", price="Цена за единицу", vol="Продаж в месяц", var="Переменные расходы на единицу", fix="Постоянные расходы в месяц", profit="Прибыль в месяц", payback="Окупаемость", mo="мес.", never="не окупается",
            chart="Накопленный денежный поток, 24 месяца", note="Простая модель по вашим цифрам: без налогов, сезонности и роста. Полная модель — с вами, на ваших данных.", fig="Рис. 1", full="Сделать полную модель с вами"),
 "en": dict(inv="Startup investment", price="Price per unit", vol="Sales per month", var="Variable cost per unit", fix="Fixed costs per month", profit="Monthly profit", payback="Payback", mo="mo", never="no payback",
            chart="Cumulative cash flow, 24 months", note="A simple model from your numbers: no taxes, seasonality or growth. The full model is built with you, on your data.", fig="Fig. 1", full="Build the full model with us"),
 "kk": dict(inv="Бастапқы салым", price="Бірлік бағасы", vol="Айына сатылым", var="Бірлікке айнымалы шығын", fix="Айына тұрақты шығын", profit="Айлық пайда", payback="Өтелу", mo="ай", never="өтелмейді",
            chart="Жинақталған ақша ағыны, 24 ай", note="Сіздің сандарыңыз бойынша қарапайым модель: салықсыз, маусымдықсыз. Толық модель — сізбен бірге.", fig="1-сурет", full="Толық модельді бірге жасау"),
}
S = {
"ru": dict(name="Бизнес-аналитика", t_home="Бизнес-аналитика: финмодели, тендеры, исследования рынка, мониторинг конкурентов | DISSERIO",
  d_home="Анализ и мониторинг тендеров, сметы, производственная аналитика, исследования B2B-рынка, мониторинг конкурентов, видимость бренда в ИИ-поиске, локализация контента. Данные с источниками и датами.",
  h1="Цифры, на которые можно опереться", lead="Финмодели, тендеры, рынок и конкуренты — с источником и датой у каждой цифры. Попробуйте простую модель окупаемости ниже, а полную соберём на ваших данных.",
  cat_h="Услуги", form_ph="Что нужно решить: тендер, рынок, конкуренты, модель для банка или гранта; отрасль, регион, сроки",
  process=[("Вопрос", "Формулируем решение, которое нужно принять, и критерии."), ("Данные", "Собираем источники: открытые реестры, отчёты, ваши данные — с датами."), ("Анализ", "Модель, сравнение, выводы с допущениями на виду."), ("Отчёт", "Таблицы, графики, файл модели, который можно пересчитать.")],
  principles=["У каждой цифры — источник и дата.", "Допущения модели видны и меняются вами.", "Не выдумываем объёмы рынка и «закрытую статистику».", "Не обещаем победу в тендере — помогаем подготовиться и не пропустить требования."],
  faq=[("Для банка или гранта подойдёт?", "Да: структура модели и допущения — под требования банка или фонда. Подпись и ответственность за бизнес-план — ваши."), ("Откуда данные по тендерам?", "Из открытых порталов закупок (например, goszakup.gov.kz, zakupki.gov.ru) и вашего доступа к площадкам."), ("Что такое видимость в ИИ-поиске?", "Как часто и как ИИ-ассистенты упоминают ваш бренд по выбранным запросам — с выборкой, датой и методикой.")]),
"en": dict(name="Business analytics", t_home="Business analytics: financial models, tenders, market research, competitor monitoring | DISSERIO",
  d_home="Tender analysis and monitoring, cost estimates, production analytics, B2B market research, competitor monitoring, brand visibility in AI search, content localization. Every figure sourced and dated.",
  h1="Numbers you can rely on", lead="Financial models, tenders, markets and competitors — every figure with a source and date. Try the simple payback model below; we'll build the full one on your data.",
  cat_h="Services", form_ph="What you need to decide: tender, market, competitors, a model for a bank or grant; industry, region, timeline",
  process=[("Question", "We pin down the decision to be made and the criteria."), ("Data", "Sources: public registries, reports, your data — all dated."), ("Analysis", "Model, comparison, conclusions with visible assumptions."), ("Report", "Tables, charts and a model file you can recalculate.")],
  principles=["Every figure has a source and a date.", "Model assumptions are visible and editable by you.", "We don't invent market sizes or “insider statistics”.", "We don't promise tender wins — we help you prepare and miss nothing."],
  faq=[("Will it work for a bank or grant?", "Yes: structure and assumptions follow the bank's or fund's requirements. The business plan's signature and responsibility are yours."), ("Where does tender data come from?", "Public procurement portals and your access to e-procurement platforms."), ("What is AI search visibility?", "How often and how AI assistants mention your brand for chosen queries — with sample, date and method.")]),
"kk": dict(name="Бизнес-аналитика", t_home="Бизнес-аналитика: қаржы модельдері, тендерлер, нарықты зерттеу | DISSERIO",
  d_home="Тендерлерді талдау және мониторинг, сметалар, өндірістік аналитика, B2B нарығын зерттеу, бәсекелестер мониторингі, ЖИ-іздеудегі бренд көрінушілігі. Дереккөз бен күні бар деректер.",
  h1="Сенуге болатын сандар", lead="Қаржы модельдері, тендерлер, нарық және бәсекелестер — әр санның дереккөзі мен күні бар. Төмендегі қарапайым өтелу моделін байқап көріңіз.",
  cat_h="Қызметтер", form_ph="Не шешу керек: тендер, нарық, бәсекелестер, банк немесе грант үшін модель; сала, өңір, мерзім",
  process=[("Сұрақ", "Қабылдау керек шешімді және критерийлерді анықтаймыз."), ("Деректер", "Дереккөздерді жинаймыз: ашық тізілімдер, есептер, деректеріңіз."), ("Талдау", "Модель, салыстыру, жорамалдары көрінетін қорытындылар."), ("Есеп", "Кестелер, графиктер, қайта есептеуге болатын модель файлы.")],
  principles=["Әр санның дереккөзі мен күні бар.", "Модель жорамалдары көрінеді және оларды өзгерте аласыз.", "Нарық көлемін ойдан шығармаймыз.", "Тендерде жеңіске уәде бермейміз."],
  faq=[("Банк немесе грант үшін жарай ма?", "Иә: құрылым мен жорамалдар банк немесе қор талаптарына сай."), ("Тендер деректері қайдан?", "Ашық сатып алу порталдарынан (мысалы, goszakup.gov.kz)."), ("ЖИ-іздеудегі көрінушілік деген не?", "ЖИ көмекшілері брендіңізді таңдалған сұраныстар бойынша қаншалықты жиі атайды.")]),
}
for l in S: S[l]["js"] = FM[l]
NAMES = {
 "en": {"production-analytics": ("Production analytics and data integration", "Plant data in one place: output, downtime, quality."), "tender-analysis": ("Tender and technical documentation analysis", "Requirements, risks and checklists from tender documents."),
        "tender-monitoring": ("Procurement monitoring and tender filtering", "Relevant tenders found and filtered for you."), "ai-visibility": ("AI search visibility", "How AI assistants present your brand, measured."),
        "content-localization": ("Content localization into several languages", "Texts adapted for each market, checked by people."), "b2b-research": ("B2B buyer and company research", "Who buys, how they decide, with sources."),
        "competitor-monitoring": ("Competitor and market monitoring", "Prices, products and news of competitors, regularly."), "tender-estimates": ("Cost estimates and bills of quantities for tenders", "Estimates prepared to the tender's requirements.")},
 "kk": {"production-analytics": ("Өндірістік аналитика, деректерді біріктіру", "Өндіріс деректері бір жерде: көлем, тоқтап қалулар, сапа."), "tender-analysis": ("Тендерлер мен техникалық құжаттаманы талдау", "Тендер құжаттарынан талаптар мен тәуекелдер."),
        "tender-monitoring": ("Сатып алуларды бақылау, тендерлерді сүзу", "Қажетті тендерлерді табу және сүзу."), "ai-visibility": ("ЖИ-іздеудегі көрінушілік", "ЖИ көмекшілері брендіңізді қалай көрсетеді."),
        "content-localization": ("Контентті бірнеше тілге локализациялау", "Әр нарыққа бейімделген мәтіндер."), "b2b-research": ("B2B сатып алушылар мен компанияларды зерттеу", "Кім сатып алады, қалай шешеді."),
        "competitor-monitoring": ("Бәсекелестер мен нарық мониторингі", "Бәсекелестердің бағалары, өнімдері мен жаңалықтары."), "tender-estimates": ("Тендерлерге сметалар мен көлем ведомостері", "Тендер талаптарына сай сметалар.")}}
TAGS = {"tender-analysis": ["tender"], "tender-monitoring": ["tender"], "tender-estimates": ["tender"], "b2b-research": ["market"], "competitor-monitoring": ["market"], "ai-visibility": ["market"], "production-analytics": ["ops"], "content-localization": ["market"]}
FILTERS = {"ru": [("tender", "Тендеры"), ("market", "Рынок"), ("ops", "Производство")], "en": [("tender", "Tenders"), ("market", "Market"), ("ops", "Operations")], "kk": [("tender", "Тендерлер"), ("market", "Нарық"), ("ops", "Өндіріс")]}


def hero(lang, s):
    f = FM[lang]
    inp = lambda k, v, st="1": f'<label class="bz-f"><span>{E(f[k])}</span><input id="bz-{k}" type="number" inputmode="decimal" min="0" step="{st}" value="{v}"></label>'
    return f"""<section class="bz-hero"><div class="bz-txt"><h1>{E(s['h1'])}</h1><p class="v-lead">{E(s['lead'])}</p></div>
<div class="bz-model"><div class="bz-in">{inp('inv', 3000000, 1000)}{inp('price', 4500, 10)}{inp('vol', 400)}{inp('var', 2100, 10)}{inp('fix', 520000, 1000)}</div>
<div class="bz-out"><table class="bz-t"><tr><th>{E(f['profit'])}</th><td id="bz-profit">—</td></tr><tr><th>{E(f['payback'])}</th><td id="bz-pb">—</td></tr></table>
<figure class="bz-fig"><svg id="bz-chart" viewBox="0 0 480 200" preserveAspectRatio="none" role="img" aria-label="{E(f['chart'])}"></svg><figcaption><b>{E(f['fig'])}.</b> {E(f['chart'])}</figcaption></figure>
<p class="bz-note">{E(f['note'])}</p><a class="v-cta" href="#brief">{E(f['full'])}</a></div></div></section>"""


CFG = dict(uid=UID, here=HERE, S=S, svc_names=NAMES, tags=TAGS, filters=FILTERS, hero=hero, fonts=[("Wix Madefor Display", "wix-madefor-display"), ("IBM Plex Mono", "ibm-plex-mono")],
           light={"bg": "#f7f6f2", "fg": "#17191c", "accent": "#1f5f8b", "link": "#1f5f8b", "onacc": "#ffffff"}, dark={"bg": "#111315", "fg": "#e7e8ea", "accent": "#6cb2e4", "link": "#8cc3ea", "onacc": "#111315"},
           preload=["wix-madefor-display-latin.woff2"])


def records(u): return svc.records_for(UID, u)
def is_indexable(u, rel, page_indexable): return page_indexable(u, records(u).get(rel))
def build(d, u, page_indexable, tools=()): return svc.build(CFG, d, u, page_indexable)
