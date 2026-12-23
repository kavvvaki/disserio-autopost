import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
const B = createRequire(import.meta.url)("../ecosystem/sites/bots/assets/bots-engine.js");
const sc = { name: "Запись", start: "hi", steps: {
  hi: { text: "Здравствуйте! Что нужно?", buttons: [{ label: "Записаться", to: "name" }, { label: "Цены", to: "price" }] },
  price: { text: "Стрижка — от 5000 ₸", buttons: [{ label: "Назад", to: "hi" }] },
  name: { text: "Как вас зовут?", buttons: [], input: { var: "name", next: "phone" } },
  phone: { text: "{name}, ваш телефон?", buttons: [], input: { var: "phone", next: "done" } },
  done: { text: "Спасибо, {name}! Перезвоним на {phone}.", buttons: [], notify: true } } };

test("проверка сценария", () => {
  assert.deepEqual(B.validate(sc), []);
  const bad = structuredClone(sc); bad.steps.hi.buttons[1].to = "nope"; bad.steps.lost = { text: "", buttons: [] }; bad.steps.name.input.var = "1x";
  assert.deepEqual(B.validate(bad).map((x) => x.k).sort(), ["empty", "link", "orphan", "orphan", "var"]);
});
test("симулятор: кнопки, ввод, подстановка", () => {
  let s = B.start(sc); assert.deepEqual(s.out[0].buttons, ["Записаться", "Цены"]);
  s = B.press(sc, s, "Цены"); assert.match(s.out[0].text, /5000/); s = B.type(sc, s, "назад"); assert.equal(s.at, "hi");
  s = B.press(sc, s, "Записаться"); s = B.type(sc, s, "Айгерим"); assert.equal(s.out[0].text, "Айгерим, ваш телефон?");
  s = B.type(sc, s, "+7 700 000 00 00"); assert.equal(s.out[0].text, "Спасибо, Айгерим! Перезвоним на +7 700 000 00 00."); assert.equal(s.out[0].notify, true);
});
test("раскладка", () => { const p = B.layout(sc); assert.equal(p.hi.col, 0); assert.equal(p.name.col, 1); assert.equal(p.done.col, 3); });
test("код aiogram — корректный Python, Worker — корректный JS", () => {
  const py = B.toAiogram(sc); const dir = mkdtempSync(join(tmpdir(), "bots-")); const pyFile = join(dir, "bot_test.py"); writeFileSync(pyFile, py);
  execFileSync(process.platform === "win32" ? "python" : "python3", ["-c", "import ast,sys; ast.parse(open(sys.argv[1], encoding='utf-8').read())", pyFile]);
  assert.match(py, /os\.environ\["BOT_TOKEN"\]/); assert.ok(!/\d{8,}:[A-Za-z0-9_-]{30,}/.test(py));
  const js = B.toWorker(sc); const jsFile = join(dir, "bot_worker.mjs"); writeFileSync(jsFile, js); execFileSync("node", ["--check", jsFile]);
  assert.match(js, /x-telegram-bot-api-secret-token/);
});
