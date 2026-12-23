// Worksheet problems with answers. Every variant is made from a seed, so the same link gives the same sheet again.
export const rng = (seed) => { let s = seed >>> 0 || 1; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const { PI } = Math;
// id: [mechanism, make(pick) → values, answer(values), digits]
export const TASKS = {
  swept: ['engine', (k) => ({ b: k(70, 96, 2), s: k(70, 100, 2) }), (v) => PI * v.b ** 2 / 4 * v.s / 1000, 0],
  ratio: ['engine', (k) => ({ v: k(300, 600, 25), c: k(35, 70, 5) }), (v) => (v.v + v.c) / v.c, 1],
  piston: ['engine', (k) => ({ s: k(70, 100, 2), n: k(1500, 6000, 500) }), (v) => 2 * v.s / 1000 * v.n / 60, 1],
  sun: ['planetary', (k) => ({ s: k(18, 36, 2), r: k(72, 96, 4) }), (v) => 1 + v.r / v.s, 2],
  planet: ['planetary', (k) => ({ s: k(18, 36, 2), r: k(72, 96, 4) }), (v) => (v.r - v.s) / 2, 0],
  outer: ['differential', (k) => ({ r: k(5, 20, 1), n: k(200, 600, 20) }), (v) => v.n * (1 + 0.75 / v.r), 0],
  clamp: ['brake', (k) => ({ p: k(20, 90, 5), d: k(38, 60, 2) }), (v) => v.p * 1e5 * PI * (v.d / 2000) ** 2 / 1000, 1],
  heat: ['brake', (k) => ({ m: k(900, 2000, 100), v: k(50, 150, 10) }), (v) => v.m * (v.v / 3.6) ** 2 / 2000, 0],
  stop: ['brake', (k) => ({ v: k(40, 140, 10), a: k(5, 9, 1) }), (v) => (v.v / 3.6) ** 2 / 2 / v.a, 1],
  flow: ['pump', (k) => ({ v: k(6, 30, 2), n: k(1000, 3000, 250), e: k(80, 96, 2) }), (v) => v.v * v.n / 1000 * v.e / 100, 1],
  hydro: ['pump', (k) => ({ q: k(10, 60, 5), p: k(50, 250, 25) }), (v) => v.q * v.p / 600, 2],
  hertz: ['motor', (k) => ({ m: 2 * k(2, 7, 1), n: k(600, 6000, 300) }), (v) => v.m / 2 * v.n / 60, 0],
  shaft: ['motor', (k) => ({ t: k(2, 40, 2), n: k(1000, 6000, 500) }), (v) => v.t * v.n * PI / 30 / 1000, 2],
};
export function sheet(seed, variant, mechs, count) {
  const r = rng(seed * 1000 + variant), k = (a, b, s) => a + Math.floor(r() * (Math.floor((b - a) / s) + 1)) * s, ids = Object.keys(TASKS).filter((i) => mechs.includes(TASKS[i][0])), order = rng(seed), mix = ids.map((i) => [order(), i]).sort((a, b) => a[0] - b[0]).slice(0, count).map((x) => x[1]); // all variants share the same kinds of problems
  return mix.map((id) => { const v = TASKS[id][1](k); return { id, v, a: TASKS[id][2](v), d: TASKS[id][3] }; });
}
