// How each tool works and answers to common questions, under the tool. Checked against app/app.js by tests/gamenexus-deep.test.mjs.
// A language without a block keeps its page as it was.
export const DEEP = {
  en: {
    howH: 'How it works', faqH: 'Questions',
    play: { how: ['Pick a game: one screenshot, a duel of two games, or a release year.', 'Answer. Every game tells you at once whether you were right.', 'Come back tomorrow for the new daily puzzle, or play without a limit in the other games.'], faq: [
      ['Do I need an account?', 'No. The mini-games open and work at once. Your best results and the daily streak are kept in this browser.'],
      ['Which game should I start with?', 'If you remember how games look, take “Guess the game”. If you follow what people play, take “Higher or lower”. “Guess the year” suits those who have played for a long time.'],
      ['Where do the pictures and numbers come from?', 'From the Steam pages of the games. The numbers are refreshed about once a day.']] },
    guess: { how: ['You see one blurred screenshot. Type a name and choose the game from the list.', 'After every miss the next screenshot opens, and it is sharper than the one before.', 'After the third miss you see the genre, after the fourth the year of release.', 'Six tries in all. A skip counts as a try.'], faq: [
      ['Is the daily puzzle the same for everyone?', 'Yes. The game of the day depends only on the date and changes at midnight UTC, so you can compare results with friends.'],
      ['How do I share the result without a spoiler?', 'Press the share button at the end. It shares coloured squares for your tries and a link, without the name of the game.'],
      ['How is the streak counted?', 'Each day you solve the daily puzzle adds one. A missed day or six wrong tries start it again. Endless mode does not change the streak.'],
      ['Can I look at earlier screenshots?', 'Yes, press their numbers under the picture.']] },
    hl: { how: ['Two games stand side by side. Tap the one with the bigger number.', 'The numbers open. If you were right, your game stays and meets a new rival.', 'One mistake ends the run. Your best run is kept for each mode.'], faq: [
      ['What is the difference between the two modes?', 'In “Players” you compare how many people were in the game on Steam. In “Metacritic” you compare the review score.'],
      ['Are the player numbers live?', 'They are refreshed about once a day, so they can differ a little from what Steam shows this minute.'],
      ['Any advice?', 'Free online games usually have more players than famous story games, even very good ones. A high score from critics says little about how many people play today.']] },
    year: { how: ['You see a screenshot and the name of the game.', 'Move the slider to the year when you think it came out, and lock it in.', 'An exact year gives 100 points. Every year of error takes away 15.', 'Five rounds, 500 points at most.'], faq: [
      ['How far off can I be and still score?', 'Up to six years. A miss of seven years or more gives nothing.'],
      ['Which date counts for a remaster or a port?', 'The date in our catalogue for that version. A new edition of an old game can be much younger than the original.'],
      ['How do I guess better?', 'Look at the menus, the light and the faces rather than the style. Pixel art is used in new games too, so it often misleads.']] },
    swipe: { how: ['Fifteen covers appear one after another.', 'Right means you want it, left means it is not for you, up means you have already played it. Arrow keys work too.', 'At the end you get twelve games picked by the genres you chose.'], faq: [
      ['How are the picks made?', 'We count the genres of the games you wanted or have played and look for others that share them. Among equals, those with better reviews and more of them come first.'],
      ['Does “not for me” lower a genre?', 'No. That game is only left out of the picks. One bad example says little about a whole genre.'],
      ['Where do the games I liked go?', 'To your library in this browser: the ones you want and the ones you finished, each with its own mark.'],
      ['The picks are not right. What now?', 'Go through the deck again. The covers are drawn anew each time, so the second set is different.']] },
    roulette: { how: ['Choose a genre, a platform and how much time you have. Any filter can stay empty.', 'Up to ten games that fit are put on the wheel.', 'Spin. You see the game, its genre, about how long one session takes, and a link to its page.'], faq: [
      ['Is the wheel fair?', 'Yes. Every game on the wheel has the same chance. Which games get on the wheel is also partly chance: they are drawn from the most played ones that fit your filters.'],
      ['How is the time worked out?', 'It is our estimate of one session for the genre, not the length of the whole game. A long role-playing game can still suit an evening.'],
      ['I do not like the result. Can I spin again?', 'Yes. The second spin puts a new set of games on the wheel.'],
      ['Can I spin for a group?', 'Choose the genre “Party and music” or another one you all like. To choose from games you all want, create a Table.']] },
    tier: { how: ['Find games by name and add them. They appear in the lower row.', 'Drag each one to S, A, B, C or D. On a phone tap the game, then the row.', 'Save the list as a picture or copy a link to it.'], faq: [
      ['What do S, A, B, C and D mean?', 'S is the best of all, D is the weakest. The letters came from game rankings, and everyone fills them in their own way.'],
      ['Is my list saved?', 'Yes, in this browser. For another device, copy the link: the whole list is inside it.'],
      ['What happens when I open a friend’s link?', 'Their list replaces the one saved in your browser. If you need your own, copy its link first.'],
      ['Can I add a game that is not in the search?', 'No, only games from our catalogue: there are more than two thousand of them.']] },
    compare: { how: ['Add two or three games by name.', 'The table shows the Metacritic score, players on Steam, number of reviews, release date, length of a session, modes, platforms and developer.', 'The better number in a row is marked.'], faq: [
      ['Can I send the comparison to someone?', 'Yes. Copy the address of the page: the games are written in it.'],
      ['Why is there a dash in a cell?', 'We have no such number. This happens with games that are not on Steam and with games Metacritic did not score.'],
      ['Which number matters most?', 'It depends on what you want. For playing online look at the number of players. For a story, look at the score and the length of a session.'],
      ['How do I replace a game?', 'Remove it with the cross, or just add another: when there are three, the first one makes room.']] },
    tables: { how: [], faq: [
      ['What do I need to start?', 'Sign in and create a Table. Friends join by the invite link, and each of them signs in too.'],
      ['How does the site find a game for everyone?', 'It compares the libraries of the members and shows games that all of them want or play. If there are none yet, look at the games wanted by the most people.'],
      ['How do we agree on a day?', 'Create a poll with several times. Everyone votes, and the result is visible to the whole group. The same works for choosing the game.'],
      ['Who can see our Table?', 'Its members. If the invite link has gone too far, make a new one, and the old one stops working.']] },
  },
  ru: {
    howH: 'Как это работает', faqH: 'Вопросы',
    play: { how: ['Выберите игру: один кадр, спор двух игр или год выхода.', 'Ответьте. Правильно или нет, видно сразу.', 'Завтра будет новая загадка дня, а в остальные игры можно играть без ограничений.'], faq: [
      ['Нужна ли регистрация?', 'Нет. Мини-игры открываются и работают сразу. Лучшие результаты и серия дней хранятся в этом браузере.'],
      ['С какой игры начать?', 'Если помните, как выглядят игры, берите «Угадай игру». Если следите за тем, во что играют люди, попробуйте «Больше или меньше». «Угадай год» подойдёт тем, кто играет давно.'],
      ['Откуда кадры и числа?', 'Со страниц игр в Steam. Числа обновляются примерно раз в день.']] },
    guess: { how: ['Вы видите один размытый кадр. Начните вводить название и выберите игру из списка.', 'После каждой ошибки открывается следующий кадр, и он чётче прежнего.', 'После третьей ошибки появится жанр, после четвёртой год выхода.', 'Всего шесть попыток. Пропуск тоже считается попыткой.'], faq: [
      ['Загадка дня у всех одинаковая?', 'Да. Игра дня зависит только от даты и меняется в полночь по Гринвичу, поэтому можно сравнить результат с друзьями.'],
      ['Как поделиться результатом и не раскрыть ответ?', 'Нажмите кнопку «Поделиться» в конце. В сообщении будут цветные квадраты ваших попыток и ссылка, без названия игры.'],
      ['Как считается серия?', 'Каждый день с угаданной загадкой добавляет единицу. Пропущенный день или шесть ошибок начинают счёт заново. Бесконечный режим на серию не влияет.'],
      ['Можно ли вернуться к прошлым кадрам?', 'Да, нажмите их номера под картинкой.']] },
    hl: { how: ['Рядом стоят две игры. Нажмите ту, у которой число больше.', 'Числа откроются. Если вы правы, ваша игра остаётся и встречает нового соперника.', 'Одна ошибка заканчивает серию. Лучшая серия хранится для каждого режима отдельно.'], faq: [
      ['Чем отличаются два режима?', 'В режиме «Игроки» вы сравниваете, сколько людей было в игре в Steam. В режиме Metacritic сравниваются оценки критиков.'],
      ['Число игроков показано на эту минуту?', 'Оно обновляется примерно раз в день, поэтому может немного отличаться от того, что Steam показывает сейчас.'],
      ['Что поможет угадывать?', 'У бесплатных сетевых игр обычно больше игроков, чем у знаменитых сюжетных, даже очень хороших. Высокая оценка критиков мало говорит о том, сколько людей играет сегодня.']] },
    year: { how: ['Вы видите кадр и название игры.', 'Передвиньте ползунок на год, когда она, по-вашему, вышла, и подтвердите.', 'Точный год даёт 100 очков. Каждый год ошибки отнимает 15.', 'Пять раундов, самое большее 500 очков.'], faq: [
      ['Насколько можно ошибиться и всё же получить очки?', 'До шести лет. Ошибка на семь лет и больше очков не даёт.'],
      ['Какая дата считается у переиздания?', 'Та, что указана в нашем каталоге для этой версии. Новое издание старой игры бывает намного моложе оригинала.'],
      ['Как угадывать точнее?', 'Смотрите на меню, свет и лица, а не на стиль. Пиксельную графику делают и в новых играх, поэтому она часто сбивает.']] },
    swipe: { how: ['Одна за другой появляются пятнадцать обложек.', 'Вправо: хочу. Влево: не моё. Вверх: уже играл. Работают и стрелки на клавиатуре.', 'В конце вы получите двенадцать игр по выбранным жанрам.'], faq: [
      ['Как составляется подборка?', 'Мы считаем жанры игр, которые вы захотели или уже прошли, и ищем другие с такими же. При равенстве выше стоят игры, у которых оценки лучше, а отзывов больше.'],
      ['Ответ «не моё» убирает весь жанр?', 'Нет. В подборку не попадёт только эта игра. Один неудачный пример мало говорит о жанре.'],
      ['Куда попадают понравившиеся игры?', 'В вашу библиотеку в этом браузере: отдельно те, что хотите, и те, что прошли.'],
      ['Подборка не подошла. Что делать?', 'Пройдите карточки ещё раз. Обложки каждый раз новые, поэтому и подборка будет другой.']] },
    roulette: { how: ['Выберите жанр, платформу и сколько у вас времени. Любой фильтр можно не трогать.', 'На колесо попадут до десяти подходящих игр.', 'Крутите. Вы увидите игру, её жанр, примерное время одной партии и ссылку на страницу.'], faq: [
      ['Колесо честное?', 'Да. У каждой игры на колесе одинаковый шанс. Какие игры попадут на колесо, тоже отчасти решает случай: они берутся из самых популярных среди подходящих.'],
      ['Как считается время?', 'Это наша оценка одной партии для жанра, а не длина всей игры. Поэтому и долгая ролевая игра может подойти на вечер.'],
      ['Результат не понравился. Можно крутить ещё?', 'Да. Во второй раз на колесе будет новый набор игр.'],
      ['Можно ли выбрать игру для компании?', 'Возьмите жанр «Вечеринки и музыка» или другой, который нравится всем. Чтобы выбрать из игр, которые хочет вся группа, создайте Стол.']] },
    tier: { how: ['Найдите игры по названию и добавьте. Они появятся в нижнем ряду.', 'Перетащите каждую в S, A, B, C или D. На телефоне нажмите игру, а потом ряд.', 'Сохраните список картинкой или скопируйте ссылку на него.'], faq: [
      ['Что значат S, A, B, C и D?', 'S лучше всех, D слабее всех. Буквы пришли из игровых рейтингов, и каждый заполняет их по-своему.'],
      ['Список сохранится?', 'Да, в этом браузере. Для другого устройства скопируйте ссылку: весь список записан в ней.'],
      ['Что будет, если открыть ссылку друга?', 'Его список заменит тот, что сохранён в вашем браузере. Если свой нужен, сначала скопируйте ссылку на него.'],
      ['Можно ли добавить игру, которой нет в поиске?', 'Нет, только игры из нашего каталога: их больше двух тысяч.']] },
    compare: { how: ['Добавьте две или три игры по названию.', 'В таблице будут оценка Metacritic, игроки в Steam, число отзывов, дата выхода, время одной партии, режимы, платформы и разработчик.', 'Лучшее число в строке выделено.'], faq: [
      ['Можно ли отправить сравнение другу?', 'Да. Скопируйте адрес страницы: игры записаны в нём.'],
      ['Почему в ячейке стоит прочерк?', 'Такого числа у нас нет. Так бывает у игр, которых нет в Steam, и у тех, что Metacritic не оценил.'],
      ['На какое число смотреть в первую очередь?', 'Зависит от цели. Для игры по сети важно число игроков. Для сюжета смотрите на оценку и время одной партии.'],
      ['Как заменить игру?', 'Уберите её крестиком или просто добавьте другую: если игр уже три, первая уступит место.']] },
    tables: { how: [], faq: [
      ['Что нужно, чтобы начать?', 'Войдите и создайте Стол. Друзья вступают по ссылке-приглашению, каждому тоже нужно войти.'],
      ['Как сайт находит игру для всех?', 'Он сравнивает библиотеки участников и показывает игры, которые хотят или в которые играют все. Если таких пока нет, посмотрите, что хочет большинство.'],
      ['Как договориться о дне?', 'Создайте опрос с несколькими вариантами времени. Все голосуют, и результат видит вся группа. Так же можно выбрать и саму игру.'],
      ['Кто видит наш Стол?', 'Его участники. Если ссылка ушла слишком далеко, создайте новую, и старая перестанет работать.']] },
  },
};
for (const l of ['es', 'de', 'fr', 'pt']) DEEP[l] = (await import(`./deep/${l}.mjs`)).default;
