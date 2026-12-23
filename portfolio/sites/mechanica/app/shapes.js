// Drawing helpers shared by the 3D models.
import * as T from 'three';

export const std = (color, metalness, roughness, extra) => new T.MeshStandardMaterial({ color, metalness, roughness, ...extra });
export const poly = (pts, holes = []) => { const s = new T.Shape(pts.map(([x, y]) => new T.Vector2(x, y))); for (const h of holes) s.holes.push(new T.Path(h.map(([x, y]) => new T.Vector2(x, y)))); return s; };
export const ring = (r1, r2) => { const s = new T.Shape(); s.absarc(0, 0, r2, 0, Math.PI * 2); const h = new T.Path(); h.absarc(0, 0, r1, 0, Math.PI * 2, true); s.holes.push(h); return s; };
export const ext = (shape, z0, z1, mats, bevel = 0) => { const g = new T.ExtrudeGeometry(shape, { depth: z1 - z0 - 2 * bevel, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, curveSegments: 40 }); g.translate(0, 0, z0 + bevel); return new T.Mesh(g, mats); };
export const cylZ = (r, z0, z1, mat, seg = 40) => { const g = new T.CylinderGeometry(r, r, z1 - z0, seg); g.rotateX(Math.PI / 2); g.translate(0, 0, (z0 + z1) / 2); return new T.Mesh(g, mat); };
export const lathe = (pts, mat, a = 0, len = Math.PI * 2) => new T.Mesh(new T.LatheGeometry(pts.map(([x, y]) => new T.Vector2(x, y)), 56, a, len), mat);
// Half of a turned part (z < 0) with its two cut faces in the plane z = 0.
export function halfTurn(outline, holes, skin, cut, front = false) {
  const g = new T.Group(); const a0 = front ? -Math.PI / 2 : Math.PI / 2;
  for (const c of [outline, ...holes]) { const m = lathe([...c, c[0]], skin, a0, Math.PI); m.material = skin.clone(); m.material.side = T.DoubleSide; g.add(m); }
  if (!front) for (const s of [1, -1]) { const f = new T.Mesh(new T.ShapeGeometry(poly(outline, holes)), cut.clone()); f.material.side = T.DoubleSide; f.scale.x = s; g.add(f); }
  return g;
}
export const gear = (r, n, d) => { const p = []; for (let i = 0; i < n; i++) for (const [f, q] of [[0, r - d], [0.2, r], [0.5, r], [0.7, r - d]]) { const a = (i + f) / n * Math.PI * 2; p.push([Math.cos(a) * q, Math.sin(a) * q]); } return p; };
export const circle = (x, y, r, n = 24) => Array.from({ length: n }, (_, i) => [x + r * Math.cos(i / n * 2 * Math.PI), y + r * Math.sin(i / n * 2 * Math.PI)]);
export function hull(pts) { const s = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]); const x = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]); const half = (l) => { const h = []; for (const p of l) { while (h.length > 1 && x(h.at(-2), h.at(-1), p) <= 0) h.pop(); h.push(p); } h.pop(); return h; }; return [...half(s), ...half([...s].reverse())]; }
export const glassMat = () => new T.MeshPhysicalMaterial({ color: '#3f5f73', metalness: 0, roughness: 0.05, transparent: true, opacity: 0.1, depthWrite: false, side: T.DoubleSide });
// Casing: 'solid' (closed), 'glass' (front pieces transparent) or 'cut' (front pieces removed).
export function setCasing(front, glass, mode) { for (const f of front) { f.visible = mode !== 'cut'; f.traverse((x) => { if (!x.isMesh) return; x.userData.front = true; x.userData.own ||= x.material; x.material = mode === 'glass' ? glass : x.userData.own; x.castShadow = mode === 'solid'; }); } }
export function freeAll(root, m) { const all = new Set(Object.values(m)); root.traverse((o) => { o.geometry?.dispose(); for (const x of [o.material, o.userData.own, o.userData.m0].flat()) if (x) all.add(x); }); for (const x of all) x.dispose(); }
const ALPHA = 20 * Math.PI / 180, inv = (a) => Math.tan(a) - a;
// Involute outline; tooth 0 is centred on +x. add and ded are the tooth heights above and below the pitch circle.
export function gearOutline(z, m0, add = 1, ded = 1.25, thin = 0.03) {
  const r = m0 * z / 2, rb = r * Math.cos(ALPHA), ra = r + add * m0, rf = r - ded * m0, half = Math.PI / (2 * z) + inv(ALPHA) - thin * m0 / r, start = Math.max(rb, rf), side = [[rf, half - inv(Math.acos(rb / start)) + (rf < rb ? 0.12 / z : 0)]];
  for (let i = 0; i <= 7; i++) { const q = start + (ra - start) * i / 7; side.push([q, half - inv(Math.acos(Math.min(1, rb / q)))]); }
  const out = []; for (let k = 0; k < z; k++) { const c = k / z * 2 * Math.PI; for (const [q, a] of side) out.push([q * Math.cos(c - a), q * Math.sin(c - a)]); for (const [q, a] of [...side].reverse()) out.push([q * Math.cos(c + a), q * Math.sin(c + a)]); } return out;
}
// Straight bevel gear: apex of the pitch cone at the origin, axis along +z, tooth 0 towards +x. Teeth are the involutes of the
// equivalent spur gear laid on the back cone and drawn towards the apex.
export function bevel(z, m, delta, face, bore, back, mat) {
  const r = m * z / 2, L = r / Math.sin(delta), zv = z / Math.cos(delta), rv = m * zv / 2, one = gearOutline(Math.round(zv), rv * 2 / Math.round(zv), 1, 1.2, 0.05), n = one.length / Math.round(zv), pts = [];
  for (let k = 0; k < z; k++) for (let i = 0; i < n; i++) { const [x, y] = one[i], q = Math.hypot(x, y), h = q - rv, R = r + h * Math.cos(delta), a = k / z * 2 * Math.PI + Math.asin(y / q) * q / R; pts.push([R * Math.cos(a), R * Math.sin(a), L * Math.cos(delta) - h * Math.sin(delta), a]); }
  const s = 1 - face / L, zb = L * Math.cos(delta) + back, v = [], quad = (a, b, c, d) => v.push(...a, ...b, ...c, ...a, ...c, ...d), N = pts.length;
  for (let i = 0; i < N; i++) { const p = pts[i], q = pts[(i + 1) % N], P = p.slice(0, 3), Q = q.slice(0, 3), p2 = P.map((c) => c * s), q2 = Q.map((c) => c * s), at = (a, zz) => [bore * Math.cos(a), bore * Math.sin(a), zz], w = (o, zz, f) => [o[0] * f, o[1] * f, zz];
    const pb = w(P, zb, 0.9), qb = w(Q, zb, 0.9); quad(p2, q2, Q, P); quad(P, Q, qb, pb); quad(pb, qb, at(q[3], zb), at(p[3], zb)); quad(at(p[3], s * L * Math.cos(delta)), at(q[3], s * L * Math.cos(delta)), q2, p2); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.computeVertexNormals(); const M2 = mat.clone(); M2.side = T.DoubleSide; return new T.Mesh(g, M2);
}
export const box = (w, h, d, x, y, z, mat) => { const b = new T.Mesh(new T.BoxGeometry(w, h, d), mat); b.position.set(x, y, z); return b; };
export const arc = (r1, r2, a, b) => { const s = new T.Shape(); s.absarc(0, 0, r2, a, b, false); s.absarc(0, 0, r1, b, a, true); return s; };
export const put = (o, x = 0, y = 0, z = 0) => { o.position.set(x, y, z); return o; };
// Common frame of a model: named parts, casing pieces that open, and offsets for taking it apart.
export function machine(ids, mats) {
  const root = new T.Group(), parts = {}, front = [], m = { glass: glassMat(), ...mats }; for (const id of ids) { const g = new T.Group(); g.userData = { id }; parts[id] = g; root.add(g); }
  const open = (g, ...os) => { for (const o of os) { front.push(o); g.add(o); } };
  const done = ({ WIDE, TALL, update, tick }) => { for (const g of Object.values(parts)) { g.userData.home = g.position.clone(); g.traverse((o) => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; o.userData.part = g.userData.id; } }); } let ex = 0;
    return { root, parts, materials: m, explode(v, wide) { ex = v; for (const [k, g] of Object.entries(parts)) g.position.copy(g.userData.home).addScaledVector(new T.Vector3(...((wide ? WIDE : TALL)[k] || [0, 0, 0])), v); }, casing: (mode) => setCasing(front, m.glass, mode), update(deg, sim) { update(deg, sim, ex); root.children.forEach((c) => { if (!c.userData.id) c.visible = ex < 0.02 && !c.userData.veil && c.userData.show !== false; }); }, dispose: () => freeAll(root, m) }; };
  return { root, parts, m, open, done };
}
export const metals = () => ({ steel: std('#c9ced1', 0.95, 0.28), dark: std('#59636a', 0.85, 0.42), iron: std('#8d969b', 0.9, 0.35), paint: std('#6b757c', 0.8, 0.45), alu: std('#dfe3e2', 0.8, 0.38), brass: std('#d8a14a', 0.9, 0.3), blue: std('#4d6b80', 0.75, 0.4), rubber: std('#24282b', 0, 0.8), cut: std('#c9480a', 0.1, 0.6), dot: std('#ffffff', 0, 0.5) });
