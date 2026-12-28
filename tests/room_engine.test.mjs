import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const R = createRequire(import.meta.url)("../ecosystem/sites/room/assets/room-engine.js");
const MAT = "Цифровой паспорт оборудования упрощает обслуживание. Цифровой паспорт хранит историю ремонтов. Обслуживание по графику снижает простои. Простои дорого обходятся предприятию, а паспорт оборудования помогает планировать.";

test("термины из материала", () => { const t = R.terms(MAT); assert.ok(t.includes("обслуживание") && t.includes("цифровой")); });
test("подбор вопросов: первый общий, термины подставлены, повторяемо", () => {
  const bank = ["Расскажите о работе.", "Почему важна тема?", "Что такое {term}?", "Как вы измеряли {term}?", "Какие ограничения?"];
  const a = R.pick(bank, { count: 4, material: MAT, seed: 7 }), b = R.pick(bank, { count: 4, material: MAT, seed: 7 });
  assert.deepEqual(a, b); assert.equal(a.length, 4); assert.ok(["Расскажите о работе.", "Почему важна тема?", "Какие ограничения?"].includes(a[0]));
  assert.ok(a.some((q) => /паспорт|оборудования|обслуживание/.test(q))); assert.ok(a.every((q) => !q.includes("{term}")));
  assert.equal(R.pick(bank, { count: 5, seed: 1 }).filter((q) => q.includes("{term}")).length, 0);
});
test("метрики: темп, паразиты, охват пунктов", () => {
  const txt = "Ну, мы, как бы, сравнили три метода. Ну и выбрали градиентный бустинг, потому что он точнее на малых выборках.";
  const m = R.metrics(txt, 10, { fillers: ["ну", "как бы", "типа"], points: ["сравнение методов", "размер выборки", "бюджет проекта"] });
  assert.equal(m.words, 19); assert.equal(m.wpm, 114); assert.deepEqual(m.fillers, { "ну": 2, "как бы": 1 }); assert.equal(m.covered, 2);
  assert.deepEqual(R.advice(m, 60).sort(), ["fillers", "points", "short"]);
});
test("паузы по громкости", () => {
  const rate = 8000, s = new Float32Array(rate * 6); for (let i = 0; i < s.length; i++) { const t = i / rate; s[i] = (t < 2 || (t > 4 && t < 5)) ? Math.sin(i / 3) * 0.3 : (Math.random() - 0.5) * 0.002; }
  const v = R.vad(s, rate); assert.equal(v.pauses, 1); assert.ok(Math.abs(v.longest - 2) < 0.2); assert.ok(Math.abs(v.speech - 3) < 0.3);
});
test("итог и сравнение попыток", () => {
  const a = { m: R.metrics("раз два три четыре пять", 5, {}) }, b = { m: R.metrics("один два три", 6, {}) };
  const s1 = R.summary([a, b]); assert.equal(s1.words, 8); assert.equal(s1.wpm, 44);
  const c = R.compare(s1, { ...s1, wpm: 50 }); assert.equal(c.wpm, 6); assert.equal(R.compare(null, s1), null);
});
test("время выступления: темп, лишние слова, абзацы", () => {
  const t = Array(200).fill("слово").join(" ") + "\n\n" + Array(100).fill("слово").join(" "), p = R.plan(t, 100, 120);
  assert.equal(p.words, 300); assert.equal(p.seconds, 180); assert.equal(p.extra, 100); assert.equal(p.parts.length, 2); assert.equal(R.clock(p.seconds), "3:00"); assert.equal(R.clock(3661), "1:01:01");
  assert.equal(R.plan(t, 150, 180).extra, -150);
});
test("билеты: выученное не попадается, прошлый билет не повторяется, раздача без повторов", () => {
  const all = R.lines("а1\n\nб2\nв3\nг4\nг4\n---"); assert.deepEqual(all, ["а1", "б2", "в3", "г4"]);
  for (let i = 0; i < 50; i++) { const g = R.draw(all, { n: 1, known: ["а1"], last: ["б2"] }); assert.ok(["в3", "г4"].includes(g[0])); }
  assert.deepEqual(R.draw(all, { n: 2, known: all }), []); assert.equal(R.draw(all, { n: 3, last: all }).length, 3);
  assert.deepEqual(R.deal(all, 3).flat().sort(), all.slice().sort());
});
