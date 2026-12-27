// Textavera: mistakes that need no dictionary. Every rule gives the place, its kind and the correction ('' means delete, null means only a hint).
import { tricks, parts } from './text.mjs';
const SPACED = new Set(['fr']), NODASH = new Set(['zh', 'ja', 'ko', 'th']);
const TWICE_OK = new Set('чуть еле только ещё едва да нет очень много давно вот так ха very that had bye no yes nous vous sie bir çok yavaş тез көп бір тек anda sangat'.split(' '));
export function rules(text, lang = 'en') {
  const out = [], add = (k, a, b, to) => { if (!out.some((x) => x.a < Math.max(b, a + 1) && Math.max(x.b, x.a + 1) > a)) out.push({ k, a, b, to }); }, body = text.slice(0, parts(text).body);
  for (const m of tricks(text).mixed) add('mix', m.a, m.b, m.fix);
  for (const m of body.matchAll(/(?<![\p{L}\p{N}-])(\p{L}+)([ \u00a0]+)\1(?![\p{L}\p{N}-])/giu)) if (!TWICE_OK.has(m[1].toLowerCase()) && !/^\p{Lu}\.?$/u.test(m[1]) && m[1].length > 1) add('twice', m.index + m[1].length, m.index + m[0].length, '');
  for (const m of body.matchAll(/(?<![\p{L}\p{N}-])(\p{L}{1,}[ \u00a0]\p{L}{3,})([ \u00a0]+)\1(?![\p{L}\p{N}-])/giu)) add('twice', m.index + m[1].length, m.index + m[0].length, '');
  if (!NODASH.has(lang)) for (const m of body.matchAll(/(?<=\S)([ \u00a0]{2,})(?=\S)/g)) add('space', m.index, m.index + m[0].length, ' ');
  for (const m of body.matchAll(/(?<=[\p{L}\p{N}»”")\]])([ \u00a0]+)(?=[,.;:!?](?:\s|$))/gu)) { if (SPACED.has(lang) && /[;:!?]/.test(body[m.index + m[0].length])) continue; add('before', m.index, m.index + m[0].length, ''); }
  if (!NODASH.has(lang)) for (const m of body.matchAll(/(?<=\p{L}{2})([,;:])(?=\p{L})/gu)) { const near = body.slice(Math.max(0, m.index - 40), m.index + 40); if (/https?:|www\.|@|\bdoi:/i.test(near) || (m[1] === ':' && /^\p{Ll}+:\p{Ll}/u.test(near))) continue; add('gap', m.index + 1, m.index + 1, ' '); }
  if (!NODASH.has(lang)) for (const m of body.matchAll(/(?<=\p{Ll}{2})([.!?])(?=\p{Lu}\p{Ll}{2})/gu)) { if (/https?:|www\.|@/i.test(body.slice(Math.max(0, m.index - 40), m.index + 30))) continue; add('gap', m.index + 1, m.index + 1, ' '); }
  for (const m of body.matchAll(/(?<=[\p{L}»”")\]]) - (?=[\p{L}«“"(])/gu)) add('dash', m.index + 1, m.index + 2, lang === 'de' || lang === 'pl' ? '–' : '—');
  // brackets and quotation marks inside one paragraph
  let at = 0; for (const line of body.split('\n')) { for (const [l, r] of [['(', ')'], ['[', ']'], ['«', '»']]) { const st = []; for (let i = 0; i < line.length; i++) { if (line[i] === l) st.push(i); else if (line[i] === r) { if (st.length) st.pop(); else if (!(r === ')' && /(?:^|\s)[\p{L}\p{N}]{1,3}$/u.test(line.slice(0, i)))) add('pair', at + i, at + i + 1, null); } } for (const i of st) add('pair', at + i, at + i + 1, null); } at += line.length + 1; }
  for (const m of body.matchAll(/(?<=(\p{L}{5,})[.!?]) +(\p{Ll})(?=\p{L}{2})/gu)) if (!/^(?:табл|гл|рис|акад|проф|казах|англ|прим|илл|approx|capt|assoc)/iu.test(m[1])) { const a = m.index + m[0].length - 1; add('caps', a, a + 1, m[2].toLocaleUpperCase(lang)); }
  return out.sort((x, y) => x.a - y.a);
}
/** Words that the open dictionary is too old to know. */
const FRESH = { ru: /^(?:цифровизац|компетенц|вовлеч[её]нн|цифров|онлайн|офлайн|геймифика|коронавирус|пандеми|нейросет|чат-?бот|смартфон|блог|контент|кейс|тренд|бренд|стартап|маркетплейс|логин|аккаунт|веб|интернет-|медиаграмотн|тьютор|коучинг|хакатон|айтрекинг|биг-?дата|блокчейн|криптовалют|краудфандинг|фриланс|мессенджер|скриншот|инклюзивн|интерактивн|мультимедийн|обучающ|учащ|самооценк|саморегуляц|метапредмет|постиндустриал|глобализац|диджитал|инфографик|вебинар|видеоконференц|антиплагиат|детектор)/i, en: /^(?:chatbot|smartphone|blockchain|webinar|dataset|cryptocurrenc|startup|hashtag|gamif|e-?learning|coronavirus|covid|crowdfund|freelanc|humani[sz]er|upskill|reskill|metadata|podcast|selfie|infographic|preprint)/i };
/** Words for the dictionary: without numbers, abbreviations, names in the middle of a sentence and foreign scripts. */
export function spellable(text, lang) {
  const body = text.slice(0, parts(text).body), cyr = ['ru', 'uk', 'kk', 'bg', 'sr'].includes(lang), own = cyr ? /^[\p{Script=Cyrillic}'’-]+$/u : /^[\p{Script=Latin}\p{M}'’-]+$/u, out = []; const safe = [...body.matchAll(/https?:\/\/\S+|\S+@\S+|\b10\.\d{4,}\S+|\[[^\]\n]{1,40}\]/g)].map((m) => [m.index, m.index + m[0].length]);
  for (const m of body.matchAll(/[\p{L}\p{M}]+(?:['’-][\p{L}\p{M}]+)*/gu)) { const w = m[0], a = m.index; if (w.length < 3 || FRESH[lang]?.test(w) || !own.test(w) || /\p{Lu}.*\p{Lu}/u.test(w) || /[\p{N}_]/u.test((body[a - 1] || '') + (body[a + w.length] || '')) || safe.some(([x, y]) => a >= x && a < y)) continue; const before = body.slice(Math.max(0, a - 3), a); if (/\p{Lu}/u.test(w[0]) && lang !== 'de' && a && !/(?:^|[.!?…\n]["«“(]?\s*|\n)$/u.test(before)) continue; if (body[a + w.length] === '.' && w.length < 6) continue; out.push({ w, a, b: a + w.length }); }
  return out;
}
