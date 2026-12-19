import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const G = createRequire(import.meta.url)("../ecosystem/sites/grow/assets/grow-engine.js");
const near = (a, b, e = 1e-3) => assert.ok(Math.abs(a - b) <= e, `${a} ≈ ${b}`);
const CSV = 'Video publish time,Video title,Views,Likes,Comments,Format\n"2026-11-02 18:00","Как выбрать кофе?",1000,50,5,Shorts\n2026-11-04 09:00,Обжарка: 3 ошибки,400,10,1,Video\n2026-11-09 18:30,Кофемолка за 10 минут,1200,60,8,Shorts\n2026-11-11 09:10,Пуэр vs кофе,300,5,0,Video\n2026-11-16 19:00,Что такое спешелти?,1500,90,12,Shorts\n2026-11-18 10:00,Капучино дома,"1 100",30,3,Video\n';

test("загрузка выгрузки YouTube: столбцы, числа с пробелами", () => {
  const { posts, map } = G.load(CSV); assert.equal(posts.length, 6); assert.deepEqual(Object.keys(map).sort(), ["date", "format", "likes", "comments", "title", "views"].sort()); assert.equal(posts[5].views, 1100);
  assert.equal(G.date("05.12.2026 14:30").getHours(), 14); assert.equal(G.num("12,5%"), 12.5);
});
test("время, форматы, заголовки, регулярность", () => {
  const { posts } = G.load(CSV); const t = G.timing(posts);
  assert.equal(t.bestDay.k, 0); near(t.bestDay.lift, 1200 / 1050 - 1); assert.equal(t.bestHours.k, 6);
  const f = G.formats(posts); assert.equal(f[0].format, "Shorts"); assert.equal(f[0].med, 1200);
  const tt = G.titles(posts); assert.equal(tt.question.n, 2); assert.equal(tt.question.yes, 1250);
  const w = G.weekly(posts); assert.equal(w.weeks.length, 3); assert.equal(w.perWeek, 2); assert.equal(w.gaps, 0);
  const e = G.effect(posts, "2026-11-09", 2); assert.equal(e.before, 700); assert.equal(e.after, 750);
  assert.equal(G.top(posts, 1).best[0].views, 1500); assert.equal(t.bestCell.day, 0); assert.equal(t.bestCell.slot, 6);
});
test("A/B CTR и размер выборки", () => {
  const r = G.abTest(10000, 400, 10000, 480); near(r.lift, 0.2); near(r.z, 2.7582, 1e-3); near(r.p, 0.00581, 2e-4); assert.equal(r.significant, true);
  assert.equal(G.abTest(1000, 40, 1000, 44).significant, false); assert.ok(G.abTest(0, 0, 1, 1).error);
  const n = G.sampleSize(0.04, 0.2); assert.ok(n > 9000 && n < 11000, String(n));
});
