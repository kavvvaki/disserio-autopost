// Onomia v2 data: canonical records from data/model.json.gz (built by data/model.py) + derived facts.
// Derived values are arithmetic on the sources (peak year, latest year, totals); nothing is estimated.
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';

const M = JSON.parse(gunzipSync(readFileSync(new URL('./data/model.json.gz', import.meta.url))).toString('utf8'));
export const POPMETA = M.meta.pop; // { us: {source,url,licence,note,y0,y1,tot,cc}, no: {...} }
export const RECORDS = M.records;
export const BY = new Map(RECORDS.map((r) => [r.k, r]));
export const PAGES = RECORDS.filter((r) => r.pg);
export const GEO = JSON.parse(readFileSync(new URL('./data/geo/world.json', import.meta.url)));

// Syllables: vowel groups in the Latin spelling (approximation for filtering only; labelled as such in the UI).
const VOW = /[aeiouyàáâãäåæèéêëìíîïòóôõöøùúûüýÿœ]+/gi;
export const syllables = (s) => Math.max(1, ((s || '').normalize('NFC').match(VOW) || []).length);
export const fold = (s) => String(s || '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '');

// Popularity facts per record and country: peak (share), latest year count, all-time births.
export function popFacts(r) {
  const out = {};
  for (const [cc, bys] of Object.entries(r.pop || {})) {
    let best = null, latest = null, total = 0;
    for (const [sex, { c, s }] of Object.entries(bys)) {
      const y0c = c[0], y0s = s[0];
      for (let i = 1; i < s.length; i++) { const v = s[i]; if (v != null && (!best || v > best.v)) best = { y: y0s + i - 1, v, sex }; }
      for (let i = 1; i < c.length; i++) { const v = c[i]; if (v) total += v; }
      const ly = y0c + c.length - 2; const lv = c[c.length - 1];
      if (lv && (!latest || ly > latest.y || (ly === latest.y && lv > latest.n))) latest = { y: ly, n: lv, sex };
    }
    out[cc] = { best, latest, total };
  }
  return out;
}

// Stable shard for client data files (same function in app/core.js).
export const SHARDS = 256;
export function shardOf(k) { let h = 5381; for (let i = 0; i < k.length; i++) h = ((h * 33) ^ k.charCodeAt(i)) >>> 0; return h % SHARDS; }

// Origin languages with enough documented names to deserve a list page.
export function originCounts() {
  const c = new Map();
  for (const r of PAGES) for (const l of r.lng || []) if (!l.startsWith('~')) c.set(l, (c.get(l) || 0) + 1);
  return [...c].filter(([, n]) => n >= 8).sort((a, b) => b[1] - a[1]);
}
