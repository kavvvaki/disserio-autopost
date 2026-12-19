import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
const req = createRequire(import.meta.url);
const S = req("../ecosystem/sites/store/assets/store-engine.js");
const JSZip = req("../ecosystem/sites/store/assets/vendor/jszip.min.js");
const L = { ue_head: ["Товар","Цена","Себест.","Ком. %","Логистика","Рекл. %","Налог %","Комиссия","Реклама","Налог","Прибыль","Маржа"], ue_sheet: "Юнит",
  cp_head: ["Дата","День","Площадка","Формат","Тема","Ответственный","Статус"], cp_sheet: "План", cp_days: ["Пн","Вт","Ср","Чт","Пт","Сб","Вс"], cp_nets: ["Instagram","Telegram"], cp_formats: ["Пост","Reels"], cp_status: ["Идея","Готово"],
  eq_head: ["Инв.","Наим.","Место","Интервал","Последнее","Следующее","Осталось","Заметки"], eq_sheet: "ТО" };

test("адреса и даты", () => { assert.equal(S.ref(0, 0), "A1"); assert.equal(S.col(26), "AA"); assert.equal(S.serial("2026-12-20"), 46376); assert.equal(S.isoAdd("2026-12-31", 1), "2027-01-01"); });
test("юнит-экономика: формулы и значения", () => {
  const sh = S.unitEconomics(L, [["Кружка", 1000, 300, 0.15, 60, 0.05, 0.06]]);
  const r = sh.rows[1]; assert.equal(r[10].f, "B2-C2-H2-E2-I2-J2"); assert.ok(Math.abs(r[10].v - 380) < 1e-9); assert.ok(Math.abs(r[11].v - 0.38) < 1e-9);
  assert.match(S.sheetXml(sh), /<f>B2-C2-H2-E2-I2-J2<\/f><v>380<\/v>/);
});
test("контент-план и ТО", () => {
  const cp = S.contentPlan(L, "2026-12-16", 2); assert.equal(cp.rows.length, 7); assert.equal(cp.rows[1][0].v, "2026-12-21"); assert.match(S.sheetXml(cp), /<dataValidation type="list"/);
  const eq = S.equipment(L, "2026-12-20", [["1", "Насос", "Цех", 90, "2026-10-01"]]); assert.equal(eq.rows[1][5].v, "2026-12-30"); assert.equal(eq.rows[1][6].v, 10);
});
test("xlsx открывается openpyxl", async (t) => {
  try { execFileSync("python3", ["-c", "import openpyxl"], { stdio: "ignore" }); } catch { t.skip("нет openpyxl — проверяется в e2e"); return; }
  const bytes = await S.xlsx(JSZip, [S.unitEconomics(L, [["Кружка", 1000, 300, 0.15, 60, 0.05, 0.06]]), S.contentPlan(L, "2026-12-16", 1)]);
  writeFileSync("/tmp/store_t.xlsx", bytes);
  const out = execFileSync("python3", ["-c", "import openpyxl;wb=openpyxl.load_workbook('/tmp/store_t.xlsx');ws=wb.worksheets[0];print(wb.sheetnames, ws['K2'].value, ws['A1'].value)"]).toString();
  assert.match(out, /\['Юнит', 'План'\] =B2-C2-H2-E2-I2-J2 Товар/);
});
test("рамка А4: основная надпись 185×55, DXF и SVG", () => {
  const fr = S.frame("A4"); assert.equal(fr.W, 210);
  const xs = fr.lines.flatMap((l) => [l.x1, l.x2]); assert.ok(xs.includes(20) && xs.includes(205) && xs.includes(20 + 0));
  const dxf = S.frameDxf(fr); assert.match(dxf, /^0\r\nSECTION/); assert.ok(dxf.trimEnd().endsWith("EOF")); assert.ok(dxf.includes("Разраб."));
  assert.match(S.frameSvg(S.frame("A3")), /width="420mm"/);
});
