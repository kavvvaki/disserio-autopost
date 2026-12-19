/* shop.disserio.com — юнит-экономика товара, карточка товара, конвертер фидов. Чистые функции (браузер и Node).
   Ставки площадок не зашиты: их вводит продавец (они меняются и зависят от категории). */
(function (root) {
  "use strict";
  const n = (v) => { const x = parseFloat(String(v ?? "").replace(/\s/g, "").replace(",", ".")); return Number.isFinite(x) ? x : 0; };
  const r2 = (x) => Math.round(x * 100) / 100;

  // ---------- юнит-экономика ----------
  // p: price, cost, pack, inbound (доставка до склада, за шт.), commission %, acquiring %, logistics, storage, ads %, returns % (доля возвратов),
  //    returnCost (обратная логистика за возврат), tax: {mode: "revenue"|"profit"|"none", rate %}, vat % (выделяется из цены, если плательщик)
  function unit(p) {
    const price = n(p.price), cost = n(p.cost) + n(p.pack) + n(p.inbound);
    const commission = price * n(p.commission) / 100, acquiring = price * n(p.acquiring) / 100, ads = price * n(p.ads) / 100;
    const ret = Math.min(Math.max(n(p.returns), 0), 99) / 100;
    // с учётом возвратов: выручка только с выкупленных, логистика туда — на все отправки, обратно — на возвраты
    const buyout = 1 - ret;
    const logistics = n(p.logistics) / (buyout || 1), returnsCost = n(p.returnCost) * ret / (buyout || 1);
    const storage = n(p.storage);
    const vat = n(p.vat) > 0 ? price * n(p.vat) / (100 + n(p.vat)) : 0;
    const before = price - commission - acquiring - ads - logistics - returnsCost - storage - cost - vat;
    const tm = (p.tax && p.tax.mode) || "none", tr = n(p.tax && p.tax.rate) / 100;
    const tax = tm === "revenue" ? (price - vat) * tr : tm === "profit" ? Math.max(0, before) * tr : 0;
    const profit = before - tax;
    const lines = { price, commission, acquiring, ads, logistics, returnsCost, storage, cost, vat, tax };
    for (const k in lines) lines[k] = r2(lines[k]);
    return { ...lines, profit: r2(profit), margin: price ? r2(profit / price * 100) : 0, roi: cost ? r2(profit / cost * 100) : 0, fees: r2(commission + acquiring + ads + logistics + returnsCost + storage) };
  }
  // цена, при которой прибыль = target (руб.) или маржа = targetPct (%) — бинарный поиск (налог может быть нелинейным)
  function priceFor(p, { target = 0, targetPct = null } = {}) {
    let lo = 0, hi = Math.max(1, n(p.cost) * 50 + n(p.logistics) * 50 + 1000);
    const f = (x) => { const u = unit({ ...p, price: x }); return targetPct !== null ? u.profit - x * targetPct / 100 : u.profit - target; };
    if (f(hi) < 0) return null;
    for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; f(m) >= 0 ? (hi = m) : (lo = m); }
    return Math.ceil(hi * 100) / 100;
  }
  // сколько % от цены можно отдать на рекламу, чтобы остаться в нуле
  function maxAds(p) {
    const u0 = unit({ ...p, ads: 0 }); if (!n(p.price)) return 0;
    let lo = 0, hi = 100; if (u0.profit <= 0) return 0;
    for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; unit({ ...p, ads: m }).profit >= 0 ? (lo = m) : (hi = m); }
    return r2(lo);
  }

  // ---------- карточка товара ----------
  const STOP = { ru: ["лучший", "лучшая", "лучшее", "№1", "номер один", "самый дешёвый", "дешевле всех", "оригинал", "100%", "гарантия качества", "хит продаж", "скидка", "акция", "бесплатно", "топ"], en: ["best", "#1", "number one", "cheapest", "100%", "guaranteed", "sale", "free", "top", "original"], kk: ["ең жақсы", "№1", "ең арзан", "100%", "тегін", "жеңілдік"] };
  function cardTitle(f, limit) {
    const parts = [f.type, f.brand, f.model, f.feature, f.size, f.color].map((x) => String(x || "").trim()).filter(Boolean);
    let t = parts.join(" ").replace(/\s+/g, " ");
    if (limit && t.length > limit) { const words = []; for (const p of parts) { const c = [...words, p].join(" "); if (c.length <= limit) words.push(p); } t = words.join(" ") || t.slice(0, limit); }
    return t;
  }
  function cardCheck(text, lang = "ru") {
    const low = " " + String(text).toLowerCase() + " ";
    const stop = (STOP[lang] || STOP.ru).filter((w) => new RegExp(`(^|[^\\p{L}\\d])${w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}($|[^\\p{L}\\d])`, "iu").test(low));
    const caps = (String(text).match(/(?<![\p{L}])[A-ZА-ЯЁ]{5,}(?![\p{L}])/gu) || []).filter((w) => !/^(USB|HDMI|LED|IPS|AMOLED|NFC|WIFI|GPS)$/.test(w));
    const emoji = /\p{Extended_Pictographic}/u.test(text);
    const repeats = Object.entries((String(text).toLowerCase().match(/[\p{L}]{4,}/gu) || []).reduce((m, w) => ((m[w] = (m[w] || 0) + 1), m), {})).filter(([, c]) => c >= 4).map(([w]) => w);
    return { stop, caps, emoji, repeats };
  }

  // ---------- фиды ----------
  function csvParse(text) {
    const sep = (() => { const l = text.split("\n")[0]; return [";", "\t", ","].sort((a, b) => l.split(b).length - l.split(a).length)[0]; })();
    const rows = []; let row = [], f = "", q = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (q) { if (c === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
      else if (c === '"' && f === "") q = true; else if (c === sep) { row.push(f); f = ""; } else if (c === "\n" || c === "\r") { if (c === "\r" && text[i + 1] === "\n") i++; row.push(f); rows.push(row); row = []; f = ""; } else f += c;
    }
    if (f !== "" || row.length) { row.push(f); rows.push(row); }
    const [h, ...b] = rows.filter((r) => r.some((x) => x.trim()));
    if (!h) return [];
    const keys = h.map((k) => k.trim().toLowerCase().replace(/\s+/g, "_"));
    return b.map((r) => Object.fromEntries(keys.map((k, i) => [k, (r[i] ?? "").trim()])));
  }
  const ALIAS = { id: ["id", "sku", "артикул", "offer_id"], title: ["title", "name", "название", "наименование"], description: ["description", "описание"], price: ["price", "цена"], currency: ["currency", "валюта", "currencyid"],
    link: ["link", "url", "ссылка"], image: ["image_link", "image", "picture", "картинка", "фото"], availability: ["availability", "наличие", "available"], brand: ["brand", "бренд", "vendor", "производитель"],
    gtin: ["gtin", "barcode", "штрихкод", "ean"], condition: ["condition", "состояние"], category: ["category", "категория", "google_product_category"], old_price: ["old_price", "oldprice", "sale_price_old", "старая_цена"] };
  function normalize(rows) {
    return rows.map((r) => { const o = {}; for (const [k, al] of Object.entries(ALIAS)) { const hit = al.find((a) => r[a] !== undefined && r[a] !== ""); o[k] = hit ? r[hit] : ""; } return o; });
  }
  const isIn = (v) => !/^(0|нет|no|false|out_of_stock|out of stock|нет в наличии)$/i.test(String(v || "").trim());
  function validate(items) {
    const issues = [];
    items.forEach((it, i) => {
      const miss = ["id", "title", "price", "link", "image"].filter((k) => !it[k]);
      if (miss.length) issues.push({ row: i + 2, miss });
      if (it.price && !(n(it.price) > 0)) issues.push({ row: i + 2, bad: "price" });
      for (const k of ["link", "image"]) if (it[k] && !/^https?:\/\//i.test(it[k])) issues.push({ row: i + 2, bad: k });
      if (it.gtin && !/^\d{8,14}$/.test(it.gtin)) issues.push({ row: i + 2, bad: "gtin" });
    });
    const ids = items.map((i) => i.id).filter(Boolean); const dup = ids.filter((x, i) => ids.indexOf(x) !== i);
    if (dup.length) issues.push({ dup: [...new Set(dup)] });
    return issues;
  }
  const x = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
  function google(items, o = {}) {
    const cur = o.currency || "KZT";
    const body = items.map((it) => {
      const tags = [["g:id", it.id], ["title", it.title], ["description", it.description || it.title], ["link", it.link], ["g:image_link", it.image], ["g:availability", isIn(it.availability) ? "in_stock" : "out_of_stock"],
        ["g:price", `${n(it.price).toFixed(2)} ${it.currency || cur}`], ["g:condition", it.condition || "new"], ["g:brand", it.brand], ["g:gtin", it.gtin], ["g:google_product_category", it.category]];
      if (!it.gtin) tags.push(["g:identifier_exists", it.brand ? "" : "no"]);
      return "    <item>\n" + tags.filter(([, v]) => v !== "" && v !== undefined).map(([k, v]) => `      <${k}>${x(v)}</${k}>`).join("\n") + "\n    </item>";
    }).join("\n");
    return `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">\n  <channel>\n    <title>${x(o.shop || "Shop")}</title>\n    <link>${x(o.url || "")}</link>\n    <description>${x(o.shop || "Shop")}</description>\n${body}\n  </channel>\n</rss>\n`;
  }
  function yml(items, o = {}, now = new Date()) {
    const cur = o.currency || "KZT";
    const cats = [...new Set(items.map((i) => i.category || "Товары"))];
    const date = now.toISOString().slice(0, 16).replace("T", " ");
    const offers = items.map((it) => `      <offer id="${x(it.id)}" available="${isIn(it.availability)}">\n` + [["url", it.link], ["price", n(it.price)], ["oldprice", it.old_price ? n(it.old_price) : ""], ["currencyId", it.currency || cur], ["categoryId", cats.indexOf(it.category || "Товары") + 1], ["picture", it.image], ["name", it.title], ["vendor", it.brand], ["description", it.description], ["barcode", it.gtin]]
      .filter(([, v]) => v !== "" && v !== undefined).map(([k, v]) => `        <${k}>${x(v)}</${k}>`).join("\n") + "\n      </offer>").join("\n");
    return `<?xml version="1.0" encoding="UTF-8"?>\n<yml_catalog date="${date}">\n  <shop>\n    <name>${x(o.shop || "Shop")}</name>\n    <company>${x(o.company || o.shop || "Shop")}</company>\n    <url>${x(o.url || "")}</url>\n    <currencies><currency id="${x(cur)}" rate="1"/></currencies>\n    <categories>\n${cats.map((c, i) => `      <category id="${i + 1}">${x(c)}</category>`).join("\n")}\n    </categories>\n    <offers>\n${offers}\n    </offers>\n  </shop>\n</yml_catalog>\n`;
  }
  function meta(items, o = {}) {
    const cur = o.currency || "KZT";
    const cols = ["id", "title", "description", "availability", "condition", "price", "link", "image_link", "brand"];
    const cell = (v) => { const s = String(v ?? ""); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
    return [cols.join(","), ...items.map((it) => [it.id, it.title, it.description || it.title, isIn(it.availability) ? "in stock" : "out of stock", it.condition || "new", `${n(it.price).toFixed(2)} ${it.currency || cur}`, it.link, it.image, it.brand].map(cell).join(","))].join("\n") + "\n";
  }

  // ---------- счёт / КП (в копейках, без ошибок округления) ----------
  function invoice(rows, { discount = 0, vat = 0, vatIncluded = false } = {}) {
    const c = (x) => Math.round(x * 100);
    const L = rows.map((r) => ({ ...r, qty: n(r.qty), price: n(r.price) })).filter((r) => String(r.name || "").trim() && r.qty > 0 && r.price >= 0).map((r) => ({ ...r, sum: c(r.qty * r.price) }));
    const sub = L.reduce((a, r) => a + r.sum, 0), dsc = Math.round(sub * Math.min(Math.max(n(discount), 0), 100) / 100), after = sub - dsc, v = Math.min(Math.max(n(vat), 0), 100);
    const vatSum = vatIncluded ? Math.round(after * v / (100 + v)) : Math.round(after * v / 100);
    const total = vatIncluded ? after : after + vatSum;
    return { rows: L, sub, discount: dsc, net: vatIncluded ? after - vatSum : after, vat: vatSum, total };
  }

  const api = { invoice, n, unit, priceFor, maxAds, cardTitle, cardCheck, csvParse, normalize, validate, google, yml, meta };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.ShopEngine = api;
})(typeof window !== "undefined" ? window : globalThis);
