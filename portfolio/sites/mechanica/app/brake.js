// Floating-caliper disc brake. The disc turns about z; the caliper sits at the top. Units: cm.
import * as T from 'three';
import { std, ring, ext, cylZ, arc, box, put, machine, metals } from './shapes.js';
import { WHEEL, THICK, STEPS } from '../sim/brake.mjs';

const PI = Math.PI, H = THICK / 20;
export const PIN = { disc: [-9, -5, 1.2], hub: [2, -2, 3.2], pads: [-3.4, 0, 1.6], piston: [0, 0, -3.6], caliper: [4, 0.6, 2.8], bracket: [5.6, -1.2, -1.8], line: [0, 1.6, -7.4] };
export const HOME = [0.75, 0.32, 1];
export const frame = (ex, wide) => ({ h: 33 + ex * (wide ? 0 : 20), w: 31 + ex * (wide ? 34 : 4), x: ex * (wide ? 4 : 0), y: 1 + ex * (wide ? 0 : 3), z: -1 });
export function build(params) {
  const { root, parts, m, open, done } = machine(['disc', 'hub', 'pads', 'piston', 'caliper', 'bracket', 'line'], { ...metals(), face: std('#b4bbbf', 0.95, 0.3), caliper: std('#c4511c', 0.35, 0.42), pad: std('#3a3f42', 0.1, 0.85), fluid: std('#d9a13c', 0.2, 0.25) });
  const { disc, hub, pads, piston, caliper, bracket, line } = parts, R = params.disc / 20, ri = R - 5.6, mid = R - 2.6, bp = params.bore / 20;
  // vented disc: two friction rings with vanes between them
  for (const s of [-1, 1]) disc.add(ext(ring(ri, R), s > 0 ? H - 0.65 : -H, s > 0 ? H : -H + 0.65, m.face)); for (let i = 0; i < 36; i++) { const v = box(5, 0.35, 2 * H - 1.2, 0, 0, 0, m.iron), a = i / 18 * PI; v.position.set((ri + R) / 2 * Math.cos(a), (ri + R) / 2 * Math.sin(a), 0); v.rotation.z = a + 0.25; disc.add(v); }
  disc.add(ext(ring(ri - 0.7, ri + 0.1), -H, 3.2, m.iron), ext(ring(3.1, ri), 2.7, 3.3, m.iron)); for (let i = 0; i < 24; i++) for (const s of [-1, 1]) { const a = i / 12 * PI, q = ri + 1.2 + (i % 3) * 1.55; disc.add(put(cylZ(0.22, 0, 0.03, m.dark, 14), q * Math.cos(a), q * Math.sin(a), s > 0 ? H : -H - 0.03)); }
  hub.add(cylZ(3, -3.4, 4.1, m.steel), ext(ring(2.9, ri - 0.9), 3.3, 3.75, m.dark), cylZ(1.6, -7, -3.4, m.steel)); for (let i = 0; i < 5; i++) hub.add(put(cylZ(0.55, 3.7, 6, m.steel, 18), 4.6 * Math.cos(i * 1.2566 + 0.3), 4.6 * Math.sin(i * 1.2566 + 0.3), 0));
  // pads, piston and caliper share an origin at the middle of the pad
  const top = (g) => { g.position.y = mid; return g; }, sector = (a, lo, hi) => { const s = arc(mid + lo, mid + hi, PI / 2 - a, PI / 2 + a); return s; }, sect = (a, lo, hi, z0, z1, mat, bev = 0) => put(ext(sector(a, lo, hi), z0, z1, mat, bev), 0, -mid, 0);
  for (const g of [pads, piston, caliper, bracket, line]) top(g);
  const P = [1, -1].map((s) => { const g = new T.Group(); g.add(sect(0.34, -2.2, 2.2, s > 0 ? H + 0.02 : -H - 1.12, s > 0 ? H + 1.12 : -H - 0.02, m.pad), sect(0.37, -2.35, 2.35, s > 0 ? H + 1.12 : -H - 1.62, s > 0 ? H + 1.62 : -H - 1.12, m.steel)); pads.add(g); return [g, s]; });
  piston.add(cylZ(bp - 0.04, -H - 5, -H - 1.64, m.alu, 48), ext(ring(bp - 0.05, bp + 0.22), -H - 3.2, -H - 2.9, m.rubber));
  // caliper: outer claw, bridge and cylinder; the near half opens
  const cy = bp + 0.9; caliper.add(sect(0.3, -1.9, 2.4, H + 1.7, H + 3.4, m.caliper, 0.12)); for (const s of [-1, 1]) caliper.add(put(ext(arc(mid + 2.75, mid + 4.3, PI / 2 + (s < 0 ? -0.36 : 0.12), PI / 2 + (s < 0 ? -0.12 : 0.36)), -H - 6, H + 3.4, m.caliper, 0.1), 0, -mid, 0));
  const half = (a) => ext(arc(bp, cy, a, a + PI), -H - 6, -H - 2, m.caliper); caliper.add(half(PI / 2), cylZ(cy, -H - 6.8, -H - 6, m.caliper), box(6.4, 1.6, 4, 0, cy + 0.3, -H - 4, m.caliper)); open(caliper, half(-PI / 2)); for (const x of [-1, 1]) caliper.add(box(2.6, 1.7, 1.5, x * (cy + 1), 0, -H - 3.4, m.caliper));
  for (const x of [-1, 1]) bracket.add(put(cylZ(0.42, -H - 5.2, H + 1.2, m.steel, 20), x * (cy + 1.5), 0, 0), box(1.7, 2.1, 2, x * (cy + 1.4), 0, -H - 1.5, m.dark), box(1.5, 4.4, 1.1, x * (cy + 1.2), -2.8, -H - 2.2, m.dark)); bracket.add(box(2 * cy + 4.2, 1.8, 1.1, 0, -5, -H - 2.2, m.dark));
  { const c = new T.CatmullRomCurve3([[0, 0, -H - 6.6], [0, 0.4, -H - 8], [1.2, 2.4, -H - 9], [4.6, 3.8, -H - 8.4], [7.5, 3.4, -H - 7]].map((q) => new T.Vector3(...q))); line.add(new T.Mesh(new T.TubeGeometry(c, 40, 0.32, 10), m.rubber), cylZ(0.62, -H - 7.4, -H - 6.7, m.brass, 6)); const f = cylZ(bp - 0.06, -H - 5.9, -H - 5.02, m.fluid, 40); line.add(f); }
  const cold = new T.Color('#000000'), red = new T.Color('#ff3b0a');
  return done({
    WIDE: { hub: [25, -3, 0], disc: [11, -3, 0], pads: [-4, 0, 0], piston: [-13, 0, 0], caliper: [-16, 0, 0], bracket: [-9, -13, 0], line: [-24, 0, 0] }, TALL: { hub: [0, -10, 8], disc: [0, -10, 0], pads: [-5, 5, 6], piston: [7, 7, 0], caliper: [0, 11, 0], bracket: [0, 0, -5], line: [0, 12, -4] },
    update(deg, s) {
      const i = Math.min(STEPS, Math.max(0, deg % 360)), a = Math.floor(i), f = i - a, at = (A) => A[a] + (A[Math.min(STEPS, a + 1)] - A[a]) * f; disc.rotation.z = hub.rotation.z = -at(s.X) / WHEEL; const press = Math.min(1, i / 6), gap = 0.16 * (1 - press); for (const [g, q] of P) g.position.z = q * gap; piston.position.z = piston.userData.home.z - gap;
      const hot = Math.min(1, Math.max(0, (at(s.Tm) - 380) / 420)); m.face.emissive.copy(cold).lerp(red, hot); m.face.emissiveIntensity = hot * 1.1;
    },
  });
}
