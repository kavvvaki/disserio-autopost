"""technical.disserio.com — «документ-регламент»: разворот паспорта оборудования; наведение или нажатие на раздел показывает,
что в нём и по какому стандарту (ГОСТ 2.601-2019, 2.610-2019). Нумерованные разделы, таблицы характеристик, QR."""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(os.path.dirname(HERE), "_kit"))
import kit, svc  # noqa: E402

E = kit.E
UID = "technical"
OWN_PAGES = True
SEC = {
 "ru": [("Общие сведения", "Наименование, обозначение, изготовитель, дата выпуска, заводской номер.", "ГОСТ 2.610-2019, раздел паспорта"), ("Основные технические данные", "Характеристики в таблице: мощность, давление, габариты, масса — с единицами и допусками.", "ГОСТ 2.610-2019"),
        ("Комплектность", "Что входит в поставку: узлы, ЗИП, документы.", "ГОСТ 2.601-2019"), ("Ресурсы и сроки службы", "Назначенный ресурс, срок службы и хранения, условия.", "ГОСТ 2.610-2019"),
        ("Сведения о ТО и ремонте", "Журнал работ: даты, исполнители, замены — в цифровом виде с историей.", "Регламент предприятия"), ("QR-метка", "Ссылка на цифровую карточку: документы, инструкции, история обслуживания.", "Цифровой паспорт")],
 "en": [("General information", "Name, designation, manufacturer, production date, serial number.", "Operating documentation standards"), ("Main technical data", "Specs in a table: power, pressure, dimensions, weight — with units and tolerances.", "Specification table"),
        ("Scope of supply", "What's delivered: assemblies, spare parts, documents.", "Delivery set"), ("Service life", "Assigned life, service and storage periods, conditions.", "Lifetime data"),
        ("Maintenance and repair log", "Work log: dates, technicians, replacements — digital, with history.", "Company procedure"), ("QR label", "Link to the digital record: documents, manuals, service history.", "Digital passport")],
 "kk": [("Жалпы мәліметтер", "Атауы, белгіленуі, өндіруші, шығарылған күні, зауыттық нөмірі.", "МемСТ 2.610-2019"), ("Негізгі техникалық деректер", "Кестедегі сипаттамалар: қуат, қысым, габариттер, масса.", "МемСТ 2.610-2019"),
        ("Жиынтықтылық", "Жеткізілімге не кіреді: тораптар, ҚАЖ, құжаттар.", "МемСТ 2.601-2019"), ("Ресурстар мен қызмет мерзімдері", "Тағайындалған ресурс, қызмет және сақтау мерзімі.", "МемСТ 2.610-2019"),
        ("ТҚ және жөндеу туралы мәліметтер", "Жұмыс журналы: күндер, орындаушылар, ауыстырулар.", "Кәсіпорын регламенті"), ("QR-белгі", "Цифрлық карточкаға сілтеме: құжаттар, нұсқаулықтар, қызмет тарихы.", "Цифрлық паспорт")],
}
PS = {"ru": dict(title="Паспорт", item="Насосный агрегат НА-40", sample="Образец разворота", hint="Наведите или нажмите на раздел", std="Стандарт", spec=[("Подача", "40 м³/ч"), ("Напор", "32 м"), ("Мощность", "7,5 кВт"), ("Масса", "186 кг")]),
      "en": dict(title="Passport", item="Pump unit PU-40", sample="Sample spread", hint="Hover or tap a section", std="Standard", spec=[("Flow", "40 m³/h"), ("Head", "32 m"), ("Power", "7.5 kW"), ("Weight", "186 kg")]),
      "kk": dict(title="Паспорт", item="НА-40 сорғы агрегаты", sample="Жайма үлгісі", hint="Бөлімге апарыңыз немесе басыңыз", std="Стандарт", spec=[("Беріліс", "40 м³/сағ"), ("Арын", "32 м"), ("Қуат", "7,5 кВт"), ("Масса", "186 кг")])}
S = {
"ru": dict(name="Техдокументация", t_home="Техническая документация: паспорта оборудования, инструкции, каталоги запчастей, IoT | DISSERIO",
  d_home="Цифровые паспорта оборудования и CMMS Lite, технические паспорта и инструкции, SOP, каталоги запчастей, оцифровка архивов, Digital Product Passport, мониторинг оборудования и энергии, техперевод.",
  h1="Паспорта и инструкции, которые находятся за секунду", lead="Составляем и оцифровываем техническую документацию: паспорта, инструкции, каталоги запчастей. QR на оборудовании ведёт к актуальной версии и истории обслуживания.",
  cat_h="Услуги", form_ph="Какое оборудование, сколько единиц, какие документы есть (бумага, PDF, чертежи), что нужно: паспорт, инструкция, каталог, перевод, оцифровка",
  process=[("Обследование", "Перечень оборудования и документов, требования стандартов и заказчика."), ("Структура", "Шаблон паспорта или инструкции, справочники, правила версий."), ("Наполнение", "Тексты, таблицы, схемы, переводы; проверка специалистом."), ("Публикация", "PDF и цифровые карточки с QR, история редакций.")],
  principles=["Документ не выдаём за сертифицированный, если его не проверил уполномоченный орган.", "У каждой редакции — номер, дата и автор изменений.", "Технические данные берём из ваших источников и отмечаем, откуда.", "Переводы технических текстов проверяет специалист по отрасли."],
  faq=[("По каким стандартам?", "Эксплуатационные документы — по ГОСТ 2.601-2019 и ГОСТ 2.610-2019, если не требуется иное; для экспорта — по требованиям страны и заказчика."), ("Что такое CMMS Lite?", "Простая система учёта оборудования: карточки, документы, график ТО и журнал ремонтов, доступ по QR с телефона."), ("Работаете с бумажным архивом?", "Да: сканируем, распознаём, раскладываем по оборудованию и связываем с цифровыми карточками.")]),
"en": dict(name="Technical docs", t_home="Technical documentation: equipment passports, manuals, spare parts catalogs, IoT | DISSERIO",
  d_home="Digital equipment passports and CMMS Lite, technical passports and manuals, SOPs, spare parts catalogs, archive digitization, Digital Product Passport, equipment and energy monitoring, technical translation.",
  h1="Passports and manuals you find in a second", lead="We write and digitize technical documentation: passports, manuals, spare parts catalogs. A QR code on the equipment opens the current version and service history.",
  cat_h="Services", form_ph="Which equipment, how many units, what documents exist (paper, PDF, drawings), what you need: passport, manual, catalog, translation, digitization",
  process=[("Survey", "Equipment and document inventory, standards and client requirements."), ("Structure", "Passport or manual template, reference lists, versioning rules."), ("Content", "Text, tables, diagrams, translations; specialist review."), ("Publishing", "PDF and digital records with QR, revision history.")],
  principles=["We never present a document as certified unless an authorized body has checked it.", "Every revision has a number, date and author.", "Technical data comes from your sources, and we note which.", "Technical translations are reviewed by an industry specialist."],
  faq=[("Which standards?", "Operating documents follow GOST 2.601-2019 and 2.610-2019 unless otherwise required; for export, the destination country's and client's requirements."), ("What is CMMS Lite?", "Simple equipment management: records, documents, maintenance schedule and repair log, opened by QR from a phone."), ("Do you handle paper archives?", "Yes: scanning, recognition, filing by equipment and linking to digital records.")]),
"kk": dict(name="Техқұжаттама", t_home="Техникалық құжаттама: жабдық паспорттары, нұсқаулықтар, қосалқы бөлшектер каталогтары | DISSERIO",
  d_home="Жабдықтың цифрлық паспорттары және CMMS Lite, техникалық паспорттар мен нұсқаулықтар, SOP, қосалқы бөлшектер каталогтары, мұрағаттарды цифрландыру, техникалық аударма.",
  h1="Бір секундта табылатын паспорттар мен нұсқаулықтар", lead="Техникалық құжаттаманы жасаймыз және цифрландырамыз. Жабдықтағы QR өзекті нұсқаға және қызмет көрсету тарихына апарады.",
  cat_h="Қызметтер", form_ph="Қандай жабдық, қанша бірлік, қандай құжаттар бар, не керек: паспорт, нұсқаулық, каталог, аударма, цифрландыру",
  process=[("Зерттеу", "Жабдық пен құжаттар тізімі, стандарттар талаптары."), ("Құрылым", "Паспорт немесе нұсқаулық үлгісі, нұсқа ережелері."), ("Толтыру", "Мәтіндер, кестелер, схемалар, аудармалар; маман тексеруі."), ("Жариялау", "PDF және QR бар цифрлық карточкалар.")],
  principles=["Уәкілетті орган тексермесе, құжатты сертификатталған деп бермейміз.", "Әр редакцияның нөмірі, күні және авторы бар.", "Техникалық деректерді сіздің дереккөздеріңізден аламыз.", "Техникалық аудармаларды сала маманы тексереді."],
  faq=[("Қандай стандарттар бойынша?", "Пайдалану құжаттары — МемСТ 2.601-2019 және 2.610-2019 бойынша."), ("CMMS Lite деген не?", "Жабдықты есепке алудың қарапайым жүйесі: карточкалар, құжаттар, ТҚ кестесі, телефоннан QR арқылы."), ("Қағаз мұрағатпен жұмыс істейсіз бе?", "Иә: сканерлеп, танып, жабдық бойынша реттейміз.")]),
}
NAMES = {
 "en": {"equipment-passports": ("Digital equipment passports and CMMS Lite", "Equipment records, documents and maintenance by QR."), "tech-archive-digitizing": ("Technical archive and drawing digitization", "Paper archives scanned, recognized and filed by equipment."),
        "spare-parts-catalog": ("Digital spare parts catalogs and cross-references", "Searchable parts catalogs with exploded views and equivalents."), "tech-passports-manuals": ("Technical passports and digital manuals", "Passports and manuals to standards, in PDF and online."),
        "sop-instructions": ("SOPs and digital work instructions", "Step-by-step instructions with photos for shop floor staff."), "dpp-data": ("Digital Product Passport data preparation", "Product data structured for upcoming DPP requirements."),
        "predictive-maintenance": ("Predictive maintenance", "Failure risk estimated from equipment data."), "digital-twins": ("Digital twins of equipment", "A live model of equipment linked to its data."),
        "industrial-iot": ("Industrial IoT and equipment monitoring", "Sensors and dashboards for equipment status."), "energy-monitoring": ("Plant energy monitoring", "Energy use by line and shift, with anomalies."),
        "production-instructions-translation": ("Production instructions and technical localization", "Work instructions translated and checked by specialists."), "passport-translation": ("Product passport translation and localization", "Passports and manuals for export markets.")},
 "kk": {"equipment-passports": ("Жабдықтың цифрлық паспорттары және CMMS Lite", "QR арқылы жабдық карточкалары, құжаттар және ТҚ."), "tech-archive-digitizing": ("Техникалық мұрағаттар мен сызбаларды цифрландыру", "Қағаз мұрағаттарды сканерлеу және реттеу."),
        "spare-parts-catalog": ("Қосалқы бөлшектердің цифрлық каталогтары", "Іздеуге болатын каталогтар және баламалар."), "tech-passports-manuals": ("Техникалық паспорттар және цифрлық нұсқаулықтар", "Стандарт бойынша паспорттар мен нұсқаулықтар."),
        "sop-instructions": ("SOP және цифрлық жұмыс нұсқаулықтары", "Цех қызметкерлеріне фотосы бар қадамдық нұсқаулықтар."), "dpp-data": ("Digital Product Passport деректерін дайындау", "DPP талаптарына құрылымдалған өнім деректері."),
        "predictive-maintenance": ("Жабдыққа болжамды қызмет көрсету", "Жабдық деректерінен істен шығу тәуекелін бағалау."), "digital-twins": ("Жабдықтың цифрлық егіздері", "Деректерімен байланысқан жабдықтың тірі моделі."),
        "industrial-iot": ("Industrial IoT, жабдық мониторингі", "Жабдық күйіне датчиктер мен тақталар."), "energy-monitoring": ("Кәсіпорынның энергия тұтынуын бақылау", "Желі мен ауысым бойынша энергия тұтыну."),
        "production-instructions-translation": ("Өндірістік нұсқаулықтар, техникалық локализация", "Мамандар тексерген жұмыс нұсқаулықтары."), "passport-translation": ("Өнім паспорттарын аудару", "Экспорт нарықтарына паспорттар мен нұсқаулықтар.")}}
TAGS = {"equipment-passports": ["docs", "data"], "tech-archive-digitizing": ["docs"], "spare-parts-catalog": ["docs"], "tech-passports-manuals": ["docs"], "sop-instructions": ["docs"], "dpp-data": ["data"], "predictive-maintenance": ["iot"],
        "digital-twins": ["iot"], "industrial-iot": ["iot"], "energy-monitoring": ["iot"], "production-instructions-translation": ["lang"], "passport-translation": ["lang"]}
FILTERS = {"ru": [("docs", "Документы"), ("data", "Данные"), ("iot", "Мониторинг"), ("lang", "Перевод")], "en": [("docs", "Documents"), ("data", "Data"), ("iot", "Monitoring"), ("lang", "Translation")], "kk": [("docs", "Құжаттар"), ("data", "Деректер"), ("iot", "Мониторинг"), ("lang", "Аударма")]}

QR = "".join(f'<rect x="{x}" y="{y}" width="1" height="1"/>' for y, row in enumerate(["1111111001011111111", "1000001010101000001", "1011101001101011101", "1011101110001011101", "1011101011101011101", "1000001001001000001", "1111111010101111111", "0000000110100000000", "1101011010111010110", "0110100101010101011", "1011011110100110101", "0000000101011001100", "1111111010110101011", "1000001011001010110", "1011101100110111001", "1011101010101100110", "1011101101011010011", "1000001010110101010", "1111111011001011101"]) for x, c in enumerate(row) if c == "1")


def hero(lang, s):
    sec, p = SEC[lang], PS[lang]
    rows = "".join(f'<li><button type="button" data-sec="{i}"><span class="tn">{i + 1}</span><span>{E(a)}</span></button></li>' for i, (a, _, _) in enumerate(sec))
    info = "".join(f'<div class="tc-info" data-info="{i}" hidden><p class="tc-k">{i + 1}. {E(a)}</p><p>{E(b)}</p><p class="tc-std"><b>{E(p["std"])}:</b> {E(c)}</p></div>' for i, (a, b, c) in enumerate(sec))
    spec = "".join(f"<tr><th>{E(k)}</th><td>{E(v)}</td></tr>" for k, v in p["spec"])
    return f"""<section class="tc-hero"><div class="tc-txt"><h1>{E(s['h1'])}</h1><p class="v-lead">{E(s['lead'])}</p><a class="v-cta" href="#brief">{E(svc.L[lang]['brief_h'])}</a></div>
<figure class="tc-book" aria-label="{E(p['sample'])}"><div class="tc-page tc-left"><p class="tc-doc">{E(p['title'])}</p><p class="tc-item">{E(p['item'])}</p><ol class="tc-toc">{rows}</ol></div>
<div class="tc-page tc-right"><div class="tc-info0"><table class="tc-spec">{spec}</table><svg class="tc-qr" viewBox="-1 -1 21 21" aria-hidden="true">{QR}</svg><p class="tc-hint">{E(p['hint'])}</p></div>{info}</div>
<figcaption>{E(p['sample'])}</figcaption></figure></section>"""


CFG = dict(uid=UID, here=HERE, S=S, svc_names=NAMES, tags=TAGS, filters=FILTERS, hero=hero, fonts=[("Golos", "golos"), ("IBM Plex Mono", "ibm-plex-mono")],
           light={"bg": "#fafaf8", "fg": "#1a1c1e", "accent": "#b42318", "link": "#a51f15", "onacc": "#ffffff"}, dark={"bg": "#131415", "fg": "#e6e7e8", "accent": "#f97066", "link": "#fa8a82", "onacc": "#131415"},
           preload=["golos-latin.woff2"])


def records(u): return svc.records_for(UID, u)
def is_indexable(u, rel, page_indexable): return page_indexable(u, records(u).get(rel))
def build(d, u, page_indexable, tools=()): return svc.build(CFG, d, u, page_indexable)
