// Herbaria data fetcher (from the Faunary pipeline): Wikidata (CC0) → raw/*.json. node fetch.mjs [stage]
// Stages: ids → props → labels → taxa. Resumable: each stage skips work already on disk.
import { writeFileSync, readFileSync, existsSync, mkdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
const OUT = new URL('./raw/', import.meta.url); mkdirSync(OUT, { recursive: true });
const UA = 'HerbariaBot/1.0 (https://herbaria.disserio.com; info@soavtor.org)';
const LANGS = ['en', 'es', 'de', 'fr', 'pt', 'it', 'nl', 'pl', 'tr', 'ru', 'uk', 'kk', 'vi', 'id'];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const save = (f, d) => writeFileSync(new URL(f, OUT), JSON.stringify(d));
const load = (f, d) => (existsSync(new URL(f, OUT)) ? JSON.parse(readFileSync(new URL(f, OUT))) : d);

async function sparql(q, tries = 5) {
  for (let i = 0; i < tries; i++) {
    try {
      const r = await fetch('https://query.wikidata.org/sparql', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded', accept: 'application/sparql-results+json', 'user-agent': UA }, body: new URLSearchParams({ query: q }) });
      if (r.status === 429 || r.status >= 500) { await sleep(5000 * (i + 1)); continue; }
      const j = await r.json(); return j.results.bindings;
    } catch { await sleep(4000 * (i + 1)); }
  }
  throw new Error('sparql failed');
}
async function api(params, tries = 5) {
  const u = `https://www.wikidata.org/w/api.php?${new URLSearchParams({ format: 'json', ...params })}`;
  for (let i = 0; i < tries; i++) {
    try { const r = await fetch(u, { headers: { 'user-agent': UA } }); if (r.status === 429 || r.status >= 500) { await sleep(4000 * (i + 1)); continue; } return await r.json(); } catch { await sleep(3000 * (i + 1)); }
  }
  throw new Error('api failed');
}
const qid = (u) => u.replace('http://www.wikidata.org/entity/', '');
async function pool(items, n, fn) { let i = 0; await Promise.all(Array.from({ length: n }, async () => { while (i < items.length) { const k = i++; await fn(items[k], k); } })); }

export const GROUPS = [
  ['orchids', 'Q25308', 4], ['roses', 'Q46299', 4], ['cacti', 'Q14560', 3],
  ['succulents', 'Q155938', 3], ['succulents', 'Q156219', 3], ['succulents', 'Q14554941', 3],
  ['carnivorous', 'Q156185', 2], ['carnivorous', 'Q2704296', 2], ['carnivorous', 'Q834427', 2], ['carnivorous', 'Q161952', 2],
  ['ferns', 'Q373615', 3], ['ferns', 'Q1149748', 3], ['conifers', 'Q132825', 3], ['conifers', 'Q5605610', 3], ['conifers', 'Q10788836', 2],
  ['grasses', 'Q43238', 4], ['legumes', 'Q44448', 5], ['daisies', 'Q25400', 6], ['mints', 'Q53476', 4], ['palms', 'Q14080', 3],
  ['bulbs', 'Q53480', 3], ['bulbs', 'Q155848', 3], ['bulbs', 'Q155941', 3],
  ['tropicals', 'Q48227', 3], ['tropicals', 'Q156529', 3], ['tropicals', 'Q161189', 3], ['tropicals', 'Q156686', 3],
  ['edibles', 'Q134172', 3], ['edibles', 'Q8314', 3], ['edibles', 'Q146030', 3], ['edibles', 'Q26220', 3], ['edibles', 'Q156525', 3], ['edibles', 'Q156888', 3], ['edibles', 'Q145794', 3],
  ['trees', 'Q145977', 4], ['trees', 'Q156563', 5], ['trees', 'Q27147', 4], ['trees', 'Q26538', 4], ['trees', 'Q156579', 4], ['trees', 'Q156551', 5], ['trees', 'Q975872', 4], ['trees', 'Q156569', 5],
  ['wildflowers', 'Q145869', 4], ['wildflowers', 'Q156584', 4], ['wildflowers', 'Q53475', 4], ['wildflowers', 'Q37021', 4],
  ['mosses', 'Q25347', 2],
];
// storage key in ids.json: the group name, or name~QID for further roots of the same group
export const gkey = ([g, q]) => (GROUPS.find((x) => x[0] === g)[1] === q ? g : `${g}~${q}`);
export const BREEDS = [];

async function stageIds() {
  const ids = load('ids.json', {});
  for (const entry of GROUPS) { const [, q, minSl] = entry; const g = gkey(entry);
    if (ids[g]) continue;
    let rows; try { rows = await sparql(`SELECT DISTINCT ?s ?sl WHERE { ?s wdt:P105 wd:Q7432; wdt:P171+ wd:${q}; wdt:P18 ?img; wikibase:sitelinks ?sl . FILTER(?sl >= ${minSl}) }`, 2); } catch { console.log('skip', g); continue; }
    ids[g] = rows.map((r) => [qid(r.s.value), +r.sl.value]); save('ids.json', ids); console.log(g, ids[g].length);
  }
  for (const [g, q] of BREEDS) {
    const k = `breed:${g}`; if (ids[k]) continue;
    const rows = await sparql(`SELECT DISTINCT ?s ?sl WHERE { ?s wdt:P31 wd:${q}; wikibase:sitelinks ?sl . }`);
    ids[k] = rows.map((r) => [qid(r.s.value), +r.sl.value]); save('ids.json', ids); console.log(k, ids[k].length);
  }
}

// Core numeric/statement props via SPARQL in VALUES batches.
async function stageProps() {
  const ids = load('ids.json', {}); const props = load('props.json', {});
  const all = [...new Set(Object.values(ids).flat().map(([q]) => q))].filter((q) => !props[q]);
  const batches = []; for (let i = 0; i < all.length; i += 250) batches.push(all.slice(i, i + 250));
  let done = 0;
  await pool(batches, 3, async (b) => {
    const rows = await sparql(`SELECT ?s ?tn ?parent ?iucn ?img ?mass ?massU ?len ?lenU ?hgt ?hgtU ?life ?lifeU ?origin ?map WHERE { VALUES ?s { ${b.map((q) => `wd:${q}`).join(' ')} }
      OPTIONAL { ?s wdt:P225 ?tn } OPTIONAL { ?s wdt:P171 ?parent } OPTIONAL { ?s wdt:P141 ?iucn } OPTIONAL { ?s wdt:P18 ?img } OPTIONAL { ?s wdt:P181 ?map } OPTIONAL { ?s wdt:P495 ?origin }
      OPTIONAL { ?s p:P2067/psv:P2067 [ wikibase:quantityAmount ?mass; wikibase:quantityUnit ?massU ] } OPTIONAL { ?s p:P2043/psv:P2043 [ wikibase:quantityAmount ?len; wikibase:quantityUnit ?lenU ] }
      OPTIONAL { ?s p:P2048/psv:P2048 [ wikibase:quantityAmount ?hgt; wikibase:quantityUnit ?hgtU ] } OPTIONAL { ?s p:P2250/psv:P2250 [ wikibase:quantityAmount ?life; wikibase:quantityUnit ?lifeU ] } }`);
    for (const r of rows) {
      const q = qid(r.s.value); const p = props[q] || (props[q] = {});
      const set = (k, v) => { if (v != null && p[k] == null) p[k] = v; };
      set('tn', r.tn?.value); set('parent', r.parent && qid(r.parent.value)); set('iucn', r.iucn && qid(r.iucn.value));
      set('img', r.img && decodeURIComponent(r.img.value.split('/Special:FilePath/')[1] || '')); set('map', r.map && decodeURIComponent(r.map.value.split('/Special:FilePath/')[1] || ''));
      set('origin', r.origin && qid(r.origin.value));
      for (const [k, v, u] of [['mass', r.mass, r.massU], ['len', r.len, r.lenU], ['hgt', r.hgt, r.hgtU], ['life', r.life, r.lifeU]]) if (v && !p[k]) p[k] = [+v.value, qid(u.value)];
    }
    for (const q of b) props[q] = props[q] || {};
    done += b.length; if (done % 2500 < 250) { save('props.json', props); console.log('props', done, '/', all.length); }
  });
  save('props.json', props);
}

// Labels, descriptions, wiki titles in 14 languages.
async function stageLabels(file = 'labels.json', idsOverride) {
  const labels = load(file, {});
  const all = (idsOverride || [...new Set(Object.values(load('ids.json', {})).flat().map(([q]) => q))]).filter((q) => !labels[q]);
  const batches = []; for (let i = 0; i < all.length; i += 50) batches.push(all.slice(i, i + 50));
  let done = 0;
  await pool(batches, 4, async (b) => {
    const j = await api({ action: 'wbgetentities', ids: b.join('|'), props: 'labels|descriptions|sitelinks', languages: LANGS.join('|'), sitefilter: LANGS.map((l) => `${l}wiki`).join('|') });
    for (const [q, e] of Object.entries(j.entities || {})) {
      const o = { l: {}, d: {}, w: {} };
      for (const l of LANGS) { if (e.labels?.[l]) o.l[l] = e.labels[l].value; if (e.descriptions?.[l]) o.d[l] = e.descriptions[l].value; if (e.sitelinks?.[`${l}wiki`]) o.w[l] = e.sitelinks[`${l}wiki`].title; }
      labels[q] = o;
    }
    done += b.length; if (done % 5000 < 50) { save(file, labels); console.log(file, done, '/', all.length); }
  });
  save(file, labels);
}

// Walk the parent chain up to class for every taxon; keep rank, latin name and labels.
async function stageTaxa() {
  const props = load('props.json', {}); const taxa = load('taxa.json', {});
  let frontier = [...new Set(Object.values(props).map((p) => p.parent).filter(Boolean))].filter((q) => !taxa[q]);
  const STOP = new Set(['Q7377', 'Q5113', 'Q10811', 'Q10908', 'Q127282', 'Q25371', 'Q1358', 'Q25349', 'Q1390', 'Q25364', 'Q29719', 'Q1440', 'Q10855', 'Q152']);
  for (let depth = 0; frontier.length && depth < 8; depth++) {
    const batches = []; for (let i = 0; i < frontier.length; i += 300) batches.push(frontier.slice(i, i + 300));
    await pool(batches, 3, async (b) => {
      const rows = await sparql(`SELECT ?s ?tn ?rank ?parent WHERE { VALUES ?s { ${b.map((q) => `wd:${q}`).join(' ')} } OPTIONAL { ?s wdt:P225 ?tn } OPTIONAL { ?s wdt:P105 ?rank } OPTIONAL { ?s wdt:P171 ?parent } }`);
      for (const r of rows) { const q = qid(r.s.value); const t = taxa[q] || (taxa[q] = {}); t.tn = t.tn || r.tn?.value; t.rank = t.rank || (r.rank && qid(r.rank.value)); t.parent = t.parent || (r.parent && qid(r.parent.value)); }
      for (const q of b) taxa[q] = taxa[q] || {};
    });
    const ranks = new Set(['Q7432', 'Q34740', 'Q35409', 'Q36602', 'Q37517']);
    frontier = [...new Set(Object.entries(taxa).filter(([q, t]) => t.parent && !STOP.has(q) && t.rank !== 'Q37517' && !taxa[t.parent]).map(([, t]) => t.parent))];
    void ranks; save('taxa.json', taxa); console.log('taxa depth', depth, Object.keys(taxa).length, 'next', frontier.length);
  }
  const keep = Object.entries(taxa).filter(([, t]) => ['Q34740', 'Q35409', 'Q36602', 'Q37517'].includes(t.rank)).map(([q]) => q);
  await stageLabels('taxa-labels.json', keep);
}

// Countries + IUCN labels for origin/conservation.
async function stageRefs() {
  const props = load('props.json', {});
  const ids = [...new Set(Object.values(props).flatMap((p) => [p.origin]).filter(Boolean))];
  await stageLabels('ref-labels.json', ids);
}

// All quantity values (mass/length/height/lifespan) with units: Wikidata often lists newborn or per-sex values first.
async function stageQuant() {
  const ids = load('ids.json', {}); const qv = process.env.FRESH ? {} : load('quant.json', {});
  const all = [...new Set(Object.values(ids).flat().map(([q]) => q))].filter((q) => !qv[q]);
  const batches = []; for (let i = 0; i < all.length; i += 200) batches.push(all.slice(i, i + 200));
  let done = 0;
  await pool(batches, 3, async (b) => {
    const rows = await sparql(`SELECT ?s ?p ?v ?u WHERE { VALUES ?s { ${b.map((q) => `wd:${q}`).join(' ')} } VALUES (?p ?ps ?psv) { ("m" p:P2067 psv:P2067) ("len" p:P2043 psv:P2043) ("hgt" p:P2048 psv:P2048) ("life" p:P2250 psv:P2250) }
      ?s ?ps ?st . ?st ?psv [ wikibase:quantityAmount ?v; wikibase:quantityUnit ?u ] . MINUS { ?st wikibase:rank wikibase:DeprecatedRank }
      MINUS { ?st pq:P3831 ?role . VALUES ?role { wd:Q4128476 wd:Q1096542 wd:Q12916 wd:Q17087811 wd:Q193840 wd:Q187920 } } }`);
    for (const q of b) qv[q] = qv[q] || {};
    for (const r of rows) { const o = qv[qid(r.s.value)]; (o[r.p.value] = o[r.p.value] || []).push([+r.v.value, qid(r.u.value)]); }
    done += b.length; if (done % 4000 < 200) { save('quant.json', qv); console.log('quant', done, '/', all.length); }
  });
  save('quant.json', qv);
}

// Extra facts: instance-of (fossil/extinct), habitat, main food, taxon range → continents.
async function stageExtra() {
  const ids = load('ids.json', {}); const ex = process.env.FRESH ? {} : load('extra.json', {});
  const all = [...new Set(Object.values(ids).flat().map(([q]) => q))].filter((q) => !ex[q]);
  const batches = []; for (let i = 0; i < all.length; i += 250) batches.push(all.slice(i, i + 250));
  let done = 0;
  await pool(batches, 3, async (b) => {
    const rows = await sparql(`SELECT ?s ?p ?v WHERE { VALUES ?s { ${b.map((q) => `wd:${q}`).join(' ')} } VALUES (?p ?pp) { ("i" wdt:P31) ("h" wdt:P2974) ("f" wdt:P1034) ("c" wdt:P9714) } ?s ?pp ?v . }`);
    for (const q of b) ex[q] = ex[q] || {};
    for (const r of rows) { if (r.v.type !== 'uri') continue; const o = ex[qid(r.s.value)]; const k = r.p.value; (o[k] = o[k] || []).push(qid(r.v.value)); }
    done += b.length; if (done % 5000 < 250) { save('extra.json', ex); console.log('extra', done, '/', all.length); }
  });
  save('extra.json', ex);
  // country → continent, habitat/food labels
  const countries = [...new Set(Object.values(ex).flatMap((o) => o.c || []))];
  const cont = load('continents.json', {});
  const todo = countries.filter((c) => !(c in cont)); const cb = []; for (let i = 0; i < todo.length; i += 300) cb.push(todo.slice(i, i + 300));
  for (const b of cb) { const rows = await sparql(`SELECT ?c ?k WHERE { VALUES ?c { ${b.map((q) => `wd:${q}`).join(' ')} } ?c wdt:P30 ?k . }`); for (const q of b) cont[q] = cont[q] || []; for (const r of rows) cont[qid(r.c.value)].push(qid(r.k.value)); }
  save('continents.json', cont);
  const refs = [...new Set(Object.values(ex).flatMap((o) => [...(o.h || []), ...(o.f || [])]))];
  await stageLabels('extra-labels.json', refs);
}

// Photo credits from Commons: author + licence for every card photo.
async function stageCredits() {
  const props = load('props.json', {}); const cr = load('credits.json', {});
  const files = [...new Set(Object.values(props).map((p) => p.img).filter(Boolean))].filter((f) => !(f in cr));
  const batches = []; for (let i = 0; i < files.length; i += 50) batches.push(files.slice(i, i + 50));
  let done = 0;
  await pool(batches, 3, async (b) => {
    const u = `https://commons.wikimedia.org/w/api.php?${new URLSearchParams({ format: 'json', action: 'query', prop: 'imageinfo', iiprop: 'extmetadata', iiextmetadatafilter: 'Artist|LicenseShortName', titles: b.map((f) => `File:${f}`).join('|') })}`;
    let j; for (let i = 0; i < 5; i++) { try { const r = await fetch(u, { headers: { 'user-agent': UA } }); if (r.ok) { j = await r.json(); break; } } catch {} await sleep(3000 * (i + 1)); }
    const norm = {}; for (const n of j?.query?.normalized || []) norm[n.to] = n.from;
    for (const pg of Object.values(j?.query?.pages || {})) {
      const t = norm[pg.title] || pg.title; const f = t.replace(/^File:/, '');
      const m = pg.imageinfo?.[0]?.extmetadata || {};
      const a = String(m.Artist?.value || '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim().slice(0, 80);
      cr[f] = [a, String(m.LicenseShortName?.value || '').slice(0, 30)];
    }
    for (const f of b) if (!(f in cr)) cr[f] = ['', ''];
    done += b.length; if (done % 2500 < 50) { save('credits.json', cr); console.log('credits', done, '/', files.length); }
  });
  save('credits.json', cr);
}

// Real photos for species whose Wikidata image is a botanical plate or scan: iNaturalist (CC0/BY/BY-SA), then GBIF.
// Result per species: [urlTemplate with {s} size, author, licence, sourcePage] or null.
const FREE = new Set(['cc0', 'cc-by', 'cc-by-sa']);
async function getJson(u, tries = 4) { for (let i = 0; i < tries; i++) { try { const r = await fetch(u, { headers: { 'user-agent': UA, accept: 'application/json' } }); if (r.status === 429 || r.status >= 500) { await sleep(5000 * (i + 1)); continue; } if (!r.ok) return null; return await r.json(); } catch { await sleep(3000 * (i + 1)); } } return null; }
const inatTpl = (u) => u.replace(/\/(square|small|medium|large|original)\.(jpe?g|png)$/i, '/{s}.$2');
async function stagePhotos() {
  const { BAD_IMG } = await import('../slug.mjs');
  const props = load('props.json', {}); const ids = load('ids.json', {}); const out = load('photos.json', {});
  const want = [...new Set(Object.values(ids).flat().map(([q]) => q))].filter((q) => (!props[q]?.img || BAD_IMG.test(props[q].img)) && !(q in out));
  console.log('photos: need', want.length);
  const ext = load('photos-ids.json', {});
  const todo = want.filter((q) => !(q in ext)); const batches = []; for (let i = 0; i < todo.length; i += 300) batches.push(todo.slice(i, i + 300));
  for (const b of batches) {
    const rows = await sparql(`SELECT ?s ?inat ?gbif WHERE { VALUES ?s { ${b.map((q) => `wd:${q}`).join(' ')} } OPTIONAL { ?s wdt:P3151 ?inat } OPTIONAL { ?s wdt:P846 ?gbif } }`);
    for (const q of b) ext[q] = ext[q] || {};
    for (const r of rows) { const o = ext[qid(r.s.value)]; if (r.inat && !o.i) o.i = r.inat.value; if (r.gbif && !o.g) o.g = r.gbif.value; }
  }
  // iNaturalist id by exact scientific name where Wikidata has none
  for (const q of want.filter((x) => !ext[x].i && !ext[x].n && props[x]?.tn)) {
    const j = await getJson(`https://api.inaturalist.org/v1/taxa?q=${encodeURIComponent(props[q].tn)}&is_active=true&per_page=5`); await sleep(1100);
    const t = (j?.results || []).find((x) => x.name === props[q].tn && x.iconic_taxon_name === 'Plantae');
    ext[q].n = 1; if (t) ext[q].i = String(t.id);
    if (Math.random() < 0.02) save('photos-ids.json', ext);
  }
  save('photos-ids.json', ext);
  // 1) iNaturalist taxon photos, 30 taxa per request
  const byInat = {}; for (const q of want) if (ext[q]?.i) byInat[ext[q].i] = q;
  const iids = Object.keys(byInat);
  for (let i = 0; i < iids.length; i += 30) {
    const j = await getJson(`https://api.inaturalist.org/v1/taxa/${iids.slice(i, i + 30).join(',')}`); await sleep(1100);
    for (const t of j?.results || []) {
      const q = byInat[t.id]; if (!q) continue;
      const ph = (t.taxon_photos || []).map((x) => x.photo).find((p) => FREE.has(p.license_code) && /inaturalist-open-data/.test(p.medium_url || p.url || ''));
      if (ph) out[q] = [inatTpl(ph.medium_url || ph.url), ph.attribution_name || '', ph.license_code.toUpperCase().replace('CC-', 'CC '), `https://www.inaturalist.org/photos/${ph.id}`];
    }
    if (i % 600 === 0) { save('photos.json', out); console.log('inat taxa', i, '/', iids.length, 'found', Object.keys(out).length); }
  }
  save('photos.json', out);
  // 2) iNaturalist research-grade observation photos, 40 taxa per request (a few rounds), then one by one
  const obsPick = (o) => { const ph = o?.photos?.find((p) => FREE.has(p.license_code)); return ph ? [inatTpl(ph.url.replace('/square.', '/medium.')), (ph.attribution || '').replace(/^\(c\)\s*/i, '').replace(/,.*$/, ''), ph.license_code.toUpperCase().replace('CC-', 'CC '), `https://www.inaturalist.org/observations/${o.id}`] : null; };
  const inatOf = {}; for (const q of want) if (ext[q]?.i) inatOf[ext[q].i] = q;
  let left = want.filter((x) => !out[x] && ext[x]?.i);
  for (let round = 0; round < 3 && left.length; round++) {
    for (let i = 0; i < left.length; i += 40) {
      const b = left.slice(i, i + 40).filter((q) => !out[q]); if (!b.length) continue;
      const j = await getJson(`https://api.inaturalist.org/v1/observations?taxon_id=${b.map((q) => ext[q].i).join(',')}&photo_license=cc0,cc-by,cc-by-sa&quality_grade=research&per_page=200&photos=true&order_by=votes`); await sleep(1100);
      for (const o of j?.results || []) { const q = inatOf[o.taxon?.id]; if (q && !out[q]) { const h = obsPick(o); if (h) out[q] = h; } }
      if ((i / 40) % 50 === 0) { save('photos.json', out); console.log('inat obs round', round, i, '/', left.length, 'found', Object.values(out).filter(Boolean).length); }
    }
    left = left.filter((q) => !out[q]);
  }
  for (const q of left.slice(0, 3000)) {
    const j = await getJson(`https://api.inaturalist.org/v1/observations?taxon_id=${ext[q].i}&photo_license=cc0,cc-by,cc-by-sa&quality_grade=research&order_by=votes&per_page=1&photos=true`); await sleep(1100);
    out[q] = obsPick(j?.results?.[0]);
  }
  save('photos.json', out);
  // 3) GBIF occurrence images under open licences
  for (const q of want.filter((x) => !out[x] && ext[x]?.g)) {
    let hit = null;
    for (const lic of ['CC0_1_0', 'CC_BY_4_0']) {
      const j = await getJson(`https://api.gbif.org/v1/occurrence/search?taxonKey=${ext[q].g}&mediaType=StillImage&license=${lic}&basisOfRecord=HUMAN_OBSERVATION&limit=5`); await sleep(300);
      for (const occ of j?.results || []) { const m = (occ.media || []).find((x) => x.type === 'StillImage' && /^https?:/.test(x.identifier || '') && !/herbari|specimen/i.test(`${x.identifier} ${x.title || ''}`)); if (m) { hit = [`https://api.gbif.org/v1/image/cache/{s}x/occurrence/${occ.key}/media/${createHash('md5').update(m.identifier).digest('hex')}`, m.rightsHolder || m.creator || occ.recordedBy || '', lic === 'CC0_1_0' ? 'CC0' : 'CC BY', `https://www.gbif.org/occurrence/${occ.key}`]; break; } }
      if (hit) break;
    }
    out[q] = hit;
    if (Object.keys(out).length % 100 === 0) save('photos.json', out);
  }
  save('photos.json', out);
  const got = want.filter((q) => out[q]).length; console.log('photos: found', got, 'of', want.length);
}

// Every plant species with a research-grade, openly licensed iNaturalist photo → Wikidata items (ids.json key "more").
async function stageExpand() {
  const ids = load('ids.json', {}); const inat = load('inat-species.json', {});
  if (!inat._done) {
    for (let page = (inat._page || 0) + 1; ; page++) {
      const j = await getJson(`https://api.inaturalist.org/v1/observations/species_counts?taxon_id=47126&quality_grade=research&photo_license=cc0,cc-by,cc-by-sa&per_page=500&page=${page}`); await sleep(1500);
      const rs = j?.results || []; for (const r of rs) if (r.taxon?.rank === 'species') inat[r.taxon.id] = r.count;
      inat._page = page; if (page % 10 === 0) { save('inat-species.json', inat); console.log('inat species page', page, Object.keys(inat).length); }
      if (rs.length < 500) break;
    }
    inat._done = 1; save('inat-species.json', inat);
  }
  const known = new Set(Object.entries(ids).filter(([k]) => k !== 'more').flatMap(([, v]) => v.map(([q]) => q)));
  const all = Object.keys(inat).filter((k) => !k.startsWith('_'));
  const more = new Map((ids.more || []).map((x) => [x[0], x]));
  const seen = load('inat-q.json', {});
  const todo = all.filter((i) => !(i in seen)); console.log('expand: inat species', all.length, 'to map', todo.length);
  const batches = []; for (let i = 0; i < todo.length; i += 400) batches.push(todo.slice(i, i + 400));
  let n = 0;
  await pool(batches, 2, async (b) => {
    const rows = await sparql(`SELECT ?s ?i ?sl WHERE { VALUES ?i { ${b.map((x) => `"${x}"`).join(' ')} } ?s wdt:P3151 ?i; wikibase:sitelinks ?sl . }`);
    for (const x of b) seen[x] = seen[x] || null;
    for (const r of rows) { const q = qid(r.s.value); seen[r.i.value] = q; if (!known.has(q) && !more.has(q)) more.set(q, [q, +r.sl.value]); }
    if (++n % 20 === 0) { save('inat-q.json', seen); ids.more = [...more.values()]; save('ids.json', ids); console.log('expand mapped', n * 400, '/', todo.length, 'new', more.size); }
  });
  save('inat-q.json', seen); ids.more = [...more.values()]; save('ids.json', ids);
  console.log('expand: new species', more.size);
}

if (import.meta.url === `file://${process.argv[1]}`) {
const stage = process.argv[2] || 'all';
if (stage === 'ids' || stage === 'all') await stageIds();
if (stage === 'props' || stage === 'all') await stageProps();
if (stage === 'labels' || stage === 'all') await stageLabels();
if (stage === 'taxa' || stage === 'all') await stageTaxa();
if (stage === 'refs' || stage === 'all') await stageRefs();
if (stage === 'credits' || stage === 'all') await stageCredits();
if (stage === 'quant' || stage === 'all') await stageQuant();
if (stage === 'extra' || stage === 'all') await stageExtra();
if (stage === 'expand') await stageExpand();
if (stage === 'photos' || stage === 'all') await stagePhotos();
console.log('done', stage);
}
