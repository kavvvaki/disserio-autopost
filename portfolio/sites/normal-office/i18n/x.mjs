// Strings for the second wave of pages (test, labyrinth, archive, board) and the new home blocks.
const X = {
  en: {
    u: { y: 'y', d: 'd', years: '≈ {n} years' },
    nav: { test: 'Normality test', appeal: 'Appeals', archive: 'My archive', board: 'Queue board' },
    home: {
      terminal: 'Ticket terminal', terminalNote: 'Press the button. The terminal prints a ticket. Nothing else is promised.',
      caseK: 'Case of the day', caseV: 'Decision', caseMore: 'File your own',
      testT: 'Normality test', testL: 'Ten questions. One official verdict. A certificate for the fridge.', testGo: 'Take the test',
      mazeT: 'Appeals labyrinth', mazeL: 'Appeal any decision. Find the exit. There is one. Allegedly.', mazeGo: 'Enter the labyrinth',
      archT: 'Citizen archive', archL: 'Every decision, certificate and verdict you received, kept in this browser only.', archGo: 'Open my archive',
      boardT: 'Full-screen queue board', boardL: 'For waiting rooms, offices and people who miss the sound of "ding".', boardGo: 'Open the board',
      mine: 'On this device', mineFiled: 'Applications filed', mineDocs: 'Documents in archive', mineTicket: 'Your ticket', none: 'none yet',
    },
    complaint: { mine: 'You filed {n} complaints on this device. Each one went straight to the archive.', mine0: 'You have not complained yet. Suspicious.', ed: 'From the editorial archive', edNote: 'Written by the editors. Your complaints are not published anywhere.', items: ['The "take a number" machine gave me a number I already had.', 'Window 4 was closed for lunch, then for dinner.', 'The form asks for my previous form\'s number. I have never had a form.', 'The hold music has a plot twist at minute 40.', 'I was told to come back yesterday.'] },
    test: { title: 'Normality test — Normal Life Office', description: 'Ten questions about tabs, kettles and Mondays. Get an official (satirical) verdict on how normal you are, with a stamped certificate.', h1: 'Normality test', lead: 'Answer honestly. The office will not check, but it will judge.', q: 'Question {n} of {t}', res: 'Official verdict', score: 'Abnormality points: {n} of 30', save: 'Save to my archive', saved: 'Saved to your archive', again: 'Take it again', share: 'Share the verdict', cert: 'Certificate of normality' },
    maze: { title: 'Appeals labyrinth — Normal Life Office', description: 'Appeal a decision of the Normal Life Office: three windows, a door with no sign, a manager in a meeting. One exit exists.', h1: 'Appeals labyrinth', lead: 'Choose a window. Every choice is registered. Most of them lead back.', steps: 'Doors passed: {n}', loops: 'Times you came back to the start: {n}', restart: 'Start over', win: 'You found the exit. Saved to your archive.' },
    archive: { title: 'My archive — Normal Life Office', description: 'Your decisions, certificates and test verdicts from the Normal Life Office, stored only in your browser.', h1: 'Citizen archive', lead: 'Everything the office issued to you. Stored in this browser only: nothing is sent anywhere.', empty: 'The archive is empty. File an application and the office will have something to keep.', go: 'File an application', clear: 'Clear archive', cleared: 'Archive cleared', confirm: 'Clear the whole archive? This cannot be undone.', kinds: { decision: 'Decision', test: 'Test verdict', cert: 'Certificate', maze: 'Appeal' }, open: 'Open' },
    board: { title: 'Queue board — Normal Life Office', description: 'A full-screen queue board with the "ding" sound. Put it on a second screen and wait with style.', h1: 'Queue board', lead: 'Full screen, big numbers and an optional "ding". Works offline once opened.', now: 'Now serving', window: 'Window', called: 'Recently called', sound: 'Sound on', soundOff: 'Sound off', full: 'Full screen', exit: 'Exit full screen', ticker: ['Window 4 is closed for lunch until further lunch.', 'Please keep your ticket until the end of your life.', 'Citizens with ticket B are served after citizens with ticket A, and before nobody.', 'The water cooler works as decoration.', 'Today is a normal day. Probably.'] },
  },
  ru: {
    u: { y: 'г', d: 'д', years: '≈ {n} г.' },
    nav: { test: 'Тест на нормальность', appeal: 'Апелляции', archive: 'Мой архив', board: 'Табло очереди' },
    home: {
      terminal: 'Терминал выдачи талонов', terminalNote: 'Нажмите кнопку — терминал напечатает талон. Больше ничего не обещаем.',
      caseK: 'Дело дня', caseV: 'Решение', caseMore: 'Подать своё',
      testT: 'Тест на нормальность', testL: 'Десять вопросов, одно официальное заключение и справка на холодильник.', testGo: 'Пройти тест',
      mazeT: 'Лабиринт апелляций', mazeL: 'Обжалуйте любое решение и найдите выход. Он есть. Говорят.', mazeGo: 'Войти в лабиринт',
      archT: 'Архив гражданина', archL: 'Все решения, справки и грамоты, которые вам выдали. Хранятся только в этом браузере.', archGo: 'Открыть архив',
      boardT: 'Табло очереди на весь экран', boardL: 'Для приёмных, офисов и тех, кто скучает по звуку «дзынь».', boardGo: 'Открыть табло',
      mine: 'На этом устройстве', mineFiled: 'Подано заявлений', mineDocs: 'Документов в архиве', mineTicket: 'Ваш талон', none: 'пока нет',
    },
    complaint: { mine: 'Вы подали жалоб на этом устройстве: {n}. Все ушли прямиком в архив.', mine0: 'Вы ещё ни на что не жаловались. Подозрительно.', ed: 'Из редакционного архива', edNote: 'Эти жалобы написала редакция. Ваши жалобы нигде не публикуются.', items: ['Терминал выдал мне талон, который у меня уже был.', 'Окно № 4 закрылось на обед, а потом на ужин.', 'В бланке просят номер предыдущего бланка. У меня никогда не было бланка.', 'В музыке ожидания на 40-й минуте неожиданный поворот сюжета.', 'Мне сказали прийти вчера.'] },
    test: { title: 'Тест на нормальность — Бюро нормальной жизни', description: 'Десять вопросов про вкладки, чайники и понедельники. Получите официальное (сатирическое) заключение о вашей нормальности и справку с печатью.', h1: 'Тест на нормальность', lead: 'Отвечайте честно. Бюро не проверит, но осудит.', q: 'Вопрос {n} из {t}', res: 'Официальное заключение', score: 'Баллов ненормальности: {n} из 30', save: 'Сохранить в архив', saved: 'Сохранено в ваш архив', again: 'Пройти ещё раз', share: 'Поделиться заключением', cert: 'Справка о нормальности' },
    maze: { title: 'Лабиринт апелляций — Бюро нормальной жизни', description: 'Обжалуйте решение Бюро нормальной жизни: три окна, дверь без таблички, начальник на совещании. Выход один.', h1: 'Лабиринт апелляций', lead: 'Выберите окно. Каждый выбор регистрируется. Большинство ведут обратно.', steps: 'Пройдено дверей: {n}', loops: 'Возвращений в начало: {n}', restart: 'Начать заново', win: 'Вы нашли выход. Решение сохранено в архив.' },
    archive: { title: 'Мой архив — Бюро нормальной жизни', description: 'Ваши решения, грамоты и заключения теста Бюро нормальной жизни. Хранятся только в вашем браузере.', h1: 'Архив гражданина', lead: 'Всё, что бюро вам выдало. Хранится только в этом браузере, никуда не отправляется.', empty: 'Архив пуст. Подайте заявление, и бюро будет что хранить.', go: 'Подать заявление', clear: 'Очистить архив', cleared: 'Архив очищен', confirm: 'Очистить весь архив? Отменить будет нельзя.', kinds: { decision: 'Решение', test: 'Заключение теста', cert: 'Грамота', maze: 'Апелляция' }, open: 'Открыть' },
    board: { title: 'Табло очереди — Бюро нормальной жизни', description: 'Табло электронной очереди на весь экран со звуком «дзынь». Выведите на второй монитор и ждите со вкусом.', h1: 'Табло очереди', lead: 'Весь экран, крупные номера и «дзынь» по желанию. После открытия работает без интернета.', now: 'Сейчас обслуживается', window: 'Окно', called: 'Недавно вызваны', sound: 'Звук включён', soundOff: 'Звук выключен', full: 'На весь экран', exit: 'Выйти из полноэкранного режима', ticker: ['Окно № 4 закрыто на обед до следующего обеда.', 'Сохраняйте талон до конца жизни.', 'Граждане с талоном Б обслуживаются после граждан с талоном А и раньше никого.', 'Кулер работает как декорация.', 'Сегодня нормальный день. Наверное.'] },
  },
};
import W from './x2.mjs';
for (const k of Object.keys(W)) for (const [sub, v] of Object.entries(W[k])) X[k][sub] = X[k][sub] && typeof v === 'object' && !Array.isArray(v) ? { ...X[k][sub], ...v } : v;
export default X;
