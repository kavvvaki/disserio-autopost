// Textavera: what changed between two versions. Paragraphs are paired first, then words inside a changed pair.
function lcs(a, b, eq = (x, y) => x === y) {
  let s = 0, e = 0; while (s < a.length && s < b.length && eq(a[s], b[s])) s++; while (e < a.length - s && e < b.length - s && eq(a[a.length - 1 - e], b[b.length - 1 - e])) e++;
  const x = a.slice(s, a.length - e), y = b.slice(s, b.length - e), n = x.length, m = y.length, out = []; for (let i = 0; i < s; i++) out.push(['=', a[i], b[i]]);
  if (n * m > 6e6) { x.forEach((v) => out.push(['-', v])); y.forEach((v) => out.push(['+', v])); }
  else { const w = m + 1, d = new Uint16Array((n + 1) * w); for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) d[i * w + j] = eq(x[i], y[j]) ? d[(i + 1) * w + j + 1] + 1 : Math.max(d[(i + 1) * w + j], d[i * w + j + 1]); let i = 0, j = 0; while (i < n || j < m) { if (i < n && j < m && eq(x[i], y[j])) out.push(['=', x[i++], y[j++]]); else if (j >= m || (i < n && d[(i + 1) * w + j] >= d[i * w + j + 1])) out.push(['-', x[i++]]); else out.push(['+', y[j++]]); } }
  for (let i = e; i > 0; i--) out.push(['=', a[a.length - i], b[b.length - i]]); return out;
}
/** Word by word: [['=', text], ['-', text], ['+', text]] with neighbours joined. */
export function inline(a, b) { const cut = (s) => s.match(/[\p{L}\p{M}\p{N}]+|\s+|[^\p{L}\p{M}\p{N}\s]/gu) || [], out = []; for (const [k, v] of lcs(cut(a), cut(b))) { const l = out.at(-1); if (l && l[0] === k) l[1] += v; else out.push([k, v]); } return out; }
export function compare(a, b) {
  const P = (s) => s.split(/\n+/).map((x) => x.trim()).filter(Boolean), raw = lcs(P(a), P(b)), rows = []; let del = [], ins = [], same = 0;
  const near = (x, y) => { const s = new Set(x.toLowerCase().match(/\p{L}{3,}/gu) || []), t = y.toLowerCase().match(/\p{L}{3,}/gu) || []; let n = 0; for (const w of t) if (s.has(w)) n++; return n / Math.max(1, Math.max(s.size, t.length)); };
  const flush = () => { while (del.length || ins.length) { if (del.length && ins.length) { let at = ins.findIndex((y) => near(del[0], y) >= .3); if (at < 0) { rows.push({ k: '-', p: [['-', del.shift()]] }); continue; } while (at-- > 0) rows.push({ k: '+', p: [['+', ins.shift()]] }); rows.push({ k: '~', p: inline(del.shift(), ins.shift()) }); } else if (del.length) rows.push({ k: '-', p: [['-', del.shift()]] }); else rows.push({ k: '+', p: [['+', ins.shift()]] }); } };
  for (const [k, v] of raw) { if (k === '-') del.push(v); else if (k === '+') ins.push(v); else { flush(); same++; rows.push({ k: '=', p: [['=', v]] }); } } flush();
  return { rows, same, changed: rows.filter((r) => r.k === '~').length, added: rows.filter((r) => r.k === '+').length, removed: rows.filter((r) => r.k === '-').length };
}
