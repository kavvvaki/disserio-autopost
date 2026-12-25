// SPEND IT ALL — the store. Prices are game prices in US dollars: rounded, illustrative, and labelled as such on the site.
// Each item: slug, category, price, English and Russian name and a one-line remark the receipt prints after buying.
const I = (slug, cat, price, en, ru) => ({ slug, cat, price, en: { n: en[0], j: en[1] }, ru: { n: ru[0], j: ru[1] } });

export const CATS = [
  { slug: 'home', en: 'Homes', ru: 'Жильё' }, { slug: 'wheels', en: 'Wheels', ru: 'Транспорт' }, { slug: 'basics', en: 'Life basics', ru: 'Самое необходимое' },
  { slug: 'health', en: 'Health', ru: 'Здоровье' }, { slug: 'learn', en: 'Education', ru: 'Образование' }, { slug: 'travel', en: 'Travel', ru: 'Путешествия' },
  { slug: 'luxury', en: 'Luxury', ru: 'Роскошь' }, { slug: 'absurd', en: 'Impossible goods', ru: 'Невозможные товары' }, { slug: 'fun', en: 'Experiences', ru: 'Впечатления' }, { slug: 'good', en: 'Do some good', ru: 'Доброе дело' },
];

export const ITEMS = [
  // homes
  I('studio-big-city', 'home', 650000, ['Studio in a big city (24 m²)', 'Congratulations: you can touch both walls at once.'], ['Студия в мегаполисе (24 м²)', 'Поздравляем: теперь можно дотянуться до обеих стен сразу.']),
  I('family-house-suburbs', 'home', 420000, ['Family house in the suburbs', 'Includes a lawn you will mow forever.'], ['Семейный дом в пригороде', 'В комплекте газон, который вы будете косить вечно.']),
  I('cabin-in-woods', 'home', 160000, ['Cabin in the woods', 'Wi-Fi not included. Bears included.'], ['Домик в лесу', 'Wi-Fi не входит. Медведи входят.']),
  I('one-year-rent-city', 'home', 36000, ['One year of rent in a big city', 'Your landlord sends a thank-you emoji.'], ['Год аренды в большом городе', 'Арендодатель прислал смайлик благодарности.']),
  I('penthouse-terrace', 'home', 4500000, ['Penthouse with a terrace', 'You looked at the price. The price looked back.'], ['Пентхаус с террасой', 'Вы посмотрели на цену. Цена посмотрела в ответ.']),
  I('parking-space', 'home', 85000, ['One parking space downtown', 'It is a rectangle. It costs like a house.'], ['Одно парковочное место в центре', 'Это прямоугольник. Стоит как дом.']),
  I('home-renovation', 'home', 60000, ['Renovation (estimated)', 'Final cost will be revealed later. Much later.'], ['Ремонт (по смете)', 'Итоговая стоимость будет раскрыта позже. Гораздо позже.']),
  I('furniture-set', 'home', 15000, ['Furniture for the whole flat', 'One leftover screw. Nobody knows from what.'], ['Мебель на всю квартиру', 'Остался один винтик. Никто не знает откуда.']),
  // wheels
  I('family-car', 'wheels', 38000, ['New family car', 'Loses 20% of its value as you read this.'], ['Новый семейный автомобиль', 'Потерял 20% стоимости, пока вы это читали.']),
  I('electric-car', 'wheels', 55000, ['Electric car', 'Now you know every charging station by name.'], ['Электромобиль', 'Теперь вы знаете каждую зарядку по имени.']),
  I('supercar', 'wheels', 320000, ['Supercar', 'Top speed 330 km/h. Traffic speed 7 km/h.'], ['Суперкар', 'Максимальная скорость 330 км/ч. В пробке — 7 км/ч.']),
  I('city-bike', 'wheels', 900, ['Good city bike', 'The most financially responsible thing on this receipt.'], ['Хороший городской велосипед', 'Самая финансово разумная покупка в этом чеке.']),
  I('car-insurance-10y', 'wheels', 18000, ['Ten years of car insurance', 'Price may rise if you look at it.'], ['Страховка авто на 10 лет', 'Цена может вырасти, если на неё посмотреть.']),
  I('private-jet-hour', 'wheels', 9000, ['One hour of private jet', 'You arrived 40 minutes earlier and felt it.'], ['Час на частном самолёте', 'Вы прилетели на 40 минут раньше и прочувствовали каждую.']),
  I('yacht', 'wheels', 2800000, ['Yacht', 'The two happiest days: buying it and selling it.'], ['Яхта', 'Два самых счастливых дня: когда купили и когда продали.']),
  I('helicopter', 'wheels', 1300000, ['Helicopter', 'Your neighbours have opinions.'], ['Вертолёт', 'У соседей появилось мнение.']),
  // basics
  I('groceries-1y', 'basics', 6500, ['Groceries for a year', 'Including 300 avocados you meant to eat.'], ['Продукты на год', 'Включая 300 авокадо, которые вы собирались съесть.']),
  I('coffee-every-day-1y', 'basics', 1800, ['A café coffee every day for a year', 'The reason you could not buy a house, according to the internet.'], ['Кофе в кофейне каждый день весь год', 'По мнению интернета — причина, по которой у вас нет квартиры.']),
  I('utilities-1y', 'basics', 4200, ['Utilities for a year', 'Electricity, water, heating and a surprise.'], ['Коммуналка на год', 'Свет, вода, отопление и сюрприз.']),
  I('phone-latest', 'basics', 1400, ['Latest phone', 'Exactly like last year’s, but more expensive.'], ['Новейший телефон', 'Как прошлогодний, только дороже.']),
  I('internet-10y', 'basics', 7200, ['Ten years of home internet', 'Router reboots included.'], ['Домашний интернет на 10 лет', 'Перезагрузки роутера включены.']),
  I('streaming-all-1y', 'basics', 1100, ['Every streaming service for a year', 'You will still watch the same show again.'], ['Все стриминги на год', 'Вы всё равно пересмотрите тот же сериал.']),
  I('clothes-1y', 'basics', 2500, ['Clothes for a year', 'You will wear the same three items.'], ['Одежда на год', 'Носить вы будете те же три вещи.']),
  I('wedding', 'basics', 35000, ['Wedding for 120 guests', '40 of them you met today.'], ['Свадьба на 120 гостей', '40 из них вы видите впервые.']),
  I('raising-child-18y', 'basics', 310000, ['Raising a child to 18', 'Priceless. Also, this price.'], ['Вырастить ребёнка до 18 лет', 'Бесценно. А ещё вот столько.']),
  I('dog-lifetime', 'basics', 25000, ['A dog, for its whole life', 'Best purchase of the day. Not negotiable.'], ['Собака на всю её жизнь', 'Лучшая покупка дня. Не обсуждается.']),
  // health
  I('health-insurance-1y', 'health', 8500, ['Health insurance for a year', 'Deductible sold separately.'], ['Медицинская страховка на год', 'Франшиза продаётся отдельно.']),
  I('dental-crown', 'health', 1500, ['One dental crown', 'Your tooth is now worth more than your phone.'], ['Одна зубная коронка', 'Теперь ваш зуб стоит дороже телефона.']),
  I('therapy-1y', 'health', 7800, ['A year of therapy', 'Mostly about money.'], ['Год у психотерапевта', 'В основном о деньгах.']),
  I('gym-1y-used', 'health', 900, ['Gym membership, actually used', 'Rarest item in the store.'], ['Абонемент в зал, которым пользуются', 'Самый редкий товар в магазине.']),
  I('ambulance-ride', 'health', 1300, ['One ambulance ride', 'In some countries this is a joke. In some, a receipt.'], ['Одна поездка на скорой', 'В одних странах это шутка. В других — чек.']),
  I('eight-hours-sleep-1y', 'health', 0, ['Eight hours of sleep every night', 'Free. Somehow still unaffordable.'], ['Восемь часов сна каждую ночь', 'Бесплатно. И всё равно недоступно.']),
  // learn
  I('university-degree', 'learn', 160000, ['University degree (4 years)', 'Comes with a loan that will outlive the diploma frame.'], ['Высшее образование (4 года)', 'В комплекте кредит, который переживёт рамку для диплома.']),
  I('online-course', 'learn', 300, ['Online course you will finish', 'Completion: 12%.'], ['Онлайн-курс, который вы закончите', 'Прогресс: 12%.']),
  I('language-lessons-1y', 'learn', 3000, ['A year of language lessons', 'You can now order coffee confidently.'], ['Год уроков иностранного языка', 'Теперь вы уверенно заказываете кофе.']),
  I('private-school-1y', 'learn', 30000, ['One year of private school', 'The uniform alone could be its own category.'], ['Год частной школы', 'Одна форма тянет на отдельную категорию.']),
  I('mba', 'learn', 150000, ['MBA', 'You now say “synergy” with a straight face.'], ['MBA', 'Теперь вы говорите «синергия» без улыбки.']),
  // travel
  I('beach-week', 'travel', 3500, ['A week on a beach', 'You checked work email on day two.'], ['Неделя на пляже', 'На второй день вы проверили рабочую почту.']),
  I('world-trip-1y', 'travel', 60000, ['A year travelling the world', 'Your plants did not make it.'], ['Год путешествий по миру', 'Ваши растения не дождались.']),
  I('first-class-flight', 'travel', 12000, ['First-class flight around the world', 'The seat becomes a bed. The bed becomes a story.'], ['Перелёт первым классом вокруг света', 'Кресло превращается в кровать, кровать — в историю.']),
  I('space-tourist-seat', 'travel', 450000, ['Seat on a space tourism flight', 'Eleven minutes. Lifetime of mentioning it.'], ['Место в космическом туре', 'Одиннадцать минут. И всю жизнь об этом рассказывать.']),
  I('weekend-city-break', 'travel', 1200, ['Weekend city break', 'Twelve museums, one croissant, zero rest.'], ['Выходные в другом городе', 'Двенадцать музеев, один круассан, ноль отдыха.']),
  // luxury
  I('luxury-watch', 'luxury', 45000, ['Luxury watch', 'Tells the same time as your phone, louder.'], ['Люксовые часы', 'Показывают то же время, что и телефон, только громче.']),
  I('designer-handbag', 'luxury', 12000, ['Designer handbag', 'Holds one phone and an attitude.'], ['Дизайнерская сумка', 'Вмещает один телефон и характер.']),
  I('diamond-ring', 'luxury', 25000, ['Diamond ring', 'Forever. Like the payments.'], ['Кольцо с бриллиантом', 'Навсегда. Как и платежи.']),
  I('private-island-weekend', 'luxury', 90000, ['Private island for a weekend', 'You were bored by Saturday afternoon.'], ['Частный остров на выходные', 'К вечеру субботы вам стало скучно.']),
  I('golden-toilet', 'luxury', 120000, ['Gold-plated toilet', 'The most honest summary of luxury.'], ['Позолоченный унитаз', 'Самое честное определение роскоши.']),
  I('celebrity-birthday-video', 'luxury', 1500, ['Birthday video from a celebrity', 'They said your name almost right.'], ['Видеопоздравление от знаменитости', 'Ваше имя произнесли почти правильно.']),
  I('art-painting', 'luxury', 250000, ['Painting by a famous artist', 'It is a square. It is blue. It is yours.'], ['Картина известного художника', 'Это квадрат. Он синий. Он ваш.']),
  I('vintage-wine-case', 'luxury', 30000, ['Case of vintage wine', 'Tastes like grapes and decisions.'], ['Ящик коллекционного вина', 'На вкус как виноград и принятые решения.']),
  // impossible goods
  I('right-to-sleep', 'absurd', 4999, ['The Right to Sleep Peacefully', 'Valid until the next notification.'], ['Право на спокойный сон', 'Действует до следующего уведомления.']),
  I('no-boss-subscription', 'absurd', 2999, ['Subscription to Not Having a Boss (monthly)', 'Cancel any time, return to the boss.'], ['Подписка «Без начальника» (месяц)', 'Отмена в любой момент с возвратом к начальнику.']),
  I('month-no-bills', 'absurd', 6000, ['A Month Without Unexpected Bills', 'Sold out every month since 1973.'], ['Месяц без неожиданных счетов', 'Распродан каждый месяц с 1973 года.']),
  I('inbox-zero', 'absurd', 950, ['Permanent Inbox Zero', 'Lasted four minutes.'], ['Вечный «ноль писем»', 'Продержался четыре минуты.']),
  I('weekend-extension', 'absurd', 7500, ['Third Day of the Weekend', 'Installed on Sunday evening, removed on Monday morning.'], ['Третий день выходных', 'Устанавливается в воскресенье вечером, удаляется в понедельник утром.']),
  I('reply-from-landlord', 'absurd', 400, ['Same-Day Reply From Your Landlord', 'Limited edition. Possibly mythical.'], ['Ответ арендодателя в тот же день', 'Лимитированная серия. Возможно, мифическая.']),
  I('quiet-neighbours', 'absurd', 3200, ['Quiet Neighbours (1 year)', 'The drill was delivered anyway.'], ['Тихие соседи (на год)', 'Перфоратор всё равно привезли.']),
  I('confidence-pack', 'absurd', 1999, ['Confidence to Say “No” in Meetings', 'Side effect: a meeting about your tone.'], ['Уверенность сказать «нет» на совещании', 'Побочный эффект: совещание о вашем тоне.']),
  I('free-time-bundle', 'absurd', 8900, ['Free Time Bundle (10 hours)', 'You spent it scrolling.'], ['Пакет свободного времени (10 часов)', 'Потратили на ленту.']),
  I('financial-freedom', 'absurd', 999999, ['Financial Freedom', 'Costs exactly what you have. Funny how that works.'], ['Финансовая свобода', 'Стоит ровно столько, сколько у вас есть. Забавно, правда?']),
  // experiences
  I('concert-front-row', 'fun', 2500, ['Front-row concert ticket', 'You filmed it and watched it on your phone.'], ['Билет в первый ряд на концерт', 'Вы сняли его и смотрели на телефоне.']),
  I('michelin-dinner', 'fun', 900, ['Dinner for two at a famous restaurant', 'Seven courses. Each one a sculpture. Went for a burger after.'], ['Ужин на двоих в знаменитом ресторане', 'Семь блюд, каждое — скульптура. Потом пошли за бургером.']),
  I('surprise-party', 'fun', 5000, ['Surprise party for a friend', 'They knew. They acted.'], ['Вечеринка-сюрприз для друга', 'Он знал. Но сыграл.']),
  I('skydive', 'fun', 350, ['Skydiving jump', 'Fastest 60 seconds of your life. Unlike the queue.'], ['Прыжок с парашютом', 'Самые быстрые 60 секунд жизни. В отличие от очереди.']),
  I('cooking-class', 'fun', 200, ['Cooking class', 'You still order delivery, but with judgement.'], ['Кулинарный мастер-класс', 'Доставку вы заказываете по-прежнему, но с осуждением.']),
  I('football-club', 'fun', 999000, ['A small football club', 'You own a club. The club owns your weekends.'], ['Небольшой футбольный клуб', 'Вы владеете клубом. Клуб владеет вашими выходными.']),
  // good
  I('plant-trees', 'good', 1000, ['Plant 1,000 trees', 'The planet says thanks. Quietly. Over decades.'], ['Посадить 1000 деревьев', 'Планета говорит спасибо. Тихо. Десятилетиями.']),
  I('pay-off-friend-debt', 'good', 15000, ['Pay off a friend’s student loan', 'You are now the main character of their story.'], ['Закрыть другу кредит на учёбу', 'Теперь вы главный герой его истории.']),
  I('animal-shelter-1y', 'good', 20000, ['Fund an animal shelter for a year', 'Forty dogs think you are the best.'], ['Год содержания приюта для животных', 'Сорок собак считают вас лучшим человеком.']),
  I('scholarship', 'good', 25000, ['A scholarship for a student', 'An investment with no dividends and all the returns.'], ['Стипендия для студента', 'Инвестиция без дивидендов, но с отдачей.']),
  I('tip-everyone', 'good', 5000, ['Tip every waiter you meet this year, generously', 'Your coffee now comes with a smile and extra foam.'], ['Щедрые чаевые всем официантам за год', 'Кофе теперь приносят с улыбкой и двойной пенкой.']),
];

// Remarks the wallet makes as the money goes down (at % of money left).
export const MILESTONES = [
  { left: 0.9, en: 'Still a millionaire. Technically.', ru: 'Всё ещё миллионер. Формально.' },
  { left: 0.75, en: 'Your financial advisor has started breathing loudly.', ru: 'Ваш финансовый консультант начал тяжело дышать.' },
  { left: 0.5, en: 'Half a million left. Relatives have remembered your birthday.', ru: 'Осталось полмиллиона. Родственники вспомнили про ваш день рождения.' },
  { left: 0.25, en: 'A quarter left. The yacht people stopped calling.', ru: 'Осталась четверть. Продавцы яхт перестали звонить.' },
  { left: 0.1, en: 'Ten percent left. You compare cereal prices now.', ru: 'Осталось десять процентов. Теперь вы сравниваете цены на хлопья.' },
  { left: 0.01, en: 'Under 1%. Welcome back to normal life.', ru: 'Меньше 1%. С возвращением в обычную жизнь.' },
  { left: 0, en: 'You spent it all. Congratulations?', ru: 'Вы потратили всё. Поздравляем?' },
];

// "Live on a million": yearly costs per lifestyle, game numbers.
export const LIFESTYLES = [
  { k: 'frugal', y: 28000, en: ['Modest', 'Small flat, cooking at home, holidays at your parents’.'], ru: ['Скромно', 'Небольшая квартира, готовка дома, отпуск у родителей.'] },
  { k: 'normal', y: 52000, en: ['Normal', 'Rent, a car, one trip a year, occasional regrets.'], ru: ['Нормально', 'Аренда, машина, одна поездка в год, иногда сожаления.'] },
  { k: 'comfy', y: 95000, en: ['Comfortable', 'Nice flat downtown, restaurants on Fridays, two trips a year.'], ru: ['Комфортно', 'Хорошая квартира в центре, рестораны по пятницам, две поездки в год.'] },
  { k: 'lavish', y: 240000, en: ['Lavish', 'Penthouse rent, business class, a personal trainer who judges you.'], ru: ['Роскошно', 'Аренда пентхауса, бизнес-класс и личный тренер, который вас осуждает.'] },
];

// The goods of one language in one object (what translators get), and the way back: a translated object becomes ITEMS[…][language].
export const goods = (l) => ({ cats: Object.fromEntries(CATS.map((c) => [c.slug, c[l]])), items: Object.fromEntries(ITEMS.map((i) => [i.slug, i[l]])), miles: MILESTONES.map((m) => m[l]), life: Object.fromEntries(LIFESTYLES.map((s) => [s.k, s[l]])) });
export function addGoods(l, g) { for (const c of CATS) c[l] = g.cats[c.slug]; for (const i of ITEMS) i[l] = g.items[i.slug]; MILESTONES.forEach((m, k) => { m[l] = g.miles[k]; }); for (const s of LIFESTYLES) s[l] = g.life[s.k]; }
