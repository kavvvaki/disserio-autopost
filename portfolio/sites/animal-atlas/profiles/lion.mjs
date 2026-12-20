// Editorial profile: Lion (Panthera leo, Wikidata Q140).
// Every number below comes from a numbered source in `refs`; nothing is estimated.
export default {
  id: 140,
  slug: 'lion',
  media: {
    // Self-hosted WebP derivatives of Wikimedia Commons photos (resized, colour-graded; hero background separated from the subject).
    hero: { file: '002 The lion king Snyggve in the Serengeti National Park Photo by Giles Laurent.jpg', author: 'Giles Laurent', license: 'CC BY-SA 4.0', place: 'Serengeti National Park, Tanzania' },
    photos: [
      { key: 'pride', file: 'Lions Family Portrait Masai Mara.jpg', author: 'Benh LIEU SONG', license: 'CC BY-SA 3.0', w: 1280, h: 853, place: 'Masai Mara, Kenya' },
      { key: 'appearance', file: '020 The lion king Snyggve in the Serengeti National Park Photo by Giles Laurent.jpg', author: 'Giles Laurent', license: 'CC BY-SA 4.0', w: 1280, h: 854, place: 'Serengeti, Tanzania' },
      { key: 'roar', file: 'Lion (Panthera leo) old male Chobe.jpg', author: 'Charles J. Sharp', license: 'CC BY-SA 4.0', w: 1280, h: 853, place: 'Chobe National Park, Botswana' },
      { key: 'hunt', file: 'Leones (Panthera leo) deborando un búfalo africano negro (Syncerus caffer caffer), parque nacional de Chobe, Botsuana, 2018-07-28, DD 94-96 PAN.jpg', author: 'Diego Delso', license: 'CC BY-SA 4.0', w: 1280, h: 438, place: 'Chobe National Park, Botswana' },
      { key: 'cub', file: 'Kalahari lion (Panthera leo) male cub 4 months.jpg', author: 'Charles J. Sharp', license: 'CC BY-SA 4.0', w: 1232, h: 1280, place: 'Tswalu Kalahari Reserve, South Africa' },
      { key: 'lioness', file: '048 Lioness during golden hour of the morning at Queen Elizabeth National Park Photo by Giles Laurent.jpg', author: 'Giles Laurent', license: 'CC BY-SA 4.0', w: 1280, h: 853, place: 'Queen Elizabeth National Park, Uganda' },
      { key: 'tree', file: 'Tree-climbing lions (Panthera leo).jpg', author: 'Charles J. Sharp', license: 'CC BY-SA 4.0', w: 1280, h: 829, place: 'Ishasha, Queen Elizabeth National Park, Uganda' },
      { key: 'cub-etosha', file: 'Lion (Panthera leo) male and cub Etosha.jpg', author: 'Charles J. Sharp', license: 'CC BY-SA 4.0', w: 1280, h: 848, place: 'Etosha National Park, Namibia' },
      { key: 'lionesses', file: 'Lionesses Scratching Tree Cubs Luangwa Jul23 A7C 06340.jpg', author: 'Timothy A. Gonsalves', license: 'CC BY-SA 4.0', w: 1280, h: 1280, place: 'South Luangwa, Zambia' },
      { key: 'asiatic', file: 'Asiatic lion 03.jpg', author: 'Bernard Gagnon', license: 'CC BY-SA 3.0', w: 1280, h: 824, place: 'Gir Forest National Park, India' },
      { key: 'yawn', file: 'Panthera leo yawn (Kgalagadi, 2012).jpg', author: 'Yathin S Krishnappa', license: 'CC BY-SA 3.0', w: 1280, h: 853, place: 'Kgalagadi Transfrontier Park' },
      { key: 'portrait', file: '011 The lion king Tryggve in the Serengeti National Park Photo by Giles Laurent.jpg', author: 'Giles Laurent', license: 'CC BY-SA 4.0', w: 1024, h: 1280, place: 'Serengeti, Tanzania' },
    ],
  },
  ladder: [['kingdom', 'Animalia'], ['phylum', 'Chordata'], ['class', 'Mammalia'], ['order', 'Carnivora'], ['family', 'Felidae'], ['genus', 'Panthera'], ['species', 'Panthera leo']],
  // [min, max] ranges by sex; units: kg, cm, years, km/h. ref = index in refs (1-based).
  measures: {
    weight: { unit: 'kg', scale: [0, 250], female: [110, 143.5], male: [160, 225], marks: [{ v: 126, k: 'wdFemale' }, { v: 188, k: 'wdMale' }], human: 70, ref: [1, 2] },
    length: { unit: 'cm', scale: [0, 320], female: [160, 184], male: [184, 208], tailF: [72, 89.5], tailM: [82.5, 93.5], human: 170, ref: [1] },
    lifespan: { unit: 'yr', scale: [0, 25], wild: [12, 17], captive: [20, 22], ref: [1] },
    speed: { unit: 'kmh', scale: [0, 80], typical: [48, 59], record: 74.1, human: 44.72, ref: [1, 6] },
  },
  facts: [
    { v: '20', unit: 'h', k: 'rest', ref: 1 },
    { v: '8', unit: 'km', k: 'roar', ref: 1 },
    { v: '~15', unit: '', k: 'pride', ref: 1 },
    { v: '~110', unit: 'd', k: 'gestation', ref: 1 },
    { v: '1–4', unit: '', k: 'litter', ref: 1 },
    { v: '43', unit: '%', k: 'decline', ref: 1 },
  ],
  range: {
    // Present: Wikidata Q140, property P9714 (taxon range). Former: places named in the Wikipedia article "Lion".
    present: ['KE', 'ET', 'GH', 'ZA', 'TD', 'IN', 'ML', 'AO', 'TZ', 'CF', 'ZM', 'ZW', 'SS', 'BJ', 'BW', 'BF', 'CG', 'CD', 'GN', 'GW', 'CI', 'CM', 'MW', 'MZ', 'NA', 'NE', 'NG', 'UG', 'SN', 'SO', 'SD'],
    former: { MA: 'na1960', DZ: 'na1960', TN: 'na1960', LY: 'na1960', EG: 'na1960', GR: 'gr100', HU: 'hu', UA: 'ua', GE: 'cauc', AM: 'cauc', AZ: 'cauc', IL: 'levant', PS: 'levant', LB: 'levant', SY: 'levant', JO: 'levant', TR: 'tr19', IR: 'ir1942', PK: 'pk' },
    focus: { world: [[-20, -38], [100, 48]], africa: [[-20, -36], [52, 30]], india: [[66, 18], [76, 26]] },
  },
  refs: [
    { t: 'Wikipedia — “Lion” (and the studies it cites)', u: 'https://en.wikipedia.org/wiki/Lion' },
    { t: 'Wikidata — Panthera leo (Q140): mass with sex and life-stage qualifiers, taxon range', u: 'https://www.wikidata.org/wiki/Q140' },
    { t: 'IUCN Red List — Panthera leo (Vulnerable)', u: 'https://www.iucnredlist.org/species/15951/115130419' },
    { t: 'GBIF — Panthera leo occurrence records', u: 'https://www.gbif.org/species/5219404' },
    { t: 'Natural Earth — Admin 0 countries 1:50m (public domain)', u: 'https://www.naturalearthdata.com/' },
    { t: 'World Athletics — 100 m world record, Berlin 2009 (human sprint reference)', u: 'https://worldathletics.org/' },
  ],
  text: {
    en: {
      lede: 'The only big cat that lives in groups — a pride hunter of open grasslands, now Vulnerable across its shrinking African range and a single Indian forest.',
      alt: { hero: 'Male lion with a wind-blown mane standing in dry grass', pride: 'Three lions of one pride resting together', appearance: 'Adult male lion lying on a granite rock', roar: 'Old male lion calling in green grassland', hunt: 'Pride of lions feeding on an African buffalo', cub: 'Four-month-old lion cub after feeding', lioness: 'Lioness resting in grass in golden morning light', tree: 'Lions resting in the branches of a fig tree', 'cub-etosha': 'Male lion with a cub at a waterhole', lionesses: 'Two lionesses scratching a tree while cubs watch', asiatic: 'Asiatic lion in Gir forest', yawn: 'Male lion yawning, showing its canines', portrait: 'Portrait of a wild male lion' },
      chapters: {
        overview: ['Overview', '<p>The lion (<i>Panthera leo</i>) is a large cat of the genus <i>Panthera</i>, native to Africa and India. It is the most social of all cats: females and their young live in prides, while adult males defend them alone or in coalitions.</p><p>Two subspecies are recognised since 2017: <i>P. l. leo</i>, which includes the Asiatic lion and the lions of West and northern Central Africa, and <i>P. l. melanochaita</i> of East and Southern Africa.<sup>1</sup></p>'],
        appearance: ['Appearance', '<p>A muscular, broad-chested cat with a short, rounded head, round ears and a dark, hairy tuft at the tip of the tail. Males are markedly larger than females and grow a mane that frames the head and neck; it starts in adolescence and reaches full size at about four years.<sup>1</sup></p><p>Head-and-body length is 160–184 cm in females and 184–208 cm in males, plus a tail of 72–94 cm.<sup>1</sup></p>'],
        behaviour: ['Behaviour', '<p>Lions spend about 20 hours a day resting. Activity peaks after dusk, and most hunting happens in darkness or before dawn. A pride averages about 15 animals; the largest recorded had about 30.<sup>1</sup></p><p>The roar marks territory and keeps the pride in contact. It is mostly heard at night and carries up to 8 km.<sup>1</sup></p>'],
        diet: ['Diet', '<p>Lions take mainly medium to large hoofed mammals: blue wildebeest, plains zebra, African buffalo, gemsbok, giraffe and warthog; in India, chital and sambar deer. Adult elephants, rhinos and hippos are usually avoided.<sup>1</sup></p><p>Females do most of the hunting, often as a coordinated group. An adult female needs about 5 kg of meat a day and a male about 7 kg; a single meal can reach 30 kg. Scavenging also makes up a large part of the diet.<sup>1</sup></p>'],
        reproduction: ['Reproduction', '<p>Gestation lasts about 110 days and a litter has one to four cubs. Lionesses usually breed by four years of age and cubs are weaned at six to seven months.<sup>1</sup></p><p>Males mature at about three years and may challenge for a pride at four to five. A new coalition often kills the cubs of its predecessors.<sup>1</sup></p>'],
        habitat: ['Habitat', '<p>Grasslands, savannahs, shrublands and open woodland; lions rarely enter closed forest. They have been recorded up to 3,600 m on Mount Elgon.<sup>1</sup></p><p>The Asiatic lion survives only in and around Gir National Park in Gujarat, western India, in dry deciduous forest and scrub.<sup>1</sup></p>'],
      },
      facts: { rest: 'hours a day spent resting', roar: 'distance a roar can carry', pride: 'lions in an average pride', gestation: 'days of gestation', litter: 'cubs in a litter', decline: 'decline of African lions since the early 1990s' },
      range: { na1960: 'Extinct in North Africa in the 1960s', gr100: 'Extirpated in Greece by AD 100', hu: 'Present until about 3,200 years ago', ua: 'Present until about 2,000 years ago', cauc: 'Caucasus: present until the 10th century', levant: 'Levant: present until the Middle Ages', tr19: 'Extirpated in most of Turkey by the late 19th century', ir1942: 'Last lion seen in 1942, near Dezful', pk: 'Former range (Sindh and Punjab)' },
      faq: [
        ['How big is a lion?', 'Males weigh about 160–225 kg and females 110–144 kg. Head-and-body length is 184–208 cm in males and 160–184 cm in females, without the tail.'],
        ['How fast can a lion run?', 'Typical sprints reach 48–59 km/h. A 2018 study recorded a top speed of 74.1 km/h.'],
        ['How long do lions live?', 'Usually 12–17 years in the wild; in captivity they can live more than 20 years.'],
        ['Where do lions live today?', 'In sub-Saharan Africa and, as the Asiatic lion, only in and around Gir National Park in western India.'],
        ['Is the lion endangered?', 'The IUCN lists the lion as Vulnerable. African populations fell by about 43% since the early 1990s; the West African population and the Asiatic lion are each assessed as more threatened.'],
      ],
    },
    ru: {
      lede: 'Единственная большая кошка, живущая группами: охотник открытых саванн. Сегодня — уязвимый вид в сужающемся африканском ареале и в одном индийском лесу.',
      alt: { hero: 'Самец льва с развевающейся гривой в сухой траве', pride: 'Три льва одного прайда отдыхают вместе', appearance: 'Взрослый самец лежит на гранитной скале', roar: 'Старый самец рычит в зелёной траве', hunt: 'Прайд львов поедает африканского буйвола', cub: 'Четырёхмесячный львёнок после кормления', lioness: 'Львица отдыхает в траве в утреннем свете', tree: 'Львы отдыхают на ветвях фикуса', 'cub-etosha': 'Самец льва с детёнышем у водопоя', lionesses: 'Две львицы точат когти о дерево, львята наблюдают', asiatic: 'Азиатский лев в лесу Гир', yawn: 'Зевающий самец льва показывает клыки', portrait: 'Портрет дикого самца льва' },
      chapters: {
        overview: ['Обзор', '<p>Лев (<i>Panthera leo</i>) — крупная кошка рода <i>Panthera</i>, обитающая в Африке и Индии. Это самая общественная из всех кошек: самки с потомством живут прайдами, а взрослые самцы охраняют их в одиночку или коалициями.</p><p>С 2017 года признают два подвида: <i>P. l. leo</i> — азиатский лев и львы Западной и северной Центральной Африки — и <i>P. l. melanochaita</i> из Восточной и Южной Африки.<sup>1</sup></p>'],
        appearance: ['Внешность', '<p>Мускулистая кошка с широкой грудью, короткой округлой головой, круглыми ушами и тёмной кисточкой на конце хвоста. Самцы заметно крупнее самок и носят гриву: она начинает расти в подростковом возрасте и полностью вырастает примерно к четырём годам.<sup>1</sup></p><p>Длина тела с головой — 160–184 см у самок и 184–208 см у самцов, плюс хвост 72–94 см.<sup>1</sup></p>'],
        behaviour: ['Поведение', '<p>Около 20 часов в сутки львы отдыхают. Пик активности — после заката, охотятся чаще всего в темноте или перед рассветом. В среднем в прайде около 15 животных, самый большой известный — около 30.<sup>1</sup></p><p>Рёв метит территорию и помогает прайду держать связь. Его слышно в основном ночью, на расстоянии до 8 км.<sup>1</sup></p>'],
        diet: ['Питание', '<p>Основная добыча — средние и крупные копытные: голубой гну, бурчеллова зебра, африканский буйвол, сернобык, жираф и бородавочник; в Индии — аксис и замбар. Взрослых слонов, носорогов и бегемотов львы обычно избегают.<sup>1</sup></p><p>Охотятся в основном самки, часто слаженной группой. Взрослой львице нужно около 5 кг мяса в день, самцу — около 7 кг; за раз лев может съесть до 30 кг. Немалую часть рациона составляет падаль.<sup>1</sup></p>'],
        reproduction: ['Размножение', '<p>Беременность длится около 110 дней, в помёте от одного до четырёх львят. Львицы обычно впервые приносят потомство к четырём годам, детёнышей отлучают от молока в 6–7 месяцев.<sup>1</sup></p><p>Самцы взрослеют примерно к трём годам и в 4–5 лет могут бороться за прайд. Новая коалиция часто убивает львят предшественников.<sup>1</sup></p>'],
        habitat: ['Местообитание', '<p>Луга, саванны, кустарники и редколесья; в сомкнутый лес львы почти не заходят. На горе Элгон их встречали на высоте до 3600 м.<sup>1</sup></p><p>Азиатский лев сохранился только в национальном парке Гир и вокруг него, в штате Гуджарат на западе Индии, — в сухих листопадных лесах и кустарниках.<sup>1</sup></p>'],
      },
      facts: { rest: 'часов в сутки лев отдыхает', roar: 'на столько слышен рёв', pride: 'львов в среднем прайде', gestation: 'дней длится беременность', litter: 'львят в помёте', decline: 'сокращение африканских львов с начала 1990-х' },
      range: { na1960: 'Исчез в Северной Африке в 1960-х', gr100: 'Истреблён в Греции к 100 году н. э.', hu: 'Жил здесь примерно до 3200 лет назад', ua: 'Жил здесь примерно до 2000 лет назад', cauc: 'Кавказ: встречался до X века', levant: 'Левант: встречался до Средних веков', tr19: 'Истреблён на большей части Турции к концу XIX века', ir1942: 'Последнего льва видели в 1942 году у Дезфуля', pk: 'Бывший ареал (Синд и Пенджаб)' },
      faq: [
        ['Какого размера лев?', 'Самцы весят около 160–225 кг, самки — 110–144 кг. Длина тела с головой без хвоста — 184–208 см у самцов и 160–184 см у самок.'],
        ['Как быстро бегает лев?', 'Обычный рывок — 48–59 км/ч. В исследовании 2018 года зафиксировали максимальную скорость 74,1 км/ч.'],
        ['Сколько живут львы?', 'В природе обычно 12–17 лет, в неволе — больше 20.'],
        ['Где львы живут сегодня?', 'В Африке южнее Сахары и — азиатский лев — только в национальном парке Гир и вокруг него на западе Индии.'],
        ['Лев под угрозой исчезновения?', 'МСОП относит льва к уязвимым видам. Африканские популяции сократились примерно на 43% с начала 1990-х; западноафриканская популяция и азиатский лев оцениваются как находящиеся под ещё большей угрозой.'],
      ],
    },
  },
};
