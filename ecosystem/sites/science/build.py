"""science.disserio.com — «научный журнал»: путь статьи «рукопись → журнал» как интерактивная схема, разворот с правками рецензента на полях."""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(os.path.dirname(HERE), "_kit"))
import kit, svc  # noqa: E402

E = kit.E
UID = "science"
OWN_PAGES = True

STEPS = {
  "ru": [("Рукопись", "Читаем текст и требования журнала, задаём вопросы по данным и методам.", "1–2 дня"), ("Проверка", "Структура IMRaD, логика выводов, статистика, оформление ссылок и рисунков.", "2–5 дней"),
         ("Правки", "Редактура языка и ясности, комментарии на полях — решения остаются за автором.", "3–7 дней"), ("Подача", "Сопроводительное письмо, ответы на требования журнала, проверка комплекта файлов.", "1–2 дня"),
         ("Рецензия", "Помогаем разобрать замечания рецензентов и подготовить ответ по пунктам.", "по замечаниям")],
  "en": [("Manuscript", "We read the text and the journal's guidelines and ask about data and methods.", "1–2 days"), ("Review", "IMRaD structure, logic of conclusions, statistics, references and figures.", "2–5 days"),
         ("Edits", "Language and clarity editing with comments in the margin — decisions stay with the author.", "3–7 days"), ("Submission", "Cover letter, journal requirements, final file check.", "1–2 days"),
         ("Peer review", "We help work through reviewers' comments and draft a point-by-point response.", "per comments")],
  "kk": [("Қолжазба", "Мәтін мен журнал талаптарын оқып, деректер мен әдістер бойынша сұрақтар қоямыз.", "1–2 күн"), ("Тексеру", "IMRaD құрылымы, қорытындылар логикасы, статистика, сілтемелер мен суреттер.", "2–5 күн"),
         ("Түзетулер", "Тіл мен анықтықты редакциялау, шетіндегі түсініктемелер — шешім авторда.", "3–7 күн"), ("Жіберу", "Ілеспе хат, журнал талаптары, файлдар жинағын тексеру.", "1–2 күн"),
         ("Рецензия", "Рецензенттердің ескертулерін талдап, тармақ бойынша жауап дайындауға көмектесеміз.", "ескертулерге қарай")],
}
S = {
"ru": dict(name="Наука", t_home="Научная редактура и статистика для статей: путь от рукописи до журнала | DISSERIO",
  d_home="Редактура научных статей, подбор журнала, статистическая обработка данных и ответы рецензентам. Русский, казахский и английский языки. Без написания работ за автора.",
  h1="Рукопись → журнал", lead="Сопровождаем статью на каждом шаге: от первой проверки до ответа рецензентам. Вы остаётесь автором — мы помогаем тексту и данным выдержать рецензию.",
  steps_h="Путь статьи", step_us="Что делаем", step_time="Ориентир по времени", step_note="Сроки — ориентир для статьи до 6000 слов; точные — после знакомства с текстом.",
  ba_h="Как выглядят правки", ba_tag="Пример", ba_before="До", ba_after="После",
  ba_text_b="В данной работе было проведено исследование влияния температуры на скорость реакции, которое показало что скорость увеличивается.",
  ba_text_a="Скорость реакции росла с температурой: при нагреве с 20 до 40 °C константа увеличилась в 2,1 раза (табл. 2).",
  ba_notes=["Убрали «в данной работе» — оборот не несёт информации.", "Заменили общий вывод числом из ваших результатов.", "Добавили ссылку на таблицу, где приведены данные."],
  cat_h="Услуги", form_ph="Тема статьи, целевой журнал, объём, что нужно: редактура, статистика, ответ рецензентам",
  process=[("Знакомство", "Вы присылаете текст или данные и требования журнала или кафедры."), ("Оценка", "Называем объём работ, срок и стоимость до начала."), ("Работа", "Правки и расчёты с комментариями — видно, что и почему изменено."), ("Сдача и вопросы", "Объясняем результат и отвечаем на вопросы после сдачи.")],
  principles=["Автор — вы. Мы не пишем статьи и диссертации за авторов и не продаём соавторство.", "Не подгоняем данные и результаты под желаемый вывод.", "Не обещаем публикацию: решение принимает журнал.", "Не обходим проверки на заимствования и ИИ — помогаем сделать текст ясным и вашим."],
  faq=[("Работаете с ВАК, РИНЦ и Scopus?", "Да: подбираем журнал под тему и требования, оформляем по правилам конкретного издания и помогаем с ответом рецензентам."), ("Можно ли на английском?", "Да. Редактируем английские тексты и помогаем подготовить английскую версию статьи, которую автор написал на русском или казахском."), ("Гарантируете ли публикацию?", "Нет. Решение принимает редакция журнала. Мы помогаем снизить риск отказа по оформлению, языку и методике.")]),
"en": dict(name="Research", t_home="Academic editing and statistics: from manuscript to journal | DISSERIO",
  d_home="Scientific manuscript editing, journal selection, statistical analysis and responses to reviewers in English, Russian and Kazakh. We never write papers for authors.",
  h1="Manuscript → journal", lead="We support your paper at every step, from the first check to the reviewers' response. You remain the author — we help the text and data survive peer review.",
  steps_h="The paper's path", step_us="What we do", step_time="Typical time", step_note="Timelines are a guide for papers up to 6,000 words; exact ones follow once we've seen the text.",
  ba_h="What edits look like", ba_tag="Example", ba_before="Before", ba_after="After",
  ba_text_b="In this work, a study of the effect of temperature on the reaction rate was carried out, which showed that the rate increases.",
  ba_text_a="The reaction rate rose with temperature: heating from 20 to 40 °C increased the rate constant 2.1-fold (Table 2).",
  ba_notes=["Removed “in this work” — it carries no information.", "Replaced a general claim with a figure from your results.", "Added a pointer to the table with the data."],
  cat_h="Services", form_ph="Paper topic, target journal, length, what you need: editing, statistics, reviewer response",
  process=[("Intro", "You send the text or data and the journal's or department's requirements."), ("Estimate", "We state scope, timeline and cost before starting."), ("Work", "Edits and analysis with comments — you see what changed and why."), ("Delivery", "We explain the result and answer questions afterwards.")],
  principles=["You are the author. We don't write papers or theses for authors or sell co-authorship.", "We don't adjust data or results to fit a desired conclusion.", "We don't promise publication: the journal decides.", "We don't help evade plagiarism or AI checks — we help make the text clear and yours."],
  faq=[("Do you work with Scopus-indexed journals?", "Yes: we shortlist journals for your topic, format to the journal's rules and help with the reviewer response."), ("Which languages?", "English, Russian and Kazakh. We also help prepare an English version of a paper the author wrote in Russian or Kazakh."), ("Do you guarantee publication?", "No. The editors decide. We help reduce rejection risk on formatting, language and methods.")]),
"kk": dict(name="Ғылым", t_home="Мақалаларға ғылыми редакция және статистика: қолжазбадан журналға дейін | DISSERIO",
  d_home="Ғылыми мақалаларды редакциялау, журнал таңдау, деректерді статистикалық өңдеу және рецензенттерге жауап. Қазақ, орыс және ағылшын тілдері. Автордың орнына жазбаймыз.",
  h1="Қолжазба → журнал", lead="Мақаланы әр қадамда сүйемелдейміз: алғашқы тексеруден рецензенттерге жауапқа дейін. Автор — сіз, біз мәтін мен деректердің рецензиядан өтуіне көмектесеміз.",
  steps_h="Мақала жолы", step_us="Не істейміз", step_time="Уақыт бағдары", step_note="Мерзімдер 6000 сөзге дейінгі мақалаға бағдар; нақтысы мәтінмен танысқаннан кейін.",
  ba_h="Түзетулер қалай көрінеді", ba_tag="Мысал", ba_before="Дейін", ba_after="Кейін",
  ba_text_b="Бұл жұмыста температураның реакция жылдамдығына әсерін зерттеу жүргізілді, ол жылдамдықтың артатынын көрсетті.",
  ba_text_a="Реакция жылдамдығы температурамен бірге өсті: 20-дан 40 °C-қа дейін қыздырғанда константа 2,1 есе артты (2-кесте).",
  ba_notes=["«Бұл жұмыста» тіркесін алып тастадық — ол ақпарат бермейді.", "Жалпы қорытындыны нәтижеңіздегі санмен алмастырдық.", "Деректер келтірілген кестеге сілтеме қостық."],
  cat_h="Қызметтер", form_ph="Мақала тақырыбы, мақсатты журнал, көлемі, не керек: редакция, статистика, рецензенттерге жауап",
  process=[("Танысу", "Мәтінді немесе деректерді және журнал талаптарын жібересіз."), ("Бағалау", "Жұмыс көлемін, мерзімін және құнын басталғанға дейін айтамыз."), ("Жұмыс", "Түсініктемелері бар түзетулер мен есептеулер."), ("Тапсыру", "Нәтижені түсіндіріп, сұрақтарға жауап береміз.")],
  principles=["Автор — сіз. Авторлардың орнына мақала жазбаймыз және бірлескен авторлықты сатпаймыз.", "Деректер мен нәтижелерді қалаған қорытындыға бейімдемейміз.", "Жариялауға уәде бермейміз: шешімді журнал қабылдайды.", "Плагиат пен ЖИ тексерулерін айналып өтпейміз."],
  faq=[("ВАК, РИНЦ және Scopus журналдарымен жұмыс істейсіз бе?", "Иә: тақырыпқа журнал таңдап, басылым ережелері бойынша рәсімдейміз және рецензенттерге жауапқа көмектесеміз."), ("Ағылшынша болады ма?", "Иә. Ағылшын мәтіндерін редакциялаймыз және мақаланың ағылшын нұсқасын дайындауға көмектесеміз."), ("Жариялауға кепілдік бересіз бе?", "Жоқ. Шешімді редакция қабылдайды.")]),
}
NAMES = {"en": {"scientific-statistics": ("Statistics and research data analysis", "Choosing and correctly applying statistical methods to your data: description, group comparison, relationships, tables and figures, and explanation."),
                "manuscript-editing": ("Scientific editing and journal selection", "Editing for clarity, structure and journal requirements; shortlisting journals and preparing the submission.")},
         "kk": {"scientific-statistics": ("Статистика және ғылыми деректерді өңдеу", "Деректеріңізге статистикалық әдістерді таңдап, дұрыс қолдану: сипаттама, топтарды салыстыру, байланыстар, кестелер мен суреттер."),
                "manuscript-editing": ("Ғылыми мақалаларды редакциялау, журнал таңдау", "Анықтық, құрылым және журнал талаптары бойынша редакциялау; журнал таңдау және жіберуге дайындау.")}}


def hero(lang, s):
    st = STEPS[lang]
    nodes = "".join(f'<li><button type="button" data-step="{i}" aria-pressed="{"true" if i == 0 else "false"}"><span class="n">{i + 1}</span><span class="t">{E(a)}</span></button></li>' for i, (a, _, _) in enumerate(st))
    panels = "".join(f'<div class="sc-panel" data-panel="{i}"{" hidden" if i else ""}><p class="sc-k">{E(s["step_us"])}</p><p class="sc-v">{E(b)}</p><p class="sc-k">{E(s["step_time"])}</p><p class="sc-t">{E(c)}</p></div>' for i, (_, b, c) in enumerate(st))
    return f"""<section class="sc-hero"><div class="sc-head"><p class="sc-vol">Vol. 1 · DISSERIO</p><h1>{E(s['h1'])}</h1><p class="v-lead">{E(s['lead'])}</p><a class="v-cta" href="#brief">{E(svc.L[lang]['brief_h'])}</a></div>
<figure class="sc-path" aria-label="{E(s['steps_h'])}"><figcaption>Fig. 1 — {E(s['steps_h'])}</figcaption><ol class="sc-nodes">{nodes}</ol>{panels}<p class="sc-note">{E(s['step_note'])}</p></figure></section>"""


def extra(lang, s):
    notes = "".join(f"<li><sup>{i + 1}</sup>{E(n)}</li>" for i, n in enumerate(s["ba_notes"]))
    return f"""<section class="sc-ba"><h2>{E(s['ba_h'])} <small>{E(s['ba_tag'])}</small></h2><div class="sc-spread">
<article><p class="sc-k">{E(s['ba_before'])}</p><p class="sc-txt">{E(s['ba_text_b'])}</p></article>
<article><p class="sc-k">{E(s['ba_after'])}</p><p class="sc-txt">{E(s['ba_text_a'])}</p></article><aside><ol>{notes}</ol></aside></div></section>"""


CFG = dict(uid=UID, here=HERE, S=S, svc_names=NAMES, hero=hero, extra=extra, fonts=[("Source Serif 4", "source-serif-4"), ("IBM Plex Sans", "ibm-plex-sans")],
           light={"bg": "#fbfaf7", "fg": "#1b1b1f", "accent": "#7a2e1e", "link": "#7a2e1e", "onacc": "#ffffff"}, dark={"bg": "#141414", "fg": "#e8e6e1", "accent": "#e0876f", "link": "#eba08b", "onacc": "#141414"},
           preload=["source-serif-4-latin.woff2"])


def records(u): return svc.records_for(UID, u)
def is_indexable(u, rel, page_indexable): return page_indexable(u, records(u).get(rel))
def build(d, u, page_indexable, tools=()): return svc.build(CFG, d, u, page_indexable)
