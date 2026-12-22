// Material for the generators. Each list has an English and a Russian version written for that office culture.

// Buzzwords the translator and the job-ad decoder look for: [pattern, weight 1-10, plain meaning].
export const BUZZ = {
  en: [
    ['synerg', 8, 'merging (someone will lose their job)'], ['leverage', 5, 'use'], ['circle back', 6, 'never return to'], ['bandwidth', 6, 'time you do not have'], ['align', 5, 'agree with the boss'],
    ['move the needle', 7, 'change a number nobody watches'], ['low-hanging', 5, 'easy'], ['deep dive', 6, 'long meeting'], ['paradigm', 8, 'new name for the old thing'], ['disrupt', 7, 'copy, with an app'],
    ['actionable', 6, 'something for a slide'], ['stakeholder', 4, 'person who can say no'], ['ecosystem', 6, 'several products nobody connected'], ['holistic', 6, 'vague'], ['robust', 4, 'it has not crashed yet'],
    ['scalable', 4, 'we hope'], ['empower', 6, 'more responsibility, same authority'], ['ownership', 6, 'blame'], ['visibility', 5, 'meetings'], ['impactful', 5, 'expensive'],
    ['best practice', 5, 'what someone did once'], ['going forward', 4, 'you did it wrong'], ['touch base', 4, 'talk, eventually'], ['offline', 4, 'privately, to avoid embarrassment'], ['quick', 3, 'long'],
    ['asap', 6, 'yesterday'], ['urgent', 5, 'not planned'], ['rockstar', 9, 'one person for three jobs'], ['ninja', 9, 'one person for three jobs, silently'], ['guru', 8, 'expensive expert they will not hire'],
    ['family', 9, 'no boundaries'], ['fast-paced', 8, 'chaotic'], ['many hats', 8, 'every job nobody wants'], ['self-starter', 6, 'no onboarding'], ['pressure', 8, 'permanent stress'],
    ['passion', 7, 'unpaid overtime'], ['competitive salary', 7, 'low salary'], ['unlimited', 6, 'zero in practice'], ['dynamic', 6, 'unstable'], ['hustle', 9, 'overwork'],
    ['grind', 9, 'overwork, proudly'], ['agile', 5, 'no plan'], ['mvp', 4, 'half-finished'], ['pivot', 6, 'the plan failed'], ['restructur', 9, 'layoffs'],
    ['right-siz', 9, 'layoffs'], ['optimi', 5, 'cut'], ['north star', 5, 'metric we will forget'], ['game changer', 6, 'minor update'], ['value add', 5, 'why are you here'],
    ['win-win', 6, 'I win'], ['mission-critical', 5, 'everything'], ['exposure', 9, 'no pay'], ['opportunity', 4, 'extra work'], ['culture', 5, 'unwritten rules'],
    ['hit the ground running', 7, 'no training'], ['work hard, play hard', 9, 'work hard'], ['thrive', 6, 'survive'], ['learnings', 5, 'mistakes'], ['journey', 5, 'long process'],
  ],
  ru: [
    ['синерг', 8, 'слияние (кого-то сократят)'], ['синхрониз', 6, 'созвон на час'], ['ресурс', 6, 'время, которого у вас нет'], ['вернёмся', 6, 'никогда не вернёмся'], ['вернемся', 6, 'никогда не вернёмся'],
    ['в моменте', 5, 'сейчас, но красиво'], ['зона роста', 6, 'плохо'], ['зоны роста', 6, 'плохо'], ['фидбек', 5, 'критика'], ['обратная связь', 4, 'критика'], ['пингани', 4, 'напиши, отвечу потом'],
    ['апдейт', 3, 'отчёт'], ['дедлайн', 5, 'вчера'], ['срочно', 6, 'не спланировано'], ['асап', 6, 'вчера'], ['ценност', 5, 'неписаные правила'], ['драйв', 7, 'переработки'],
    ['семья', 9, 'никаких границ'], ['динамичн', 8, 'хаос'], ['стрессоустойчив', 9, 'стресс постоянно'], ['многозадачн', 8, 'работа за троих'], ['совмещ', 7, 'работа за троих'],
    ['конкурентн', 7, 'низкая зарплата'], ['белая зарплата', 3, 'зарплата, как и положено по закону'], ['печеньки', 7, 'вместо премии'], ['дружный коллектив', 7, 'корпоративы обязательны'], ['гибкий график', 6, 'работаешь всегда'],
    ['горящ', 8, 'выгорающий'], ['гореть', 8, 'бесплатные переработки'], ['амбициозн', 6, 'нереально'], ['оптимизац', 8, 'сокращения'], ['реструктуриз', 9, 'сокращения'], ['эффективност', 4, 'меньше людей'],
    ['инициатив', 5, 'делай сам, никто не поможет'], ['самостоятельн', 6, 'без адаптации'], ['проактивн', 6, 'угадывай, чего от тебя хотят'], ['вовлечённ', 6, 'отвечай вечером'], ['вовлеченн', 6, 'отвечай вечером'],
    ['кейс', 3, 'случай'], ['экосистем', 6, 'продукты, которые никто не связал'], ['стратегическ', 5, 'туманно'], ['трансформац', 7, 'переименовали отдел'], ['гибко', 5, 'плана нет'], ['agile', 5, 'плана нет'], ['эджайл', 5, 'плана нет'],
    ['звезд', 9, 'один за троих'], ['ниндзя', 9, 'один за троих, молча'], ['возможност', 4, 'дополнительная работа'], ['портфолио', 9, 'бесплатно'], ['опыт', 4, 'много работы, мало денег'],
    ['коллеги, добрый день', 3, 'сейчас попросят что-то сделать'], ['как я уже писал', 7, 'вы читать умеете?'], ['напоминаю', 5, 'почему не ответили?'], ['в копии', 6, 'у вас проблемы'], ['на связи', 5, 'всегда на связи'],
  ],
};

// Situations for the reply generator: a request from above, and three ways to answer it.
export const REPLIES = {
  en: [
    { k: 'weekend', t: 'Asked to work the weekend', a: ['Thanks for thinking of me. I have commitments this weekend, but I can prioritise this first thing Monday — would 11:00 work for the update?', 'Of course! Just to confirm: is this the same weekend I’m compensated for, or a different kind of weekend?', 'No. It’s Saturday. I am a person on Saturdays.'] },
    { k: 'deadline', t: 'Impossible deadline', a: ['Happy to help. To hit Friday, we’d need to drop X or add a person. Which do you prefer?', 'Absolutely, Friday is very achievable if Friday is next month.', 'This takes two weeks. Friday is a wish, not a plan.'] },
    { k: 'late-meeting', t: 'Meeting invite at 18:30', a: ['I’m offline after 18:00. Could we move it to tomorrow at 10:00? I’ll send notes ahead.', 'Accepted! I’ll be joining from my dinner, so please excuse the sound of my family forgetting what I look like.', 'Declined. My working day has a last page.'] },
    { k: 'raise', t: 'Asking for a raise', a: ['I’d like to discuss my compensation. Over the last year I delivered A, B and C. Could we meet this month?', 'I’ve noticed my rent got promoted, my groceries got a raise, and I stayed in the same role. Could we fix the imbalance?', 'Pay me more or I’ll start applying the same energy you apply to my salary.'] },
    { k: 'extra-task', t: '“Can you also take this?”', a: ['I can, but it means pausing Y until next week. Is that the right trade-off?', 'Sure! I’ll add it to my list, right after the other twelve things that were also “just one more”.', 'My plate is full. This would be a second plate. I have one pair of hands.'] },
    { k: 'reply-all', t: 'Endless reply-all thread', a: ['Moving this to a short call with the three people who need to decide. Summary to follow.', 'Thank you all for this enriching thread. I’ve learned so much about each of you.', 'Please remove me. I am begging, professionally.'] },
    { k: 'camera-on', t: '“Cameras on, please”', a: ['I’ll join with audio today due to my connection, and I’m fully available in the chat.', 'Camera’s on! The thing you see is my face after the fifth call today.', 'My camera is on vacation. Unlike me.'] },
    { k: 'unpaid-trial', t: 'Unpaid test assignment of 3 days', a: ['Thanks! I’m happy to do a paid trial or a 1–2 hour task. Which would work for you?', 'I’d love to! Could you also send the invoice template, so I can bill the three days?', 'Three days of free work is called an internship, and it needs a contract.'] },
  ],
  ru: [
    { k: 'weekend', t: 'Просят выйти в выходные', a: ['Спасибо, что подумали обо мне. На выходных у меня планы, но в понедельник утром займусь этим первым делом. Апдейт в 11:00 подойдёт?', 'Конечно! Уточню только: это те выходные, которые оплачиваются, или какие-то другие выходные?', 'Нет. Суббота. По субботам я человек.'] },
    { k: 'deadline', t: 'Нереальный дедлайн', a: ['Помогу. Чтобы успеть к пятнице, надо убрать X или добавить человека. Что выбираем?', 'Конечно, пятница вполне реальна, если это пятница следующего месяца.', 'Это две недели работы. Пятница — это мечта, а не план.'] },
    { k: 'late-meeting', t: 'Встреча в 18:30', a: ['После 18:00 я не на связи. Давайте перенесём на завтра, 10:00? Тезисы пришлю заранее.', 'Принято! Подключусь с ужина — простите за звук того, как семья забывает, как я выгляжу.', 'Отклонено. У моего рабочего дня есть последняя страница.'] },
    { k: 'raise', t: 'Просите повышение', a: ['Хочу обсудить мою зарплату. За год я сделал(а) А, Б и В. Можно встретиться в этом месяце?', 'Заметил(а), что моя аренда получила повышение, продукты — прибавку, а я остался(ась) на той же позиции. Давайте исправим перекос?', 'Платите больше, или я начну относиться к работе так же, как вы к моей зарплате.'] },
    { k: 'extra-task', t: '«Можешь ещё и это взять?»', a: ['Могу, но тогда Y сдвинется на следующую неделю. Это правильный размен?', 'Конечно! Добавлю в список сразу после двенадцати других «ещё одной маленькой задачи».', 'Моя тарелка полная. Это была бы вторая тарелка. А руки у меня две.'] },
    { k: 'reply-all', t: 'Бесконечная переписка «ответить всем»', a: ['Предлагаю короткий созвон втроём с теми, кто принимает решение. Итоги пришлю.', 'Спасибо всем за эту насыщенную переписку. Я так много узнал(а) о каждом из вас.', 'Уберите меня из копии. Умоляю, по-деловому.'] },
    { k: 'camera-on', t: '«Включите камеры»', a: ['Сегодня подключусь со звуком из-за связи, в чате я на месте.', 'Камера включена! То, что вы видите, — моё лицо после пятого созвона за день.', 'Моя камера в отпуске. В отличие от меня.'] },
    { k: 'unpaid-trial', t: 'Бесплатное тестовое на 3 дня', a: ['Спасибо! Готов(а) сделать оплачиваемое тестовое или задачу на 1–2 часа. Что вам удобнее?', 'С удовольствием! Пришлите заодно шаблон счёта, чтобы я выставил(а) три дня.', 'Три дня бесплатной работы называются стажировкой, и для неё нужен договор.'] },
  ],
};
export const TONES = { en: ['Diplomatic', 'Passive-aggressive', 'Brutally honest'], ru: ['Дипломатично', 'Пассивно-агрессивно', 'Честно до боли'] };

export const BINGO = {
  en: ['Synergy', 'Circle back', 'Bandwidth', 'Low-hanging fruit', 'Deep dive', 'Can you see my screen?', 'You’re on mute', 'Let’s take it offline', 'Quick sync', 'Moving forward', 'Alignment', 'Touch base', 'Per my last email', 'North star', 'Hard stop', 'Ping me', 'Action items', 'Game changer', 'Leverage', 'At the end of the day', 'Win-win', 'Stakeholders', 'Pivot', 'Sorry, I was late from another call', 'Let’s not boil the ocean', 'Parking lot', 'KPI', 'Ownership', 'Paradigm', 'Holistic', 'Value add', 'Who just joined?', 'Can everyone hear me?', 'Ecosystem', 'Q4', 'Scalable'],
  ru: ['Синергия', 'Вернёмся к этому', 'Есть ресурс?', 'Низко висящие фрукты', 'Глубоко погрузимся', 'Видно мой экран?', 'Вы на беззвучном', 'Обсудим отдельно', 'Быстро синхронизируемся', 'В моменте', 'Выровняемся', 'Сверимся', 'Как я уже писал(а)', 'Путеводная звезда', 'Жёсткий стоп', 'Пингани', 'Экшн-айтемы', 'Меняет правила игры', 'Зоны роста', 'В конечном счёте', 'Вин-вин', 'Стейкхолдеры', 'Пивот', 'Извините, с другого созвона', 'Не будем объять необъятное', 'Запаркуем', 'KPI', 'Возьми ответственность', 'Парадигма', 'Комплексно', 'Добавленная ценность', 'Кто подключился?', 'Меня слышно?', 'Экосистема', 'Квартальный план', 'Масштабируемо'],
};

// KPI generator: [verb, object, unit] combined with an always-upward number.
export const KPI = {
  en: { verbs: ['Increase', 'Maximise', 'Optimise', 'Accelerate', 'Synergise', 'Gamify', 'Operationalise', 'Re-imagine'], objs: ['meeting-to-decision ratio', 'slide density per stakeholder', 'emoji response latency', 'proactive “just checking in” emails', 'calendar fragmentation index', 'alignment throughput', 'innovation per square metre', 'coffee-to-output conversion', 'number of tabs open during calls', 'strategic nodding frequency'], units: ['%', 'x', 'pts', 'per sprint', 'YoY', 'per FTE'] },
  ru: { verbs: ['Увеличить', 'Максимизировать', 'Оптимизировать', 'Ускорить', 'Синергизировать', 'Геймифицировать', 'Операционализировать', 'Переосмыслить'], objs: ['коэффициент «совещание → решение»', 'плотность слайдов на стейкхолдера', 'скорость ответа эмодзи', 'количество писем «просто уточняю»', 'индекс раздробленности календаря', 'пропускную способность выравнивания', 'инновации на квадратный метр', 'конверсию кофе в результат', 'число вкладок во время созвона', 'частоту стратегических кивков'], units: ['%', 'x', 'пп', 'за спринт', 'г/г', 'на сотрудника'] },
};

// Performance review: three sentences assembled from these parts.
export const REVIEW = {
  en: { open: ['Over the review period, {n} consistently', 'This year {n} has', 'In Q1–Q4, {n} demonstrably'], mid: ['attended meetings with a visible camera', 'replied to emails within the legally required time', 'used the word “synergy” in context', 'survived three reorganisations and one rebrand', 'aligned with stakeholders who never aligned back', 'kept a plant alive at the desk', 'turned meetings into emails twice'], close: ['We see great potential for growth (without a raise).', 'Rating: Meets Expectations, which we did not share in advance.', 'Next year, we expect the same results with fewer resources.', 'Overall: a solid team player in a team of one.'] },
  ru: { open: ['За отчётный период {n} стабильно', 'В этом году {n}', 'В течение года {n} заметно'], mid: ['посещал(а) совещания с включённой камерой', 'отвечал(а) на письма в установленный законом срок', 'употреблял(а) слово «синергия» к месту', 'пережил(а) три реорганизации и один ребрендинг', 'выравнивался(ась) со стейкхолдерами, которые так и не выровнялись в ответ', 'сохранил(а) живым растение на рабочем месте', 'дважды превратил(а) совещание в письмо'], close: ['Видим большой потенциал роста (без повышения).', 'Оценка: «соответствует ожиданиям», которые мы заранее не озвучили.', 'В следующем году ждём тех же результатов меньшими ресурсами.', 'Итог: надёжный командный игрок в команде из одного человека.'] },
};

// The daily crisis: the same for everyone on a given day.
export const CRISES = {
  en: ['The coffee machine has been moved to a different floor “to encourage movement”.', 'All meetings are now stand-ups. Chairs have been removed.', 'The new CRM requires 11 fields to log a phone call.', 'A consultant recommends merging Sales and Legal. Nobody knows why.', 'The office plant was promoted to Head of Wellbeing.', 'IT forces a password change. The new password must not contain letters.', 'Leadership announces “a year of focus” with 27 priorities.', 'The all-hands is moved to 8 a.m. to show it is important.', 'Desk booking system: 40 desks, 140 employees, first come first served.', 'Your team has been renamed. Again. Your email address changes on Monday.', 'The VPN works only while you hold your breath.', 'A survey about survey fatigue is due Friday.'],
  ru: ['Кофемашину перенесли на другой этаж — «чтобы больше двигаться».', 'Все совещания теперь стоя. Стулья убрали.', 'В новой CRM для записи звонка нужно заполнить 11 полей.', 'Консультант советует объединить продажи и юристов. Зачем — никто не знает.', 'Фикус в офисе назначили директором по благополучию.', 'ИТ требует сменить пароль. В новом пароле не должно быть букв.', 'Руководство объявило «год фокуса» с 27 приоритетами.', 'Общее собрание перенесли на 8 утра, чтобы показать его важность.', 'Бронирование столов: 40 мест, 140 сотрудников, кто первый встал.', 'Вашу команду снова переименовали. В понедельник у вас новая почта.', 'VPN работает, только пока вы не дышите.', 'До пятницы нужно пройти опрос об усталости от опросов.'],
};

// Interview simulator: question, four answers, points for "culture fit" (higher = more corporate).
export const INTERVIEW = {
  en: [
    ['Where do you see yourself in five years?', [['In your chair, respectfully.', 2], ['Here, but with a slightly better title.', 3], ['Somewhere with fewer meetings.', 0], ['I align my five-year plan with the company’s north star.', 5]]],
    ['What is your greatest weakness?', [['I work too hard (I do not).', 4], ['Answering this question honestly.', 1], ['Free pizza.', 2], ['I care too much about stakeholder alignment.', 5]]],
    ['How do you handle pressure?', [['I thrive on it, like a diamond.', 5], ['Tea and quiet crying.', 1], ['I set priorities and ask what can wait.', 0], ['I schedule a sync about it.', 4]]],
    ['Why do you want to work here?', [['The mission speaks to me.', 5], ['The salary speaks to me. Quietly.', 1], ['Your office has a good coffee machine.', 2], ['I read your values page twice.', 4]]],
    ['Describe yourself in three words.', [['Passionate, proactive, synergistic.', 5], ['Tired but punctual.', 1], ['Here for money.', 0], ['Team player (that is two words, sorry).', 3]]],
    ['Are you comfortable with a fast-paced environment?', [['I only exist at fast pace.', 5], ['How fast is the pace, in hours?', 0], ['As long as the pace includes lunch.', 1], ['Yes, I have two phones.', 4]]],
    ['What salary do you expect?', [['Whatever is competitive.', 4], ['The number in the job ad. There was no number.', 1], ['Enough to afford the office location.', 2], ['Exposure is fine.', 5]]],
    ['Do you have any questions for us?', [['What does success look like in 90 days?', 1], ['When is the next team-building?', 4], ['Is the ping-pong table load-bearing?', 2], ['How can I give 110%?', 5]]],
  ],
  ru: [
    ['Где вы видите себя через пять лет?', [['На вашем месте, при всём уважении.', 2], ['Здесь же, но с должностью чуть красивее.', 3], ['Там, где меньше совещаний.', 0], ['Мой пятилетний план выровнен с путеводной звездой компании.', 5]]],
    ['Ваша главная слабость?', [['Слишком много работаю (нет).', 4], ['Честно отвечать на этот вопрос.', 1], ['Бесплатная пицца.', 2], ['Слишком переживаю за выравнивание со стейкхолдерами.', 5]]],
    ['Как вы справляетесь со стрессом?', [['Расцветаю под давлением, как алмаз.', 5], ['Чай и тихие слёзы.', 1], ['Расставляю приоритеты и спрашиваю, что может подождать.', 0], ['Назначаю по этому поводу синк.', 4]]],
    ['Почему вы хотите работать у нас?', [['Ваша миссия мне откликается.', 5], ['Ваша зарплата мне откликается. Тихо.', 1], ['У вас в офисе хорошая кофемашина.', 2], ['Я дважды прочитал(а) страницу о ценностях.', 4]]],
    ['Опишите себя тремя словами.', [['Драйв, проактивность, синергия.', 5], ['Устал(а), но пунктуален(льна).', 1], ['Пришёл(ла) за деньгами.', 0], ['Командный игрок (это два слова, простите).', 3]]],
    ['Вам комфортно в динамичной среде?', [['Я существую только в динамике.', 5], ['А насколько динамичной — в часах?', 0], ['Если в динамике предусмотрен обед.', 1], ['Да, у меня два телефона.', 4]]],
    ['Какую зарплату вы ожидаете?', [['Конкурентную.', 4], ['Ту, что в вакансии. Там не было цифры.', 1], ['Чтобы хватало на дорогу до вашего офиса.', 2], ['Готов(а) за опыт.', 5]]],
    ['У вас есть вопросы к нам?', [['Как выглядит успех через 90 дней?', 1], ['Когда следующий тимбилдинг?', 4], ['Теннисный стол — это несущая конструкция?', 2], ['Как мне выкладываться на 110%?', 5]]],
  ],
};
