import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const S = createRequire(import.meta.url)("../ecosystem/sites/studio/assets/studio-engine.js");
const T = "Запускаем зимнюю коллекцию кружек ручной работы. " + "Каждая кружка обжигается дважды и выдерживает посудомойку. ".repeat(6) + "Подробнее https://myata.example/winter #керамика #ручнаяработа #подарок #алматы";

test("разбор хештегов и обрезка по словам", () => {
  const { body, tags } = S.split(T); assert.equal(tags.length, 4); assert.ok(!body.includes("#"));
  assert.equal(S.cut("один два три четыре", 12), "один два…");
});
test("адаптация под площадки", () => {
  const x = S.adapt(T, "x"); assert.ok(x.len <= 280 && x.cut); assert.equal(x.tags.length, 2); assert.ok(x.text.endsWith("#керамика #ручнаяработа"));
  const ig = S.adapt(T, "instagram", { link: "https://myata.example/winter", linkNote: "Ссылка — в профиле" }); assert.ok(!ig.text.includes("https://")); assert.ok(ig.text.includes("Ссылка — в профиле")); assert.equal(ig.tags.length, 4);
  const tg = S.adapt("Коротко", "telegram", { link: "https://a.kz" }); assert.equal(tg.text, "Коротко\n\nhttps://a.kz");
  assert.ok(S.adapt(T, "telegram", { hasMedia: true }).len <= 1024); assert.equal(S.adapt(T, "stories").limit, 0);
});
test("проверка по бренду", () => {
  const r = S.check("ЛУЧШИЕ кружки!!! Гарантия 100%", { banned: ["гарантия", "лучший"], cta: "Пишите в директ" });
  assert.deepEqual(r.map((x) => x.k).sort(), ["banned", "cta", "shout"]);
});
test("кадр, окна «поделиться», этапы согласования", () => {
  assert.deepEqual(S.crop(4000, 3000, [4, 5]), { x: 800, y: 0, w: 2400, h: 3000 }); assert.deepEqual(S.crop(4000, 3000, [16, 9], 0.5, 0), { x: 0, y: 0, w: 4000, h: 2250 });
  assert.match(S.share("x", "Привет"), /^https:\/\/x\.com\/intent\/post\?text=%D0%9F/); assert.equal(S.share("linkedin", "t"), null);
  const p = S.move({ id: 1, stage: "draft" }, "review", "Анна", "2026-12-20"); assert.equal(p.stage, "review"); assert.equal(p.log.length, 1); assert.equal(S.move(p, "nope").stage, "review");
});
