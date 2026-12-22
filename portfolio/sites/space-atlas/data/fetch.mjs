// Downloads raw sky data into data/raw (not committed). Sources:
//  - HYG database v4.1 (CC BY-SA 4.0, astronexus) — positions, distances, spectra, luminosity
//  - d3-celestial (BSD-3, Olaf Frohn) — constellation lines, borders, Messier, Milky Way
//  - Wikidata (CC0) — localized names of stars, constellations and Messier objects
import { mkdirSync, writeFileSync, existsSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAW = join(dirname(fileURLToPath(import.meta.url)), 'raw'); mkdirSync(RAW, { recursive: true });
const UA = { 'User-Agent': 'DisserioBot/1.0 (info@soavtor.org)' };
const LANGS = ['en', 'es', 'de', 'fr', 'pt', 'it', 'nl', 'pl', 'tr', 'ru', 'uk', 'kk', 'vi', 'id'];

async function get(url, file) {
  const f = join(RAW, file); if (existsSync(f)) return;
  const r = await fetch(url, { headers: UA }); if (!r.ok) throw new Error(`${url}: ${r.status}`);
  writeFileSync(f, Buffer.from(await r.arrayBuffer())); console.log('got', file);
}
await get('https://raw.githubusercontent.com/astronexus/HYG-Database/main/hyg/CURRENT/hygdata_v41.csv', 'hyg.csv');
for (const f of ['constellations.json', 'constellations.lines.json', 'constellations.borders.json', 'messier.json', 'mw.json'])
  await get(`https://raw.githubusercontent.com/ofrohn/d3-celestial/master/data/${f}`, `d3-${f}`);

async function sparql(q) {
  for (let i = 0; i < 5; i++) {
    const r = await fetch('https://query.wikidata.org/sparql?query=' + encodeURIComponent(q), { headers: { ...UA, Accept: 'application/sparql-results+json' } });
    if (r.ok) return (await r.json()).results.bindings;
    await new Promise((s) => setTimeout(s, 3000 * (i + 1)));
  }
  throw new Error('sparql failed');
}
const labels = (v) => LANGS.map((l) => `OPTIONAL{?item rdfs:label ?${l} FILTER(lang(?${l})="${l}")}`).join(' ');
const row = (b) => Object.fromEntries(LANGS.filter((l) => b[l]).map((l) => [l, b[l].value]));

// Constellations by IAU abbreviation
if (!existsSync(join(RAW, 'wd-constellations.json'))) {
  const b = await sparql(`SELECT ?item ?abbr ${LANGS.map((l) => '?' + l).join(' ')} WHERE { ?item wdt:P31 wd:Q8928; wdt:P1813 ?abbr. ${labels()} }`);
  writeFileSync(join(RAW, 'wd-constellations.json'), JSON.stringify(Object.fromEntries(b.map((x) => [x.abbr.value, { q: x.item.value.split('/').pop(), ...row(x) }]))));
}
// Messier objects by catalog code "M 1".."M 110" (Messier catalogue Q14530)
if (!existsSync(join(RAW, 'wd-messier.json'))) {
  const b = await sparql(`SELECT ?item ?code ?dist ?unit ${LANGS.map((l) => '?' + l).join(' ')} WHERE { ?item p:P528 ?s. ?s ps:P528 ?code; pq:P972 wd:Q14530. OPTIONAL{?item p:P2583/psv:P2583 [wikibase:quantityAmount ?dist; wikibase:quantityUnit ?unit]} ${labels()} }`);
  const out = {}; for (const x of b) { const k = x.code.value.replace(/\s+/g, ''); out[k] ||= { q: x.item.value.split('/').pop(), ...row(x) }; if (x.dist && !out[k].dist) out[k].dist = [Number(x.dist.value), x.unit.value.split('/').pop()]; }
  writeFileSync(join(RAW, 'wd-messier.json'), JSON.stringify(out));
}
// Stars by HR number, in chunks
if (!existsSync(join(RAW, 'wd-stars.json'))) {
  const hrs = readFileSync(join(RAW, 'hyg.csv'), 'utf8').split('\n').slice(1).map((l) => l.split(',')).filter((c) => c[3] && c[13] && Number(c[13]) < 5.2).map((c) => `HR ${c[3]}`);
  const out = {};
  for (let i = 0; i < hrs.length; i += 150) {
    const b = await sparql(`SELECT ?item ?code ${LANGS.map((l) => '?' + l).join(' ')} WHERE { VALUES ?code { ${hrs.slice(i, i + 150).map((h) => `"${h}"`).join(' ')} } ?item wdt:P528 ?code. ${labels()} }`);
    for (const x of b) out[x.code.value.slice(3)] ||= { q: x.item.value.split('/').pop(), ...row(x) };
    console.log('stars', i, Object.keys(out).length);
  }
  writeFileSync(join(RAW, 'wd-stars.json'), JSON.stringify(out));
}
console.log('done');
