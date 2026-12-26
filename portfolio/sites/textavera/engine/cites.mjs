// Textavera: do the references in the text and the list of sources agree? Works for [3, p. 12] and for (Smith, 2020).
import { parts } from './text.mjs';
import { entries } from './refs.mjs';
const year = (s) => (s.match(/\b(?:19|20)\d\d\b/g) || []), key = (s) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
/** Numbers inside one pair of brackets: [1, 3-5, с. 12] → 1 3 4 5. */
export function numbers(inner) { const out = []; for (const p of inner.replace(/(?:с|стр|б|p|pp|S)\.\s*[\d–-]+/giu, ' ').split(/[,;]/)) { const m = p.trim().match(/^(\d{1,3})(?:\s*[–-]\s*(\d{1,3}))?$/); if (!m) continue; const a = +m[1], b = +(m[2] || a); if (b >= a && b - a < 40) for (let i = a; i <= b; i++) out.push(i); } return out; }
export function audit(text) {
  const P = parts(text), body = text.slice(0, P.body), list = entries(text), num = [], names = [];
  for (const m of body.matchAll(/\[([^\]\n]{1,40})\]/g)) for (const n of numbers(m[1])) num.push({ n, a: m.index, b: m.index + m[0].length });
  for (const m of body.matchAll(/\(([^()\n]{0,80}?\p{Lu}[\p{L}'’.\s,&-]{1,60}?),?\s*((?:19|20)\d\d)[a-zа-я]?[^()\n]{0,24}\)/gu)) names.push({ who: m[1].match(/\p{Lu}[\p{L}'’-]+/u)?.[0] || '', y: m[2], a: m.index, b: m.index + m[0].length });
  const kind = num.length >= names.length && num.length ? 'number' : names.length ? 'name' : 'none', used = new Set(), orphan = [];
  if (kind === 'number') for (const x of num) { if (x.n >= 1 && x.n <= list.length) used.add(x.n - 1); else orphan.push({ a: x.a, b: x.b, t: `[${x.n}]` }); }
  if (kind === 'name') for (const x of names) { const i = list.findIndex((e) => x.who && key(e).includes(key(x.who)) && year(e).includes(x.y)); if (i >= 0) used.add(i); else orphan.push({ a: x.a, b: x.b, t: text.slice(x.a, x.b) }); }
  const seen = new Map(), twice = []; list.forEach((e, i) => { const k = key(e).slice(0, 60); if (seen.has(k)) twice.push([seen.get(k), i]); else seen.set(k, i); });
  const noYear = list.map((e, i) => (year(e).length ? -1 : i)).filter((i) => i >= 0);
  return { kind, list, cites: kind === 'number' ? num.length : names.length, orphan: orphan.filter((x, i) => orphan.findIndex((y) => y.t === x.t) === i), unused: kind === 'none' ? [] : list.map((_, i) => i).filter((i) => !used.has(i)), twice, noYear };
}
