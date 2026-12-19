import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const V = createRequire(import.meta.url)("../ecosystem/sites/visibility/assets/vis-engine.js");
const P = { brand: "Мята", aliases: ["Mint Studio"], domain: "myata.kz", competitors: [{ name: "Ромашка", aliases: [] }, { name: "Лаванда" }] };
const A1 = "Лучшие студии керамики в Алматы: 1) Ромашка — большой выбор. 2) Мята (https://www.myata.kz/catalog) — ручная работа. Подробнее: 2gis.kz, myata.kz. Мятная глазурь тут ни при чём.";
const A2 = "Попробуйте Лаванда или Ромашка; см. https://example.com/top.";

test("запросы по шаблонам", () => {
  const T = { base: ["лучшие {category} в {market}", "где купить {category} {market}?"], brand: ["отзывы о {brand}"], vs: ["{brand} или {rival}: что выбрать?"] };
  assert.deepEqual(V.prompts(T, { brand: "Мята", category: "студии керамики", market: "Алматы", competitors: [{ name: "Ромашка" }] }),
    ["лучшие студии керамики в Алматы", "где купить студии керамики Алматы?", "отзывы о Мята", "Мята или Ромашка: что выбрать?"]);
});
test("упоминания по границам слова и порядок", () => {
  assert.equal(V.findAll(A1, ["Мята"]).length, 1);
  const a = V.analyze(A1, P); assert.equal(a.mentioned, true); assert.equal(a.rank, 2); assert.equal(a.of, 2); assert.equal(a.brandCited, true);
  assert.deepEqual(a.citations.domains.sort(), ["2gis.kz", "myata.kz"]);
  const b = V.analyze(A2, P); assert.equal(b.mentioned, false); assert.equal(b.rank, null); assert.equal(b.of, 2);
  assert.equal(V.analyze("Mint Studio делает кружки", P).mentioned, true);
});
test("сводка: доля, средняя позиция, матрица, динамика", () => {
  const runs = [{ date: "2026-12-01", engine: "ChatGPT", prompt: "q1", answer: A1 }, { date: "2026-12-01", engine: "Perplexity", prompt: "q1", answer: A2 }, { date: "2026-12-15", engine: "ChatGPT", prompt: "q2", answer: A1 }];
  const g = V.aggregate(P, runs);
  assert.equal(g.sov[0].share, 2 / 3); assert.equal(g.sov[0].avgRank, 2); assert.equal(g.sov[1].answers, 3); assert.equal(g.sov[1].avgRank, 1.33);
  assert.deepEqual(g.engines, ["ChatGPT", "Perplexity"]); assert.deepEqual(g.matrix[0].cells.map((c) => c && c.mentioned), [true, false]); assert.equal(g.matrix[1].cells[1], null);
  assert.deepEqual(g.trend.map((t) => [t.date, t.share]), [["2026-12-01", 0.5], ["2026-12-15", 1]]); assert.equal(g.brandCited, 2);
  assert.match(V.toCsv(P, runs, ["d", "e", "p", "m", "r", "of", "c", "dom", "rivals"]), /2026-12-01;ChatGPT;q1;1;2;2;1;/);
  assert.deepEqual(V.marks(A1, P).map((m) => m.key), ["c0", "brand"]);
});
