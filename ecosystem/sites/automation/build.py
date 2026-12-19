"""automation.disserio.com — «было / стало»: ручной процесс с часами и ошибками против того же процесса как потока автоматизации.
Ползунок «заявок в день» пересчитывает сэкономленные часы по минутам, которые задаёт сам посетитель."""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(os.path.dirname(HERE), "_kit"))
import kit, svc  # noqa: E402

E = kit.E
UID = "automation"
OWN_PAGES = True
FLOW = {
 "ru": dict(before="Было", after="Стало", b=["Письмо или звонок", "Переписать в таблицу", "Проверить остатки", "Выставить счёт", "Внести в CRM"], a=["Заявка с сайта или почты", "Данные разбираются автоматически", "Проверка остатков и счёт", "Карточка в CRM и уведомление"],
            b_note="ручные шаги, копирование, ошибки при переносе", a_note="человек проверяет исключения и спорные случаи", per_day="Заявок в день", man="Минут на заявку вручную", auto="Минут после автоматизации", days="Рабочих дней в месяце",
            saved="Освобождается в месяц", h="ч", calc_note="Ваша оценка по вашим цифрам — не обещание. Реальный выигрыш считаем на аудите процесса."),
 "en": dict(before="Before", after="After", b=["Email or call", "Retype into a spreadsheet", "Check stock", "Issue an invoice", "Enter into CRM"], a=["Request from site or email", "Data parsed automatically", "Stock check and invoice", "CRM record and notification"],
            b_note="manual steps, copying, transfer errors", a_note="a person handles exceptions and edge cases", per_day="Requests per day", man="Minutes per request, manual", auto="Minutes after automation", days="Working days per month",
            saved="Freed up per month", h="h", calc_note="Your estimate from your numbers — not a promise. We measure the real gain in a process audit."),
 "kk": dict(before="Бұрын", after="Кейін", b=["Хат немесе қоңырау", "Кестеге көшіріп жазу", "Қалдықты тексеру", "Шот шығару", "CRM-ге енгізу"], a=["Сайттан немесе поштадан өтінім", "Деректер автоматты талданады", "Қалдықты тексеру және шот", "CRM карточкасы және хабарлама"],
            b_note="қолмен қадамдар, көшіру, қателер", a_note="адам ерекше жағдайларды тексереді", per_day="Күніне өтінімдер", man="Қолмен бір өтінімге минут", auto="Автоматтандырудан кейін минут", days="Айдағы жұмыс күндері",
            saved="Айына босайды", h="сағ", calc_note="Сіздің сандарыңыз бойынша бағалау — уәде емес. Нақты пайданы процесс аудитінде есептейміз."),
}
S = {
"ru": dict(name="Автоматизация", t_home="Автоматизация бизнес-процессов: заявки, документы, CRM, интеграции и ИИ-агенты | DISSERIO",
  d_home="Автоматизация заявок и документов, интеграции API, обработка документов и OCR, корпоративные базы знаний (RAG), локальные ИИ-системы, проверка и защита ИИ-агентов.",
  h1="Рутина, которую можно отдать системе", lead="Показываем ваш процесс до и после: где теряются часы и ошибки и что можно передать автоматике. Ручной контроль остаётся там, где он нужен.",
  cat_h="Услуги", form_ph="Какой процесс отнимает время, сколько заявок или документов в день, какие системы используете (1С, CRM, почта, таблицы)",
  process=[("Аудит процесса", "Разбираем шаги, системы и исключения, считаем время."), ("Схема", "Показываем поток автоматизации и точки ручного контроля."), ("Внедрение", "Интеграции, правила, ИИ-модули — поэтапно, на ваших данных."), ("Мониторинг", "Журнал, оповещения об ошибках, ручная остановка.")],
  principles=["У каждого автоматического шага есть журнал и ручная остановка.", "ИИ не принимает необратимых решений без человека.", "Данные остаются в ваших системах; для чувствительных — локальные модели.", "Не обещаем «уволить отдел» — считаем реальную экономию времени."],
  faq=[("С какими системами работаете?", "1С, Bitrix24, amoCRM, Google Workspace, Microsoft 365, почта, Telegram, маркетплейсы и любые системы с API."), ("Что если ИИ ошибётся?", "Спорные случаи уходят человеку, у каждого шага есть журнал и откат. Качество измеряем на контрольных примерах."), ("Можно без облака?", "Да: локальные модели и развёртывание на ваших серверах.")]),
"en": dict(name="Automation", t_home="Business process automation: requests, documents, CRM, integrations and AI agents | DISSERIO",
  d_home="Automating requests and documents, API integrations, document processing and OCR, company knowledge bases (RAG), on-premise AI, AI agent testing and protection.",
  h1="Routine you can hand to a system", lead="We show your process before and after: where hours and errors go and what can be automated. Human control stays where it matters.",
  cat_h="Services", form_ph="Which process eats time, how many requests or documents a day, which systems you use (ERP, CRM, email, spreadsheets)",
  process=[("Process audit", "Steps, systems and exceptions, with time measured."), ("Schema", "The automated flow and human checkpoints."), ("Rollout", "Integrations, rules and AI modules, step by step, on your data."), ("Monitoring", "Logs, error alerts, manual stop.")],
  principles=["Every automated step has a log and a manual stop.", "AI makes no irreversible decision without a human.", "Data stays in your systems; local models for sensitive data.", "No “replace the department” promises — we measure real time saved."],
  faq=[("Which systems?", "1C, Bitrix24, amoCRM, Google Workspace, Microsoft 365, email, Telegram, marketplaces and anything with an API."), ("What if AI makes a mistake?", "Edge cases go to a person; every step has a log and rollback. Quality is measured on test cases."), ("Can it run without the cloud?", "Yes: local models deployed on your servers.")]),
"kk": dict(name="Автоматтандыру", t_home="Бизнес-процестерді автоматтандыру: өтінімдер, құжаттар, CRM, интеграциялар | DISSERIO",
  d_home="Өтінімдер мен құжаттарды автоматтандыру, API интеграциялары, құжаттарды өңдеу және OCR, корпоративтік білім базалары (RAG), жергілікті ЖИ жүйелері.",
  h1="Жүйеге беруге болатын күнделікті жұмыс", lead="Процесіңізді бұрын және кейін көрсетеміз: сағаттар мен қателер қайда жоғалады және нені автоматикаға беруге болады.",
  cat_h="Қызметтер", form_ph="Қай процесс уақыт алады, күніне қанша өтінім немесе құжат, қандай жүйелер (1С, CRM, пошта, кестелер)",
  process=[("Процесс аудиті", "Қадамдарды, жүйелерді және ерекшеліктерді талдап, уақытты есептейміз."), ("Схема", "Автоматтандыру ағыны және қолмен бақылау нүктелері."), ("Енгізу", "Интеграциялар, ережелер, ЖИ модульдері — кезең-кезеңімен."), ("Мониторинг", "Журнал, қате хабарламалары, қолмен тоқтату.")],
  principles=["Әр автоматты қадамның журналы және қолмен тоқтатуы бар.", "ЖИ адамсыз қайтымсыз шешім қабылдамайды.", "Деректер жүйелеріңізде қалады.", "«Бөлімді жабамыз» деп уәде бермейміз."],
  faq=[("Қандай жүйелермен жұмыс істейсіз?", "1С, Bitrix24, amoCRM, Google Workspace, Microsoft 365, пошта, Telegram, маркетплейстер және API бар кез келген жүйе."), ("ЖИ қателессе ше?", "Даулы жағдайлар адамға кетеді, әр қадамның журналы бар."), ("Бұлтсыз бола ма?", "Иә: серверлеріңіздегі жергілікті модельдер.")]),
}
for l in S: S[l]["js"] = FLOW[l]
NAMES = {
 "en": {"process-automation": ("AI business process automation and integrations", "Requests, approvals and routine moved into automated flows."), "knowledge-base-rag": ("Company AI knowledge bases (RAG)", "Answers from your documents with links to sources."),
        "document-processing": ("AI document processing, OCR, data extraction", "Invoices, contracts and forms turned into structured data."), "api-integration": ("API integrations, connecting legacy software", "Systems that exchange data without manual copying."),
        "agent-qa": ("AI agent QA, monitoring and evaluation", "Test sets, metrics and monitoring for AI assistants."), "local-ai": ("On-premise company AI systems", "Models running on your hardware for sensitive data."),
        "ai-red-team": ("AI red teaming and agent protection", "Attacks on your AI agents before someone else tries."), "shop-automation": ("Online store and marketplace automation", "Orders, stock, prices and reports without manual work.")},
 "kk": {"process-automation": ("Бизнес-процестерді ЖИ-автоматтандыру", "Өтінімдер мен келісулер автоматты ағындарға."), "knowledge-base-rag": ("Корпоративтік ЖИ білім базалары (RAG)", "Құжаттарыңыздан дереккөз сілтемесімен жауаптар."),
        "document-processing": ("Құжаттарды ЖИ-өңдеу, OCR", "Шоттар, шарттар мен нысандар құрылымды деректерге."), "api-integration": ("API интеграциялары", "Қолмен көшірусіз деректер алмасатын жүйелер."),
        "agent-qa": ("ЖИ агенттерінің сапасы және мониторингі", "ЖИ көмекшілеріне тест жиындары мен метрикалар."), "local-ai": ("Жергілікті корпоративтік ЖИ жүйелері", "Сезімтал деректерге арналған өз жабдығыңыздағы модельдер."),
        "ai-red-team": ("AI Red Teaming, агенттерді қорғау", "ЖИ агенттеріңізге шабуылды алдын ала тексеру."), "shop-automation": ("Интернет-дүкендер мен маркетплейстерді автоматтандыру", "Тапсырыстар, қалдықтар, бағалар мен есептер.")}}
TAGS = {"process-automation": ["flow"], "api-integration": ["flow"], "shop-automation": ["flow"], "document-processing": ["ai"], "knowledge-base-rag": ["ai"], "local-ai": ["ai"], "agent-qa": ["safe"], "ai-red-team": ["safe"]}
FILTERS = {"ru": [("flow", "Процессы"), ("ai", "ИИ и документы"), ("safe", "Качество и защита ИИ")], "en": [("flow", "Processes"), ("ai", "AI & documents"), ("safe", "AI quality & safety")], "kk": [("flow", "Процестер"), ("ai", "ЖИ және құжаттар"), ("safe", "ЖИ сапасы және қорғау")]}


def hero(lang, s):
    f = FLOW[lang]
    b = "".join(f'<li><span>{E(x)}</span><i aria-hidden="true">⏱</i></li>' for x in f["b"])
    a = "".join(f'<li><span>{E(x)}</span></li>' for x in f["a"])
    rng = lambda idv, lab, v, mn, mx, st="1": f'<label class="au-r"><span>{E(lab)} <output id="{idv}-o">{v}</output></span><input type="range" id="{idv}" min="{mn}" max="{mx}" step="{st}" value="{v}"></label>'
    return f"""<section class="au-hero"><div class="au-txt"><h1>{E(s['h1'])}</h1><p class="v-lead">{E(s['lead'])}</p></div>
<div class="au-ba" role="tablist"><button type="button" role="tab" aria-selected="true" data-tab="b">{E(f['before'])}</button><button type="button" role="tab" aria-selected="false" data-tab="a">{E(f['after'])}</button></div>
<div class="au-flows"><div class="au-col au-b" data-col="b"><p class="au-h">{E(f['before'])}</p><ol>{b}</ol><p class="au-n">{E(f['b_note'])}</p></div>
<div class="au-col au-a" data-col="a"><p class="au-h">{E(f['after'])}</p><ol>{a}</ol><p class="au-n">{E(f['a_note'])}</p></div></div>
<div class="au-calc">{rng('au-req', f['per_day'], 40, 1, 500)}{rng('au-man', f['man'], 7, 1, 60)}{rng('au-auto', f['auto'], 1, 0, 30)}{rng('au-days', f['days'], 22, 1, 31)}
<div class="au-res"><p>{E(f['saved'])}</p><b id="au-saved">—</b></div><p class="au-cn">{E(f['calc_note'])}</p></div></section>"""


CFG = dict(uid=UID, here=HERE, S=S, svc_names=NAMES, tags=TAGS, filters=FILTERS, hero=hero, fonts=[("Manrope", "manrope"), ("JetBrains Mono", "jetbrains-mono")],
           light={"bg": "#f5f7f4", "fg": "#182019", "accent": "#8a6300", "link": "#7a5800", "onacc": "#ffffff"}, dark={"bg": "#121512", "fg": "#e9ede8", "accent": "#f0b429", "link": "#f5c451", "onacc": "#121512"},
           preload=["manrope-latin.woff2"])


def records(u): return svc.records_for(UID, u)
def is_indexable(u, rel, page_indexable): return page_indexable(u, records(u).get(rel))
def build(d, u, page_indexable, tools=()): return svc.build(CFG, d, u, page_indexable)
