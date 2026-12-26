// P- and S-waves through the PREM Earth (Dziewonski and Anderson, 1981; the thin ocean of the model is replaced by crust). Kilometres and seconds.
export const R = 6371; const C = [
  [0, 1221.5, [11.2622, 0, -6.364], [3.6678, 0, -4.4475]], [1221.5, 3480, [11.0487, -4.0362, 4.8023, -13.5732], [0]], [3480, 3630, [15.3891, -5.3181, 5.5242, -2.5514], [6.9254, 1.4672, -2.0834, .9783]], [3630, 5600, [24.952, -40.4673, 51.4832, -26.6419], [11.1671, -13.7818, 17.4575, -9.2777]], [5600, 5701, [29.2766, -23.6027, 5.5242, -2.5514], [22.3459, -17.2473, -2.0834, .9783]],
  [5701, 5771, [19.0957, -9.8672], [9.9839, -4.9324]], [5771, 5971, [39.7027, -32.6166], [22.3512, -18.5856]], [5971, 6151, [20.3926, -12.2569], [8.9496, -4.4597]], [6151, 6346.6, [4.1875, 3.9382], [2.1519, 2.3481]], [6346.6, 6356, [6.8], [3.9]], [6356, 6371, [5.8], [3.2]]];
const at = (c, x) => c.reduceRight((s, k) => s * x + k, 0);
/** Wave speed at radius r, km/s. k: 'p' or 's'. */
export const speed = (r, k) => { const c = C.find((x) => r < x[1]) || C.at(-1); return at(c[k === 'p' ? 2 : 3], r / R); };
/** One ray that leaves the surface with ray parameter p (s/rad): points [radius, angle, time] on the way down. bottom 0 means it was absorbed (S at the core). */
export function ray(p, k, step = 12) {
  const pts = [[R, 0, 0]]; let a = 0, t = 0, r = R;
  for (let i = C.length - 1; i >= 0; i--) { const [lo, hi, cp, cs] = C[i], c = k === 'p' ? cp : cs; if (at(c, (lo + hi) / 2 / R) === 0) return { pts, a, t, ok: false }; const n = Math.max(2, Math.ceil((hi - lo) / step));
    for (let j = 0; j < n; j++) { const r1 = hi - (hi - lo) * j / n, r0 = hi - (hi - lo) * (j + 1) / n, m = (r0 + r1) / 2, u = m / at(c, m / R), q0 = (x) => { const w = x / at(c, x / R); return w * w - p * p; }, top = q0(r1 - 1e-6), low = q0(Math.max(r0, 1e-6) + 1e-6);
      if (top <= 0) return { pts, a, t, ok: r1 < R };
      let end = r0, turn = false; if (low <= 0) { let x = r0, y = r1; for (let z = 0; z < 40; z++) { const h = (x + y) / 2; q0(h - 1e-9) > 0 ? (y = h) : (x = h); } end = y; turn = true; }
      // exact integral for a shell where speed grows as a power of the radius: keeps the turning point smooth
      const v1 = at(c, r1 / R - 1e-12), v0 = at(c, Math.max(end, 1e-6) / R + 1e-12), e1 = r1 / v1, e0 = Math.max(end, 1e-6) / v0, x1 = Math.sqrt(Math.max(0, e1 * e1 - p * p)), x0 = turn ? 0 : Math.sqrt(Math.max(0, e0 * e0 - p * p)), lg = Math.log(r1 / Math.max(end, 1e-6)), z = Math.log(e1 / (turn ? p : e0)), kf = Math.abs(z) > 1e-9 ? lg / z : 0;
      if (kf) { t += kf * (x1 - x0); if (p > 0) a += kf * (Math.acos(Math.min(1, p / e1)) - (turn ? 0 : Math.acos(Math.min(1, p / e0)))); } else { t += u * u / Math.sqrt(Math.max(1e-9, u * u - p * p)) * lg; a += p / Math.sqrt(Math.max(1e-9, u * u - p * p)) * lg; }
      r = end; pts.push([r, a, t]); if (turn) return { pts, a, t, ok: true }; } }
  return { pts, a, t, ok: true };
}
/** The whole path: down, then up as a mirror. [x, y] with the quake at the top, plus time at each point. */
export function path(p, k, step) { const d = ray(p, k, step); if (!d.ok) return { ok: false, pts: d.pts, A: d.a, T: d.t }; const A = d.a * 2, T = d.t * 2, up = d.pts.slice(0, -1).reverse().map(([r, a, t]) => [r, A - a, T - t]); if (p < 1e-6) { return { ok: true, A: Math.PI, T, pts: [...d.pts, ...d.pts.slice(0, -1).reverse().map(([r, , t]) => [r, Math.PI, T - t])] }; } return { ok: true, A, T, pts: [...d.pts, ...up] }; }
const FAN = {}; /** Many rays from straight down to almost flat, once per kind of wave. */
export function fan(k, n = 420) { if (FAN[k]) return FAN[k]; const max = R / speed(R - 1, k), out = []; const ps = Array.from({ length: n + 1 }, (_, i) => max * (i / n) * .9999), crit = k === 'p' ? [3480 / speed(3480.1, 'p'), 3480 / speed(3479.9, 'p'), 1221.5 / speed(1221.6, 'p'), 1221.5 / speed(1221.4, 'p')] : [3480 / speed(3480.1, 's')];
  for (const c of crit) for (let j = 0; j < 26; j++) { const e = c * 10 ** (-1.5 - j * .25); ps.push(c - e, c + e); } ps.sort((a, b) => a - b); for (const p of ps) if (p >= 0 && p < max) out.push({ p, ...path(p, k, 60) }); for (const x of out) x.low = x.ok ? x.pts.reduce((m, q) => Math.min(m, q[0]), R) : 0; return (FAN[k] = out); }
/** First direct arrival at a distance in degrees, seconds; null in the shadow. faint: also the weak rays bent by the inner core inside the shadow of the core. */
export function arrive(deg, k, faint = false) { const a = deg * Math.PI / 180, F = fan(k); let best = null; for (let i = 1; i < F.length; i++) { const x = F[i - 1], y = F[i]; if (!x.ok || !y.ok || (x.low > 3480) !== (y.low > 3480) || (x.low > 1221.6) !== (y.low > 1221.6) || (!faint && x.low < 1221.6 && deg < 142)) continue; const lo = Math.min(x.A, y.A), hi = Math.max(x.A, y.A); if (a < lo || a > hi || hi - lo > .5) continue; const f = hi === lo ? 0 : (a - x.A) / (y.A - x.A), t = x.T + (y.T - x.T) * f; if (best === null || t < best) best = t; } if (best === null && deg < 3) return deg * 111.19 / (k === 'p' ? 5.8 : 3.2); return best; }
