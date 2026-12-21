// Herbaria: raw/*.json (Wikidata, CC0) → dist/<host>/{d,g,s,sitemaps} + a small index for the renderer.
import { readFileSync, existsSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { slugify, entitySlug, shardOf, SHARDS, IUCN, BAD_IMG } from '../slug.mjs';
import { GROUPS, gkey } from './fetch.mjs';

const CONT = { Q15: 'af', Q48: 'as', Q46: 'eu', Q49: 'na', Q18: 'sa', Q55643: 'oc', Q538: 'oc', Q3960: 'oc', Q51: 'an' };
const LEN = { Q11573: 100, Q174728: 1, Q174789: 0.1, Q218593: 2.54, Q3710: 30.48, Q828224: 100000 };
const RANKS = { Q34740: 'genus', Q35409: 'family', Q36602: 'order' };
export const GROUP_IDS = [...new Set(GROUPS.map(([g]) => g)), 'more'];
export const CHUNK = 480;

const RAW = new URL('./raw/', import.meta.url);
// raw/ is a gitignored cache; the committed snapshot raw.tar.xz restores it (CI).
if (!existsSync(new URL('ids.json', RAW)) && existsSync(new URL('./raw.tar.xz', import.meta.url))) {
  mkdirSync(RAW, { recursive: true });
  execFileSync('tar', ['-xJf', fileURLToPath(new URL('./raw.tar.xz', import.meta.url)), '-C', fileURLToPath(RAW)]);
}
const read = (f, d = {}) => (existsSync(new URL(f, RAW)) ? JSON.parse(readFileSync(new URL(f, RAW))) : d);
const md5 = (s) => createHash('md5').update(s).digest('hex').slice(0, 2);

export async function buildPlantData({ out, locales, log = console.log }) {
  const ids = read('ids.json'); const props = read('props.json'); const labels = read('labels.json'); const taxa = read('taxa.json'); const tl = read('taxa-labels.json');
  const credits = read('credits.json'); const photos = read('photos.json'); const quant = read('quant.json'); const extra = read('extra.json'); const cont = read('continents.json'); const exl = read('extra-labels.json');
  const groupOf = {}; const slOf = {};
  for (const entry of GROUPS) for (const [q, sl] of ids[gkey(entry)] || []) { groupOf[q] = groupOf[q] || entry[0]; slOf[q] = Math.max(slOf[q] || 0, sl); }
  for (const [q, sl] of ids.more || []) if (!groupOf[q]) { groupOf[q] = 'more'; slOf[q] = sl; }
  const chain = (q) => { const o = {}; let p = props[q]?.parent; for (let i = 0; p && i < 14; i++) { const t = taxa[p]; if (!t) break; const r = RANKS[t.rank]; if (r && !o[r]) o[r] = [+p.slice(1), t.tn || '']; p = t.parent; } return o; };
  const recs = {}; let dropped = 0; let nPlates = 0;
  for (const [q, g] of Object.entries(groupOf)) {
    const p = props[q] || {}; const L = labels[q] || { l: {}, d: {}, w: {} };
    const bad = !p.img || BAD_IMG.test(p.img);
    const alt = bad ? photos[q] : null; // a real photo found elsewhere for a plate/scan or a species without a Commons image
    if (!p.tn || (!p.img && !alt)) { dropped++; continue; }
    const id = +q.slice(1); const f = (p.img || '').replace(/ /g, '_');
    const l = {}; for (const loc of locales) { const v = L.l?.[loc]; if (v && v !== p.tn) l[loc] = v; }
    const d = {}; for (const loc of locales) { const v = L.d?.[loc]; if (v && !(v.split(/\s+/).length <= 4 && /^(species|espèce|especie|art|specie|soort|gatunek|вид|loài|spesies|tür|түр)(?=\s|$)/i.test(v))) d[loc] = v.slice(0, 200); }
    const r = { id, g, tn: p.tn, s: IUCN[p.iucn] || 'NE', sl: slOf[q] || 0, l, img: f, ih: f ? md5(f) : '' };
    if (alt) { r.img = alt[0]; r.ih = ''; r.cr = [alt[1], alt[2]]; r.src = alt[3]; } else if (bad) { r.il = 1; nPlates++; }
    if (Object.keys(d).length) r.d = d;
    const w = {}; for (const loc of locales) if (L.w?.[loc]) w[loc] = L.w[loc]; if (Object.keys(w).length) r.w = w;
    const c = credits[p.img] || credits[f] || null; if (!alt && c && (c[0] || c[1])) r.cr = c;
    const hs = (quant[q]?.hgt || (p.hgt ? [p.hgt] : [])).map(([v, u]) => (LEN[u] ? v * LEN[u] : 0)).filter((v) => v > 0.5 && v < 15000);
    if (hs.length) r.h = +Math.max(...hs).toPrecision(3);
    const tax = chain(q); if (Object.keys(tax).length) r.tax = tax;
    const X = extra[q] || {};
    const ct = [...new Set((X.c || []).flatMap((x) => cont[x] || []).map((k) => CONT[k]).filter(Boolean))]; if (ct.length) r.ct = ct.sort();
    const hb = (X.h || []).map((x) => exl[x]?.l).find(Boolean); if (hb) r.hb = hb;
    recs[id] = r;
  }
  // species found through iNaturalist join the drawer that already holds most of their family (or order)
  const vote = (k) => { const c = {}; for (const r of Object.values(recs)) if (r.g !== 'more' && r.tax?.[k]) { const t = (c[r.tax[k][0]] = c[r.tax[k][0]] || {}); t[r.g] = (t[r.g] || 0) + 1; } return Object.fromEntries(Object.entries(c).map(([id, t]) => [id, Object.entries(t).sort((a, b) => b[1] - a[1])[0][0]])); };
  const byFam = vote('family'), byOrd = vote('order');
  for (const r of Object.values(recs)) if (r.g === 'more') r.g = byFam[r.tax?.family?.[0]] || byOrd[r.tax?.order?.[0]] || 'more';
  const all = Object.values(recs).sort((a, b) => b.sl - a.sl || a.tn.localeCompare(b.tn));
  const nameIn = (r, loc) => r.l[loc] || r.tn;
  // families: labels from taxa-labels, sorted by size
  const famMap = {};
  for (const r of all) { const f = r.tax?.family; if (!f) continue; (famMap[f[0]] = famMap[f[0]] || { id: f[0], tn: f[1], recs: [] }).recs.push(r); }
  const families = Object.values(famMap).filter((f) => f.tn).sort((a, b) => b.recs.length - a.recs.length).map((f) => {
    const l = {}; const lab = tl[`Q${f.id}`]?.l || {}; for (const loc of locales) if (lab[loc] && lab[loc] !== f.tn) l[loc] = lab[loc];
    const top = f.recs[0]; return { id: f.id, tn: f.tn, l, n: f.recs.length, img: top.img, ih: top.ih, recs: f.recs };
  });
  // related: same genus first, then family
  const byGenus = {}; for (const r of all) { const k = r.tax?.genus?.[0]; if (k) (byGenus[k] = byGenus[k] || []).push(r); }
  const mini = (x) => ({ id: x.id, g: x.g, tn: x.tn, s: x.s, l: x.l, img: x.img, ih: x.ih, il: x.il });
  for (const r of all) {
    const pool = [...(byGenus[r.tax?.genus?.[0]] || []), ...(famMap[r.tax?.family?.[0]]?.recs || [])];
    const seen = new Set([r.id]); r.rel = [];
    for (const x of pool) { if (seen.has(x.id)) continue; seen.add(x.id); r.rel.push(x.id); if (r.rel.length >= 8) break; }
    r.gn = (byGenus[r.tax?.genus?.[0]] || []).length;
  }
  const dir = (p) => { mkdirSync(join(out, p), { recursive: true }); return join(out, p); };
  for (const p of ['d', 'g', 's', 'sitemaps']) rmSync(join(out, p), { recursive: true, force: true }); // no stale files from older layouts
  // shards
  const shards = Array.from({ length: SHARDS }, () => ({}));
  for (const r of all) { const { rel, sl, ...rest } = r; shards[shardOf(r.id)][r.id] = { ...rest, relc: rel.map((id) => mini(recs[id])) }; }
  const dDir = dir('d'); shards.forEach((s, i) => writeFileSync(join(dDir, `${i}.json`), JSON.stringify(s)));
  // lists per locale: rows [id, name, tn, s, img, ih, familyTn]
  const gDir = dir('g'); const row = (r, loc) => [r.id, nameIn(r, loc), r.tn, r.s, r.img, r.ih, r.tax?.family?.[1] || '', r.il || 0];
  const writeList = (key, list) => { for (const loc of locales) { const items = list.map((r) => row(r, loc)); for (let c = 0; c * CHUNK < Math.max(items.length, 1); c++) writeFileSync(join(gDir, `${key}.${loc}.${c}.json`), JSON.stringify(items.slice(c * CHUNK, c * CHUNK + CHUNK))); } return list.length; };
  const counts = {}; for (const g of GROUP_IDS) counts[g] = writeList(g, all.filter((r) => r.g === g));
  for (const f of families) writeList(`f${f.id}`, f.recs);
  const SEV = { EX: 5, EW: 4, CR: 3, EN: 2, VU: 1 };
  const endangered = all.filter((r) => SEV[r.s]).sort((a, b) => SEV[b.s] - SEV[a.s] || b.sl - a.sl);
  const endCount = writeList('endangered', endangered);
  // search buckets: per locale, keyed by the first letter of the local and the latin name
  const sDir = dir('s'); const key1 = (x) => { const c = slugify(x).replace(/-/g, '').slice(0, 2); return /^[a-z0-9]{2}$/.test(c) ? c : '_'; }; // two-letter buckets
  for (const loc of locales) {
    const b = {};
    for (const r of all) { const n = nameIn(r, loc); const rw = [r.id, n, r.tn, `${r.ih}|${r.img}`]; for (const k of new Set([key1(n), key1(r.tn)])) (b[k] = b[k] || []).push(rw); }
    mkdirSync(join(sDir, loc), { recursive: true });
    for (const [k, rows] of Object.entries(b)) writeFileSync(join(sDir, loc, `${k}.json`), JSON.stringify(rows));
  }
  // plant of the day: 366 well-known species in a fixed shuffled order
  const rnd = (seed) => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2 ** 32; };
  const shuffle = (a, rr) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rr() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const dayPool = shuffle(all.filter((r) => r.sl >= 25 && !r.il).slice(0, 366), rnd(4242));
  for (const loc of locales) writeFileSync(join(sDir, `day-${loc}.json`), JSON.stringify(dayPool.map((r) => [r.id, nameIn(r, loc), r.tn, r.s, r.img, r.ih, r.tax?.family?.[1] || '', r.d?.[loc] || ''])));
  // sitemaps for plant pages
  const host = out.split('/').pop(); const smDir = dir('sitemaps'); const smList = [];
  for (const loc of locales) {
    const u = all.map((r) => `/${loc}/plant/${entitySlug(nameIn(r, loc), r.id)}/`);
    for (let i = 0, n = 0; i < u.length; i += 40000, n++) { const f = `${loc}-${n}.xml`; writeFileSync(join(smDir, f), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${u.slice(i, i + 40000).map((x) => `<url><loc>https://${host}${x}</loc></url>`).join('\n')}\n</urlset>`); smList.push(f); }
  }
  // plain index for the plant enumeration in staticPaths (id + names per locale)
  writeFileSync(join(out, 'r.json'), JSON.stringify(all.map((r) => [r.id, r.tn, r.l])));
  const pick = (f, n) => all.filter(f).slice(0, n).map(mini);
  const index = {
    chunk: CHUNK, total: all.length, counts, endCount, sitemaps: smList,
    families: families.map(({ recs: _r, ...f }) => f),
    groupTop: Object.fromEntries(GROUP_IDS.map((g) => [g, pick((r) => r.g === g && !r.il, 4)])),
    top: pick((r) => r.sl >= 60 && !r.il, 9),
    threat: pick((r) => (r.s === 'CR' || r.s === 'EN') && !r.il, 8),
  };
  log(`herbaria: ${all.length} plants (${nPlates} shown as botanical plates, ${dropped} without any image), ${families.length} families, ${endCount} threatened`);
  return index;
}
