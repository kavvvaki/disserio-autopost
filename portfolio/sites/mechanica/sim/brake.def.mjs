// What the laboratory needs to know about the disc brake. The strip shows one stop from full speed to standstill.
import { solve, LIMITS, DEFAULTS, STEPS, MASS, THICK } from './brake.mjs';

const i = (d) => Math.min(STEPS, Math.max(0, Math.round(d))), e = (s, a, b) => (s.V[a] ** 2 - s.V[b] ** 2) / s.V[0] ** 2;
export default {
  id: 'brake', tx: 'brake', slug: 'disc-brake', img: 'brake-', start: 0, rate: (s) => 360 / s.time, solve, limits: LIMITS, defaults: DEFAULTS,
  parts: ['disc', 'pads', 'piston', 'caliper', 'bracket', 'line', 'hub'],
  knobs: ['speed', 'bar', 'disc', 'bore', 'stops'], picks: { stops: [1, 3, 5, 10] }, whole: ['stops'], step: { speed: 5, bar: 1, disc: 5, bore: 1 }, shape: ['disc', 'bore'],
  fmt: { speed: (v, n, u) => `${n(v)} ${u.kmh}`, bar: (v, n, u) => `${n(v)} ${u.bar}`, disc: (v, n, u) => `${n(v)} ${u.mm}`, bore: (v, n, u) => `${n(v)} ${u.mm}`, stops: (v, n) => n(v) },
  lines: ['cp', 'ci'], period: () => 360, wrap: () => 360, seg: (d) => Math.min(2, Math.floor(d / 120)), jump: (k) => k * 120 + 8, pos: (d, s, n, u) => `${n(s.time * d / 360, 2)} ${u.s}`,
  chart: (s) => { const top = Math.max(400, s.peak) * 1.02; return [['cp', (d) => s.V[i(d)] / s.V[0]], ['ci', (d) => s.Tm[i(d)] / top]]; },
  results: (s) => ({ dist: [s.dist, 1], peak: [s.peak, 0], time: [s.time, 2], decel: [s.decel, 2], clamp: [s.clamp / 1000, 1], torque: [s.torque, 0], power: [s.power, 0], heat: [s.heat, 0], bulk: [s.bulk, 0], mu: [s.mu, 2] }),
  big: ['dist', 'peak'], exact: ['clamp'],
  live: (d, s, n, u) => ({ v1: `${n(s.V[i(d)] * 3.6)} ${u.kmh}`, v2: `${n(s.Tm[i(d)])} °C` }),
  nums: { disc: [['temp', 'v2', 1], ['thick', 'n-th', 0]], pads: [['muN', 'n-mu', 1]], piston: [['clampN', 'n-cl', 0]], line: [['press', 'n-bar', 0]] },
  outs: (s, n, u) => ({ 'n-th': `${THICK} ${u.mm}`, 'n-mu': n(s.mu, 2), 'n-cl': `${n(s.clamp / 1000, 1)} ${u.kn}`, 'n-bar': `${n(s.p.bar)} ${u.bar}` }),
  warn: (s) => (!s.stopped ? ['never', 1, 'dist'] : s.fade ? ['fade', 1, 'mu'] : s.slip ? ['slip', 0] : null),
  share: (s) => (!s.stopped ? null : { first: e(s, 0, 120), second: e(s, 120, 240), third: e(s, 240, 360) }), shareDigits: 0,
  curve: { key: 'speed', xs: Array.from({ length: 18 }, (_, k) => 30 + 10 * k), items: ['dist', 'peak'], point: (p, speed) => solve({ ...p, speed }), digits: 0 },
  sides: { disc: -1, pads: -1, bracket: -1, hub: -1, caliper: 1, piston: 1, line: 1 },
  tries: ['#speed=200', '#stops=10', '#bar=120', '#disc=360&stops=10'],
  table: [['mass', [MASS], 'kg'], ['k.disc', [DEFAULTS.disc], 'mm'], ['k.bore', [DEFAULTS.bore], 'mm']], stages: ['brake-f0', 'brake-f1', 'brake-f2'],
  csv: (s) => ({ name: 'mechanica-disc-brake.csv', head: ['time_s', 'speed_kmh', 'disc_C', 'distance_m'], rows: s.V.map((v, k) => [s.time * k / STEPS, v * 3.6, s.Tm[k], s.X[k]].map((x) => +x.toFixed(3))) }),
};
