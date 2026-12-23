// Kelp forest: sea otters, sea urchins, kelp. Pure functions, no DOM.
// Units: otters per km2 of habitat (0-40 m), urchins g wet weight per m2 of reef, kelp as a share of a full forest (0..1), time in years.
//
// status of every constant: 'source' = published number, 'derived' = follows from published numbers,
// 'fitted' = adjusted until the model repeats a published number (so that number is not an independent check), 'assumed' = chosen by us and shown as such on the site.
export const SOURCES = {
  ling2015: { title: 'Ling et al. 2015, Global regime shift dynamics of catastrophic sea urchin overgrazing', doi: '10.1098/rstb.2013.0269' },
  usgs2019: { title: 'USGS, Trends and carrying capacity of sea otters in Southeast Alaska', url: 'https://pubs.usgs.gov/publication/70208325' },
  estes1998: { title: 'Estes et al. 1998, Killer whale predation on sea otters linking oceanic and nearshore ecosystems', url: 'https://pubs.usgs.gov/publication/1008002' },
};
export const COLLAPSE = 700, RECOVER = 70; // urchins, g/m2: forest becomes a barren above the first, returns only below the second
const ratio = COLLAPSE / RECOVER, H = 2 * ratio - 1 - 2 * Math.sqrt(ratio * (ratio - 1)); // half-saturation that puts both folds exactly on the published thresholds
export const CONST = {
  collapse: { v: COLLAPSE, status: 'source', src: 'ling2015' }, recover: { v: RECOVER, status: 'source', src: 'ling2015' },
  otterK: { v: 4.2, sd: 1.58, status: 'source', src: 'usgs2019' }, otterR: { v: 0.078, status: 'source', src: 'usgs2019' }, // growth seen in southern Southeast Alaska
  orca: { v: 0.25, status: 'source', src: 'estes1998' }, // share of otters lost per year in the 1990s decline
  h: { v: H, status: 'derived', src: 'ling2015' }, kelpR: { v: 9.75, status: 'fitted', src: 'ling2015' }, // fitted so that a forest is lost in the published 6.35 months
  urchinMax: { v: 1500, status: 'assumed' }, urchinG: { v: 0.6, status: 'derived', src: 'ling2015' }, // 5-7 years from settling to overgrazing
  settle: { v: 2, status: 'assumed' }, urchinCalm: { v: 35, status: 'derived', src: 'ling2015' }, // biomass kept by otters at their equilibrium: near the mean recovery value, 34
  spores: { v: 0.0002, status: 'fitted', src: 'ling2015' }, // fitted so that a barren turns into a forest in the published 18.5 months,
};
const c = Object.fromEntries(Object.entries(CONST).map(([k, x]) => [k, x.v]));
c.eat = (c.urchinG * (1 - c.urchinCalm / c.urchinMax) + c.settle / c.urchinCalm) / c.otterK; // losses of urchins per otter/km2 and year
export const START = { otters: c.otterK, urchins: c.urchinCalm, kelp: 0.98 };
export const LIMITS = { orca: [0, 0.5], hunt: [0, 0.5], cull: [0, 3] };
export const DEFAULTS = { orca: 0, hunt: 0, cull: 0, removed: null };

const rate = ({ otters: o, urchins: u, kelp: k }, p) => ({
  otters: p.removed === 'otters' ? 0 : c.otterR * o * (1 - o / c.otterK) - (loss(p.orca) + loss(p.hunt)) * o,
  urchins: p.removed === 'urchins' ? 0 : c.settle + c.urchinG * u * (1 - u / c.urchinMax) - c.eat * o * u - p.cull * u,
  kelp: p.removed === 'kelp' ? 0 : c.kelpR * (k * (1 - k) - (u / COLLAPSE) * (((1 + H) / 2) ** 2) * k / (H + k)) + c.spores,
});
const loss = (share) => -Math.log(1 - Math.min(share, 0.99)); // "a quarter fewer each year" as a continuous rate
const add = (s, d, t) => ({ otters: Math.max(0, s.otters + d.otters * t), urchins: Math.max(0, s.urchins + d.urchins * t), kelp: Math.min(1, Math.max(0, s.kelp + d.kelp * t)) });
export const DT = 1 / 730; // half a day
export function step(s, p = DEFAULTS, t = DT) { if (p.removed) s = { ...s, [p.removed]: 0 }; const a = rate(s, p), b = rate(add(s, a, t / 2), p); return add(s, b, t); }
export function run(s, p, years, every = 1 / 12) { const out = [{ t: 0, ...s }], n = Math.round(years / DT), e = Math.max(1, Math.round(every / DT)); for (let i = 1; i <= n; i++) { s = step(s, p); if (i % e === 0) out.push({ t: i * DT, ...s }); } return out; }
export const state = (s) => (s.kelp > 0.5 ? 'forest' : s.kelp < 0.1 ? 'barren' : 'change');
export const eaten = (s) => c.eat * s.otters * s.urchins; // g/m2 per year
// Otter density at which a given urchin biomass is held steady: where the forest is lost and where it can return.
export const ottersFor = (u) => (c.settle / u + c.urchinG * (1 - u / c.urchinMax)) / c.eat;
