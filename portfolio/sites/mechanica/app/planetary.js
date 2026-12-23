// Procedural planetary gear set with involute teeth. Sizes come from sim/planetary.mjs; one unit is a centimetre.
import * as T from 'three';
import { std, poly, ring, ext, cylZ, circle, glassMat, setCasing, freeAll } from './shapes.js';
import { ZR, MOD, FACE, ALPHA, planetTeeth, turns, fits } from '../sim/planetary.mjs';

const m0 = MOD / 10, F = FACE / 20, PI = Math.PI, rad = PI / 180, inv = (a) => Math.tan(a) - a;
const M = () => ({
  sun: std('#d8a14a', 0.9, 0.3), planet: std('#ccd2d5', 0.95, 0.27), ring: std('#7f8a91', 0.9, 0.36), carrier: std('#4d6b80', 0.75, 0.4), steel: std('#c9ced1', 0.95, 0.28), dark: std('#59636a', 0.85, 0.42),
  paint: std('#6b757c', 0.8, 0.45), cut: std('#c9480a', 0.1, 0.6), lock: std('#b9423a', 0.3, 0.5), dot: std('#ffffff', 0, 0.5), bad: std('#e0453c', 0.4, 0.45), glass: glassMat(),
  input: new T.MeshBasicMaterial({ color: '#ff7a1a' }), output: new T.MeshBasicMaterial({ color: '#62b8f0' }),
});
// Involute outline; tooth 0 is centred on +x. add and ded are the tooth heights above and below the pitch circle.
function outline(z, add = 1, ded = 1.25, thin = 0.03) {
  const r = m0 * z / 2, rb = r * Math.cos(ALPHA), ra = r + add * m0, rf = r - ded * m0, half = PI / (2 * z) + inv(ALPHA) - thin * m0 / r, start = Math.max(rb, rf), side = [[rf, half - inv(Math.acos(rb / start)) + (rf < rb ? 0.12 / z : 0)]];
  for (let i = 0; i <= 7; i++) { const q = start + (ra - start) * i / 7; side.push([q, half - inv(Math.acos(Math.min(1, rb / q)))]); }
  const out = []; for (let k = 0; k < z; k++) { const c = k / z * 2 * PI; for (const [q, a] of side) out.push([q * Math.cos(c - a), q * Math.sin(c - a)]); for (const [q, a] of [...side].reverse()) out.push([q * Math.cos(c + a), q * Math.sin(c + a)]); } return out;
}
const rot = (pts, a) => pts.map(([x, y]) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)]);
const arc = (r1, r2, a, b) => { const s = new T.Shape(); s.absarc(0, 0, r2, a, b, false); s.absarc(0, 0, r1, b, a, true); return s; };
const box = (w, h, d, x, y, z, mat) => { const b = new T.Mesh(new T.BoxGeometry(w, h, d), mat); b.position.set(x, y, z); return b; };
const FLOOR = -9.6, OUT = 8.3, IN = 7.65;

export const PIN = { sun: [0, 0, 3.6], planets: [0, 0, 1], ring: [-5.2, 4.3, 1], carrier: [3.4, -3.4, -1.6], bearings: [0, 0, 1.2], housing: [7.4, -3.6, 1.6], cover: [5.6, 5.4, 2.7], lock: [0, 0, 0.4] };
export const HOME = [0.62, 0.3, 1];
export const frame = (ex, wide) => ({ h: 25 + ex * (wide ? 1 : 34), w: 24 + ex * (wide ? 40 : 3), x: ex * (wide ? 6.5 : 0), y: -1.4 + ex * (wide ? 0.6 : 3), z: -1 });

export function build(params) {
  const m = M(), root = new T.Group(), parts = {}, front = [], { zs, n, fixed } = params, zp = planetTeeth(zs), A = m0 * (zs + zp) / 2, fit = fits(params);
  const part = (id) => { const g = new T.Group(); g.userData = { id }; parts[id] = g; root.add(g); return g; };
  const dot = (g, r, z) => g.add(cylZ(0.11, z, z + 0.03, m.dot, 20).translateX(r));
  // housing: a shell whose front right quarter opens, on a base plate
  const hs = part('housing'); { const q = arc(IN, OUT, 0, PI / 2); hs.add(ext(arc(IN, OUT, PI / 2, 2 * PI), -4.2, 2.2, m.paint), ext(ring(2.05, OUT), -4.8, -4.2, m.paint), ext(ring(1.85, 2.5), -5, -4.1, m.sun));
    for (const [w, h, x, y] of [[OUT - IN, 0.02, (OUT + IN) / 2, -0.005], [0.02, OUT - IN, -0.005, (OUT + IN) / 2]]) hs.add(box(w, h, 6.38, x, y, -1, m.cut)); const f = ext(q, -4.2, 2.2, m.paint); front.push(f); hs.add(f);
    hs.add(box(17, 0.7, 15.6, 0, FLOOR - 0.35, -1.6, m.dark)); for (const s of [-1, 1]) hs.add(ext(poly([[s * 3.2, FLOOR], [s * 7.6, FLOOR], [s * 7.2, -4.1], [s * 4.6, -6.9]]), -3.6, 1.6, m.paint)); }
  const cv = part('cover'); { const p = ring(1.35, OUT), f = new T.Group(); f.add(ext(p, 2.2, 2.7, m.paint), ext(ring(1.35, 2.3), 2.7, 3.3, m.paint), ext(ring(0.97, 1.35), 2.3, 3.2, m.sun)); for (let i = 0; i < 8; i++) { const a = (i + 0.5) / 8 * 2 * PI; const b = cylZ(0.24, 2.7, 2.95, m.steel, 6); b.position.x = 7.97 * Math.cos(a); b.position.y = 7.97 * Math.sin(a); f.add(b); } front.push(f); cv.add(f); }
  // ring gear: a drum with a rear wall and a hollow shaft
  const rg = part('ring'), RO = 7.05; { const teeth = rot(outline(ZR, 1.25, 1, -0.03), PI / ZR), rim = []; for (let i = 0; i < 24; i++) { const a = i / 24 * 2 * PI, w = 0.05; for (const [d, r] of [[-w - 0.02, RO], [-w, RO + 0.3], [w, RO + 0.3], [w + 0.02, RO]]) rim.push([r * Math.cos(a + d), r * Math.sin(a + d)]); }
    rg.add(ext(poly(rim, [teeth]), -F, F, m.ring), ext(ring(6.6, RO), -3, -F, m.ring), ext(ring(1.35, RO), -3.4, -2.95, m.ring), ext(ring(1.35, 1.8), -6.7, -3.3, m.ring)); dot(rg, 6.75, F); }
  // sun gear on its shaft
  const sn = part('sun'); sn.add(ext(poly(outline(zs)), -F, F, m.sun), cylZ(0.95, -F - 0.05, 6.6, m.sun), box(0.36, 0.3, 1.6, 0, 0.92, 5.6, m.dark)); dot(sn, m0 * zs / 2 - 0.42, F);
  // carrier: plate, pins and the output shaft inside the ring's hollow shaft
  const cr = part('carrier'), br = part('bearings'), pg = part('planets'), P = []; { const plate = new T.Shape(); plate.absarc(0, 0, A + 1.05, 0, 2 * PI); cr.add(ext(plate, -2.3, -1.45, m.carrier, 0.05), cylZ(1.25, -9, -2.2, m.carrier), box(0.4, 0.34, 1.5, 0, 1.2, -8.1, m.dark));
    const teeth = poly(outline(zp), [circle(0, 0, 0.78, 36)]);
    for (let i = 0; i < n; i++) { const a = i / n * 2 * PI, x = A * Math.cos(a), y = A * Math.sin(a), off = (zs + ZR) * i / n % 1, bad = fit.gap <= 0 || Math.min(off, 1 - off) > 1e-6; const at = (g) => { g.position.set(x, y, 0); return g; };
      cr.add(at(cylZ(0.55, -1.6, F + 0.22, m.steel)));
      const b = at(new T.Group()); for (let k = 0; k < 14; k++) { const c = cylZ(0.105, -F + 0.1, F - 0.05, m.steel, 10); c.position.x = 0.665 * Math.cos(k / 7 * PI); c.position.y = 0.665 * Math.sin(k / 7 * PI); b.add(c); } b.add(ext(ring(0.56, 0.92), F + 0.02, F + 0.12, m.dark), ext(ring(0.56, 0.92), -F - 0.35, -F - 0.03, m.dark)); br.add(b);
      const g = at(new T.Group()); g.add(ext(teeth, -F, F, bad ? m.bad : m.planet)); dot(g, m0 * zp / 2 - 0.36, F); pg.add(g); P.push([g, b, a]); } }
  // the stopper holds one of the three members against the housing
  const lk = part('lock'), stand = (r, z) => { lk.add(ext(ring(r, r + 0.75), z - 0.45, z + 0.45, m.lock), box(1.1, -FLOOR - r - 0.5, 0.8, 0, (FLOOR - r - 0.5) / 2, z, m.lock), box(3.2, 0.4, 1.4, 0, FLOOR + 0.2, z, m.lock)); };
  let spot; if (fixed === 0) { const g = new T.Group(); g.rotation.z = 142.5 * rad; g.add(box(2.1, 1.5, 1.5, RO + 1.4, 0, 0, m.lock)); lk.add(g); spot = [8.3 * Math.cos(142.5 * rad), 8.3 * Math.sin(142.5 * rad), 0.7]; } else if (fixed === 1) { stand(1.25, -7.4); spot = [-1.6, 0, -7]; } else { stand(0.95, 4.4); spot = [-1.4, 0, 4.8]; }
  lk.userData.pin = spot; pg.userData.pin = [A + m0 * zp * 0.36, 0, F]; br.userData.pin = [A * Math.cos(2 * PI / n) - 0.5, A * Math.sin(2 * PI / n) + 0.4, F + 0.12];
  // arrows: orange turns the input, blue leaves the output
  const arrow = (r, z, dir, mat) => { const t = new T.Mesh(new T.TorusGeometry(r, 0.1, 8, 40, 1.5 * PI), mat), c = new T.Mesh(new T.ConeGeometry(0.34, 0.8, 16), mat), h = new T.Group(); c.position.set(0, -r, 0); c.rotation.z = -PI / 2; h.add(t, c); h.scale.x = dir; h.position.z = z; h.traverse((o) => { o.userData.skip = true; }); root.add(h); return h; };
  const arrows = [arrow(1.9, fixed === 2 ? -5.8 : 5.9, 1, m.input), arrow(fixed === 1 ? 2.5 : 1.9, fixed === 1 ? -5.8 : -8.2, fixed === 1 ? -1 : 1, m.output)];

  for (const g of Object.values(parts)) g.traverse((o) => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; o.userData.part = g.userData.id; } });
  const WIDE = { housing: [-19, 0, -4], ring: [-8, 0, -2], carrier: [4, 0, 0], bearings: [4, 0, 6], planets: [13, 0, 4], sun: [22, 0, 3], cover: [31, 0, -2], lock: [-19, 0, -4] };
  const TALL = { housing: [0, -14, -8], ring: [0, -3, -4], carrier: [0, 8, -2], bearings: [0, 8, 5], planets: [0, 18, 3], sun: [0, 18, 8], cover: [0, -14, 6], lock: [0, -14, -8] };
  const RO0 = zp % 2 ? PI / ZR : 0; // an odd planet needs the ring half a tooth further
  let ex = 0;
  return {
    root, parts, materials: m,
    explode(v, wide) { ex = v; for (const [k, g] of Object.entries(parts)) g.position.set(...(wide ? WIDE : TALL)[k]).multiplyScalar(v); },
    casing: (mode) => setCasing(front, m.glass, mode),
    update(deg) {
      const t = turns(params, deg); sn.rotation.z = t.s * rad; rg.rotation.z = t.r * rad + RO0; cr.rotation.z = br.rotation.z = pg.rotation.z = t.c * rad;
      // each planet is meshed with the sun; if the tooth numbers do not suit, the clash with the ring is real
      for (const [g, b, a] of P) { const f = a + t.c * rad; g.rotation.z = f + PI - PI / zp + zs / zp * (f - t.s * rad) - t.c * rad; b.rotation.z = (g.rotation.z) / 2; }
      for (const a of arrows) a.visible = ex < 0.02 && !a.userData.veil;
    },
    dispose: () => freeAll(root, m),
  };
}
