import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const W = createRequire(import.meta.url)("../ecosystem/sites/write/assets/engine.js");
const keys = (t) => W.check(t).issues.map((x) => x.key);

test("типографика: кавычки, тире, многоточие, пробелы", () => {
  const t = 'Он сказал "привет"  и ушёл - быстро...';
  const k = keys(t);
  for (const x of ["quotes", "spaces", "dash", "ellipsis"]) assert.ok(k.includes(x), x);
  assert.equal(W.apply(t, W.check(t).issues), "Он сказал «привет» и ушёл\u00A0— быстро…");
});
test("пробел перед запятой и после", () => {
  assert.equal(W.apply("Да ,нет", W.check("Да ,нет").issues), "Да, нет");
});
test("повтор слова и заглавная", () => {
  const t = "это это пример. дальше";
  const k = keys(t); assert.ok(k.includes("repeat")); assert.ok(k.includes("cap"));
  assert.equal(W.apply(t, W.check(t).issues), "Это пример. Дальше");
});
test("канцелярит и длинное предложение не правятся автоматически", () => {
  const t = "Данный отчёт осуществляет анализ.";
  const r = W.check(t); assert.ok(r.issues.some((x) => x.key === "plain_this")); assert.ok(r.issues.every((x) => x.type !== "style" || x.fix === null));
  assert.equal(W.apply(t, r.issues), t);
});
test("английский: a/an и кавычки", () => {
  const t = 'She ate a apple and said "wow".';
  assert.equal(W.check(t).lang, "en");
  assert.equal(W.apply(t, W.check(t).issues), "She ate an apple and said “wow”.");
});
test("сокращение т.е. и предложение после него", () => {
  const t = "Это важно, т.е. нужно.";
  assert.equal(W.apply(t, W.check(t).issues), "Это важно, т. е. нужно.");
});
test("казахский определяется", () => { assert.equal(W.detect("Қазақ тілі әдемі"), "kk"); });
test("чистый текст без замечаний", () => { assert.deepEqual(keys("Это хороший текст. Всё в порядке."), []); });
test("статистика", () => {
  const s = W.stats("Один два три. Четыре пять!\n\nШесть.");
  assert.equal(s.words, 6); assert.equal(s.sentences, 3); assert.equal(s.paragraphs, 2);
});
test("регистр и склейка строк из PDF", () => {
  assert.equal(W.CASE.sent("ПРИВЕТ. КАК ДЕЛА?"), "Привет. Как дела?");
  assert.equal(W.CASE.unwrap("строка раз-\nрыв и\nперенос\n\nабзац"), "строка разрыв и перенос\n\nабзац");
});
test("транслит: паспорт, ГОСТ, адрес, казахский", () => {
  assert.equal(W.translit("Щукина Юлия", "icao"), "Shchukina Iuliia");
  assert.equal(W.translit("Жуков", "gost"), "Zhukov");
  assert.equal(W.translit("Привет, мир!", "slug"), "privet-mir");
  assert.equal(W.translit("Қазақстан", "kk"), "Qazaqstan");
  assert.equal(W.translit("Шымкент", "kk"), "Şymkent");
  assert.equal(W.translit("ЮЛИЯ", "icao"), "IULIIA");
});
