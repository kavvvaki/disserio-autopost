// Onomia v3 — everything computed from the records for countries, collections, stories and the daily pick.
// Only arithmetic on sourced data: counts of notable people (Wikidata), official births (national registers),
// words in Wikipedia leads. Nothing here is estimated or written by hand about a particular name.
import { RECORDS, PAGES, POPMETA, BY, popFacts, fold } from './data.mjs';

// Country of an official register (ISO2 used for maps and country pages). Quebec belongs to Canada.
export const REG_ISO = { us: 'US', gb: 'GB', ie: 'IE', fr: 'FR', no: 'NO', qc: 'CA' };
// Main language of a country, for showing a name in its local spelling (official languages; first listed).
export const COUNTRY_LANG = {
  RU: 'ru', UA: 'uk', KZ: 'kk', BY: 'ru', KG: 'ru', UZ: 'ru', TJ: 'ru', MD: 'ro', PL: 'pl', CZ: 'cs', SK: 'sk', HU: 'hu', RO: 'ro', BG: 'bg', RS: 'sr', HR: 'hr', BA: 'hr', ME: 'sr', MK: 'bg',
  GR: 'el', CY: 'el', TR: 'tr', DE: 'de', AT: 'de', CH: 'de', LI: 'de', LU: 'fr', NL: 'nl', BE: 'nl', FR: 'fr', MC: 'fr', ES: 'es', AD: 'es', PT: 'pt', IT: 'it', SM: 'it', VA: 'it', MT: 'en',
  GB: 'en', IE: 'en', US: 'en', CA: 'en', AU: 'en', NZ: 'en', ZA: 'en', NG: 'en', GH: 'en', PH: 'en', SG: 'en', JM: 'en', IN: 'hi', PK: 'en', BD: 'bn', LK: 'en', NP: 'hi',
  MX: 'es', AR: 'es', CO: 'es', CL: 'es', PE: 'es', VE: 'es', EC: 'es', BO: 'es', PY: 'es', UY: 'es', CU: 'es', DO: 'es', GT: 'es', HN: 'es', SV: 'es', NI: 'es', CR: 'es', PA: 'es', PR: 'es',
  BR: 'pt', AO: 'pt', MZ: 'pt', CV: 'pt', TL: 'pt', SE: 'sv', NO: 'nb', DK: 'da', IS: 'en', FI: 'fi', EE: 'et', LV: 'lv', LT: 'lt', IL: 'he', IR: 'fa', AF: 'fa',
  SA: 'ar', EG: 'ar', MA: 'ar', DZ: 'ar', TN: 'ar', LY: 'ar', IQ: 'ar', SY: 'ar', JO: 'ar', LB: 'ar', AE: 'ar', QA: 'ar', KW: 'ar', BH: 'ar', OM: 'ar', YE: 'ar', SD: 'ar',
  CN: 'zh', TW: 'zh', HK: 'zh', JP: 'ja', KR: 'ko', KP: 'ko', VN: 'vi', TH: 'th', ID: 'id', MY: 'ms', BN: 'ms', KE: 'sw', TZ: 'sw', UG: 'sw',
};
const disp = (r, l) => (r.L && r.L[l]) || r.n;
const births = (r) => Object.values(popFacts(r)).reduce((s, f) => s + f.total, 0);

// ---------- countries ----------
// A country gets a page when enough documented names have notable people from it, or it has an official register.
let _cty;
export function countries() {
  if (_cty) return _cty;
  const by = new Map();
  for (const r of RECORDS) for (const [iso, n] of Object.entries(r.b?.c || {})) { if (iso.length !== 2 || n < 2) continue; (by.get(iso) || by.set(iso, []).get(iso)).push([r, n]); }
  const regs = Object.values(REG_ISO);
  const out = [];
  for (const [iso, arr] of by) {
    const pages = arr.filter(([r]) => r.pg).length;
    if (pages < 25 && !regs.includes(iso)) continue;
    arr.sort((a, b) => b[1] - a[1]);
    out.push({ iso, people: arr.reduce((s, x) => s + x[1], 0), names: arr.length, top: arr.slice(0, 80) });
  }
  out.sort((a, b) => b.people - a.people);
  _cty = out; return out;
}
export const countryBy = (iso) => countries().find((c) => c.iso === iso);
// Most given names in the latest year of a register: [[record, count]] per sex.
export function latestTop(cc, sex, n = 20) {
  const m = POPMETA[cc]; if (!m) return [];
  const out = [];
  for (const r of RECORDS) {
    const v = r.pop?.[cc]?.[sex]; if (!v) continue;
    const c = v.c; const ly = c[0] + c.length - 2;
    if (ly === m.y1 && c[c.length - 1]) out.push([r, c[c.length - 1]]);
  }
  return out.sort((a, b) => b[1] - a[1]).slice(0, n);
}
export const registersOf = (iso) => Object.entries(REG_ISO).filter(([, i]) => i === iso).map(([cc]) => cc).filter((cc) => POPMETA[cc]);

// ---------- collections ----------
// Meaning collections: the English Wikipedia lead says the name means/derives from the word.
const MEANING = { light: /\b(light|lights|radiant|shining|bright)\b/, peace: /\b(peace|peaceful)\b/, victory: /\b(victory|victorious|conqueror)\b/, gift: /\b(gift|given)\b/, love: /\b(love|beloved|dear)\b/,
  strong: /\b(strong|strength|brave|bravery|mighty|power)\b/, flower: /\b(flower|rose|lily|blossom|violet)\b/, star: /\b(star|stars)\b/, sea: /\b(sea|ocean|sea-?)\b/, king: /\b(king|ruler|prince|royal|queen)\b/, life: /\b(life|living|alive)\b/ };
const leadEn = (r) => (r.wp?.en?.[1] || '').toLowerCase();
const meansWord = (r, re) => { const t = leadEn(r); const m = t.match(/\b(mean(s|ing)?|derived from|from the [a-z]+ (word|name|element)|translat(es|ed) as)\b[^.]{0,90}/g); return !!m && m.some((x) => re.test(x)); };
const shareSeries = (r, cc, sex) => { const v = r.pop?.[cc]?.[sex]; return v ? v.s : null; };
function rising() {
  const out = [];
  for (const r of RECORDS) {
    for (const [cc, bys] of Object.entries(r.pop || {})) {
      const m = POPMETA[cc];
      for (const [sex, { c }] of Object.entries(bys)) {
        const ly = c[0] + c.length - 2; if (ly !== m.y1) continue;
        const now = c[c.length - 1] || 0; const then = c[c.length - 11] ?? null;
        if (now >= 150 && then != null && then > 0 && now / then >= 2) out.push({ r, cc, sex, now, then, x: now / then, y0: m.y1 - 10, y1: m.y1 });
      }
    }
  }
  const seen = new Set();
  const key = (r) => fold(r.n).replace(/[^a-z]/g, '') || r.k;
  return out.sort((a, b) => b.x - a.x).filter((o) => (seen.has(key(o.r)) ? false : seen.add(key(o.r))));
}
let _cols;
export function collections() {
  if (_cols) return _cols;
  const C = [];
  const add = (slug, kind, items) => { if (items.length >= 8) C.push({ slug, kind, items }); };
  add('international', 'data', PAGES.map((r) => ({ r, n: Object.keys(r.L || {}).length + 1 })).filter((x) => x.n >= 20).sort((a, b) => b.n - a.n).slice(0, 80).map((x) => ({ r: x.r, why: ['langs', x.n] })));
  add('rising', 'data', rising().slice(0, 80).map((o) => ({ r: o.r, why: ['rise', o.cc, Math.round(o.x * 10) / 10, o.y0, o.y1] })));
  add('vintage', 'data', RECORDS.map((r) => { const pf = popFacts(r); const b = Object.entries(pf).filter(([, f]) => f.best).sort((a, b2) => b2[1].best.v - a[1].best.v)[0]; return b && b[1].best.y < 1930 && b[1].best.v > 400 ? { r, why: ['peak', b[0], b[1].best.y] } : null; }).filter(Boolean).sort((a, b) => b.r.sc - a.r.sc).slice(0, 80));
  add('short', 'data', PAGES.filter((r) => fold(r.n).replace(/[^a-z]/g, '').length > 0 && fold(r.n).replace(/[^a-z]/g, '').length <= 3).sort((a, b) => b.sc - a.sc).slice(0, 80).map((r) => ({ r, why: ['len', fold(r.n).replace(/[^a-z]/g, '').length] })));
  add('unisex', 'data', RECORDS.map((r) => { let F = 0, M = 0; for (const bys of Object.values(r.pop || {})) for (const [sx, v] of Object.entries(bys)) { const t = v.c.slice(1).reduce((s, x) => s + (x || 0), 0); if (sx === 'F') F += t; else M += t; } const t = F + M; return t >= 2000 && F / t >= 0.25 && F / t <= 0.75 ? { r, why: ['girls', Math.round((F / t) * 100)] } : null; }).filter(Boolean).sort((a, b) => b.r.sc - a.r.sc).slice(0, 80));
  add('biblical', 'meaning', PAGES.filter((r) => /\b(bible|biblical|old testament|new testament|hebrew bible)\b/.test(leadEn(r))).sort((a, b) => b.sc - a.sc).slice(0, 80).map((r) => ({ r, why: ['wp'] })));
  for (const [slug, re] of Object.entries(MEANING)) add(slug, 'meaning', PAGES.filter((r) => meansWord(r, re)).sort((a, b) => b.sc - a.sc).slice(0, 80).map((r) => ({ r, why: ['wp'] })));
  _cols = C; return C;
}
export const collectionBy = (s) => collections().find((c) => c.slug === s);

// ---------- stories (data articles) ----------
let _st;
export function stories() {
  if (_st) return _st;
  const S = [];
  // 1. most international names
  S.push({ slug: 'most-international-names', kind: 'table', rows: PAGES.map((r) => ({ r, langs: Object.keys(r.L || {}).length + 1, scripts: new Set([r.n, ...Object.values(r.L || {})].map(scriptKey)).size })).sort((a, b) => b.langs - a.langs || b.scripts - a.scripts).slice(0, 25) });
  // 2. France by decade (INSEE)
  if (POPMETA.fr) {
    const m = POPMETA.fr; const dec = [];
    for (let d = Math.ceil(m.y0 / 10) * 10; d <= m.y1; d += 10) {
      const top = { F: [], M: [] };
      for (const r of RECORDS) for (const sx of ['F', 'M']) { const v = r.pop?.fr?.[sx]; if (!v) continue; let t = 0; for (let y = d; y < d + 10; y++) { const i = y - v.c[0] + 1; if (i >= 1 && i < v.c.length) t += v.c[i] || 0; } if (t) top[sx].push([r, t]); }
      for (const sx of ['F', 'M']) top[sx] = top[sx].sort((a, b) => b[1] - a[1]).slice(0, 3);
      dec.push({ d, top });
    }
    S.push({ slug: 'france-names-by-decade', kind: 'decades', cc: 'fr', dec });
  }
  // 3. latest year in every register
  S.push({ slug: 'most-given-names-latest-year', kind: 'latest', regs: Object.keys(POPMETA).map((cc) => ({ cc, y: POPMETA[cc].y1, F: latestTop(cc, 'F', 10), M: latestTop(cc, 'M', 10) })).filter((x) => x.F.length || x.M.length) });
  // 4. comebacks: early peak, deep fall, rising again
  const cb = [];
  for (const r of RECORDS) for (const [cc, bys] of Object.entries(r.pop || {})) {
    const m = POPMETA[cc]; if (m.y0 > 1920) continue;
    for (const [sx, { s }] of Object.entries(bys)) {
      const at = (y) => { const i = y - s[0] + 1; return i >= 1 && i < s.length ? s[i] : null; };
      let pk = 0, pky = 0; for (let y = s[0]; y < 1940; y++) { const v = at(y); if (v != null && v > pk) { pk = v; pky = y; } }
      let lo = Infinity, loy = 0; for (let y = 1960; y <= m.y1 - 5; y++) { const v = at(y); if (v != null && v < lo) { lo = v; loy = y; } }
      const now = at(m.y1);
      if (pk >= 150 && lo !== Infinity && lo <= pk * 0.15 && now != null && now >= lo * 3 && now >= 40) cb.push({ r, cc, sx, pk, pky, lo, loy, now, y1: m.y1, x: now / Math.max(1, lo) });
    }
  }
  const seenCb = new Set();
  S.push({ slug: 'names-that-came-back', kind: 'comeback', rows: cb.sort((a, b) => b.x - a.x).filter((o) => { const k = fold(o.r.n).replace(/[^a-z]/g, ''); return seenCb.has(k) ? false : seenCb.add(k); }).slice(0, 20) });
  // 5. names that changed sex
  const sh = [];
  for (const r of RECORDS) for (const [cc, bys] of Object.entries(r.pop || {})) {
    if (!bys.F || !bys.M) continue; const m = POPMETA[cc];
    const sum = (v, a, b) => { let t = 0; for (let y = a; y <= b; y++) { const i = y - v.c[0] + 1; if (i >= 1 && i < v.c.length) t += v.c[i] || 0; } return t; };
    const a0 = m.y0, a1 = m.y0 + 19, b0 = m.y1 - 19, b1 = m.y1;
    const F0 = sum(bys.F, a0, a1), M0 = sum(bys.M, a0, a1), F1 = sum(bys.F, b0, b1), M1 = sum(bys.M, b0, b1);
    if (F0 + M0 < 1000 || F1 + M1 < 1000) continue;
    const p0 = F0 / (F0 + M0), p1 = F1 / (F1 + M1);
    if (Math.abs(p1 - p0) >= 0.5) sh.push({ r, cc, p0, p1, a0, a1, b0, b1, d: Math.abs(p1 - p0) });
  }
  const seenSh = new Set();
  S.push({ slug: 'names-that-changed-sex', kind: 'shift', rows: sh.sort((a, b) => b.d - a.d).filter((o) => (seenSh.has(o.r.k) ? false : seenSh.add(o.r.k))).slice(0, 20) });
  // 6. biggest families of variants
  S.push({ slug: 'largest-name-families', kind: 'families', rows: PAGES.filter((r) => (r.var || []).length >= 10).sort((a, b) => b.var.length - a.var.length).slice(0, 12).map((r) => ({ r, vars: r.var.map((k) => BY.get(k)).filter(Boolean) })) });
  _st = S.filter((s) => (s.rows ? s.rows.length >= 5 : true)); return _st;
}
export const storyBy = (s) => stories().find((x) => x.slug === s);
function scriptKey(s) { const c = String(s).codePointAt(0) || 0; if (c < 0x250) return 'Latn'; if (c < 0x370) return 'x'; if (c < 0x400) return 'Grek'; if (c < 0x530) return 'Cyrl'; if (c < 0x590) return 'Armn'; if (c < 0x600) return 'Hebr'; if (c < 0x700) return 'Arab'; if (c < 0x980) return 'Deva'; if (c < 0xA00) return 'Beng'; if (c >= 0xE00 && c < 0xE80) return 'Thai'; if (c >= 0x10A0 && c < 0x1100) return 'Geor'; if (c >= 0x1100 && c < 0x1200) return 'Hang'; if (c >= 0x3040 && c < 0x3100) return 'Kana'; if (c >= 0x4E00 && c < 0xA000) return 'Hani'; if (c >= 0xAC00 && c < 0xD7B0) return 'Hang'; return 'x'; }

// ---------- daily discovery ----------
// Candidates with a sourced meaning and either a register series or many notable people. The browser picks by date.
let _daily;
export function dailyList() {
  if (_daily) return _daily;
  _daily = PAGES.filter((r) => r.wp?.en?.[1] && (r.pop || (r.b?.t || 0) >= 200)).sort((a, b) => (a.k < b.k ? -1 : 1)).map((r) => r.k);
  // stable shuffle so neighbouring days differ in letter and origin
  let h = 2166136261; const out = _daily.slice();
  for (let i = out.length - 1; i > 0; i--) { h = Math.imul(h ^ i, 16777619) >>> 0; const j = h % (i + 1); [out[i], out[j]] = [out[j], out[i]]; }
  _daily = out; return out;
}
export const dayIndex = (date) => Math.floor(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()) / 86400000);
export { disp, births };
