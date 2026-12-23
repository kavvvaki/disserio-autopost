// What the laboratory needs to know about the electric motor. The strip shows the currents of the three phases over one turn.
import { solve, phase, LIMITS, DEFAULTS, SLOTS, B } from './motor.mjs';

export default {
  id: 'motor', tx: 'motor', slug: 'electric-motor', img: 'motor-', start: 0, rate: 120, solve, limits: LIMITS, defaults: DEFAULTS,
  parts: ['stator', 'coils', 'magnets', 'rotor', 'shaft', 'bearings', 'housing', 'cover'],
  knobs: ['rpm', 'amp', 'volt', 'turns', 'poles'], picks: { poles: [4, 5, 7] }, whole: ['poles', 'turns'], step: { rpm: 50, amp: 1, volt: 1, turns: 1 }, shape: ['poles', 'turns'],
  fmt: { rpm: (v, n, u) => `${n(v)} ${u.rpm}`, amp: (v, n, u) => `${n(v)} ${u.a}`, volt: (v, n, u) => `${n(v)} ${u.v}`, turns: (v, n) => n(v), poles: (v, n) => n(v * 2) },
  lines: ['cp', 'ci', 'ce'], period: () => 360, wrap: () => 360, jump: (k, s) => k * 120 / s.p.poles,
  seg: (d, s) => { const a = [0, 1, 2].map((k) => Math.abs(Math.cos((d * s.p.poles - k * 120) * Math.PI / 180))); return a.indexOf(Math.max(...a)); },
  chart: (s) => ['cp', 'ci', 'ce'].map((c, k) => [c, (d) => 0.5 + 0.47 * (s.none ? 0 : phase(s, d, k) / s.p.amp)]),
  results: (s) => ({ torque: [s.torque, 2], out: [s.out, 2], eff: [s.eff * 100, 0], i: [s.i, 1], emf: [s.emf, 1], room: [s.room, 1], free: [s.free, 0], copper: [s.copper, 0], iron: [s.iron, 0], temp: [s.temp, 0], freq: [s.freq, 0] }),
  big: ['torque', 'out'], exact: ['room', 'freq'],
  live: (d, s, n, u) => ({ v1: `A ${n(s.none ? 0 : phase(s, d, 0), 1)} ${u.a}`, v2: `B ${n(s.none ? 0 : phase(s, d, 1), 1)} ${u.a}` }),
  nums: { magnets: [['polesN', 'n-p', 0], ['field', 'n-b', 1]], coils: [['heat', 'n-cu', 1], ['temp', 'n-t', 1]], stator: [['slots', 'n-s', 0], ['heat', 'n-fe', 1]], shaft: [['kt', 'n-kt', 1]] },
  outs: (s, n, u) => ({ 'n-p': n(s.p.poles * 2), 'n-b': `${n(B, 2)} ${u.t}`, 'n-s': n(SLOTS), 'n-cu': `${n(s.copper)} ${u.w}`, 'n-fe': `${n(s.iron)} ${u.w}`, 'n-t': `${n(s.temp)} °C`, 'n-kt': `${n(s.kt, 3)} ${u.nma}` }),
  warn: (s) => (s.temp > 155 ? ['hot', 1, 'temp'] : s.none ? ['fast', 1, 'torque'] : s.weak ? ['weak', 0, 'i'] : null),
  share: (s) => s.share, shareDigits: 0,
  curve: { key: 'rpm', xs: Array.from({ length: 31 }, (_, k) => k * 300), items: ['torque', 'out'], point: (p, rpm) => solve({ ...p, rpm }), best: true },
  sides: { stator: -1, rotor: -1, cover: -1, shaft: -1, coils: 1, magnets: 1, bearings: 1, housing: 1 },
  tries: ['#rpm=3500', '#turns=6&rpm=5000', '#amp=60', '#volt=24&rpm=1000'],
  table: [['slots', [SLOTS]], ['polesN', [DEFAULTS.poles * 2]], ['length', [45], 'mm']], stages: ['motor-f0', 'motor-f1', 'motor-f2'],
  csv: (s) => ({ name: 'mechanica-electric-motor.csv', head: ['deg', 'phase_A', 'phase_B', 'phase_C'], rows: Array.from({ length: 361 }, (_, d) => [d, ...[0, 1, 2].map((k) => (s.none ? 0 : phase(s, d, k)).toFixed(3))]) }),
};
