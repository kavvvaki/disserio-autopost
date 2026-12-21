// Onomia data fetcher: Wikidata (CC0) via SPARQL → raw/*.json. node fetch.mjs [stage...]
// Stages: names → sel → labels → props → langs → agg → people → peopledet → countries → wiki (optional).
// Resumable: each stage keeps what is already on disk. FRESH=1 refetches a stage.
import { writeFileSync, readFileSync, existsSync, mkdirSync } from 'node:fs';
const OUT = new URL('./raw/', import.meta.url); mkdirSync(OUT, { recursive: true });
const UA = 'OnomiaBot/1.0 (https://onomia.disserio.com; info@soavtor.org)';
export const LANGS = ['en', 'es', 'de', 'fr', 'pt', 'it', 'nl', 'pl', 'tr', 'ru', 'uk', 'kk', 'vi', 'id'];
// given name (any), male, female, unisex
export const TYPES = { Q202444: 'u', Q12308941: 'm', Q11879590: 'f', Q3409032: 'u' };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const save = (f, d) => writeFileSync(new URL(f, OUT), JSON.stringify(d));
const load = (f, d) => (process.env.FRESH?.split(',').includes(f) ? d : existsSync(new URL(f, OUT)) ? JSON.parse(readFileSync(new URL(f, OUT))) : d);
const qid = (u) => u.replace('http://www.wikidata.org/entity/', '');
const V = (ids) => ids.map((q) => `wd:${q}`).join(' ');
const langFilter = `FILTER(LANG(?l) IN (${LANGS.map((l) => `"${l}"`).join(',')}))`;

async function sparql(q, tries = 6) {
  for (let i = 0; i < tries; i++) {
    try {
      const r = await fetch('https://query.wikidata.org/sparql', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded', accept: 'application/sparql-results+json', 'user-agent': UA }, body: new URLSearchParams({ query: q }) });
      if (r.status === 429 || r.status >= 500) { await sleep(6000 * (i + 1)); continue; }
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return (await r.json()).results.bindings;
    } catch (e) { if (i === tries - 1) throw e; await sleep(4000 * (i + 1)); }
  }
  throw new Error('sparql failed');
}
async function pool(items, n, fn) { let i = 0; await Promise.all(Array.from({ length: n }, async () => { while (i < items.length) { const k = i++; await fn(items[k], k); } })); }
const chunk = (a, n) => { const o = []; for (let i = 0; i < a.length; i += n) o.push(a.slice(i, i + n)); return o; };

// 1. Every given-name item with its type and sitelink count; people count per name.
async function stageNames() {
  if (load('names.json', null)) return;
  const names = {};
  for (const [t, g] of Object.entries(TYPES)) {
    const rows = await sparql(`SELECT ?n ?sl WHERE { ?n wdt:P31 wd:${t}; wikibase:sitelinks ?sl }`);
    for (const r of rows) { const q = qid(r.n.value); const prev = names[q]; const gg = prev && prev[0] !== g ? 'u' : g; names[q] = [gg, +r.sl.value]; }
    console.log('type', t, rows.length);
  }
  const use = await sparql('SELECT ?n (COUNT(?h) AS ?c) WHERE { ?h wdt:P735 ?n } GROUP BY ?n HAVING (COUNT(?h) >= 2)');
  const usage = {}; for (const r of use) usage[qid(r.n.value)] = +r.c.value;
  save('names.json', names); save('usage.json', usage);
  console.log('names', Object.keys(names).length, 'usage', Object.keys(usage).length);
}

// 2. Selection: a name earns a page if real people carry it or it has encyclopedic coverage.
async function stageSel() {
  if (load('sel.json', null)) return;
  const names = load('names.json', {}), usage = load('usage.json', {});
  const sel = Object.entries(names).filter(([q, [, sl]]) => (usage[q] || 0) >= 4 || sl >= 3).map(([q, [g, sl]]) => [q, g, usage[q] || 0, sl]);
  sel.sort((a, b) => b[2] - a[2] || b[3] - a[3]);
  save('sel.json', sel); console.log('selected', sel.length);
}

// 3. Labels in site locales (+ native name, script) per name.
async function stageLabels() {
  const sel = load('sel.json', []); const labels = load('labels.json', {});
  const todo = chunk(sel.map((s) => s[0]).filter((q) => !labels[q]), 1500); let n = 0;
  await pool(todo, 3, async (b) => {
    const rows = await sparql(`SELECT ?n ?l WHERE { VALUES ?n { ${V(b)} } ?n rdfs:label ?l . ${langFilter} }`);
    for (const q of b) labels[q] = labels[q] || {};
    for (const r of rows) labels[qid(r.n.value)][r.l['xml:lang']] = r.l.value;
    if (++n % 5 === 0) { save('labels.json', labels); console.log('labels', n, '/', todo.length); }
  });
  save('labels.json', labels);
}

// 4. Statements: native label P1705, script P282, language P407, variants P460/P1533, named after P138, Wikipedia titles.
async function stageProps() {
  const sel = load('sel.json', []); const props = load('props.json', {});
  const todo = chunk(sel.map((s) => s[0]).filter((q) => !props[q]), 800); let n = 0;
  const wikis = LANGS.map((l) => `<https://${l}.wikipedia.org/>`).join(' ');
  await pool(todo, 3, async (b) => {
    const [st, wk] = await Promise.all([
      sparql(`SELECT ?n ?p ?v WHERE { VALUES ?n { ${V(b)} } VALUES ?p { wdt:P1705 wdt:P282 wdt:P407 wdt:P460 wdt:P1533 wdt:P138 wdt:P1889 } ?n ?p ?v }`),
      sparql(`SELECT ?n ?w ?t WHERE { VALUES ?n { ${V(b)} } VALUES ?w { ${wikis} } ?a schema:about ?n; schema:isPartOf ?w; schema:name ?t }`),
    ]);
    for (const q of b) props[q] = { nat: [], scr: [], lng: [], var: [], aft: [], dif: [], wiki: {} };
    const key = { P1705: 'nat', P282: 'scr', P407: 'lng', P460: 'var', P1533: 'var', P138: 'aft', P1889: 'dif' };
    for (const r of st) {
      const p = r.p.value.split('/').pop(); const k = key[p]; const v = r.v.type === 'uri' ? qid(r.v.value) : r.v.value;
      const o = props[qid(r.n.value)][k]; if (!o.includes(v)) o.push(v);
    }
    for (const r of wk) props[qid(r.n.value)].wiki[r.w.value.split('//')[1].split('.')[0]] = r.t.value;
    if (++n % 5 === 0) { save('props.json', props); console.log('props', n, '/', todo.length); }
  });
  save('props.json', props);
}

// 5. Labels for referenced languages, scripts, variant names outside the selection.
async function stageLangs() {
  const props = load('props.json', {}); const ref = load('refs.json', {}); const sel = new Set(load('sel.json', []).map((s) => s[0]));
  const need = new Set();
  for (const p of Object.values(props)) for (const k of ['scr', 'lng', 'var', 'aft', 'dif']) for (const v of p[k]) if (/^Q\d+$/.test(v) && !sel.has(v)) need.add(v);
  const todo = chunk([...need].filter((q) => !ref[q]), 1500);
  await pool(todo, 3, async (b) => {
    const rows = await sparql(`SELECT ?n ?l WHERE { VALUES ?n { ${V(b)} } ?n rdfs:label ?l . ${langFilter} }`);
    for (const q of b) ref[q] = ref[q] || {};
    for (const r of rows) ref[qid(r.n.value)][r.l['xml:lang']] = r.l.value;
  });
  save('refs.json', ref); console.log('refs', Object.keys(ref).length);
}

// Batches sized by how many people carry the names (keeps each query well under the 60 s limit).
function weighted(sel, done, cap) {
  const out = []; let cur = [], w = 0;
  for (const [q, , u] of sel) { if (done[q] || !u) continue; if (cur.length && (w + u > cap || cur.length >= 400)) { out.push(cur); cur = []; w = 0; } cur.push(q); w += u; }
  if (cur.length) out.push(cur); return out;
}

// 6. Per-name aggregates over real people: births per decade, top citizenships, sex split.
async function stageAgg() {
  const sel = load('sel.json', []); const agg = load('agg.json', {});
  const todo = weighted(sel, agg, +process.env.CAP || 6000); let n = 0, fail = 0;
  await pool(todo, 2, async (b) => {
    try {
      const [dec, cty] = await Promise.all([
        sparql(`SELECT ?n ?d (COUNT(DISTINCT ?h) AS ?c) WHERE { VALUES ?n { ${V(b)} } ?h wdt:P735 ?n; wdt:P569 ?b . BIND(FLOOR(YEAR(?b)/10)*10 AS ?d) } GROUP BY ?n ?d`),
        sparql(`SELECT ?n ?k (COUNT(DISTINCT ?h) AS ?c) WHERE { VALUES ?n { ${V(b)} } ?h wdt:P735 ?n; wdt:P27 ?k } GROUP BY ?n ?k`),
      ]);
      for (const q of b) agg[q] = { dec: {}, cty: {} };
      for (const r of dec) { if (!r.d) continue; const d = +r.d.value; if (d >= 1000 && d <= 2030) agg[qid(r.n.value)].dec[d] = +r.c.value; }
      for (const r of cty) agg[qid(r.n.value)].cty[qid(r.k.value)] = +r.c.value;
    } catch (e) { if (!fail++) console.log('agg error', String(e).slice(0, 200)); }
    if (++n % 10 === 0) { save('agg.json', agg); console.log('agg', n, '/', todo.length, 'fail', fail); }
  });
  save('agg.json', agg); console.log('agg done, fail', fail);
}

// 7. Best-known people per name (by sitelinks): ids only.
async function stagePeople() {
  const sel = load('sel.json', []); const ppl = load('people.json', {});
  const todo = weighted(sel, ppl, +process.env.CAP || 12000); let n = 0, fail = 0;
  await pool(todo, 2, async (b) => {
    try {
      const rows = await sparql(`SELECT ?n ?h ?sl WHERE { VALUES ?n { ${V(b)} } ?h wdt:P735 ?n; wdt:P31 wd:Q5; wikibase:sitelinks ?sl . FILTER(?sl >= 6) }`);
      const by = {}; for (const q of b) by[q] = [];
      for (const r of rows) by[qid(r.n.value)].push([qid(r.h.value), +r.sl.value]);
      for (const q of b) ppl[q] = by[q].sort((x, y) => y[1] - x[1]).slice(0, 10);
    } catch (e) { if (!fail++) console.log('people error', String(e).slice(0, 200)); }
    if (++n % 10 === 0) { save('people.json', ppl); console.log('people', n, '/', todo.length, 'fail', fail); }
  });
  save('people.json', ppl); console.log('people done, fail', fail);
}

// 8. Details for those people: labels + descriptions in site locales, birth/death year, occupation.
async function stagePeopleDet() {
  const ppl = load('people.json', {}); const det = load('peopledet.json', {});
  const ids = [...new Set(Object.values(ppl).flat().map(([h]) => h))].filter((h) => !det[h]);
  const todo = chunk(ids, 400); let n = 0;
  await pool(todo, 3, async (b) => {
    const [lab, dsc, yr] = await Promise.all([
      sparql(`SELECT ?n ?l WHERE { VALUES ?n { ${V(b)} } ?n rdfs:label ?l . ${langFilter} }`),
      sparql(`SELECT ?n ?l WHERE { VALUES ?n { ${V(b)} } ?n schema:description ?l . ${langFilter} }`),
      sparql(`SELECT ?n (MIN(YEAR(?b)) AS ?by) (MIN(YEAR(?d)) AS ?dy) (SAMPLE(?s) AS ?sex) WHERE { VALUES ?n { ${V(b)} } OPTIONAL { ?n wdt:P569 ?b } OPTIONAL { ?n wdt:P570 ?d } OPTIONAL { ?n wdt:P21 ?s } } GROUP BY ?n`),
    ]);
    for (const q of b) det[q] = { l: {}, d: {} };
    for (const r of lab) det[qid(r.n.value)].l[r.l['xml:lang']] = r.l.value;
    for (const r of dsc) det[qid(r.n.value)].d[r.l['xml:lang']] = r.l.value;
    for (const r of yr) { const o = det[qid(r.n.value)]; if (r.by) o.b = +r.by.value; if (r.dy) o.x = +r.dy.value; if (r.sex) o.s = qid(r.sex.value); }
    if (++n % 10 === 0) { save('peopledet.json', det); console.log('peopledet', n, '/', todo.length); }
  });
  save('peopledet.json', det);
}

// 9. Countries referenced by citizenships: ISO code + labels.
async function stageCountries() {
  const agg = load('agg.json', {}); const ctry = load('countries.json', {});
  const ids = [...new Set(Object.values(agg).flatMap((a) => Object.keys(a.cty)))].filter((q) => /^Q\d+$/.test(q) && !ctry[q]);
  for (const b of chunk(ids, 1200)) {
    const [lab, iso] = await Promise.all([
      sparql(`SELECT ?n ?l WHERE { VALUES ?n { ${V(b)} } ?n rdfs:label ?l . ${langFilter} }`),
      sparql(`SELECT ?n ?iso WHERE { VALUES ?n { ${V(b)} } ?n wdt:P297 ?iso }`),
    ]);
    for (const q of b) ctry[q] = { l: {} };
    for (const r of lab) ctry[qid(r.n.value)].l[r.l['xml:lang']] = r.l.value;
    for (const r of iso) ctry[qid(r.n.value)].iso = r.iso.value;
  }
  save('countries.json', ctry); console.log('countries', Object.keys(ctry).length);
}

// 10. Optional: first sentences of the Wikipedia article on the name (CC BY-SA, attributed on the page).
async function stageWiki() {
  const props = load('props.json', {}); const wiki = load('wiki.json', {});
  const jobs = {}; for (const [q, p] of Object.entries(props)) for (const [l, t] of Object.entries(p.wiki)) if (!wiki[`${l}:${q}`]) (jobs[l] ||= []).push([q, t]);
  let blocked = 0;
  for (const [l, list] of Object.entries(jobs)) {
    for (const b of chunk(list, 20)) {
      const u = `https://${l}.wikipedia.org/w/api.php?${new URLSearchParams({ action: 'query', prop: 'extracts', exintro: 1, explaintext: 1, exsentences: 3, exlimit: 20, redirects: 1, format: 'json', titles: b.map((x) => x[1]).join('|') })}`;
      let j = null;
      for (let i = 0; i < 4 && !j; i++) { const r = await fetch(u, { headers: { 'user-agent': UA } }).catch(() => null); if (r?.ok) j = await r.json().catch(() => null); else await sleep(8000 * (i + 1)); }
      if (!j) { if (++blocked > 5) { save('wiki.json', wiki); console.log('wiki: rate-limited, stopping'); return; } continue; }
      const byTitle = {}; for (const p of Object.values(j.query?.pages || {})) byTitle[p.title] = p.extract || '';
      const norm = {}; for (const x of j.query?.normalized || []) norm[x.from] = x.to; const red = {}; for (const x of j.query?.redirects || []) red[x.from] = x.to;
      for (const [q, t] of b) { let tt = norm[t] || t; tt = red[tt] || tt; const ex = byTitle[tt]; if (ex) wiki[`${l}:${q}`] = ex.slice(0, 700); }
      await sleep(300);
    }
    save('wiki.json', wiki); console.log('wiki', l, list.length);
  }
}

const STAGES = { names: stageNames, sel: stageSel, labels: stageLabels, props: stageProps, langs: stageLangs, agg: stageAgg, people: stagePeople, peopledet: stagePeopleDet, countries: stageCountries, wiki: stageWiki };
if (import.meta.url === `file://${process.argv[1]}`) {
  const want = process.argv.slice(2); const list = want.length ? want : Object.keys(STAGES).filter((s) => s !== 'wiki');
  for (const s of list) { const t = Date.now(); await STAGES[s](); console.log(`== ${s} ${Math.round((Date.now() - t) / 1000)}s`); }
}
