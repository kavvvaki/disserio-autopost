// Mycora data enrichment (build-time, run by hand): node data/enrich.mjs
// For every species in fungi.json: GBIF usage key, observations per month (all years), top countries,
// Wikidata labels in the site's 40 languages and IUCN conservation status (P141) where Wikidata has it.
// Output: data/enrich.json (fungi.json stays untouched). Every value keeps its source.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
const HERE = new URL('.', import.meta.url);
const D = JSON.parse(readFileSync(new URL('fungi.json', HERE)));
const OUT = new URL('enrich.json', HERE);
const prev = existsSync(OUT) ? JSON.parse(readFileSync(OUT)) : { species: {} };
const LOCS = ['en', 'ru', 'de', 'es', 'fr', 'it', 'pt', 'nl', 'pl', 'tr', 'uk', 'id', 'vi', 'kk', 'zh', 'ja', 'ko', 'ar', 'hi', 'th', 'cs', 'sv', 'he', 'fa', 'ro', 'hu', 'el', 'fi', 'da', 'nb', 'sk', 'hr', 'sr', 'bg', 'ms', 'lt', 'lv', 'et', 'bn', 'sw'];
const IUCN = { Q211005: 'LC', Q719675: 'NT', Q278113: 'VU', Q11394: 'EN', Q219127: 'CR', Q239509: 'EW', Q237350: 'EX', Q3245245: 'DD' };
const UA = { 'user-agent': 'Mycora/1.0 (https://mycora.disserio.com; info@soavtor.org)' };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function get(url, tries = 4) {
  for (let i = 0; i < tries; i++) { try { const r = await fetch(url, { headers: UA }); if (r.ok) return r.json(); if (r.status === 429 || r.status >= 500) { await sleep(1500 * (i + 1)); continue; } return null; } catch { await sleep(1500 * (i + 1)); } }
  return null;
}
const out = { generated: new Date().toISOString(), sources: { gbif: 'https://www.gbif.org (occurrence search facets, all years)', wikidata: 'https://www.wikidata.org (labels, P141)' }, species: prev.species || {} };

// 1) GBIF: key, months, countries
const todo = D.species.filter((s) => !out.species[s.slug]?.gbif);
let done = 0;
async function gbifOne(s) {
  const m = await get(`https://api.gbif.org/v1/species/match?name=${encodeURIComponent(s.lat)}&kingdom=Fungi&strict=true`);
  const rec = (out.species[s.slug] ||= {});
  if (!m || !m.usageKey || m.matchType === 'NONE') { rec.gbif = 0; return; }
  const key = m.acceptedUsageKey || m.usageKey; rec.gbif = key;
  const f = await get(`https://api.gbif.org/v1/occurrence/search?taxonKey=${key}&limit=0&facet=month&facet=country&month.facetLimit=12&country.facetLimit=12&hasGeospatialIssue=false`);
  if (f) {
    rec.occ = f.count;
    const months = Array(12).fill(0); for (const c of f.facets?.find((x) => x.field === 'MONTH')?.counts || []) months[+c.name - 1] = c.count; rec.months = months;
    rec.countries = (f.facets?.find((x) => x.field === 'COUNTRY')?.counts || []).map((c) => [c.name, c.count]);
  }
}
const pool = async (items, n, fn) => { let i = 0; await Promise.all(Array.from({ length: n }, async () => { while (i < items.length) { const it = items[i++]; await fn(it); if (++done % 50 === 0) { console.log('gbif', done, '/', items.length); writeFileSync(OUT, JSON.stringify(out)); } } })); };
await pool(todo, 6, gbifOne);

// 2) Wikidata labels + IUCN status
const withQ = D.species.filter((s) => s.q);
for (let i = 0; i < withQ.length; i += 50) {
  const batch = withQ.slice(i, i + 50);
  const r = await get(`https://www.wikidata.org/w/api.php?action=wbgetentities&format=json&props=labels|claims&languages=${LOCS.join('|')}|zh-hans|zh-cn|sr-ec|nn|no&ids=${batch.map((s) => s.q).join('|')}`);
  for (const s of batch) {
    const e = r?.entities?.[s.q]; if (!e) continue; const rec = (out.species[s.slug] ||= {});
    const L = {}; const lab = e.labels || {};
    for (const l of LOCS) { const v = lab[l]?.value || (l === 'zh' && (lab['zh-hans']?.value || lab['zh-cn']?.value)) || (l === 'sr' && lab['sr-ec']?.value) || (l === 'nb' && (lab.no?.value || lab.nn?.value)); if (v && v !== s.lat) L[l] = v; }
    rec.wd = L;
    const st = e.claims?.P141?.[0]?.mainsnak?.datavalue?.value?.id; if (st && IUCN[st]) rec.iucn = IUCN[st];
  }
  console.log('wikidata', Math.min(i + 50, withQ.length), '/', withQ.length);
  await sleep(300);
}
writeFileSync(OUT, JSON.stringify(out));
const v = Object.values(out.species);
console.log({ species: v.length, gbif: v.filter((x) => x.gbif).length, months: v.filter((x) => x.months?.some(Boolean)).length, iucn: v.filter((x) => x.iucn).length, labelsAvg: Math.round(v.reduce((a, x) => a + Object.keys(x.wd || {}).length, 0) / v.length) });
