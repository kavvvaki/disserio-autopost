// Textavera: what a new wording must not touch. References, quotations, addresses and chosen words are hidden behind marks before the text
// goes to the editor model and put back afterwards; the numbers are compared. A piece that lost anything is not accepted.
import { sentences, parts, words } from './text.mjs';
const rx = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const FIXED = [/https?:\/\/[^\s<>"»)]+/g, /\b10\.\d{4,9}\/[^\s"»)]+/g, /[«“„][^«»“”„\n]{8,900}[»”“]/g, /\[\s*\d+[^\]\n]{0,40}\]/g, /\((?:[^()\n]{0,60}\p{Lu}[\p{L}.\s,&-]{1,50}),?\s*(?:19|20)\d\d[a-zа-я]?[^()\n]{0,24}\)/gu, /\$[^$\n]{2,200}\$/g];
/** ⟦1⟧, ⟦2⟧ … instead of everything that has to stay letter for letter. */
export function mask(text, keep = []) {
  const at = []; const add = (a, b) => { if (!at.some((x) => a < x[1] && b > x[0])) at.push([a, b]); };
  for (const r of FIXED) for (const m of text.matchAll(r)) add(m.index, m.index + m[0].length);
  for (const w of [...keep].filter((x) => x.trim().length > 1).sort((x, y) => y.length - x.length).slice(0, 60)) for (const m of text.matchAll(new RegExp(`(?<![\\p{L}\\p{N}])${rx(w.trim())}(?![\\p{L}\\p{N}])`, 'giu'))) add(m.index, m.index + m[0].length);
  at.sort((x, y) => x[0] - y[0]); const kept = []; let out = '', i = 0; for (const [a, b] of at) { kept.push(text.slice(a, b)); out += `${text.slice(i, a)}⟦${kept.length}⟧`; i = b; } return { text: out + text.slice(i), kept };
}
export function unmask(text, kept) { const seen = new Set(); const out = text.replace(/[⟦\[]{1,2}\s*(\d+)\s*[⟧\]]{1,2}/g, (m, n) => { if (!m.includes('⟦') && !m.includes('⟧')) return m; seen.add(+n); return kept[n - 1] ?? ''; }); return { text: out, lost: kept.filter((_, i) => !seen.has(i + 1)) }; }
const nums = (s) => (s.match(/\d+(?:[.,]\d+)*/g) || []).map((x) => x.replace(',', '.'));
/** Numbers that went missing and numbers that nobody wrote. */
export function numbers(was, now) { const a = nums(was), b = nums(now), miss = [...a], extra = []; for (const x of b) { const i = miss.indexOf(x); if (i >= 0) miss.splice(i, 1); else if (!a.includes(x)) extra.push(x); } return { miss: [...new Set(miss)].filter((x) => !b.includes(x)), extra: [...new Set(extra)] }; }
/** What an editor may change: paragraphs of the main text. Headings, short lines and the list of sources stay as they are. */
export function units(text) {
  const P = parts(text), out = []; let at = 0; for (const line of text.slice(0, P.body).split('\n')) { const a = at + line.length - line.trimStart().length, b = at + line.trimEnd().length; at += line.length + 1; if (b <= a || words(line).length < 7 || (line.length < 90 && !/[.!?…。！？।؟:;]\s*$/.test(line))) continue;
    if (b - a <= 2400) { out.push({ a, b }); continue; } let x = null; for (const s of sentences(text.slice(a, b))) { if (x && s.b + a - x.a > 2400) { out.push(x); x = null; } x = x ? { a: x.a, b: s.b + a } : { a: s.a + a, b: s.b + a }; } if (x) out.push(x); }
  return out;
}
/** Neighbouring paragraphs go together, so that the new wording is one text and not a row of scraps. */
export function packs(list, max = 2400) { const out = []; let n = Infinity; for (const u of list) { if (n + u.b - u.a > max) { out.push([]); n = 0; } out.at(-1).push(u); n += u.b - u.a; } return out; }
