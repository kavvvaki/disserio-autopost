// Spur gears for making: tooth shape as a sharp-cornered hob cuts it (so undercut is real), checks, and STL, DXF, SVG, ZIP files.
// Units: mm and radians. A gear is { z, rows: [[r, half], …] from tip to root, inner: is it a ring }, half = half-angle of the tooth.
const { PI, tan, cos, sin, sqrt, atan2, acos, min, max, hypot } = Math, inv = (a) => tan(a) - a;
export const LIM = { m: [0.5, 8], z1: [6, 80], z2: [6, 160], width: [2, 60], hole: [0, 60], play: [0, 0.5], n: [2, 6] };
export const BASE = { kind: 0, m: 2, z1: 18, z2: 36, n: 3, angle: 20, width: 8, shape: 0, hole: 5, play: 0.1 };
const ROWS = 14;
export function gear(z, m, alpha, play = 0) { // play: how much thinner every tooth is, measured on the pitch circle
  const rp = m * z / 2, rb = rp * cos(alpha), a = rp - 1.25 * m, w = PI * m / 4 - 1.25 * m * tan(alpha) + play / 2, rt0 = rp + m;
  const flank = (r) => (r <= rb ? Infinity : PI / 2 / z - play / 2 / rp + inv(alpha) - inv(acos(rb / r))), cut = (r) => { const t = -sqrt(max(0, r * r - a * a)); return PI / z + atan2(t, a) - (t + w) / rp; };
  const half = (r) => min(flank(r), cut(r)); let rt = rt0; while (half(rt) * rt < 0.06 * m && rt > rp) rt -= 0.01 * m; // a pointed tooth is shortened
  const rows = Array.from({ length: ROWS + 1 }, (_, i) => { const u = i / ROWS, r = rt + (a - rt) * (u < 0.7 ? u : 0.7 + (1 - (1 - (u - 0.7) / 0.3) ** 1) * 0.3); return [r, half(r)]; });
  return { z, m, rows, rp, rb, tip: rt, root: a, pointed: rt < rt0 - 1e-9, undercut: z < 2 / sin(alpha) ** 2 };
}
export function ring(z, m, alpha, play = 0, rim = 2.5) { // teeth point inwards; the tooth is what the space of an external gear leaves
  const rp = m * z / 2, rb = rp * cos(alpha), tip = max(rp - m, rb + 0.01 * m), root = rp + 1.25 * m, half = (r) => PI / z - (PI / 2 / z + play / 2 / rp + inv(alpha) - inv(acos(min(1, rb / r))));
  return { z, m, inner: true, rows: Array.from({ length: ROWS + 1 }, (_, i) => { const r = tip + (root - tip) * i / ROWS; return [r, half(r)]; }), rp, rb, tip, root, rim: root + rim * m };
}
export const outline = (g, rot = 0) => { const o = [], P = 2 * PI / g.z; for (let k = 0; k < g.z; k++) { const c = k * P + rot + (g.inner ? P / 2 : 0), up = [...g.rows].reverse(); for (const [r, h] of up) o.push([r * cos(c - h), r * sin(c - h)]); for (const [r, h] of g.rows) o.push([r * cos(c + h), r * sin(c + h)]); } return o; };
// Shaft hole: 0 round, 1 D-shaped with a flat at a quarter of the radius, 2 hexagon (size is across the flats).
export function holeAt(shape, d, a) { const R = d / 2; if (shape === 1) { const c = cos(a); return c > 0.8 ? R * 0.8 / c : R; } if (shape === 2) { const s = ((a % (PI / 3)) + PI / 3) % (PI / 3) - PI / 6; return R / cos(s); } return R; }
export const holeLine = (shape, d, n = 180) => Array.from({ length: n }, (_, i) => { const a = i / n * 2 * PI, r = holeAt(shape, d, a); return [r * cos(a), r * sin(a)]; });
const SUB = 8;
// Closed triangle mesh. Every tooth is a ladder of quads; a band joins the root circle to the hole or to the rim.
export function mesh(g, width, shape = 0, hole = 0) {
  const T = [], tri = (a, b, c) => T.push([a, b, c]), P = 2 * PI / g.z, at = (r, a, z) => [r * cos(a), r * sin(a), z], flip = g.inner; const ends = (f) => { f(width, (a, b, c) => (flip ? tri(a, c, b) : tri(a, b, c))); f(0, (a, b, c) => (flip ? tri(a, b, c) : tri(a, c, b))); };
  const wall = (p, q) => { const A = [...p, 0], B = [...q, 0], C = [...q, width], D = [...p, width]; if (flip) { tri(A, C, B); tri(A, D, C); } else { tri(A, B, C); tri(A, C, D); } };
  const xy = (r, a) => [r * cos(a), r * sin(a)], R = g.rows, rr = R.at(-1)[0], hr = R.at(-1)[1], root = [];
  for (let k = 0; k < g.z; k++) { const c = k * P + (flip ? P / 2 : 0);
    ends((h, t) => { for (let i = 0; i < R.length - 1; i++) { const [r0, h0] = R[i], [r1, h1] = R[i + 1], a = at(r1, c - h1, h), b = at(r0, c - h0, h), d = at(r0, c + h0, h), e = at(r1, c + h1, h); if (i < R.length - 2) { t(a, b, d); t(a, d, e); } else { t(a, b, d); const foot = Array.from({ length: SUB + 1 }, (_, j) => at(rr, c - hr + 2 * hr * j / SUB, h)); for (let j = 0; j < SUB; j++) t(foot[j], d, foot[j + 1]); } } });
    for (let i = R.length - 1; i > 0; i--) wall(xy(R[i][0], c - R[i][1]), xy(R[i - 1][0], c - R[i - 1][1])); wall(xy(R[0][0], c - R[0][1]), xy(R[0][0], c + R[0][1])); for (let i = 0; i < R.length - 1; i++) wall(xy(R[i][0], c + R[i][1]), xy(R[i + 1][0], c + R[i + 1][1]));
    for (let j = 0; j < SUB; j++) root.push([c - hr + 2 * hr * j / SUB, 0]); for (let j = 0; j < SUB; j++) root.push([c + hr + (P - 2 * hr) * j / SUB, 1]);
  }
  const N = root.length, far = flip ? () => g.rim : hole ? (a) => holeAt(shape, hole, a) : null;
  const snap = root.map(([a]) => a); if (!flip && hole && shape) for (const c of shape === 1 ? [acos(0.8), 2 * PI - acos(0.8)] : [0, 1, 2, 3, 4, 5].map((i) => i * PI / 3)) { let b = 0; const dist = (x) => { const d = ((x - c) % (2 * PI) + 3 * PI) % (2 * PI) - PI; return Math.abs(d); }; for (let i = 1; i < N; i++) if (dist(root[i][0]) < dist(root[b][0])) b = i; snap[b] = c + Math.round((root[b][0] - c) / 2 / PI) * 2 * PI; } // corners of the hole stay sharp
  for (let i = 0; i < N; i++) { const j = (i + 1) % N, a = root[i][0], b = root[j][0]; if (root[i][1]) wall(xy(rr, a), xy(rr, b));
    if (!far) { ends((h, t) => t([0, 0, h], at(rr, a, h), at(rr, b, h))); continue; }
    const s = snap[i], e = snap[j]; ends((h, t) => { const A = at(rr, a, h), B = at(rr, b, h), C = at(far(e), e, h), D = at(far(s), s, h); t(A, B, C); t(A, C, D); }); const p = xy(far(s), s), q = xy(far(e), e); wall(q, p); }
  return T;
}
export const area = (p) => p.reduce((s, [x, y], i) => { const [u, v] = p[(i + 1) % p.length]; return s + x * v - u * y; }, 0) / 2;
export const volume = (T) => T.reduce((s, [a, b, c]) => s + (a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0])) / 6, 0);

export function stl(T) { const b = new DataView(new ArrayBuffer(84 + 50 * T.length)); 'Mechanica gear, millimetres'.split('').forEach((c, i) => b.setUint8(i, c.charCodeAt(0))); b.setUint32(80, T.length, true); let o = 84; for (const [p, q, r] of T) { const u = q.map((x, i) => x - p[i]), v = r.map((x, i) => x - p[i]), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = hypot(...n) || 1; for (const x of [...n.map((c) => c / l), ...p, ...q, ...r]) { b.setFloat32(o, x, true); o += 4; } o += 2; } return new Uint8Array(b.buffer); }
const F = (x) => +x.toFixed(5);
export const lines = (g, shape, hole) => [outline(g), ...(g.inner ? [holeLine(0, g.rim * 2)] : hole ? [holeLine(shape, hole)] : [])];
export const dxf = (L) => ['0', 'SECTION', '2', 'HEADER', '9', '$ACADVER', '1', 'AC1009', '9', '$INSUNITS', '70', '4', '0', 'ENDSEC', '0', 'SECTION', '2', 'ENTITIES', ...L.flatMap((p) => ['0', 'POLYLINE', '8', 'GEAR', '66', '1', '70', '1', '10', '0', '20', '0', '30', '0', ...p.flatMap(([x, y]) => ['0', 'VERTEX', '8', 'GEAR', '10', F(x), '20', F(y), '30', '0']), '0', 'SEQEND', '8', 'GEAR']), '0', 'ENDSEC', '0', 'EOF'].join('\r\n');
export const pathOf = (L) => L.map((p) => `M${p.map(([x, y]) => `${+x.toFixed(3)} ${+(-y).toFixed(3)}`).join('L')}Z`).join('');
export const svg = (L) => { const R = max(...L.flat().map(([x, y]) => hypot(x, y))) + 1; return `<svg xmlns="http://www.w3.org/2000/svg" width="${F(2 * R)}mm" height="${F(2 * R)}mm" viewBox="${F(-R)} ${F(-R)} ${F(2 * R)} ${F(2 * R)}"><path d="${pathOf(L)}" fill="none" stroke="#000" stroke-width="0.1"/></svg>`; };
const CRC = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; }), crc = (d) => { let c = ~0; for (const x of d) c = CRC[(c ^ x) & 255] ^ (c >>> 8); return ~c >>> 0; };
export function zip(files) { const out = [], dir = []; let at = 0, n = 0; for (const [name, data] of files) { const f = new TextEncoder().encode(name), d = typeof data === 'string' ? new TextEncoder().encode(data) : data, h = new DataView(new ArrayBuffer(30)), c = new DataView(new ArrayBuffer(46)), k = crc(d); h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(12, 0x21, true); h.setUint32(14, k, true); h.setUint32(18, d.length, true); h.setUint32(22, d.length, true); h.setUint16(26, f.length, true); c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(14, 0x21, true); c.setUint32(16, k, true); c.setUint32(20, d.length, true); c.setUint32(24, d.length, true); c.setUint16(28, f.length, true); c.setUint32(42, at, true); out.push(new Uint8Array(h.buffer), f, d); dir.push(new Uint8Array(c.buffer), f); at += 30 + f.length + d.length; n++; } const e = new DataView(new ArrayBuffer(22)), dl = dir.reduce((s, x) => s + x.length, 0); e.setUint32(0, 0x06054b50, true); e.setUint16(8, n, true); e.setUint16(10, n, true); e.setUint32(12, dl, true); e.setUint32(16, at, true); const all = [...out, ...dir, new Uint8Array(e.buffer)], r = new Uint8Array(at + dl + 22); let o = 0; for (const x of all) { r.set(x, o); o += x.length; } return r; }

const overlap = (g1, g2, a, alpha) => { const s = sin(alpha), L1 = sqrt(max(0, g1.tip ** 2 - g1.rb ** 2)); return (g2.inner ? L1 - sqrt(max(0, g2.tip ** 2 - g2.rb ** 2)) + a * s : L1 + sqrt(max(0, g2.tip ** 2 - g2.rb ** 2)) - a * s) / (PI * g1.m * cos(alpha)); };
// A whole set: the gears to make, where they stand, their numbers and what is wrong with them.
export function design(q) {
  const p = { ...BASE, ...q }, al = p.angle * PI / 180, { kind, m, z1, n } = p, z2 = p.z2, zr = z1 + 2 * z2, bad = [];
  const g1 = gear(z1, m, al, p.play), g2 = kind === 1 ? ring(z2, m, al, p.play) : gear(z2, m, al, p.play), g3 = kind === 2 ? ring(zr, m, al, p.play) : null, a = m * (kind === 1 ? z2 - z1 : z1 + z2) / 2;
  if (p.hole && [g1, kind === 1 ? g1 : g2].some((g) => p.hole / 2 * (p.shape === 2 ? 1.155 : 1) > g.root - 0.8 * m)) bad.push('hole'); if (kind === 1 && z2 - z1 < 10) bad.push('clash'); if (kind === 2) { if ((z1 + zr) % n) bad.push('fit'); if (2 * a * sin(PI / n) <= 2 * g2.tip) bad.push('touch'); } const all = [g1, g2].filter((g) => !g.inner); if (all.some((g) => g.undercut)) bad.push('thin'); if (all.some((g) => g.pointed)) bad.push('point');
  return { p, al, a, zr, gears: [g1, g2, g3].filter(Boolean), ratio: kind === 2 ? 1 + zr / z1 : z2 / z1, contact: overlap(g1, g2, a, al), bad, stop: bad.some((b) => ['hole', 'clash', 'fit', 'touch'].includes(b)) };
}
// Where each gear stands when the first one has turned by t. The planetary set is shown with its carrier at rest.
export function place(d, t) {
  const { p, a, zr } = d, { kind, z1, z2, n } = p; if (kind === 1) return [[0, a, 0, t], [1, 0, 0, t * z1 / z2 - PI / z2 * 0]];
  const mate = (f) => f + PI + ((f - t) * z1 - PI) / z2; if (!kind) return [[0, 0, 0, t], [1, a, 0, mate(0)]];
  return [[2, 0, 0, mate(0) * z2 / zr], [0, 0, 0, t], ...Array.from({ length: n }, (_, i) => { const f = i / n * 2 * PI; return [1, a * cos(f), a * sin(f), mate(f)]; })];
}
