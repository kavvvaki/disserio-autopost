"""Усиление страниц услуг (по разбору Автор24 и Студланса):
- алфавитный указатель «по любым предметам» со ссылками на страницы «вид работы × предмет»;
- большой полезный текст: стоимость, этапы, требования вузов, антиплагиат и ИИ, что вы получаете;
- «Темы недели» (меняются каждую неделю при пересборке);
- разметка HowTo; эмодзи в title/description; дисклеймер о характере услуг."""
import datetime
from html import escape as E
from big_subjects import SUBJECTS
from big_works import WMAP, LEVELS, topics

LI = {"ru": 0, "kk": 1, "en": 2}

# услуга -> виды работ (первый — основной для указателя)
SVC_WORKS = {
    "kursovaya": ["kursovaya-rabota", "kursovoy-proekt"], "vkr-diplom": ["diplomnaya-rabota", "vkr", "diplomnyy-proekt"],
    "dissertatsiya": ["magisterskaya-dissertatsiya", "phd-dissertatsiya", "nir"], "nauchnaya-statya": ["nauchnaya-statya", "tezisy"],
    "chertezhi": ["chertezh"], "zadaniya": ["kontrolnaya-rabota", "reshenie-zadach", "rgr", "laboratornaya-rabota", "referat", "esse", "doklad"],
    "otchet-po-praktike": ["otchet-po-praktike"], "programmirovanie": ["programma"], "podgotovka-k-zashchite": ["prezentatsiya"],
}
GUIDES_FOR = {"kursovaya": "kursovaya-rabota", "vkr-diplom": "diplomnaya-rabota", "dissertatsiya": "magisterskaya-dissertatsiya",
              "nauchnaya-statya": "nauchnaya-statya", "otchet-po-praktike": "otchet-po-praktike", "podgotovka-k-zashchite": "vkr"}
EMOJI = {"kursovaya": "📘", "vkr-diplom": "🎓", "dissertatsiya": "🎓", "nauchnaya-statya": "📄", "chertezhi": "📐", "zadaniya": "✏️", "monografiya": "📚",
         "oformlenie-gost": "📋", "antiplagiat": "🔍", "povyshenie-originalnosti": "📈", "snizhenie-ii": "🤖", "referat-esse": "📝", "prezentatsiya": "🖥️", "biznes-plan": "💼", "dorabotka": "🛠️", "perevod-redaktura": "🌐", "statistika": "📊", "podgotovka-k-zashchite": "🎤", "retsenziya": "📝",
         "podbor-zhurnala": "🗂️", "otchet-po-praktike": "🏭", "programmirovanie": "💻"}
KIND = {"kursovaya": "acad", "vkr-diplom": "acad", "dissertatsiya": "acad", "otchet-po-praktike": "acad", "zadaniya": "acad",
        "nauchnaya-statya": "pub", "monografiya": "pub", "retsenziya": "pub", "podbor-zhurnala": "pub", "perevod-redaktura": "pub",
        "chertezhi": "tech", "programmirovanie": "tech", "statistika": "tech",
        "oformlenie-gost": "fmt", "antiplagiat": "fmt", "povyshenie-originalnosti": "fmt", "snizhenie-ii": "fmt", "referat-esse": "acad", "prezentatsiya": "fmt", "biznes-plan": "tech", "dorabotka": "fmt", "podgotovka-k-zashchite": "fmt"}
STYLE = {"kursovaya": "kurs", "vkr-diplom": "diplom", "dissertatsiya": "mag", "otchet-po-praktike": "kurs", "zadaniya": "ref", "nauchnaya-statya": "mag",
         "podgotovka-k-zashchite": "diplom", "chertezhi": "kurs", "programmirovanie": "kurs", "statistika": "mag", "monografiya": "mag",
         "retsenziya": "mag", "podbor-zhurnala": "mag", "perevod-redaktura": "mag", "oformlenie-gost": "kurs", "antiplagiat": "kurs", "povyshenie-originalnosti": "kurs", "snizhenie-ii": "kurs", "referat-esse": "ref", "prezentatsiya": "diplom", "biznes-plan": "kurs", "dorabotka": "kurs"}

# ---------------------------------------------------------------- тексты RU
STAGES = {
    "acad": [("Заявка и разбор задания", "Вы присылаете тему, методичку и требования кафедры в WhatsApp или Telegram. Мы смотрим объём, срок и сложность и в течение 15 минут называем точную цену."),
             ("План и согласование", "Составляем план (содержание) и при необходимости согласуем его с вами или руководителем до начала основной работы — так не придётся переделывать главы."),
             ("Теоретическая часть", "Подбираем актуальные источники за последние 5–7 лет, нормативную базу РК или РФ, сравниваем подходы авторов и формулируем выводы."),
             ("Практическая часть", "Проводим анализ на данных организации, отрасли или эксперимента, делаем расчёты, таблицы и рисунки, формулируем предложения с оценкой эффекта."),
             ("Оформление и проверка", "Оформляем по ГОСТ и методичке, проверяем на заимствования, готовим список литературы и приложения."),
             ("Правки и защита", "Бесплатно вносим замечания руководителя до сдачи, по запросу готовим доклад и презентацию и объясняем материал, чтобы вы уверенно ответили на вопросы.")],
    "pub": [("Разбор задачи", "Изучаем рукопись или тему, цель публикации и требования (Scopus, Web of Science, ККСОН, ВАК, РИНЦ)."),
            ("Подбор журнала", "Подбираем журналы по тематике, квартилю, срокам и стоимости публикации и сверяем их по официальным базам, чтобы исключить хищнические издания."),
            ("Подготовка текста", "Структура IMRaD, аннотация, ключевые слова, литература по стилю журнала (APA, Vancouver, ГОСТ), при необходимости — перевод и редактура."),
            ("Оформление по требованиям", "Шаблон журнала, сопроводительное письмо, сведения об авторах, проверка на заимствования."),
            ("Подача и переписка", "Помогаем с подачей через систему журнала и с ответами рецензентам."),
            ("Доработки", "Вносим правки по замечаниям рецензентов до принятия статьи.")],
    "tech": [("Разбор задания", "Присылаете задание, вариант, методичку и исходные данные. Уточняем стандарты, версии программ и формат сдачи."),
             ("Расчёты и проектирование", "Выполняем расчёты по нормативам, подбираем оборудование или архитектуру решения, согласуем спорные моменты."),
             ("Выполнение", "Чертежи в КОМПАС-3D и AutoCAD по ЕСКД, код с комментариями и тестами или обработка данных в SPSS, Python, Excel."),
             ("Проверка", "Проверяем соответствие заданию, нормоконтроль, работоспособность кода и корректность расчётов."),
             ("Передача файлов", "Отдаём исходники (cdw, dwg, dxf, py, xlsx и др.) и PDF, объясняем решение."),
             ("Правки", "Бесплатно исправляем замечания преподавателя в рамках задания.")],
    "fmt": [("Присылаете файл", "Отправляете работу и требования: методичку, шаблон, замечания нормоконтроля."),
            ("Оценка", "Смотрим объём и называем цену и срок, обычно в течение 15 минут."),
            ("Работа", "Выполняем оформление, проверку или подготовку материалов строго по требованиям."),
            ("Проверка", "Сверяем результат с методичкой и чек-листом."),
            ("Передача", "Отдаём файл в Word и PDF с комментариями, что изменено."),
            ("Правки", "Бесплатно дорабатываем по замечаниям в рамках задания.")],
}

PRICE_FACTORS = ["Вид работы и уровень обучения: колледж, бакалавриат, магистратура или докторантура",
                 "Объём в страницах и наличие практической части: расчёты, анкетирование, эксперимент, чертежи, код",
                 "Сложность дисциплины: технические, медицинские и IT-направления требуют узких специалистов",
                 "Срок: при срочном выполнении работа идёт в приоритете — итоговую сумму всегда называем заранее",
                 "Язык работы: русский, казахский или английский",
                 "Дополнительно: презентация, доклад, раздаточный материал, сопровождение до защиты"]

REQS = ("В вузах и колледжах Казахстана и России требования к работам задаёт методичка кафедры: объём, структура, шрифт и поля, количество источников. "
        "Общая база — ГОСТ 7.32 (отчёты о НИР), ГОСТ 7.1 и 7.0.100 (библиография), для технических работ — ЕСКД. "
        "Во многих вузах Казахстана работы проверяют в системе StrikePlagiarism, в России — в Антиплагиат.ВУЗ; порог оригинальности обычно 50–80% в зависимости от вида работы. "
        "Перед защитой ВКР и диссертаций проходит нормоконтроль. Мы оформляем работу по вашей методичке, а там, где она молчит, — по ГОСТ.")

AI_TXT = ("В 2026 году многие преподаватели проверяют работы не только на заимствования, но и на признаки текста, сгенерированного нейросетью. "
          "Шаблонный «нейросетевой» текст легко узнаётся: общие фразы, нет расчётов и реальных данных, источники не существуют. "
          "Поэтому мы делаем упор на конкретику: реальные источники с выходными данными, расчёты на данных вашей организации или варианта, выводы, которые вытекают из анализа. "
          "Перед сдачей проверяем работу на заимствования и показываем отчёт.")

DISCLAIMER = ("Disserio оказывает консультационные и информационные услуги: помогаем разобраться в теме, подобрать и структурировать материал, оформить работу и подготовиться к защите. "
              "Материалы предназначены для самостоятельной работы студента и не являются готовым научным трудом для сдачи от чужого имени.")

KK = dict(
    price_h="Құны қалай қалыптасады", stages_h="Жұмыс қалай жүреді", reqs_h="ЖОО талаптары", get_h="Сіз не аласыз", idx_h="Кез келген пән бойынша", week_h="Аптаның тақырыптары",
    factors=["Жұмыс түрі мен оқу деңгейі", "Беттер көлемі және практикалық бөлімнің болуы", "Пәннің күрделілігі", "Мерзімі — шұғыл жұмыстың соңғы сомасын алдын ала айтамыз", "Жұмыс тілі: қазақ, орыс немесе ағылшын"],
    stages=["Тапсырманы, әдістемелік нұсқауды және талаптарды WhatsApp немесе Telegram арқылы жібересіз — 15 минутта бағасын айтамыз",
            "Жоспар құрып, сізбен немесе жетекшімен келісеміз", "Өзекті дереккөздер негізінде теориялық бөлімді дайындаймыз",
            "Нақты деректер бойынша талдау және есептеулер жасаймыз", "МЕМСТ пен әдістемелік нұсқау бойынша рәсімдеп, ұқсастыққа тексереміз",
            "Тапсырғанға дейін түзетулерді тегін енгіземіз, қорғауға дайындаймыз"],
    reqs="Қазақстан мен Ресейдің ЖОО-лары мен колледждерінде талаптарды кафедраның әдістемелік нұсқауы белгілейді. Жалпы негіз — МЕМСТ 7.32, 7.1, техникалық жұмыстар үшін ЕСКД. Қазақстанның көптеген ЖОО-ларында жұмыстар StrikePlagiarism жүйесінде тексеріледі. Жұмысты сіздің әдістемелік нұсқауыңыз бойынша рәсімдейміз.",
    disc="Disserio кеңес беру және ақпараттық қызметтер көрсетеді: тақырыпты түсінуге, материалды іріктеуге, жұмысты рәсімдеуге және қорғауға дайындалуға көмектесеміз. Материалдар студенттің өзіндік жұмысына арналған.")
EN = dict(
    price_h="How the price is formed", stages_h="How we work", reqs_h="University requirements", get_h="What you get", idx_h="In any subject", week_h="Topics of the week",
    factors=["Work type and level of study", "Length and whether there is a practical part", "Subject complexity", "Deadline — we always quote the final price upfront", "Language: Russian, Kazakh or English"],
    stages=["Send the task, guidelines and requirements via WhatsApp or Telegram — we quote a price within 15 minutes",
            "We draft an outline and agree it with you or your supervisor", "We prepare the theory part from current sources",
            "We analyse real data and do the calculations", "We format to GOST and your guidelines and run a similarity check",
            "Free revisions until submission and help preparing for the defense"],
    reqs="In Kazakh and Russian universities requirements are set by the department's guidelines. The common basis is GOST 7.32 and 7.1, and ESKD for engineering work. Many universities in Kazakhstan check work with StrikePlagiarism. We format strictly to your guidelines.",
    disc="Disserio provides consulting and information services: we help you understand the topic, select and structure material, format the work and prepare for the defense. Materials are intended for the student's own work.")


def _iso_week():
    return datetime.date.today().isocalendar()[1]


def alpha_index(g, lang, x, r):
    works = SVC_WORKS.get(x["slug"])
    if not works:
        return ""
    w = WMAP[works[0]]
    subs = [s for s in SUBJECTS if s["g"] in w["groups"]]
    subs.sort(key=lambda s: s[lang].lower())
    by = {}
    for s in subs:
        by.setdefault(s[lang][:1].upper(), []).append(s)
    pre = g.PREFIX[lang]
    cols = "".join(f'<div class="az"><b>{E(k)}</b>' + "".join(f'<a href="{r}{pre}raboty/{w["slug"]}/{s["slug"]}/">{E(s[lang])}</a>' for s in v) + "</div>" for k, v in by.items())
    h = {"ru": f"{w['ru']} по любым предметам", "kk": f"{w['kk']}: {KK['idx_h'].lower()}", "en": f"{w['en']} {EN['idx_h'].lower()}"}[lang]
    extra = ""
    if len(works) > 1:
        extra = '<div class="chips" style="margin-top:14px">' + "".join(f'<a class="chip" href="{r}{pre}raboty/{y}/">{E(WMAP[y][lang])}</a>' for y in works) + "</div>"
    return f'<section class="wrap sec"><p class="kicker">{len(subs)} {"предметов" if lang == "ru" else "пән" if lang == "kk" else "subjects"}</p><h2 class="h2">{E(h)}</h2><div class="azi">{cols}</div>{extra}</section>'


def week_topics(g, lang, x, r):
    st = STYLE.get(x["slug"], "kurs")
    wk = _iso_week()
    pick = [SUBJECTS[(wk * 7 + k * 17) % len(SUBJECTS)] for k in range(8)]
    items = []
    pre = g.PREFIX[lang]
    for k, s in enumerate(pick):
        t = topics(s, st, lang, 1, shift=wk * 5 + k)[0]
        items.append(f'<li><a href="{r}{pre}baza-tem/{s["slug"]}/">{E(t)}</a> <span class="muted">· {E(s[lang])}</span></li>')
    h = {"ru": "Темы недели", "kk": KK["week_h"], "en": EN["week_h"]}[lang]
    k = {"ru": "Обновляется каждую неделю", "kk": "Әр апта жаңарады", "en": "Updated weekly"}[lang]
    more = {"ru": "Вся база тем", "kk": "Барлық тақырыптар базасы", "en": "Full topic database"}[lang]
    return f'<section class="wrap sec"><p class="kicker">{k}</p><h2 class="h2">{h}</h2><ul class="points">{"".join(items)}</ul><p><a class="btn" href="{r}{pre}baza-tem/">{more} →</a></p></section>'


def long_text(g, lang, x, r):
    pre = g.PREFIX[lang]
    name = x[lang]["name"]
    price, days = x["price"], x["days"]
    kind = KIND.get(x["slug"], "acad")
    if lang == "ru":
        rows = "".join(f'<tr><td>{E(l[0])}</td><td>от {g.money(round(price * l[3] / 500) * 500)}</td></tr>' for l in LEVELS) if kind == "acad" else ""
        table = f'<div class="tbl"><table class="prices"><thead><tr><th>Уровень</th><th>Стоимость</th></tr></thead><tbody>{rows}</tbody></table></div>' if rows else ""
        stg = "".join(f'<li><b>{E(a)}.</b> {E(b)}</li>' for a, b in STAGES[kind])
        gw = GUIDES_FOR.get(x["slug"])
        guides = ""
        if gw:
            from big_works import GUIDES
            guides = '<h3 class="h3">Полезно прочитать</h3><div class="chips">' + "".join(f'<a class="chip" href="{r}{pre}kak-napisat/{gw}/{gd["slug"]}/">{E(gd["ru"][0])}</a>' for gd in GUIDES[:8]) + "</div>"
        pts = "".join(f"<li>{E(p)}</li>" for p in x["ru"].get("points", []))
        return f'''<section class="wrap sec"><article class="prose">
<p class="kicker">Подробно об услуге</p><h2 class="h2">{E(x["ru"]["h1"])} в Disserio</h2>
<p>{E(x["ru"]["lead"])} Работаем со студентами, магистрантами и докторантами вузов и колледжей Казахстана, России и стран СНГ онлайн — на русском, казахском и английском языках. Стоимость — от {g.money(price)}, обычный срок — от {days} дн., срочные заказы начинаем в день обращения.</p>
<h2 class="h2">Как формируется стоимость</h2>
<p>Мы не называем «цену с потолка»: сначала смотрим задание и только потом называем итоговую сумму, которая не меняется в процессе работы. На цену влияют:</p>
<ul class="points">{"".join(f"<li>{E(f)}</li>" for f in PRICE_FACTORS)}</ul>{table}
<p>Оплата — по договору с ИП, с фискальным чеком.</p>
<h2 class="h2">Как проходит работа: 6 этапов</h2><ol class="points">{stg}</ol>
<h2 class="h2">Требования вузов Казахстана и России</h2><p>{E(REQS)}</p>
<h2 class="h2">Нейросети, ИИ-детекторы и антиплагиат</h2><p>{E(AI_TXT)}</p>
<h2 class="h2">Что вы получаете</h2><ul class="points">{pts}<li>Бесплатные правки по замечаниям руководителя до сдачи</li><li>Конфиденциальность: ваши данные и материалы не передаются третьим лицам</li></ul>
{guides}
<p class="muted" style="margin-top:18px">{E(DISCLAIMER)}</p>
</article></section>'''
    d = KK if lang == "kk" else EN
    stg = "".join(f"<li>{E(s)}</li>" for s in d["stages"])
    pts = "".join(f"<li>{E(p)}</li>" for p in g.T[lang]["incl_yes"])
    return f'''<section class="wrap sec"><article class="prose">
<h2 class="h2">{d["price_h"]}</h2><ul class="points">{"".join(f"<li>{E(f)}</li>" for f in d["factors"])}</ul>
<h2 class="h2">{d["stages_h"]}</h2><ol class="points">{stg}</ol>
<h2 class="h2">{d["reqs_h"]}</h2><p>{E(d["reqs"])}</p>
<h2 class="h2">{d["get_h"]}</h2><ul class="points">{pts}</ul>
<p class="muted" style="margin-top:18px">{E(d["disc"])}</p></article></section>'''


def howto(g, lang, x):
    kind = KIND.get(x["slug"], "acad")
    if lang == "ru":
        steps = [(a, b) for a, b in STAGES[kind]]
        name = f"Как заказать: {x['ru']['name'].lower()}"
    else:
        d = KK if lang == "kk" else EN
        steps = [(s.split(" — ")[0][:60], s) for s in d["stages"]]
        name = x[lang]["name"]
    return {"@context": "https://schema.org", "@type": "HowTo", "name": name, "totalTime": f"P{x['days']}D",
            "step": [{"@type": "HowToStep", "position": i + 1, "name": a, "text": b} for i, (a, b) in enumerate(steps)]}


def emoji(x):
    return EMOJI.get(x["slug"], "🎓")
