// Single-cylinder four-stroke petrol engine: exact slider-crank kinematics plus a teaching model of the cycle:
// flow through throttle and valves, Wiebe heat release, Woschni heat loss, Chen-Flynn friction, knock after
// Livengood-Wu with the Douaud-Eyzat delay for 95-octane petrol. Not modelled: pressure waves in the pipes, mixture
// enrichment, cold start, wear. Angles are crank degrees, 0 = top dead
// centre at the start of intake; the cycle is 720°. Lengths in cm, pressure in bar.
export const BORE = 8.6, ROD = 14.3, ROOF = 0.9; // ROOF: height of the pent-roof chamber
export const LIMITS = { stroke: [7, 11], cr: [8, 13], throttle: [0.1, 1], rpm: [800, 7000], timing: [-60, 60] };
export const DEFAULTS = { stroke: 8.6, cr: 10, throttle: 0.7, rpm: 3000, timing: 0 };
export const VALVE = { lift: 0.75, half: 125, intake: 105, exhaust: 610, x: 2, tilt: 12, r: 1.6 }; // centre angles of the lift curves
const AREA = Math.PI * BORE * BORE / 4, ROOF_V = AREA * ROOF * 0.576; // cone-like roof share of the bore cylinder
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

// ---- The cycle -----------------------------------------------------------------------------------------------
// One well-mixed gas zone, stepped through the crank angle until the cycle repeats. Units inside: SI.
// Air and burnt gas pass the throttle, a small intake plenum and the valves as compressible orifice flow; the open
// area comes from the real lift curves, so cam timing changes breathing and power by itself.
const R = 287, T_AIR = 298, P_AIR = 1.013e5, AFR = 14.7, LHV = 44e6, CD = 0.7, PLENUM = 1.5e-3, T_IN = 320, OCTANE = 95;
const COOL = 363, R_PISTON = 4.2e-4, R_HEAD = 2.8e-4, R_LINER = 1.2e-4; // coolant K; wall resistance m²K/W to the coolant
const gam = (T) => Math.max(1.2, 1.39 - 6e-5 * T); // falls as the gas heats up
// Mass flow per unit of effective area, kg/(s·m²), from state (p1, T1) to p2 < p1.
function orifice(p1, T1, p2, g) {
  const r = Math.max(p2 / p1, (2 / (g + 1)) ** (g / (g - 1)));
  return p1 / Math.sqrt(R * T1) * Math.sqrt(Math.max(0, 2 * g / (g - 1) * (r ** (2 / g) - r ** ((g + 1) / g))));
}
const valveArea = (lift, D) => CD * Math.min(Math.PI * D * lift / 100, Math.PI * D * D / 4 * 0.85);
const throttleArea = (x) => 0.8 * Math.PI * 0.03 ** 2 / 4 * (0.008 + 0.992 * x ** 3.2);
const MAX_RETARD = 22; // degrees the ignition can be delayed
const STEP = 1; // crank degrees; each is split further while a valve is open

// Everything about the shape that does not depend on speed, so a power curve can reuse it.
function shapeOf(p) {
  const [Di, De] = p.valves || [2 * VALVE.r / 100, 2 * VALVE.r / 100]; // m; the option lets tests size the valves like a real engine
  const top = p.stroke / 2 + ROD, Vc = AREA * p.stroke / (p.cr - 1); const V = new Float64Array(721), Ai = new Float64Array(721), Ae = new Float64Array(721), Aw = new Float64Array(721);
  for (let d = 0; d <= 720; d++) { V[d] = Vc + AREA * (top - pinHeight(d, p.stroke)); Ai[d] = valveArea(valveLift(d, VALVE.intake + p.timing), Di); Ae[d] = valveArea(valveLift(d, VALVE.exhaust + p.timing), De); Aw[d] = Math.PI * BORE / 100 * (V[d] / AREA) / 100; }
  return { V, Vc, Vd: AREA * p.stroke, Ai, Ae, Aw };
}

export function cycle(p, S = shapeOf(p), keep = true) {
  const B = BORE / 100, Ab = AREA / 1e4, Up = 2 * p.stroke / 100 * p.rpm / 60, dt = STEP / (6 * p.rpm), Vd = S.Vd * 1e-6, At = throttleArea(p.throttle);
  const P = new Float64Array(721), Tg = new Float64Array(721);
  let pm = P_AIR * (0.35 + 0.6 * p.throttle), Tw = [520, 470, 410], T = 900, m = P_AIR * S.V[0] * 1e-6 / (R * T), xb = 1, slug = 0, slugT = 900, retard = 0, last = 0.95, out, prevW = 0;
  for (let n = 0; n < 30; n++) {
    let W = 0, Wp = 0, inn = 0, thr = 0, Qh = 0, qf = [0, 0, 0], Hex = 0, mex = 0, Qb = 0, knock = 0, mb = 0, fuel = 0, eta = 0, p0 = 0, V0 = 1, T0 = 0, start = 0, span = 1, Tu = 0, xr = 0;
    for (let d = 0; d < 720; d++) {
      const open = S.Ai[d] + S.Ai[d + 1] + S.Ae[d] + S.Ae[d + 1] > 0, sub = open ? 4 : 1, h = dt / sub, Va = S.V[d] * 1e-6, Vb = S.V[d + 1] * 1e-6;
      let pr = m * R * T / Va; P[d] = pr; Tg[d] = T;
      if (d === 330) { // the charge is known: fuel, residual gas, and the burn timed for best torque
        xr = xb; const fresh = m * (1 - xb); fuel = fresh / (AFR + 1); eta = 0.95 * Math.max(0, Math.min(1, (0.6 - xb) / 0.25)); eta = last = n < 2 ? eta : (2 * last + eta) / 3; // too much residual gas: part of the cycles misfire, averaged here
        span = 48 * (p.rpm / 3000) ** 0.2 * (1 + 1.6 * Math.max(0, xb - 0.06)); start = 368 + retard - 0.52 * span; mb = 0; p0 = pr; V0 = Va; T0 = T;
      }
      for (let k = 0; k < sub; k++) {
        const v1 = Va + (Vb - Va) * k / sub, v2 = Va + (Vb - Va) * (k + 1) / sub, dV = v2 - v1, g = gam(T), cv = R / (g - 1), cp = cv + R; pr = m * R * T / v1; let dU = 0, dm = 0;
        if (open) {
          const f = k / sub, ai = S.Ai[d] + (S.Ai[d + 1] - S.Ai[d]) * f, ae = S.Ae[d] + (S.Ae[d + 1] - S.Ae[d]) * f;
          if (ai > 0) {
            if (pm > pr) { let q = Math.min(orifice(pm, T_IN, pr, 1.38) * ai * h, 0.4 * (pm - pr) * v1 / (R * T_IN * g)); const s = Math.min(slug, q); slug -= s; const Tin = (s * slugT + (q - s) * T_IN) / (q || 1); dU += q * (cp * Tin - cv * T); xb = (xb * m + s) / (m + q); dm += q; inn += q - s; pm -= (q - s) * R * T_IN / PLENUM; }
            else if (pr > pm) { const q = Math.min(orifice(pr, T, pm, g) * ai * h, 0.4 * (pr - pm) * v1 / (R * T * g)); dU -= q * R * T; dm -= q; const fresh = q * (1 - xb); inn -= fresh; const b = q * xb; slugT = (slug * slugT + b * T) / (slug + b || 1); slug += b; pm += fresh * R * T_IN / PLENUM; }
          }
          if (ae > 0) {
            const pe = P_AIR * 1.03;
            if (pr > pe) { const q = Math.min(orifice(pr, T, pe, g) * ae * h, 0.4 * (pr - pe) * v1 / (R * T * g)); dU -= q * R * T; dm -= q; Hex += q * (cp * T - 1004 * T_AIR); mex += q; }
            else { const q = Math.min(orifice(pe, 850, pr, 1.33) * ae * h, 0.4 * (pe - pr) * v1 / (R * 850 * g)); dU += q * (cp * 850 - cv * T); xb = (xb * m + q) / (m + q); dm += q; Hex -= q * 1150 * (850 - T_AIR); mex -= q; }
          }
        }
        { const q = orifice(P_AIR, T_AIR, Math.min(pm, P_AIR), 1.4) * At * h; const lim = (P_AIR - pm) * PLENUM / (R * T_IN) * 0.5; const qq = pm < P_AIR ? Math.min(q, lim) : 0; thr += qq; pm += qq * R * T_IN / PLENUM; }
        let w = (open ? 6.18 : 2.28) * Up; let burn = 0;
        if (d >= start && start && d < 500) { const t = (d + (k + 1) / sub - start) / span, b = 1 - Math.exp(-5 * t ** 3); burn = (b - mb) * fuel * LHV * eta; mb = b; xb = xr + (1 - xr) * b * eta / 0.95; const pmot = p0 * (V0 / v1) ** 1.32; w += 3.24e-3 * Vd * T0 / (p0 * V0) * Math.max(0, pr - pmot); }
        const hc = 3.26 * B ** -0.2 * (pr / 1000) ** 0.8 * T ** -0.55 * w ** 0.8; const areas = [Ab, Ab * 1.15, S.Aw[d]]; let loss = 0;
        for (let i = 0; i < 3; i++) { const q = hc * areas[i] * (T - Tw[i]) * h; loss += q; qf[i] += q / areas[i]; }
        T += (burn - loss + dU - pr * dV) / ((m + Math.max(0, dm)) * cv); m += dm; Qh += loss; Qb += burn;
        const pn = m * R * T / v2, dW = (pr + pn) / 2 * dV; W += dW; if (d < 180 || d >= 540) Wp += dW;
        if (d >= 330 && d < 440 && mb < 0.85) { Tu = T0 * (pn / p0) ** (1 - 1 / 1.33); knock += h * 1000 / (17.68 * (OCTANE / 100) ** 3.402 * (pn / 1.013e5) ** -1.7 * Math.exp(3800 / Tu)); }
      }
    }
    P[720] = P[0]; Tg[720] = Tg[0]; const time = 720 * dt; const RR = [R_PISTON, R_HEAD, R_LINER]; Tw = Tw.map((t, i) => t + 0.7 * (COOL + Math.max(0, qf[i] / time) * RR[i] - t));
    out = { P, Tg, W, Wp, Qb, Qh, fuel, air: inn, Hex, mex, knock, xr, pm, Tw, cycles: n + 1 };
    out.retard = retard; out.start = start; out.eta = eta;
    const late = Math.max(0, Math.min(MAX_RETARD, retard + 9 * (knock - 0.97))), settled = Math.abs(late - retard) < 0.4; retard = late; // the knock sensor delays the spark
    if (n > 3 && settled && Math.abs(W - prevW) < 0.006 * (Math.abs(W) + 5) && Math.abs(thr - inn) < 0.03 * inn) break; prevW = W;
    if (inn > 0) pm = Math.min(P_AIR, Math.max(1.5e4, pm * (1 + Math.min(0.8, Math.max(0, 2.6 * (0.8 - pm / P_AIR))) * Math.max(-0.5, Math.min(0.5, thr / inn - 1))))); // speeds up settling of the plenum
  }
  const peak = Math.max(...out.P) / 1e5, fmep = 0.4 + 0.005 * peak + 0.09 * Up + 0.0009 * Up * Up, Wf = fmep * 1e5 * Vd; // Chen-Flynn
  const Wb = out.W - Wf, Qf = out.fuel * LHV, ve = out.air * AFR / (AFR + 1) / (P_AIR * Vd / (R * T_AIR));
  return { ...out, peak, fmep, Wf, Wb, Qf, ve, Up, torque: Wb / (4 * Math.PI), power: Wb * p.rpm / 120000, eff: Qf > 0 ? Wb / Qf : 0, bmep: Wb / Vd / 1e5, Tex: COOL + 0.8 * (T_AIR + out.Hex / out.mex / 1230 - COOL) };
}

export function solve(params) {
  const p = { ...DEFAULTS, ...params }, S = shapeOf(p), c = cycle(p, S); const P = c.P.map((x) => x / 1e5), V = S.V, T = new Float64Array(721);
  for (let d = 0; d <= 720; d++) { const a = Math.max(0, d - 1), b = Math.min(720, d + 1); T[d] = (P[d] - 1) / 10 * (V[b] - V[a]) / ((b - a) * rad); }
  const clear = valveClearance(p), C = 273.15, heat = Math.max(0, c.Qh) / c.Qf, fr = c.Wf / c.Qf;
  return { p, V, P, T, Tg: c.Tg.map((x) => x - C), Vd: S.Vd, Vc: S.Vc, W: c.W, Q: c.Qf, peak: c.peak, torque: c.torque, power: c.power, eff: c.eff, ve: c.ve, bmep: c.bmep, fmep: c.fmep, piston: c.Tw[0] - C, exhaust: c.Tex - C, map: c.pm / 1e5, residual: c.xr, pump: c.Wp, cycles: c.cycles,
    spark: c.start, fires: c.eta > 0.2, share: c.Qf > 0 ? { work: c.eff, friction: fr, heat, exhaust: 1 - c.eff - fr - heat } : null, clear, crash: clear.min <= 0, stall: c.torque <= 0, knockIndex: c.knock, retard: c.retard, knock: c.retard >= MAX_RETARD - 1 && c.knock > 1, pistonSpeed: c.Up };
}
// Torque and power of the same engine at another speed, for the full curves.
export const SPEEDS = Array.from({ length: 13 }, (_, i) => 1000 + i * 500);
export function pointAt(params, rpm) { const c = cycle({ ...DEFAULTS, ...params, rpm }); return { rpm, torque: c.torque, power: c.power }; }
