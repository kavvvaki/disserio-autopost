// Which names have their own page in a language. English keeps all of them. Every other language keeps the names people there really meet:
// first the ones with the most known bearers in its countries, then the best known in the world. The rest open in the live profile page of
// the same language (noindex) and in English. Half a million near-empty pages in 40 languages only kept search engines away from the good ones.
import { PAGES } from './data.mjs';
import { COUNTRY_LANGS, ALIASES } from '../../tools/locale.mjs';
export const KEEP = 4200, LOCAL = 2400;
const cache = new Map(), code = (l) => ALIASES[l] || l;
export function kept(l) {
  if (cache.has(l)) return cache.get(l);
  let set; if (l === 'en') set = new Set(PAGES.map((r) => r.k)); else {
    const w = {}; for (const [cc, ls] of Object.entries(COUNTRY_LANGS)) { const i = ls.map(code).indexOf(l); if (i >= 0) w[cc] = i ? 0.25 : 1; }
    const local = (r) => { let s = 0; for (const cc in r.b?.c || {}) if (w[cc]) s += r.b.c[cc] * w[cc]; for (const cc in r.pop || {}) if (w[cc === 'qc' ? 'CA' : cc.toUpperCase()]) s += 3; if ((r.lng || []).map(code).includes(l)) s = s * 2 + 4; if (r.wp?.[l]) s += 6; return s; };
    set = new Set(['maria', ...PAGES.map((r) => [local(r), r]).filter(([s]) => s >= 1).sort((a, b) => b[0] - a[0] || b[1].sc - a[1].sc).slice(0, LOCAL).map(([, r]) => r.k)]);
    for (const r of [...PAGES].sort((a, b) => b.sc - a.sc)) { if (set.size >= KEEP) break; set.add(r.k); }
  }
  cache.set(l, set); return set;
}
