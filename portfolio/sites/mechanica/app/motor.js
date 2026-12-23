// Inner-rotor permanent-magnet motor with twelve wound teeth. The shaft is the z axis. Units: cm.
import * as T from 'three';
import { std, poly, ring, ext, cylZ, arc, box, put, machine, metals } from './shapes.js';
import { SLOTS, AXIS, coil, phase } from '../sim/motor.mjs';

const PI = Math.PI, W = 2.25, R0 = 3.05, RO = 5.6;
export const PIN = { stator: [-4.2, 3.4, 2.3], coils: [3.6, 2.2, 2.8], magnets: [2, -2.1, 2.3], rotor: [0, 1.7, 2.3], shaft: [0.2, 0.4, 6], bearings: [0, 1.2, 4], housing: [5.9, -3.2, 1], cover: [-3.6, -4.4, 4.4] };
export const HOME = [0.6, 0.3, 1];
export const frame = (ex, wide) => ({ h: 15.5 + ex * (wide ? 0 : 20), w: 16 + ex * (wide ? 40 : 1), x: ex * (wide ? 4 : 0), y: -0.4, z: 0 });
export function build(params) {
  const { parts, m, done, open } = machine(['stator', 'coils', 'magnets', 'rotor', 'shaft', 'bearings', 'housing', 'cover'], { ...metals(), north: std('#d8493c', 0.4, 0.4), south: std('#4a7fc0', 0.4, 0.4), a: std('#b8733a', 0.7, 0.4), b: std('#b8733a', 0.7, 0.4), c: std('#b8733a', 0.7, 0.4) });
  const { stator, coils, magnets, rotor, shaft, bearings, housing, cover } = parts, n = SLOTS, mag = params.poles * 2;
  // stator: a yoke with twelve teeth
  { const o = []; for (let i = 0; i < n; i++) { const c = i / n * 2 * PI, P = (r, w) => { const a = Math.asin(w / r); return [[r, c - a], [r, c + a]]; }; const [a1, b1] = P(4.75, 0.42), [a2, b2] = P(3.5, 0.42), h = PI / n - 0.045, s = [a1, a2, [3.3, c - h], [R0, c - h], [R0, c], [R0, c + h], [3.3, c + h], b2, b1]; for (const [r, a] of s) o.push([r * Math.cos(a), r * Math.sin(a)]); for (let j = 1; j < 4; j++) { const a = b1[1] + (2 * PI / n - 2 * (b1[1] - c)) * j / 4; o.push([4.75 * Math.cos(a), 4.75 * Math.sin(a)]); } } const s = new T.Shape(); s.absarc(0, 0, RO, 0, 2 * PI); s.holes.push(new T.Path(o.map(([x, y]) => new T.Vector2(x, y)))); stator.add(ext(s, -W, W, m.iron)); }
  const mats = [m.a, m.b, m.c], thick = 0.3 + 0.035 * (params.turns - 6) / 1.4;
  for (let i = 0; i < n; i++) { const g = new T.Group(), { k } = coil(i, params.poles), c = mats[k]; for (const s of [-1, 1]) g.add(box(1.02, thick, 2 * W + 0.7, 4.12, s * (0.44 + thick / 2), 0, c), box(1.02, 0.88 + 2 * thick, thick, 4.12, 0, s * (W + 0.3), c)); g.rotation.z = i / n * 2 * PI; coils.add(g); }
  coils.userData.pin = [4.1 * Math.cos(PI / 6), 4.1 * Math.sin(PI / 6), W + 0.6];
  const spin = [new T.Group(), new T.Group(), new T.Group()]; for (let i = 0; i < mag; i++) { const h = PI / mag * 0.9, a = i / mag * 2 * PI; spin[0].add(ext(arc(2.45, 2.92, a - h, a + h), -W, W, i % 2 ? m.south : m.north)); } magnets.add(spin[0]);
  { const s = ring(0.72, 2.44); for (let i = 0; i < 6; i++) { const h = new T.Path(), a = i / 3 * PI; h.absarc(1.6 * Math.cos(a), 1.6 * Math.sin(a), 0.42, 0, 2 * PI, true); s.holes.push(h); } spin[1].add(ext(s, -W, W, m.steel)); rotor.add(spin[1]); }
  spin[2].add(cylZ(0.7, -W - 2.2, 7, m.brass), box(0.32, 0.26, 1.6, 0, 0.68, 6, m.dark), put(cylZ(0.1, 7, 7.03, m.dot), 0.4, 0, 0)); shaft.add(spin[2]);
  for (const z of [3.7, -3.9]) { bearings.add(ext(ring(0.72, 0.98), z - 0.35, z + 0.35, m.steel), ext(ring(1.35, 1.62), z - 0.35, z + 0.35, m.steel)); for (let i = 0; i < 9; i++) { const b = new T.Mesh(new T.SphereGeometry(0.2, 12, 8), m.alu); b.position.set(1.165 * Math.cos(i / 4.5 * PI), 1.165 * Math.sin(i / 4.5 * PI), z); bearings.add(b); } }
  // housing with cooling fins; the front right quarter and the cover open
  { const fin = (a, b) => { const g = new T.Group(); g.add(ext(arc(RO + 0.02, RO + 0.5, a, b), -4.3, 3.3, m.paint)); for (let t = a + 0.06; t < b; t += 0.175) { const f = box(0.55, 0.13, 7.2, 0, 0, -0.5, m.paint); f.position.set((RO + 0.7) * Math.cos(t), (RO + 0.7) * Math.sin(t), -0.5); f.rotation.z = t; g.add(f); } return g; };
    housing.add(fin(PI / 2, 2 * PI), ext(ring(1.64, RO + 0.5), -4.9, -4.3, m.paint), box(0.48, 0.02, 7.58, RO + 0.26, -0.01, -0.5, m.cut), box(0.02, 0.48, 7.58, -0.01, RO + 0.26, -0.5, m.cut), box(11, 0.6, 7, 0, -7.3, -0.5, m.dark), box(1, 1.6, 6.4, -3, -6.4, -0.5, m.paint), box(1, 1.6, 6.4, 3, -6.4, -0.5, m.paint)); open(housing, fin(0, PI / 2)); const f = new T.Group(); f.add(ext(ring(1.64, RO + 0.5), 3.3, 4, m.paint)); for (let i = 0; i < 6; i++) f.add(put(cylZ(0.24, 4, 4.3, m.steel, 6), 5.5 * Math.cos(i / 3 * PI + 0.5), 5.5 * Math.sin(i / 3 * PI + 0.5), 0)); open(cover, f); }
  const pos = new T.Color('#ff7a1a'), neg = new T.Color('#2f9bff');
  return done({
    WIDE: { housing: [-17, 0, -4], stator: [-7, 0, 0], coils: [3, 0, 0], magnets: [11, 0, 0], rotor: [16.5, 0, 0], shaft: [16.5, 0, 9], bearings: [21, 0, 2], cover: [26, 0, -5] }, TALL: { housing: [0, -12, -6], stator: [0, -3, -2], coils: [0, 6, 2], magnets: [-4, 13, 2], rotor: [3, 13, 2], shaft: [3, 13, 6], bearings: [0, -12, 6], cover: [0, -12, 4] },
    // the magnets follow the field: at 0° the north pole stands a quarter of a period behind the first coil, where the pull is greatest
    update(deg, s) { const a = deg * PI / 180; for (const g of spin) g.rotation.z = a + (AXIS(params.poles) - 90) * PI / 180 / params.poles; mats.forEach((x, k) => { const i = s.none ? 0 : phase(s, deg, k), q = Math.abs(i) / Math.max(20, s.p.amp); x.emissive.copy(i > 0 ? pos : neg); x.emissiveIntensity = Math.min(0.9, q * 0.95); }); },
  });
}
