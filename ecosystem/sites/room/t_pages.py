"""Страницы-инструменты «Комнаты»: тексты на всех языках сайта.
TOOLS — порядок страниц, U — слова интерфейса, P — тексты страниц, Q — вопросы с подсказкой, как отвечать (из них же берёт вопросы репетиция)."""
TOOLS = ["thesis-defense-questions", "interview-questions", "speech-timer", "teleprompter", "exam-tickets"]
UK = ("all practice tip faq text text_ph pace own measure measure_p done goal takes words over under parts to_prompt speed size mirror cam start pause resume close dl cam_no left keys "
      "list list_ph per prep draw ticket know shaky rest reset finished few print example min sec").split()
_U, P, Q = {}, {}, {}

_U["ru"] = ["Ещё для подготовки", "Ответить под таймер", "Как отвечать", "Частые вопросы", "Текст выступления", "Вставьте речь целиком. Текст остаётся в вашем браузере.", "Темп", "Свой темп, слов в минуту", "Измерить мой темп", "Прочитайте этот отрывок вслух и нажмите «Готово».", "Готово", "Сколько минут вам дали", "Займёт", "Слов", "Не укладываетесь: уберите примерно {n} слов.", "Укладываетесь. В запасе {t}, это около {n} слов.", "Время по абзацам", "Открыть в суфлёре", "Скорость, слов в минуту", "Размер букв", "Отразить для зеркала", "Снимать себя на камеру", "Запустить", "Пауза", "Дальше", "Закрыть", "Скачать запись", "Камера недоступна. Суфлёр работает без записи.", "Осталось {t}", "Пробел: пауза. Стрелки вверх и вниз: скорость. Esc: закрыть.", "Список вопросов", "Каждый вопрос с новой строки", "Вопросов в билете", "Минут на подготовку", "Тянуть билет", "Билет {n}", "Знаю", "Повторить", "Осталось выучить: {n} из {m}", "Начать заново", "Все вопросы отмечены как выученные.", "Нужно хотя бы вопросов: {n}.", "Напечатать билеты", "Показать пример", "мин", "с"]
P["ru"] = [
 ("Вопросы на защите", "Вопросы на защите диплома и диссертации: что спросит комиссия", "12 вопросов, которые комиссия задаёт на защите диплома, магистерской и диссертации, и короткая подсказка к каждому. Можно сразу ответить под таймер.", "Вопросы на защите диплома и диссертации", "Комиссия чаще спрашивает не про детали, а про смысл: зачем, почему так, что вышло. Подготовьте по две-три фразы на каждый вопрос.",
  [("Что делать, если не знаешь ответа?", "Скажите честно, что этого не проверяли, и добавьте, как это можно было бы проверить. Это лучше, чем придумывать цифры на ходу."), ("Сколько должен длиться ответ?", "Обычно хватает минуты: сначала прямой ответ, потом одно объяснение. Если комиссии нужно больше, она спросит.")]),
 ("Вопросы на собеседовании", "Вопросы на собеседовании и как на них отвечать: 12 примеров", "Частые вопросы на собеседовании: о себе, слабые стороны, зарплата, почему уходите. К каждому подсказка, как ответить, и тренировка под таймер.", "Вопросы на собеседовании и как на них отвечать", "Эти вопросы звучат почти на любом собеседовании. Подберите к каждому свой пример заранее, и говорить будет проще.",
  [("Стоит ли учить ответы наизусть?", "Нет, заученное слышно. Запомните факты и порядок: что было, что сделали вы, чем закончилось."), ("Как отвечать, если опыта нет?", "Берите учёбу, практику, подработку, свои проекты. Важно показать, что именно сделали вы.")]),
 ("Время выступления", "Сколько минут займёт речь: калькулятор времени выступления", "Вставьте текст и узнайте, сколько он займёт вслух. Измерьте свой темп, посмотрите время по абзацам и сколько слов убрать, чтобы уложиться.", "Сколько минут займёт ваша речь", "Вставьте текст, и сразу видно, укладываетесь ли вы. Для точности измерьте свой темп: это займёт меньше минуты.",
  [("Сколько слов в пяти минутах речи?", "При спокойном темпе в 100 слов в минуту это около 500 слов, при 130 около 650. Точнее будет с вашим темпом."), ("Учитываются ли паузы и слайды?", "Нет, считается только чтение вслух. На паузы, слайды и смех зала оставьте запас, например десятую часть времени.")]),
 ("Телесуфлёр", "Телесуфлёр онлайн бесплатно: с записью видео и зеркалом", "Телесуфлёр прямо в браузере: скорость в словах в минуту, крупные буквы, зеркальный режим и запись себя на камеру. Без регистрации и водяного знака.", "Телесуфлёр онлайн", "Вставьте текст и читайте, глядя в экран. Можно сразу снять себя на камеру и скачать видео.",
  [("Куда попадает запись?", "Никуда: видео собирается в вашем браузере и остаётся на устройстве, пока вы сами его не скачаете."), ("Зачем нужен зеркальный режим?", "Для стекла перед объективом: отражение переворачивает буквы, а этот режим возвращает их обратно.")]),
 ("Билеты к экзамену", "Билеты к экзамену онлайн: вытянуть случайный билет и выучить всё", "Вставьте список вопросов и тяните случайные билеты. Отмечайте, что знаете: остальное будет попадаться, пока не выучите. Билеты можно напечатать.", "Билеты к экзамену", "Вставьте вопросы и тяните билет, как на экзамене. Выученное уходит из колоды, трудное возвращается.",
  [("Сохранится ли список?", "Да, в этом браузере. Если открыть сайт на другом устройстве, список нужно вставить снова."), ("Подойдёт ли это преподавателю?", "Да. Задайте, сколько вопросов в билете, и напечатайте весь набор. Вопросы раскладываются случайно и не повторяются.")]),
]
Q["ru"] = {"defense": [
 ("Кратко изложите цель и главный результат работы.", "Две фразы: что хотели узнать и что получили. Если есть одна сильная цифра, назовите её."),
 ("Почему выбранная тема актуальна именно сейчас?", "Скажите, у кого есть эта проблема и что изменилось за последние годы. Сошлитесь на источник из своей работы."),
 ("В чём новизна вашей работы?", "Сначала что было известно до вас, потом что добавили вы. Одно ясное отличие лучше трёх расплывчатых."),
 ("Почему вы выбрали именно эти методы?", "Сравните с одним другим методом и объясните, чем он подходил хуже."),
 ("Как вы отбирали данные или участников?", "Назовите объём, источник, период и кого не включили. Объясните почему."),
 ("Какие ограничения у вашего исследования?", "Назовите одно-два настоящих и скажите, как они влияют на выводы. Ответ «ограничений нет» вызывает новые вопросы."),
 ("Где ваши результаты можно применить на практике?", "Назовите конкретное место и человека, который этим воспользуется, а не «различные организации»."),
 ("Как вы убедились, что результат не случаен?", "Расскажите о проверке: повтор, статистический критерий, сравнение с чужими данными."),
 ("На какие работы вы опираетесь и с кем спорите?", "Двух-трёх авторов достаточно. Скажите, что взяли у каждого."),
 ("Что в работе сделали лично вы?", "Перечислите свои части по делу: сбор данных, расчёты, выводы. Помощь других назовите прямо."),
 ("Что бы вы сделали иначе, если бы начали заново?", "Выберите одно решение и объясните, что поняли позже. Не ругайте всю работу."),
 ("Как можно продолжить эту тему?", "Предложите один следующий шаг, который вытекает из ваших ограничений.")],
"interview": [
 ("Расскажите о себе.", "Одна-две минуты: чем занимаетесь сейчас, один результат, почему вам интересна эта работа. Биографию с детства не пересказывайте."),
 ("Расскажите о проекте, которым гордитесь. Что сделали вы?", "Ситуация, ваша часть, итог. Говорите «я сделал», когда речь о вас, и «мы», когда о команде."),
 ("Расскажите о случае, когда что-то пошло не так.", "Возьмите настоящую ошибку, расскажите, как исправили и что теперь делаете по-другому."),
 ("Почему вы уходите с нынешнего места?", "Говорите о том, чего хотите дальше, а не о том, какой плохой был начальник."),
 ("Почему вы хотите работать у нас?", "Назовите одну вещь о компании, которую вы проверили сами, и свяжите её со своим опытом."),
 ("В чём ваша сильная сторона?", "Одна сторона и один пример, где она помогла делу."),
 ("В чём ваша слабая сторона?", "Настоящая, но не главная для этой роли. Сразу скажите, что вы с ней делаете."),
 ("Как вы расставляете приоритеты, когда задач слишком много?", "Опишите свой порядок на примере обычной недели: что смотрите первым и о чём предупреждаете заранее."),
 ("Расскажите о споре с коллегой.", "Покажите, что поняли его доводы, и чем всё решилось. Победа в споре тут не главное."),
 ("На какую зарплату вы рассчитываете?", "Посмотрите вакансии заранее и назовите вилку. Уточните, что входит кроме оклада."),
 ("Кем вы видите себя через два-три года?", "Говорите о навыках и задачах, до которых хотите дорасти, и свяжите их с этой ролью."),
 ("Какие у вас вопросы к нам?", "Спросите, по чему через три месяца поймут, что вы справляетесь, и с кем вы будете работать каждый день.")]}

_U["en"] = ["More ways to prepare", "Answer against the clock", "How to answer", "Common questions", "Your speech", "Paste the whole speech. The text stays in your browser.", "Pace", "Your pace, words per minute", "Measure my pace", "Read this passage aloud, then press “Done”.", "Done", "Minutes you were given", "It will take", "Words", "Too long: cut about {n} words.", "It fits. You have {t} to spare, about {n} words.", "Time by paragraph", "Open in the teleprompter", "Speed, words per minute", "Letter size", "Flip for a mirror", "Film yourself with the camera", "Start", "Pause", "Resume", "Close", "Download the recording", "The camera is not available. The teleprompter works without recording.", "{t} left", "Space: pause. Up and down arrows: speed. Esc: close.", "List of questions", "One question per line", "Questions per ticket", "Minutes to prepare", "Draw a ticket", "Ticket {n}", "I know it", "Repeat later", "Left to learn: {n} of {m}", "Start over", "Every question is marked as learned.", "You need at least this many questions: {n}.", "Print the tickets", "Show an example", "min", "s"]
P["en"] = [
 ("Defense questions", "Thesis defense questions and how to answer them: 12 examples", "12 questions committees ask at a bachelor’s, master’s or PhD thesis defense, with a short hint for each. Answer them against the clock right away.", "Thesis defense questions and how to answer them", "Committees ask less about details and more about sense: why this, why that way, what came of it. Prepare two or three sentences for each question.",
  [("What if I don’t know the answer?", "Say plainly that you did not test this, then say how it could be tested. That is better than making up figures on the spot."), ("How long should an answer be?", "A minute is usually enough: a direct answer first, then one explanation. If the committee wants more, they will ask.")]),
 ("Interview questions", "Common job interview questions and how to answer: 12 examples", "Common interview questions: about yourself, weaknesses, salary, why you are leaving. Each comes with a hint and timed practice.", "Common interview questions and how to answer them", "These come up in almost every interview. Find your own example for each one in advance and talking gets easier.",
  [("Should I learn answers by heart?", "No, people can hear it. Remember the facts and the order: what happened, what you did, how it ended."), ("What if I have no experience?", "Use your studies, placements, part-time jobs and own projects. What matters is showing what you did yourself.")]),
 ("Speech timer", "How long is my speech? Words to minutes speech calculator", "Paste a text and see how long it takes to say aloud. Measure your own pace, see the time for each paragraph and how many words to cut.", "How long will your speech take?", "Paste the text and see at once whether it fits. For a better estimate measure your own pace: it takes under a minute.",
  [("How many words are in a 5-minute speech?", "At a calm 100 words per minute it is about 500 words, at 130 about 650. Your own pace gives a closer figure."), ("Does it count pauses and slides?", "No, only reading aloud. Keep something in reserve for pauses, slides and laughter, for example a tenth of the time.")]),
 ("Teleprompter", "Free online teleprompter with video recording and mirror mode", "A teleprompter in your browser: speed in words per minute, large letters, mirror mode and camera recording. No sign-up, no watermark.", "Online teleprompter", "Paste your text and read while looking at the screen. You can film yourself at the same time and download the video.",
  [("Where does the recording go?", "Nowhere: the video is made in your browser and stays on your device until you download it."), ("What is mirror mode for?", "For a glass in front of the lens: the reflection flips the letters and this mode turns them back.")]),
 ("Exam tickets", "Random exam question picker: draw tickets and learn them all", "Paste your list of questions and draw random tickets. Mark what you know: the rest keeps coming back until you learn it. Tickets can be printed.", "Random exam tickets", "Paste your questions and draw a ticket as in a real oral exam. What you know leaves the deck, what is hard comes back.",
  [("Will my list be saved?", "Yes, in this browser. On another device you will need to paste it again."), ("Can a teacher use this?", "Yes. Choose how many questions go on a ticket and print the whole set. Questions are dealt at random without repeats.")]),
]
Q["en"] = {"defense": [
 ("Briefly state the aim and the main result of your work.", "Two sentences: what you wanted to find out and what you got. If you have one strong figure, give it."),
 ("Why is this topic relevant right now?", "Say who has the problem and what has changed in recent years. Point to a source from your work."),
 ("What is new in your work?", "First what was known before you, then what you added. One clear difference beats three vague ones."),
 ("Why did you choose these methods?", "Compare with one other method and explain why it suited the task less."),
 ("How did you select your data or participants?", "Give the size, the source, the period and who was left out. Explain why."),
 ("What are the limitations of your study?", "Name one or two real ones and say how they affect the conclusions. “There are none” only invites more questions."),
 ("Where can your results be applied?", "Name a specific place and the person who would use them, not “various organisations”."),
 ("How do you know the result is not due to chance?", "Describe the check: a repeat, a statistical test, a comparison with other people’s data."),
 ("Which works do you build on, and which do you argue with?", "Two or three authors are enough. Say what you took from each."),
 ("Which parts of the work did you do yourself?", "List your parts plainly: data collection, calculations, conclusions. Name any help directly."),
 ("What would you do differently if you started again?", "Pick one decision and explain what you understood later. Don’t run down the whole work."),
 ("How could this topic be continued?", "Offer one next step that follows from your limitations.")],
"interview": [
 ("Tell us about yourself.", "One or two minutes: what you do now, one result, why this job interests you. Skip the life story."),
 ("Tell us about a project you are proud of. What was your part?", "Situation, your part, outcome. Say “I” for your own work and “we” for the team’s."),
 ("Tell us about a time something went wrong.", "Take a real mistake, say how you fixed it and what you do differently now."),
 ("Why are you leaving your current job?", "Talk about what you want next, not about how bad the boss was."),
 ("Why do you want to work here?", "Name one thing about the company that you checked yourself and link it to your experience."),
 ("What is your main strength?", "One strength and one example where it helped."),
 ("What is your main weakness?", "A real one, but not central to this role. Say at once what you do about it."),
 ("How do you prioritise when there is too much to do?", "Describe your order using a normal week: what you check first and what you warn people about early."),
 ("Tell us about a disagreement with a colleague.", "Show that you understood their reasons and how it was settled. Winning is not the point here."),
 ("What salary do you expect?", "Look at job ads beforehand and give a range. Ask what is included besides the base pay."),
 ("Where do you see yourself in two or three years?", "Talk about the skills and tasks you want to grow into and link them to this role."),
 ("What questions do you have for us?", "Ask how they will know after three months that you are doing well, and who you will work with every day.")]}

_U["kk"] = ["Дайындалуға тағы", "Таймермен жауап беру", "Қалай жауап беру керек", "Жиі сұрақтар", "Сөз мәтіні", "Сөзді толық қойыңыз. Мәтін браузеріңізде қалады.", "Қарқын", "Өз қарқыныңыз, минутына сөз", "Қарқынымды өлшеу", "Осы үзіндіні дауыстап оқып, «Дайын» түймесін басыңыз.", "Дайын", "Сізге неше минут берілді", "Уақыты", "Сөз саны", "Сыймайды: шамамен {n} сөзді қысқартыңыз.", "Сыяды. {t} артылады, бұл шамамен {n} сөз.", "Абзацтар бойынша уақыт", "Суфлёрде ашу", "Жылдамдық, минутына сөз", "Әріп өлшемі", "Айнаға арнап аудару", "Өзімді камераға түсіру", "Бастау", "Үзіліс", "Жалғастыру", "Жабу", "Жазбаны жүктеп алу", "Камера қолжетімсіз. Суфлёр жазбасыз жұмыс істейді.", "{t} қалды", "Бос орын: үзіліс. Жоғары және төмен бағыттар: жылдамдық. Esc: жабу.", "Сұрақтар тізімі", "Әр сұрақ жаңа жолдан", "Билеттегі сұрақ саны", "Дайындалуға минут", "Билет тарту", "{n}-билет", "Білемін", "Қайталау", "Үйренетіні қалды: {m} ішінен {n}", "Қайта бастау", "Барлық сұрақ үйренілді деп белгіленді.", "Кемінде мынанша сұрақ керек: {n}.", "Билеттерді басып шығару", "Мысал көрсету", "мин", "с"]
P["kk"] = [
 ("Қорғау сұрақтары", "Диплом мен диссертация қорғау сұрақтары: комиссия не сұрайды", "Диплом, магистрлік жұмыс пен диссертация қорғауда қойылатын 12 сұрақ және әрқайсысына қысқа кеңес. Бірден таймермен жауап беруге болады.", "Диплом мен диссертация қорғау сұрақтары", "Комиссия ұсақ детальдан гөрі мәнін сұрайды: не үшін, неге дәл солай, не шықты. Әр сұраққа екі-үш сөйлем дайындаңыз.",
  [("Жауабын білмесем не істеймін?", "Мұны тексермегеніңізді ашық айтып, қалай тексеруге болатынын қосыңыз. Бұл сан ойдан шығарғаннан жақсы."), ("Жауап қанша уақытқа созылуы керек?", "Әдетте бір минут жетеді: алдымен тура жауап, содан кейін бір түсіндірме. Көбірек керек болса, комиссия өзі сұрайды.")]),
 ("Сұхбат сұрақтары", "Жұмысқа орналасу сұхбатының сұрақтары мен жауап кеңестері", "Сұхбатта жиі қойылатын сұрақтар: өзіңіз туралы, әлсіз жағыңыз, жалақы, неге кетесіз. Әрқайсысына кеңес және таймермен жаттығу бар.", "Сұхбат сұрақтары және қалай жауап беру керек", "Бұл сұрақтар кез келген сұхбатта дерлік қойылады. Әрқайсысына өз мысалыңызды алдын ала табыңыз, сонда сөйлеу оңайырақ.",
  [("Жауапты жаттап алу керек пе?", "Жоқ, жатталған сөз естіліп тұрады. Деректер мен ретін есте сақтаңыз: не болды, сіз не істедіңіз, немен аяқталды."), ("Тәжірибем болмаса ше?", "Оқуды, практиканы, қосымша жұмысты, өз жобаларыңызды алыңыз. Нені өзіңіз істегеніңізді көрсету маңызды.")]),
 ("Сөз уақыты", "Сөз неше минутқа созылады: баяндама уақытын есептеу", "Мәтінді қойып, дауыстап айтқанда қанша уақыт алатынын біліңіз. Қарқыныңызды өлшеп, абзацтар уақытын және қысқартатын сөз санын көріңіз.", "Сөзіңіз неше минутқа созылады", "Мәтінді қойыңыз, уақытқа сыятыныңыз бірден көрінеді. Дәлірек болуы үшін қарқыныңызды өлшеңіз: бір минут та кетпейді.",
  [("Бес минуттық сөзде неше сөз бар?", "Минутына 100 сөздік баяу қарқынмен шамамен 500 сөз, 130 болса 650 шамасы. Өз қарқыныңызбен дәлірек шығады."), ("Үзілістер мен слайдтар есептеле ме?", "Жоқ, тек дауыстап оқу есептеледі. Үзіліс пен слайдқа қор қалдырыңыз, мысалы уақыттың оннан бірін.")]),
 ("Телесуфлёр", "Тегін онлайн телесуфлёр: бейне жазу және айна режимі", "Браузердегі телесуфлёр: минутына сөзбен берілетін жылдамдық, ірі әріптер, айна режимі және камераға жазу. Тіркелусіз, су белгісіз.", "Онлайн телесуфлёр", "Мәтінді қойып, экранға қарап оқыңыз. Сол кезде өзіңізді камераға түсіріп, бейнені жүктеп алуға болады.",
  [("Жазба қайда барады?", "Ешқайда: бейне браузерде жасалады да, өзіңіз жүктеп алғанша құрылғыда қалады."), ("Айна режимі не үшін керек?", "Объектив алдындағы шыны үшін: шағылысу әріптерді аударады, ал бұл режим оларды қалпына келтіреді.")]),
 ("Емтихан билеттері", "Емтихан билеттері онлайн: кездейсоқ билет тартып, бәрін үйрену", "Сұрақтар тізімін қойып, кездейсоқ билет тартыңыз. Білетініңізді белгілеңіз: қалғаны үйренгенше қайта түседі. Билеттерді басып шығаруға болады.", "Емтихан билеттері", "Сұрақтарды қойып, емтихандағыдай билет тартыңыз. Үйренгеніңіз кетеді, қиыны қайтып келеді.",
  [("Тізім сақтала ма?", "Иә, осы браузерде. Басқа құрылғыда тізімді қайта қою керек."), ("Мұғалімге жарай ма?", "Иә. Билетте неше сұрақ болатынын таңдап, бүкіл жинақты басып шығарыңыз. Сұрақтар кездейсоқ бөлінеді, қайталанбайды.")]),
]
Q["kk"] = {"defense": [
 ("Жұмыстың мақсаты мен басты нәтижесін қысқаша айтыңыз.", "Екі сөйлем: нені білгіңіз келді және не шықты. Бір мықты сан болса, соны айтыңыз."),
 ("Тақырып дәл қазір неге өзекті?", "Бұл мәселе кімде бар және соңғы жылдары не өзгерді, соны айтыңыз. Жұмысыңыздағы дереккөзге сүйеніңіз."),
 ("Жұмысыңыздың жаңалығы неде?", "Алдымен сізге дейін не белгілі болғанын, содан кейін өзіңіз не қосқаныңызды айтыңыз. Бір анық айырмашылық үш бұлыңғырдан артық."),
 ("Неге дәл осы әдістерді таңдадыңыз?", "Басқа бір әдіспен салыстырып, оның неге нашар сәйкес келгенін түсіндіріңіз."),
 ("Деректерді немесе қатысушыларды қалай іріктедіңіз?", "Көлемін, дереккөзін, кезеңін және кім кірмегенін айтыңыз. Себебін түсіндіріңіз."),
 ("Зерттеуіңіздің шектеулері қандай?", "Бір-екі нақты шектеуді атап, олардың қорытындыға әсерін айтыңыз. «Шектеу жоқ» деген жауап жаңа сұрақ тудырады."),
 ("Нәтижелерді іс жүзінде қайда қолдануға болады?", "«Түрлі ұйымдар» емес, нақты орын мен оны пайдаланатын адамды атаңыз."),
 ("Нәтиженің кездейсоқ емес екенін қалай білдіңіз?", "Тексеруді айтыңыз: қайталау, статистикалық критерий, басқалардың деректерімен салыстыру."),
 ("Қандай еңбектерге сүйенесіз, кіммен дауласасыз?", "Екі-үш автор жеткілікті. Әрқайсысынан не алғаныңызды айтыңыз."),
 ("Жұмыста өзіңіз не істедіңіз?", "Өз бөліктеріңізді атаңыз: дерек жинау, есептеу, қорытынды. Басқалардың көмегін ашық айтыңыз."),
 ("Қайта бастасаңыз, нені басқаша істер едіңіз?", "Бір шешімді таңдап, кейін нені түсінгеніңізді айтыңыз. Бүкіл жұмысты жамандамаңыз."),
 ("Бұл тақырыпты қалай жалғастыруға болады?", "Шектеулеріңізден туатын келесі бір қадамды ұсыныңыз.")],
"interview": [
 ("Өзіңіз туралы айтып беріңіз.", "Бір-екі минут: қазір немен айналысасыз, бір нәтиже, бұл жұмыс неге қызық. Балалық шақтан бастамаңыз."),
 ("Мақтан тұтатын жобаңыз туралы айтыңыз. Сіз не істедіңіз?", "Жағдай, сіздің бөлігіңіз, нәтиже. Өзіңіз туралы «мен», команда туралы «біз» деңіз."),
 ("Бірдеңе дұрыс болмаған жағдайды айтыңыз.", "Шынайы қатені алып, қалай түзеткеніңізді және қазір нені басқаша істейтініңізді айтыңыз."),
 ("Қазіргі жұмысыңыздан неге кетіп жатырсыз?", "Бастықтың жамандығын емес, алда не қалайтыныңызды айтыңыз."),
 ("Неге бізде жұмыс істегіңіз келеді?", "Компания туралы өзіңіз тексерген бір нәрсені атап, оны тәжірибеңізбен байланыстырыңыз."),
 ("Мықты жағыңыз қандай?", "Бір қасиет және оның іске көмектескен бір мысалы."),
 ("Әлсіз жағыңыз қандай?", "Шынайы, бірақ осы рөл үшін басты емес жағын айтыңыз. Онымен не істеп жүргеніңізді бірден қосыңыз."),
 ("Міндет тым көп болса, басымдықты қалай қоясыз?", "Кәдімгі апта мысалында ретіңізді айтыңыз: алдымен не қарайсыз және нені ерте ескертесіз."),
 ("Әріптеспен болған дау туралы айтыңыз.", "Оның уәжін түсінгеніңізді және мәселенің қалай шешілгенін көрсетіңіз. Жеңу мұнда басты емес."),
 ("Қандай жалақы күтесіз?", "Вакансияларды алдын ала қарап, аралықты атаңыз. Жалақыдан бөлек не кіретінін сұраңыз."),
 ("Екі-үш жылдан кейін өзіңізді кім ретінде көресіз?", "Өскіңіз келетін дағдылар мен міндеттерді айтып, осы рөлмен байланыстырыңыз."),
 ("Бізге қандай сұрақтарыңыз бар?", "Үш айдан кейін жақсы жұмыс істеп жүргеніңізді неден білетінін және күн сайын кіммен жұмыс істейтініңізді сұраңыз.")]}

_U["de"] = ["Mehr zur Vorbereitung", "Mit Zeitlimit antworten", "So antworten Sie", "Häufige Fragen", "Ihre Rede", "Fügen Sie die ganze Rede ein. Der Text bleibt in Ihrem Browser.", "Tempo", "Ihr Tempo, Wörter pro Minute", "Mein Tempo messen", "Lesen Sie diesen Abschnitt laut vor und drücken Sie dann „Fertig“.", "Fertig", "Ihre Redezeit in Minuten", "Dauer", "Wörter", "Zu lang: Kürzen Sie etwa {n} Wörter.", "Passt. Sie haben {t} Reserve, etwa {n} Wörter.", "Zeit pro Absatz", "Im Teleprompter öffnen", "Geschwindigkeit, Wörter pro Minute", "Schriftgröße", "Für Spiegel umdrehen", "Mich mit der Kamera filmen", "Starten", "Pause", "Weiter", "Schließen", "Aufnahme herunterladen", "Die Kamera ist nicht verfügbar. Der Teleprompter läuft ohne Aufnahme.", "Noch {t}", "Leertaste: Pause. Pfeil auf und ab: Geschwindigkeit. Esc: schließen.", "Liste der Fragen", "Eine Frage pro Zeile", "Fragen pro Karte", "Minuten zur Vorbereitung", "Karte ziehen", "Karte {n}", "Kann ich", "Wiederholen", "Noch zu lernen: {n} von {m}", "Neu beginnen", "Alle Fragen sind als gelernt markiert.", "Mindestanzahl an Fragen: {n}.", "Karten drucken", "Beispiel zeigen", "Min.", "s"]
P["de"] = [
 ("Fragen zur Verteidigung", "Fragen bei der Verteidigung der Bachelor- und Masterarbeit", "12 Fragen, die Prüfer im Kolloquium zu Bachelorarbeit, Masterarbeit oder Dissertation stellen, mit kurzem Hinweis zur Antwort. Gleich mit Zeitlimit üben.", "Fragen bei der Verteidigung der Abschlussarbeit", "Prüfer fragen weniger nach Details als nach dem Sinn: warum, weshalb so, was kam heraus. Bereiten Sie zu jeder Frage zwei, drei Sätze vor.",
  [("Was tun, wenn ich die Antwort nicht weiß?", "Sagen Sie offen, dass Sie das nicht untersucht haben, und wie man es untersuchen könnte. Das ist besser als erfundene Zahlen."), ("Wie lang sollte eine Antwort sein?", "Eine Minute reicht meistens: erst die direkte Antwort, dann eine Erklärung. Wer mehr wissen will, fragt nach.")]),
 ("Bewerbungsgespräch", "Fragen im Vorstellungsgespräch und gute Antworten: 12 Beispiele", "Typische Fragen im Vorstellungsgespräch: zu Ihnen, Schwächen, Gehalt, Wechselgrund. Mit Hinweis zu jeder Antwort und Übung mit Zeitlimit.", "Fragen im Vorstellungsgespräch und wie Sie antworten", "Diese Fragen kommen in fast jedem Gespräch. Suchen Sie sich vorher zu jeder ein eigenes Beispiel, dann redet es sich leichter.",
  [("Soll ich Antworten auswendig lernen?", "Nein, das hört man. Merken Sie sich Fakten und Reihenfolge: was war, was haben Sie getan, wie ging es aus."), ("Was, wenn ich keine Erfahrung habe?", "Nehmen Sie Studium, Praktikum, Nebenjob oder eigene Projekte. Wichtig ist, was Sie selbst getan haben.")]),
 ("Redezeit", "Redezeit berechnen: Wie lange dauert mein Vortrag?", "Text einfügen und sehen, wie lange er gesprochen dauert. Messen Sie Ihr Tempo, sehen Sie die Zeit pro Absatz und wie viele Wörter zu viel sind.", "Wie lange dauert Ihre Rede?", "Fügen Sie den Text ein und sehen Sie sofort, ob er passt. Genauer wird es mit Ihrem eigenen Tempo: Das Messen dauert keine Minute.",
  [("Wie viele Wörter hat eine Rede von 5 Minuten?", "Bei ruhigen 100 Wörtern pro Minute rund 500, bei 130 rund 650. Mit Ihrem eigenen Tempo wird es genauer."), ("Zählen Pausen und Folien mit?", "Nein, nur das laute Lesen. Planen Sie für Pausen, Folien und Lacher Reserve ein, zum Beispiel ein Zehntel der Zeit.")]),
 ("Teleprompter", "Teleprompter online kostenlos: mit Videoaufnahme und Spiegelung", "Teleprompter im Browser: Geschwindigkeit in Wörtern pro Minute, große Schrift, Spiegelmodus und Kameraaufnahme. Ohne Anmeldung und Wasserzeichen.", "Teleprompter online", "Text einfügen und beim Blick auf den Bildschirm ablesen. Auf Wunsch filmen Sie sich gleich mit und laden das Video herunter.",
  [("Wohin geht die Aufnahme?", "Nirgendwohin: Das Video entsteht im Browser und bleibt auf Ihrem Gerät, bis Sie es herunterladen."), ("Wozu dient der Spiegelmodus?", "Für eine Glasscheibe vor dem Objektiv: Die Spiegelung dreht die Schrift um, dieser Modus dreht sie zurück.")]),
 ("Prüfungsfragen ziehen", "Prüfungsfragen zufällig ziehen: Karten für mündliche Prüfungen", "Fragenliste einfügen und zufällige Prüfungskarten ziehen. Was Sie können, fällt weg, der Rest kommt wieder. Karten lassen sich drucken.", "Prüfungskarten zufällig ziehen", "Fügen Sie Ihre Fragen ein und ziehen Sie eine Karte wie in der mündlichen Prüfung. Gelerntes fällt weg, Schweres kommt wieder.",
  [("Wird meine Liste gespeichert?", "Ja, in diesem Browser. Auf einem anderen Gerät müssen Sie sie neu einfügen."), ("Eignet sich das für Lehrkräfte?", "Ja. Wählen Sie die Zahl der Fragen pro Karte und drucken Sie den ganzen Satz. Die Fragen werden zufällig und ohne Wiederholung verteilt.")]),
]
Q["de"] = {"defense": [
 ("Nennen Sie kurz Ziel und wichtigstes Ergebnis Ihrer Arbeit.", "Zwei Sätze: was Sie herausfinden wollten und was herauskam. Haben Sie eine starke Zahl, nennen Sie sie."),
 ("Warum ist das Thema gerade jetzt relevant?", "Sagen Sie, wer das Problem hat und was sich in den letzten Jahren geändert hat. Verweisen Sie auf eine Quelle aus Ihrer Arbeit."),
 ("Was ist neu an Ihrer Arbeit?", "Erst was vorher bekannt war, dann was Sie ergänzt haben. Ein klarer Unterschied ist besser als drei vage."),
 ("Warum haben Sie diese Methoden gewählt?", "Vergleichen Sie mit einer anderen Methode und erklären Sie, warum sie schlechter passte."),
 ("Wie haben Sie Daten oder Teilnehmende ausgewählt?", "Nennen Sie Umfang, Quelle, Zeitraum und wer fehlt. Begründen Sie es."),
 ("Welche Grenzen hat Ihre Untersuchung?", "Nennen Sie ein, zwei echte Grenzen und ihre Wirkung auf die Schlüsse. „Keine“ löst nur neue Fragen aus."),
 ("Wo lassen sich Ihre Ergebnisse anwenden?", "Nennen Sie einen konkreten Ort und die Person, die sie nutzt, nicht „verschiedene Organisationen“."),
 ("Woher wissen Sie, dass das Ergebnis kein Zufall ist?", "Beschreiben Sie die Prüfung: Wiederholung, statistischer Test, Vergleich mit fremden Daten."),
 ("Auf welche Arbeiten stützen Sie sich, wem widersprechen Sie?", "Zwei, drei Namen genügen. Sagen Sie, was Sie jeweils übernommen haben."),
 ("Was haben Sie selbst gemacht?", "Zählen Sie Ihre Teile sachlich auf: Daten, Berechnungen, Schlüsse. Nennen Sie Hilfe offen."),
 ("Was würden Sie heute anders machen?", "Wählen Sie eine Entscheidung und sagen Sie, was Sie später verstanden haben. Reden Sie nicht die ganze Arbeit schlecht."),
 ("Wie könnte man das Thema fortsetzen?", "Schlagen Sie einen nächsten Schritt vor, der aus den Grenzen Ihrer Arbeit folgt.")],
"interview": [
 ("Erzählen Sie etwas über sich.", "Ein bis zwei Minuten: was Sie jetzt tun, ein Ergebnis, warum die Stelle Sie reizt. Kein Lebenslauf ab der Kindheit."),
 ("Auf welches Projekt sind Sie stolz? Was war Ihr Anteil?", "Situation, Ihr Anteil, Ergebnis. Sagen Sie „ich“ für Ihre Arbeit und „wir“ für die des Teams."),
 ("Erzählen Sie von einer Situation, in der etwas schiefging.", "Nehmen Sie einen echten Fehler, erzählen Sie, wie Sie ihn behoben haben und was Sie heute anders machen."),
 ("Warum verlassen Sie Ihre jetzige Stelle?", "Sprechen Sie darüber, was Sie als Nächstes wollen, nicht über den schlechten Chef."),
 ("Warum möchten Sie bei uns arbeiten?", "Nennen Sie eine Sache über die Firma, die Sie selbst geprüft haben, und verbinden Sie sie mit Ihrer Erfahrung."),
 ("Was ist Ihre größte Stärke?", "Eine Stärke und ein Beispiel, bei dem sie geholfen hat."),
 ("Was ist Ihre größte Schwäche?", "Eine echte, die für diese Rolle nicht entscheidend ist. Sagen Sie gleich, was Sie dagegen tun."),
 ("Wie setzen Sie Prioritäten, wenn zu viel anliegt?", "Beschreiben Sie Ihre Reihenfolge an einer normalen Woche: was Sie zuerst prüfen und wovor Sie früh warnen."),
 ("Erzählen Sie von einem Konflikt mit einem Kollegen.", "Zeigen Sie, dass Sie seine Gründe verstanden haben und wie es gelöst wurde. Ums Gewinnen geht es nicht."),
 ("Welches Gehalt stellen Sie sich vor?", "Sehen Sie sich vorher Stellenanzeigen an und nennen Sie eine Spanne. Fragen Sie, was außer dem Grundgehalt dazugehört."),
 ("Wo sehen Sie sich in zwei, drei Jahren?", "Sprechen Sie über Fähigkeiten und Aufgaben, in die Sie hineinwachsen wollen, und verbinden Sie sie mit der Stelle."),
 ("Welche Fragen haben Sie an uns?", "Fragen Sie, woran man nach drei Monaten erkennt, dass es gut läuft, und mit wem Sie täglich arbeiten.")]}

_U["es"] = ["Más para prepararte", "Responder con cronómetro", "Cómo responder", "Preguntas frecuentes", "Tu discurso", "Pega el discurso entero. El texto se queda en tu navegador.", "Ritmo", "Tu ritmo, palabras por minuto", "Medir mi ritmo", "Lee este fragmento en voz alta y pulsa «Listo».", "Listo", "Minutos que te han dado", "Durará", "Palabras", "Demasiado largo: quita unas {n} palabras.", "Entra en el tiempo. Te sobran {t}, unas {n} palabras.", "Tiempo por párrafo", "Abrir en el teleprompter", "Velocidad, palabras por minuto", "Tamaño de letra", "Invertir para espejo", "Grabarme con la cámara", "Empezar", "Pausa", "Seguir", "Cerrar", "Descargar la grabación", "La cámara no está disponible. El teleprompter funciona sin grabar.", "Quedan {t}", "Espacio: pausa. Flechas arriba y abajo: velocidad. Esc: cerrar.", "Lista de preguntas", "Una pregunta por línea", "Preguntas por papeleta", "Minutos para prepararse", "Sacar papeleta", "Papeleta {n}", "Me la sé", "Repasar", "Por aprender: {n} de {m}", "Empezar de nuevo", "Todas las preguntas están marcadas como aprendidas.", "Número mínimo de preguntas: {n}.", "Imprimir papeletas", "Ver un ejemplo", "min", "s"]
P["es"] = [
 ("Preguntas de defensa", "Preguntas en la defensa de tesis, TFG y TFM: cómo responder", "12 preguntas que hace el tribunal en la defensa de un TFG, TFM o tesis doctoral, con una pista breve para cada una. Puedes responder con cronómetro.", "Preguntas en la defensa de tesis, TFG y TFM", "El tribunal pregunta menos por los detalles que por el sentido: para qué, por qué así, qué salió. Prepara dos o tres frases para cada pregunta.",
  [("¿Y si no sé la respuesta?", "Di con franqueza que no lo has comprobado y añade cómo se podría comprobar. Es mejor que inventar cifras."), ("¿Cuánto debe durar una respuesta?", "Suele bastar un minuto: primero la respuesta directa y luego una explicación. Si quieren más, preguntarán.")]),
 ("Entrevista de trabajo", "Preguntas de entrevista de trabajo y cómo responder: 12 ejemplos", "Preguntas frecuentes en una entrevista: háblame de ti, puntos débiles, sueldo, por qué te vas. Cada una con una pista y práctica con cronómetro.", "Preguntas de entrevista de trabajo y cómo responderlas", "Salen en casi todas las entrevistas. Busca antes un ejemplo tuyo para cada una y te costará menos hablar.",
  [("¿Conviene aprenderse las respuestas?", "No, se nota. Recuerda los hechos y el orden: qué pasó, qué hiciste tú y cómo acabó."), ("¿Y si no tengo experiencia?", "Usa los estudios, las prácticas, trabajos temporales o proyectos propios. Lo importante es mostrar qué hiciste tú.")]),
 ("Duración del discurso", "¿Cuánto dura mi discurso? Calculadora de palabras a minutos", "Pega un texto y mira cuánto tardas en decirlo. Mide tu ritmo, consulta el tiempo por párrafo y cuántas palabras quitar para no pasarte.", "¿Cuánto durará tu discurso?", "Pega el texto y verás al momento si entra en el tiempo. Para afinar, mide tu propio ritmo: se tarda menos de un minuto.",
  [("¿Cuántas palabras tiene un discurso de 5 minutos?", "A un ritmo tranquilo de 100 palabras por minuto, unas 500; a 130, unas 650. Con tu ritmo sale más exacto."), ("¿Cuenta las pausas y las diapositivas?", "No, solo la lectura en voz alta. Deja un margen para pausas y diapositivas, por ejemplo una décima parte del tiempo.")]),
 ("Teleprompter", "Teleprompter online gratis: graba vídeo y modo espejo", "Teleprompter en el navegador: velocidad en palabras por minuto, letra grande, modo espejo y grabación con la cámara. Sin registro ni marca de agua.", "Teleprompter online", "Pega el texto y léelo mirando a la pantalla. Si quieres, grábate a la vez y descarga el vídeo.",
  [("¿Adónde va la grabación?", "A ningún sitio: el vídeo se crea en tu navegador y se queda en tu dispositivo hasta que lo descargues."), ("¿Para qué sirve el modo espejo?", "Para un cristal delante del objetivo: el reflejo invierte las letras y este modo las devuelve a su sitio.")]),
 ("Papeletas de examen", "Sorteo de preguntas de examen: papeletas al azar para estudiar", "Pega tu lista de preguntas y saca papeletas al azar. Marca lo que sabes: el resto vuelve hasta que lo aprendas. También se pueden imprimir.", "Papeletas de examen al azar", "Pega las preguntas y saca una papeleta como en un examen oral. Lo aprendido sale del montón, lo difícil vuelve.",
  [("¿Se guarda mi lista?", "Sí, en este navegador. En otro dispositivo tendrás que pegarla de nuevo."), ("¿Le sirve a un profesor?", "Sí. Elige cuántas preguntas lleva cada papeleta e imprime el juego completo. Se reparten al azar y sin repetir.")]),
]
Q["es"] = {"defense": [
 ("Resuma el objetivo y el resultado principal de su trabajo.", "Dos frases: qué querías averiguar y qué obtuviste. Si tienes una cifra potente, dila."),
 ("¿Por qué es relevante este tema ahora?", "Di quién tiene el problema y qué ha cambiado en los últimos años. Apóyate en una fuente de tu trabajo."),
 ("¿Qué aporta de nuevo su trabajo?", "Primero lo que ya se sabía y luego lo que añadiste. Una diferencia clara vale más que tres vagas."),
 ("¿Por qué eligió estos métodos?", "Compara con otro método y explica por qué encajaba peor."),
 ("¿Cómo seleccionó los datos o los participantes?", "Da el tamaño, la fuente, el periodo y a quién dejaste fuera. Explica por qué."),
 ("¿Qué limitaciones tiene su estudio?", "Nombra una o dos reales y cómo afectan a las conclusiones. Decir «ninguna» trae más preguntas."),
 ("¿Dónde se pueden aplicar sus resultados?", "Nombra un lugar concreto y la persona que los usaría, no «diversas organizaciones»."),
 ("¿Cómo sabe que el resultado no es casual?", "Describe la comprobación: repetición, prueba estadística, comparación con datos ajenos."),
 ("¿En qué trabajos se apoya y con cuáles discrepa?", "Bastan dos o tres autores. Di qué tomaste de cada uno."),
 ("¿Qué partes hizo usted personalmente?", "Enumera tus partes: datos, cálculos, conclusiones. Reconoce la ayuda sin rodeos."),
 ("¿Qué haría distinto si empezara de nuevo?", "Elige una decisión y explica qué entendiste después. No critiques todo el trabajo."),
 ("¿Cómo se podría continuar este tema?", "Propón un paso siguiente que salga de tus limitaciones.")],
"interview": [
 ("Háblame de ti.", "Uno o dos minutos: qué haces ahora, un resultado y por qué te interesa el puesto. No cuentes toda tu vida."),
 ("Cuéntame un proyecto del que estés orgulloso. ¿Qué hiciste tú?", "Situación, tu parte y resultado. Di «yo» para lo tuyo y «nosotros» para lo del equipo."),
 ("Cuéntame una ocasión en que algo salió mal.", "Elige un error real, di cómo lo arreglaste y qué haces distinto ahora."),
 ("¿Por qué dejas tu trabajo actual?", "Habla de lo que buscas, no de lo malo que era tu jefe."),
 ("¿Por qué quieres trabajar aquí?", "Nombra algo de la empresa que hayas comprobado tú y únelo con tu experiencia."),
 ("¿Cuál es tu punto fuerte?", "Uno solo, con un ejemplo en el que sirvió."),
 ("¿Cuál es tu punto débil?", "Uno real que no sea clave para el puesto. Di enseguida qué haces para mejorarlo."),
 ("¿Cómo priorizas cuando hay demasiadas tareas?", "Describe tu orden con una semana normal: qué miras primero y de qué avisas pronto."),
 ("Cuéntame un desacuerdo con un compañero.", "Muestra que entendiste sus razones y cómo se resolvió. Aquí no se trata de ganar."),
 ("¿Qué sueldo esperas?", "Mira ofertas antes y da una horquilla. Pregunta qué se incluye además del salario base."),
 ("¿Dónde te ves en dos o tres años?", "Habla de habilidades y tareas a las que quieres llegar y relaciónalas con el puesto."),
 ("¿Tienes preguntas para nosotros?", "Pregunta en qué notarán a los tres meses que vas bien y con quién trabajarás cada día.")]}

_U["fr"] = ["Pour aller plus loin", "Répondre chronométré", "Comment répondre", "Questions fréquentes", "Votre discours", "Collez tout le discours. Le texte reste dans votre navigateur.", "Débit", "Votre débit, mots par minute", "Mesurer mon débit", "Lisez ce passage à voix haute, puis appuyez sur « Terminé ».", "Terminé", "Minutes accordées", "Durée", "Mots", "Trop long : retirez environ {n} mots.", "Ça tient. Il vous reste {t}, soit environ {n} mots.", "Durée par paragraphe", "Ouvrir dans le téléprompteur", "Vitesse, mots par minute", "Taille des lettres", "Inverser pour un miroir", "Me filmer avec la caméra", "Lancer", "Pause", "Reprendre", "Fermer", "Télécharger l’enregistrement", "La caméra n’est pas disponible. Le téléprompteur fonctionne sans enregistrement.", "Reste {t}", "Espace : pause. Flèches haut et bas : vitesse. Échap : fermer.", "Liste des questions", "Une question par ligne", "Questions par sujet", "Minutes de préparation", "Tirer un sujet", "Sujet {n}", "Je sais", "À revoir", "Reste à apprendre : {n} sur {m}", "Recommencer", "Toutes les questions sont marquées comme apprises.", "Nombre minimal de questions : {n}.", "Imprimer les sujets", "Voir un exemple", "min", "s"]
P["fr"] = [
 ("Questions de soutenance", "Questions de soutenance de mémoire et de thèse : comment répondre", "12 questions que pose le jury en soutenance de mémoire ou de thèse, avec un conseil court pour chacune. Répondez tout de suite, chronomètre en main.", "Questions de soutenance de mémoire et de thèse", "Le jury interroge moins sur les détails que sur le sens : pourquoi, pourquoi ainsi, pour quel résultat. Préparez deux ou trois phrases par question.",
  [("Que faire si je ne connais pas la réponse ?", "Dites franchement que vous ne l’avez pas vérifié et comment on pourrait le faire. C’est mieux que d’inventer des chiffres."), ("Combien de temps doit durer une réponse ?", "Une minute suffit souvent : la réponse directe, puis une explication. Si le jury veut plus, il demandera.")]),
 ("Entretien d’embauche", "Questions d’entretien d’embauche et réponses : 12 exemples", "Questions courantes en entretien : parlez-moi de vous, défauts, salaire, motif de départ. Un conseil pour chacune et un entraînement chronométré.", "Questions d’entretien d’embauche et comment y répondre", "Elles reviennent dans presque tous les entretiens. Trouvez à l’avance un exemple à vous pour chacune, vous parlerez plus facilement.",
  [("Faut-il apprendre ses réponses par cœur ?", "Non, cela s’entend. Retenez les faits et l’ordre : ce qui s’est passé, ce que vous avez fait, comment cela a fini."), ("Et si je n’ai pas d’expérience ?", "Prenez vos études, vos stages, vos petits emplois, vos projets. L’important est de montrer ce que vous avez fait vous-même.")]),
 ("Durée du discours", "Durée d’un discours : combien de minutes pour mon texte ?", "Collez un texte et voyez combien de temps il prend à voix haute. Mesurez votre débit, la durée par paragraphe et le nombre de mots à retirer.", "Combien de temps durera votre discours ?", "Collez le texte et voyez aussitôt s’il tient dans le temps. Pour plus de précision, mesurez votre débit : cela prend moins d’une minute.",
  [("Combien de mots pour un discours de 5 minutes ?", "À un débit calme de 100 mots par minute, environ 500 ; à 130, environ 650. Votre propre débit donne un chiffre plus juste."), ("Les pauses et les diapositives sont-elles comptées ?", "Non, seulement la lecture à voix haute. Gardez une marge pour les pauses et les diapositives, par exemple un dixième du temps.")]),
 ("Téléprompteur", "Téléprompteur en ligne gratuit : vidéo et mode miroir", "Un téléprompteur dans le navigateur : vitesse en mots par minute, grandes lettres, mode miroir et enregistrement caméra. Sans inscription ni filigrane.", "Téléprompteur en ligne", "Collez votre texte et lisez en regardant l’écran. Vous pouvez vous filmer en même temps et télécharger la vidéo.",
  [("Où va l’enregistrement ?", "Nulle part : la vidéo est créée dans votre navigateur et reste sur votre appareil jusqu’au téléchargement."), ("À quoi sert le mode miroir ?", "À une vitre placée devant l’objectif : le reflet inverse les lettres, ce mode les remet à l’endroit.")]),
 ("Sujets d’examen", "Tirage au sort de questions d’examen : sujets pour l’oral", "Collez vos questions et tirez des sujets au hasard. Marquez ce que vous savez : le reste revient jusqu’à ce que ce soit appris. Impression possible.", "Tirer au sort ses sujets d’examen", "Collez vos questions et tirez un sujet comme à l’oral. Ce qui est su quitte le paquet, ce qui est difficile revient.",
  [("Ma liste est-elle enregistrée ?", "Oui, dans ce navigateur. Sur un autre appareil, il faudra la coller de nouveau."), ("Un enseignant peut-il s’en servir ?", "Oui. Choisissez le nombre de questions par sujet et imprimez tout le jeu. Elles sont réparties au hasard, sans répétition.")]),
]
Q["fr"] = {"defense": [
 ("Présentez brièvement l’objectif et le résultat principal de votre travail.", "Deux phrases : ce que vous cherchiez et ce que vous avez obtenu. Si vous avez un chiffre fort, donnez-le."),
 ("Pourquoi ce sujet est-il pertinent aujourd’hui ?", "Dites qui rencontre ce problème et ce qui a changé ces dernières années. Appuyez-vous sur une source de votre travail."),
 ("Qu’apporte votre travail de nouveau ?", "D’abord ce qu’on savait avant vous, puis ce que vous avez ajouté. Une différence nette vaut mieux que trois floues."),
 ("Pourquoi avez-vous choisi ces méthodes ?", "Comparez avec une autre méthode et expliquez pourquoi elle convenait moins."),
 ("Comment avez-vous choisi vos données ou vos participants ?", "Donnez la taille, la source, la période et qui a été écarté. Expliquez pourquoi."),
 ("Quelles sont les limites de votre étude ?", "Citez-en une ou deux réelles et leur effet sur les conclusions. Répondre « aucune » appelle d’autres questions."),
 ("Où vos résultats peuvent-ils servir ?", "Nommez un lieu précis et la personne qui s’en servirait, pas « diverses organisations »."),
 ("Comment savez-vous que le résultat n’est pas dû au hasard ?", "Décrivez la vérification : répétition, test statistique, comparaison avec d’autres données."),
 ("Sur quels travaux vous appuyez-vous, lesquels contestez-vous ?", "Deux ou trois auteurs suffisent. Dites ce que vous devez à chacun."),
 ("Qu’avez-vous fait vous-même dans ce travail ?", "Énumérez vos parties : collecte, calculs, conclusions. Citez l’aide reçue sans détour."),
 ("Que feriez-vous autrement si c’était à refaire ?", "Choisissez une décision et dites ce que vous avez compris ensuite. Ne dénigrez pas tout le travail."),
 ("Comment prolonger ce sujet ?", "Proposez une étape suivante qui découle de vos limites.")],
"interview": [
 ("Parlez-moi de vous.", "Une à deux minutes : ce que vous faites, un résultat, pourquoi ce poste vous attire. Pas toute votre vie."),
 ("De quel projet êtes-vous fier ? Quelle était votre part ?", "Situation, votre part, résultat. Dites « je » pour votre travail et « nous » pour celui de l’équipe."),
 ("Racontez une situation qui a mal tourné.", "Prenez une vraie erreur, dites comment vous l’avez corrigée et ce que vous faites autrement depuis."),
 ("Pourquoi quittez-vous votre poste actuel ?", "Parlez de ce que vous voulez ensuite, pas des défauts de votre chef."),
 ("Pourquoi voulez-vous travailler chez nous ?", "Citez une chose sur l’entreprise que vous avez vérifiée et reliez-la à votre expérience."),
 ("Quelle est votre principale qualité ?", "Une seule, avec un exemple où elle a servi."),
 ("Quel est votre principal défaut ?", "Un vrai, mais pas essentiel pour ce poste. Dites tout de suite ce que vous faites pour y remédier."),
 ("Comment fixez-vous vos priorités quand il y a trop à faire ?", "Décrivez votre ordre sur une semaine normale : ce que vous regardez d’abord, ce que vous signalez tôt."),
 ("Parlez d’un désaccord avec un collègue.", "Montrez que vous avez compris ses raisons et comment cela s’est réglé. Gagner n’est pas le sujet."),
 ("Quel salaire attendez-vous ?", "Regardez les annonces avant et donnez une fourchette. Demandez ce qui s’ajoute au salaire de base."),
 ("Où vous voyez-vous dans deux ou trois ans ?", "Parlez des compétences et des missions que vous visez et reliez-les à ce poste."),
 ("Avez-vous des questions ?", "Demandez à quoi on verra, au bout de trois mois, que tout va bien, et avec qui vous travaillerez chaque jour.")]}

_U["pt"] = ["Mais para se preparar", "Responder com cronômetro", "Como responder", "Perguntas frequentes", "Seu discurso", "Cole o discurso inteiro. O texto fica no seu navegador.", "Ritmo", "Seu ritmo, palavras por minuto", "Medir meu ritmo", "Leia este trecho em voz alta e toque em “Pronto”.", "Pronto", "Minutos que você tem", "Vai levar", "Palavras", "Longo demais: corte cerca de {n} palavras.", "Cabe no tempo. Sobram {t}, cerca de {n} palavras.", "Tempo por parágrafo", "Abrir no teleprompter", "Velocidade, palavras por minuto", "Tamanho da letra", "Inverter para espelho", "Gravar com a câmera", "Iniciar", "Pausar", "Continuar", "Fechar", "Baixar a gravação", "A câmera não está disponível. O teleprompter funciona sem gravar.", "Faltam {t}", "Espaço: pausa. Setas para cima e para baixo: velocidade. Esc: fechar.", "Lista de perguntas", "Uma pergunta por linha", "Perguntas por bilhete", "Minutos para se preparar", "Sortear bilhete", "Bilhete {n}", "Já sei", "Rever depois", "Falta aprender: {n} de {m}", "Recomeçar", "Todas as perguntas estão marcadas como aprendidas.", "Número mínimo de perguntas: {n}.", "Imprimir bilhetes", "Ver um exemplo", "min", "s"]
P["pt"] = [
 ("Perguntas da banca", "Perguntas da banca de TCC, mestrado e doutorado: como responder", "12 perguntas que a banca faz na defesa de TCC, dissertação ou tese, com uma dica curta para cada uma. Responda na hora, com cronômetro.", "Perguntas da banca na defesa de TCC e tese", "A banca pergunta menos sobre detalhes e mais sobre o sentido: por quê, por que assim, o que resultou. Prepare duas ou três frases para cada pergunta.",
  [("E se eu não souber a resposta?", "Diga com franqueza que não testou isso e conte como daria para testar. É melhor do que inventar números."), ("Quanto deve durar uma resposta?", "Um minuto costuma bastar: primeiro a resposta direta, depois uma explicação. Se a banca quiser mais, vai perguntar.")]),
 ("Entrevista de emprego", "Perguntas de entrevista de emprego e como responder: 12 exemplos", "Perguntas comuns em entrevistas: fale sobre você, pontos fracos, salário, por que vai sair. Cada uma com dica e treino com cronômetro.", "Perguntas de entrevista de emprego e como responder", "Elas aparecem em quase toda entrevista. Encontre antes um exemplo seu para cada uma e falar fica mais fácil.",
  [("Vale decorar as respostas?", "Não, dá para perceber. Guarde os fatos e a ordem: o que houve, o que você fez, como terminou."), ("E se eu não tiver experiência?", "Use os estudos, estágios, trabalhos temporários e projetos próprios. O que importa é mostrar o que você mesmo fez.")]),
 ("Tempo de fala", "Quanto tempo dura meu discurso? Calculadora de palavras em minutos", "Cole um texto e veja quanto tempo leva para falar. Meça seu ritmo, veja o tempo por parágrafo e quantas palavras cortar para caber no tempo.", "Quanto tempo vai durar seu discurso?", "Cole o texto e veja na hora se cabe no tempo. Para acertar mais, meça seu próprio ritmo: leva menos de um minuto.",
  [("Quantas palavras tem um discurso de 5 minutos?", "Num ritmo calmo de 100 palavras por minuto, cerca de 500; a 130, cerca de 650. Com o seu ritmo fica mais exato."), ("Pausas e slides entram na conta?", "Não, só a leitura em voz alta. Deixe uma folga para pausas e slides, por exemplo um décimo do tempo.")]),
 ("Teleprompter", "Teleprompter online grátis: grava vídeo e modo espelho", "Teleprompter no navegador: velocidade em palavras por minuto, letras grandes, modo espelho e gravação com a câmera. Sem cadastro nem marca d’água.", "Teleprompter online", "Cole o texto e leia olhando para a tela. Você pode se gravar ao mesmo tempo e baixar o vídeo.",
  [("Para onde vai a gravação?", "Para lugar nenhum: o vídeo é criado no navegador e fica no seu aparelho até você baixar."), ("Para que serve o modo espelho?", "Para um vidro na frente da lente: o reflexo inverte as letras e este modo as coloca de volta.")]),
 ("Bilhetes de prova", "Sorteador de perguntas de prova: bilhetes para prova oral", "Cole sua lista de perguntas e sorteie bilhetes. Marque o que já sabe: o resto volta até você aprender. Também dá para imprimir.", "Sorteio de perguntas de prova", "Cole as perguntas e sorteie um bilhete como na prova oral. O que você sabe sai do monte, o que é difícil volta.",
  [("Minha lista fica salva?", "Sim, neste navegador. Em outro aparelho será preciso colar de novo."), ("Serve para professores?", "Sim. Escolha quantas perguntas por bilhete e imprima o conjunto todo. Elas são distribuídas ao acaso, sem repetir.")]),
]
Q["pt"] = {"defense": [
 ("Resuma o objetivo e o principal resultado do seu trabalho.", "Duas frases: o que você queria descobrir e o que obteve. Se tiver um número forte, diga."),
 ("Por que este tema é relevante agora?", "Diga quem tem o problema e o que mudou nos últimos anos. Apoie-se em uma fonte do seu trabalho."),
 ("O que há de novo no seu trabalho?", "Primeiro o que já se sabia, depois o que você acrescentou. Uma diferença clara vale mais que três vagas."),
 ("Por que você escolheu esses métodos?", "Compare com outro método e explique por que ele servia menos."),
 ("Como você selecionou os dados ou participantes?", "Informe tamanho, fonte, período e quem ficou de fora. Explique o motivo."),
 ("Quais são as limitações do estudo?", "Cite uma ou duas reais e como afetam as conclusões. Dizer “nenhuma” só traz mais perguntas."),
 ("Onde seus resultados podem ser aplicados?", "Cite um lugar concreto e quem os usaria, não “diversas organizações”."),
 ("Como você sabe que o resultado não é acaso?", "Descreva a verificação: repetição, teste estatístico, comparação com dados de outros."),
 ("Em quais trabalhos você se apoia e de quais discorda?", "Dois ou três autores bastam. Diga o que aproveitou de cada um."),
 ("O que você fez pessoalmente?", "Liste suas partes: coleta, cálculos, conclusões. Reconheça a ajuda recebida."),
 ("O que faria diferente se começasse de novo?", "Escolha uma decisão e explique o que entendeu depois. Não critique o trabalho inteiro."),
 ("Como este tema pode continuar?", "Proponha um próximo passo que saia das suas limitações.")],
"interview": [
 ("Fale sobre você.", "Um ou dois minutos: o que faz hoje, um resultado, por que a vaga interessa. Não conte a vida toda."),
 ("Conte sobre um projeto de que se orgulha. O que você fez?", "Situação, sua parte, resultado. Diga “eu” para o que é seu e “nós” para o que é da equipe."),
 ("Conte uma situação em que algo deu errado.", "Escolha um erro real, diga como corrigiu e o que faz diferente hoje."),
 ("Por que está saindo do emprego atual?", "Fale do que você quer a seguir, não de como o chefe era ruim."),
 ("Por que quer trabalhar aqui?", "Cite algo sobre a empresa que você mesmo verificou e ligue à sua experiência."),
 ("Qual é seu ponto forte?", "Um só, com um exemplo em que ajudou."),
 ("Qual é seu ponto fraco?", "Um real, mas não essencial para a vaga. Diga logo o que faz a respeito."),
 ("Como você define prioridades quando há tarefas demais?", "Descreva sua ordem em uma semana comum: o que olha primeiro e do que avisa cedo."),
 ("Conte sobre um desentendimento com um colega.", "Mostre que entendeu as razões dele e como se resolveu. Vencer não é o ponto."),
 ("Qual é sua pretensão salarial?", "Veja vagas antes e dê uma faixa. Pergunte o que há além do salário-base."),
 ("Onde você se vê em dois ou três anos?", "Fale das habilidades e tarefas que quer alcançar e ligue à vaga."),
 ("Você tem perguntas para nós?", "Pergunte como saberão, em três meses, que você vai bem, e com quem vai trabalhar todos os dias.")]}

for _l, _v in _U.items():
    assert len(_v) == len(UK), (_l, len(_v), len(UK))
    assert len(P[_l]) == len(TOOLS) and all(len(p) == 6 for p in P[_l]) and all(len(Q[_l][k]) == 12 for k in ("defense", "interview")), _l
U = {l: dict(zip(UK, v)) for l, v in _U.items()}
