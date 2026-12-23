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
