// Onomia data build: raw Wikidata snapshot → static shards/lists for the Worker + a small embedded index.
import { readFileSync, existsSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SHARDS, shardOf, nameSlug, letterOf, letterKey } from '../slug.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const RAW = join(HERE, 'raw');
export const LIST_CHUNK = 600;
export const SM_SIZE = 40000;
const BAD = /^(Q\d+|.*\d.*|.{31,})$/; // ids, names with digits or very long labels are not given names we can show

function ensureRaw() {
  if (existsSync(join(RAW, 'sel.json'))) return;
  const tar = join(HERE, 'raw.tar.xz');
  if (!existsSync(tar)) throw new Error('Onomia: no raw data (run data/fetch.mjs or restore raw.tar.xz)');
  execSync(`tar -xJf raw.tar.xz`, { cwd: HERE });
}
const rd = (f, d = {}) => (existsSync(join(RAW, f)) ? JSON.parse(readFileSync(join(RAW, f))) : d);
const num = (q) => +String(q).slice(1);
// Labels: keep English plus only the locales that differ from it (most Latin-script locales repeat it).
function slim(l) { const o = {}; const en = l.en; if (en) o.en = en; for (const [k, v] of Object.entries(l)) if (k !== 'en' && v !== en) o[k] = v; return o; }
// Wikipedia intro without leftovers of stripped pronunciation markup: "( JON)", "(; ...)", "()".
export function cleanEx(t) {
  if (!t) return '';
  return String(t).replace(/\s*\(\s*[;,:]?\s*\)/g, '').replace(/\s*\(\s*[A-Z][A-Z\s'-]{0,20}\)/g, '').replace(/\(\s*[;,]\s*/g, '(').replace(/\s{2,}/g, ' ').replace(/\s+([,.;:])/g, '$1').trim();
}
export const labelOf = (l, loc) => (l?.[loc] || l?.en || Object.values(l || {})[0] || '');

export function buildNameData({ out, locales, log = console.log }) {
  ensureRaw();
  const sel = rd('sel.json', []), lab = rd('labels.json'), props = rd('props.json'), refs = rd('refs.json'), agg = rd('agg.json'), ppl = rd('people.json'), pdet = rd('peopledet.json'), ctry = rd('countries.json'), wiki = rd('wiki.json');
  const selSet = new Set(sel.map((s) => s[0]));
  for (const d of ['d', 'g', 's', 'sitemaps']) rmSync(join(out, d), { recursive: true, force: true });
  mkdirSync(join(out, 'd'), { recursive: true }); mkdirSync(join(out, 'g'), { recursive: true }); mkdirSync(join(out, 's'), { recursive: true }); mkdirSync(join(out, 'sitemaps'), { recursive: true });

  // Names that can be shown: a usable label, not an id-like or numeric string.
  const names = sel.filter(([q]) => { const l = lab[q] || {}; const n = labelOf(l, 'en') || props[q]?.nat?.[0]; return n && !BAD.test(n); });
  const labels = {}; for (const [q] of names) { const l = { ...(lab[q] || {}) }; if (!l.en && props[q]?.nat?.[0]) l.en = props[q].nat[0]; labels[q] = slim(l); }
  const shown = new Set(names.map((n) => n[0]));
  log(`names shown ${names.length} of ${sel.length}`);

  // Reference labels used on pages: languages, scripts, countries, named-after.
  const refOut = {};
  const ref = (q) => { if (!refOut[q] && (refs[q] || ctry[q])) refOut[q] = { l: slim(refs[q] || ctry[q]?.l || {}), ...(ctry[q]?.iso ? { iso: ctry[q].iso } : {}) }; return q; };

  // Origins: languages with enough names to make a useful page.
  const byLang = {};
  for (const [q] of names) for (const lq of props[q]?.lng || []) (byLang[lq] ||= []).push(q);
  const NOT_LANG = new Set(['Q20923490', 'Q22282914', 'Q22282939']);
  const origins = Object.entries(byLang).filter(([lq, v]) => v.length >= 15 && refs[lq]?.en && !NOT_LANG.has(lq)).sort((a, b) => b[1].length - a[1].length).slice(0, 160);
  const originSet = new Set(origins.map(([lq]) => lq));

  // Records → shards.
  const shards = Array.from({ length: SHARDS }, () => ({}));
  const usage = Object.fromEntries(names.map(([q, , u]) => [q, u]));
  for (const [q, g, u, sl] of names) {
    const p = props[q] || { nat: [], scr: [], lng: [], var: [], aft: [], dif: [], wiki: {} }; const a = agg[q] || { dec: {}, cty: {} };
    const variants = [...new Set(p.var)].filter((v) => v !== q).map((v) => (shown.has(v) ? [num(v), labels[v], 1, usage[v] || 0] : refs[v]?.en && !BAD.test(refs[v].en) ? [num(v), slim(refs[v]), 0, 0] : null)).filter(Boolean)
      .sort((x, y) => y[2] - x[2] || y[3] - x[3]).slice(0, 40).map(([id, l, s]) => [id, l, s]);
    const dif = p.dif.filter((v) => shown.has(v)).slice(0, 8).map((v) => [num(v), labels[v]]);
    const own = new Set(Object.values(lab[q] || {}).map((x) => x.toLowerCase()));
    const firstIs = (h) => { const l = pdet[h]?.l || {}; return Object.values(l).some((v) => own.has(String(v).split(/[\s,]+/)[0].toLowerCase())) ? 1 : 0; };
    const people = (ppl[q] || []).map(([h, s], i) => [h, firstIs(h), i]).sort((a, b) => b[1] - a[1] || a[2] - b[2]).slice(0, 8).map(([h]) => { const d = pdet[h]; if (!d || !d.l?.en) return null; const desc = {}; for (const [k, v] of Object.entries(d.d || {})) desc[k] = v.slice(0, 90); return [num(h), slim(d.l), desc, d.b || null, d.x || null, d.s === 'Q6581072' ? 'f' : d.s === 'Q6581097' ? 'm' : null]; }).filter(Boolean);
    const cty = Object.entries(a.cty).sort((x, y) => y[1] - x[1]).slice(0, 12).map(([c, n]) => [ref(c), n]);
    const dec = Object.entries(a.dec).map(([d, n]) => [+d, n]).filter(([d]) => d >= 1500 && d <= 2020).sort((x, y) => x[0] - y[0]);
    const ex = {}; for (const loc of locales) { const t = cleanEx(wiki[`${loc}:${q}`]); if (t && t.length > 40) ex[loc] = t; }
    const rec = { id: num(q), g, u, sl, l: labels[q], nat: p.nat.filter((n) => n !== labels[q].en).slice(0, 6), scr: p.scr.slice(0, 3).map(ref), lng: p.lng.slice(0, 6).map(ref), o: p.lng.filter((x) => originSet.has(x)).map(num), var: variants, dif, aft: p.aft.slice(0, 3).map(ref), dec, cty, ppl: people, wt: p.wiki, ex };
    shards[shardOf(rec.id)][rec.id] = rec;
  }
  for (let i = 0; i < SHARDS; i++) writeFileSync(join(out, 'd', `${i}.json`), JSON.stringify(shards[i]));
  writeFileSync(join(out, 'r.json'), JSON.stringify(refOut));

  // List rows: [id, gender, people, labels]. Written in chunks; index keeps only counts.
  const gOf = Object.fromEntries(names.map(([q, g]) => [q, g]));
  const mkRow = (q) => [num(q), gOf[q], usage[q] || 0, labels[q]];
  const writeList = (key, qs) => { const c = []; for (let i = 0; i < qs.length; i += LIST_CHUNK) c.push(qs.slice(i, i + LIST_CHUNK)); c.forEach((part, i) => writeFileSync(join(out, 'g', `${key}.${i}.json`), JSON.stringify(part.map(mkRow)))); return qs.length; };
  const lists = {};
  const byUse = names.map((n) => n[0]); // already sorted by people desc
  lists.all = writeList('all', byUse);
  for (const g of ['m', 'f', 'u']) lists[g] = writeList(g, byUse.filter((q) => gOf[q] === g));
  for (const [lq, qs] of origins) lists[`o${num(lq)}`] = writeList(`o${num(lq)}`, qs.sort((x, y) => (usage[y] || 0) - (usage[x] || 0)));
  // Letters per locale, alphabetical in that locale.
  const letters = {};
  for (const loc of locales) {
    const by = {};
    for (const q of byUse) { const n = labelOf(labels[q], loc); (by[letterOf(n, loc)] ||= []).push(q); }
    const coll = new Intl.Collator(loc);
    letters[loc] = {};
    for (const [L, qs] of Object.entries(by).sort((a, b) => (a[0] === '#' ? 1 : b[0] === '#' ? -1 : coll.compare(a[0], b[0])))) {
      qs.sort((x, y) => coll.compare(labelOf(labels[x], loc), labelOf(labels[y], loc)));
      letters[loc][L] = writeList(`${loc}-${letterKey(L)}`, qs);
    }
  }

  // Client search buckets by first letter, and the daily pool.
  for (const loc of locales) {
    mkdirSync(join(out, 's', loc), { recursive: true });
    const bk = {};
    for (const q of byUse) { const n = labelOf(labels[q], loc); const k = letterKey(letterOf(n, loc)); (bk[k] ||= []).push([n, `/${loc}/name/${nameSlug(n, num(q))}/`, gOf[q], usage[q] || 0]); }
    for (const [k, v] of Object.entries(bk)) writeFileSync(join(out, 's', loc, `${k}.json`), JSON.stringify(v.slice(0, 6000)));
    const pool = byUse.slice(0, 3000).filter((q) => (agg[q]?.dec && Object.keys(agg[q].dec).length > 4)).slice(0, 1500).map((q) => { const n = labelOf(labels[q], loc); return [n, `/${loc}/name/${nameSlug(n, num(q))}/`, gOf[q], usage[q] || 0]; });
    writeFileSync(join(out, 's', `day-${loc}.json`), JSON.stringify(pool));
  }

  // Static sitemaps: name pages, 40k per file.
  const smFiles = [];
  for (const loc of locales) {
    const urls = byUse.map((q) => `/${loc}/name/${nameSlug(labelOf(labels[q], loc), num(q))}/`);
    for (let i = 0; i * SM_SIZE < urls.length; i++) {
      const f = `${loc}-${i}.xml`; smFiles.push(f);
      writeFileSync(join(out, 'sitemaps', f), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.slice(i * SM_SIZE, (i + 1) * SM_SIZE).map((u) => `<url><loc>https://onomia.disserio.com${u}</loc></url>`).join('\n')}\n</urlset>\n`);
    }
  }

  // Embedded index: small and render-ready.
  const top = byUse.slice(0, 60).map(mkRow);
  const originIdx = origins.map(([lq, qs]) => [num(lq), qs.length, slim(refs[lq])]);
  const people = names.reduce((s, n) => s + (n[2] || 0), 0);
  log(`origins ${origins.length}, sitemaps ${smFiles.length}, people ${people}`);
  return { n: names.length, people, lists, letters, origins: originIdx, top, sitemaps: smFiles, chunk: LIST_CHUNK };
}
