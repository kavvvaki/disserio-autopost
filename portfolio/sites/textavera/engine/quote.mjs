// The place of a quotation in the text. Models change quotes, dashes and spaces, so both sides are compared without them.
const SKIP = /[\s"'«»„“”‘’`´–—\-\u00ad\u2010\u2011.,;:!?()[\]…]/u;
export function index(text) { const at = []; let s = ''; for (let i = 0; i < text.length; i++) { const c = text[i]; if (SKIP.test(c)) continue; const l = c.toLowerCase(); for (const x of l) { s += x === 'ё' ? 'е' : x; at.push(i); } } return { s, at, n: text.length }; }
const bare = (q) => index(q).s;
export function place(ix, q) { const b = bare(q); if (b.length < 12) return null; let i = ix.s.indexOf(b), n = b.length; if (i < 0) { // the longest beginning or end that is there, at least 24 letters and half of the quotation
  const least = Math.max(24, Math.ceil(b.length * .5)); for (const cut of [(k) => b.slice(0, k), (k) => b.slice(-k)]) for (let k = b.length - 2; k >= least; k -= 3) { i = ix.s.indexOf(cut(k)); if (i >= 0) { n = k; break; } } if (i < 0) return null; } return { a: ix.at[i], b: ix.at[i + n - 1] + 1 }; }
/** A paper in parts for a reader: whole sections, big ones cut at the ends of paragraphs. The list of references and the contents are left out. */
export function portions(text, H, max = 7400) {
  const skip = new Set(['refs', 'app', 'toc']), out = [], secs = []; const E = H.length && H[0].a > 0 ? [{ a: 0, t: '', k: 'body' }, ...H] : H.length ? H : [{ a: 0, t: '', k: 'body' }]; E.forEach((h, i) => { const b = E[i + 1]?.a ?? text.length; if (!skip.has(h.k)) secs.push({ a: h.a, b, t: h.t }); });
  let cur = null; for (const s of secs) { let a = s.a; while (s.b - a > max) { let e = text.lastIndexOf('\n', a + max); if (e < a + max * .4) e = text.lastIndexOf('. ', a + max) + 1; if (e < a + max * .4) e = a + max; if (cur) { out.push(cur); cur = null; } out.push({ a, b: e, t: s.t }); a = e; } if (cur && s.b - cur.a <= max && a === s.a && cur.b === s.a) cur.b = s.b; else { if (cur) out.push(cur); cur = { a, b: s.b, t: s.t }; } } if (cur) out.push(cur);
  return out.filter((p) => text.slice(p.a, p.b).replace(/\s/g, '').length > 200);
}
/** What shows the build of the paper: headings, the introduction, ends of chapters, the conclusion. */
export function frameOf(text, H, max = 9000) {
  const sec = (k) => { const i = H.findIndex((h) => h.k === k); return i < 0 ? '' : text.slice(H[i].a, H[i + 1]?.a ?? text.length).trim(); }, intro = (() => { const i = H.findIndex((h) => h.k === 'intro'); if (i < 0) return text.slice(0, 3800); const e = H.slice(i + 1).find((h) => h.k !== 'intro' && h.b - h.a < 170 && h.a - H[i].a > 1500); return text.slice(H[i].a, Math.min(H[i].a + 4200, e?.a ?? text.length)); })(), end = sec('end').slice(0, 2600), tops = H.filter((h) => !['refs', 'app', 'toc'].includes(h.k)), ends = tops.map((h, i) => text.slice(h.a, tops[i + 1]?.a ?? text.length)).filter((s) => s.length > 2500).map((s) => s.trim().slice(-420)).slice(0, 6);
  return [`HEADINGS\n${tops.map((h) => h.t).join('\n').slice(0, 1500)}`, `INTRODUCTION\n${intro}`, ends.length ? `ENDS OF CHAPTERS\n${ends.join('\n---\n')}` : '', `CONCLUSION\n${end || '(no separate conclusion was found)'}`].filter(Boolean).join('\n\n').slice(0, max);
}
