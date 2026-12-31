// Textavera: the text before any search. Everything here runs in the reader's browser; nothing is sent anywhere.
export const WORD = /[\p{L}\p{M}\p{N}]+(?:['’\-‑][\p{L}\p{M}\p{N}]+)*/gu;
const CJK = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Thai}]/u;
/** Words with their places in the text. Scripts without spaces are cut into single signs, so that runs can still be compared. */
export function words(s) {
  const out = []; for (const m of s.matchAll(WORD)) { if (!CJK.test(m[0])) { out.push({ w: m[0].toLocaleLowerCase().replace(/ё/g, 'е').replace(/[’‑]/g, (c) => (c === '’' ? "'" : '-')), a: m.index, b: m.index + m[0].length }); continue; }
    let i = m.index; for (const c of m[0]) { out.push({ w: c.toLowerCase(), a: i, b: i + c.length }); i += c.length; } }
  return out;
}
export const spaceless = (s) => { let n = 0; for (const c of s) if (CJK.test(c)) n++; return n > s.length * .3; };

const LANG = { kk: /[әғқңөұүһ]/gi, uk: /[їєґ]/gi, ru: /[ыэъё]/gi, vi: /[ăđơưạảấầẩẫậắằẳẵặẹẻẽếềểễệ]/gi, tr: /[ğışİ]/gi, pl: /[ąćęłńśźż]/gi, de: /[äöüß]/gi, fr: /[àâçèêëîïôœùû]/gi, es: /[ñ¿¡áíóú]/gi, pt: /[ãõ]/gi };
const STOP = { en: 'the and of that with from this which are was', de: 'der die und das ist nicht mit eine werden auch', fr: 'les des est dans une que pour qui sur pas', es: 'que los las una por con para del como más', pt: 'que não uma com para dos como mais por foi', it: 'che della una per con sono nel gli come più', id: 'yang dan dengan untuk dari pada dalam adalah ini tidak', pl: 'się nie jest oraz które przez jako dla został tym', tr: 'bir ve bu için ile olarak daha olan gibi çok', vi: 'của và các là những được trong cho với một', ru: 'что как для это при или также был из на', uk: 'що як для це при або також був із на', kk: 'және мен үшін бұл болып туралы бойынша оның деп бар' };
export function language(s) {
  const t = s.slice(0, 20000), has = (re) => (t.match(re) || []).length / Math.max(1, t.length);
  if (has(/[\p{Script=Hiragana}\p{Script=Katakana}]/gu) > .05) return 'ja'; if (has(/\p{Script=Han}/gu) > .2) return 'zh'; if (has(/\p{Script=Hangul}/gu) > .2) return 'ko'; if (has(/\p{Script=Arabic}/gu) > .3) return /[پچژگک]/.test(t) ? 'fa' : 'ar'; if (has(/\p{Script=Devanagari}/gu) > .3) return 'hi'; if (has(/\p{Script=Thai}/gu) > .3) return 'th'; if (has(/\p{Script=Hebrew}/gu) > .3) return 'he'; if (has(/\p{Script=Greek}/gu) > .3) return 'el';
  const count = {}; for (const { w } of words(t)) count[w] = (count[w] || 0) + 1; const cyr = has(/\p{Script=Cyrillic}/gu) > .3; if (cyr && has(LANG.kk) > .012) return 'kk';
  let best = cyr ? 'ru' : 'en', top = 0; for (const [l, list] of Object.entries(STOP)) { if (cyr !== ['ru', 'uk', 'kk'].includes(l)) continue; let n = list.split(' ').reduce((a, w) => a + (count[w] || 0), 0); if (LANG[l]) n += (t.match(LANG[l]) || []).length * .3; if (n > top) { top = n; best = l; } } return best;
}

const ABBR = /(?:^|[\s(«"])(?:г|гг|в|вв|т|тт|с|стр|рис|табл|им|см|ср|др|пр|тыс|млн|млрд|руб|тг|проф|доц|акад|ст|гл|п|пп|ч|изд|ред|ж|б|mr|mrs|dr|prof|fig|vol|no|pp|ed|eds|al|etc|vs|e\.g|i\.e|cf|bzw|usw|z\.b|sog|[\p{Lu}])$/iu;
/** Sentences with places. A dot after an abbreviation, an initial or a number of a heading is not an end. */
export function sentences(s) {
  const out = []; let a = 0; const push = (b) => { let x = a, y = b; while (x < y && /\s/.test(s[x])) x++; while (y > x && /\s/.test(s[y - 1])) y--; if (y > x) out.push({ a: x, b: y, t: s.slice(x, y) }); a = b; };
  for (let i = 0; i < s.length; i++) { const c = s[i]; if (c === '\n') { push(i + 1); continue; } if (!/[.!?…。！？।؟]/.test(c)) continue;
    let j = i + 1; while (j < s.length && /[.!?…"»”’)\]]/.test(s[j])) j++; if (/[。！？।؟]/.test(c)) { push(j); i = j - 1; continue; }
    if (c === '.' && (/\d/.test(s[i + 1] || '') || ABBR.test(s.slice(Math.max(0, i - 12), i)) || /^\s*\d+(?:\.\d+)*$/.test(s.slice(a, i)))) continue;
    if (/^\s+[\p{Lu}\p{N}«"“(\[—–-]/u.test(s.slice(j, j + 3)) || j >= s.length || s[j] === '\n') { push(j); i = j - 1; } }
  push(s.length); return out;
}

const REFS = /^(?:\d+\.?\s*)?(?:список (?:использованн\S+ |цитируем\S+ )?(?:литературы|источников|использованных источников(?: и литературы)?)|библиографи\S*(?: список)?|литература|(?:пайдаланылған )?әдебиеттер(?: тізімі)?|references|bibliography|works cited|literature(?: cited)?|literaturverzeichnis|quellenverzeichnis|bibliographie|références|bibliografía|referencias(?: bibliográficas)?|referências(?: bibliográficas)?|bibliografia|riferimenti|spis literatury|kaynak(?:ça|lar)|daftar pustaka|tài liệu tham khảo|список (?:використан\S+ |цитован\S+ )?(?:джерел(?: (?:та|і|й) літератури)?|літератури(?: (?:та|і|й) джерел)?)|література|бібліографі\S*|参考文献|المراجع|संदर्भ)\s*:?$/i;
/** The parts of a paper that are checked and those that are not: the list of sources and direct quotes are the author's right. */
export function parts(s) {
  let refs = -1, at = 0; for (const line of s.split('\n')) { if (REFS.test(line.trim()) && at > s.length * .3) refs = at; at += line.length + 1; }
  const body = refs < 0 ? s.length : refs, quotes = []; for (const m of s.slice(0, body).matchAll(/[«“„"]([^«»“”„"\n]{25,900})[»”“"]/g)) quotes.push([m.index, m.index + m[0].length]);
  const cited = []; for (const x of sentences(s.slice(0, body))) if (/\[\s*\d+(?:\s*[,;–-]\s*(?:с\.|p\.|pp\.|б\.)?\s*\d+)*[^\]]{0,24}\]|\((?:[^()]{0,60}\p{Lu}[\p{L}.\s,&-]{1,50}),?\s*(?:19|20)\d\d[a-zа-я]?(?:[^()]{0,24})\)/u.test(x.t)) cited.push([x.a, x.b]);
  return { body, refs, quotes, cited };
}

const LOOK = { a: 'а', c: 'с', e: 'е', o: 'о', p: 'р', x: 'х', y: 'у', i: 'і', s: 'ѕ', j: 'ј', h: 'һ', A: 'А', B: 'В', C: 'С', E: 'Е', H: 'Н', K: 'К', M: 'М', O: 'О', P: 'Р', T: 'Т', X: 'Х', Y: 'У', I: 'І' };
const BACK = Object.fromEntries(Object.entries(LOOK).map(([l, c]) => [c, l]));
/** What makes a checker call a file suspicious: letters of another alphabet inside words and signs that nobody sees. We only find and repair them. */
export function tricks(s) {
  const mixed = []; for (const m of s.matchAll(/[\p{L}]{2,}/gu)) { const lat = (m[0].match(/\p{Script=Latin}/gu) || []).length, cyr = (m[0].match(/\p{Script=Cyrillic}/gu) || []).length; if (!lat || !cyr) continue; const map = cyr >= lat ? LOOK : BACK, fix = [...m[0]].map((c) => map[c] || c).join(''); if (/^(?:\p{Script=Latin}+|\p{Script=Cyrillic}+)$/u.test(fix)) mixed.push({ a: m.index, b: m.index + m[0].length, t: m[0], fix }); }
  const hidden = [...s.matchAll(/[\u200b\u200c\u200d\u2060\ufeff\u00ad\u180e\u202a-\u202e\u2066-\u2069]/g)].filter((m) => !(/[\u200c\u200d]/.test(m[0]) && /[\p{Script=Arabic}\p{Script=Devanagari}\p{Script=Bengali}\p{Extended_Pictographic}]/u.test(s[m.index - 1] || ''))).map((m) => m.index);
  const spaces = [...s.matchAll(/[\u2000-\u200a\u205f\u3000]/g)].filter((m) => !CJK.test(s[m.index - 1] || '')).map((m) => m.index);
  return { mixed, hidden, spaces };
}
export function repair(s) { const t = tricks(s); let out = '', i = 0; for (const m of t.mixed) { out += s.slice(i, m.a) + m.fix; i = m.b; } out += s.slice(i); const h = new Set(['\u200b', '\u2060', '\ufeff', '\u00ad', '\u180e', '\u202a', '\u202b', '\u202c', '\u202d', '\u202e', '\u2066', '\u2067', '\u2068', '\u2069']); return [...out].filter((c) => !h.has(c)).join('').replace(/[\u2000-\u200a\u205f]/g, ' '); }
