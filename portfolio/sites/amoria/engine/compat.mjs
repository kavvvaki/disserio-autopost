// Amoria compatibility engine: names, western zodiac, numerology (life path), Chinese zodiac.
// Pure functions, same results in the browser and at build time. For fun: the site says it is not science.
export const SIGN_SLUGS = ['aries', 'taurus', 'gemini', 'cancer', 'leo', 'virgo', 'libra', 'scorpio', 'sagittarius', 'capricorn', 'aquarius', 'pisces'];
export const ELEMENT = ['fire', 'earth', 'air', 'water'];
export const signElement = (i) => ELEMENT[i % 4];
export const signMode = (i) => ['cardinal', 'fixed', 'mutable'][i % 3];
// first day of each sign (month, day), starting with Capricorn's end → Aquarius
const STARTS = [[1, 20, 10], [2, 19, 11], [3, 21, 0], [4, 20, 1], [5, 21, 2], [6, 21, 3], [7, 23, 4], [8, 23, 5], [9, 23, 6], [10, 23, 7], [11, 22, 8], [12, 22, 9]];
export function signOf(month, day) {
  let s = 9; // Capricorn until Jan 19
  for (const [m, d, i] of STARTS) if (month > m || (month === m && day >= d)) s = i;
  return s;
}
const hash = (s) => { let h = 2166136261; for (const c of String(s)) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619) >>> 0; } return h; };
const clamp = (v, a = 30, b = 98) => Math.max(a, Math.min(b, Math.round(v)));

// Element chemistry (0..100) and modality friction.
const CHEM = { 'fire-fire': 82, 'fire-earth': 56, 'fire-air': 90, 'fire-water': 50, 'earth-earth': 80, 'earth-air': 54, 'earth-water': 88, 'air-air': 76, 'air-water': 58, 'water-water': 86 };
const ek = (a, b) => (ELEMENT.indexOf(a) <= ELEMENT.indexOf(b) ? `${a}-${b}` : `${b}-${a}`);
export function zodiacPair(a, b) {
  const base = CHEM[ek(signElement(a), signElement(b))];
  const d = Math.min((a - b + 12) % 12, (b - a + 12) % 12); // 0 same, 6 opposite
  const aspect = { 0: 4, 1: -6, 2: 5, 3: -8, 4: 8, 5: -10, 6: 3 }[d];
  const score = clamp(base + aspect + (hash(`z${Math.min(a, b)}-${Math.max(a, b)}`) % 7) - 3);
  return { score, aspect: d, chem: ek(signElement(a), signElement(b)) };
}

// Numerology life path: digits of the full date reduced, keeping master numbers 11 and 22.
export function lifePath(y, m, d) {
  const red = (n) => { while (n > 9 && n !== 11 && n !== 22) n = [...String(n)].reduce((s, c) => s + +c, 0); return n; };
  return red(red(y) + red(m) + red(d));
}
const LP = (n) => (n === 11 ? 2 : n === 22 ? 4 : n);
// Traditional "natural matches" table, simplified to a score.
const NUM_GOOD = { 1: [3, 5, 6], 2: [4, 6, 8], 3: [1, 5, 9], 4: [2, 6, 8], 5: [1, 3, 7], 6: [2, 4, 9], 7: [5, 9, 7], 8: [2, 4, 6], 9: [3, 6, 9] };
export function numerologyPair(a, b) {
  const x = LP(a), y = LP(b);
  let s = 62;
  if (NUM_GOOD[x].includes(y)) s = 88; else if (x === y) s = 74; else if (Math.abs(x - y) === 1) s = 58;
  if (a === 11 || a === 22 || b === 11 || b === 22) s += 4;
  return { score: clamp(s + (hash(`n${Math.min(a, b)}-${Math.max(a, b)}`) % 7) - 3), a, b };
}

// Chinese zodiac. Lunar New Year dates 1930–2045 so January/February births land in the right year.
export const ANIMALS = ['rat', 'ox', 'tiger', 'rabbit', 'dragon', 'snake', 'horse', 'goat', 'monkey', 'rooster', 'dog', 'pig'];
const CNY = '0130,0217,0206,0126,0214,0204,0124,0211,0131,0219,0208,0127,0215,0205,0125,0213,0202,0122,0210,0129,0217,0206,0127,0214,0203,0124,0212,0131,0218,0208,0128,0215,0205,0125,0213,0202,0121,0209,0130,0217,0206,0127,0215,0203,0123,0211,0131,0218,0207,0128,0216,0205,0125,0213,0202,0220,0209,0129,0217,0206,0127,0215,0204,0124,0212,0131,0219,0208,0128,0216,0205,0124,0212,0201,0122,0210,0129,0218,0207,0126,0214,0203,0123,0211,0131,0219,0208,0128,0216,0205,0125,0212,0201,0122,0210,0129,0217,0206,0126,0214,0203,0123,0210,0131,0219,0208,0128,0217,0205,0124,0212,0201,0122,0210,0130,0217,0206'.split(',');
export function animalOf(y, m, d) {
  let yr = y; const i = y - 1930;
  if (i >= 0 && i < CNY.length) { const md = +CNY[i]; if (m * 100 + d < md) yr = y - 1; } else if (m === 1 || (m === 2 && d < 4)) yr = y - 1;
  return ((yr - 4) % 12 + 12) % 12;
}
export function chinesePair(a, b) {
  const d = (b - a + 12) % 12;
  let s = 64, rel = 'neutral';
  if (d === 4 || d === 8) { s = 90; rel = 'trine'; }       // same triad: Rat-Dragon-Monkey, ...
  else if ((a + b) % 12 === 1) { s = 86; rel = 'secret'; } // six harmonies: Rat-Ox, Tiger-Pig, ...
  else if (d === 6) { s = 42; rel = 'clash'; }             // opposites
  else if (d === 0) { s = 72; rel = 'same'; }
  else if (d === 3 || d === 9) { s = 56; rel = 'tension'; }
  return { score: clamp(s + (hash(`c${Math.min(a, b)}-${Math.max(a, b)}`) % 7) - 3), rel };
}

// Names: an old letter-counting game, made stable for any alphabet (normalised, order-independent).
export const normName = (s) => String(s || '').normalize('NFKC').toLocaleLowerCase().replace(/[^\p{L}]/gu, '');
export function namesPair(n1, n2) {
  const a = normName(n1), b = normName(n2);
  if (!a || !b) return null;
  const [x, y] = [a, b].sort();
  const common = [...new Set(x)].filter((c) => y.includes(c)).length;
  const len = Math.abs(x.length - y.length);
  const s = 56 + common * 6 - len * 2 + (hash(`${x}+${y}`) % 23);
  return { score: clamp(s, 38, 99), common };
}

// Parse a date typed or picked as YYYY-MM-DD.
export function parseDate(v) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(v || '').trim()); if (!m) return null;
  const y = +m[1], mo = +m[2], d = +m[3]; if (y < 1900 || y > 2030 || mo < 1 || mo > 12 || d < 1 || d > 31) return null;
  return { y, m: mo, d };
}
export function person({ name, date }) {
  const dt = parseDate(date);
  return { name: String(name || '').trim().slice(0, 40), date: dt, sign: dt ? signOf(dt.m, dt.d) : null, life: dt ? lifePath(dt.y, dt.m, dt.d) : null, animal: dt ? animalOf(dt.y, dt.m, dt.d) : null };
}
// Everything we can say from names and birth dates alone.
export function quick(p1, p2) {
  const out = {};
  const n = namesPair(p1.name, p2.name); if (n) out.names = n.score;
  if (p1.sign != null && p2.sign != null) { out.zodiac = zodiacPair(p1.sign, p2.sign).score; out.numbers = numerologyPair(p1.life, p2.life).score; out.chinese = chinesePair(p1.animal, p2.animal).score; }
  const v = Object.values(out); out.total = v.length ? Math.round(v.reduce((s, x) => s + x, 0) / v.length) : null;
  return out;
}
