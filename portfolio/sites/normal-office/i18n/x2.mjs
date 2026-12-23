// Strings for the third wave: application wizard (branching), queue stages, Global Normality Index and the
// public complaint book. Merged into i18n/x.mjs, so translations live under "x.*" keys in i18n/src/<loc>.json.
export default {
  en: {
    nav: { wizard: 'Application wizard', gni: 'Normality Index', book: 'Complaint book' },
    home: { wizT: 'Application wizard', wizL: 'Answer a few questions and the office writes your application for you. The questions depend on your answers.', wizGo: 'Start the wizard', gniT: 'Global Normality Index', gniL: 'How normal visitors are, from real test results and real filed forms.', gniGo: 'See the index', bookT: 'Public complaint book', bookL: 'Complaints from visitors, published after a person checks them.', bookGo: 'Read the book' },
    wiz: {
      title: 'Application wizard — Normal Life Office', description: 'Answer a few questions and get a ready application to the right department, then an official decision with a stamp. Each answer changes the next question.',
      h1: 'Application wizard', lead: 'The office asks, you answer, the office writes. Each answer decides the next question.', step: 'Step {n}',
      q1: 'Which department is it about?', q2: 'Which of these is closest to your case?', q3: 'Which of the required documents do you already have?', none: 'None of them',
      q4a: 'You have every document. How?', q4aOpts: ['I am just organised', 'I found them in a drawer', 'I made them myself'],
      q4b: 'How long have you been waiting?', q5: 'And your state of mind?', qName: 'Whose name goes on the application?', namePh: 'Your name', next: 'Continue',
      letter: 'Your application', to: 'To: {dept}', l1: 'I, {name}, respectfully request: {form}.', l2docs: 'Enclosed: {docs}.', l2none: 'I enclose nothing, because nobody told me what to enclose.', l3: 'I have been waiting: {since}.', l4: 'State of mind: {mood}.', l5: 'I await your decision with what is left of my patience.',
      submit: 'Submit this application', back: 'Back', restart: 'Start over',
    },
    stage: { label: 'Your ticket', s: ['Registered', 'Waiting', 'Called to the window', 'Document check', 'Handed to another department', 'Decision'], back: 'Sent back one stage' },
    gni: {
      title: 'Global Normality Index — Normal Life Office', description: 'How normal are visitors? Real, anonymous results of the normality test and the forms people file, for the last 30 days.',
      h1: 'Global Normality Index', lead: 'Real numbers from this site for the last 30 days: anonymous test results and filed forms. Nothing is invented.',
      tests: 'Tests taken', avg: 'Average abnormality score', filings: 'Forms filed', levels: 'Verdicts', depts: 'Departments in demand', top: 'Most filed forms',
      collecting: 'Still collecting data: {n} of 30 test results needed before the office shows averages.', note: 'Counted without names, cookies or IP addresses: only the verdict, the score and the form type. Updated every 5 minutes.', offline: 'The index could not load. Try again later.',
    },
    book: {
      title: 'Public complaint book — Normal Life Office', description: 'Complaints about the absurdities of everyday life, from visitors in every language. Each one is published only after a person checks it.',
      h1: 'Public complaint book', lead: 'Write about the absurdity of everyday life. A person reads each complaint before it appears here.',
      rules: 'No names of real people, addresses, phone numbers, links or insults. Complaints about the absurd only.', ph: 'For example: the form asks for a stamp that only that same form provides', dept: 'Department', deptAny: 'Any department', submit: 'Send for review', sent: 'Received. It will appear after a person checks it.',
      err: { short: 'Write a little more: at least 10 characters.', long: 'Too long: up to 280 characters.', link: 'Links, e-mail addresses and @names are not accepted.', number: 'Phone numbers are not accepted.', words: 'Please write without insults.', spam: 'That looks like spam.', limit: 'Three complaints a day per visitor. Come back tomorrow.', server: 'The book is closed for lunch. Try again later.' },
      report: 'Report', reported: 'Thank you, noted.', empty: 'No complaints published yet. Yours may be the first.', note: 'Published complaints are written by visitors. Three reports hide a complaint until it is checked again.', all: 'All languages', mine: 'This language',
    },
  },
  ru: {
    nav: { wizard: 'Мастер заявлений', gni: 'Индекс нормальности', book: 'Книга жалоб' },
    home: { wizT: 'Мастер заявлений', wizL: 'Ответьте на несколько вопросов, и бюро само напишет заявление. Вопросы зависят от ваших ответов.', wizGo: 'Открыть мастер', gniT: 'Глобальный индекс нормальности', gniL: 'Насколько нормальны посетители — по настоящим результатам теста и поданным бланкам.', gniGo: 'Смотреть индекс', bookT: 'Публичная книга жалоб', bookL: 'Жалобы посетителей, опубликованные после проверки человеком.', bookGo: 'Читать книгу' },
    wiz: {
      title: 'Мастер заявлений — Бюро нормальной жизни', description: 'Ответьте на несколько вопросов и получите готовое заявление в нужный департамент, а затем официальное решение со штампом. Каждый ответ меняет следующий вопрос.',
      h1: 'Мастер заявлений', lead: 'Бюро спрашивает, вы отвечаете, бюро пишет. Каждый ответ определяет следующий вопрос.', step: 'Шаг {n}',
      q1: 'Какой департамент вам нужен?', q2: 'Что ближе всего к вашему случаю?', q3: 'Какие из нужных документов у вас уже есть?', none: 'Никаких',
      q4a: 'У вас есть все документы. Как?', q4aOpts: ['Я просто организованный человек', 'Нашёл в ящике стола', 'Сделал сам'],
      q4b: 'Сколько вы уже ждёте?', q5: 'А как настроение?', qName: 'На чьё имя подаём заявление?', namePh: 'Ваше имя', next: 'Дальше',
      letter: 'Ваше заявление', to: 'В {dept}', l1: 'Я, {name}, прошу: {form}.', l2docs: 'Прилагаю: {docs}.', l2none: 'Ничего не прилагаю, потому что никто не сказал, что прилагать.', l3: 'Жду уже: {since}.', l4: 'Состояние: {mood}.', l5: 'Ожидаю решения с остатками терпения.',
      submit: 'Подать заявление', back: 'Назад', restart: 'Сначала',
    },
    stage: { label: 'Ваш талон', s: ['Зарегистрирован', 'Ожидание', 'Вызван к окну', 'Проверка документов', 'Передан в другой департамент', 'Решение'], back: 'Возвращён на этап назад' },
    gni: {
      title: 'Глобальный индекс нормальности — Бюро нормальной жизни', description: 'Насколько нормальны посетители? Настоящие анонимные результаты теста на нормальность и поданные бланки за последние 30 дней.',
      h1: 'Глобальный индекс нормальности', lead: 'Настоящие цифры этого сайта за последние 30 дней: анонимные результаты теста и поданные бланки. Ничего не выдумано.',
      tests: 'Пройдено тестов', avg: 'Средний балл ненормальности', filings: 'Подано бланков', levels: 'Вердикты', depts: 'Востребованные департаменты', top: 'Самые частые бланки',
      collecting: 'Данные ещё собираются: нужно 30 результатов теста, сейчас {n}. До этого бюро не показывает средние.', note: 'Считается без имён, cookie и IP-адресов: только вердикт, балл и тип бланка. Обновляется раз в 5 минут.', offline: 'Индекс не загрузился. Попробуйте позже.',
    },
    book: {
      title: 'Публичная книга жалоб — Бюро нормальной жизни', description: 'Жалобы на абсурд повседневной жизни от посетителей на всех языках. Каждая публикуется только после проверки человеком.',
      h1: 'Публичная книга жалоб', lead: 'Напишите об абсурде повседневной жизни. Каждую жалобу читает человек, прежде чем она появится здесь.',
      rules: 'Без имён реальных людей, адресов, телефонов, ссылок и оскорблений. Только жалобы на абсурд.', ph: 'Например: бланк требует печать, которую ставят только на этот же бланк', dept: 'Департамент', deptAny: 'Любой департамент', submit: 'Отправить на проверку', sent: 'Принято. Появится после проверки человеком.',
      err: { short: 'Напишите чуть подробнее: не меньше 10 символов.', long: 'Слишком длинно: до 280 символов.', link: 'Ссылки, почта и @имена не принимаются.', number: 'Номера телефонов не принимаются.', words: 'Пожалуйста, без оскорблений.', spam: 'Похоже на спам.', limit: 'Не больше трёх жалоб в день. Приходите завтра.', server: 'Книга закрыта на обед. Попробуйте позже.' },
      report: 'Пожаловаться', reported: 'Спасибо, учтено.', empty: 'Пока ни одной опубликованной жалобы. Ваша может стать первой.', note: 'Опубликованные жалобы написаны посетителями. Три жалобы на запись скрывают её до повторной проверки.', all: 'Все языки', mine: 'Этот язык',
    },
  },
};
