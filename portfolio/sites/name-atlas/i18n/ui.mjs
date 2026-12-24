// Onomia v2 interface strings. en is the reference; every other locale lives in i18n/ui/<loc>.json with the same
// keys (checked by tests: same paths, same {placeholders}). ui(loc) deep-merges the locale over en.
import { readFileSync, existsSync } from 'node:fs';

const en = {
  meta: { og: 'en_US' },
  site: { tagline: 'Global name intelligence', skip: 'Skip to content', lang: 'Language', menu: 'Menu', close: 'Close' },
  nav: { explore: 'Explore', map: 'Map', sound: 'Sound', trends: 'Trends', network: 'Network', compare: 'Compare', saved: 'Saved', discover: 'Discover' },
  search: {
    ph: 'Name, meaning, language or country', go: 'Search', modes: { name: 'Name', meaning: 'Meaning', language: 'Language', country: 'Country' },
    try: 'Try', none: 'No name matches “{q}”. Try another spelling or search by meaning.', loading: 'Loading names…', more: 'All results',
    hint: '↑↓ to move, Enter to open', result: '{n} names', noIndex: 'not a full profile yet',
  },
  home: {
    title: 'Onomia — names of the world: meaning, origin, sound and popularity',
    description: 'Explore {n} given names across 40 languages: meaning and origin with sources, the name in every writing system, pronunciation, official popularity by year and the map of notable bearers.',
    h1: 'A name is a whole world.',
    lead: 'Explore the meaning, sound, origin and history of names from everywhere.',
    stageNote: 'The same name in the writing systems where Wikidata records it.',
    play: 'Listen', pause: 'Stop', voice: 'Device voice, generated',
    stageFacts: { origin: 'Languages', peak: 'Peak in {cc}', bearers: 'Notable bearers' },
    disc: {
      h: 'Six ways in',
      meaning: 'By meaning', meaningS: 'Words from encyclopedic texts about names', words: ['God', 'light', 'victory', 'peace', 'gift', 'king', 'beloved', 'strong'],
      country: 'By country', countryS: 'Names carried by notable people of a country',
      sound: 'By sound', soundS: 'Endings, syllables, first letters',
      rare: 'Rare', rareS: 'Fewer than {n} births on record',
      popular: 'Popular', popularS: 'Most given in the latest official year',
      historical: 'Historical', historicalS: 'Names whose peak is before 1930',
    },
    mapH: 'Where a name lives', mapLead: 'Pick a name and see where notable people with it were citizens, and where official birth registers count it.',
    trendsH: 'A century in one line', trendsLead: 'Official births per 100,000 for each sex, year by year. Compare names and countries.',
    netH: 'Every name has relatives', netLead: 'Variants, forms in other languages and names that are often confused, linked from Wikidata.',
    soundH: 'Hear the difference', soundLead: 'One name, several languages: spelling, transcription where it is sourced, and a device voice to compare.',
    azH: 'Browse A–Z', open: 'Open',
  },
  g: { m: 'Male', f: 'Female', u: 'Unisex', fm: 'Female and male', mf: 'Female and male', mShort: 'm', fShort: 'f', uShort: 'u', fmShort: 'f·m', mfShort: 'f·m' },
  sex: { F: 'Girls', M: 'Boys' },
  prof: {
    title: '{name}: meaning, origin, pronunciation and popularity',
    description: '{name} — {gender} given name. {origin}Forms in other languages, pronunciation, official births by year{pop} and notable people named {name}.',
    descOrigin: 'Used in {lng}. ', descPop: ' ({cc})',
    forms: 'In other writing systems', ipa: 'Pronunciation', noIpa: 'No sourced transcription yet. The device voice can still read it.',
    meaning: 'Meaning and history', meaningSrc: 'From Wikipedia, “{title}”, CC BY-SA 4.0.', noMeaning: 'No encyclopedic article about this name in this language yet. Facts below come from Wikidata and official registers.',
    origin: 'Used in languages', script: 'Writing system', gender: 'Gender', native: 'Native spelling', unknown: 'not recorded',
    where: 'Where notable people named {name} come from', whereSrc: 'People with this given name in Wikidata, by citizenship. Not population statistics.',
    time: 'Births by year', timeSrc: 'Source: {src}, {y0}–{y1}.', noTime: 'No official births series for this name in the countries we cover (United States, Norway).',
    peak: 'Peak: {y} ({v} per 100,000 {sex})', latest: '{y}: {n} births',
    decades: 'Notable people by decade of birth',
    people: 'Notable people named {name}', variants: 'Variants and related names', confused: 'Often confused with',
    sources: 'Sources', save: 'Save', saved: 'Saved', compare: 'Compare', share: 'Share', copied: 'Link copied',
    faqWhat: 'What does the name {name} mean?', faqOrigin: 'In which languages is the name {name} used?', faqPop: 'How popular is the name {name}?',
    aPop: 'In {cc}, {name} peaked in {y} with {v} per 100,000 births of {sex}; in {y1} there were {n} births.',
    aOrigin: 'Wikidata lists {name} as a given name used in {lng}. Its etymology, where known, is in the encyclopedic text above.', aNoMeaning: 'Onomia shows meanings only from sourced encyclopedic text; for {name} it is not available in this language yet.',
    clientNote: 'This name has a short profile. Its data comes from Wikidata and official registers.',
    notFound: 'No name “{q}” in Onomia.',
  },
  map: {
    title: 'World name map: where names live', description: 'Interactive map of {n} names: notable people by citizenship from Wikidata and official birth registers by country.',
    h1: 'Name map', lead: 'Choose a name. Colours show how many notable people with it were citizens of each country (Wikidata). Countries with an official births register are marked.',
    pick: 'Name', layerB: 'Notable people', layerP: 'Official births', none: 'No data for {name} in this layer.', reg: 'Official register available',
    country: 'Country', people: '{n} notable people', src: 'Source: Wikidata (CC0), people with this given name and a citizenship; counted {y}.',
    zoomIn: 'Zoom in', zoomOut: 'Zoom out', reset: 'Reset', list: 'Countries', top: 'Top countries',
  },
  trends: {
    title: 'Name popularity over time: official births by year', description: 'Compare how often names were given each year in the United States (1880–2017) and Norway (1880–2017), from official registers.',
    h1: 'Name time machine', lead: 'Up to four names, one country, any period. Values are births per 100,000 of each sex, from official registers only.',
    country: 'Country', add: 'Add a name', remove: 'Remove {name}', range: 'Years', share: 'Per 100,000', count: 'Births', both: 'Both sexes', noData: '{name}: no official series in {cc}.',
    peak: 'peak {y}', src: 'Source', limits: 'Countries without a public historical register are not shown. Names with very few births per year are not published by the registers.',
  },
  network: {
    title: 'Name network: variants and relatives', description: 'Interactive graph of name variants, forms in other languages and confusable names from Wikidata.',
    h1: 'Name network', lead: 'Start from a name. Lines show variants recorded in Wikidata (solid) and names Wikidata marks as different but often confused (dashed). Drag, click to recentre, double-click to open.',
    legendV: 'Variant (Wikidata “said to be the same as”)', legendD: 'Different name, often confused', open: 'Open profile', empty: 'Wikidata records no variants for {name}.',
  },
  sound: {
    title: 'Name sound lab: pronunciation in different languages', description: 'Compare how a name is written and pronounced across languages: spelling per script, sourced IPA and a device voice.',
    h1: 'Sound lab', lead: 'Add names, pick languages, listen. Transcriptions shown are sourced from Wikidata; the voice is generated by your device and is only an approximation.',
    add: 'Add a name', lang: 'Voice language', play: 'Listen', ipa: 'IPA', ipaSrc: 'Wikidata', noIpa: 'not sourced', noVoice: 'Your device has no voice for this language.', generated: 'Generated voice',
    spelling: 'Spelling', script: 'Script',
  },
  disc: {
    title: 'Find a name: filters by language, sound, length and popularity', description: 'Search {n} names by gender, language, first and last letter, syllables, length, popularity and rarity, with a reason for every match.',
    h1: 'Discover names', lead: 'Every filter changes the list at once. Each result says why it matches.',
    gender: 'Gender', any: 'Any', origin: 'Language', first: 'Starts with', last: 'Ends with', syl: 'Syllables', len: 'Letters', pop: 'Popularity',
    popAny: 'Any', popTop: 'Popular (US or Norway, latest year)', popRare: 'Rare (fewer than 100 births ever)', popHist: 'Historical (peak before 1930)', popNone: 'No official data',
    country: 'Notable people from', sort: 'Sort', sortScore: 'Best documented', sortAz: 'A–Z', sortLen: 'Shortest',
    found: '{n} names', reset: 'Reset', more: 'Show more', why: { g: '{v}', o: 'language: {v}', f: 'starts with {v}', l: 'ends with {v}', s: '{v} syllables', n: '{v} letters', p: '{v}', c: 'notable people from {v}' },
    random: 'Surprise me', similar: 'Sounds like', similarPh: 'a name you like', empty: 'No names match all filters. Remove one.',
  },
  cmp: {
    title: 'Compare names side by side', description: 'Compare two or three names: meaning, origin, writing systems, pronunciation, official popularity and where notable bearers come from.',
    h1: 'Compare names', lead: 'Add up to three names. The link keeps your comparison so you can share it.',
    add: 'Add a name', clear: 'Clear', empty: 'Nothing to compare yet. Add names here or from any profile.', share: 'Share comparison',
    rows: { g: 'Gender', o: 'Languages', s: 'Scripts', i: 'IPA', p: 'Peak (official births)', b: 'Notable people', c: 'Top countries of bearers' },
  },
  savedP: {
    title: 'Your saved names and collections', description: 'Collections of names you saved on this device.',
    h1: 'Saved names', lead: 'Collections stay in this browser. Export them or share a link.',
    new: 'New collection', name: 'Collection name', def: 'My names', del: 'Delete collection', rename: 'Rename', export: 'Export', shareL: 'Share link', empty: 'No saved names yet. Use “Save” on any name.', remove: 'Remove', confirm: 'Delete this collection?',
  },
  lists: {
    names: 'Names A–Z', namesTitle: 'Names starting with {l}', namesDesc: '{n} documented names starting with {l}, with meaning, origin and popularity.',
    boys: 'Male names', girls: 'Female names', unisex: 'Unisex names',
    genderTitle: '{g}: meaning, origin and popularity', genderDesc: 'The {n} best-documented {g} in Onomia, with origin, writing systems and official popularity.',
    origins: 'Names by language', originsTitle: 'Given names by language', originsDesc: 'Given names grouped by the languages Wikidata records them in.',
    originTitle: '{lng} given names', originDesc: '{n} given names used in {lng}, with meaning, forms in other writing systems and popularity.',
    count: '{n} names', other: 'Other',
  },
  pages: {
    about: { t: 'About', h: 'About Onomia' }, methodology: { t: 'Sources and method', h: 'Sources and method' },
    privacy: { t: 'Privacy', h: 'Privacy' }, terms: { t: 'Terms', h: 'Terms of use' }, contact: { t: 'Contact', h: 'Contact' },
  },
  body: {
    about: '<p>Onomia is a free explorer of given names. It shows a name in every writing system Wikidata records, its pronunciation where a transcription is sourced, its meaning and history from Wikipedia, official births by year and where notable people with the name come from.</p><p>Onomia is made by Disserio and stays free thanks to advertising.</p>',
    methodology: '<h2>Names</h2><p>{n} given names come from Wikidata (CC0). Items with the same spelling are one record; other spellings are separate records linked as variants. We never generate spelling variations.</p><h2>Meaning</h2><p>Meanings and history are quoted from the lead of the Wikipedia article about the name in the page language (CC BY-SA 4.0), with a link. If there is no article in that language, the page says so.</p><h2>Popularity</h2><p>Only official birth registers count as popularity: the U.S. Social Security Administration and Statistics Norway, 1880–2017. Values are births per 100,000 children of the same sex in that year. Registers do not publish very rare names.</p><h2>Notable people and the map</h2><p>Counts of notable people come from Wikidata: people whose given name is this name, by citizenship and decade of birth. They show where the name appears in recorded history, not how common it is in a population.</p><h2>Pronunciation</h2><p>IPA is shown only where Wikidata has it ({ipa} names). The listen button uses your device voice, which is generated and approximate.</p>',
    privacy: '<p>Onomia needs no account. Saved names, collections and the compare list are kept only in your browser.</p><h2>Hosting</h2><p>Our host Cloudflare processes technical data such as IP addresses to deliver pages and stop abuse.</p>',
    terms: '<p>Onomia is provided free and as is. Meanings are quoted from Wikipedia under CC BY-SA 4.0; data from Wikidata is CC0; birth statistics belong to their publishers and are used under their licences.</p>',
    contact: '<p>Found a mistake? Write to <a href="mailto:info@soavtor.org">info@soavtor.org</a>.</p>',
  },
  foot: { tools: 'Tools', browse: 'Browse', about: 'Onomia', data: 'Data: Wikidata (CC0), Wikipedia (CC BY-SA 4.0), U.S. SSA, Statistics Norway, Natural Earth.' },
  common: { loading: 'Loading…', error: 'Could not load data. Check the connection and try again.', retry: 'Try again', jsNeeded: 'This tool needs JavaScript.', of: 'of', per100k: 'per 100,000', births: 'births', year: 'Year', all: 'All', show: 'Show', hide: 'Hide', home: 'Home' },
  nf: { title: 'Page not found', h1: 'This name is not on the map', body: 'The page you are looking for does not exist.', home: 'Back to Onomia' },
};

const ru = {
  meta: { og: 'ru_RU' },
  site: { tagline: 'Имена мира', skip: 'Перейти к содержанию', lang: 'Язык', menu: 'Меню', close: 'Закрыть' },
  nav: { explore: 'Обзор', map: 'Карта', sound: 'Звучание', trends: 'Тренды', network: 'Связи', compare: 'Сравнить', saved: 'Сохранённые', discover: 'Подбор' },
  search: {
    ph: 'Имя, значение, язык или страна', go: 'Найти', modes: { name: 'Имя', meaning: 'Значение', language: 'Язык', country: 'Страна' },
    try: 'Например', none: 'Имени «{q}» не нашлось. Попробуйте другое написание или поиск по значению.', loading: 'Загружаю имена…', more: 'Все результаты',
    hint: '↑↓ — выбор, Enter — открыть', result: 'Имён: {n}', noIndex: 'пока без полного профиля',
  },
  home: {
    title: 'Onomia — имена мира: значение, происхождение, звучание и популярность',
    description: 'Исследуйте {n} имён на 40 языках: значение и происхождение с источниками, имя во всех системах письма, произношение, официальная популярность по годам и карта известных носителей.',
    h1: 'Имя — это целый мир.',
    lead: 'Исследуй значения, звучание, происхождение и историю имён со всего мира.',
    stageNote: 'Одно имя в системах письма, где его записывает Wikidata.',
    play: 'Послушать', pause: 'Стоп', voice: 'Голос устройства, синтез',
    stageFacts: { origin: 'Языки', peak: 'Пик: {cc}', bearers: 'Известных носителей' },
    disc: {
      h: 'Шесть входов',
      meaning: 'По значению', meaningS: 'Слова из энциклопедических статей об именах', words: ['бог', 'свет', 'победа', 'мир', 'дар', 'царь', 'любовь', 'сила'],
      country: 'По стране', countryS: 'Имена известных людей страны',
      sound: 'По звучанию', soundS: 'Окончания, слоги, первые буквы',
      rare: 'Редкие', rareS: 'Меньше {n} рождений в реестрах',
      popular: 'Популярные', popularS: 'Чаще всего в последнем официальном году',
      historical: 'Исторические', historicalS: 'Пик популярности до 1930 года',
    },
    mapH: 'Где живёт имя', mapLead: 'Выберите имя и посмотрите, гражданами каких стран были известные люди с ним и где его учитывают официальные реестры рождений.',
    trendsH: 'Век в одной линии', trendsLead: 'Официальные рождения на 100 000 детей того же пола, год за годом. Сравнивайте имена и страны.',
    netH: 'У каждого имени есть родня', netLead: 'Варианты, формы в других языках и имена, которые часто путают, — по данным Wikidata.',
    soundH: 'Услышать разницу', soundLead: 'Одно имя на нескольких языках: написание, транскрипция там, где у неё есть источник, и голос устройства для сравнения.',
    azH: 'Имена от А до Я', open: 'Открыть',
  },
  g: { m: 'Мужское', f: 'Женское', u: 'Унисекс', fm: 'Женское и мужское', mf: 'Женское и мужское', mShort: 'м', fShort: 'ж', uShort: 'у', fmShort: 'ж·м', mfShort: 'ж·м' },
  sex: { F: 'Девочки', M: 'Мальчики' },
  prof: {
    title: '{name}: значение имени, происхождение, произношение и популярность',
    description: '{name} — {gender} имя. {origin}Формы в других языках, произношение, официальные рождения по годам{pop} и известные люди с именем {name}.',
    descOrigin: 'Используется в языках: {lng}. ', descPop: ' ({cc})',
    forms: 'В других системах письма', ipa: 'Произношение', noIpa: 'Транскрипции с источником пока нет. Голос устройства всё равно может прочитать имя.',
    meaning: 'Значение и история', meaningSrc: 'Из Википедии, статья «{title}», CC BY-SA 4.0.', noMeaning: 'Энциклопедической статьи об этом имени на этом языке пока нет. Факты ниже — из Wikidata и официальных реестров.',
    origin: 'Используется в языках', script: 'Система письма', gender: 'Род', native: 'Исконное написание', unknown: 'не указано',
    where: 'Откуда известные люди с именем {name}', whereSrc: 'Люди с этим личным именем в Wikidata по гражданству. Это не статистика населения.',
    time: 'Рождения по годам', timeSrc: 'Источник: {src}, {y0}–{y1}.', noTime: 'Для этого имени нет официального ряда рождений в странах, которые мы охватываем (США, Норвегия).',
    peak: 'Пик: {y} ({v} на 100 000, {sex})', latest: '{y}: рождений — {n}',
    decades: 'Известные люди по десятилетию рождения',
    people: 'Известные люди с именем {name}', variants: 'Варианты и родственные имена', confused: 'Часто путают с',
    sources: 'Источники', save: 'Сохранить', saved: 'Сохранено', compare: 'Сравнить', share: 'Поделиться', copied: 'Ссылка скопирована',
    faqWhat: 'Что означает имя {name}?', faqOrigin: 'В каких языках используется имя {name}?', faqPop: 'Насколько популярно имя {name}?',
    aPop: 'В стране «{cc}» пик имени {name} пришёлся на {y} год: {v} на 100 000 рождений ({sex}); в {y1} году рождений — {n}.',
    aOrigin: 'Wikidata указывает, что имя {name} используется в языках: {lng}. Происхождение имени, если оно известно, описано в энциклопедическом тексте выше.', aNoMeaning: 'Onomia показывает значения только из энциклопедических текстов с источником; для имени {name} на этом языке такого текста пока нет.',
    clientNote: 'У этого имени краткий профиль. Данные — из Wikidata и официальных реестров.',
    notFound: 'Имени «{q}» в Onomia нет.',
  },
  map: {
    title: 'Карта имён мира: где живут имена', description: 'Интерактивная карта {n} имён: известные люди по гражданству из Wikidata и официальные реестры рождений по странам.',
    h1: 'Карта имён', lead: 'Выберите имя. Цвет показывает, сколько известных людей с этим именем были гражданами каждой страны (Wikidata). Страны с официальным реестром рождений отмечены.',
    pick: 'Имя', layerB: 'Известные люди', layerP: 'Официальные рождения', none: 'Для имени {name} в этом слое нет данных.', reg: 'Есть официальный реестр',
    country: 'Страна', people: 'Известных людей: {n}', src: 'Источник: Wikidata (CC0), люди с этим личным именем и гражданством; подсчёт {y}.',
    zoomIn: 'Приблизить', zoomOut: 'Отдалить', reset: 'Сбросить', list: 'Страны', top: 'Главные страны',
  },
  trends: {
    title: 'Популярность имён по годам: официальные рождения', description: 'Сравните, как часто имена давали каждый год в США (1880–2017) и Норвегии (1880–2017), по официальным реестрам.',
    h1: 'Машина времени имён', lead: 'До четырёх имён, одна страна, любой период. Значения — рождения на 100 000 детей того же пола, только по официальным реестрам.',
    country: 'Страна', add: 'Добавить имя', remove: 'Убрать {name}', range: 'Годы', share: 'На 100 000', count: 'Рождения', both: 'Оба пола', noData: '{name}: нет официального ряда в стране «{cc}».',
    peak: 'пик {y}', src: 'Источник', limits: 'Страны без открытого исторического реестра не показаны. Очень редкие имена реестры не публикуют.',
  },
  network: {
    title: 'Сеть имён: варианты и родственные имена', description: 'Интерактивный граф вариантов имён, форм в других языках и похожих имён по данным Wikidata.',
    h1: 'Сеть имён', lead: 'Начните с имени. Сплошные линии — варианты по Wikidata, пунктир — имена, которые Wikidata считает разными, но их часто путают. Перетаскивайте, щелчок — в центр, двойной щелчок — открыть.',
    legendV: 'Вариант (Wikidata: «считается тем же»)', legendD: 'Другое имя, часто путают', open: 'Открыть профиль', empty: 'Для имени {name} Wikidata не указывает вариантов.',
  },
  sound: {
    title: 'Лаборатория звучания имён: произношение на разных языках', description: 'Сравните, как имя пишется и звучит в разных языках: написание по системам письма, транскрипция IPA с источником и голос устройства.',
    h1: 'Лаборатория звучания', lead: 'Добавьте имена, выберите языки и слушайте. Транскрипции взяты из Wikidata; голос синтезирует ваше устройство, звучание приблизительное.',
    add: 'Добавить имя', lang: 'Язык голоса', play: 'Послушать', ipa: 'IPA', ipaSrc: 'Wikidata', noIpa: 'нет источника', noVoice: 'На устройстве нет голоса для этого языка.', generated: 'Синтезированный голос',
    spelling: 'Написание', script: 'Письмо',
  },
  disc: {
    title: 'Подбор имени: фильтры по происхождению, звучанию, длине и популярности', description: 'Ищите среди {n} имён по полу, языку происхождения, первой и последней букве, слогам, длине, популярности и редкости — с объяснением каждого совпадения.',
    h1: 'Подбор имён', lead: 'Каждый фильтр сразу меняет список. У каждого результата видно, почему он подошёл.',
    gender: 'Пол', any: 'Любой', origin: 'Язык', first: 'Начинается на', last: 'Заканчивается на', syl: 'Слогов', len: 'Букв', pop: 'Популярность',
    popAny: 'Любая', popTop: 'Популярные (США или Норвегия, последний год)', popRare: 'Редкие (меньше 100 рождений за всё время)', popHist: 'Исторические (пик до 1930)', popNone: 'Нет официальных данных',
    country: 'Известные люди из', sort: 'Порядок', sortScore: 'Лучше изучены', sortAz: 'А–Я', sortLen: 'Короче',
    found: 'Имён: {n}', reset: 'Сбросить', more: 'Показать ещё', why: { g: '{v}', o: 'язык: {v}', f: 'начинается на {v}', l: 'заканчивается на {v}', s: 'слогов: {v}', n: 'букв: {v}', p: '{v}', c: 'известные люди из: {v}' },
    random: 'Случайное имя', similar: 'Звучит как', similarPh: 'имя, которое нравится', empty: 'Ни одно имя не подходит под все фильтры. Уберите один.',
  },
  cmp: {
    title: 'Сравнение имён', description: 'Сравните два-три имени: значение, происхождение, системы письма, произношение, официальную популярность и страны известных носителей.',
    h1: 'Сравнение имён', lead: 'Добавьте до трёх имён. Ссылка сохраняет сравнение, им можно поделиться.',
    add: 'Добавить имя', clear: 'Очистить', empty: 'Пока нечего сравнивать. Добавьте имена здесь или из любого профиля.', share: 'Поделиться сравнением',
    rows: { g: 'Род', o: 'Языки', s: 'Системы письма', i: 'IPA', p: 'Пик (официальные рождения)', b: 'Известные люди', c: 'Главные страны носителей' },
  },
  savedP: {
    title: 'Сохранённые имена и коллекции', description: 'Коллекции имён, сохранённые на этом устройстве.',
    h1: 'Сохранённые имена', lead: 'Коллекции хранятся в этом браузере. Их можно выгрузить или отправить ссылкой.',
    new: 'Новая коллекция', name: 'Название коллекции', def: 'Мои имена', del: 'Удалить коллекцию', rename: 'Переименовать', export: 'Выгрузить', shareL: 'Ссылка', empty: 'Сохранённых имён пока нет. Нажмите «Сохранить» на странице любого имени.', remove: 'Убрать', confirm: 'Удалить эту коллекцию?',
  },
  lists: {
    names: 'Имена от А до Я', namesTitle: 'Имена на букву {l}', namesDesc: '{n} изученных имён на букву {l}: значение, происхождение и популярность.',
    boys: 'Мужские имена', girls: 'Женские имена', unisex: 'Имена унисекс',
    genderTitle: '{g}: значение, происхождение и популярность', genderDesc: '{n} лучше всего изученных имён в разделе «{g}»: происхождение, системы письма и официальная популярность.',
    origins: 'Имена по языкам', originsTitle: 'Личные имена по языкам', originsDesc: 'Личные имена, сгруппированные по языкам, в которых их записывает Wikidata.',
    originTitle: 'Имена в языке: {lng}', originDesc: '{n} личных имён, которые используются в языке «{lng}»: значение, формы в других системах письма и популярность.',
    count: 'Имён: {n}', other: 'Другие',
  },
  pages: {
    about: { t: 'О проекте', h: 'Об Onomia' }, methodology: { t: 'Источники и метод', h: 'Источники и метод' },
    privacy: { t: 'Конфиденциальность', h: 'Конфиденциальность' }, terms: { t: 'Условия', h: 'Условия использования' }, contact: { t: 'Контакты', h: 'Контакты' },
  },
  body: {
    about: '<p>Onomia — бесплатный исследователь личных имён. Здесь имя показано во всех системах письма, которые записывает Wikidata, с произношением там, где у транскрипции есть источник, со значением и историей из Википедии, официальными рождениями по годам и странами, откуда известные люди с этим именем.</p><p>Onomia делает Disserio; сайт бесплатный благодаря рекламе.</p>',
    methodology: '<h2>Имена</h2><p>{n} личных имён взяты из Wikidata (CC0). Записи с одинаковым написанием объединены в одну; другие написания — отдельные записи, связанные как варианты. Мы не придумываем варианты написания.</p><h2>Значение</h2><p>Значение и история цитируются из вводной части статьи Википедии об имени на языке страницы (CC BY-SA 4.0), со ссылкой. Если статьи на этом языке нет, страница прямо об этом говорит.</p><h2>Популярность</h2><p>Популярностью считаются только официальные реестры рождений: Управление социального обеспечения США и Статистическое управление Норвегии, 1880–2017. Значения — рождения на 100 000 детей того же пола в этом году. Очень редкие имена реестры не публикуют.</p><h2>Известные люди и карта</h2><p>Числа известных людей — из Wikidata: люди, у которых это личное имя, по гражданству и десятилетию рождения. Они показывают, где имя встречается в записанной истории, а не насколько оно распространено среди населения.</p><h2>Произношение</h2><p>IPA показана только там, где она есть в Wikidata (имён: {ipa}). Кнопка «Послушать» использует голос вашего устройства — это синтез, звучание приблизительное.</p>',
    privacy: '<p>Onomia не требует регистрации. Сохранённые имена, коллекции и список сравнения хранятся только в вашем браузере.</p><h2>Хостинг</h2><p>Наш хостинг Cloudflare обрабатывает технические данные, например IP-адреса, чтобы доставлять страницы и защищать от злоупотреблений.</p>',
    terms: '<p>Onomia предоставляется бесплатно и «как есть». Значения цитируются из Википедии по лицензии CC BY-SA 4.0; данные Wikidata — CC0; статистика рождений принадлежит её издателям и используется по их лицензиям.</p>',
    contact: '<p>Нашли ошибку? Пишите на <a href="mailto:info@soavtor.org">info@soavtor.org</a>.</p>',
  },
  foot: { tools: 'Инструменты', browse: 'Разделы', about: 'Onomia', data: 'Данные: Wikidata (CC0), Википедия (CC BY-SA 4.0), SSA США, Статистическое управление Норвегии, Natural Earth.' },
  common: { loading: 'Загрузка…', error: 'Не удалось загрузить данные. Проверьте подключение и попробуйте ещё раз.', retry: 'Повторить', jsNeeded: 'Этому инструменту нужен JavaScript.', of: 'из', per100k: 'на 100 000', births: 'рождений', year: 'Год', all: 'Все', show: 'Показать', hide: 'Скрыть', home: 'Главная' },
  nf: { title: 'Страница не найдена', h1: 'Этого имени нет на карте', body: 'Такой страницы не существует.', home: 'На главную Onomia' },
};

const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);
export const deep = (a, b) => { const o = { ...a }; for (const [k, v] of Object.entries(b || {})) o[k] = isObj(v) && isObj(a[k]) ? deep(a[k], v) : v; return o; };
const LOC = { en, ru };
const dir = new URL('./ui/', import.meta.url);
// v3 strings (atlas redesign) live in i18n/v3/<loc>.json; missing keys fall back to English.
const v3dir = new URL('./v3/', import.meta.url);
const V3 = {};
const v3of = (loc) => { if (!(loc in V3)) V3[loc] = existsSync(new URL(`${loc}.json`, v3dir)) ? JSON.parse(readFileSync(new URL(`${loc}.json`, v3dir))) : null; return V3[loc]; };
const CACHE = {};
export function ui(loc) {
  if (CACHE[loc]) return CACHE[loc];
  if (!LOC[loc] && existsSync(new URL(`${loc}.json`, dir))) LOC[loc] = JSON.parse(readFileSync(new URL(`${loc}.json`, dir)));
  const base = loc === 'en' ? en : deep(en, LOC[loc] || {});
  const v3en = v3of('en'); const v3 = loc === 'en' ? v3en : deep(v3en, v3of(loc) || {});
  const out = { ...base, v3 };
  if (v3.meth) out.body = { ...base.body, methodology: v3.meth };
  if (v3.foot?.data) out.foot = { ...base.foot, data: v3.foot.data };
  return (CACHE[loc] = out);
}
export const hasV3 = (loc) => loc === 'en' || existsSync(new URL(`${loc}.json`, v3dir));
export const UI_EN = en;
export const hasUI = (loc) => loc === 'en' || loc === 'ru' || existsSync(new URL(`${loc}.json`, dir));
