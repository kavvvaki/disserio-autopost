// Translation tool for Normal Life Office.
//   node i18n/tool.mjs extract        → i18n/src/en.json: every visible English string, flat "path": "text"
//   node i18n/tool.mjs build <loc>    → i18n/<loc>.mjs (site strings) from i18n/src/<loc>.json
//   node i18n/tool.mjs check <loc>    → lists missing / extra keys and broken {placeholders}
// lang.mjs reads i18n/src/<loc>.json at build time and fills data.mjs / extra.mjs / x.mjs for that language.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = dirname(fileURLToPath(import.meta.url));

export function flatten(loc, mods) {
  const { en, D, E, X } = mods; const out = {};
  const walk = (pre, v) => { if (typeof v === 'string') out[pre] = v; else if (Array.isArray(v)) v.forEach((x, i) => walk(`${pre}.${i}`, x)); else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) walk(`${pre}.${k}`, x); };
  walk('i18n', en); walk('x', X[loc]);
  for (const k of Object.keys(out)) if (/^i18n\.(home\.stats|home\.statAvg|fx\.simNote|fx\.archive|fx\.filed$)/.test(k)) delete out[k]; // no longer shown
  const t = (o) => o && (o[loc] ?? null);
  for (const d of D.DEPTS) for (const f of ['t', 'd', 'wait']) if (t(d[f])) out[`DEPTS.${d.slug}.${f}`] = t(d[f]);
  for (const a of D.APPS) { for (const f of ['t', 'd']) if (t(a[f])) out[`APPS.${a.slug}.${f}`] = t(a[f]); (t(a.req) || []).forEach((r, i) => { out[`APPS.${a.slug}.req.${i}`] = r; }); }
  for (const c of D.CERTS) for (const f of ['t', 'b']) if (t(c[f])) out[`CERTS.${c.slug}.${f}`] = t(c[f]);
  for (const k of ['REASONS', 'CLAUSES', 'NEXT', 'APPEAL_LEVELS', 'STEPS']) (D[k][loc] || []).forEach((s, i) => { out[`${k}.${i}`] = s; });
  for (const c of E.CASES) for (const f of ['t', 'v']) if (t(c[f])) out[`CASES.${c.no}.${f}`] = t(c[f]);
  E.TEST.forEach((q, i) => { if (t(q.q)) out[`TEST.${i}.q`] = t(q.q); q.a.forEach(([a], k) => { if (t(a)) out[`TEST.${i}.a.${k}`] = t(a); }); });
  E.LEVELS.forEach((l, i) => { for (const f of ['t', 'd']) if (t(l[f])) out[`LEVELS.${i}.${f}`] = t(l[f]); });
  for (const [id, n] of Object.entries(E.MAZE)) { if (t(n.t)) out[`MAZE.${id}.t`] = t(n.t); n.o.forEach(([o], k) => { if (t(o)) out[`MAZE.${id}.o.${k}`] = t(o); }); }
  return out;
}
// Put a flat translation into the shared data objects as [loc] and return the nested site strings.
export function apply(loc, flat, mods) {
  const { D, E, X } = mods; const site = {}; const x = structuredClone(X.en);
  const setPath = (root, path, v) => { const ks = path.split('.'); let o = root; ks.slice(0, -1).forEach((k, i) => { if (o[k] == null) o[k] = /^\d+$/.test(ks[i + 1]) ? [] : {}; o = o[k]; }); o[ks.at(-1)] = v; };
  const by = (list, key) => new Map(list.map((o) => [String(o[key]), o]));
  const DEP = by(D.DEPTS, 'slug'), APP = by(D.APPS, 'slug'), CER = by(D.CERTS, 'slug'), CAS = by(E.CASES, 'no');
  const put = (o, f, v) => { if (o && o[f]) o[f][loc] = v; };
  for (const [k, v] of Object.entries(flat)) {
    const p = k.split('.'); const [h, a, b, c] = p;
    if (h === 'i18n') setPath(site, p.slice(1).join('.'), v);
    else if (h === 'x') setPath(x, p.slice(1).join('.'), v);
    else if (h === 'DEPTS') put(DEP.get(a), b, v);
    else if (h === 'APPS') { const o = APP.get(a); if (!o) continue; if (b === 'req') { (o.req[loc] ||= [])[+c] = v; } else put(o, b, v); }
    else if (h === 'CERTS') put(CER.get(a), b, v);
    else if (['REASONS', 'CLAUSES', 'NEXT', 'APPEAL_LEVELS', 'STEPS'].includes(h)) (D[h][loc] ||= [])[+a] = v;
    else if (h === 'CASES') put(CAS.get(a), b, v);
    else if (h === 'TEST') { const q = E.TEST[+a]; if (!q) continue; if (b === 'q') q.q[loc] = v; else if (q.a[+c]) q.a[+c][0][loc] = v; }
    else if (h === 'LEVELS') put(E.LEVELS[+a], b, v);
    else if (h === 'MAZE') { const n = E.MAZE[a]; if (!n) continue; if (b === 't') n.t[loc] = v; else if (n.o[+c]) n.o[+c][0][loc] = v; }
  }
  X[loc] = x; return site;
}
async function mods() {
  return { en: (await import('./en.mjs')).default, D: await import('../data.mjs'), E: await import('../extra.mjs'), X: (await import('./x.mjs')).default };
}
const ph = (s) => (String(s).match(/\{\w+\}/g) || []).sort().join(',');
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [cmd, loc] = process.argv.slice(2); const M = await mods(); mkdirSync(join(HERE, 'src'), { recursive: true });
  if (cmd === 'extract') { const f = flatten('en', M); writeFileSync(join(HERE, 'src', 'en.json'), JSON.stringify(f, null, 1)); console.log(Object.keys(f).length, 'strings'); }
  if (cmd === 'check' || cmd === 'build') {
    const en = JSON.parse(readFileSync(join(HERE, 'src', 'en.json'), 'utf8')); const tr = JSON.parse(readFileSync(join(HERE, 'src', `${loc}.json`), 'utf8'));
    const miss = Object.keys(en).filter((k) => !(k in tr)); const extra = Object.keys(tr).filter((k) => !(k in en)); const bad = Object.keys(en).filter((k) => k in tr && ph(en[k]) !== ph(tr[k]));
    console.log(loc, { strings: Object.keys(tr).length, missing: miss.length, extra: extra.length, placeholders: bad.length }); if (miss.length) console.log('missing', miss.slice(0, 20)); if (bad.length) console.log('bad', bad.slice(0, 20));
    if (cmd === 'build') { const site = apply(loc, tr, M); writeFileSync(join(HERE, `${loc}.mjs`), `// Generated by i18n/tool.mjs from i18n/src/${loc}.json. Edit the JSON, then run: node i18n/tool.mjs build ${loc}\nexport default ${JSON.stringify(site, null, 1)};\n`); }
    if (miss.length || bad.length) process.exitCode = 1;
  }
}
