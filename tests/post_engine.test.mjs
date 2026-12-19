import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const P = createRequire(import.meta.url)("../ecosystem/sites/post/assets/post-engine.js");

test("лимиты: ссылка в X считается за 23 символа, Telegram с медиа — 1024", () => {
  const t = "Новый пост https://example.com/very/long/path/that/is/longer/than/twenty/three";
  assert.equal(P.length(t, "x").len, [..."Новый пост "].length + 23);
  assert.equal(P.length("a".repeat(1100), "telegram", true).over, true);
  assert.equal(P.length("a".repeat(1100), "telegram", false).over, false);
  assert.equal(P.length("#a ".repeat(31), "instagram").tagsOver, true);
});
test("неделя начинается с понедельника", () => {
  const w = P.weekDays(new Date(2026, 11, 19)); assert.equal(P.ymd(w[0]), "2026-12-14"); assert.equal(P.ymd(w[6]), "2026-12-20");
  assert.equal(P.monthGrid(new Date(2026, 11, 5)).length, 42);
});
test("ICS: экранирование, перенос длинных строк, UTC", () => {
  const s = P.ics([{ id: "p1", date: "2026-12-21", time: "09:30", net: "telegram", text: "Строка; с, запятой\nи переносом " + "х".repeat(80) }], new Date(Date.UTC(2026, 11, 19)));
  assert.match(s, /^BEGIN:VCALENDAR\r\n/); assert.match(s, /DESCRIPTION:Строка\\; с\\, запятой\\nи/); assert.match(s, /\r\n [^\r]/);
  assert.ok(s.split("\r\n").every((l) => new TextEncoder().encode(l).length <= 75));
});
test("хештеги и UTM", () => {
  assert.deepEqual(P.hashtags("Цифровой паспорт, ТО оборудования; qr"), ["#цифровойпаспорт", "#цифровой", "#паспорт", "#тооборудования", "#оборудования", "#qr"]);
  const u = P.utm("https://a.kz/p?x=1", { source: "Instagram", medium: "social", campaign: "Зимняя акция" });
  assert.equal(u.url, "https://a.kz/p?x=1&utm_source=instagram&utm_medium=social&utm_campaign=%D0%B7%D0%B8%D0%BC%D0%BD%D1%8F%D1%8F_%D0%B0%D0%BA%D1%86%D0%B8%D1%8F");
  assert.deepEqual(P.utm("https://a.kz", { source: "x" }).miss, ["medium", "campaign"]); assert.equal(P.utm("ftp://a", {}).error, "url");
});
test("страница ссылок: экранирование и только http(s)", () => {
  const s = P.bioPage({ name: "<b>Аня</b>", links: [{ title: "Сайт", url: "https://a.kz" }, { title: "Плохо", url: "javascript:alert(1)" }] });
  assert.match(s, /&lt;b&gt;Аня/); assert.ok(!s.includes("javascript:")); assert.match(s, /href="https:\/\/a.kz"/);
});
