// Packs the buildings of four cities. Usage: node tools/brickyear/data.mjs <folder with ams3.json rot3.json nyb.json par.json>
// City file (gzip): varints. Buildings go by year; each: year step, exactness (0 exact, 1 period, 2 unknown), height in dm, points, first point, steps in 0.5 m.
import { readFileSync, writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { finder, open } from '../../sites/brickyear/engine/pack.mjs';
import { TO } from '../../sites/brickyear/engine/geo.mjs';
import { gunzipSync } from 'node:zlib';
import { FIX, SIGHTS } from './sights.mjs';
const DIR = process.argv[2], OUT = 'sites/brickyear/data', rd = (f) => JSON.parse(readFileSync(`${DIR}/${f}.json`, 'utf8')), info = {};
const END = { 1: 1800, 2: 1850, 3: 1914, 5: 1939, 6: 1967, 7: 1975, 8: 1981, 9: 1989, 10: 1999, 11: 2007, 12: 2024 };
const flat = (lon, lat) => { const k = Math.PI / 180 * 6371008.8, c = Math.cos(lat * Math.PI / 180); return ([x, y]) => [(x - lon) * k * c, (y - lat) * k]; }, grid = (x0, y0) => ([x, y]) => [x - x0, y - y0];
const area = (p) => { let s = 0; for (let i = 0, j = p.length - 1; i < p.length; j = i++) s += p[j][0] * p[i][1] - p[i][0] * p[j][1]; return s / 2; };
const slim = (p, e) => { const keep = new Uint8Array(p.length); const go = (a, b) => { let m = 0, k = 0; const [ax, ay] = p[a], [bx, by] = p[b], L = Math.hypot(bx - ax, by - ay); for (let i = a + 1; i < b; i++) { const [x, y] = p[i], d = L ? Math.abs((x - ax) * (by - ay) - (y - ay) * (bx - ax)) / L : Math.hypot(x - ax, y - ay); if (d > m) { m = d; k = i; } } if (m > e) { keep[k] = 1; go(a, k); go(k, b); } }; keep[0] = keep[p.length - 1] = 1; let far = 0, m = 0; for (let i = 1; i < p.length - 1; i++) { const d = Math.hypot(p[i][0] - p[0][0], p[i][1] - p[0][1]); if (d > m) { m = d; far = i; } } if (far) { keep[far] = 1; go(0, far); go(far, p.length - 1); } return p.filter((_, i) => keep[i]).slice(0, -1); };
const CITY = {
  amsterdam: { f: 'ams3', to: grid(121600, 486900), box: [-2700, -2300, 2700, 2300], min: 28 },
  rotterdam: { f: 'rot3', to: grid(92500, 436900), box: [-2900, -2500, 2900, 2500], min: 32 },
  'new-york': { f: 'nyb', to: flat(-73.975, 40.775), box: [-9000, -9500, 9000, 13000], min: 30, foot: 1 },
  paris: { f: 'par', to: flat(2.3385, 48.859), box: [-3300, -2500, 3300, 2500], min: 30 },
};
for (const [id, C] of Object.entries(CITY)) {
  const list = [], named = [], [x0, y0, x1, y1] = C.box; let raw = 0;
  for (const b of rd(C.f)) {
    if (!b.g?.length || (b.s && !/gebruik|Verbouwing|Sloop/.test(b.s))) continue; let y = b.y, k = 0;
    if (C.f === 'par') { if (!y) { if (b.p === 99 || b.p == null) { k = 2; y = 0; } else { k = 1; y = END[b.p]; } } else if (y === 1800 && b.p === 1) k = 1; }
    if (y === 1005) { y = 0; k = 2; } if (k < 2 && !(y > 1000 && y <= 2026)) continue;
    // Several outer rings of an Esri polygon: the largest one is drawn, inner yards are left out.
    const rings = b.g.map((r) => r.map(C.to)).sort((p, q) => Math.abs(area(q)) - Math.abs(area(p))); let p = rings[0], A = Math.abs(area(p)); if (A < C.min) continue; const [cx, cy] = p[0]; if (cx < x0 || cx > x1 || cy < y0 || cy > y1) continue;
    raw += p.length; p = slim(p, .8).map(([x, z]) => [Math.round(x * 2), Math.round(z * 2)]).filter((q, i, a) => !i || q[0] !== a[i - 1][0] || q[1] !== a[i - 1][1]); if (p.length < 3) continue; if (area(p) < 0) p.reverse();
    const h = Math.max(25, Math.round((b.h == null ? 8 : b.h * (C.foot ? .3048 : 1)) * 10)), o = { y, k, h, p, A }; for (const f of FIX[id] || []) if (f.y === y && h > f.over) o.y = f.to; list.push(o); if (b.n && k < 2) { o.n = b.n.trim(); named.push(o); }
  }
  list.sort((a, b) => a.y - b.y || a.k - b.k); const bytes = [], put = (n) => { while (n > 127) { bytes.push(n & 127 | 128); n = Math.floor(n / 128); } bytes.push(n); }, zz = (n) => put(n < 0 ? -n * 2 - 1 : n * 2); let last = 0, lx = 0, ly = 0, pts = 0; put(list.length);
  for (const o of list) { put(o.y - last); last = o.y; put(o.k); put(o.h); put(o.p.length); pts += o.p.length; for (const [x, y] of o.p) { zz(x - lx); zz(y - ly); lx = x; ly = y; } }
  const gz = gzipSync(Buffer.from(bytes), { level: 9 }); writeFileSync(`${OUT}/${id}.bin`, gz);
  const dec = {}, per = {}; let unknown = 0; for (const o of list) { if (o.k === 2) unknown++; else if (o.k === 1) per[o.y] = (per[o.y] || 0) + 1; else { const d = Math.floor(o.y / 10) * 10; dec[d] = (dec[d] || 0) + 1; } }
  const ex = list.filter((o) => !o.k), at = (o) => [o.y, Math.round(o.h / 10), list.indexOf(o), ...(o.n ? [o.n] : [])], med = ex[ex.length >> 1].y; const seen = new Set();
  info[id] = { n: list.length, unknown, dec, per, med, oldest: ex.slice(0, 12).map(at), tall: [...list].filter((o) => o.k < 2).sort((a, b) => b.h - a.h).slice(0, 12).map(at), names: named.filter((o) => !seen.has(o.n) && seen.add(o.n)).map((o) => [list.indexOf(o), o.n]) };
  const D = open(gunzipSync(gz)), F = finder(D); info[id].sights = SIGHTS[id].map(([n, a, b, c]) => { if (typeof a === 'string') { const i = list.findIndex((o) => o.n === a); return i < 0 ? [n, 0] : [n, D.year[i], Math.round(D.high[i] / 10), i, 0]; } const [x, y] = a === null ? [b, c] : TO[id](a, b), i = F.point(x, y, 30, (q) => D.kind[q] < 2); return i < 0 ? [n, 0] : [n, D.year[i], Math.round(D.high[i] / 10), i, D.kind[i]]; }).sort((a, b) => a[1] - b[1]);
  console.log(info[id].sights.map((q) => q.slice(0, 3).join(' ') + (q[4] ? '~' : '')).join(' | '));
  console.log(id, list.length, 'unknown', unknown, 'points', raw, '->', pts, 'KB', gz.length >> 10, 'median', med, 'named', named.length, JSON.stringify(info[id].oldest.slice(0, 4)), JSON.stringify(info[id].tall.slice(0, 3)));
}
writeFileSync(`${OUT}/cities.json`, JSON.stringify(info));
