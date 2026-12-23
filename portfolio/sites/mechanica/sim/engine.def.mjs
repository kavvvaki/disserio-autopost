// What the laboratory needs to know about the engine: controls, chart, readings and warnings.
import { solve, pointAt, SPEEDS, DEFAULTS, LIMITS, strokeOf, valveLift, VALVE, BORE } from './engine4.mjs';

export default {
  id: 'engine', tx: 'eng', slug: 'four-stroke-engine', img: '', start: 398, rate: 720, solve, limits: LIMITS, defaults: DEFAULTS,
  parts: ['piston', 'rod', 'crankshaft', 'flywheel', 'camshafts', 'valves', 'timing', 'plug', 'head', 'block', 'crankcase'],
  knobs: ['cr', 'stroke', 'timing', 'throttle', 'rpm'], step: { cr: 0.1, stroke: 0.1, timing: 1, throttle: 0.01, rpm: 50 }, shape: ['stroke', 'cr', 'timing'],
  fmt: { stroke: (v, n, u) => `${n(v * 10)} ${u.mm}`, cr: (v, n) => `${n(v, 1)} : 1`, throttle: (v, n) => `${n(v * 100)} %`, rpm: (v, n, u) => `${n(v)} ${u.rpm}`, timing: (v, n) => `${v > 0 ? '+' : ''}${n(v)}°` },
  lines: ['cp', 'ci', 'ce'], period: () => 720, wrap: () => 720, seg: strokeOf, jump: (i) => i * 180 + (i === 2 ? 38 : 80),
  chart: (s) => [['ci', (d) => valveLift(d, VALVE.intake + s.p.timing) / VALVE.lift * 0.5], ['ce', (d) => valveLift(d, VALVE.exhaust + s.p.timing) / VALVE.lift * 0.5], ['cp', (d) => s.P[Math.round(d)] / Math.max(60, s.peak)]],
  results: (s) => ({ power: [s.power, 1], torque: [s.torque, 1], eff: [Math.max(0, s.eff * 100), 1], ve: [s.ve * 100, 0], peak: [s.peak, 0], piston: [s.piston, 0], exhaust: s.stall ? null : [s.exhaust, 0], retard: [s.retard, 0], clear: [Math.max(0, s.clear.min * 10), 1], cc: [s.Vd, 0] }),
  big: ['power', 'torque'], exact: ['clear', 'cc'],
  live: (d, s, n, u) => ({ v1: `${n(s.P[d], 1)} ${u.bar}`, v2: `${n(Math.round(s.Tg[d] / 10) * 10)} °C` }),
  // Rows of numbers on a part's card: label key, reading, how sure it is (0 exact, 1 simplified).
  nums: { piston: [['bore', 'n-bore', 0], ['strokeN', 'n-stroke', 0], ['pNow', 'v1', 1], ['tPis', 'n-tpis', 1], ['mps', 'n-mps', 0]] },
  outs: (s, n, u) => ({ 'n-bore': `${n(BORE * 10)} ${u.mm}`, 'n-stroke': `${n(s.p.stroke * 10)} ${u.mm}`, 'n-tpis': `${n(s.piston)} °C`, 'n-mps': `${n(s.pistonSpeed, 1)} ${u.ms}` }),
  warn: (s) => (s.crash ? ['crash', 1, 'clear'] : s.stall ? ['stall', 1] : s.knock ? ['knock'] : s.pistonSpeed > 20 ? ['speed'] : null),
  share: (s) => (s.stall ? null : s.share), shareDigits: 0,
  curve: { key: 'rpm', xs: SPEEDS, items: ['power', 'torque'], point: (p, x) => pointAt(p, x), best: true },
  sides: { camshafts: -1, rod: -1, crankshaft: -1, plug: 1, valves: 1, piston: 1, flywheel: 1 },
  tries: ['#cr=13&timing=-60&deg=6', '#stroke=11&rpm=7000', '#throttle=0.35', '#cr=13&throttle=1&rpm=1500'],
  table: [['cc', [500]], ['bore', [86], 'mm'], ['k.stroke', [86], 'mm']], stages: ['stroke0', 'stroke1', 'stroke2', 'stroke3'],
  csv: (s) => ({ name: 'mechanica-four-stroke.csv', head: ['deg', 'volume_cm3', 'pressure_bar', 'gas_temperature_C', 'torque_Nm'], rows: Array.from({ length: 721 }, (_, d) => [d, s.V[d].toFixed(2), s.P[d].toFixed(3), s.Tg[d].toFixed(0), s.T[d].toFixed(2)]) }),
};
