"""Виды работ, шаблоны тем и разделы руководств «Как написать»."""

ALL = {"econ", "law", "hum", "ped", "med", "nat", "tech", "it", "art", "agro"}
ENG = {"tech", "it", "nat", "art", "agro"}

# slug, услуга для формы, цена ₸, дней, объём стр., стиль тем, группы,
# (ru, ru-творит., ru-описание), (kk, kk-описание), (en, en-описание)
W = [
    ("kursovaya-rabota", "kursovaya", 25000, 5, "25–40", "kurs", ALL,
     ("Курсовая работа", "курсовой работой", "Теоретическая глава с обзором литературы, практическая глава с анализом и расчётами, выводы и список источников"),
     ("Курстық жұмыс", "Әдебиетке шолуы бар теориялық тарау, талдауы мен есептеулері бар практикалық тарау, қорытынды және дереккөздер тізімі"),
     ("Coursework", "A theory chapter with a literature review, a practical chapter with analysis and calculations, conclusions and references")),
    ("kursovoy-proekt", "kursovaya", 30000, 7, "30–50 + чертежи", "kurs", ENG,
     ("Курсовой проект", "курсовым проектом", "Пояснительная записка с расчётами по нормативам и графическая часть по ЕСКД"),
     ("Курстық жоба", "Нормативтер бойынша есептеулері бар түсіндірме жазба және ЕСКД бойынша графикалық бөлім"),
     ("Course design project", "An explanatory note with calculations to standards and drawings to ESKD")),
    ("diplomnaya-rabota", "vkr-diplom", 90000, 14, "60–80", "diplom", ALL,
     ("Дипломная работа", "дипломной работой", "Самостоятельное исследование: теория, анализ на материалах организации, рекомендации, доклад и презентация к защите"),
     ("Дипломдық жұмыс", "Дербес зерттеу: теория, ұйым материалдары бойынша талдау, ұсыныстар, қорғауға баяндама мен презентация"),
     ("Graduation thesis", "Independent research: theory, analysis on company data, recommendations, defense speech and slides")),
    ("diplomnyy-proekt", "vkr-diplom", 110000, 21, "80–120 + 6–10 листов", "diplom", ENG,
     ("Дипломный проект", "дипломным проектом", "Расчётно-пояснительная записка, графическая часть, экономика и охрана труда по требованиям кафедры"),
     ("Дипломдық жоба", "Есептік-түсіндірме жазба, графикалық бөлім, кафедра талабы бойынша экономика және еңбекті қорғау"),
     ("Graduation design project", "Calculation note, drawings, economics and safety sections to department requirements")),
    ("vkr", "vkr-diplom", 90000, 14, "50–80", "diplom", ALL,
     ("ВКР", "выпускной квалификационной работой (ВКР)", "Выпускная квалификационная работа бакалавра или специалиста: исследование, практическая часть, защита"),
     ("Бітіру біліктілік жұмысы", "Бакалаврдың бітіру жұмысы: зерттеу, практикалық бөлім, қорғау"),
     ("Final qualifying work", "Bachelor's final qualifying work: research, practical part, defense")),
    ("magisterskaya-dissertatsiya", "dissertatsiya", 180000, 30, "80–100", "mag", ALL,
     ("Магистерская диссертация", "магистерской диссертацией", "Научная новизна, методология, эмпирическое исследование, апробация в статьях"),
     ("Магистрлік диссертация", "Ғылыми жаңалық, әдіснама, эмпирикалық зерттеу, мақалалардағы апробация"),
     ("Master's dissertation", "Scientific novelty, methodology, empirical research, approbation in articles")),
    ("phd-dissertatsiya", "dissertatsiya", 250000, 45, "120–150", "mag", ALL,
     ("PhD-диссертация", "PhD-диссертацией", "Сопровождение докторской диссертации: план исследования, статьи Scopus и ККСОН, подготовка к защите"),
     ("PhD диссертация", "Докторлық диссертацияны сүйемелдеу: зерттеу жоспары, Scopus және ҚҒСБК мақалалары, қорғауға дайындық"),
     ("PhD dissertation", "Doctoral dissertation support: research plan, Scopus papers, defense preparation")),
    ("referat", "zadaniya", 5000, 1, "10–20", "ref", ALL,
     ("Реферат", "рефератом", "Обзор литературы по теме с введением, основной частью, выводами и списком источников"),
     ("Реферат", "Кіріспесі, негізгі бөлімі, қорытындысы және дереккөздер тізімі бар әдебиетке шолу"),
     ("Research paper (referat)", "A literature-based paper with introduction, main part, conclusions and references")),
    ("esse", "zadaniya", 5000, 1, "3–7", "esse", ALL,
     ("Эссе", "эссе", "Аргументированная позиция по проблеме: тезис, доводы, примеры, вывод"),
     ("Эссе", "Мәселе бойынша дәлелді ұстаным: тезис, дәлелдер, мысалдар, қорытынды"),
     ("Essay", "An argued position: thesis, arguments, examples, conclusion")),
    ("doklad", "zadaniya", 4000, 1, "5–10", "ref", ALL,
     ("Доклад", "докладом", "Текст выступления на 5–10 минут и краткие тезисы для семинара или конференции"),
     ("Баяндама", "Семинар немесе конференцияға 5–10 минуттық сөз мәтіні және қысқа тезистер"),
     ("Report and talk", "A 5–10 minute talk text and short theses for a seminar or conference")),
    ("kontrolnaya-rabota", "zadaniya", 5000, 1, "по заданию", "ref", ALL,
     ("Контрольная работа", "контрольной работой", "Разбор вашего варианта: теоретические вопросы и задачи с пояснениями"),
     ("Бақылау жұмысы", "Сіздің нұсқаңызды талдау: теориялық сұрақтар мен түсіндірмесі бар есептер"),
     ("Control work (assignment)", "Your variant explained: theory questions and problems with explanations")),
    ("laboratornaya-rabota", "zadaniya", 5000, 1, "по методичке", "ref", ENG | {"med"},
     ("Лабораторная работа", "лабораторной работой", "Порядок выполнения, обработка измерений, графики и оформление отчёта"),
     ("Зертханалық жұмыс", "Орындау тәртібі, өлшеулерді өңдеу, графиктер және есепті рәсімдеу"),
     ("Lab report", "Procedure, processing of measurements, graphs and report formatting")),
    ("rgr", "zadaniya", 6000, 2, "по варианту", "ref", ENG | {"econ"},
     ("РГР", "расчётно-графической работой (РГР)", "Расчёты по вашему варианту с пояснениями, схемы и графики"),
     ("Есептік-графикалық жұмыс", "Түсіндірмесі бар нұсқаңыз бойынша есептеулер, сұлбалар мен графиктер"),
     ("Calculation and graphic work", "Calculations for your variant with explanations, diagrams and graphs")),
    ("reshenie-zadach", "zadaniya", 3000, 1, "по заданию", "ref", ALL - {"hum", "ped"},
     ("Решение задач", "решением задач", "Пошаговые решения с формулами и объяснением, чтобы вы могли повторить сами"),
     ("Есептер шығару", "Өзіңіз қайталай алатындай формулалары мен түсіндірмесі бар қадамдық шешімдер"),
     ("Problem solving", "Step-by-step solutions with formulas and explanations you can follow")),
    ("otchet-po-praktike", "otchet-po-praktike", 15000, 3, "20–35", "kurs", ALL,
     ("Отчёт по практике", "отчётом по практике", "Отчёт, дневник и характеристика по программе практики вашего вуза или колледжа"),
     ("Практика бойынша есеп", "Жоғары оқу орны немесе колледж бағдарламасы бойынша есеп, күнделік және мінездеме"),
     ("Internship report", "Report, diary and reference following your university's internship programme")),
    ("nauchnaya-statya", "nauchnaya-statya", 60000, 7, "6–15", "mag", ALL,
     ("Научная статья", "научной статьёй", "Статья по требованиям журнала: аннотация, IMRaD, литература, подбор журнала Scopus, ККСОН, РИНЦ"),
     ("Ғылыми мақала", "Журнал талабы бойынша мақала: аңдатпа, IMRaD, әдебиет, Scopus, ҚҒСБК, РҒДИ журналын таңдау"),
     ("Research article", "A paper to journal requirements: abstract, IMRaD, references, journal selection")),
    ("tezisy", "nauchnaya-statya", 15000, 3, "2–4", "mag", ALL,
     ("Тезисы доклада", "тезисами доклада", "Тезисы для студенческой или международной конференции по требованиям оргкомитета"),
     ("Баяндама тезистері", "Ұйымдастыру комитетінің талабы бойынша студенттік немесе халықаралық конференцияға тезистер"),
     ("Conference abstract", "An abstract for a student or international conference to organizers' rules")),
    ("nir", "dissertatsiya", 40000, 7, "20–40", "mag", ALL,
     ("НИР", "научно-исследовательской работой (НИР)", "Отчёт о научно-исследовательской работе магистранта или докторанта по плану кафедры"),
     ("Ғылыми-зерттеу жұмысы", "Кафедра жоспары бойынша магистрант немесе докторанттың ғылыми-зерттеу жұмысы туралы есеп"),
     ("Research project (NIR)", "A master's or doctoral research work report to the department plan")),
    ("prezentatsiya", "podgotovka-k-zashchite", 5000, 1, "10–20 слайдов", "ref", ALL,
     ("Презентация", "презентацией", "Слайды к защите или семинару: структура, графики, текст выступления"),
     ("Презентация", "Қорғауға немесе семинарға слайдтар: құрылым, графиктер, сөз мәтіні"),
     ("Presentation", "Slides for a defense or seminar: structure, charts, speech text")),
    ("biznes-plan", "zadaniya", 30000, 5, "25–40", "kurs", {"econ", "agro", "it", "art"},
     ("Бизнес-план", "бизнес-планом", "Анализ рынка, маркетинговый, производственный и финансовый план с расчётами NPV и окупаемости"),
     ("Бизнес-жоспар", "Нарықты талдау, маркетингтік, өндірістік және қаржылық жоспар, NPV және өтелу мерзімін есептеу"),
     ("Business plan", "Market analysis, marketing, operations and financial plan with NPV and payback")),
    ("chertezh", "chertezhi", 15000, 3, "по заданию", "ref", {"tech", "art"},
     ("Чертёж", "чертежом", "Чертежи в КОМПАС-3D и AutoCAD по ЕСКД, исходные файлы cdw/dwg/dxf"),
     ("Сызба", "ЕСКД бойынша КОМПАС-3D және AutoCAD-тағы сызбалар, cdw/dwg/dxf бастапқы файлдары"),
     ("Technical drawing", "Drawings in KOMPAS-3D and AutoCAD to ESKD, source files cdw/dwg/dxf")),
    ("programma", "programmirovanie", 20000, 3, "по заданию", "ref", {"it", "tech", "nat"},
     ("Программа и код", "программой и кодом", "Разбор задания, код с комментариями, тесты и объяснение решения"),
     ("Бағдарлама және код", "Тапсырманы талдау, түсініктемесі бар код, тесттер және шешімді түсіндіру"),
     ("Programming assignment", "Task breakdown, commented code, tests and explanation")),
]

WORKS = [dict(slug=w[0], svc=w[1], price=w[2], days=w[3], pages=w[4], style=w[5], groups=w[6],
              ru=w[7][0], ru_i=w[7][1], ru_d=w[7][2], kk=w[8][0], kk_d=w[8][1], en=w[9][0], en_d=w[9][1]) for w in W]
WMAP = {w["slug"]: w for w in WORKS}


def cap(s):
    return s[:1].upper() + s[1:]


# Шаблоны тем по стилю: {O} — объект с заглавной, {o} — как есть
TPL = {
    "ru": {
        "kurs": ["{O}: теоретические основы и практика в Казахстане", "{O}: анализ современного состояния", "Проблемы и перспективы развития: {o}",
                 "{O} в условиях цифровизации", "{O}: сравнительный анализ опыта Казахстана и России", "{O}: оценка и пути совершенствования"],
        "diplom": ["Совершенствование направления «{o}» на примере организации", "{O}: исследование и разработка рекомендаций",
                   "Разработка мероприятий в области «{o}»", "{O}: анализ, проблемы и пути решения (на материалах Республики Казахстан)",
                   "{O}: оценка эффективности и направления развития", "Повышение эффективности: {o} на предприятии"],
        "mag": ["{O}: методологические подходы и модели", "Научное обоснование развития направления «{o}»", "{O} в условиях устойчивого развития: концепция и механизмы",
                "{O}: моделирование и прогнозирование", "{O}: зарубежный опыт и возможности применения в Казахстане", "Новые подходы к исследованию: {o}"],
        "ref": ["{O}: основные понятия и подходы", "{O}: история и современность", "Роль явления «{o}» в современном мире", "{O}: обзор научной литературы",
                "{O} в Казахстане: краткий обзор", "{O}: ключевые проблемы"],
        "esse": ["{O}: моя позиция", "Почему важна тема «{o}»", "{O}: за и против", "{O} глазами молодого специалиста", "Что изменится через 10 лет: {o}", "{O} и общество"],
    },
    "kk": {
        "kurs": ["{O}: теориялық негіздері және Қазақстандағы тәжірибе", "{O}: қазіргі жағдайын талдау", "{O}: даму мәселелері мен перспективалары",
                 "{O} цифрландыру жағдайында", "{O}: Қазақстан мен Ресей тәжірибесін салыстырмалы талдау", "{O}: бағалау және жетілдіру жолдары"],
        "diplom": ["{O}: ұйым мысалында жетілдіру", "{O}: зерттеу және ұсыныстар әзірлеу", "{O} саласындағы іс-шараларды әзірлеу",
                   "{O}: талдау, мәселелер және шешу жолдары (Қазақстан Республикасы материалдары негізінде)", "{O}: тиімділігін бағалау және даму бағыттары",
                   "{O}: кәсіпорында тиімділікті арттыру"],
        "mag": ["{O}: әдіснамалық тәсілдер мен модельдер", "{O}: дамуының ғылыми негіздемесі", "{O} тұрақты даму жағдайында: тұжырымдама және тетіктер",
                "{O}: модельдеу және болжау", "{O}: шетелдік тәжірибе және Қазақстанда қолдану мүмкіндіктері", "{O}: зерттеудің жаңа тәсілдері"],
        "ref": ["{O}: негізгі ұғымдар мен тәсілдер", "{O}: тарихы және бүгіні", "{O}: қазіргі әлемдегі рөлі", "{O}: ғылыми әдебиетке шолу",
                "{O} Қазақстанда: қысқаша шолу", "{O}: негізгі мәселелер"],
        "esse": ["{O}: менің көзқарасым", "{O}: неліктен маңызды", "{O}: қарсы және жақтаушы дәлелдер", "{O} жас маман көзімен", "{O}: 10 жылдан кейін не өзгереді",
                 "{O} және қоғам"],
    },
    "en": {
        "kurs": ["{O}: theory and practice in Kazakhstan", "{O}: analysis of the current state", "{O}: problems and development prospects",
                 "{O} in the era of digitalization", "{O}: a comparative study of Kazakhstan and Russia", "{O}: assessment and ways of improvement"],
        "diplom": ["Improving {o}: a company case study", "{O}: research and recommendations", "Developing measures in {o}",
                   "{O}: analysis, problems and solutions (Kazakhstan)", "{O}: efficiency assessment and development directions", "Increasing the efficiency of {o} at an enterprise"],
        "mag": ["{O}: methodological approaches and models", "Scientific rationale for the development of {o}", "{O} and sustainable development: concept and mechanisms",
                "{O}: modelling and forecasting", "{O}: international experience and its applicability in Kazakhstan", "New approaches to researching {o}"],
        "ref": ["{O}: key concepts and approaches", "{O}: past and present", "The role of {o} in today's world", "{O}: a literature review",
                "{O} in Kazakhstan: an overview", "{O}: key issues"],
        "esse": ["{O}: my position", "Why {o} matters", "{O}: pros and cons", "{O} through the eyes of a young professional", "{O}: what will change in 10 years", "{O} and society"],
    },
}

# Темы-страницы: стиль -> (ru «Темы …», kk, en)
TOPIC_KINDS = [
    ("kursovye", "kurs", "Темы курсовых работ", "Курстық жұмыс тақырыптары", "Coursework topics"),
    ("diplomnye", "diplom", "Темы дипломных работ", "Дипломдық жұмыс тақырыптары", "Thesis topics"),
    ("magisterskie", "mag", "Темы магистерских диссертаций", "Магистрлік диссертация тақырыптары", "Master's dissertation topics"),
    ("referaty", "ref", "Темы рефератов", "Реферат тақырыптары", "Research paper topics"),
    ("esse", "esse", "Темы эссе", "Эссе тақырыптары", "Essay topics"),
]


def topics(subj, style, lang, n=None, shift=0):
    """Список тем: объекты предмета × шаблоны вида работы (+ актуальные шаблоны направления), перестановка с шагом."""
    from big_more import TREND
    i_lang = {"ru": 0, "kk": 1, "en": 2}[lang]
    objs = list(subj["objs"]) + list(subj.get("more", []))
    tpls = TPL[lang][style] + (TREND[lang][subj["g"]] if style in ("kurs", "diplom", "mag") else [])
    no, nt = len(objs), len(tpls)
    pairs = [(a, t) for t in range(nt) for a in range(no)]
    N = len(pairs)
    stride = next(x for x in (7, 11, 13, 17, 19, 23, 1) if __import__("math").gcd(x, N) == 1)
    out = []
    for k in range(N):
        a, t = pairs[(k * stride + shift) % N]
        o = objs[a][i_lang]
        out.append(tpls[t].replace("{O}", cap(o)).replace("{o}", o))
    return out[:n] if n else out


# Уровни обучения и коэффициенты цены
LEVELS = [("Колледж", "Колледж", "College", 0.7), ("Бакалавриат", "Бакалавриат", "Bachelor's", 1.0), ("Магистратура", "Магистратура", "Master's", 1.5)]

# Разделы руководств «Как написать …»
GUIDE_WORKS = ["kursovaya-rabota", "kursovoy-proekt", "diplomnaya-rabota", "diplomnyy-proekt", "vkr", "magisterskaya-dissertatsiya", "phd-dissertatsiya",
               "referat", "otchet-po-praktike", "nauchnaya-statya", "nir", "esse"]

# slug, (ru-заголовок, ru-текст, ru-чек-лист), (kk...), (en...)
G = [
    ("vvedenie", ("Введение",
      "Введение показывает, зачем нужна работа: актуальность, степень изученности, цель и задачи, объект и предмет, методы и структура. Пишется в последнюю очередь, когда понятны результаты.",
      ["Актуальность — 1–2 абзаца с фактами и цифрами", "Цель одна, задачи — 3–5 по главам", "Объект шире предмета", "Методы соответствуют задачам", "Кратко описана структура работы"]),
     ("Кіріспе", "Кіріспе жұмыстың не үшін керек екенін көрсетеді: өзектілігі, зерттелу деңгейі, мақсаты мен міндеттері, нысаны мен пәні, әдістері және құрылымы. Ол нәтижелер белгілі болғанда соңында жазылады.",
      ["Өзектілігі — дерек пен саны бар 1–2 абзац", "Мақсат біреу, міндеттер — тараулар бойынша 3–5", "Нысан пәннен кеңірек", "Әдістер міндеттерге сәйкес", "Жұмыстың құрылымы қысқаша сипатталған"]),
     ("Introduction", "The introduction explains why the work matters: relevance, state of research, aim and objectives, object and subject, methods and structure. Write it last, once the results are clear.",
      ["Relevance in 1–2 paragraphs with facts and figures", "One aim, 3–5 objectives matching chapters", "The object is broader than the subject", "Methods match the objectives", "Structure briefly described"])),
    ("aktualnost", ("Актуальность темы",
      "Актуальность отвечает на вопрос, почему тему важно исследовать именно сейчас. Опирайтесь на свежую статистику, государственные программы и нерешённые проблемы в литературе.",
      ["Ссылка на статистику за последние 2–3 года", "Связь с госпрограммами или стратегиями", "Указан пробел в исследованиях", "Не больше половины страницы"]),
     ("Тақырыптың өзектілігі", "Өзектілік тақырыпты дәл қазір неге зерттеу керек деген сұраққа жауап береді. Соңғы статистикаға, мемлекеттік бағдарламаларға және әдебиетте шешілмеген мәселелерге сүйеніңіз.",
      ["Соңғы 2–3 жылдағы статистикаға сілтеме", "Мемлекеттік бағдарламалармен немесе стратегиялармен байланыс", "Зерттеулердегі олқылық көрсетілген", "Жарты беттен аспайды"]),
     ("Relevance of the topic", "Relevance answers why the topic should be studied now. Rely on recent statistics, government programmes and open problems in the literature.",
      ["Statistics from the last 2–3 years", "Link to government programmes or strategies", "A research gap is named", "No more than half a page"])),
    ("tsel-i-zadachi", ("Цель и задачи",
      "Цель — ожидаемый результат работы, задачи — шаги к нему. Задачи формулируют глаголами «изучить», «проанализировать», «разработать», и каждая обычно становится параграфом.",
      ["Цель начинается с отглагольного существительного: «разработка…», «оценка…»", "Задачи в логическом порядке", "Каждой задаче соответствует параграф", "В заключении есть ответ на каждую задачу"]),
     ("Мақсаты мен міндеттері", "Мақсат — жұмыстың күтілетін нәтижесі, міндеттер — оған жету қадамдары. Міндеттер «зерттеу», «талдау», «әзірлеу» етістіктерімен беріледі және әдетте әрқайсысы бір параграф болады.",
      ["Мақсат «әзірлеу», «бағалау» сияқты сөздермен беріледі", "Міндеттер логикалық ретпен", "Әр міндетке бір параграф сәйкес", "Қорытындыда әр міндетке жауап бар"]),
     ("Aim and objectives", "The aim is the expected result; objectives are the steps towards it. Use verbs such as study, analyse and develop; each objective usually becomes a section.",
      ["The aim is phrased as a result: developing…, assessing…", "Objectives in logical order", "Each objective has a section", "The conclusion answers every objective"])),
    ("obekt-i-predmet", ("Объект и предмет исследования",
      "Объект — то, что изучается (процесс, явление, организация), предмет — конкретная сторона объекта, на которую направлено исследование. Предмет всегда уже объекта и ближе к теме.",
      ["Объект — область действительности", "Предмет — конкретный аспект объекта", "Тема и предмет почти совпадают", "Для практической главы указана база исследования"]),
     ("Зерттеу нысаны мен пәні", "Нысан — зерттелетін нәрсе (процесс, құбылыс, ұйым), пән — зерттеу бағытталған нысанның нақты қыры. Пән әрқашан нысаннан тар және тақырыпқа жақын.",
      ["Нысан — шындықтың бір саласы", "Пән — нысанның нақты аспектісі", "Тақырып пен пән дерлік сәйкес", "Практикалық тарау үшін зерттеу базасы көрсетілген"]),
     ("Object and subject of research", "The object is what you study (a process, phenomenon or organization); the subject is the specific aspect you focus on. The subject is always narrower and close to the topic.",
      ["Object — an area of reality", "Subject — a specific aspect of it", "Topic and subject nearly coincide", "The research base is named for the practical part"])),
    ("teoreticheskaya-glava", ("Теоретическая глава",
      "В теоретической главе раскрываются понятия, классификации и подходы авторов, а в конце — собственная позиция и выводы, на которые опирается практика.",
      ["Сравнение нескольких определений с выводом", "Ссылки на источники за последние 5–7 лет", "Нормативная база РК, если нужна", "Выводы по главе в конце"]),
     ("Теориялық тарау", "Теориялық тарауда ұғымдар, жіктемелер және авторлардың тәсілдері ашылады, ал соңында тәжірибеге негіз болатын өз ұстанымыңыз бен қорытындыңыз беріледі.",
      ["Бірнеше анықтаманы салыстырып, қорытынды жасау", "Соңғы 5–7 жылдағы дереккөздерге сілтемелер", "Қажет болса, ҚР нормативтік базасы", "Тарау соңында қорытынды"]),
     ("Theory chapter", "The theory chapter covers concepts, classifications and authors' approaches, ending with your own position and conclusions that the practical part builds on.",
      ["Several definitions compared, with a conclusion", "Sources from the last 5–7 years", "Legal framework where needed", "Chapter conclusions at the end"])),
    ("prakticheskaya-glava", ("Практическая глава",
      "Практическая глава — анализ реальных данных: организации, отрасли, эксперимента или расчёта. По итогам анализа выявляются проблемы и предлагаются меры с оценкой эффекта.",
      ["Характеристика объекта исследования", "Таблицы и рисунки с выводами под ними", "Выявлены конкретные проблемы", "Предложения с расчётом эффекта"]),
     ("Практикалық тарау", "Практикалық тарау — нақты деректерді талдау: ұйым, сала, эксперимент немесе есептеу. Талдау нәтижесінде мәселелер анықталып, әсері бағаланған шаралар ұсынылады.",
      ["Зерттеу нысанының сипаттамасы", "Астында қорытындысы бар кестелер мен суреттер", "Нақты мәселелер анықталған", "Әсері есептелген ұсыныстар"]),
     ("Practical chapter", "The practical chapter analyses real data — a company, an industry, an experiment or a calculation — identifies problems and proposes measures with an estimated effect.",
      ["Description of the research object", "Tables and figures with conclusions", "Specific problems identified", "Proposals with an estimated effect"])),
    ("zaklyuchenie", ("Заключение",
      "Заключение кратко отвечает на задачи из введения, подводит итоги анализа и показывает значимость предложений. Новых данных и ссылок здесь нет.",
      ["Ответ на каждую задачу по порядку", "Главные цифры из практической главы", "Практическая значимость", "Без новых источников и цитат"]),
     ("Қорытынды", "Қорытынды кіріспедегі міндеттерге қысқаша жауап береді, талдауды қорытындылайды және ұсыныстардың маңызын көрсетеді. Мұнда жаңа деректер мен сілтемелер болмайды.",
      ["Әр міндетке ретімен жауап", "Практикалық тараудағы негізгі сандар", "Практикалық маңыздылығы", "Жаңа дереккөздер мен дәйексөздерсіз"]),
     ("Conclusion", "The conclusion briefly answers the objectives, summarises the analysis and shows the value of the proposals. No new data or references here.",
      ["Each objective answered in order", "Key figures from the practical part", "Practical significance", "No new sources or quotes"])),
    ("spisok-literatury", ("Список литературы",
      "Список литературы оформляют по ГОСТ 7.1 или по методичке вуза. Обычно сначала идут нормативные акты, затем книги и статьи по алфавиту, затем электронные ресурсы.",
      ["Количество источников по методичке", "Не менее половины — за последние 5 лет", "Каждый источник упомянут в тексте", "Единый стиль оформления"]),
     ("Әдебиеттер тізімі", "Әдебиеттер тізімі МЕМСТ 7.1 немесе ЖОО әдістемелік нұсқауы бойынша рәсімделеді. Әдетте алдымен нормативтік актілер, содан кейін кітаптар мен мақалалар әліпби бойынша, соңында электрондық ресурстар беріледі.",
      ["Дереккөздер саны әдістемелік нұсқау бойынша", "Кемінде жартысы — соңғы 5 жылдағы", "Әр дереккөз мәтінде аталған", "Бірыңғай рәсімдеу стилі"]),
     ("References", "References follow GOST 7.1 or your university's guidelines: legal acts first, then books and articles alphabetically, then online sources.",
      ["Number of sources as required", "At least half from the last 5 years", "Every source cited in the text", "Consistent style"])),
    ("oformlenie", ("Оформление по ГОСТ",
      "Типичные требования: Times New Roman 14 pt, интервал 1,5, поля 30/10/20/20 мм, абзацный отступ 1,25 см, нумерация страниц внизу по центру. Приоритет всегда у методички кафедры.",
      ["Титульный лист по образцу кафедры", "Автоматическое содержание", "Подписи таблиц сверху, рисунков снизу", "Ссылки в квадратных скобках"]),
     ("МЕМСТ бойынша рәсімдеу", "Әдеттегі талаптар: Times New Roman 14 pt, жоларалық 1,5, жиектер 30/10/20/20 мм, азат жол 1,25 см, бет нөмірі төменде ортада. Әрқашан кафедраның әдістемелік нұсқауы басым.",
      ["Кафедра үлгісі бойынша титул парағы", "Автоматты мазмұн", "Кесте атауы жоғарыда, сурет атауы төменде", "Сілтемелер тік жақшада"]),
     ("Formatting to GOST", "Typical rules: Times New Roman 14 pt, 1.5 spacing, margins 30/10/20/20 mm, 1.25 cm indent, page numbers at the bottom centre. Department guidelines always take priority.",
      ["Title page per department template", "Automatic table of contents", "Table captions above, figure captions below", "Citations in square brackets"])),
    ("plan", ("План и содержание",
      "План — каркас работы: введение, 2–3 главы по 2–3 параграфа, заключение, список литературы, приложения. Названия глав не должны повторять тему дословно.",
      ["Логика: теория → анализ → предложения", "Параграфы примерно равного объёма", "Названия глав отражают задачи", "План согласован с руководителем"]),
     ("Жоспар және мазмұн", "Жоспар — жұмыстың қаңқасы: кіріспе, 2–3 параграфтан тұратын 2–3 тарау, қорытынды, әдебиеттер тізімі, қосымшалар. Тарау атаулары тақырыпты сөзбе-сөз қайталамауы керек.",
      ["Логика: теория → талдау → ұсыныстар", "Параграфтар көлемі шамамен тең", "Тарау атаулары міндеттерді көрсетеді", "Жоспар жетекшімен келісілген"]),
     ("Outline and contents", "The outline is the skeleton: introduction, 2–3 chapters of 2–3 sections, conclusion, references, appendices. Chapter titles should not repeat the topic word for word.",
      ["Logic: theory → analysis → proposals", "Sections of similar length", "Chapter titles reflect objectives", "Outline agreed with the supervisor"])),
    ("rech-na-zashchitu", ("Речь на защиту",
      "Доклад на защиту длится 5–10 минут: приветствие, актуальность, цель и задачи, главные результаты анализа, предложения и их эффект, благодарность.",
      ["Текст на 5–7 минут спокойного темпа", "Каждая часть привязана к слайду", "Минимум теории, максимум результатов", "Подготовлены ответы на вероятные вопросы"]),
     ("Қорғауға арналған сөз", "Қорғаудағы баяндама 5–10 минутқа созылады: сәлемдесу, өзектілігі, мақсаты мен міндеттері, талдаудың негізгі нәтижелері, ұсыныстар және олардың әсері, алғыс.",
      ["Байсалды қарқынмен 5–7 минуттық мәтін", "Әр бөлім слайдпен байланысты", "Теория аз, нәтиже көп", "Ықтимал сұрақтарға жауаптар дайын"]),
     ("Defense speech", "A defense talk lasts 5–10 minutes: greeting, relevance, aim and objectives, key results, proposals and their effect, thanks.",
      ["5–7 minutes at a calm pace", "Each part tied to a slide", "Little theory, mostly results", "Answers to likely questions prepared"])),
    ("prezentatsiya-k-zashchite", ("Презентация к защите",
      "Презентация к защите — 10–15 слайдов: титульный, актуальность, цель и задачи, объект и предмет, 4–6 слайдов с результатами, предложения, заключение.",
      ["Не больше 30–40 слов на слайде", "Графики вместо таблиц", "Единый шаблон и шрифт", "Номера слайдов для вопросов комиссии"]),
     ("Қорғауға арналған презентация", "Қорғауға арналған презентация — 10–15 слайд: титул, өзектілігі, мақсаты мен міндеттері, нысаны мен пәні, нәтижелері бар 4–6 слайд, ұсыныстар, қорытынды.",
      ["Бір слайдта 30–40 сөзден аспайды", "Кестелердің орнына графиктер", "Бірыңғай үлгі мен қаріп", "Комиссия сұрақтары үшін слайд нөмірлері"]),
     ("Defense presentation", "A defense presentation has 10–15 slides: title, relevance, aim and objectives, object and subject, 4–6 result slides, proposals, conclusion.",
      ["No more than 30–40 words per slide", "Charts instead of tables", "One template and font", "Slide numbers for committee questions"])),
]
GUIDES = [dict(slug=g[0], ru=g[1], kk=g[2], en=g[3]) for g in G]
