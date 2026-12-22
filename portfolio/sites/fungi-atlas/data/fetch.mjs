// Downloads raw fungi data into data/raw (not committed). Sources:
//  - iNaturalist API: most-observed fungi species (research grade), photos (CC0/CC BY/CC BY-SA only), common names per locale, taxonomy
//  - Wikidata (CC0): localized labels and mushroom morphology (cap shape, hymenium, stipe, spore print, ecology, edibility)
import { mkdirSync, writeFileSync, existsSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAW = join(dirname(fileURLToPath(import.meta.url)), 'raw'); mkdirSync(RAW, { recursive: true });
const UA = { 'User-Agent': 'DisserioBot/1.0 (info@soavtor.org)' };
const LANGS = ['en', 'es', 'de', 'fr', 'pt', 'it', 'nl', 'pl', 'tr', 'ru', 'uk', 'kk', 'vi', 'id'];
const OK_LIC = new Set(['cc0', 'cc-by', 'cc-by-sa']);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const has = (f) => existsSync(join(RAW, f)); const save = (f, d) => writeFileSync(join(RAW, f), JSON.stringify(d)); const load = (f) => JSON.parse(readFileSync(join(RAW, f), 'utf8'));
async function J(url, tries = 6) {
  for (let i = 0; i < tries; i++) { try { const r = await fetch(url, { headers: UA }); if (r.ok) return r.json(); if (r.status !== 429 && r.status < 500) throw new Error(`${r.status} ${url}`); } catch (e) { if (i === tries - 1) throw e; } await sleep(3000 * (i + 1)); }
}

// 1. Most-observed fungi species (Fungi incl. lichens = taxon 47170)
if (!has('counts.json')) {
  const out = [];
  for (let page = 1; page <= 8; page++) { const d = await J(`https://api.inaturalist.org/v1/observations/species_counts?taxon_id=47170&quality_grade=research&rank=species&per_page=500&page=${page}`); out.push(...d.results.map((r) => ({ id: r.taxon.id, n: r.count, name: r.taxon.name }))); console.log('counts', out.length); await sleep(1100); }
  save('counts.json', out);
}
const counts = load('counts.json');

// 2. Taxa details (ancestors, photos with licences, Wikipedia) for the top 3000, 30 per request
if (!has('taxa.json')) {
  const out = {}; const ids = counts.slice(0, 3000).map((c) => c.id);
  for (let i = 0; i < ids.length; i += 30) {
    const d = await J(`https://api.inaturalist.org/v1/taxa/${ids.slice(i, i + 30).join(',')}?all_names=false`);
    for (const t of d.results) out[t.id] = { name: t.name, en: t.preferred_common_name || null, anc: (t.ancestors || []).filter((a) => ['kingdom', 'phylum', 'class', 'order', 'family', 'genus'].includes(a.rank)).map((a) => [a.rank, a.name, a.id]), photos: (t.taxon_photos || []).map((p) => p.photo).filter((p) => OK_LIC.has(p.license_code)).slice(0, 4).map((p) => ({ url: p.url, lic: p.license_code, by: p.attribution })), wiki: t.wikipedia_url || null, ext: t.extinct || false };
    if (i % 300 === 0) console.log('taxa', i); await sleep(1100);
  }
  save('taxa.json', out);
}
const taxa = load('taxa.json');
const picked = counts.filter((c) => taxa[c.id]?.photos.length).slice(0, 1200).map((c) => c.id);
console.log('with free photo', picked.length);

// 3. Common names per locale (iNaturalist), 30 taxa per request
for (const l of LANGS.filter((x) => x !== 'en')) {
  const f = `names-${l}.json`; if (has(f)) continue; const out = {};
  for (let i = 0; i < picked.length; i += 30) { const d = await J(`https://api.inaturalist.org/v1/taxa/${picked.slice(i, i + 30).join(',')}?locale=${l}`); for (const t of d.results) if (t.preferred_common_name) out[t.id] = t.preferred_common_name; await sleep(1100); }
  save(f, out); console.log('names', l, Object.keys(out).length);
}

// 4. Wikidata: items by iNaturalist taxon ID (P3151) with labels and morphology
async function sparql(q) { for (let i = 0; i < 5; i++) { const r = await fetch('https://query.wikidata.org/sparql?query=' + encodeURIComponent(q), { headers: { ...UA, Accept: 'application/sparql-results+json' } }); if (r.ok) return (await r.json()).results.bindings; await sleep(4000 * (i + 1)); } throw new Error('sparql'); }
if (!has('wd.json')) {
  const out = {};
  for (let i = 0; i < picked.length; i += 120) {
    const vals = picked.slice(i, i + 120).map((id) => `"${id}"`).join(' ');
    const b = await sparql(`SELECT ?inat ?item ?p ?v WHERE { VALUES ?inat { ${vals} } ?item wdt:P3151 ?inat. OPTIONAL { VALUES ?p { wdt:P789 wdt:P784 wdt:P783 wdt:P786 wdt:P787 wdt:P788 } ?item ?p ?v } }`);
    for (const x of b) { const id = x.inat.value; const o = (out[id] ||= { q: x.item.value.split('/').pop(), m: {} }); if (x.p) { const k = x.p.value.split('/').pop(); const v = x.v.value.split('/').pop(); (o.m[k] ||= []).includes(v) || o.m[k].push(v); } }
    const lb = await sparql(`SELECT ?inat ${LANGS.map((l) => '?' + l).join(' ')} WHERE { VALUES ?inat { ${vals} } ?item wdt:P3151 ?inat. ${LANGS.map((l) => `OPTIONAL{?item rdfs:label ?${l} FILTER(lang(?${l})="${l}")}`).join(' ')} }`);
    for (const x of lb) { const o = out[x.inat.value]; if (o) o.n = Object.fromEntries(LANGS.filter((l) => x[l]).map((l) => [l, x[l].value])); }
    console.log('wd', i, Object.keys(out).length); await sleep(1500);
  }
  save('wd.json', out);
}
// 5. Labels of morphology values
if (!has('wd-values.json')) {
  const wd = load('wd.json'); const vals = [...new Set(Object.values(wd).flatMap((o) => Object.values(o.m).flat()))];
  const b = await sparql(`SELECT ?v ${LANGS.map((l) => '?' + l).join(' ')} WHERE { VALUES ?v { ${vals.map((v) => 'wd:' + v).join(' ')} } ${LANGS.map((l) => `OPTIONAL{?v rdfs:label ?${l} FILTER(lang(?${l})="${l}")}`).join(' ')} }`);
  save('wd-values.json', Object.fromEntries(b.map((x) => [x.v.value.split('/').pop(), Object.fromEntries(LANGS.filter((l) => x[l]).map((l) => [l, x[l].value]))])));
}
console.log('done');
