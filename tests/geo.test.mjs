// Поведение services-site/assets/geo.js: куда (и когда) перенаправляет посетителя.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const SRC = readFileSync(new URL("../services-site/assets/geo.js", import.meta.url), "utf8");

function run({ path = "/", langs = ["ru"], tz = "Asia/Almaty", ua = "Mozilla/5.0", chosen = false, referrer = "" }) {
  let to = null;
  const store = chosen ? { lg_set: "1" } : {};
  const ctx = {
    location: { pathname: path, host: "disserio.com", replace: (u) => { to = u; } },
    navigator: { languages: langs, language: langs[0], userAgent: ua },
    document: { referrer, addEventListener() {} },
    localStorage: { getItem: (k) => store[k] ?? null, setItem: (k, v) => { store[k] = v; } },
    Intl: { DateTimeFormat: () => ({ resolvedOptions: () => ({ timeZone: tz }) }) },
    String,
  };
  vm.runInNewContext(SRC, ctx);
  return to;
}

test("русский браузер остаётся на русской главной", () => assert.equal(run({ langs: ["ru-RU"] }), null));
test("казахский браузер в Алматы идёт на /kk/ (раньше часовой пояс перебивал язык)", () => assert.equal(run({ langs: ["kk-KZ", "ru"] }), "/kk/"));
test("английский интерфейс в Алматы с ru в списке остаётся на русском", () => assert.equal(run({ langs: ["en-US", "ru"] }), null));
test("английский браузер вне СНГ идёт на /en/", () => assert.equal(run({ langs: ["en-GB"], tz: "Europe/London" }), "/en/"));
test("главная: язык без версии (вьетнамский) не ведёт на несуществующую /vi/", () => {
  const to = run({ langs: ["vi-VN"], tz: "Asia/Ho_Chi_Minh" });
  assert.equal(to, "/en/");
});
test("/3d/ есть на вьетнамском — туда и ведём", () => assert.equal(run({ path: "/3d/", langs: ["vi-VN"], tz: "Asia/Ho_Chi_Minh" }), "/vi/3d/"));
test("явный выбор языка не перебивается", () => assert.equal(run({ langs: ["en-GB"], tz: "Europe/London", chosen: true }), null));
test("поисковых роботов не перенаправляем", () => assert.equal(run({ langs: ["en"], tz: "UTC", ua: "Googlebot/2.1" }), null));
test("переход внутри сайта не перенаправляет", () => assert.equal(run({ langs: ["en"], tz: "UTC", referrer: "https://disserio.com/uslugi/" }), null));
test("внутренние страницы не трогаем", () => assert.equal(run({ path: "/uslugi/", langs: ["en"], tz: "UTC" }), null));
