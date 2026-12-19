import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const req = createRequire(import.meta.url);
const P = req("../ecosystem/sites/plant/assets/plant-engine.js");
const near = (a, b, e = 1e-6) => assert.ok(Math.abs(a - b) <= e * Math.max(1, Math.abs(b)), `${a} ≈ ${b}`);

test("закон Ома", () => {
  const r = P.ohm({ U: 230, I: null, R: null, P: 2300 }); near(r.I, 10); near(r.R, 23);
  assert.equal(P.ohm({ U: 1, I: 2, R: 3, P: null }).error, "many"); assert.equal(P.ohm({ U: 0, I: null, R: 0, P: null }).error, "zero");
});
test("три фазы и двигатель", () => {
  const t = P.threePhase(400, 10, 0.8); near(t.S, 6928.203230); near(t.P, 5542.562584); near(t.Q, 4156.921938);
  near(P.motorCurrent(15, 400, 0.85, 0.9), 28.3014838, 1e-6);
});
test("падение напряжения", () => {
  const v = P.voltageDrop({ phases: 3, U: 400, I: 50, L: 100, S: 16, mat: "cu", cos: 0.9 });
  near(v.R, 0.109375); near(v.dU, Math.sqrt(3) * 50 * 0.109375 * 0.9); near(v.pct, v.dU / 4);
  near(P.voltageDrop({ phases: 1, U: 230, I: 16, L: 30, S: 2.5, mat: "al" }).pct, 4.6747826, 1e-6);
});
test("труба и единицы", () => {
  near(P.velocity(36, 100), 1.2732395); near(P.diameterFor(36, 1.2732395), 100, 1e-6);
  near(P.convert("pressure", 1, "bar", "psi"), 14.5037738); near(P.convert("temperature", 100, "°C", "°F"), 212); near(P.convert("flow", 3.6, "m³/h", "l/s"), 1);
});
test("CSV с заголовками и QR", () => {
  const items = P.rowsToItems(P.parseCsv('Наименование;Инв. №;Модель;Ссылка\nНасос "К-80";INV-001;K80-50-200;https://a.kz/p/1\n;;;\nКомпрессор;INV-002;;'));
  assert.equal(items.length, 2); assert.equal(items[0].name, 'Насос "К-80"'); assert.equal(items[1].inv, "INV-002");
  assert.equal(P.qrPayload(items[0], {}), "https://a.kz/p/1"); assert.equal(P.qrPayload({ name: "A", inv: "1" }, { name: "Имя", inv: "Инв" }), "Имя: A\nИнв: 1");
  globalThis.qrcode = req("../ecosystem/sites/plant/assets/vendor/qrcode.js");
  const q = P.qrSvg(globalThis.qrcode, "https://a.kz/p/1"); assert.ok(q.modules >= 21 && q.path.startsWith("M"));
});
