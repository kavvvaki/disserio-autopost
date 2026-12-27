// Конвертер: таблицы без библиотек, кодировки, полнота страниц преобразований.
import test from "node:test"; import assert from "node:assert/strict"; import { readFileSync, existsSync, statSync } from "node:fs";
import * as T from "../ecosystem/sites/convert/src/table.mjs"; import { xls } from "../ecosystem/sites/convert/src/xls.mjs";
const D = new URL("../ecosystem/sites/convert/", import.meta.url), read = (p) => readFileSync(new URL(p, D), "utf8");
test("CSV с точкой с запятой: коды с нулём остаются текстом, числа числами", async () => {
  const s = T.csv('Имя;Код;Сумма\r\n"Иван; сын";007;1500\r\nАйгүл;010;2,5\r\n', "t");
  assert.deepEqual(s[0].rows, [["Имя", "Код", "Сумма"], ["Иван; сын", "007", "1500"], ["Айгүл", "010", "2,5"]]);
  const back = await T.xlsx(await (await T.toXlsx(s)).arrayBuffer()); assert.deepEqual(back[0].rows[1], ["Иван; сын", "007", 1500]); assert.equal(back[0].rows[2][2], 2.5);
});
test("дата Excel, включая ошибку 1900 года", () => { assert.equal(T.day(46383), "2026-12-27"); assert.equal(T.day(1), "1900-01-01"); assert.equal(T.day(46383.5), "2026-12-27 12:00"); assert.equal(T.day(0.25), "06:00"); });
test("JSON: вложенные поля, несколько списков, JSON Lines, мусор", () => {
  const s = T.json('{"u":[{"a":{"b":1}},{"c":[1,2]}],"o":[{"n":5}]}'); assert.deepEqual(s.map((x) => x.name), ["u", "o"]); assert.deepEqual(s[0].rows, [["a.b", "c"], [1, ""], ["", "[1,2]"]]);
  assert.equal(T.json('{"a":1}\n{"a":2}')[0].rows.length, 3); assert.throws(() => T.json("нет"), /json/);
});
test("CSV и Markdown: кавычки, черта внутри ячейки, повтор заголовка", () => {
  const s = { name: "x", rows: [["a", "a"], ['1"2', "b|c"], ["x,y", "н\nс"]] }; assert.equal(T.toCsv(s), 'a,a\r\n"1""2",b|c\r\n"x,y","н\nс"'); assert.match(T.toMd([s]), /b\\\|c/); assert.deepEqual(Object.keys(JSON.parse(T.toJson([s]))[0]), ["a", "a_2"]);
});
test("имена листов: запрещённые знаки, длина, повтор", async () => { const b = await T.toXlsx([{ name: "a/b".repeat(20), rows: [["1"]] }, { name: "a/b".repeat(20), rows: [["2"]] }]); const n = (await T.xlsx(await b.arrayBuffer())).map((s) => s.name); assert.equal(new Set(n).size, 2); assert.ok(n.every((x) => x.length <= 31 && !/[\\/?*[\]:]/.test(x))); });
test("движок на месте, ни один файл не больше 25 МБ", () => { for (const f of ["docs.js", "worker.js", "pdfword.js", "pics.js", "light.js", "pandoc-3.14-1.bin", "pandoc-3.14-2.bin", "LICENSE-pandoc-wasm.txt", "LICENSE-libheif.txt"]) { const u = new URL(`assets/lib/${f}`, D); assert.ok(existsSync(u), f); assert.ok(statSync(u).size < 25 * 1048576, f); } });
test("новые строки есть на всех языках", () => { const J = (l) => { const s = read(`i18n/${l}.mjs`); return JSON.parse(s.slice(s.indexOf("export default") + 14).trim().replace(/;$/, "")).S; }, en = J("en"); for (const l of ["de", "es", "fr", "it", "pl", "pt", "tr", "uk"]) for (const k of Object.keys(en)) { const v = J(l)[k]; assert.ok(v, `${l}.${k}`); assert.deepEqual((v.match(/\{\w+\}/g) || []).sort(), (en[k].match(/\{\w+\}/g) || []).sort(), `${l}.${k}`); } });
test("старый Excel .xls: текст, большие числа, даты, дроби; мусор не роняет страницу", () => { const b = readFileSync(new URL("fixtures/old-excel.xls", import.meta.url)), S = xls(b.buffer.slice(b.byteOffset, b.byteOffset + b.length));
  assert.deepEqual(S[0].rows, [["Имя", "Код", "Дата", "Доля"], ["Иван", 5, "2026-12-27", 0.5], ["Айгүл", 7000000000, "2026-01-02", -3.25]]); assert.throws(() => xls(new ArrayBuffer(600))); });
test("ODS на выходе: числа, даты, да/нет и несколько листов читаются обратно", async () => {
  const sheets = [{ name: "Данные", rows: [["Имя", "Сумма", "Дата", "Оплачено"], ["Иван; сын", 1500.5, "2026-12-27", true], ["Айгүл", 0, "2026-01-05 10:05", false]] },
                  { name: "Данные", rows: [["Код"], ["007"]], text: true }];
  const back = await T.ods(await (await T.toOds(sheets)).arrayBuffer());
  assert.equal(back.length, 2); assert.notEqual(back[0].name, back[1].name);
  assert.deepEqual(back[0].rows[1], ["Иван; сын", 1500.5, "2026-12-27", true]);
  assert.deepEqual(back[0].rows[2], ["Айгүл", 0, "2026-01-05 10:05", false]);
  assert.deepEqual(back[1].rows, [["Код"], ["007"]]);
});
