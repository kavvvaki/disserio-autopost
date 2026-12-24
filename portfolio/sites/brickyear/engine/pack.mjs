/** Opens a city file: buildings sorted by year, outlines in half metres. */
export function open(b) {
  let i = 0; const get = () => { let n = 0, m = 1, c; do { c = b[i++]; n += (c & 127) * m; m *= 128; } while (c > 127); return n; }, zz = () => { const n = get(); return n & 1 ? -(n + 1) / 2 : n / 2; };
  const n = get(), year = new Uint16Array(n), kind = new Uint8Array(n), high = new Uint16Array(n), at = new Uint32Array(n + 1), xy = []; let y = 0, x = 0, z = 0;
  for (let k = 0; k < n; k++) { year[k] = y += get(); kind[k] = get(); high[k] = get(); at[k] = xy.length / 2; for (let p = get(); p--;) { xy.push(x += zz(), z += zz()); } } at[n] = xy.length / 2;
  return { n, year, kind, high, at, xy: Int16Array.from(xy) };
}
export const outline = (C, k) => { const o = []; for (let i = C.at[k]; i < C.at[k + 1]; i++) o.push([C.xy[i * 2] / 2, C.xy[i * 2 + 1] / 2]); return o; };
export const area = (p) => { let s = 0; for (let i = 0, j = p.length - 1; i < p.length; j = i++) s += p[j][0] * p[i][1] - p[i][0] * p[j][1]; return Math.abs(s / 2); };
export const middle = (p) => { let x = 0, y = 0, s = 0; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const c = p[j][0] * p[i][1] - p[i][0] * p[j][1]; x += (p[j][0] + p[i][0]) * c; y += (p[j][1] + p[i][1]) * c; s += c; } return s ? [x / s / 3, y / s / 3] : p[0]; };
export const inside = (C, k, x, y) => { let r = false; const a = C.at[k], e = C.at[k + 1]; x *= 2; y *= 2; for (let i = a, j = e - 1; i < e; j = i++) { const xi = C.xy[i * 2], yi = C.xy[i * 2 + 1], xj = C.xy[j * 2], yj = C.xy[j * 2 + 1]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r; } return r; };
/** Index of 60 m squares for finding a building by a point or by a ray. */
export function finder(C) {
  const S = 120, m = new Map(), key = (a, b) => a * 4096 + b + 8388608;
  for (let k = 0; k < C.n; k++) { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (let i = C.at[k]; i < C.at[k + 1]; i++) { const x = C.xy[i * 2], y = C.xy[i * 2 + 1]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } for (let a = Math.floor(x0 / S); a <= Math.floor(x1 / S); a++) for (let c = Math.floor(y0 / S); c <= Math.floor(y1 / S); c++) { const q = key(a, c), l = m.get(q); if (l) l.push(k); else m.set(q, [k]); } }
  const near = (x, y) => m.get(key(Math.floor(x * 2 / S), Math.floor(y * 2 / S))) || [];
  const point = (x, y, r = 0, ok = () => true) => { let best = -1, h = -1; for (const k of near(x, y)) if (ok(k) && C.high[k] > h && inside(C, k, x, y)) { best = k; h = C.high[k]; } if (best >= 0 || !r) return best; for (let d = 2; d <= r; d += 2) for (let a = 0; a < 16; a++) { const t = a * Math.PI / 8, k = point(x + Math.cos(t) * d, y + Math.sin(t) * d, 0, ok); if (k >= 0) return k; } return -1; };
  /** Walks along the view ray from the roofs down to the ground. */
  const ray = (e, d, ok) => { if (d[2] >= 0) return -1; const top = 500, t0 = Math.max(0, (top - e[2]) / d[2]), t1 = -e[2] / d[2], step = Math.max(1.5, (t1 - t0) / 4000); for (let t = t0; t <= t1; t += step) { const z = e[2] + d[2] * t, x = e[0] + d[0] * t, y = e[1] + d[1] * t; for (const k of near(x, y)) if (C.high[k] / 10 >= z && ok(k) && inside(C, k, x, y)) return k; } return point(e[0] + d[0] * t1, e[1] + d[1] * t1, 4, ok); };
  return { point, ray };
}
