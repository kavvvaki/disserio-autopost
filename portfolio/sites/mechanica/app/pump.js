// External gear pump. The driving gear is above, the driven one below; oil goes round the outside from left to right. Units: cm.
import * as T from 'three';
import { std, poly, ring, ext, cylZ, gearOutline, circle, box, put, machine, metals } from './shapes.js';
import { MOD, tip } from '../sim/pump.mjs';

const PI = Math.PI, rad = PI / 180;
export const PIN = { drive: [0.6, 1.3, 3.4], driven: [-0.6, -1, 1], body: [-3.7, 2.2, 1.6], cover: [2.6, 3.2, 2.4], bushes: [0, 0.8, -2.1], seal: [0.8, 0, 3.6], ports: [4.7, 0.6, 0.4] };
export const HOME = [0.55, 0.3, 1];
export const frame = (ex, wide) => ({ h: 15 + ex * (wide ? 0 : 20), w: 15.5 + ex * (wide ? 21 : 0), x: 0, y: 0, z: 0 });
export function build(params) {
  const { root, parts, m, open, done } = machine(['drive', 'driven', 'body', 'cover', 'bushes', 'seal', 'ports'], { ...metals(), low: std('#3f8fce', 0, 0.3, { transparent: true, opacity: 0.85 }), mark: std('#ffe14a', 0, 0.3, { emissive: '#ffd21a', emissiveIntensity: 0.6 }), high: std('#ff7a1a', 0, 0.3, { transparent: true, opacity: 0.9 }) });
  const { drive, driven, body, cover, bushes, seal, ports } = parts, mm = MOD / 10, z = params.z, r = mm * z / 2, ra = tip(z) / 10, W = params.width / 20, k = z % 2 ? 0 : PI / z, bore = ra + 0.03;
  const out = poly(gearOutline(z, mm, 1, 1.25, 0.04)); const G = [[drive, r, 0.75], [driven, -r, 0.75]].map(([g, y, s]) => { const q = put(new T.Group(), 0, y, 0); q.add(ext(out, -W, W, g === drive ? m.brass : m.steel), cylZ(s, -W - 1.6, W + (g === drive ? 5 : 1.6), g === drive ? m.brass : m.steel), put(cylZ(0.12, W, W + 0.03, m.dot), r - 0.55, 0, 0)); g.add(q); return q; });
  drive.userData.pin = [0.5, r + 0.5, W + 3.6]; driven.userData.pin = [-0.6, -r - 0.6, W];
  // body with the figure-eight chamber and two ports; the front layer opens
  const eight = []; { const e = Math.acos(Math.min(1, r / bore)); for (let i = 0; i <= 48; i++) { const a = -PI / 2 + e + i / 48 * (2 * PI - 2 * e); eight.push([bore * Math.cos(a), r + bore * Math.sin(a)]); } for (let i = 0; i <= 48; i++) { const a = PI / 2 + e + i / 48 * (2 * PI - 2 * e); eight.push([bore * Math.cos(a), -r + bore * Math.sin(a)]); } }
  const bw = ra + 1.4, bh = r + ra + 1.3, sq = [[-bw, -bh + 1], [-bw + 1, -bh], [bw - 1, -bh], [bw, -bh + 1], [bw, bh - 1], [bw - 1, bh], [-bw + 1, bh], [-bw, bh - 1]];
  body.add(ext(poly(sq, [eight]), -W, -W * 0.1, [m.cut, m.paint]), ext(poly(sq, [circle(0, r, 0.8), circle(0, -r, 0.8)]), -W - 2, -W - 0.02, m.paint)); open(body, ext(poly(sq, [eight]), -W * 0.1, W, m.paint));
  const cv = new T.Group(); cv.add(ext(poly(sq, [circle(0, r, 1.35), circle(0, -r, 0.8)]), W + 0.02, W + 1.9, m.paint)); for (const x of [-1, 1]) for (const y of [-1, 0, 1]) cv.add(put(cylZ(0.34, W + 1.9, W + 2.3, m.dark, 6), x * (bw - 0.65), y * (bh - 0.7), 0)); open(cover, cv);
  for (const y of [r, -r]) for (const s of [-1, 1]) bushes.add(put(ext(ring(0.76, 1.25), s > 0 ? W + 0.03 : -W - 1.5, s > 0 ? W + 1.3 : -W - 0.03, m.brass), 0, y, 0)); seal.add(ext(ring(0.76, 1.34), W + 1.4, W + 1.88, m.rubber), ext(ring(0.95, 1.2), W + 1.86, W + 1.95, m.steel)); seal.position.y = r; seal.userData.pin = [1, 0, W + 1.9];
  for (const s of [-1, 1]) { const c = ext(ring(0.72, 1.25), 0, 2.2, m.dark), g = new T.Group(); c.rotation.y = s * PI / 2; g.add(c); g.position.x = s * (bw - 0.4); ports.add(g); const o = cylZ(0.7, 0, 2.6, s < 0 ? m.low : m.high); o.rotation.y = s * PI / 2; o.position.x = s * (bw - 0.4); o.userData.skip = true; ports.add(o); } ports.userData.pin = [bw + 1.3, 1, 0.5]; body.userData.pin = [-bw + 0.3, bh - 1.4, 0]; cover.userData.pin = [bw - 1, -bh + 1.4, W + 1.9];
  // oil carried in the tooth gaps, one drop for each gap
  const oil = [], dg = new T.CylinderGeometry(0.2, 0.2, 2 * W * 0.96, 12); dg.rotateX(PI / 2); for (const y of [r, -r]) for (let i = 0; i < z; i++) { const d = new T.Mesh(dg, m.low); d.userData.skip = true; root.add(d); oil.push([d, y, i]); }
  for (const s of [-1, 1]) { const pool = new T.Mesh(new T.CylinderGeometry(0.95, 0.95, 2 * W * 0.96, 3), s < 0 ? m.low : m.high); pool.rotation.x = PI / 2; pool.rotation.y = 0; pool.scale.set(0.9, 1, 0.8); pool.position.set(s * (ra * 0.72), 0, 0); pool.userData.skip = true; root.add(pool); }
  return done({
    WIDE: { body: [-13, 0, -4], ports: [-13, 0, -4], driven: [-2, 0, 0], drive: [2.4, 0, 0], bushes: [7.6, 0, 0], seal: [9, 0, 7], cover: [14, 0, -4] }, TALL: { body: [0, -11, -5], ports: [0, -11, -5], driven: [-2.5, 0, 0], drive: [2.5, 0, 0], bushes: [0, 0, 7], seal: [0, 7, 6], cover: [0, 11, -5] },
    update(deg) {
      const t = deg * rad; G[0].rotation.z = -t; G[1].rotation.z = t + k; // the driving gear turns clockwise, so the outside carries oil from left to right
      for (const [d, y, i] of oil) { const up = y > 0, a = (up ? -t : t + k) + (i + 0.5) / z * 2 * PI, x = (r - 0.02) * Math.cos(a), yy = (r - 0.02) * Math.sin(a), out2 = up ? yy > -r * 0.55 : yy < r * 0.55; d.position.set(x, y + yy, 0); d.userData.show = out2; d.material = up && !i ? m.mark : x > ra * 0.72 && Math.abs(yy) < r * 0.75 ? m.high : m.low; }
    },
  });
}
