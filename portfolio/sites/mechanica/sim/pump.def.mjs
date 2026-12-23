// What the laboratory needs to know about the gear pump. The strip follows one tooth gap through a full turn.
import { solve, LIMITS, DEFAULTS, MOD, flowAt } from './pump.mjs';

export default {
  id: 'pump', tx: 'pump', slug: 'gear-pump', img: 'pump-', start: 20, rate: 360, solve, limits: LIMITS, defaults: DEFAULTS,
  parts: ['drive', 'driven', 'body', 'cover', 'bushes', 'seal', 'ports'],
  knobs: ['bar', 'rpm', 'gap', 'oil', 'z', 'width'], whole: ['z'], step: { bar: 5, rpm: 50, gap: 1, oil: 5, z: 1, width: 1 }, shape: ['z', 'width'],
  fmt: { bar: (v, n, u) => `${n(v)} ${u.bar}`, rpm: (v, n, u) => `${n(v)} ${u.rpm}`, gap: (v, n, u) => `${n(v)} ${u.um}`, oil: (v, n, u) => `${n(v)} ${u.mpas}`, z: (v, n) => n(v), width: (v, n, u) => `${n(v)} ${u.mm}` },
  lines: ['cp', 'ci'], period: () => 360, wrap: () => 360, seg: (d) => Math.min(3, Math.floor(d / 90)), jump: (k) => k * 90 + 40,
  chart: (s) => { const { z, width } = s.p, top = flowAt(z, width, 180 / z) * 1.05, mean = s.V * 1000 / 2 / Math.PI; return [['cp', (d) => flowAt(z, width, d) / top], ['ci', () => mean / top]]; },
  results: (s) => ({ real: [s.real, 1], eff: [s.eff * 100, 0], V: [s.V, 1], leak: [s.leak, 2], ev: [s.ev * 100, 0], torque: [s.torque, 1], pin: [s.pin, 2], out: [s.out, 2], ripple: [s.ripple * 100, 0], speed: [s.speed, 1], force: [s.force / 1000, 1] }),
  big: ['real', 'eff'], exact: ['V', 'ripple', 'speed'],
  live: (d, s, n, u) => ({ v1: `${n(flowAt(s.p.z, s.p.width, d) * 2 * Math.PI / 1e6 * s.p.rpm, 1)} ${u.lmin}`, v2: '' }),
  nums: { drive: [['zc', 'n-z', 0], ['dia', 'n-d', 0]], driven: [['zc', 'n-z', 0], ['dia', 'n-d', 0]], bushes: [['load', 'n-f', 1]] },
  outs: (s, n, u) => ({ 'n-z': n(s.p.z), 'n-d': `${n(MOD * (s.p.z + 2))} ${u.mm}`, 'n-f': `${n(s.force / 1000, 1)} ${u.kn}` }),
  warn: (s) => (s.dry ? ['dry', 1, 'real'] : s.noFill ? ['fill', 1, 'speed'] : s.ev < 0.7 ? ['worn', 0, 'ev'] : null),
  share: (s) => s.share, shareDigits: 1,
  curve: { key: 'bar', xs: Array.from({ length: 25 }, (_, k) => 10 + 10 * k), items: ['real', 'eff'], point: (p, bar) => { const s = solve({ ...p, bar }); return { ...s, eff: s.eff * 100 }; }, digits: 0 },
  sides: { body: -1, driven: -1, bushes: -1, cover: 1, drive: 1, seal: 1, ports: 1 },
  tries: ['#gap=80', '#oil=10&gap=50', '#z=9', '#rpm=200&gap=60'],
  table: [['module', [MOD], 'mm'], ['k.z', [DEFAULTS.z]], ['k.width', [DEFAULTS.width], 'mm']], stages: ['pump-f0', 'pump-f1', 'pump-f2', 'pump-f3'],
  csv: (s) => ({ name: 'mechanica-gear-pump.csv', head: ['deg', 'delivery_l_min'], rows: Array.from({ length: 361 }, (_, d) => [d, (flowAt(s.p.z, s.p.width, d) * 2 * Math.PI / 1e6 * s.p.rpm).toFixed(3)]) }),
};
