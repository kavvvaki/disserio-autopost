// Builds data/sky.json (committed) from data/raw (see fetch.mjs). Run: node data/build.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const D = dirname(fileURLToPath(import.meta.url)); const RAW = join(D, 'raw');
const J = (f) => JSON.parse(readFileSync(join(RAW, f), 'utf8'));
const N_STARS = 1050;
const GREEK = { Alp: 'α', Bet: 'β', Gam: 'γ', Del: 'δ', Eps: 'ε', Zet: 'ζ', Eta: 'η', The: 'θ', Iot: 'ι', Kap: 'κ', Lam: 'λ', Mu: 'μ', Nu: 'ν', Xi: 'ξ', Omi: 'ο', Pi: 'π', Rho: 'ρ', Sig: 'σ', Tau: 'τ', Ups: 'υ', Phi: 'φ', Chi: 'χ', Psi: 'ψ', Ome: 'ω' };
const GREEK_EN = { Alp: 'Alpha', Bet: 'Beta', Gam: 'Gamma', Del: 'Delta', Eps: 'Epsilon', Zet: 'Zeta', Eta: 'Eta', The: 'Theta', Iot: 'Iota', Kap: 'Kappa', Lam: 'Lambda', Mu: 'Mu', Nu: 'Nu', Xi: 'Xi', Omi: 'Omicron', Pi: 'Pi', Rho: 'Rho', Sig: 'Sigma', Tau: 'Tau', Ups: 'Upsilon', Phi: 'Phi', Chi: 'Chi', Psi: 'Psi', Ome: 'Omega' };
const r4 = (x) => Math.round(x * 1e4) / 1e4; const r2 = (x) => Math.round(x * 100) / 100;
const slugify = (s) => s.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const catalogish = (s) => !s || /^(HD|HR|HIP|BD|SAO|GJ|Gliese|TYC|2MASS|NGC|IC)\b/i.test(s) || /^\d+$/.test(s);
const lon = (raDeg) => (raDeg > 180 ? raDeg - 360 : raDeg);

// Kazakh names where Wikidata has none (it would otherwise fall back to Russian)
const KK = { Aps: 'Жұмақ Құсы', Aql: 'Бүркіт', Ara: 'Құрбандық Орны', Ari: 'Тоқты', Aur: 'Арбакеш', Boo: 'Өгізші', Cam: 'Керік', Cnc: 'Шаян', CVn: 'Тазылар', CMi: 'Кіші Ит', Cap: 'Тауешкі', Car: 'Кіл', Cen: 'Кентавр', Cet: 'Кит', Cha: 'Хамелеон', Cir: 'Циркуль', Col: 'Көгершін', CrA: 'Оңтүстік Тәж', CrB: 'Солтүстік Тәж', Crv: 'Қарға', Crt: 'Тостаған', Cru: 'Оңтүстік Айқыш', Del: 'Дельфин', Dor: 'Алтын Балық', Eri: 'Эридан', Gru: 'Тырна', Hor: 'Сағат', Hya: 'Гидра', Ind: 'Үндіс', Lac: 'Кесіртке', Lyn: 'Сілеусін', Lyr: 'Лира', Men: 'Үстел Тауы', Mon: 'Жалғызмүйіз', Mus: 'Шыбын', Nor: 'Бұрыштама', Oct: 'Октант', Oph: 'Жыланшы', Pav: 'Тауыс', Peg: 'Пегас', Phe: 'Феникс', Pic: 'Суретші', PsA: 'Оңтүстік Балық', Pup: 'Кеме Құйрығы', Pyx: 'Компас', Ret: 'Тор', Sge: 'Жебе', Scl: 'Мүсінші', Sct: 'Қалқан', Ser: 'Жылан', Sex: 'Секстант', Tel: 'Телескоп', Tri: 'Үшбұрыш', TrA: 'Оңтүстік Үшбұрыш', Tuc: 'Тукан', Vel: 'Желкен', Vol: 'Ұшатын Балық', Vul: 'Түлкішек' };
// Constellations
const d3c = J('d3-constellations.json').features; const wdc = J('wd-constellations.json');
const lines = Object.fromEntries(J('d3-constellations.lines.json').features.map((f) => [f.id, f.geometry.coordinates.map((l) => l.map(([a, b]) => [r2(a), r2(b)]))]));
const cons = []; const seen = new Set();
for (const f of d3c) {
  if (seen.has(f.id)) continue; seen.add(f.id);
  const p = f.properties; const w = wdc[f.id] || {};
  const n = {}; for (const l of ['en', 'es', 'de', 'fr', 'pt', 'it', 'nl', 'pl', 'tr', 'ru', 'uk', 'kk', 'vi', 'id']) {
    let v = (l === 'kk' && !w.kk && KK[f.id]) || w[l] || p[l] || p.name;
    v = v.replace(/\s*\((созвездие|сузір'я|сузір’я|constellation|constelación|Sternbild|constellation)\)$/i, '').replace(/\s+шоқжұлдызы$/, '').replace(/^(chòm sao|Rasi)\s+/i, '');
    n[l] = v.charAt(0).toUpperCase() + v.slice(1);
  }
  if (f.id === 'Ser') n.en = 'Serpens';
  cons.push({ ab: f.id, slug: slugify(f.id === 'Ser' ? 'Serpens' : p.name), la: f.id === 'Ser' ? 'Serpens' : p.name, gen: p.gen, n, q: w.q || null, lines: lines[f.id] || [] });
}
const conBy = Object.fromEntries(cons.map((c) => [c.ab, c]));

// Stars: brightest primaries with an HR number
const csv = readFileSync(join(RAW, 'hyg.csv'), 'utf8').trim().split('\n');
const head = csv[0].split(',').map((h) => h.replace(/"/g, ''));
const rows = csv.slice(1).map((l) => { const c = l.split(',').map((x) => x.replace(/"/g, '')); return Object.fromEntries(head.map((h, i) => [h, c[i]])); });
const wds = J('wd-stars.json');
const pick = rows.filter((r) => r.id !== '0' && r.hr && r.mag && (!r.comp_primary || r.comp_primary === r.id) && conBy[r.con]).sort((a, b) => +a.mag - +b.mag).slice(0, N_STARS);
const used = new Set(cons.map((c) => c.slug));
const stars = pick.map((r) => {
  const c = conBy[r.con]; const w = wds[r.hr] || {};
  const bay = r.bayer ? (GREEK[r.bayer.replace(/-?\d+$/, '')] || r.bayer) + (r.bayer.match(/-?(\d+)$/)?.[1] ? toSup(r.bayer.match(/(\d+)$/)[1]) : '') : '';
  const desig = bay ? `${bay} ${c.gen}` : r.flam ? `${r.flam} ${c.gen}` : `HR ${r.hr}`;
  const enDesig = r.bayer ? `${GREEK_EN[r.bayer.replace(/-?\d+$/, '')] || r.bayer}${r.bayer.match(/(\d+)$/) ? '-' + r.bayer.match(/(\d+)$/)[1] : ''} ${c.gen}` : r.flam ? `${r.flam} ${c.gen}` : `HR ${r.hr}`;
  const proper = r.proper || null;
  const n = {}; for (const [l, v] of Object.entries(w)) if (l !== 'q' && !catalogish(v)) n[l] = (v.charAt(0).toUpperCase() + v.slice(1)).replace(/\s[AАB]$/, '');
  if (proper) n.en = proper;
  const en = proper || desig;
  let slug = slugify(proper || enDesig); if (used.has(slug)) slug = `${slug}-hr${r.hr}`; used.add(slug);
  return { slug, hr: +r.hr, hip: r.hip ? +r.hip : null, hd: r.hd ? +r.hd : null, proper: proper || null, desig, n, en, con: r.con, ra: r4(+r.ra), dec: r4(+r.dec), mag: r2(+r.mag), abs: r.absmag ? r2(+r.absmag) : null, dist: r.dist && +r.dist < 100000 ? r2(+r.dist) : null, sp: r.spect || null, ci: r.ci ? r2(+r.ci) : null, lum: r.lum ? +(+r.lum).toPrecision(3) : null, v: r.var || null, q: w.q || null };
});
function toSup(d) { return String(d).replace(/\d/g, (x) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[x]); }

// Faint stars for charts (not pages): HYG mag <= 6
const field = rows.filter((r) => r.id !== '0' && r.mag && +r.mag <= 6).map((r) => [r4(+r.ra), r4(+r.dec), r2(+r.mag), r.ci ? r2(+r.ci) : 0.6]);

// Messier
const wdm = J('wd-messier.json');
const UNIT = { Q531: 1, Q12129: 3.2616, Q11929860: 3261.6, Q3773454: 3261600 };
const messier = J('d3-messier.json').features.map((f) => {
  const p = f.properties; const w = wdm[f.id] || {}; const [ra, dec] = f.geometry.coordinates;
  const n = {}; for (const [l, v] of Object.entries(w)) if (!['q', 'dist'].includes(l) && !/^(M|Messier)\s?\d+$/i.test(v) && !catalogish(v)) n[l] = v.charAt(0).toUpperCase() + v.slice(1);
  const ly = w.dist && UNIT[w.dist[1]] ? Math.round(w.dist[0] * UNIT[w.dist[1]]) : null;
  return { m: f.id, num: +f.id.slice(1), slug: f.id.toLowerCase(), ngc: p.desig || null, alt: p.alt || null, n, type: p.type, mag: p.mag ?? null, dim: p.dim || null, ra: r4((ra < 0 ? ra + 360 : ra) / 15), dec: r4(dec), ly, q: w.q || null };
}).sort((a, b) => a.num - b.num);

// Constellation of each Messier object: nearest bright star's constellation is unreliable; use point-in-borders via nearest line centroid fallback
for (const o of messier) {
  let best = null, bd = 1e9;
  for (const s of rows) { if (!s.mag || +s.mag > 6.5 || !s.con) continue; const d = sep(o.ra, o.dec, +s.ra, +s.dec); if (d < bd) { bd = d; best = s.con; } }
  o.con = best;
}
function sep(ra1, d1, ra2, d2) { const k = Math.PI / 180; const a = Math.sin(d1 * k) * Math.sin(d2 * k) + Math.cos(d1 * k) * Math.cos(d2 * k) * Math.cos((ra1 - ra2) * 15 * k); return Math.acos(Math.min(1, Math.max(-1, a))) / k; }

// Constellation centre and extent from its brightest stars
for (const c of cons) {
  const st = rows.filter((r) => r.con === c.ab && r.mag && +r.mag < 5.5);
  const ras = st.map((s) => +s.ra); const decs = st.map((s) => +s.dec);
  // circular mean of RA
  const k = Math.PI / 12; const x = ras.reduce((a, r) => a + Math.cos(r * k), 0); const y = ras.reduce((a, r) => a + Math.sin(r * k), 0);
  c.ra = r4(((Math.atan2(y, x) / k) + 24) % 24); c.dec = r4(decs.reduce((a, b) => a + b, 0) / (decs.length || 1));
  c.nStars = rows.filter((r) => r.con === c.ab && r.mag && +r.mag <= 6).length;
  c.brightest = stars.filter((s) => s.con === c.ab).slice(0, 1)[0]?.slug || null;
}

// Milky Way outline, simplified (Douglas–Peucker, 0.6°), levels 1–3
const simp = (ring) => { const h = ring.length >> 1; return [...dp(ring.slice(0, h + 1), 0.6).slice(0, -1), ...dp(ring.slice(h), 0.6)].map(([a, b]) => [r2(a), r2(b)]); };
const mw = J('d3-mw.json').features.filter((f) => ['ol1', 'ol2', 'ol3'].includes(f.id)).map((f) => ({ id: f.id, p: f.geometry.coordinates.flatMap((poly) => poly).map(simp).filter((r) => r.length > 3) }));
function dp(pts, eps) { if (pts.length < 3) return pts; let dmax = 0, idx = 0; const [ax, ay] = pts[0], [bx, by] = pts[pts.length - 1]; for (let i = 1; i < pts.length - 1; i++) { const [px, py] = pts[i]; const d = Math.abs((by - ay) * px - (bx - ax) * py + bx * ay - by * ax) / (Math.hypot(by - ay, bx - ax) || 1); if (d > dmax) { dmax = d; idx = i; } } return dmax > eps ? [...dp(pts.slice(0, idx + 1), eps).slice(0, -1), ...dp(pts.slice(idx), eps)] : [pts[0], pts[pts.length - 1]]; }
const borders = J('d3-constellations.borders.json').features.flatMap((f) => f.geometry.coordinates.map((l) => l.map(([a, b]) => [r2(a), r2(b)])));

writeFileSync(join(D, 'sky.json'), JSON.stringify({ cons, stars, messier }));
writeFileSync(join(D, 'chart.json'), JSON.stringify({ field, mw, borders }));
console.log({ cons: cons.length, stars: stars.length, messier: messier.length, field: field.length, faintest: stars.at(-1).mag, named: stars.filter((s) => s.proper).length, mwPts: mw.reduce((a, m) => a + m.p.reduce((b, r) => b + r.length, 0), 0) });
