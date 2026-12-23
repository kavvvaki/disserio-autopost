// Three-phase permanent-magnet motor driven with sine currents kept in step with the rotor. Values per phase, peak.
export const LIMITS = { volt: [12, 72], amp: [2, 60], rpm: [0, 9000], turns: [6, 20], poles: [4, 7] };
export const DEFAULTS = { volt: 48, amp: 20, rpm: 2000, turns: 12, poles: 4 }; // poles = pole pairs
const { PI, sqrt, sin, cos } = Math;
export const SLOTS = 12, B = 0.85, RAD = 0.03, LEN = 0.045; // air-gap field T, air-gap radius m, stack length m
const COILS = SLOTS / 3, KW = { 4: 0.866, 5: 0.933, 7: 0.933 };
export const constants = ({ turns, poles }) => { const N = COILS * turns, flux = KW[poles] * 2 * B * LEN * RAD / poles; const psi = N * flux; return { N, psi, R: N * 2 * (LEN + 0.028) * 1.72e-8 * 1.35 / (16e-6 / turns), L: 1.5 * 4e-7 * PI * N * N * LEN * RAD / (poles * poles * 0.0042) * 1.2 }; };
export function solve(params) {
  const p = { ...DEFAULTS, ...params }; if (!KW[p.poles]) p.poles = 5; const { psi, R, L } = constants(p), w = p.rpm * PI / 30, we = w * p.poles, room = p.volt / sqrt(3);
  // the controller cuts the current when the back EMF leaves no voltage for it
  const need = (i) => Math.hypot(psi * we + R * i, L * we * i); let i = p.amp; if (need(i) > room) { let a = 0, b = i; for (let k = 0; k < 40; k++) { const c = (a + b) / 2; need(c) > room ? b = c : a = c; } i = a; }
  const drag = 0.02 + 0.00002 * w, tq = 1.5 * p.poles * psi * i, iron = 1.1 * (p.poles * p.rpm / 60 / 50) * 0.5 + 0.55 * (p.poles * p.rpm / 60 / 50) ** 2 * 0.08, torque = Math.max(0, tq - drag - (w ? iron / w : 0) * (w > 1 ? 1 : 0)), copper = 1.5 * R * i * i, out = torque * w, pin = tq * w + copper;
  const free = room / psi / p.poles * 30 / PI, temp = 25 + 0.9 * (copper + iron + drag * w);
  return { p, psi, R, L, i, torque, emf: psi * we, room, out: out / 1000, pin: pin / 1000, copper, iron: iron + drag * w, eff: pin > 0 ? out / pin : 0, free, temp, weak: i < p.amp * 0.98, none: i < 0.05, kt: 1.5 * p.poles * psi, freq: we / 2 / PI, share: out > 0 ? { work: out / pin, copper: copper / pin, iron: 1 - out / pin - copper / pin } : null };
}
// Which phase a tooth's coil belongs to and which way it is wound: the nearest of the six directions of the current star.
export const AXIS = (poles) => (poles === 4 ? 0 : 15); // electrical degrees between tooth 0 and the middle of its phase group
export const coil = (slot, poles) => { const a = ((slot * 360 / SLOTS * poles - AXIS(poles)) % 360 + 360) % 360; let best = null; for (let k = 0; k < 3; k++) for (const s of [1, -1]) { const d = Math.abs(((a - k * 120 - (s < 0 ? 180 : 0)) % 360 + 540) % 360 - 180); if (!best || d < best.d) best = { d, k, s }; } return best; };
export const phase = (s, deg, k) => s.i * cos((deg * s.p.poles - k * 120) * PI / 180);
