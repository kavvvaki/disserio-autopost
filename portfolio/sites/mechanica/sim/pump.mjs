// External gear pump with two equal gears. Displacement and ripple follow from involute geometry; leakage is slot flow.
export const LIMITS = { z: [9, 16], width: [10, 40], rpm: [200, 4000], bar: [5, 250], gap: [10, 80], oil: [10, 200] };
export const DEFAULTS = { z: 12, width: 20, rpm: 1500, bar: 100, gap: 25, oil: 40 }; // gap in µm, oil viscosity in mPa·s
export const MOD = 3, ALPHA = 20 * Math.PI / 180;
const { PI, cos } = Math;
export const tip = (z) => MOD * (z / 2 + 1), base = () => PI * MOD * cos(ALPHA);
// Instantaneous delivery per radian: b·(ra² − r² − s²), s is the distance of the contact from the pitch point.
export function flowAt(z, width, deg) { const pb = base(), s = ((((deg * z / 360) % 1) + 1) % 1 - 0.5) * pb; return width * (tip(z) ** 2 - (MOD * z / 2) ** 2 - s * s); } // mm³/rad
export const displacement = (z, width) => 2 * PI * width * (tip(z) ** 2 - (MOD * z / 2) ** 2 - base() ** 2 / 12) / 1000; // cm³ per turn
export function solve(params) {
  const p = { ...DEFAULTS, ...params }, { z, width, rpm, bar, gap, oil } = p, V = displacement(z, width), n = rpm / 60, dp = bar * 1e5, mu = oil / 1000, h = gap * 1e-6, b = width / 1000, ra = tip(z) / 1000;
  const ideal = V * n * 0.06; // l/min
  // past the tooth tips: about z/2 teeth in series seal each gear; past the two end faces of both gears
  const land = MOD * 0.25e-3 * z / 2, tips = 2 * b * h ** 3 * dp / (12 * mu * land); const ends = 4 * (ra * 0.9) * (h * 0.6) ** 3 * dp / (12 * mu * (MOD * z * 0.5e-3 * 0.55));
  const leak = (tips + ends) * 6e4, real = Math.max(0, ideal - leak), ev = real / ideal;
  const w = 2 * PI * n, shear = 2 * (mu * w * ra * ra / h * 2 * PI * ra * b * 0.12) + 4 * (PI / 2) * mu * w * ra ** 4 / (h * 0.6) * 0.55, press = 0.035 * V * 1e-6 * dp / (2 * PI); // viscous drag at tips and faces, plus load-dependent friction
  const need = V * 1e-6 * dp / (2 * PI) + shear + press, pin = need * w, out = real / 6e4 * dp, eff = pin ? out / pin : 0;
  const hi = flowAt(z, width, 180 / z), lo = flowAt(z, width, 0), mean = V * 1000 / (2 * PI), speed = 2 * PI * ra * n; // fill limit
  return { p, V, ideal, leak: Math.min(leak, ideal), real, ev, torque: need, pin: pin / 1000, out: out / 1000, eff, ripple: (hi - lo) / mean, speed, dry: real <= 0, noFill: speed > 9, force: 0.85 * dp * b * 2 * ra, share: real <= 0 ? null : { oil: out / pin, leak: (1 - ev) * V * 1e-6 * dp * n / pin, drag: (shear + press) * w / pin } };
}
