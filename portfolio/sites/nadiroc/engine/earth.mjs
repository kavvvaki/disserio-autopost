// Earth's interior from the PREM model (Dziewonski and Anderson, 1981), the crust from CRUST1.0 (Laske et al., 2013). Kilometres, seconds, degrees.
export const R = 6371, G = 6.6743e-11;
/** Density in g/cm³ at radius r, PREM polynomials. */
export function rho(r) { const x = r / R; if (r < 1221.5) return 13.0885 - 8.8381 * x * x; if (r < 3480) return 12.5815 - 1.2638 * x - 3.6426 * x * x - 5.5281 * x ** 3; if (r < 5701) return 7.9565 - 6.4761 * x + 5.5283 * x * x - 3.0807 * x ** 3; if (r < 5771) return 5.3197 - 1.4836 * x; if (r < 5971) return 11.2494 - 8.0298 * x; if (r < 6151) return 7.1089 - 3.8045 * x; if (r < 6346.6) return 2.691 + .6924 * x; if (r < 6356) return 2.9; if (r < 6368) return 2.6; return 1.02; }
const g = new Float64Array(R + 1), P = new Float64Array(R + 1), V = new Float64Array(R + 1); export let mass = 0;
for (let r = 1; r <= R; r++) { const m = r - .5; mass += 4 * Math.PI * (m * 1e3) ** 2 * 1e3 * rho(m) * 1e3; g[r] = G * mass / (r * 1e3) ** 2; }
for (let r = R - 1; r >= 0; r--) { const a = (g[r] + g[r + 1]) / 2; P[r] = P[r + 1] + rho(r + .5) * 1e3 * a * 1e3 / 1e9; } for (let r = 1; r <= R; r++) V[r] = V[r - 1] + (g[r] + g[r - 1]) / 2 * 1e3;
const at = (A, r) => { const x = Math.max(0, Math.min(R, r)), i = Math.min(R - 1, Math.floor(x)); return A[i] + (A[i + 1] - A[i]) * (x - i); };
/** Gravity in m/s² and pressure in GPa at a depth. */
export const gravity = (z) => at(g, R - z), pressure = (z) => at(P, R - z);
// Estimates: continental crust, Katsura (2022) for the mantle, Anzellini et al. (2013) for the core.
export const HEAT = [[0, 15], [35, 500], [100, 1300], [410, 1566], [660, 1700], [2700, 2310], [2891, 3800], [5150, 5700], [6371, 5900]];
export function heat(z) { let i = 0; while (i < HEAT.length - 2 && z > HEAT[i + 1][0]) i++; const [a, x] = HEAT[i], [b, y] = HEAT[i + 1]; return x + (y - x) * Math.max(0, Math.min(1, (z - a) / (b - a))); }
/** Seconds of a fall without friction through a straight tunnel; half = half its length in km. */
export function fall(half, n = 4000) { const d = Math.sqrt(Math.max(0, R * R - half * half)); let t = 0; for (let i = 0; i < n; i++) { const a = (i + .5) / n * Math.PI / 2, x = half * Math.cos(a), r = Math.hypot(x, d), v = Math.sqrt(Math.max(1e-9, 2 * (at(V, R) - at(V, r)))); t += half * 1e3 * Math.sin(a) * (Math.PI / 2 / n) / v; } return 2 * t; }
const rad = Math.PI / 180; export const angle = (a, b) => { const s = Math.sin((b[0] - a[0]) * rad / 2) ** 2 + Math.cos(a[0] * rad) * Math.cos(b[0] * rad) * Math.sin((b[1] - a[1]) * rad / 2) ** 2; return 2 * Math.asin(Math.min(1, Math.sqrt(s))); };
export const km = (a, b) => R * angle(a, b), antipode = ([la, lo]) => [-la, lo > 0 ? lo - 180 : lo + 180];
/** A straight tunnel between two points. */
export function tunnel(a, b) { const h = angle(a, b) / 2, half = R * Math.sin(h); return { length: 2 * half, over: 2 * h * R, depth: R - R * Math.cos(h), time: fall(half) }; }
export function nearest(P, la, lo) { let best = -1, m = Infinity; for (let i = 0; i < P.length; i++) { if (Math.abs(P[i][0] - la) * 111 > m) continue; const k = km([P[i][0], P[i][1]], [la, lo]); if (k < m) { m = k; best = i; } } return { i: best, km: m }; }
const fold = (s) => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/ё/g, 'е');
export function find(names, en, q, n = 7) { const k = fold(q.trim()), a = [], b = []; if (!k) return []; for (let i = 0; i < en.length; i++) { const x = fold(names[i] || en[i]), y = fold(en[i]); if (x.startsWith(k) || y.startsWith(k)) a.push(i); else if (x.includes(k) || y.includes(k)) b.push(i); if (a.length >= n) break; } return [...a, ...b].slice(0, n); }
const Q = [.05, .05, .05, .1, .25, .25, .25];
/** One cell of the crust table: thickness of water, ice, sediments and three crust layers, height of the top, depth of the mantle below the surface. */
export function crust(B, la, lo) { const n = 64800, i = Math.min(179, Math.max(0, Math.floor(90 - la))) * 360 + (Math.floor(lo + 180) % 360 + 360) % 360, v = Q.map((q, k) => B[k * n + i] * q), [t, water, ice, sed, up, mid, low] = v; return { top: t - 6.4, water, ice, sed, up, mid, low, moho: water + ice + sed + up + mid + low }; }
