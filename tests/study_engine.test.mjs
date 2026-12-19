import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const S = createRequire(import.meta.url)("../ecosystem/sites/study/assets/study-engine.js");

const art = { type: "article", authors: S.parseNames("Иванов Иван Петрович\nПетров П. С."), title: "Цифровое планирование закупок", journal: "Вестник науки", year: "2021", volume: "5", issue: "2", pages: "10-20", doi: "10.1234/abc" };
test("ГОСТ: статья, 2 автора", () => {
  assert.equal(S.gost(art), "Иванов, И. П. Цифровое планирование закупок / И. П. Иванов, П. С. Петров // Вестник науки. – 2021. – Т. 5, № 2. – С. 10–20. – DOI 10.1234/abc.");
});
test("ГОСТ: 5 авторов — под заглавием, первые три [и др.]", () => {
  const r = { ...art, authors: S.parseNames("А А;Б Б;В В;Г Г;Д Д") };
  assert.match(S.gost(r), /^Цифровое планирование закупок \/ А\. А, Б\. Б, В\. В \[и др\.\]/);
});
test("ГОСТ: иностранная статья — Vol./No./P.", () => {
  const r = { type: "article", authors: [{ family: "Smith", given: "John Albert" }], title: "Deep learning", journal: "Nature", year: "2015", volume: "521", issue: "7553", pages: "436-444" };
  assert.equal(S.gost(r), "Smith, J. A. Deep learning / J. A. Smith // Nature. – 2015. – Vol. 521, No. 7553. – P. 436–444.");
});
test("ГОСТ: книга и сайт", () => {
  const b = { type: "book", authors: S.parseNames("Сидоров Сергей"), title: "Логистика", city: "Москва", publisher: "Юрайт", year: "2020", pages: "320" };
  assert.equal(S.gost(b), "Сидоров, С. Логистика / С. Сидоров. – Москва : Юрайт, 2020. – 320 с.");
  const w = { type: "web", authors: [], title: "Росстат", site: "Росстат", url: "https://rosstat.gov.ru", accessed: "2026-12-19" };
  assert.equal(S.gost(w), "Росстат : сайт. – URL: https://rosstat.gov.ru (дата обращения: 19.12.2026). – Текст : электронный.");
});
test("APA 7: статья с DOI и курсивом", () => {
  const r = { type: "article", authors: [{ family: "Smith", given: "John" }, { family: "Doe", given: "Jane M." }], title: "Deep learning", journal: "Nature", year: "2015", volume: "521", issue: "7553", pages: "436-444", doi: "10.1038/nature14539" };
  assert.equal(S.apa(r), "Smith, J., & Doe, J. M. (2015). Deep learning. *Nature*, *521*(7553), 436–444. https://doi.org/10.1038/nature14539");
  assert.equal(S.plain(S.apa(r)).includes("*"), false);
  assert.match(S.html(S.apa(r)), /<i>Nature<\/i>/);
});
test("MLA 9: статья и et al.", () => {
  const r = { type: "article", authors: [{ family: "Smith", given: "John" }, { family: "Doe", given: "Jane" }, { family: "Roe", given: "R" }], title: "Deep learning", journal: "Nature", year: "2015", volume: "521", issue: "7553", pages: "436-444" };
  assert.equal(S.mla(r), "Smith, John, et al. “Deep learning.” *Nature*, vol. 521, no. 7553, 2015, pp. 436–444.");
});
test("распознавание ввода", () => {
  assert.deepEqual(S.detect("https://doi.org/10.1038/nature14539"), { kind: "doi", value: "10.1038/nature14539" });
  assert.equal(S.detect("978-5-534-00000-0").kind, "isbn");
  assert.equal(S.detect("habr.com/ru/articles/1/").kind, "url");
  assert.ok(S.isbnValid("9780306406157")); assert.ok(!S.isbnValid("9780306406158"));
});
test("Crossref → запись", () => {
  const m = { message: { type: "journal-article", title: ["Deep <i>learning</i>"], author: [{ given: "Yann", family: "LeCun" }], "container-title": ["Nature"], volume: "521", issue: "7553", page: "436-444", issued: { "date-parts": [[2015, 5]] }, DOI: "10.1038/nature14539" } };
  const r = S.fromCrossref(m);
  assert.equal(r.type, "article"); assert.equal(r.title, "Deep learning"); assert.equal(r.year, "2015"); assert.equal(r.authors[0].family, "LeCun");
});
test("сортировка ГОСТ: кириллица перед латиницей", () => {
  const L = [{ title: "b", authors: [{ family: "Smith", given: "" }] }, { title: "a", authors: [{ family: "Яковлев", given: "" }] }, { title: "c", authors: [{ family: "Агеев", given: "" }] }];
  assert.deepEqual(S.sortList(L, "gost").map((x) => x.authors[0].family), ["Агеев", "Яковлев", "Smith"]);
});
test("статистика: t-критерий Уэлча и корреляция", () => {
  const r = S.ttest("welch", [1, 2, 3, 4, 5], [2, 4, 6, 8, 10]);
  assert.ok(Math.abs(r.t - -1.8974) < 1e-3); assert.ok(Math.abs(r.p - 0.1080) < 2e-3);
  const c = S.ttest("corr", [1, 2, 3, 4], [2, 4, 6, 8.1]); assert.ok(c.r > 0.999);
  const d = S.describe([1, 2, 3, 4]); assert.equal(d.median, 2.5);
});
test("карточки: разбор и повтор по Лейтнеру", () => {
  const deck = S.parseDeck("Столица Франции ; Париж\nH2O — вода\nпусто");
  assert.equal(deck.length, 2);
  const now = 1e12; const g = S.grade(deck[0], true, now); assert.equal(g.box, 1); assert.equal(g.due, now + 864e5);
  assert.equal(S.grade(g, false, now).box, 0);
  assert.equal(S.dueCards([g, deck[1]], now).length, 1);
});
