import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const C = createRequire(import.meta.url)("../ecosystem/sites/cad/assets/cad-engine.js");
const near = (a, b, e = 1e-9) => assert.ok(Math.abs(a - b) <= e * Math.max(1, Math.abs(b)), `${a} ≈ ${b}`);
// куб 10×20×30 мм, 12 треугольников с индексами
const V = [0,0,0, 10,0,0, 10,20,0, 0,20,0, 0,0,30, 10,0,30, 10,20,30, 0,20,30];
const I = [0,2,1, 0,3,2, 4,5,6, 4,6,7, 0,1,5, 0,5,4, 1,2,6, 1,6,5, 2,3,7, 2,7,6, 3,0,4, 3,4,7];

test("объём, площадь, габарит куба", () => {
  const s = C.meshStats(V, I); assert.equal(s.triangles, 12); near(s.volume, 6000); near(s.area, 2 * (200 + 300 + 600)); assert.deepEqual(s.size, [10, 20, 30]);
  assert.equal(C.watertight(V, I).closed, true); assert.equal(C.watertight(V, I.slice(0, 33)).closed, false);
  near(C.mass(6000, "pla"), 7.44); near(C.mass(6000, "pla", 0.2), 1.488); assert.equal(C.guessUnit([0.1, 0.2, 0.3]), "m");
});
test("неиндексированная сетка", () => {
  const flat = I.flatMap((n) => V.slice(n * 3, n * 3 + 3)); const s = C.meshStats(flat); near(s.volume, 6000); assert.equal(C.watertight(flat).closed, true);
});
test("DXF: отрезок, окружность, дуга, полилиния с выпуклостью", () => {
  const dxf = { entities: [
    { type: "LINE", layer: "A", vertices: [{ x: 0, y: 0 }, { x: 10, y: 0 }] },
    { type: "CIRCLE", layer: "B", center: { x: 0, y: 0 }, radius: 5 },
    { type: "ARC", layer: "B", center: { x: 0, y: 0 }, radius: 5, startAngle: 0, endAngle: Math.PI / 2 },
    { type: "LWPOLYLINE", layer: "C", shape: false, vertices: [{ x: 0, y: 0, bulge: 1 }, { x: 10, y: 0 }] },
    { type: "TEXT", layer: "C" } ] };
  const r = C.dxfToPolylines(dxf, 64); assert.equal(r.polylines.length, 4); assert.deepEqual([...r.layers].sort(), ["A", "B", "C"]); assert.deepEqual(r.skipped, { TEXT: 1 });
  const semi = r.polylines[3].pts; near(semi[0][0], 0, 1e-9); near(semi.at(-1)[0], 10, 1e-9);
  const top = semi.reduce((m, p) => Math.max(m, Math.abs(p[1])), 0); near(top, 5, 1e-6);
  const b = C.bounds2d(r.polylines); near(b.x0, -5); near(b.x1, 10);
});
