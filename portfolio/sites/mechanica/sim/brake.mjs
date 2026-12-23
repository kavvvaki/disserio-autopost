// Disc brake: one stop from the chosen speed, integrated in time. Units: SI inside, bar, mm and km/h at the controls.
export const LIMITS = { bar: [10, 120], bore: [36, 60], disc: [240, 360], speed: [30, 200], stops: [1, 10] };
export const DEFAULTS = { bar: 45, bore: 48, disc: 280, speed: 100, stops: 1 };
export const MASS = 400, WHEEL = 0.31, GRIP = 0.95, THICK = 22, PAD = 0.0045, STEPS = 360; // kg carried by this wheel, tyre radius m, tyre grip, disc thickness mm, pad area m²
const RHO = 7200, C = 480, K = 50, AIR = 20, G = 9.81; // grey cast iron
export const MU0 = 0.4, HOT = 350;
// Ordinary pads keep their friction to about 350 °C and lose half of it by 650 °C.
export const padMu = (t) => MU0 * (1 - 0.5 * Math.min(1, Math.max(0, (t - HOT) / 300)));
export const radius = (p) => p.disc / 2000 - 0.026; // middle of the pad, m
export const discMass = (p) => RHO * Math.PI * ((p.disc / 2000) ** 2 - (p.disc / 2000 - 0.056) ** 2) * THICK / 1000 * 0.72; // vented

function stop(p, t0) {
  const r = radius(p), clamp = p.bar * 1e5 * Math.PI * (p.bore / 2000) ** 2, v0 = p.speed / 3.6, m = discMass(p), e = Math.sqrt(RHO * C * K), ring = 2 * Math.PI * r * 0.052 * 2, dt = v0 / 4000, grip = GRIP * MASS * G;
  let v = v0, t = 0, x = 0, bulk = t0, heat = 0, slip = false; const S = [[0, v0, t0, 0]], q = []; let peak = t0, mu = padMu(t0), muMin = mu, F0 = 0;
  while (v > 0 && t < 90) {
    const want = 2 * mu * clamp * r / WHEEL, F = Math.min(want, grip); if (want > grip) slip = true; if (!F0) F0 = F; const P = F * v, a = F / MASS;
    v = Math.max(0, v - a * dt); x += v * dt; t += dt; heat += P * dt; bulk += (P - 60 * (bulk - AIR) * ring / 2) * dt / (m * C); q.push(P / ring);
    // skin of the disc: half-space under a flux that fades with speed, on top of the bulk temperature
    const w = Math.min(1, t * (F0 / MASS) / v0), skin = 2 * (F0 * v0 / ring) * Math.sqrt(t) / (Math.sqrt(Math.PI) * e) * Math.max(0, 1 - 2 * w / 3); const top = bulk + skin * 0.75; peak = Math.max(peak, top); mu = padMu(top); muMin = Math.min(muMin, mu); S.push([t, v, top, x]);
  }
  return { S, t, x, bulk, peak, slip, heat, clamp, muMin, stopped: v <= 0, F0 };
}
export function solve(params) {
  const p = { ...DEFAULTS, ...params }; let t0 = AIR, first = null, last; for (let i = 0; i < p.stops; i++) { last = stop(p, t0); first ||= last; t0 = AIR + (last.bulk - AIR) * 0.93; } // a short run-up between stops cools the disc a little
  const pick = (k) => Array.from({ length: STEPS + 1 }, (_, i) => { const S = last.S; const T = last.t * i / STEPS; let a = 0, b = S.length - 1; while (b - a > 1) { const c = (a + b) >> 1; S[c][0] <= T ? a = c : b = c; } return S[b][k]; });
  return { p, V: pick(1), Tm: pick(2), X: pick(3), time: last.t, dist: last.x, firstDist: first.x, decel: (p.speed / 3.6) ** 2 / 2 / last.x / G, clamp: last.clamp, torque: last.F0 * WHEEL, slip: last.slip, bulk: last.bulk, peak: last.peak, mu: last.muMin, heat: last.heat / 1000, power: last.F0 * p.speed / 3.6 / 1000, stopped: last.stopped, fade: last.muMin < MU0 * 0.85 };
}
