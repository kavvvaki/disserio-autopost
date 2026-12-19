"""engineering.disserio.com — «чертёжный лист»: формат А3 с рамкой и штампом; в поле чертежа сменяются примеры (вал, ферма, схема),
клик по графе штампа объясняет, что входит в работу. Тёмная тема — «синька»."""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(os.path.dirname(HERE), "_kit"))
import kit, svc  # noqa: E402

E = kit.E
UID = "engineering"
OWN_PAGES = True

STAMP = {
  "ru": [("Разраб.", "Инженер DISSERIO ведёт задачу от исходных данных до сдачи."), ("Пров.", "Второй инженер проверяет расчёты и чертежи по контрольным примерам."), ("Т. контр.", "Проверка оформления по ЕСКД / СПДС и требованиям заказчика."),
         ("Н. контр.", "Нормоконтроль: стандарты, обозначения, спецификации."), ("Утв.", "Вы принимаете результат; правки по замечаниям входят в работу."), ("Формат", "DWG, DXF, STEP, IFC, PDF — в нужном вам виде.")],
  "en": [("Drawn", "A DISSERIO engineer runs the task from input data to delivery."), ("Checked", "A second engineer checks calculations and drawings against test cases."), ("Tech. ctrl", "Drafting checked against your standards (ISO, ESKD, client rules)."),
         ("Std. ctrl", "Standards compliance: designations, symbols, bills of materials."), ("Approved", "You accept the result; revisions from your comments are included."), ("Format", "DWG, DXF, STEP, IFC, PDF — whatever you need.")],
  "kk": [("Әзірл.", "DISSERIO инженері тапсырманы бастапқы деректерден тапсыруға дейін жүргізеді."), ("Тексер.", "Екінші инженер есептер мен сызбаларды бақылау мысалдары бойынша тексереді."), ("Т. бақ.", "ЕСКД / СПДС және тапсырыс беруші талаптары бойынша рәсімдеуді тексеру."),
         ("Н. бақ.", "Нормобақылау: стандарттар, белгілер, спецификациялар."), ("Бекіт.", "Нәтижені сіз қабылдайсыз; ескертулер бойынша түзетулер жұмысқа кіреді."), ("Формат", "DWG, DXF, STEP, IFC, PDF — қажет түрде.")],
}
EX = {"ru": ["Вал ступенчатый", "Ферма покрытия", "Схема гидравлическая"], "en": ["Stepped shaft", "Roof truss", "Hydraulic schematic"], "kk": ["Сатылы білік", "Жабын фермасы", "Гидравликалық схема"]}
S = {
"ru": dict(name="Инженерия", t_home="Инженерные услуги: реверс-инжиниринг, Scan-to-BIM, CAD-конфигураторы, BIM-координация | DISSERIO",
  d_home="Реверс-инжиниринг и Scan-to-CAD, Scan-to-BIM, BIM-координация, CAD-конфигураторы и инженерные калькуляторы. Чертежи по ЕСКД и СПДС, модели в DWG, STEP, IFC.",
  h1="Чертёж, модель, расчёт — по вашим исходным данным", lead="Восстанавливаем детали по образцу, переводим сканы зданий в BIM, проверяем модели и автоматизируем типовые чертежи. Каждую работу проверяет второй инженер.",
  sheet="Лист 1 · Формат А3", stamp_h="Нажмите на графу штампа", cat_h="Услуги", form_ph="Что за объект или деталь, какие исходные данные есть (образец, скан, чертежи), нужный формат и срок",
  process=[("Исходные данные", "Образец, облако точек, старые чертежи или ТЗ — разбираем, чего не хватает."), ("Оценка", "Объём, срок и стоимость до начала работ."), ("Работа и проверка", "Моделирование или расчёт, затем проверка вторым инженером."), ("Сдача", "Файлы в согласованных форматах, правки по замечаниям.")],
  principles=["Работаем удалённо: выезд, монтаж и работы, требующие допуска СРО, не выполняем — подскажем, к кому обратиться.", "Расчёты ссылаются на нормы и проверяются на контрольных примерах.", "Не выдаём учебные проекты за свои и не делаем курсовые «под ключ» за студента.", "Ваши чертежи и модели не передаём третьим лицам."],
  faq=[("Можно ли по фотографии детали?", "Для простых деталей — иногда, но точность будет ниже. Лучше образец, замеры или 3D-скан; подскажем, как их получить."), ("Какие форматы?", "DWG, DXF, STEP, IGES, IFC, RVT, PDF. Нужен другой — уточним."), ("Делаете ли расчёты на прочность?", "Да, в рамках задач по реверс-инжинирингу и калькуляторов: с указанием норм и допущений. Экспертизу с подписью ответственного лица не выдаём.")]),
"en": dict(name="Engineering", t_home="Engineering services: reverse engineering, Scan-to-BIM, CAD configurators, BIM coordination | DISSERIO",
  d_home="Reverse engineering and Scan-to-CAD, Scan-to-BIM, BIM coordination, CAD configurators and engineering calculators. Drawings to your standards; models in DWG, STEP, IFC.",
  h1="Drawings, models and calculations from your input data", lead="We rebuild parts from samples, turn building scans into BIM, check models and automate repetitive drawings. A second engineer checks every job.",
  sheet="Sheet 1 · A3", stamp_h="Click a title block field", cat_h="Services", form_ph="The object or part, what input you have (sample, scan, drawings), required format and deadline",
  process=[("Input", "Sample, point cloud, old drawings or spec — we work out what's missing."), ("Estimate", "Scope, timeline and cost before work starts."), ("Work & check", "Modelling or calculation, then a second engineer's check."), ("Delivery", "Files in agreed formats; revisions from your comments.")],
  principles=["We work remotely: no site work, installation or jobs needing a licensed engineer's sign-off — we'll point you to the right people.", "Calculations cite standards and are checked against test cases.", "We don't do students' coursework for them.", "Your drawings and models aren't shared with third parties."],
  faq=[("Can you work from a photo of a part?", "Sometimes for simple parts, with lower accuracy. A sample, measurements or a 3D scan are better; we'll explain how to get them."), ("Which formats?", "DWG, DXF, STEP, IGES, IFC, RVT, PDF. Need another — ask."), ("Do you do strength calculations?", "Yes, within reverse engineering and calculators, stating standards and assumptions. We don't issue signed expert reports.")]),
"kk": dict(name="Инженерия", t_home="Инженерлік қызметтер: реверс-инжиниринг, Scan-to-BIM, CAD-конфигураторлар, BIM-үйлестіру | DISSERIO",
  d_home="Реверс-инжиниринг және Scan-to-CAD, Scan-to-BIM, BIM-үйлестіру, CAD-конфигураторлар және инженерлік калькуляторлар. ЕСКД және СПДС бойынша сызбалар.",
  h1="Сызба, модель, есеп — сіздің бастапқы деректеріңіз бойынша", lead="Бөлшектерді үлгі бойынша қалпына келтіреміз, ғимарат сканерлерін BIM-ге аударамыз, модельдерді тексереміз және типтік сызбаларды автоматтандырамыз.",
  sheet="1-парақ · А3 пішімі", stamp_h="Мөртабан бағанын басыңыз", cat_h="Қызметтер", form_ph="Қандай нысан немесе бөлшек, бастапқы деректер (үлгі, скан, сызбалар), қажет пішім және мерзім",
  process=[("Бастапқы деректер", "Үлгі, нүктелер бұлты, ескі сызбалар немесе ТТ — не жетіспейтінін анықтаймыз."), ("Бағалау", "Көлем, мерзім және құн жұмыс басталғанға дейін."), ("Жұмыс және тексеру", "Модельдеу немесе есеп, содан кейін екінші инженердің тексеруі."), ("Тапсыру", "Келісілген пішімдегі файлдар, ескертулер бойынша түзетулер.")],
  principles=["Қашықтан жұмыс істейміз: объектіге шығу мен монтаж жасамаймыз.", "Есептер нормаларға сілтейді және бақылау мысалдарымен тексеріледі.", "Студенттің орнына курстық жобаларды жасамаймыз.", "Сызбалар мен модельдеріңізді үшінші тұлғаларға бермейміз."],
  faq=[("Бөлшектің фотосы бойынша болады ма?", "Қарапайым бөлшектер үшін кейде, бірақ дәлдік төмен. Үлгі, өлшемдер немесе 3D-скан жақсырақ."), ("Қандай пішімдер?", "DWG, DXF, STEP, IGES, IFC, RVT, PDF."), ("Беріктікке есеп жасайсыз ба?", "Иә, нормалар мен жорамалдарды көрсетіп. Қолы қойылған сараптама бермейміз.")]),
}
NAMES = {
 "en": {"reverse-engineering": ("Reverse engineering and Scan-to-CAD", "From an existing part or assembly to a drawing or CAD model: measurement, 3D scanning, recovering dimensions and tolerances."),
        "cad-configurators": ("Automated CAD configurators", "Software that generates a drawing, model or BOM from order parameters, so the product adapts instead of being redrawn."),
        "bim-coordination": ("BIM coordination and model checking", "We check a building information model: combine disciplines, find clashes and inconsistencies, issue a report."),
        "scan-to-bim": ("Scan-to-BIM", "From a point cloud we build an information model of an existing building: walls, slabs, equipment."),
        "engineering-calculators": ("Online engineering calculators", "Calculators for your formulas and standards, on your site or internally. Each cites its source and is checked against test cases.")},
 "kk": {"reverse-engineering": ("Реверс-инжиниринг және Scan-to-CAD", "Дайын бөлшек немесе тораптан сызба немесе CAD-модель: өлшеу, 3D-сканерлеу, өлшемдер мен рұқсаттарды қалпына келтіру."),
        "cad-configurators": ("Автоматты CAD-конфигураторлар", "Тапсырыс параметрлері бойынша сызба, модель немесе спецификация жасайтын бағдарлама."),
        "bim-coordination": ("BIM-үйлестіру және модельдерді тексеру", "Ғимараттың ақпараттық моделін тексереміз: бөлімдерді біріктіріп, қиылысуларды іздейміз."),
        "scan-to-bim": ("Scan-to-BIM", "Сканерлеу нүктелерінің бұлтынан бар ғимараттың ақпараттық моделін жасаймыз."),
        "engineering-calculators": ("Инженерлік онлайн-калькуляторлар", "Сіздің формулалар мен стандарттарыңызға арналған калькуляторлар; әр есеп дереккөзге сілтейді.")}}

SHAFT = '<g class="dw"><path d="M60 160h60v-30h80v-20h120v20h70v30h50v20h-50v30h-70v20H200v-20h-80v-30H60z"/><path class="ax" d="M40 170h460"/><path class="dim" d="M60 250v20M440 250v20M60 262h380"/><text x="230" y="256">380</text><path class="dim" d="M200 92v-14M320 92v-14M200 84h120"/><text x="245" y="78">120</text><text x="452" y="140">Ø40</text><text x="330" y="110">Ø60</text></g>'
TRUSS = '<g class="dw"><path d="M50 230L270 90L490 230Z"/><path d="M50 230h440M123 230L160 160M160 160L197 230M197 230L270 90M270 90L343 230M343 230L380 160M380 160L417 230M160 160L270 230M270 230L380 160"/><path class="dim" d="M50 255h440M50 245v20M490 245v20"/><text x="245" y="250">L = 18000</text><circle cx="50" cy="230" r="5"/><circle cx="490" cy="230" r="5"/></g>'
SCHEME = '<g class="dw"><rect x="60" y="120" width="70" height="60"/><text x="72" y="155">НС</text><path d="M130 150h80"/><circle cx="240" cy="150" r="28"/><path d="M226 136l28 28M254 136l-28 28"/><path d="M268 150h70v-50h90M338 150v50h90"/><rect x="428" y="80" width="60" height="40"/><rect x="428" y="180" width="60" height="40"/><path d="M290 140l10 10-10 10"/><text x="436" y="105">Ц1</text><text x="436" y="205">Ц2</text></g>'


def hero(lang, s):
    st = STAMP[lang]; ex = EX[lang]
    cells = "".join(f'<button type="button" class="eg-cell" data-i="{i}" aria-pressed="false">{E(a)}</button>' for i, (a, _) in enumerate(st))
    tips = "".join(f'<p class="eg-tip" data-tip="{i}" hidden>{E(b)}</p>' for i, (_, b) in enumerate(st))
    figs = "".join(f'<svg class="eg-fig{" on" if i == 0 else ""}" viewBox="0 0 540 300" role="img" aria-label="{E(t)}">{g}</svg>' for i, (g, t) in enumerate(zip([SHAFT, TRUSS, SCHEME], ex)))
    names = "".join(f'<span class="eg-name{" on" if i == 0 else ""}">{E(t)}</span>' for i, t in enumerate(ex))
    return f"""<section class="eg-hero"><div class="eg-txt"><h1>{E(s['h1'])}</h1><p class="v-lead">{E(s['lead'])}</p><a class="v-cta" href="#brief">{E(svc.L[lang]['brief_h'])}</a></div>
<div class="eg-sheet" aria-label="{E(s['sheet'])}"><div class="eg-field">{figs}</div>
<div class="eg-stamp"><div class="eg-title"><small>{E(s['sheet'])}</small>{names}<b>DISSERIO</b></div><div class="eg-cells">{cells}</div><div class="eg-tips"><p class="eg-tip0">{E(s['stamp_h'])}</p>{tips}</div></div></div></section>"""


CFG = dict(uid=UID, here=HERE, S=S, svc_names=NAMES, hero=hero, fonts=[("Commissioner", "commissioner"), ("JetBrains Mono", "jetbrains-mono")],
           light={"bg": "#f3f1ea", "fg": "#1c2230", "accent": "#27406b", "link": "#27406b", "onacc": "#ffffff"}, dark={"bg": "#0f2140", "fg": "#dce6f5", "accent": "#9fc1ff", "link": "#b4cfff", "onacc": "#0f2140"},
           preload=["commissioner-latin.woff2"])


def records(u): return svc.records_for(UID, u)
def is_indexable(u, rel, page_indexable): return page_indexable(u, records(u).get(rel))
def build(d, u, page_indexable, tools=()): return svc.build(CFG, d, u, page_indexable)
