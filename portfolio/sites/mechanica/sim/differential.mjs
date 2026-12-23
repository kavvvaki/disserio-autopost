// Bevel-gear differential of a driven axle. Speeds follow the turn, torque follows the grip of the weaker wheel.
export const LIMITS = { speed: [5, 120], turn: [5, 100], torque: [20, 400], left: [0.05, 1], right: [0.05, 1], lock: [0, 1] };
export const DEFAULTS = { speed: 30, turn: 10, torque: 150, left: 0.9, right: 0.9, lock: 0 }; // turn 100 means straight ahead; torque on the propeller shaft
export const TRACK = 1.5, WHEEL = 0.31, FINAL = 41 / 11, LOAD = 4000, Z = { pinion: 11, crown: 41, side: 16, spider: 10 };
export const straight = (p) => p.turn >= LIMITS.turn[1];
export function solve(params) {
  const p = { ...DEFAULTS, ...params }, v = p.speed / 3.6, k = straight(p) ? 0 : TRACK / 2 / p.turn, rpm = v / WHEEL * 30 / Math.PI, total = p.torque * FINAL; // left wheel is on the inside of the turn
  const maxL = p.left * LOAD * WHEEL, maxR = p.right * LOAD * WHEEL; let tl, tr, spin = 0, nl = rpm * (1 - k), nr = rpm * (1 + k), scrub = 0;
  if (!p.lock) { const weak = Math.min(maxL, maxR), half = Math.min(total / 2, weak); tl = tr = half; if (total / 2 > weak) { spin = maxL <= maxR ? -1 : 1; if (spin < 0) nl = 2 * rpm - nr + rpm; else nr = 2 * rpm - nl + rpm; } } // the slipping wheel runs away; the engine follows it
  else { nl = nr = rpm; scrub = Math.min(maxL, maxR) * Math.min(1, k / 0.05); tl = Math.min(maxL, total / 2 + scrub); tr = Math.max(-maxR, Math.min(maxR, total - tl)); tl = Math.min(maxL, total - tr); if (total > maxL + maxR) spin = 2; } // one speed for both: in a turn the inner tyre is pushed and the outer one dragged
  const cage = (nl + nr) / 2, pull = (tl + tr) / WHEEL;
  return { p, k, rpm, nl, nr, cage, spider: Math.abs(nr - nl) / 2 * Z.side / Z.spider, shaft: cage * FINAL, tl, tr, pull, best: Math.min(total, maxL + maxR) / WHEEL, hill: Math.tan(Math.asin(Math.min(0.9, pull / (4 * LOAD)))) * 100, total, spin, scrub, used: total ? (tl + tr) / total : 0 };
}
// Angles of every member when the propeller shaft has turned by deg.
export function turns(s, deg) { const c = deg / FINAL, d = s.cage ? (s.nr - s.nl) / 2 / s.cage : 0; return { pinion: deg, cage: c, left: c * (1 - d), right: c * (1 + d), spider: c * d * Z.side / Z.spider }; }
