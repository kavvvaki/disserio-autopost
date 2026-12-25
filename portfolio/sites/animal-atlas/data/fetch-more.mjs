// Names of the best-known animals in 26 more languages: Wikidata (CC0) → more.json { id: { language: name } }. node fetch-more.mjs
// Only the animals people look for (many Wikipedia editions): a page in a new language needs a real name in it, not the Latin one.
import { writeFileSync, readFileSync, existsSync } from 'node:fs'; import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const here = (f) => new URL(f, import.meta.url);
if (!existsSync(here('raw/ids.json'))) execFileSync('sh', ['-c', `mkdir -p raw && tar -xJf raw.tar.xz -C raw`], { cwd: fileURLToPath(here('.')) });
export const MORE = 'zh ja ko ar hi th cs sv he fa ro hu el fi da nb sk hr sr bg ms lt lv et bn sw'.split(' ');
const read = (f) => JSON.parse(readFileSync(here(`raw/${f}`))), ids = read('ids.json'), props = read('props.json'), taxa = read('taxa.json'), extra = read('extra.json'), sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const sl = new Map(); for (const [k, list] of Object.entries(ids)) for (const [q, n] of list) sl.set(q, Math.max(sl.get(q) || 0, k.startsWith('breed:') ? n * 2 : n));
const best = [...sl].sort((a, b) => b[1] - a[1]).slice(0, 5000).map(([q]) => q), need = new Set(best);
for (const q of best) { let p = props[q]?.parent; for (let i = 0; p && i < 12; i++) { if (!taxa[p]) break; if (['Q34740', 'Q164280', 'Q35409', 'Q36602'].includes(taxa[p].rank)) need.add(p); p = taxa[p].parent; } if (props[q]?.origin) need.add(props[q].origin); for (const x of [...(extra[q]?.h || []), ...(extra[q]?.f || [])]) need.add(x); }
const all = [...need], out = {}; console.log(best.length, 'animals,', all.length, 'names to ask');
for (let i = 0; i < all.length; i += 50) {
  const u = `https://www.wikidata.org/w/api.php?${new URLSearchParams({ format: 'json', action: 'wbgetentities', ids: all.slice(i, i + 50).join('|'), props: 'labels', languages: [...MORE, 'no', 'zh-hans', 'sr-ec'].join('|'), maxlag: '5' })}`; let j;
  for (let t = 0; t < 6; t++) { try { const r = await fetch(u, { headers: { 'user-agent': 'FaunaryBot/1.0 (https://disserio.com; info@soavtor.org)' } }); j = await r.json(); if (j.entities) break; } catch {} await sleep(5000 * (t + 1)); }
  for (const [q, e] of Object.entries(j?.entities || {})) { const L = e.labels || {}, tn = (props[q]?.tn || taxa[q]?.tn || '').toLowerCase(), o = {}; for (const l of MORE) { const v = (l === 'zh' && L['zh-hans'] || l === 'sr' && L['sr-ec'] || L[l] || (l === 'nb' && L.no))?.value; if (v && v.toLowerCase() !== tn) o[l] = v; } if (Object.keys(o).length) out[q] = o; }
  if (i % 1000 === 0) console.log(i, '/', all.length); await sleep(300);
}
writeFileSync(here('more.json'), JSON.stringify(out)); const n = {}; for (const q of best) for (const l in out[q] || {}) n[l] = (n[l] || 0) + 1; console.log(n);
