import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const P = createRequire(import.meta.url)("../ecosystem/sites/passport/assets/passport-engine.js");
const T = "2026-12-20";
function db0() { const db = P.empty(); db.assets.push({ id: "a1", inv: "INV-1", name: "Насос", place: "Цех 2", status: "ok", interval: 90, last: "2026-09-01" }, { id: "a2", inv: "INV-2", name: "Компрессор", status: "down", interval: 30, last: "2026-12-15" }, { id: "a3", inv: "INV-3", name: "Пресс", status: "off" }); return db; }

test("сроки ТО и план", () => {
  const db = db0(); assert.deepEqual(P.due(db.assets[0], T), { next: "2026-11-30", left: -20, state: "over" });
  assert.equal(P.due(db.assets[1], T).state, "ok"); assert.equal(P.due(db.assets[2], T).state, "none");
  assert.deepEqual(P.plan(db, T).map((x) => x.a.id), ["a1", "a2"]);
  assert.deepEqual(P.stats(db, T), { total: 3, down: 1, over: 1, soon: 0, open: 0 });
  assert.deepEqual(P.rows(db, T, { q: "цех" }).map((r) => r.a.id), ["a1"]); assert.deepEqual(P.rows(db, T, { status: "over" }).map((r) => r.a.id), ["a1"]);
});
test("заявка: закрытие пишет журнал, сдвигает ТО и снимает простой", () => {
  const db = db0(); const w = P.addOrder(db, { assetId: "a1", title: "Плановое ТО", kind: "service" }, T); P.closeOrder(db, w.id, T, "заменены уплотнения", "Иванов");
  assert.equal(db.assets[0].last, T); assert.equal(db.events[0].type, "service"); assert.match(db.events[0].text, /уплотнения/); assert.equal(P.due(db.assets[0], T).left, 90);
  const u = P.addOrder(db, { assetId: "a2", title: "Течь масла", priority: "urgent" }, T); assert.equal(P.stats(db, T).open, 1); P.closeOrder(db, u.id, T, "", ""); assert.equal(db.assets[1].status, "ok");
  assert.equal(P.closeOrder(db, u.id, T), null);
});
test("CSV: импорт с заголовками, обновление по инв. номеру, экспорт", () => {
  const db = db0(); const n = P.importCsv(db, 'Инв. №;Наименование;Место;Интервал ТО;Последнее ТО\nINV-1;Насос "К-80";Насосная;60;01.10.2026\nINV-9;Вентилятор;Кровля;30;2026-12-01');
  assert.equal(n, 2); assert.equal(db.assets.length, 4); assert.equal(db.assets[0].name, 'Насос "К-80"'); assert.equal(db.assets[0].last, "2026-10-01"); assert.equal(db.assets[0].interval, 60);
  const csv = P.toCsv(db, P.CSV_FIELDS); assert.ok(csv.includes('"Насос ""К-80"""')); assert.equal(P.importCsv(P.empty(), csv), 4);
});
test("календарь и паспорт в ссылке", () => {
  const db = db0(); const s = P.ics(db, T, "ТО"); assert.equal((s.match(/BEGIN:VEVENT/g) || []).length, 2); assert.match(s, /DTSTART;VALUE=DATE:20261130/);
  for (let i = 0; i < 30; i++) P.addEvent(db, { assetId: "a1", date: "2026-0" + (1 + (i % 9)) + "-10", type: "repair", text: "Ремонт ".repeat(10) + i });
  const pk = P.packCard(db, db.assets[0]); assert.ok(pk.length <= 1400); const c = P.unpackCard(pk);
  assert.equal(c.name, "Насос"); assert.equal(c.inv, "INV-1"); assert.ok(c.events.length >= 1 && c.events[0].type === "repair"); assert.equal(P.unpackCard("@@@"), null);
  assert.ok(P.validBackup(db) && !P.validBackup({ assets: [] }));
});
