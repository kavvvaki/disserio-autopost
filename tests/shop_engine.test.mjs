import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const S = createRequire(import.meta.url)("../ecosystem/sites/shop/assets/shop-engine.js");
const base = { price: 1000, cost: 300, pack: 20, inbound: 30, commission: 15, acquiring: 1.5, logistics: 60, storage: 10, ads: 5, returns: 0, returnCost: 0, tax: { mode: "revenue", rate: 6 } };

test("юнит-экономика: построчно", () => {
  const u = S.unit(base);
  assert.equal(u.commission, 150); assert.equal(u.acquiring, 15); assert.equal(u.ads, 50); assert.equal(u.tax, 60);
  assert.equal(u.profit, 1000 - 150 - 15 - 50 - 60 - 10 - 350 - 60); // 305
  assert.equal(u.margin, 30.5); assert.equal(u.roi, 87.14);
});
test("возвраты увеличивают логистику на выкупленный товар", () => {
  const u = S.unit({ ...base, returns: 20, returnCost: 50 });
  assert.equal(u.logistics, 75); assert.equal(u.returnsCost, 12.5);
});
test("налог с прибыли и НДС", () => {
  const u = S.unit({ ...base, tax: { mode: "profit", rate: 15 }, vat: 12 });
  assert.equal(u.vat, 107.14); assert.ok(u.tax > 0 && u.tax < 60);
});
test("цена под целевую маржу и запас на рекламу", () => {
  const p = S.priceFor(base, { targetPct: 20 }); assert.ok(p > 0 && p < 1000);
  assert.ok(Math.abs(S.unit({ ...base, price: p }).margin - 20) < 0.1);
  const be = S.priceFor(base, { target: 0 }); assert.ok(Math.abs(S.unit({ ...base, price: be }).profit) < 0.05);
  const m = S.maxAds(base); assert.ok(Math.abs(S.unit({ ...base, ads: m }).profit) < 0.5);
});
test("карточка: заголовок в лимите и стоп-слова", () => {
  assert.equal(S.cardTitle({ type: "Кроссовки", brand: "Nord", model: "Run 2", feature: "беговые", size: "42", color: "чёрные" }, 32), "Кроссовки Nord Run 2 беговые 42");
  const c = S.cardCheck("ЛУЧШИЙ товар 100% оригинал 🔥 HDMI кабель"); assert.deepEqual(c.stop.sort(), ["100%", "лучший", "оригинал"]); assert.ok(c.emoji); assert.deepEqual(c.caps, ["ЛУЧШИЙ"]);
});
test("фид: разбор CSV, проверка, Google/YML/Meta", () => {
  const csv = 'артикул;название;цена;ссылка;фото;бренд;наличие;штрихкод\nA1;Чайник "Лайт";12990;https://s.kz/a1;https://s.kz/a1.jpg;Nord;да;4600000000001\nA1;Без фото;0;s.kz;;;нет;12';
  const items = S.normalize(S.csvParse(csv));
  assert.equal(items[0].title, 'Чайник "Лайт"'); assert.equal(items[0].gtin, "4600000000001");
  const v = S.validate(items); assert.ok(v.some((i) => i.dup)); assert.ok(v.some((i) => i.miss && i.miss.includes("image"))); assert.ok(v.some((i) => i.bad === "gtin"));
  const g = S.google(items.slice(0, 1), { shop: "S", url: "https://s.kz" });
  assert.match(g, /<g:price>12990\.00 KZT<\/g:price>/); assert.match(g, /Чайник &quot;Лайт&quot;/); assert.match(g, /<g:availability>in_stock/);
  const y = S.yml(items.slice(0, 1), { shop: "S" }, new Date("2026-12-19T10:00:00Z")); assert.match(y, /<offer id="A1" available="true">/); assert.match(y, /yml_catalog date="2026-12-19 10:00"/);
  assert.match(S.meta(items.slice(0, 1)), /^id,title,.*\nA1,"Чайник ""Лайт""",/);
});
test("счёт: скидка, НДС сверху и в том числе", () => {
  const rows = [{ name: "Работа", qty: 2, price: 10000 }, { name: "Материал", qty: 3, price: 333.33 }, { name: "", qty: 1, price: 5 }];
  const a = S.invoice(rows, { discount: 10, vat: 12 });
  assert.equal(a.rows.length, 2); assert.equal(a.sub, 2099999); assert.equal(a.discount, 210000); assert.equal(a.vat, 226800); assert.equal(a.total, 2116799);
  const b = S.invoice([{ name: "X", qty: 1, price: 112 }], { vat: 12, vatIncluded: true }); assert.equal(b.vat, 1200); assert.equal(b.total, 11200); assert.equal(b.net, 10000);
});
