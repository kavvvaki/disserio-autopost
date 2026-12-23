// Procedural four-stroke engine. The rear half of every casing stays; the front half is removed so the cut faces
// (orange) lie in the plane z = 0. All sizes come from sim/engine4.mjs.
import * as T from 'three';
import { BORE, ROD, ROOF, VALVE, pinHeight, valveLift, deckGap } from '../sim/engine4.mjs';

const R = BORE / 2, CH = 3, RB = 1.9, rad = Math.PI / 180, CAM_Y = 8 + RB;
const std = (color, metalness, roughness, extra) => new T.MeshStandardMaterial({ color, metalness, roughness, ...extra });
const M = () => ({
  steel: std('#c9ced1', 0.95, 0.28), dark: std('#7d878d', 0.85, 0.42), iron: std('#8d969b', 0.9, 0.35), alu: std('#e3e6e4', 0.8, 0.38),
  paint: std('#6b757c', 0.8, 0.45), cut: std('#c9480a', 0.1, 0.6), water: std('#0f66ad', 0, 0.35), brass: std('#d69a3a', 0.9, 0.3), belt: std('#4b545a', 0, 0.7),
  glass: new T.MeshPhysicalMaterial({ color: '#3f5f73', metalness: 0, roughness: 0.05, transparent: true, opacity: 0.1, depthWrite: false, side: T.DoubleSide }),
  white: std('#f7f5ee', 0, 0.3), intake: std('#3f93cf', 0, 0.6), exhaust: std('#5a4a44', 0, 0.7),
  gas: new T.MeshBasicMaterial({ color: '#4aa3dd', transparent: true, opacity: 0.45, depthWrite: false }),
});
const poly = (pts, holes = []) => { const s = new T.Shape(pts.map(([x, y]) => new T.Vector2(x, y))); for (const h of holes) s.holes.push(new T.Path(h.map(([x, y]) => new T.Vector2(x, y)))); return s; };
const ring = (r1, r2) => { const s = new T.Shape(); s.absarc(0, 0, r2, 0, Math.PI * 2); const h = new T.Path(); h.absarc(0, 0, r1, 0, Math.PI * 2, true); s.holes.push(h); return s; };
const ext = (shape, z0, z1, mats, bevel = 0) => { const g = new T.ExtrudeGeometry(shape, { depth: z1 - z0 - 2 * bevel, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, curveSegments: 40 }); g.translate(0, 0, z0 + bevel); return new T.Mesh(g, mats); };
const cylZ = (r, z0, z1, mat, seg = 40) => { const g = new T.CylinderGeometry(r, r, z1 - z0, seg); g.rotateX(Math.PI / 2); g.translate(0, 0, (z0 + z1) / 2); return new T.Mesh(g, mat); };
const lathe = (pts, mat, a = 0, len = Math.PI * 2) => new T.Mesh(new T.LatheGeometry(pts.map(([x, y]) => new T.Vector2(x, y)), 56, a, len), mat);
// Half of a turned part (z < 0) with its two cut faces in the plane z = 0.
function halfTurn(outline, holes, skin, cut, front = false) {
  const g = new T.Group(); const a0 = front ? -Math.PI / 2 : Math.PI / 2;
  for (const c of [outline, ...holes]) { const m = lathe([...c, c[0]], skin, a0, Math.PI); m.material = skin.clone(); m.material.side = T.DoubleSide; g.add(m); }
  if (!front) for (const s of [1, -1]) { const f = new T.Mesh(new T.ShapeGeometry(poly(outline, holes)), cut.clone()); f.material.side = T.DoubleSide; f.scale.x = s; g.add(f); }
  return g;
}
const gear = (r, n, d) => { const p = []; for (let i = 0; i < n; i++) for (const [f, q] of [[0, r - d], [0.2, r], [0.5, r], [0.7, r - d]]) { const a = (i + f) / n * Math.PI * 2; p.push([Math.cos(a) * q, Math.sin(a) * q]); } return p; };
const circle = (x, y, r, n = 24) => Array.from({ length: n }, (_, i) => [x + r * Math.cos(i / n * 2 * Math.PI), y + r * Math.sin(i / n * 2 * Math.PI)]);
function hull(pts) { const s = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]); const x = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]); const half = (l) => { const h = []; for (const p of l) { while (h.length > 1 && x(h.at(-2), h.at(-1), p) <= 0) h.pop(); h.push(p); } h.pop(); return h; }; return [...half(s), ...half([...s].reverse())]; }
// Flat-follower cam: the contour is the envelope of the follower face, so the drawn contact is exact.
function camShape(centre) { const h = (a) => RB + valveLift(centre + 2 * a / rad, centre), p = []; for (let i = 0; i < 180; i++) { const a = i / 180 * Math.PI * 2 - Math.PI, e = 0.002, q = h(a), d = (h(a + e) - h(a - e)) / (2 * e); p.push([q * Math.cos(a) - d * Math.sin(a), q * Math.sin(a) + d * Math.cos(a)]); } return poly(p); }
function spring(r, len, turns, mat) { const c = new T.Curve(); c.getPoint = (t) => { const a = t * turns * Math.PI * 2; return new T.Vector3(r * Math.cos(a), t * len, r * Math.sin(a)); }; return new T.Mesh(new T.TubeGeometry(c, turns * 22, 0.13, 7), mat); }

export function build(params) {
  const m = M(), root = new T.Group(), parts = {}; const r = params.stroke / 2, deck = r + ROD + CH + deckGap(params);
  const part = (id, dir) => { const g = new T.Group(); g.userData = { id, dir: new T.Vector3(...dir) }; parts[id] = g; root.add(g); return g; };
  const front = []; const addFront = (g, o) => { front.push(o); g.add(o); };

  // crankcase
  const cc = part('crankcase', [0, -11, 0]); { const a = 48 * rad, s = new T.Shape(); s.absarc(0, 0, 9.4, Math.PI / 2 + a, Math.PI * 2.5 - a, false); s.absarc(0, 0, 8.7, Math.PI * 2.5 - a, Math.PI / 2 + a, true);
    cc.add(ext(s, -5, 0, [m.cut, m.paint])); const back = ring(2.35, 9.4); cc.add(ext(back, -5.6, -5, m.paint)); cc.add(ext(ring(1.95, 2.9), -6.4, -4.2, [m.paint, m.brass]));
    addFront(cc, ext(s, 0, 5, m.paint)); addFront(cc, ext(back, 5, 5.6, m.paint)); for (const x of [-7.5, 7.5]) { const f = new T.Mesh(new T.BoxGeometry(4.6, 1.2, 5.6), m.paint); f.position.set(x, -9.2, -2.8); cc.add(f); } }
  // cylinder block with its water jacket
  const bl = part('block', [0, 9, 0]); { const o = [[R, 8], [R, deck], [6.9, deck], [6.9, 5.7], [6.15, 5.7], [6.15, 8]], w = [[4.95, 8.8], [4.95, deck - 0.9], [6.15, deck - 0.9], [6.15, 8.8]];
    bl.add(halfTurn(o, [], m.paint, m.cut)); for (const s of [1, -1]) { const f = new T.Mesh(new T.ShapeGeometry(poly(w)), m.water.clone()); f.material.side = T.DoubleSide; f.scale.x = s; f.position.z = 0.02; bl.add(f); }
    bl.add(lathe([[R + 0.005, 8], [R + 0.005, deck]], Object.assign(m.steel.clone(), { side: T.DoubleSide }), Math.PI / 2, Math.PI)); addFront(bl, halfTurn(o, [], m.paint, m.cut, true)); }
  // head
  const hd = part('head', [0, 16, 0]); hd.position.y = deck; { const o = poly([[-6.9, 0], [-R, 0], [0, ROOF], [R, 0], [6.9, 0], [6.9, 3.6], [5.7, 5], [-5.7, 5], [-6.9, 3.6]]);
    hd.add(ext(o, -6.9, 0, [m.cut, m.paint])); addFront(hd, ext(o, 0, 5.9, m.paint)); addFront(hd, ext(poly([[-6.9, 0], [6.9, 0], [6.9, 3.6], [5.7, 5], [-5.7, 5], [-6.9, 3.6]]), 5.9, 6.9, m.paint));
    for (const s of [-1, 1]) { const c = new T.QuadraticBezierCurve(new T.Vector2(s * 2.05, 0.62), new T.Vector2(s * 2.7, 3), new T.Vector2(s * 6.92, 3)), L = [], Q = []; for (let i = 0; i <= 20; i++) { const p = c.getPoint(i / 20), t = c.getTangent(i / 20), w = 1.25 - 0.3 * i / 20; L.push([p.x - t.y * w, p.y + t.x * w]); Q.push([p.x + t.y * w, p.y - t.x * w]); }
      const f = new T.Mesh(new T.ShapeGeometry(poly([...L, ...Q.reverse()])), s < 0 ? m.intake : m.exhaust); f.position.z = 0.03; f.material.side = T.DoubleSide; hd.add(f); }
    const carrier = poly([[-5.6, 5], [5.6, 5], [6.4, 11.4], [3.2, 12], [1.6, 8], [-1.6, 8], [-3.2, 12], [-6.4, 11.4]]); hd.add(ext(carrier, -4.6, -3.6, m.paint)); }
  // valves, springs, camshafts
  const vg = part('valves', [0, 22, 0]), cg = part('camshafts', [0, 28, 0]); vg.position.y = cg.position.y = deck; const V = {};
  for (const k of ['intake', 'exhaust']) { const s = k === 'intake' ? -1 : 1; const frame = () => { const g = new T.Group(); g.position.set(s * VALVE.x, ROOF * (1 - VALVE.x / R), 0); g.rotation.z = -s * VALVE.tilt * rad; return g; };
    const a = frame(), mv = new T.Group(); mv.add(lathe([[0, 0], [VALVE.r, 0], [VALVE.r, 0.16], [0.75, 0.62], [0.28, 1.3], [0.28, 7.6], [0, 7.6]], k === 'intake' ? m.steel : m.brass)); mv.add(lathe([[0, 7.2], [1.05, 7.2], [1.2, 7.45], [1.2, 8], [0, 8]], m.dark)); const sp = spring(0.82, 2.3, 6, m.steel); sp.position.y = 4.9; a.add(mv, sp); vg.add(a);
    const b = frame(), cam = new T.Group(); cam.position.y = CAM_Y; cam.add(ext(camShape(VALVE[k]), -0.75, 0.75, m.steel, 0.06), cylZ(0.85, -9.6, 1.5, m.dark)); b.add(cam); cg.add(b);
    const c = new T.Vector2(s * VALVE.x + s * Math.sin(VALVE.tilt * rad) * CAM_Y, ROOF * (1 - VALVE.x / R) + Math.cos(VALVE.tilt * rad) * CAM_Y); V[k] = { mv, sp, cam, s, c }; }
  // spark plug
  const pl = part('plug', [0, 34, 0]); pl.position.y = deck + ROOF; pl.add(lathe([[0, -0.1], [0.12, -0.1], [0.12, 0], [0.46, 0], [0.46, 2.4], [0.85, 2.4], [0.85, 3.4], [0.6, 3.5]], m.steel), lathe([[0.55, 3.4], [0.5, 5], [0.34, 6.6], [0, 6.6]], m.white), lathe([[0.26, 6.6], [0.26, 7.3], [0, 7.3]], m.brass));
  const spark = new T.Mesh(new T.SphereGeometry(0.42, 16, 12), new T.MeshBasicMaterial({ color: '#fff6c8' })); spark.position.y = -0.3; spark.userData.skip = true; const flash = new T.PointLight('#ffb347', 0, 40); flash.position.set(0, -1, 3); pl.add(spark, flash);
  // crankshaft and flywheel
  const cr = part('crankshaft', [0, 0, 0]), fw = part('flywheel', [0, 0, -16]); { const w = new T.Shape(); w.absarc(0, 0, 6.5, 205 * rad, 335 * rad, false); w.lineTo(2.5, 0.4); w.lineTo(2.5, r); w.absarc(0, r, 2.5, 0, Math.PI, false); w.lineTo(-2.5, 0.4);
    for (const [a, b] of [[-2.5, -1], [1, 2.5]]) cr.add(ext(w, a, b, m.iron, 0.1)); const pin = cylZ(1.85, -1.1, 1.1, m.steel); pin.position.y = r; cr.add(pin, cylZ(1.9, -11, -2.4, m.steel), cylZ(1.9, 2.4, 4.4, m.steel));
    const holes = Array.from({ length: 6 }, (_, i) => circle(5.6 * Math.cos(i / 3 * Math.PI), 5.6 * Math.sin(i / 3 * Math.PI), 1.25)); fw.add(ext(poly(gear(9.6, 90, 0.3), holes), -13, -11, m.dark)); fw.add(cylZ(2.8, -13.3, -10.8, m.steel)); }
  // connecting rod, piston
  const rd = part('rod', [0, 0, 0]); { rd.add(ext(ring(1.88, 2.75), -0.85, 0.85, m.dark, 0.06), ext(ring(1.02, 1.65), -0.85, 0.85, m.dark, 0.06), ext(ring(1.86, 2.05), -0.9, 0.9, m.brass)); rd.children[1].position.y = ROD; const y0 = 2.5, y1 = ROD - 1.45; rd.add(ext(poly([[-1.25, y0], [1.25, y0], [0.85, y1], [-0.85, y1]]), -0.32, 0.32, m.dark)); for (const s of [-1, 1]) rd.add(ext(poly([[s * 1.35, y0 - 0.3], [s * 0.95, y0], [s * 0.62, y1], [s * 0.95, y1 + 0.1]]), -0.7, 0.7, m.dark)); for (const s of [-1, 1]) { const b = new T.Mesh(new T.CylinderGeometry(0.36, 0.36, 2.6, 6), m.steel); b.position.set(s * 2.75, 0, 0); rd.add(b); } }
  const ps = part('piston', [0, 0, 0]); { const q = R - 0.06; ps.add(halfTurn([[0, CH], [q, CH], [q, 2.55], [q - .25, 2.55], [q - .25, 2.3], [q, 2.3], [q, 1.95], [q - .25, 1.95], [q - .25, 1.7], [q, 1.7], [q, -2], [q - .55, -2], [q - .55, 1.3], [2.6, 1.9], [0, 2]], [], m.alu, m.cut)); for (const y of [2.42, 1.82]) ps.add(lathe([[q - .25, y - .11], [R, y - .11], [R, y + .11], [q - .25, y + .11]], m.dark, Math.PI / 2, Math.PI)); ps.add(cylZ(1, -3.5, 1, m.steel)); }
  // timing drive: cam pulleys have twice the teeth of the crank pulley
  const td = part('timing', [0, 0, -9]); const pulley = (rr, n) => { const g = new T.Group(); g.add(ext(poly(gear(rr, n, 0.22), rr > 2 ? [0, 1, 2, 3].map((i) => circle(1.9 * Math.cos(i * Math.PI / 2), 1.9 * Math.sin(i * Math.PI / 2), 0.55)) : []), -9, -7.8, m.brass)); td.add(g); return g; };
  const pc = pulley(1.6, 18), pi = pulley(3.2, 36), pe = pulley(3.2, 36); pi.position.set(V.intake.c.x, deck + V.intake.c.y, 0); pe.position.set(V.exhaust.c.x, deck + V.exhaust.c.y, 0);
  { const loop = (d) => hull([...circle(0, 0, 1.6 + d, 60), ...circle(pi.position.x, pi.position.y, 3.2 + d, 60), ...circle(pe.position.x, pe.position.y, 3.2 + d, 60)]); td.add(ext(poly(loop(0.28), [loop(0.02)]), -9.1, -7.7, m.belt)); }
  // working gas: half cylinder between crown and deck plus the roof
  const gas = new T.Mesh(new T.CylinderGeometry(R - 0.03, R - 0.03, 1, 40, 1, false, Math.PI / 2, Math.PI), m.gas); gas.userData.skip = true; root.add(gas);
  const roof = new T.Mesh(new T.ShapeGeometry(poly([[-R, 0], [R, 0], [0, ROOF]])), m.gas); roof.position.set(0, deck, 0.01); roof.userData.skip = true; root.add(roof);

  for (const g of Object.values(parts)) { g.userData.home = g.position.clone(); g.traverse((o) => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; o.userData.part = g.userData.id; } }); }
  const cold = new T.Color('#4aa3dd'), warm = new T.Color('#9a6fd0'), fire = new T.Color('#ff8a1f'), smoke = new T.Color('#8b8580');
  // Wide screens spread the parts into three columns, tall ones stack them.
  const WIDE = { crankcase: [0, -11, 0], block: [17, -7, 0], head: [17, -1, 0], valves: [17, 5, 0], camshafts: [17, 10, 0], plug: [17, 15, 0], timing: [35, -4, 4], flywheel: [-1, 0, -18] };
  let e = 0, wide = false;
  return {
    root, parts, deck, materials: m,
    explode(v, w = wide) { e = v; wide = w; for (const g of Object.values(parts)) if (!['crankshaft', 'rod', 'piston'].includes(g.userData.id)) g.position.copy(g.userData.home).addScaledVector(wide ? new T.Vector3(...WIDE[g.userData.id]) : g.userData.dir, v); gas.visible = roof.visible = v < 0.02; },
    // Casing: 'solid' (closed), 'glass' (front half transparent) or 'cut' (front half removed).
    casing(mode) { for (const f of front) { f.visible = mode !== 'cut'; f.traverse((x) => { if (!x.isMesh) return; x.userData.front = true; x.userData.own ||= x.material; x.material = mode === 'glass' ? m.glass : x.userData.own; x.castShadow = mode === 'solid'; }); } },
    update(deg, sim) {
      const d = ((deg % 720) + 720) % 720, a = d * rad, y = pinHeight(d, params.stroke), tm = params.timing;
      cr.rotation.z = fw.rotation.z = pc.rotation.z = -a; rd.position.set(r * Math.sin(a), r * Math.cos(a), 0); rd.rotation.z = Math.atan2(r * Math.sin(a), y - r * Math.cos(a)); ps.position.set(0, y, 0);
      for (const k of ['intake', 'exhaust']) { const v = V[k], L = valveLift(d, VALVE[k] + tm); v.mv.position.y = -L; v.sp.scale.y = (2.3 - L) / 2.3; v.cam.rotation.z = -Math.PI / 2 - (d - VALVE[k] - tm) * rad / 2; }
      pi.rotation.z = pe.rotation.z = -(d - tm) * rad / 2;
      const top = y + CH, h = Math.max(0.02, deck - top); gas.scale.y = h; gas.position.y = top + h / 2;
      const c = m.gas.color; let op = 0.4;
      const hot = sim.Tg[Math.floor(d)], s0 = sim.spark; // colour follows the calculated gas temperature
      if (d < 180) c.copy(cold); else if (d < s0 + 4 || !sim.fires) { const t = Math.min(1, Math.max(0, (hot - 60) / 450)); c.copy(cold).lerp(warm, t); op = 0.4 + 0.3 * t; } else if (d < 540) { const t = Math.min(1, Math.max(0, (hot - 900) / 1300)); c.copy(smoke).lerp(fire, t); op = 0.45 + 0.4 * t; } else c.copy(smoke);
      m.gas.opacity = op; const lit = sim.fires && d > s0 && d < s0 + 24; spark.visible = lit; flash.intensity = sim.fires && d > s0 && d < s0 + 105 ? 900 * (1 - (d - s0) / 105) * Math.min(1, sim.peak / 45) * (e < 0.05 ? 1 : 0.2) : 0;
      m.intake.emissive.set('#3f93cf').multiplyScalar(valveLift(d, VALVE.intake + tm) * 0.7); m.exhaust.emissive.set('#d9622b').multiplyScalar(valveLift(d, VALVE.exhaust + tm) * 0.9);
    },
    dispose() { const all = new Set(Object.values(m)); root.traverse((o) => { o.geometry?.dispose(); for (const x of [o.material, o.userData.own, o.userData.m0].flat()) if (x) all.add(x); }); for (const x of all) x.dispose(); },
  };
}
