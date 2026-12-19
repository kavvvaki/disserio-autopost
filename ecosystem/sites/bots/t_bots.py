"""Строки bots.disserio.com: RU / EN / KK + шаблоны сценариев."""
S = {
"ru": dict(name="Боты", nav_build="Конструктор", nav_help="Бот под ключ",
  t_home="Конструктор Telegram-бота без программирования: схема, тест в чате, готовый код | DISSERIO",
  d_home="Соберите сценарий Telegram-бота из шагов и кнопок, проверьте его в чате прямо на странице и скачайте готовый код на Python (aiogram 3) или для Cloudflare Workers. Без регистрации, токен не нужен.",
  h1="Сценарий бота — от схемы до работающего кода", lead="Шаги, кнопки и вопросы складываются в схему, а справа бот сразу отвечает так, как ответит в Telegram. Когда всё проверено, скачайте код и запустите со своим токеном.",
  tpl="Шаблон", tpl_book="Запись на приём", tpl_faq="Вопросы о магазине", tpl_lead="Сбор заявок", tpl_empty="Пустой",
  scheme="Схема", step="Шаг", add="Добавить шаг", del_="Удалить шаг", title_="Название шага", text="Сообщение бота", text_h="Подставьте ответы: {name}", btns="Кнопки", add_btn="Кнопка", to="ведёт на", none="— никуда —",
  kind="После сообщения", k_btn="Кнопки", k_in="Ждать ответ текстом", var="Сохранить ответ в", next="Затем перейти на", notify="Отправить заявку администратору (все сохранённые ответы)",
  chat="Проверка в чате", restart="Сначала", say="Напишите сообщение…", send="Отправить", admin="Администратору придёт заявка",
  issues="Проверка сценария", ok_all="Ошибок нет — сценарий можно запускать", i_start="нет стартового шага", i_empty="пустое сообщение", i_label="кнопка без подписи", i_link="ссылка на несуществующий шаг", i_long="подпись кнопки длиннее 64 символов",
  i_var="имя переменной: латиница, цифры и _", i_both="одновременно кнопки и ввод текста — оставьте что-то одно", i_orphan="до шага нельзя дойти",
  exp="Скачать", exp_json="Сценарий (.json)", exp_py="bot.py (aiogram 3)", exp_js="worker.js (Cloudflare)", imp="Открыть сценарий",
  run_h="Как запустить", run1="Создайте бота у @BotFather и скопируйте токен. Никому его не пересылайте — и сюда тоже.", run2="Python: pip install aiogram, затем BOT_TOKEN=… python bot.py. Для заявок укажите ADMIN_CHAT_ID — ваш chat id.", run3="Cloudflare Workers: KV с привязкой STATE, секрет BOT_TOKEN, wrangler deploy, затем setWebhook с secret_token.",
  local="Сценарий хранится в этом браузере. Токен бота здесь не нужен и не вводится: код запускается у вас.",
  help_h="Нужен бот с оплатой, CRM или каталогом?", help_p="Сделаем бота или мини-приложение под задачу: запись, каталог, оплата, связь с таблицей или CRM. Опишите задачу — оценим.", help_ph="Что должен делать бот, где будет работать",
  related="Ещё в DISSERIO", rel_auto="Автоматизация процессов", rel_soft="Разработка ПО", rel_post="Планер публикаций",
),
"en": dict(name="Bots", nav_build="Builder", nav_help="Bot built for you",
  t_home="No-code Telegram bot builder: flow, live chat test, ready code | DISSERIO",
  d_home="Build a Telegram bot flow from steps and buttons, test it in a chat right on the page and download ready code in Python (aiogram 3) or for Cloudflare Workers. No sign-up, no token needed.",
  h1="A bot flow — from diagram to working code", lead="Steps, buttons and questions form a diagram, and the bot on the right answers exactly as it will in Telegram. Once it's checked, download the code and run it with your own token.",
  tpl="Template", tpl_book="Appointment booking", tpl_faq="Shop FAQ", tpl_lead="Lead capture", tpl_empty="Empty",
  scheme="Diagram", step="Step", add="Add step", del_="Delete step", title_="Step name", text="Bot message", text_h="Insert answers: {name}", btns="Buttons", add_btn="Button", to="goes to", none="— nowhere —",
  kind="After the message", k_btn="Buttons", k_in="Wait for a text reply", var="Save the reply as", next="Then go to", notify="Send a lead to the admin (all saved replies)",
  chat="Chat test", restart="Restart", say="Type a message…", send="Send", admin="The admin will get a lead",
  issues="Flow check", ok_all="No errors — the flow is ready to run", i_start="no start step", i_empty="empty message", i_label="button without a label", i_link="link to a missing step", i_long="button label over 64 characters",
  i_var="variable name: latin letters, digits and _", i_both="both buttons and text input — keep one", i_orphan="the step can't be reached",
  exp="Download", exp_json="Flow (.json)", exp_py="bot.py (aiogram 3)", exp_js="worker.js (Cloudflare)", imp="Open a flow",
  run_h="How to run it", run1="Create a bot with @BotFather and copy the token. Don't send it to anyone — including here.", run2="Python: pip install aiogram, then BOT_TOKEN=… python bot.py. For leads set ADMIN_CHAT_ID to your chat id.", run3="Cloudflare Workers: a KV namespace bound as STATE, a BOT_TOKEN secret, wrangler deploy, then setWebhook with secret_token.",
  local="The flow is stored in this browser. No bot token is needed or entered here: the code runs on your side.",
  help_h="Need a bot with payments, a CRM or a catalogue?", help_p="We build bots and mini apps for the job: booking, catalogue, payments, a sheet or CRM link. Describe the task for an estimate.", help_ph="What the bot should do and where",
  related="More from DISSERIO", rel_auto="Process automation", rel_soft="Software development", rel_post="Post planner",
),
"kk": dict(name="Боттар", nav_build="Конструктор", nav_help="Дайын бот",
  t_home="Бағдарламасыз Telegram-бот конструкторы: сызба, чатта тексеру, дайын код | DISSERIO",
  d_home="Telegram-бот сценарийін қадамдар мен батырмалардан жинап, бетте чатта тексеріңіз де, Python (aiogram 3) немесе Cloudflare Workers үшін дайын кодты жүктеңіз. Тіркелусіз, токен керек емес.",
  h1="Бот сценарийі — сызбадан жұмыс істейтін кодқа дейін", lead="Қадамдар, батырмалар мен сұрақтар сызбаға жиналады, ал оң жақта бот Telegram-дағыдай жауап береді. Тексергеннен кейін кодты жүктеп, өз токеніңізбен іске қосыңыз.",
  tpl="Үлгі", tpl_book="Қабылдауға жазылу", tpl_faq="Дүкен туралы сұрақтар", tpl_lead="Өтінім жинау", tpl_empty="Бос",
  scheme="Сызба", step="Қадам", add="Қадам қосу", del_="Қадамды жою", title_="Қадам атауы", text="Бот хабары", text_h="Жауаптарды қойыңыз: {name}", btns="Батырмалар", add_btn="Батырма", to="апарады", none="— ешқайда —",
  kind="Хабардан кейін", k_btn="Батырмалар", k_in="Мәтінмен жауап күту", var="Жауапты сақтау", next="Содан кейін өту", notify="Әкімшіге өтінім жіберу (барлық сақталған жауаптар)",
  chat="Чатта тексеру", restart="Басынан", say="Хабар жазыңыз…", send="Жіберу", admin="Әкімшіге өтінім келеді",
  issues="Сценарийді тексеру", ok_all="Қате жоқ — сценарийді іске қосуға болады", i_start="бастапқы қадам жоқ", i_empty="бос хабар", i_label="жазуы жоқ батырма", i_link="жоқ қадамға сілтеме", i_long="батырма жазуы 64 таңбадан ұзын",
  i_var="айнымалы атауы: латын әріптері, цифрлар және _", i_both="батырмалар да, мәтін енгізу де — біреуін қалдырыңыз", i_orphan="қадамға жету мүмкін емес",
  exp="Жүктеу", exp_json="Сценарий (.json)", exp_py="bot.py (aiogram 3)", exp_js="worker.js (Cloudflare)", imp="Сценарийді ашу",
  run_h="Қалай іске қосу", run1="@BotFather арқылы бот жасап, токенді көшіріңіз. Оны ешкімге жібермеңіз — осында да.", run2="Python: pip install aiogram, содан кейін BOT_TOKEN=… python bot.py. Өтінімдер үшін ADMIN_CHAT_ID — сіздің chat id.", run3="Cloudflare Workers: STATE байланысы бар KV, BOT_TOKEN құпиясы, wrangler deploy, содан кейін secret_token-мен setWebhook.",
  local="Сценарий осы браузерде сақталады. Бот токені мұнда керек емес және енгізілмейді: код сізде іске қосылады.",
  help_h="Төлем, CRM немесе каталогы бар бот керек пе?", help_p="Міндетке сай бот немесе мини-қосымша жасаймыз: жазылу, каталог, төлем, кестемен не CRM-мен байланыс. Міндетті сипаттаңыз — бағалаймыз.", help_ph="Бот не істеуі керек, қайда жұмыс істейді",
  related="DISSERIO-да тағы", rel_auto="Процестерді автоматтандыру", rel_soft="Бағдарлама әзірлеу", rel_post="Жарияланым жоспарлағышы",
),
}

def _book(t):
    return {"name": t["n"], "start": "hi", "steps": {
        "hi": {"title": t["hi_t"], "text": t["hi"], "buttons": [{"label": t["b_book"], "to": "name"}, {"label": t["b_price"], "to": "price"}, {"label": t["b_addr"], "to": "addr"}]},
        "price": {"title": t["price_t"], "text": t["price"], "buttons": [{"label": t["b_book"], "to": "name"}, {"label": t["b_back"], "to": "hi"}]},
        "addr": {"title": t["addr_t"], "text": t["addr"], "buttons": [{"label": t["b_back"], "to": "hi"}]},
        "name": {"title": t["name_t"], "text": t["name"], "buttons": [], "input": {"var": "name", "next": "phone"}},
        "phone": {"title": t["phone_t"], "text": t["phone"], "buttons": [], "input": {"var": "phone", "next": "time"}},
        "time": {"title": t["time_t"], "text": t["time"], "buttons": [], "input": {"var": "time", "next": "done"}},
        "done": {"title": t["done_t"], "text": t["done"], "buttons": [{"label": t["b_menu"], "to": "hi"}], "notify": True}}}

TPL_TEXT = {
 "ru": dict(n="Запись на приём", hi_t="Приветствие", hi="Здравствуйте! Это бот студии «Мята». Чем помочь?", b_book="Записаться", b_price="Цены", b_addr="Адрес и часы", b_back="Назад", b_menu="В начало",
   price_t="Цены", price="Стрижка — уточняйте у мастера. Окрашивание — по длине волос. Напишите, и администратор подскажет точно.", addr_t="Адрес", addr="Пример адреса: ул. Абая, 10. Работаем ежедневно с 10:00 до 20:00.",
   name_t="Имя", name="Как к вам обращаться?", phone_t="Телефон", phone="{name}, оставьте телефон для подтверждения записи.", time_t="Время", time="Когда вам удобно прийти? Например: завтра после 18:00.",
   done_t="Готово", done="Спасибо, {name}! Администратор перезвонит на {phone} и подтвердит время: {time}."),
 "en": dict(n="Appointment booking", hi_t="Welcome", hi="Hello! This is the Mint studio bot. How can we help?", b_book="Book a visit", b_price="Prices", b_addr="Address & hours", b_back="Back", b_menu="Start over",
   price_t="Prices", price="Haircut — ask the stylist. Colouring — depends on hair length. Write to us and the admin will give an exact quote.", addr_t="Address", addr="Sample address: 10 Abay St. Open daily 10:00–20:00.",
   name_t="Name", name="What's your name?", phone_t="Phone", phone="{name}, please leave a phone number to confirm the booking.", time_t="Time", time="When would suit you? For example: tomorrow after 6 pm.",
   done_t="Done", done="Thank you, {name}! The admin will call {phone} to confirm the time: {time}."),
 "kk": dict(n="Қабылдауға жазылу", hi_t="Сәлемдесу", hi="Сәлеметсіз бе! Бұл «Жалбыз» студиясының боты. Қалай көмектесейік?", b_book="Жазылу", b_price="Бағалар", b_addr="Мекенжай және уақыт", b_back="Артқа", b_menu="Басына",
   price_t="Бағалар", price="Шаш қию — шебермен нақтылаңыз. Бояу — шаш ұзындығына байланысты. Жазыңыз, әкімші нақты айтады.", addr_t="Мекенжай", addr="Мекенжай мысалы: Абай к-сі, 10. Күн сайын 10:00–20:00.",
   name_t="Есім", name="Сізге қалай жүгінейік?", phone_t="Телефон", phone="{name}, жазылуды растау үшін телефон қалдырыңыз.", time_t="Уақыт", time="Қашан келу ыңғайлы? Мысалы: ертең 18:00-ден кейін.",
   done_t="Дайын", done="Рақмет, {name}! Әкімші {phone} нөміріне қоңырау шалып, уақытты растайды: {time}."),
}
TEMPLATES = {l: {"book": _book(TPL_TEXT[l])} for l in TPL_TEXT}

FAQ = {
 "ru": ("Вопросы о магазине", "Здравствуйте! Выберите вопрос:", [("Доставка", "Доставляем по городу за 1–2 дня, по стране — службой доставки. Стоимость считается при оформлении."), ("Оплата", "Принимаем оплату картой и переводом. Чек приходит на почту или в мессенджер."), ("Возврат", "Товар надлежащего качества можно вернуть в течение 14 дней, если сохранены вид и упаковка.")], "Назад", "Пример условий — замените на свои."),
 "en": ("Shop FAQ", "Hello! Pick a question:", [("Delivery", "City delivery takes 1–2 days, nationwide — by courier. The cost is shown at checkout."), ("Payment", "We accept cards and bank transfers. The receipt comes by email or messenger."), ("Returns", "Items in original condition and packaging can be returned within 14 days.")], "Back", "Sample terms — replace with your own."),
 "kk": ("Дүкен туралы сұрақтар", "Сәлеметсіз бе! Сұрақты таңдаңыз:", [("Жеткізу", "Қала бойынша 1–2 күнде, ел бойынша — курьерлік қызметпен жеткіземіз. Құны рәсімдеу кезінде есептеледі."), ("Төлем", "Карта мен аударым арқылы төлем қабылдаймыз. Чек поштаға не мессенджерге келеді."), ("Қайтару", "Сапалы тауарды сыртқы түрі мен қаптамасы сақталса, 14 күн ішінде қайтаруға болады.")], "Артқа", "Шарттар мысалы — өзіңіздікіне ауыстырыңыз."),
}
LEAD = {
 "ru": ("Сбор заявок", "Здравствуйте! Расскажите коротко о задаче — передадим специалисту.", "Опишите задачу одним сообщением.", "Спасибо! Как с вами связаться — телефон или Telegram?", "Заявка принята. Ответим на {contact} в рабочее время.", "Оставить заявку"),
 "en": ("Lead capture", "Hello! Tell us briefly about your task — we'll pass it to a specialist.", "Describe the task in one message.", "Thank you! How can we reach you — phone or Telegram?", "Request received. We'll reply to {contact} during business hours.", "Leave a request"),
 "kk": ("Өтінім жинау", "Сәлеметсіз бе! Міндетті қысқаша айтыңыз — маманға жеткіземіз.", "Міндетті бір хабармен сипаттаңыз.", "Рақмет! Сізбен қалай байланысамыз — телефон не Telegram?", "Өтінім қабылданды. Жұмыс уақытында {contact} арқылы жауап береміз.", "Өтінім қалдыру"),
}
for _l in TEMPLATES:
    n, hi, qs, back, note = FAQ[_l]
    st = {"hi": {"title": n, "text": hi + "\n\n" + note, "buttons": [{"label": q, "to": f"q{i}"} for i, (q, _) in enumerate(qs)]}}
    for i, (q, a) in enumerate(qs): st[f"q{i}"] = {"title": q, "text": a, "buttons": [{"label": back, "to": "hi"}]}
    TEMPLATES[_l]["faq"] = {"name": n, "start": "hi", "steps": st}
    n, hi, ask, contact, done, btn = LEAD[_l]
    TEMPLATES[_l]["lead"] = {"name": n, "start": "hi", "steps": {
        "hi": {"title": n, "text": hi, "buttons": [{"label": btn, "to": "task"}]},
        "task": {"title": btn, "text": ask, "buttons": [], "input": {"var": "task", "next": "contact"}},
        "contact": {"title": "contact", "text": contact, "buttons": [], "input": {"var": "contact", "next": "done"}},
        "done": {"title": "✓", "text": done, "buttons": [], "notify": True}}}
