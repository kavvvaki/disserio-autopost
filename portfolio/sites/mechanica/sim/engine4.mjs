// Single-cylinder four-stroke petrol engine: exact slider-crank kinematics plus an idealised cycle
// (polytropic compression, Wiebe heat release, no heat loss or friction). Angles are crank degrees, 0 = top dead
// centre at the start of intake; the cycle is 720°. Lengths in cm, pressure in bar.
export const BORE = 8.6, ROD = 14.3, ROOF = 0.9; // ROOF: height of the pent-roof chamber
export const LIMITS = { stroke: [7, 11], cr: [8, 13], throttle: [0.1, 1], rpm: [800, 7000], timing: [-60, 60] };
export const DEFAULTS = { stroke: 8.6, cr: 10, throttle: 0.7, rpm: 3000, timing: 0 };
export const VALVE = { lift: 0.75, half: 125, intake: 105, exhaust: 610, x: 2, tilt: 12, r: 1.6 }; // centre angles of the lift curves
const AREA = Math.PI * BORE * BORE / 4, G = 1.3, ROOF_V = AREA * ROOF * 0.576; // cone-like roof share of the bore cylinder
const rad = Math.PI / 180;

export const pinHeight = (deg, stroke) => { const r = stroke / 2, a = deg * rad; return r * Math.cos(a) + Math.sqrt(ROD * ROD - (r * Math.sin(a)) ** 2); };
export function valveLift(deg, centre) { let d = ((deg - centre) % 720 + 720) % 720; if (d > 360) d -= 720; const t = d / VALVE.half; return Math.abs(t) >= 1 ? 0 : VALVE.lift * (1 - t * t) ** 2; }
export const deckGap = ({ stroke, cr }) => (AREA * stroke / (cr - 1) - ROOF_V) / AREA; // piston crown to deck at TDC
export const strokeOf = (deg) => Math.floor((((deg % 720) + 720) % 720) / 180); // 0 intake, 1 compression, 2 power, 3 exhaust

// Smallest distance between an open valve's lower edge and the piston crown over the whole cycle.
export function valveClearance(p) {
  const top = p.stroke / 2 + ROD, gap = deckGap(p), seat = ROOF * (1 - VALVE.x / (BORE / 2)), c = Math.cos(VALVE.tilt * rad), s = Math.sin(VALVE.tilt * rad);
  let min = Infinity, at = 0, which = 'intake';
  for (let d = 0; d < 720; d++) for (const k of ['intake', 'exhaust']) {
    const lift = valveLift(d, VALVE[k] + p.timing); if (!lift) continue;
    const g = seat + gap + top - pinHeight(d, p.stroke) - lift * c - VALVE.r * s;
    if (g < min) { min = g; at = d; which = k; }
  }
  return { min, at, which };
}

export function solve(params) {
  const p = { ...DEFAULTS, ...params }; const top = p.stroke / 2 + ROD; const Vd = AREA * p.stroke, Vc = Vd / (p.cr - 1);
  const V = new Float64Array(721), P = new Float64Array(721), T = new Float64Array(721);
  for (let d = 0; d <= 720; d++) V[d] = Vc + AREA * (top - pinHeight(d, p.stroke));
  const pin = 0.25 + 0.72 * p.throttle, pex = 1.05;
  const air = (pin * 1e5 * V[180] * 1e-6) / (287 * 320); const Q = (air / 14.7) * 44e6 * 0.95; // kg, J per cycle
  const burn = (d) => { const s = (d - 345) / 50; return s <= 0 ? 0 : 1 - Math.exp(-5 * s ** 3); };
  for (let d = 0; d <= 180; d++) P[d] = d < 20 ? pex + (pin - pex) * d / 20 : pin;
  for (let d = 181; d <= 540; d++) { // dp = -γ p dV/V + (γ-1) dQ/V, trapezoid in V; J/cm³ = 10 bar
    const v = (V[d] + V[d - 1]) / 2, dV = V[d] - V[d - 1]; const q = (burn(d) - burn(d - 1)) * Q;
    const add = (G - 1) * q * 10 / v, k = G * dV / v / 2; P[d] = (P[d - 1] * (1 - k) + add) / (1 + k);
    if (d > 490) P[d] = P[d] + (pex - P[d]) * (d - 490) / 50;
  }
  for (let d = 541; d <= 720; d++) P[d] = pex;
  let W = 0; for (let d = 1; d <= 720; d++) W += (P[d] + P[d - 1]) / 2 * (V[d] - V[d - 1]) / 10;
  for (let d = 0; d <= 720; d++) { const a = Math.max(0, d - 1), b = Math.min(720, d + 1); T[d] = (P[d] - 1) / 10 * (V[b] - V[a]) / ((b - a) * rad); }
  const clear = valveClearance(p);
  return { p, V, P, T, Vd, Vc, W, Q, peak: Math.max(...P), torque: W / (4 * Math.PI), power: W * p.rpm / 120 / 1000, eff: W / Q, clear, crash: clear.min <= 0, knock: p.cr > 11.5 && p.throttle > 0.75, pistonSpeed: 2 * p.stroke / 100 * p.rpm / 60 };
}
