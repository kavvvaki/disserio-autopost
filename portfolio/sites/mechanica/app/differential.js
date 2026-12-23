// Bevel differential in an axle. Axis of the wheels is x, the propeller shaft comes from behind (−z). Units: cm.
import * as T from 'three';
import { std, ring, ext, cylZ, lathe, bevel, box, put, machine, metals } from './shapes.js';
import { Z, turns } from '../sim/differential.mjs';

const rad = Math.PI / 180, PI = Math.PI, dC = Math.atan(Z.crown / Z.pinion), dS = Math.atan(Z.side / Z.spider);
export const PIN = { crown: [0, 4.6, 1.5], pinion: [0, 0.4, -6.4], cage: [-2, 2.7, 1.2], spiders: [0, 1.9, 0.9], sides: [-1.6, -1.5, 0.9], shafts: [-8.4, 0.5, 0.6], housing: [6.4, 1.7, 0.4], wheels: [12.4, 2.4, 2] };
export const HOME = [-0.5, 0.5, 1];
export const frame = (ex, wide) => ({ h: 17 + ex * (wide ? 9 : 24), w: (wide ? 42 : 31) + ex * (wide ? 6 : 2), x: 0, y: ex * (wide ? 1 : 0), z: -1 });
const X = (o, s = 1) => { const g = new T.Group(); g.add(o); g.rotation.y = s * PI / 2; return g; }; // turns an axis along z into ±x
export function build() {
  const { root, parts, m, open, done } = machine(['crown', 'pinion', 'cage', 'spiders', 'sides', 'shafts', 'housing', 'wheels'], { ...metals(), crown: std('#d8a14a', 0.9, 0.3), left: std('#62a9d8', 0.8, 0.35), right: std('#ccd2d5', 0.95, 0.27) });
  const { crown, pinion, cage, spiders, sides, shafts, housing, wheels } = parts, mc = 0.254, ms = 0.27;
  // final drive
  crown.add(X(bevel(Z.crown, mc, dC, 1.5, 3.05, 0.55, m.crown))); for (let i = 0; i < 8; i++) { const a = i / 4 * PI; crown.add(X(put(cylZ(0.22, 0, 0.35, m.dark, 6), 3.6 * Math.cos(a), 3.6 * Math.sin(a), 1.95))); }
  { const g = new T.Group(); const p = bevel(Z.pinion, mc, PI / 2 - dC, 1.5, 0.35, 0.3, m.steel); p.rotation.set(0, PI, 0); g.add(p, cylZ(0.75, -11, -5.2, m.steel), ext(ring(0.7, 1.7), -11.6, -11, m.dark)); pinion.add(g); }
  // cage: two discs joined by pillars, with the cross shaft
  for (const s of [-1, 1]) { cage.add(X(ext(ring(0.85, s > 0 ? 3.05 : 2.9), 1.95, 2.35, m.blue), s), X(ext(ring(0.85, 1.35), 2.3, 3.3, m.blue), s), box(4.2, 1.5, 0.45, 0, 0, s * 2.75, m.blue), box(1.5, 0.5, 5.2, 0, s * 2.95, 0, m.blue)); cage.add(box(4.2, 0.5, 0.9, 0, s * 2.6, 0, m.blue)); }
  { const c = cylZ(0.42, -3.1, 3.1, m.dark); c.rotation.x = PI / 2; cage.add(c); }
  const sp = [1, -1].map((s) => { const g = new T.Group(), b = bevel(Z.spider, ms, PI / 2 - dS, 1.1, 0.45, 0.15, m.steel); b.rotation.set(-PI / 2, 0, 0); b.rotation.order = 'XYZ'; const h = new T.Group(); h.add(b, put(cylZ(0.1, 0, 0.05, m.dot), 0, 0, 0)); h.children[1].rotation.x = -PI / 2; h.children[1].position.set(0.8, 2.36, 0); const f = new T.Group(); f.rotation.x = s > 0 ? 0 : PI; f.add(h); g.add(f); spiders.add(g); return [h, s]; });
  // side gears with their half shafts; blue is the left wheel
  const mk = (s, mat) => { const g = new T.Group(), b = bevel(Z.side, ms, dS, 1.1, 0.5, 0.2, mat); g.add(X(b, s)); const q = new T.Group(); q.add(X(cylZ(0.62, 1.5, 11.6, mat), s)); const w = new T.Group(), z0 = 12.2; w.add(X(new T.Mesh(new T.TorusGeometry(2.75, 0.75, 14, 44), m.rubber).translateZ(z0), s), X(ext(ring(0.5, 2.15), z0 - 0.25, z0 + 0.25, mat), s), X(cylZ(0.8, 11.4, z0 + 0.5, m.dark), s)); for (let i = 0; i < 5; i++) w.add(X(put(cylZ(0.22, 0, 0.72, m.dark, 6), 1.3 * Math.cos(i * 1.2566), 1.3 * Math.sin(i * 1.2566), z0), s)); w.add(X(put(cylZ(0.18, 0, 0.05, m.dot), 1.85, 0, z0 + 0.26), s), X(put(cylZ(0.18, 0, 0.05, m.dot), 1.85, 0, z0 - 0.31), s)); sides.add(g); shafts.add(q); wheels.add(w); return [g, q, w]; };
  const L = mk(-1, m.left), R = mk(1, m.right);
  // axle housing: the front half opens
  { const o = [[5.9, -1.6], [6.3, 0.6], [5.7, 3], [3.2, 4.6], [1.5, 5.4], [1.3, 10.6], [1.7, 10.6]], half = (a) => { const g = new T.Group(); for (const s of [1, -1]) { const l = lathe(s > 0 ? o : [[5.9, -1.6], [5.3, -3.2], [3, -4.6], [1.5, -5.4], [1.3, -10.6], [1.7, -10.6]], Object.assign(m.paint.clone(), { side: T.DoubleSide }), a, PI); g.add(l); } g.rotation.z = -PI / 2; return g; };
    housing.add(half(PI / 2)); const f = half(-PI / 2); open(housing, f); housing.add(ext(ring(0.95, 1.9), -10.4, -5.2, m.paint), ext(ring(0.8, 1.35), -9.8, -9, m.brass)); }
  return done({
    WIDE: { housing: [0, 0, -13], pinion: [0, 0, -9], crown: [4, 0, 0], cage: [0, 6.2, -2], spiders: [0, 0, 0], sides: [0, -1, 0], shafts: [0, -1, 0], wheels: [0, 0, 0] }, TALL: { housing: [0, 13, -6], pinion: [0, 0, -3], crown: [4, 0, 0], cage: [0, 6.5, 0], spiders: [0, -6, 0], sides: [0, -6, 0], shafts: [0, -11, 0], wheels: [0, -11, 0] },
    update(deg, s) { const t = turns(s, deg), c = t.cage * rad, half = PI / Z.side; pinion.children[0].rotation.z = t.pinion * rad + PI / Z.pinion; crown.rotation.x = c; cage.rotation.x = spiders.rotation.x = c; const l = t.left * rad, r = t.right * rad; for (const g of L) g.rotation.x = l + half; for (const g of R) g.rotation.x = r + half; for (const [h, q] of sp) h.rotation.y = -(r - c) * Z.side / Z.spider * q; },
  });
}
