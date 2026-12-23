// Zodiac compatibility, written for fun: 12 signs, 144 pairs. Text is assembled from element chemistry plus what each
// sign brings to a couple and what it argues about, so every pair reads differently. Entertainment, not science.
export const SIGNS = [
  { slug: 'aries', el: 'fire', glyph: '♈\uFE0E', en: ['Aries', 'energy and the courage to start', 'who gets to decide first', 'Mar 21 – Apr 19'], ru: ['Овен', 'энергию и смелость начать', 'кто решает первым', '21 марта – 19 апреля'] },
  { slug: 'taurus', el: 'earth', glyph: '♉\uFE0E', en: ['Taurus', 'comfort, good food and loyalty', 'change of any kind', 'Apr 20 – May 20'], ru: ['Телец', 'уют, вкусную еду и верность', 'любые перемены', '20 апреля – 20 мая'] },
  { slug: 'gemini', el: 'air', glyph: '♊\uFE0E', en: ['Gemini', 'conversation and a hundred new ideas', 'plans that keep changing', 'May 21 – Jun 20'], ru: ['Близнецы', 'разговоры и сотню новых идей', 'планы, которые всё время меняются', '21 мая – 20 июня'] },
  { slug: 'cancer', el: 'water', glyph: '♋\uFE0E', en: ['Cancer', 'care, home and soup when you are ill', 'old grudges', 'Jun 21 – Jul 22'], ru: ['Рак', 'заботу, дом и суп, когда вы болеете', 'старые обиды', '21 июня – 22 июля'] },
  { slug: 'leo', el: 'fire', glyph: '♌\uFE0E', en: ['Leo', 'warmth, generosity and a sense of occasion', 'who is the star tonight', 'Jul 23 – Aug 22'], ru: ['Лев', 'тепло, щедрость и праздник', 'кто сегодня главная звезда', '23 июля – 22 августа'] },
  { slug: 'virgo', el: 'earth', glyph: '♍\uFE0E', en: ['Virgo', 'order, help and remembered details', 'how the dishwasher is loaded', 'Aug 23 – Sep 22'], ru: ['Дева', 'порядок, помощь и внимание к мелочам', 'как правильно загружать посудомойку', '23 августа – 22 сентября'] },
  { slug: 'libra', el: 'air', glyph: '♎\uFE0E', en: ['Libra', 'charm, balance and good taste', 'choosing a restaurant for 40 minutes', 'Sep 23 – Oct 22'], ru: ['Весы', 'обаяние, гармонию и хороший вкус', 'выбор ресторана в течение сорока минут', '23 сентября – 22 октября'] },
  { slug: 'scorpio', el: 'water', glyph: '♏\uFE0E', en: ['Scorpio', 'depth, passion and total loyalty', 'who checked whose phone', 'Oct 23 – Nov 21'], ru: ['Скорпион', 'глубину, страсть и абсолютную преданность', 'кто чей телефон проверял', '23 октября – 21 ноября'] },
  { slug: 'sagittarius', el: 'fire', glyph: '♐\uFE0E', en: ['Sagittarius', 'adventure, jokes and plane tickets', 'freedom and curfews', 'Nov 22 – Dec 21'], ru: ['Стрелец', 'приключения, шутки и билеты на самолёт', 'свободу и «во сколько ты будешь»', '22 ноября – 21 декабря'] },
  { slug: 'capricorn', el: 'earth', glyph: '♑\uFE0E', en: ['Capricorn', 'stability and a five-year plan', 'work on weekends', 'Dec 22 – Jan 19'], ru: ['Козерог', 'стабильность и план на пять лет', 'работу по выходным', '22 декабря – 19 января'] },
  { slug: 'aquarius', el: 'air', glyph: '♒\uFE0E', en: ['Aquarius', 'originality and friendship first', 'emotional conversations', 'Jan 20 – Feb 18'], ru: ['Водолей', 'оригинальность и дружбу на первом месте', 'разговоры о чувствах', '20 января – 18 февраля'] },
  { slug: 'pisces', el: 'water', glyph: '♓\uFE0E', en: ['Pisces', 'tenderness, imagination and playlists', 'reality and its deadlines', 'Feb 19 – Mar 20'], ru: ['Рыбы', 'нежность, фантазию и плейлисты', 'реальность и её дедлайны', '19 февраля – 20 марта'] },
];
const E = ['fire', 'earth', 'air', 'water'];
// chemistry between elements: base score and a short verdict
const CHEM = {
  'fire-fire': [82, { en: 'Two fires make a bonfire: bright, loud and visible from space. Just keep a fire extinguisher nearby.', ru: 'Два огня — это костёр: ярко, громко и видно из космоса. Огнетушитель держите поблизости.' }],
  'fire-earth': [58, { en: 'Fire wants to go now, earth wants to think about it until spring. It works when someone books the tickets.', ru: 'Огонь хочет прямо сейчас, земля хочет подумать до весны. Работает, если кто-то просто купит билеты.' }],
  'fire-air': [88, { en: 'Air feeds the fire. Long talks, crazy plans and very little sleep.', ru: 'Воздух раздувает огонь. Долгие разговоры, безумные планы и очень мало сна.' }],
  'fire-water': [52, { en: 'Steam. Lots of passion and lots of fog. Learn to say "I need a minute".', ru: 'Пар. Много страсти и много тумана. Научитесь говорить «мне нужна минутка».' }],
  'earth-earth': [80, { en: 'A solid house with a full pantry. Romance needs to be scheduled, but it will be on time.', ru: 'Крепкий дом с полной кладовой. Романтику придётся вписать в календарь, зато она будет вовремя.' }],
  'earth-air': [55, { en: 'One plants trees, the other chases clouds. Surprisingly good at buying flats together.', ru: 'Один сажает деревья, второй гоняется за облаками. На удивление хорошо вместе покупают квартиры.' }],
  'earth-water': [86, { en: 'Water and soil: things grow. Gardens, savings and very cosy evenings.', ru: 'Вода и земля: всё растёт. Сады, сбережения и очень уютные вечера.' }],
  'air-air': [76, { en: 'Two minds, zero dishes washed. Excellent podcast hosts, average housekeepers.', ru: 'Два ума и ни одной помытой тарелки. Отличные ведущие подкаста, средние хозяева дома.' }],
  'air-water': [60, { en: 'One talks about feelings, the other analyses them. Translation required, but worth it.', ru: 'Один говорит о чувствах, другой их анализирует. Нужен переводчик, но оно того стоит.' }],
  'water-water': [84, { en: 'An ocean of feelings. You understand each other without words, and sometimes cry at the same films.', ru: 'Океан чувств. Понимаете друг друга без слов и плачете на одних и тех же фильмах.' }],
};
const key = (a, b) => (E.indexOf(a) <= E.indexOf(b) ? `${a}-${b}` : `${b}-${a}`);
const hash = (s) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
export function pair(a, b) {
  const [base, verdict] = CHEM[key(a.el, b.el)];
  const score = Math.max(31, Math.min(98, base + (hash(a.slug + b.slug) % 15) - 7 + (a === b ? 4 : 0)));
  return { score, verdict };
}
export const BY_SIGN = new Map(SIGNS.map((s) => [s.slug, s]));
