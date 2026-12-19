import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const req = createRequire(import.meta.url);
globalThis.jsyaml = req("../ecosystem/sites/dev/assets/vendor/js-yaml.min.js");
globalThis.sqlFormatter = req("../ecosystem/sites/dev/assets/vendor/sql-formatter.min.js");
const D = req("../ecosystem/sites/dev/assets/dev-engine.js");

test("JSON: формат, сжатие, сортировка, ошибка с позицией", () => {
  assert.equal(D.json('{"b":1,"a":[1,2]}').out, '{\n  "b": 1,\n  "a": [\n    1,\n    2\n  ]\n}');
  assert.equal(D.json('{"b":1,"a":2}', { minify: true, sort: true }).out, '{"a":2,"b":1}');
  const e = D.json('{\n  "a": 1,\n  "b": }'); assert.ok(e.error); if (e.at) assert.equal(e.at.line, 3);
});
test("JSON ↔ YAML", () => {
  assert.equal(D.json2yaml('{"a":1,"b":["x","y"]}').out, "a: 1\nb:\n  - x\n  - 'y'\n");
  assert.deepEqual(JSON.parse(D.yaml2json("a: 1\nb:\n  - x\n").out), { a: 1, b: ["x"] });
  assert.equal(D.yaml2json("a: [1,\n").error !== undefined, true);
});
test("CSV ↔ JSON с кавычками и ;", () => {
  const j = JSON.parse(D.csv2json('name;note\nИван;"а; б"\nПётр;"он сказал ""да"""').out);
  assert.deepEqual(j, [{ name: "Иван", note: "а; б" }, { name: "Пётр", note: 'он сказал "да"' }]);
  assert.equal(D.json2csv('[{"a":1,"b":"x,y"},{"a":2}]').out, 'a,b\n1,"x,y"\n2,');
});
test("Base64 UTF-8 и URL-safe, URL", () => {
  assert.equal(D.base64("Привет").out, "0J/RgNC40LLQtdGC");
  assert.equal(D.base64("0J_RgNC40LLQtdGC", { mode: "decode" }).out, "Привет");
  assert.equal(D.url("a b&c=д").out, "a%20b%26c%3D%D0%B4");
  assert.match(D.url("https://x.kz/p?q=1&r=2", { mode: "parse" }).out, /\?q\s+1/);
});
test("JWT: декодирование и срок", () => {
  const t = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjMiLCJleHAiOjE1MTYyMzkwMjJ9.sig";
  const r = D.jwt(t); assert.equal(r.info, "expired"); assert.equal(r.alg, "HS256"); assert.match(r.out, /"sub": "123"/);
  assert.ok(D.jwt("abc").error);
});
test("SHA-256", async () => {
  assert.equal((await D.hash("abc")).out, "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
});
test("regex: совпадения, группы, замена", () => {
  const r = D.regex("a1 b22 c333", { pattern: "([a-z])(\\d+)", flags: "g" });
  assert.equal(r.matches.length, 3); assert.equal(r.matches[1].g[1], "22");
  assert.equal(D.regex("a1 b22", { pattern: "\\d+", flags: "g", replace: "#" }).out, "a# b#");
  assert.ok(D.regex("x", { pattern: "(" }).error);
});
test("время Unix", () => { assert.match(D.unixtime("0", { tz: "UTC" }).out, /ISO 8601  1970-01-01T00:00:00.000Z/); });
test("UUID v4 и v7", () => {
  assert.match(D.uuid("", { count: 1 }).out, /^[0-9a-f-]{36}$/);
  assert.match(D.uuid("", { count: 1, v: 7 }).out, /^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab]/);
});
test("cron: следующие запуски", () => {
  const from = new Date(2026, 11, 18, 10, 7); // пт 18.12.2026 10:07
  const r = D.cronNext("*/15 9-17 * * 1-5", from, 3).map((d) => `${d.getDate()} ${d.getHours()}:${d.getMinutes()}`);
  assert.deepEqual(r, ["18 10:15", "18 10:30", "18 10:45"]);
  const w = D.cronNext("0 9 * * mon", from, 1)[0]; assert.equal(w.getDay(), 1); assert.equal(w.getDate(), 21);
  assert.equal(D.cronNext("@monthly", from, 1)[0].getDate(), 1);
  assert.ok(D.cron("61 * * * *").error);
});
test("SQL и diff, регистр, системы счисления", () => {
  assert.match(D.sql("select a,b from t where x=1").out, /^SELECT\n  a,\n  b\nFROM\n  t\nWHERE\n  x = 1$/);
  assert.equal(D.diff("a\nb\nc", "a\nc\nd").info, "+1 −1");
  assert.match(D.cases("userAccountId").out, /snake_case\s+user_account_id/);
  assert.match(D.bases("0xff").out, /dec  255/);
});
