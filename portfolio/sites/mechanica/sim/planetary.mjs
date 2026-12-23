// Planetary gear set: sun, planets, ring and carrier. Geometry and speeds are exact; tooth friction and contact
// pressure use published formulas. Units: mm, N, N·m, rpm, degrees, W, MPa.
export const ZR = 84, MOD = 1.5, FACE = 20, ALPHA = 20 * Math.PI / 180; // ring teeth, module, face width, pressure angle
export const LIMITS = { zs: [18, 48], n: [3, 6], fixed: [0, 2], torque: [5, 250], rpm: [100, 6000] };
export const DEFAULTS = { zs: 24, n: 3, fixed: 0, torque: 60, rpm: 1500 }; // fixed: 0 ring, 1 carrier, 2 sun
export const LIMIT_CONTACT = 1240; // MPa, carburized and hardened steel, AGMA grade 1
const K_GAMMA = { 3: 1.1, 4: 1.25, 5: 1.35, 6: 1.44 }; // the busiest planet carries this much of the average, IEC 61400-4
const CP = 191, OIL = 40, RA = 0.4; // elastic coefficient of steel on steel, oil viscosity in mPa·s, tooth roughness in µm
const { PI, cos, sin, tan, sqrt, abs } = Math;

export const planetTeeth = (zs) => (ZR - zs) / 2;
// Outside radius of a gear, and inside radius of the ring's teeth.
export const tip = (z) => MOD * (z / 2 + 1), RING_TIP = MOD * (ZR / 2 - 1);
// Length of the path of contact on each side of the pitch point, in base pitches.
const side = (z) => { const rb = MOD * z / 2 * cos(ALPHA); return (sqrt(tip(z) ** 2 - rb ** 2) - rb * tan(ALPHA)) / (PI * MOD * cos(ALPHA)); };
const sideRing = () => { const rb = MOD * ZR / 2 * cos(ALPHA); return (rb * tan(ALPHA) - sqrt(RING_TIP ** 2 - rb ** 2)) / (PI * MOD * cos(ALPHA)); };
// Gear loss factor (Ohlendorf 1958): sliding along the path of contact, averaged over one tooth.
export function lossFactor(z1, z2, inner) { const u = z2 / z1, a = side(z1), b = inner ? sideRing() : side(z2), e = a + b; return { eps: e, hv: PI * (inner ? u - 1 : u + 1) / (z1 * u) * (1 - e + a * a + b * b) }; }
// Mean tooth friction (Schlenk 1994): load per width, sum of the rolling speeds, relative curvature, oil and roughness.
function friction(ft, v, rho) { return 0.048 * ((ft / cos(ALPHA) / FACE) / (Math.max(0.05, 2 * v * sin(ALPHA)) * rho)) ** 0.2 * OIL ** -0.05 * RA ** 0.25; }

// Turn of every member for a given turn of the input shaft, in degrees. The planets' own turn is seen from outside.
export function turns({ zs, fixed }, deg) {
  const s = fixed === 2 ? 0 : deg, c = fixed === 0 ? deg * zs / (zs + ZR) : fixed === 1 ? 0 : deg * ZR / (zs + ZR), r = fixed === 0 ? 0 : fixed === 1 ? -deg * zs / ZR : deg;
  return { s, c, r, p: c - (s - c) * zs / planetTeeth(zs) };
}
export const ratioOf = ({ zs, fixed }) => (fixed === 0 ? 1 + ZR / zs : fixed === 1 ? -ZR / zs : 1 + zs / ZR);
// Evenly spaced planets fit only when (sun + ring) / planets is whole, and only when their tips stay apart.
export function fits({ zs, n }) { const zp = planetTeeth(zs), gap = 2 * (MOD * (zs + zp) / 2 * sin(PI / n) - tip(zp)); return { whole: (zs + ZR) % n === 0, gap }; }

export function solve(params) {
  const p = { ...DEFAULTS, ...params }, { zs, n, fixed, torque, rpm } = p, zp = planetTeeth(zs), i = ratioOf(p), w = turns(p, 1), f = fits(p);
  const rs = MOD * zs / 2000, rel = abs(w.s - w.c), v = rel * rpm * PI / 30 * rs; // pitch-line speed seen from the carrier
  const ts = fixed === 2 ? torque * zs / ZR : torque, ft = ts / rs / n, top = ft * K_GAMMA[n]; // force per planet, and on the busiest one
  const sp = lossFactor(Math.min(zs, zp), Math.max(zs, zp)), pr = lossFactor(zp, ZR, true), a = MOD * zs / 2 * sin(ALPHA), b = MOD * zp / 2 * sin(ALPHA), c = MOD * ZR / 2 * sin(ALPHA);
  const mS = friction(ft, v, a * b / (a + b)), mR = friction(ft, v, b * c / (c - b)), roll = ts * rel * rpm * PI / 30, pin = torque * rpm * PI / 30; // only the power that rolls through the teeth is taxed
  const lossS = roll * mS * sp.hv, lossR = roll * mR * pr.hv, eff = 1 - (lossS + lossR) / pin;
  const d1 = MOD * Math.min(zs, zp), u = Math.max(zs, zp) / Math.min(zs, zp), stress = CP * sqrt(top / (FACE * d1 * cos(ALPHA) * sin(ALPHA) / 2 * u / (u + 1)));
  return { p, zp, ratio: i, ok: f.whole && f.gap > 0, whole: f.whole, gap: f.gap, out: torque * abs(i) * eff, hold: torque * abs(i * eff - 1), rpmOut: rpm / i, planet: abs(w.p - w.c) * rpm, v, ft, top, share: K_GAMMA[n], pin: pin / 1000, loss: lossS + lossR, eff, parts: { useful: eff, sun: lossS / pin, ring: lossR / pin }, stress, safety: LIMIT_CONTACT / stress, eps: sp.eps, mu: [mS, mR], hv: [sp.hv, pr.hv] };
}
