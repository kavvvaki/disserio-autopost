// What the laboratory needs to know about the planetary gear set.
import { solve, turns, LIMITS, DEFAULTS, ZR, MOD } from './planetary.mjs';

const saw = (x) => x - Math.floor(x), ok = (s, a) => (s.ok ? a : null);
export default {
  id: 'planetary', tx: 'planetary', slug: 'planetary-gear', img: 'planetary-', start: 0, rate: 360, solve, limits: LIMITS, defaults: DEFAULTS,
  parts: ['sun', 'planets', 'ring', 'carrier', 'bearings', 'housing', 'cover', 'lock'],
  knobs: ['zs', 'n', 'torque', 'rpm'], picks: { n: [3, 4, 5, 6] }, whole: ['zs', 'n', 'fixed'], step: { zs: 2, torque: 5, rpm: 50 }, shape: ['zs', 'n', 'fixed'],
  fmt: { zs: (v, n) => n(v), n: (v, n) => n(v), fixed: (v, n, u, L) => L.strokes[v][0], torque: (v, n, u) => `${n(v)} ${u.nm}`, rpm: (v, n, u) => `${n(v)} ${u.rpm}` },
  // The strip shows one turn of the output; its three buttons choose the member that is held.
  phase: 'fixed', lines: ['cp', 'ci'], period: (s) => 360 * Math.abs(s.ratio), wrap: (s) => 360 * s.zp * (s.p.fixed === 1 ? ZR : s.p.zs + ZR), seg: (d, s) => s.p.fixed,
  chart: (s) => { const T = 360 * Math.abs(s.ratio); return [['ci', (d) => Math.min(1, d / T)], ['cp', (d) => saw(d / 360)]]; },
  results: (s) => ({ out: ok(s, [s.out, 1]), stress: ok(s, [s.stress, 0]), ratio: [s.ratio, 2], rpmOut: ok(s, [s.rpmOut, 0]), eff: ok(s, [s.eff * 100, 1]), loss: ok(s, [s.loss, 0]), safety: ok(s, [s.safety, 2]), hold: ok(s, [s.hold, 1]), top: ok(s, [s.top, 0]), planet: ok(s, [s.planet, 0]), zp: [s.zp, 0], gap: [s.gap, 1] }),
  big: ['out', 'stress'], exact: ['ratio', 'zp', 'gap', 'planet', 'rpmOut'],
  live: (d, s, n) => ({ v1: `→ ${n(Math.abs(d / s.ratio))}°`, v2: '' }),
  nums: { sun: [['zc', 'n-zs', 0], ['dia', 'n-ds', 0]], planets: [['zc', 'n-zp', 0], ['dia', 'n-dp', 0], ['spin', 'n-spin', 0], ['force', 'n-force', 1]], ring: [['zc', 'n-zr', 0], ['dia', 'n-dr', 0]] },
  outs: (s, n, u) => ({ 'n-zs': n(s.p.zs), 'n-zp': n(s.zp), 'n-zr': n(ZR), 'n-ds': `${n(s.p.zs * MOD)} ${u.mm}`, 'n-dp': `${n(s.zp * MOD, 1)} ${u.mm}`, 'n-dr': `${n(ZR * MOD)} ${u.mm}`, 'n-spin': `${n(s.planet)} ${u.rpm}`, 'n-force': `${n(s.ft)} ${u.n}` }),
  warn: (s) => (s.gap <= 0 ? ['touch', 1, 'gap'] : !s.whole ? ['teeth', 1] : s.safety < 1 ? ['over', 1, 'safety'] : s.safety < 1.2 ? ['near', 0] : null), locked: (s) => !s.ok,
  share: (s) => (s.ok ? s.parts : null), shareDigits: 2,
  curve: { key: 'zs', xs: Array.from({ length: 16 }, (_, i) => 18 + 2 * i), items: ['out', 'stress'], point: (p, zs) => solve({ ...p, zs }), digits: 0 },
  sides: { ring: -1, bearings: -1, lock: -1, sun: 1, planets: 1, housing: 1 },
  tries: ['#zs=26', '#fixed=1', '#n=6&zs=36', '#torque=170'],
  table: [['ringT', [ZR]], ['module', [MOD], 'mm'], ['range', [1 + 18 / ZR, 1 + ZR / 18]]], stages: ['planetary-f0', 'planetary-f1', 'planetary-f2'],
  csv: (s) => ({ name: 'mechanica-planetary-gear.csv', head: ['input_deg', 'sun_deg', 'carrier_deg', 'ring_deg', 'planet_deg'], rows: Array.from({ length: Math.ceil(360 * Math.abs(s.ratio)) + 1 }, (_, d) => { const t = turns(s.p, d); return [d, t.s, t.c, t.r, t.p].map((x) => +x.toFixed(3)); }) }),
};
