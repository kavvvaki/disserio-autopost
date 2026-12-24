// Onomia v2 data fetcher (Wikidata CC0 + Wikipedia CC BY-SA summaries) → raw/*.json. Resumable.
// node fetch2.mjs labels40 | ipa | sitelinks | wp
import { writeFileSync, readFileSync, existsSync, mkdirSync } from 'node:fs';
const OUT = new URL('./raw/', import.meta.url); mkdirSync(new URL('./raw/wp/', import.meta.url), { recursive: true });
const UA = 'OnomiaBot/2.0 (https://onomia.disserio.com; info@soavtor.org)';
export const L40 = ['en', 'es', 'de', 'fr', 'pt', 'it', 'nl', 'pl', 'tr', 'ru', 'uk', 'kk', 'vi', 'id', 'zh', 'ja', 'ko', 'ar', 'hi', 'th', 'cs', 'sv', 'he', 'fa', 'ro', 'hu', 'el', 'fi', 'da', 'nb', 'sk', 'hr', 'sr', 'bg', 'ms', 'lt', 'lv', 'et', 'bn', 'sw'];
const NEW = L40.slice(14);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const load = (f, d) => (existsSync(new URL(f, OUT)) ? JSON.parse(readFileSync(new URL(f, OUT))) : d);
const save = (f, d) => writeFileSync(new URL(f, OUT), JSON.stringify(d));
const qid = (u) => u.replace('http://www.wikidata.org/entity/', '');
const V = (ids) => ids.map((q) => `wd:${q}`).join(' ');
const chunk = (a, n) => { const o = []; for (let i = 0; i < a.length; i += n) o.push(a.slice(i, i + n)); return o; };
async function pool(items, n, fn) { let i = 0; await Promise.all(Array.from({ length: n }, async () => { while (i < items.length) { const k = i++; await fn(items[k], k); } })); }
async function sparql(q, tries = 7) {
  for (let i = 0; i < tries; i++) {
    try {
      const r = await fetch('https://query.wikidata.org/sparql', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded', accept: 'application/sparql-results+json', 'user-agent': UA }, body: new URLSearchParams({ query: q }) });
      if (r.status === 429 || r.status >= 500) { await sleep(8000 * (i + 1)); continue; }
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return (await r.json()).results.bindings;
    } catch (e) { if (i === tries - 1) throw e; await sleep(5000 * (i + 1)); }
  }
  throw new Error('sparql failed');
}
const sel = load('sel.json', []);
const ids = sel.map((s) => s[0]);

async function labels40() {
  const lab = load('labels40.json', {});
  const todo = chunk(ids.filter((q) => !lab[q]), 1200); let n = 0;
  const f = `FILTER(LANG(?l) IN (${NEW.map((l) => `"${l}"`).join(',')}))`;
  await pool(todo, 3, async (b) => {
    const rows = await sparql(`SELECT ?n ?l WHERE { VALUES ?n { ${V(b)} } ?n rdfs:label ?l . ${f} }`);
    for (const q of b) lab[q] = {};
    for (const r of rows) lab[qid(r.n.value)][r.l['xml:lang']] = r.l.value;
    if (++n % 5 === 0) { save('labels40.json', lab); console.log('labels40', n, '/', todo.length); }
  });
  save('labels40.json', lab); console.log('labels40 done', Object.keys(lab).length);
}

async function ipa() {
  const out = load('ipa.json', {}); if (Object.keys(out).length) return console.log('ipa cached');
  for (const b of chunk(ids, 4000)) {
    const rows = await sparql(`SELECT ?n ?v ?lang WHERE { VALUES ?n { ${V(b)} } ?n p:P898 ?st . ?st ps:P898 ?v . OPTIONAL { ?st pq:P407 ?lang } }`);
    for (const r of rows) { const q = qid(r.n.value); (out[q] ||= []).push([r.v.value, r.lang ? qid(r.lang.value) : null]); }
    console.log('ipa batch', rows.length);
  }
  save('ipa.json', out); console.log('ipa done', Object.keys(out).length);
}

// Sitelinks (article titles) in the 40 site languages, for the page set (raw/pageset.json written by build).
async function sitelinks() {
  const set = load('pageset.json', []); const sl = load('sitelinks.json', {});
  const wikis = L40.map((l) => `<https://${l === 'nb' ? 'no' : l}.wikipedia.org/>`).join(' ');
  const todo = chunk(set.filter((q) => !sl[q]), 400); let n = 0;
  await pool(todo, 3, async (b) => {
    const rows = await sparql(`SELECT ?n ?w ?t WHERE { VALUES ?n { ${V(b)} } VALUES ?w { ${wikis} } ?a schema:about ?n; schema:isPartOf ?w; schema:name ?t }`);
    for (const q of b) sl[q] = {};
    for (const r of rows) { let l = r.w.value.match(/https:\/\/([a-z-]+)\./)[1]; if (l === 'no') l = 'nb'; sl[qid(r.n.value)][l] = r.t.value; }
    if (++n % 5 === 0) { save('sitelinks.json', sl); console.log('sitelinks', n, '/', todo.length); }
  });
  save('sitelinks.json', sl); console.log('sitelinks done');
}

// Wikipedia lead summaries (REST), per language file raw/wp/<lang>.json: { qid: [title, extract] }.
async function wp() {
  const sl = load('sitelinks.json', {});
  const byLang = {}; for (const [q, m] of Object.entries(sl)) for (const [l, t] of Object.entries(m)) (byLang[l] ||= []).push([q, t]);
  const jobs = [];
  const files = {};
  for (const [l, arr] of Object.entries(byLang)) { files[l] = load(`wp/${l}.json`, {}); for (const [q, t] of arr) if (!files[l][q]) jobs.push([l, q, t]); }
  console.log('wp jobs', jobs.length);
  let n = 0, fail = 0;
  await pool(jobs, 16, async ([l, q, t]) => {
    const host = `${l === 'nb' ? 'no' : l}.wikipedia.org`;
    for (let i = 0; i < 5; i++) {
      try {
        const r = await fetch(`https://${host}/api/rest_v1/page/summary/${encodeURIComponent(t.replace(/ /g, '_'))}`, { headers: { 'user-agent': UA, accept: 'application/json' } });
        if (r.status === 429) { await sleep(3000 * (i + 1)); continue; }
        if (!r.ok) { files[l][q] = ['', '']; break; }
        const j = await r.json();
        files[l][q] = [j.title || t, (j.extract || '').slice(0, 1400)];
        break;
      } catch { await sleep(2000 * (i + 1)); if (i === 4) fail++; }
    }
    if (++n % 500 === 0) { for (const [k, v] of Object.entries(files)) save(`wp/${k}.json`, v); console.log('wp', n, '/', jobs.length, 'fail', fail); }
  });
  for (const [k, v] of Object.entries(files)) save(`wp/${k}.json`, v);
  console.log('wp done', n, 'fail', fail);
}

async function people40() {
  const set = new Set(load('pageset.json', [])); const ppl = load('people.json', {}); const out = load('people40.json', {});
  const ids = [...new Set(Object.entries(ppl).filter(([q]) => set.has(q)).flatMap(([, a]) => a.slice(0, 8).map((x) => x[0])))].filter((h) => !out[h]);
  const f = `FILTER(LANG(?l) IN (${NEW.map((l) => `"${l}"`).join(',')}))`;
  const todo = chunk(ids, 400); let n = 0;
  await pool(todo, 3, async (b) => {
    const rows = await sparql(`SELECT ?n ?l WHERE { VALUES ?n { ${V(b)} } ?n rdfs:label ?l . ${f} }`);
    for (const q of b) out[q] = { l: {} };
    for (const r of rows) out[qid(r.n.value)].l[r.l['xml:lang']] = r.l.value;
    if (++n % 10 === 0) { save('people40.json', out); console.log('people40', n, '/', todo.length); }
  });
  save('people40.json', out); console.log('people40 done', Object.keys(out).length);
}

const stages = { labels40, ipa, sitelinks, wp, people40 };
for (const s of process.argv.slice(2)) await stages[s]();
