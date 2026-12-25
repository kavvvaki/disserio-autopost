// raw/*.json → dist/<host>/{d,g,sitemaps} + small worker index. Called by core/build.mjs.
import { readFileSync, existsSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { slugify, entitySlug, shardOf, SHARDS, cshardOf, CSHARDS, IUCN } from '../slug.mjs';
import { GROUPS, BREEDS, gkey } from './fetch.mjs';
import { theme } from '../themes.mjs';
// No fossils, extinct taxa, hominins, hybrids or pictures of bones/specimens/drawings.
const BAD_IMG = /skull|skelet|fossil|holotyp|specimen|museum|taxiderm|stuffed|mounted|cranium|mandible|\bjaw|teeth|tooth|\bbones?\b|drawing|illustrat|lithograph|engraving|\bplate\b|tafel|planche|\bmap\b|range|distribution|\.svg$|\.tiff?$|\.gif$|egg|nest|eggs|larva|caterpillar|pupa|exuvia|dead|carcass|preserved|collection|naturalis|nhm|smithsonian|inaturalist[_ ]photo.*cropped/i;
const FOSSIL = new Set(['Q23038290', 'Q98961713', 'Q51882520', 'Q19858692']);
const CONT = { Q15: 'af', Q48: 'as', Q46: 'eu', Q49: 'na', Q18: 'sa', Q55643: 'oc', Q538: 'oc', Q3960: 'oc', Q51: 'an' };
import PROFILES from '../profiles/index.mjs';
import { rangeCells } from '../profiles/geo.mjs';

const FIRST = ['en', 'es', 'de', 'fr', 'pt', 'it', 'nl', 'pl', 'tr', 'ru', 'uk', 'kk', 'vi', 'id'], MORE_PER_LANGUAGE = 1200;
const RAW = new URL('./raw/', import.meta.url);
// raw/ is a gitignored cache; the committed snapshot raw.tar.xz restores it (CI).
if (!existsSync(new URL('ids.json', RAW)) && existsSync(new URL('./raw.tar.xz', import.meta.url))) {
  mkdirSync(RAW, { recursive: true });
  execFileSync('tar', ['-xJf', fileURLToPath(new URL('./raw.tar.xz', import.meta.url)), '-C', fileURLToPath(RAW)]);
}
const read = (f, d = {}) => (existsSync(new URL(f, RAW)) ? JSON.parse(readFileSync(new URL(f, RAW))) : d);
const MASS = { Q11570: 1, Q41803: 0.001, Q191118: 1000, Q100995: 0.4536, Q3241121: 1e-6, Q48013: 0.02835 };
const LEN = { Q11573: 100, Q174728: 1, Q174789: 0.1, Q218593: 2.54, Q3710: 30.48, Q828224: 100000 };
const LIFE = { Q577: 1, Q1092296: 1, Q5151: 1 / 12, Q573: 1 / 365, Q23387: 1 / 52 };
const conv = (v, map, lo, hi) => { if (!v) return undefined; const f = map[v[1]]; if (!f) return undefined; const x = v[0] * f; return x > lo && x < hi ? +x.toPrecision(3) : undefined; };
const RANKS = { Q34740: 'genus', Q164280: 'subfamily', Q35409: 'family', Q36602: 'order' };

export async function buildAnimalData({ out, locales, log = console.log }) {
  const ids = read('ids.json'); const props = read('props.json'); const labels = read('labels.json'); const taxa = read('taxa.json'); const tl = read('taxa-labels.json'); const refl = read('ref-labels.json'); const credits = read('credits.json'); const quant = read('quant.json'); const extra = read('extra.json'); const cont = read('continents.json'); const exl = read('extra-labels.json');
  // Languages after the first 14: names from more.json (data/fetch-more.mjs), real names only, never the Latin one.
  const extraLocales = locales.filter((l) => !FIRST.includes(l)); const more = existsSync(new URL('./more.json', import.meta.url)) ? JSON.parse(readFileSync(new URL('./more.json', import.meta.url))) : {};
  if (extraLocales.length) for (const [q, o] of Object.entries(more)) for (const t of [labels, tl, refl, exl]) if (t[q]) t[q].l = { ...t[q].l, ...Object.fromEntries(extraLocales.filter((l) => o[l]).map((l) => [l, o[l]])) };
  const groupOf = {}; const slOf = {};
  for (const entry of GROUPS) for (const [q, sl] of ids[gkey(entry)] || []) { const g = entry[0]; { groupOf[q] = groupOf[q] || g; slOf[q] = Math.max(slOf[q] || 0, sl); } }
  for (const [b] of BREEDS) for (const [q, sl] of ids[`breed:${b}`] || []) { groupOf[q] = groupOf[q] || b; slOf[q] = Math.max(slOf[q] || 0, sl); }
  const breedSet = new Set(BREEDS.map(([b]) => b));
  const chain = (q) => { const o = {}; let p = props[q]?.parent; for (let i = 0; p && i < 12; i++) { const t = taxa[p]; if (!t) break; const r = RANKS[t.rank]; if (r && !o[r]) o[r] = [p, t.tn || '', (tl[p] && tl[p].l) || {}]; p = t.parent; } return o; };
  const recs = {};
  for (const [q, g] of Object.entries(groupOf)) {
    const p = props[q] || {}; const L = labels[q] || { l: {}, d: {}, w: {} };
    const breed = breedSet.has(g);
    if (!breed && !p.img) continue;
    const X = extra[q] || {};
    if (!breed && ((X.i || []).some((x) => FOSSIL.has(x)) || IUCN[p.iucn] === 'EX' || /×| x |^Homo\b|^Australopithecus|^Paranthropus|^Ardipithecus/.test(p.tn || '') || (p.img && BAD_IMG.test(p.img)))) continue;
    if (breed && !p.img && (slOf[q] || 0) < 3) continue;
    const id = +q.slice(1);
    const r = { id, g, b: breed ? 1 : 0, tn: p.tn || '', s: IUCN[p.iucn] || (breed ? undefined : 'NE'), sl: slOf[q] || 0, l: L.l, d: L.d, w: L.w };
    if (!r.l.en && !r.tn) continue;
    if (p.img) { const f = p.img.replace(/ /g, '_'); r.img = f; r.ih = createHash('md5').update(f).digest('hex').slice(0, 2); const c = credits[p.img] || credits[f]; if (c && (c[0] || c[1])) r.cr = c; }
    if (p.map) { r.map = p.map.replace(/ /g, '_'); r.mh = createHash('md5').update(r.map).digest('hex').slice(0, 2); }
    const Q = quant[q]; const mx = (arr, one, map, lo, hi) => { const vs = (Q ? arr || [] : one ? [one] : []).map((v) => conv(v, map, lo, hi)).filter(Boolean); return vs.length ? Math.max(...vs) : undefined; };
    const m = mx(Q?.m, p.mass, MASS, 1e-6, 2e5), le = mx(Q?.len, p.len, LEN, 0.05, 4e3), h = mx(Q?.hgt, p.hgt, LEN, 0.5, 700), lf = mx(Q?.life, p.life, LIFE, 0.01, 400);
    if (m) r.m = m; if (le) r.len = le; if (h) r.h = h; if (lf) r.life = lf;
    if (p.origin && refl[p.origin]) r.o = refl[p.origin].l;
    if (!breed) { const c = chain(q); if (Object.keys(c).length) r.tax = c; if (c.genus && /^Homo$/.test(c.genus[1])) continue; }
    r.th = theme(g, r.tax?.order?.[1], r.tax?.family?.[1]);
    const ct = [...new Set((X.c || []).flatMap((c) => cont[c] || []).map((k) => CONT[k]).filter(Boolean))]; if (ct.length) r.ct = ct;
    const lab = (qq) => exl[qq]?.l; const join = (qs, n) => { const ls = (qs || []).map(lab).filter(Boolean).slice(0, n); if (!ls.length) return null; const o = {}; for (const l of new Set(ls.flatMap(Object.keys))) { const v = [...new Set(ls.map((x) => x[l]).filter(Boolean))]; if (v.length) o[l] = v.join(', '); } return o; };
    const hb = join(X.h, 3); const fd = join(X.f, 4); // every listed habitat / food, not just the first one
    if (hb) r.hb = hb; if (fd) r.fd = fd;
    recs[id] = r;
  }
  // A translated page needs something of its own: a real name in that language, or at least two facts. Most labels in Wikidata
  // are just the Latin name repeated in every language: 440k such pages only copied the English one and Google left them out.
  // The record keeps its English page; in other languages search and cards lead there (eUrl in render.mjs).
  for (const r of Object.values(recs)) {
    if (r.b) continue;
    const facts = [r.m, r.len, r.h, r.life, r.o, r.ct, r.hb, r.fd, r.map, r.s && r.s !== 'NE' && r.s !== 'LC'].filter(Boolean).length;
    if (facts < 2) { r.l = { ...r.l }; for (const loc of locales) if (loc !== 'en' && r.l[loc] && r.l[loc].toLowerCase() === r.tn.toLowerCase()) delete r.l[loc]; }
  }
  for (const loc of extraLocales) { let n = 0; for (const r of Object.values(recs).sort((a, b) => b.sl - a.sl)) if (r.l[loc] && ++n > MORE_PER_LANGUAGE) { r.l = { ...r.l }; delete r.l[loc]; } }
  // related: same genus, then family; breeds: same group by popularity
  const byKey = {};
  for (const r of Object.values(recs)) { const k = r.b ? `b:${r.g}` : r.tax?.genus?.[0] || r.tax?.family?.[0]; if (k) (byKey[k] = byKey[k] || []).push(r); }
  const famKey = {}; for (const r of Object.values(recs)) { const k = r.tax?.family?.[0]; if (k) (famKey[k] = famKey[k] || []).push(r); }
  for (const r of Object.values(recs)) {
    const pool = [...(byKey[r.b ? `b:${r.g}` : r.tax?.genus?.[0] || r.tax?.family?.[0]] || []), ...((!r.b && famKey[r.tax?.family?.[0]]) || [])];
    const seen = new Set([r.id]); r.rel = [];
    for (const x of pool.sort((a, b) => b.sl - a.sl)) { if (seen.has(x.id)) continue; seen.add(x.id); r.rel.push(x.id); if (r.rel.length >= 8) break; }
  }
  // shards (each folder starts empty: a file left from an earlier build would list pages that are gone)
  for (const p of ['d', 'c', 'g', 's', 'p', 'sitemaps']) rmSync(join(out, p), { recursive: true, force: true });
  const dir = (p) => { mkdirSync(join(out, p), { recursive: true }); return join(out, p); };
  const shards = Array.from({ length: SHARDS }, () => ({}));
  const mini = (r) => ({ id: r.id, g: r.g, b: r.b, tn: r.tn, s: r.s, l: r.l, img: r.img, ih: r.ih, m: r.m, len: r.len, h: r.h, life: r.life, fa: r.tax?.family?.[1], th: r.th, ct: r.ct });
  for (const r of Object.values(recs)) { const { rel, sl, ...rest } = r; shards[shardOf(r.id)][r.id] = { ...rest, relc: rel.map((id) => { const x = recs[id]; return { id: x.id, g: x.g, b: x.b, tn: x.tn, s: x.s, l: x.l, img: x.img, ih: x.ih, m: x.m, len: x.len, life: x.life, fa: x.tax?.family?.[1], th: x.th, ct: x.ct }; }) }; }
  const dDir = dir('d'); shards.forEach((s, i) => writeFileSync(join(dDir, `${i}.json`), JSON.stringify(s)));
  // Small records for the browser: the compare tool and old addresses on the 404 page (no code runs on the server).
  const cDir = dir('c'); const small = Array.from({ length: CSHARDS }, () => ({}));
  for (const r of Object.values(recs)) small[cshardOf(r.id)][r.id] = Object.fromEntries(Object.entries({ ...mini(r), fa: undefined }).filter(([, v]) => v));
  small.forEach((s, i) => writeFileSync(join(cDir, `${i}.json`), JSON.stringify(s)));
  // group lists per locale (sorted by popularity); entities without a label in a locale are left out of that locale
  const gDir = dir('g'); const counts = {}; const urls = {};
  const groups = [...new Set([...GROUPS.map(([g]) => g), ...BREEDS.map(([b]) => b)])];
  const nameIn = (r, loc) => r.l[loc] || (loc === 'en' ? r.tn : null);
  for (const loc of locales) urls[loc] = [];
  for (const g of groups) {
    const list = Object.values(recs).filter((r) => r.g === g).sort((a, b) => b.sl - a.sl);
    counts[g] = {};
    for (const loc of locales) {
      const items = list.filter((r) => nameIn(r, loc)).map((r) => [r.id, nameIn(r, loc), r.tn, r.s || '', r.img || '', r.ih || '', r.m || 0, r.g, r.th, (r.ct || []).join(',')]);
      counts[g][loc] = items.length;
      for (let c = 0; c * 480 < Math.max(items.length, 1); c++) writeFileSync(join(gDir, `${g}.${loc}.${c}.json`), JSON.stringify(items.slice(c * 480, c * 480 + 480)));
      for (const it of items) urls[loc].push([g, entitySlug(it[1], it[0])]);
    }
  }
  const pick = (f, n) => Object.values(recs).filter(f).sort((a, b) => b.sl - a.sl).slice(0, n).map(mini);
  const index = {
    counts, total: Object.keys(recs).length,
    day: pick((r) => !r.b && r.img && r.l.en && r.sl > 60, 400).map((r) => r.id),
    top: pick((r) => !r.b && r.img && r.sl > 80, 48).map((m) => ({ ...m, d: recs[m.id].d })),
    cr: pick((r) => (r.s === 'CR' || r.s === 'EN') && r.img, 48),
    breedsTop: Object.fromEntries(BREEDS.map(([b]) => [b, pick((r) => r.g === b && r.img, 12)])),
    groupTop: Object.fromEntries(GROUPS.map(([g]) => [g, pick((r) => r.g === g && r.img, 6)])),
  };
  const endangered = {}; for (const loc of locales) endangered[loc] = Object.values(recs).filter((r) => ['VU', 'EN', 'CR', 'EW'].includes(r.s) && nameIn(r, loc)).sort((a, b) => ({ EW: 4, CR: 3, EN: 2, VU: 1 }[b.s] - { EW: 4, CR: 3, EN: 2, VU: 1 }[a.s]) || b.sl - a.sl).map((r) => [r.id, nameIn(r, loc), r.tn, r.s, r.img || '', r.ih || '', r.m || 0, r.g, r.th, (r.ct || []).join(',')]);
  for (const loc of locales) for (let c = 0; c * 480 < Math.max(endangered[loc].length, 1); c++) writeFileSync(join(gDir, `endangered.${loc}.${c}.json`), JSON.stringify(endangered[loc].slice(c * 480, c * 480 + 480)));
  index.endCounts = Object.fromEntries(locales.map((l) => [l, endangered[l].length]));
  // search: per locale, bucketed by first letter of the name and of the latin name
  const sDir = dir('s'); const key1 = (x) => { const c = slugify(x)[0] || '_'; return /[a-z0-9]/.test(c) ? c : '_'; };
  for (const loc of locales) {
    const b = {};
    for (const r of Object.values(recs).sort((a, z) => z.sl - a.sl)) {
      const own = nameIn(r, loc); const n = own || nameIn(r, 'en'); if (!n || (!own && loc === 'kk')) continue; // kk has a small list of its own
      const row = [r.id, n, r.tn, r.g, r.ih ? `${r.ih}|${r.img}` : '', ...(own ? [] : [1])]; // 1: only the English page exists
      const ks = new Set([key1(n), r.tn && key1(r.tn)].filter(Boolean));
      for (const k of ks) (b[k] = b[k] || []).push(row);
    }
    mkdirSync(join(sDir, loc), { recursive: true });
    for (const [k, rows] of Object.entries(b)) writeFileSync(join(sDir, loc, `${k}.json`), JSON.stringify(rows));
  }
  // client pools: daily animal (366, seeded shuffle) and packs/quiz (popular species)
  const rnd = (seed) => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2 ** 32; };
  const shuffle = (a, r) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pop = Object.values(recs).filter((r) => !r.b && r.img).sort((a, b) => b.sl - a.sl);
  for (const loc of locales) {
    const named = pop.filter((r) => r.l[loc]);
    const day = shuffle(named.slice(0, 366), rnd(2027)).map((r) => [r.id, nameIn(r, loc), r.tn, r.g, r.s || '', r.img, r.ih, r.th, r.d?.[loc] || '', r.m || 0, r.len || r.h || 0, r.life || 0, (r.ct || []).join(','), r.tax?.family?.[1] || '']);
    writeFileSync(join(sDir, `day-${loc}.json`), JSON.stringify(day));
    const pack = named.slice(0, 2400).map((r) => [r.id, nameIn(r, loc), r.tn, r.g, r.s || '', r.img, r.ih, r.th]);
    writeFileSync(join(sDir, `pack-${loc}.json`), JSON.stringify(pack));
  }
  // static sitemaps
  const smDir = dir('sitemaps'); const smList = [];
  for (const loc of locales) {
    const all = urls[loc].map(([g, s]) => `/${loc}/${g}/${s}/`);
    for (let i = 0, n = 0; i < all.length; i += 40000, n++) { const f = `${loc}-${n}.xml`; writeFileSync(join(smDir, f), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${all.slice(i, i + 40000).map((u) => `<url><loc>https://${out.split('/').pop()}${u}</loc></url>`).join('\n')}\n</urlset>`); smList.push(f); }
  }
  // rich profiles: family graph + range cells
  const pDir = dir('p'); index.profiles = [];
  for (const [pid, P] of Object.entries(PROFILES)) {
    const r = recs[pid]; if (!r) continue;
    const fam = r.tax?.family; const members = Object.values(recs).filter((x) => x.tax?.family?.[0] === fam?.[0]);
    const nm = (x) => x.l; const subs = {};
    for (const x of members) { const sf = x.tax.subfamily || ['_', '', {}]; const gn = x.tax.genus || ['_', '', {}];
      const S = (subs[sf[0]] = subs[sf[0]] || { id: sf[0], tn: sf[1], l: sf[2], genera: {} });
      const G = (S.genera[gn[0]] = S.genera[gn[0]] || { id: gn[0], tn: gn[1], l: gn[2], species: [] });
      G.species.push({ id: x.id, g: x.g, tn: x.tn, s: x.s, l: nm(x), img: x.img, ih: x.ih, m: x.m, sl: x.sl }); }
    const graph = { id: fam?.[0], tn: fam?.[1], l: fam?.[2] || {}, subs: Object.values(subs).map((S) => ({ ...S, genera: Object.values(S.genera).map((G) => ({ ...G, species: G.species.sort((a, b) => b.sl - a.sl).map(({ sl, ...rest }) => rest) })).sort((a, b) => b.species.length - a.species.length) })) };
    const geo = P.range ? rangeCells(fileURLToPath(new URL(`../profiles/${P.slug || 'lion'}.gbif.json`, import.meta.url)), P.range) : null;
    writeFileSync(join(pDir, `${pid}.json`), JSON.stringify({ graph, geo }));
    index.profiles.push(+pid);
  }
  index.sitemaps = smList;
  index.pages = Object.fromEntries(locales.map((l) => [l, urls[l].length]));
  log(`faunary: ${index.total} records, pages ${Object.values(index.pages).reduce((a, b) => a + b, 0)}`);
  return index;
}
