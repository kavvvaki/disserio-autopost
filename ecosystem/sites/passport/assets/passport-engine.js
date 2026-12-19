/* passport.disserio.com — CMMS Lite: модель данных, расчёт ТО, заявки, журнал, обмен (JSON/CSV/ICS), паспорт в QR-ссылке.
   Чистые функции; хранение — в интерфейсе (localStorage + IndexedDB). */
(function (root) {
  "use strict";
  const DAY = 864e5;
  const iso = (d) => new Date(d).toISOString().slice(0, 10);
  const addDays = (s, n) => iso(Date.parse(s + "T00:00:00Z") + n * DAY);
  const diffDays = (a, b) => Math.round((Date.parse(a + "T00:00:00Z") - Date.parse(b + "T00:00:00Z")) / DAY);
  const uid = (p = "x") => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const STATUSES = ["ok", "warn", "down", "off"];

  function empty() { return { v: 1, assets: [], events: [], orders: [] }; }
  // следующее ТО и состояние срока
  function due(a, today) {
    if (!a.interval || !a.last) return { next: null, left: null, state: "none" };
    const next = addDays(a.last, +a.interval), left = diffDays(next, today);
    return { next, left, state: left < 0 ? "over" : left <= 7 ? "soon" : "ok" };
  }
  function plan(db, today, horizon = 90) {
    return db.assets.filter((a) => a.status !== "off").map((a) => ({ a, ...due(a, today) })).filter((x) => x.next && x.left <= horizon).sort((x, y) => x.left - y.left);
  }
  function addEvent(db, e) { const ev = { id: uid("e"), date: e.date, assetId: e.assetId, type: e.type || "note", text: e.text || "", by: e.by || "" }; db.events.push(ev);
    if (ev.type === "service") { const a = db.assets.find((x) => x.id === ev.assetId); if (a && (!a.last || ev.date > a.last)) a.last = ev.date; }
    return ev; }
  function addOrder(db, o, today) { const w = { id: uid("w"), assetId: o.assetId, title: o.title, kind: o.kind || "repair", priority: o.priority || "normal", due: o.due || "", status: "open", created: today, closed: "", result: "" }; db.orders.push(w); return w; }
  // закрытие заявки: запись в журнал; плановое ТО сдвигает дату последнего обслуживания; авария снимает статус «стоит»
  function closeOrder(db, id, today, result, by) {
    const w = db.orders.find((x) => x.id === id); if (!w || w.status === "done") return null;
    w.status = "done"; w.closed = today; w.result = result || "";
    addEvent(db, { assetId: w.assetId, date: today, type: w.kind === "service" ? "service" : "repair", text: `${w.title}${result ? " — " + result : ""}`, by });
    const a = db.assets.find((x) => x.id === w.assetId); if (a && a.status === "down" && !db.orders.some((x) => x.assetId === a.id && x.status !== "done" && x.priority === "urgent")) a.status = "ok";
    return w;
  }
  // сводка для таблицы
  function rows(db, today, { q = "", status = "" } = {}) {
    const s = q.trim().toLowerCase();
    return db.assets.filter((a) => (!status || (status === "over" ? due(a, today).state === "over" : a.status === status)) && (!s || [a.inv, a.name, a.place, a.model, a.serial, a.owner].join(" ").toLowerCase().includes(s)))
      .map((a) => ({ a, d: due(a, today), open: db.orders.filter((w) => w.assetId === a.id && w.status !== "done").length }))
      .sort((x, y) => (x.d.left ?? 1e9) - (y.d.left ?? 1e9));
  }
  function stats(db, today) {
    const r = rows(db, today); return { total: r.length, down: r.filter((x) => x.a.status === "down").length, over: r.filter((x) => x.d.state === "over").length, soon: r.filter((x) => x.d.state === "soon").length, open: db.orders.filter((w) => w.status !== "done").length };
  }

  // ---------- обмен ----------
  const CSV_FIELDS = ["inv", "name", "model", "serial", "maker", "year", "place", "owner", "status", "interval", "last", "notes"];
  const csvCell = (v) => { const t = String(v ?? ""); return /[";\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t; };
  function toCsv(db, head) { return "\ufeff" + [head.join(";"), ...db.assets.map((a) => CSV_FIELDS.map((k) => csvCell(a[k])).join(";"))].join("\n"); }
  function parseCsv(text) {
    const rows = []; let row = [], cur = "", q = false; const src = String(text).replace(/^\ufeff/, ""); const first = src.split("\n")[0]; const sep = (first.match(/;/g) || []).length >= (first.match(/,/g) || []).length ? ";" : ",";
    for (let i = 0; i < src.length; i++) { const ch = src[i];
      if (q) { if (ch === '"' && src[i + 1] === '"') { cur += '"'; i++; } else if (ch === '"') q = false; else cur += ch; }
      else if (ch === '"' && cur === "") q = true; else if (ch === sep) { row.push(cur); cur = ""; }
      else if (ch === "\n" || ch === "\r") { if (ch === "\r" && src[i + 1] === "\n") i++; row.push(cur); rows.push(row); row = []; cur = ""; } else cur += ch; }
    if (cur !== "" || row.length) { row.push(cur); rows.push(row); }
    return rows.filter((r) => r.some((c) => c.trim()));
  }
  const ALIAS = { inv: /^(inv|инв|asset|тег)/i, name: /^(name|наим|назв|атау)/i, model: /^(model|модел|тип)/i, serial: /^(serial|s\/?n|зав|сер)/i, maker: /^(maker|manuf|изгот|өндір)/i, year: /^(year|год|жыл)/i,
    place: /^(place|loc|мест|цех|орны)/i, owner: /^(owner|resp|ответ|жауап)/i, status: /^(status|статус|күй)/i, interval: /^(interval|интерв|период|аралы)/i, last: /^(last|послед|соңғы)/i, notes: /^(notes|замет|примеч|ескерт)/i };
  function dateIn(s) { const t = String(s || "").trim(); let m = t.match(/^(\d{4})-(\d{2})-(\d{2})$/); if (m) return t; m = t.match(/^(\d{1,2})[./](\d{1,2})[./](\d{4})$/); return m ? `${m[3]}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}` : ""; }
  function importCsv(db, text) {
    const r = parseCsv(text); if (!r.length) return 0;
    const map = r[0].map((h) => Object.keys(ALIAS).find((k) => ALIAS[k].test(h.trim())) || null); const hasHead = map.filter(Boolean).length >= 2; const cols = hasHead ? map : CSV_FIELDS;
    let n = 0;
    for (const line of hasHead ? r.slice(1) : r) {
      const a = { id: uid("a"), status: "ok" }; cols.forEach((k, i) => { if (k) a[k] = (line[i] || "").trim(); });
      if (!a.name && !a.inv) continue;
      a.interval = a.interval ? Math.max(0, parseInt(a.interval, 10) || 0) : ""; a.last = dateIn(a.last); if (!STATUSES.includes(a.status)) a.status = "ok";
      const same = a.inv && db.assets.find((x) => x.inv && x.inv === a.inv);
      if (same) Object.assign(same, { ...a, id: same.id }); else db.assets.push(a); n++;
    }
    return n;
  }
  function ics(db, today, title) {
    const L = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//DISSERIO//Passport//RU", "CALSCALE:GREGORIAN"];
    const esc = (s) => String(s).replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
    for (const x of plan(db, today, 3650)) L.push("BEGIN:VEVENT", `UID:${x.a.id}-${x.next}@passport.disserio.com`, `DTSTAMP:${today.replace(/-/g, "")}T000000Z`, `DTSTART;VALUE=DATE:${x.next.replace(/-/g, "")}`, `SUMMARY:${esc(`${title}: ${x.a.inv ? x.a.inv + " " : ""}${x.a.name}`)}`, `DESCRIPTION:${esc(x.a.place || "")}`, "END:VEVENT");
    L.push("END:VCALENDAR"); return L.join("\r\n") + "\r\n";
  }
  function validBackup(o) { return o && Array.isArray(o.assets) && Array.isArray(o.events) && Array.isArray(o.orders); }

  // ---------- паспорт в ссылке: данные во фрагменте после #, сервер их не получает ----------
  const b64e = (s) => { const b = typeof TextEncoder !== "undefined" ? new TextEncoder().encode(s) : Buffer.from(s); let bin = ""; b.forEach((x) => (bin += String.fromCharCode(x))); return (typeof btoa !== "undefined" ? btoa(bin) : Buffer.from(bin, "binary").toString("base64")).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); };
  const b64d = (s) => { const t = s.replace(/-/g, "+").replace(/_/g, "/"); const bin = typeof atob !== "undefined" ? atob(t) : Buffer.from(t, "base64").toString("binary"); const u = Uint8Array.from(bin, (c) => c.charCodeAt(0)); return new TextDecoder().decode(u); };
  function packCard(db, a, maxLen = 1400) {
    const ev = db.events.filter((e) => e.assetId === a.id).sort((x, y) => (y.date > x.date ? 1 : -1));
    const base = { n: a.name, i: a.inv, m: a.model, s: a.serial, k: a.maker, y: a.year, p: a.place, o: a.owner, st: a.status, iv: a.interval, l: a.last };
    Object.keys(base).forEach((k) => (base[k] === "" || base[k] == null) && delete base[k]);
    let take = Math.min(5, ev.length), out;
    do { out = b64e(JSON.stringify({ ...base, e: ev.slice(0, take).map((e) => [e.date, e.type[0], e.text.slice(0, 90)]) })); take--; } while (out.length > maxLen && take >= 0);
    return out;
  }
  function unpackCard(s) { try { const o = JSON.parse(b64d(s)); return { name: o.n, inv: o.i, model: o.m, serial: o.s, maker: o.k, year: o.y, place: o.p, owner: o.o, status: o.st, interval: o.iv, last: o.l, events: (o.e || []).map(([date, t, text]) => ({ date, type: { s: "service", r: "repair", i: "inspection", n: "note" }[t] || "note", text })) }; } catch { return null; } }

  const api = { iso, addDays, diffDays, uid, STATUSES, empty, due, plan, addEvent, addOrder, closeOrder, rows, stats, CSV_FIELDS, toCsv, parseCsv, importCsv, ics, validBackup, packCard, unpackCard };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.PassportEngine = api;
})(typeof window !== "undefined" ? window : globalThis);
