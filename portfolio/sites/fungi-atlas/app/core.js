// shared helpers and the catalogue loader
export const C = JSON.parse(document.getElementById('my-config').textContent);
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
export const fill = (s, v) => String(s).replace(/\{(\w+)\}/g, (m, k) => (v[k] != null ? v[k] : m));
const NF = new Intl.NumberFormat(C.loc === 'kk' ? 'kk-KZ' : C.loc);
export const nf = (v) => NF.format(v);
export const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const photo = (p, size) => `https://inaturalist-open-data.s3.amazonaws.com/photos/${p.replace(/\.(\w*)$/, `/${size}.$1`)}`;
let cat = null;
// row: [slug, lat, photo, fam, ed, hym[], cap[], stipe[], spore[], eco[], occ, obs, share|0, lichen, gbif, genus]
export function loadCat() {
  return cat || (cat = Promise.all([fetch(C.cat).then((r) => r.json()), C.names ? fetch(C.names).then((r) => r.json()) : {}]).then(([d, names]) => {
    const rows = d.rows.map((r) => ({ slug: r[0], lat: r[1], ph: r[2], fam: r[3], ed: r[4], hym: r[5], cap: r[6], stipe: r[7], spore: r[8], eco: r[9], occ: r[10], obs: r[11], share: r[12] || null, lichen: !!r[13], gbif: r[14], gen: r[15], name: names[r[0]] || r[1], named: !!names[r[0]] }));
    return { rows, by: new Map(rows.map((r) => [r.slug, r])), spore: d.spore, byGbif: new Map(rows.filter((r) => r.gbif).map((r) => [r.gbif, r])) };
  }));
}
export const DANGER = new Set(['deadly', 'poisonous', 'psychoactive']);
export const spUrl = (slug) => `/${C.loc}/species/${slug}/`;
