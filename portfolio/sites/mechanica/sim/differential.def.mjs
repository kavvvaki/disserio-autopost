// What the laboratory needs to know about the differential.
import { solve, turns, LIMITS, DEFAULTS, FINAL, Z, straight } from './differential.mjs';

const T = 360 * FINAL, both = (s) => Math.max(1, ...['left', 'right'].map((k) => turns(s, T)[k] / 360));
export default {
  id: 'differential', tx: 'diff', slug: 'differential', img: 'differential-', start: 0, rate: 720, solve, limits: LIMITS, defaults: DEFAULTS,
  parts: ['pinion', 'crown', 'cage', 'spiders', 'sides', 'shafts', 'wheels', 'housing'],
  knobs: ['turn', 'left', 'right', 'torque', 'speed'], whole: ['lock', 'turn'], step: { turn: 1, left: 0.05, right: 0.05, torque: 5, speed: 1 }, shape: [],
  fmt: { turn: (v, n, u) => (v >= LIMITS.turn[1] ? u.straight : `${n(v)} ${u.m}`), left: (v, n) => n(v, 2), right: (v, n) => n(v, 2), torque: (v, n, u) => `${n(v)} ${u.nm}`, speed: (v, n, u) => `${n(v)} ${u.kmh}`, lock: (v, n, u, L) => L.strokes[v][0] },
  phase: 'lock', lines: ['ci', 'cp'], period: () => T, wrap: () => T * 1000, seg: (d, s) => s.p.lock,
  chart: (s) => { const top = both(s) * 360; return [['ci', (d) => turns(s, d).left / top], ['cp', (d) => turns(s, d).right / top]]; },
  results: (s) => ({ pull: [s.pull, 0], tr: [s.tr, 0], tl: [s.tl, 0], nl: [s.nl, 0], nr: [s.nr, 0], cage: [s.cage, 0], spider: [s.spider, 0], hill: [s.hill, 1], used: [s.used * 100, 0], scrub: [s.scrub, 0] }),
  big: ['pull', 'tr'], exact: ['nl', 'nr', 'cage', 'spider'],
  live: (d, s, n, u) => { const t = turns(s, d); return { v1: `← ${n(t.left / 360, 2)} ${u.turns}`, v2: `→ ${n(t.right / 360, 2)} ${u.turns}` }; },
  nums: { pinion: [['zc', 'n-zp', 0], ['spin', 'n-np', 0]], crown: [['zc', 'n-zc', 0], ['spin', 'n-nc', 0]], spiders: [['zc', 'n-zs', 0], ['spin', 'n-ns', 0]], sides: [['zc', 'n-zg', 0]], wheels: [['leftW', 'n-nl', 0], ['rightW', 'n-nr', 0]] },
  outs: (s, n, u) => ({ 'n-zp': n(Z.pinion), 'n-zc': n(Z.crown), 'n-zs': n(Z.spider), 'n-zg': n(Z.side), 'n-np': `${n(s.shaft)} ${u.rpm}`, 'n-nc': `${n(s.cage)} ${u.rpm}`, 'n-ns': `${n(s.spider)} ${u.rpm}`, 'n-nl': `${n(s.nl)} ${u.rpm}`, 'n-nr': `${n(s.nr)} ${u.rpm}` }),
  warn: (s) => (s.spin === 2 ? ['both', 1] : s.spin ? ['spin', 1, s.spin < 0 ? 'nl' : 'nr'] : s.p.lock && !straight(s.p) ? ['wind', 0] : null),
  share: (s) => { const l = s.tl * s.nl, r = s.tr * s.nr; return l < 0 || r < 0 || !(l + r) ? null : { left: l / (l + r), right: r / (l + r) }; }, shareDigits: 0,
  curve: { key: 'left', xs: Array.from({ length: 20 }, (_, i) => +(0.05 * (i + 1)).toFixed(2)), items: ['pull', 'tr'], point: (p, left) => solve({ ...p, left }), digits: 0 },
  sides: { crown: 1, housing: 1, wheels: 1, pinion: 1, cage: -1, sides: -1, shafts: -1, spiders: -1 },
  tries: ['#turn=5', '#left=0.05', '#turn=100&left=0.05&lock=1', '#turn=5&lock=1'],
  table: [['zc', [Z.pinion, Z.crown]], ['final', [FINAL]], ['track', [1.5], 'm']], stages: ['differential-f0', 'differential-f1'],
  csv: (s) => ({ name: 'mechanica-differential.csv', head: ['propshaft_deg', 'cage_deg', 'left_deg', 'right_deg', 'spider_deg'], rows: Array.from({ length: Math.ceil(T) + 1 }, (_, d) => { const t = turns(s, d); return [d, t.cage, t.left, t.right, t.spider].map((x) => +x.toFixed(3)); }) }),
};
