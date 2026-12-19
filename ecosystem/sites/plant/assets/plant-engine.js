/* plant.disserio.com — расчёты и данные для шильдиков. Чистые функции (браузер и Node).
   Все расчёты ориентировочные: не заменяют проект и проверку по нормам. */
(function (root) {
  "use strict";
  const S3 = Math.sqrt(3);
  const fin = (x) => typeof x === "number" && isFinite(x);
  // закон Ома: любые две величины из U, I, R, P
  function ohm({ U = null, I = null, R = null, P = null }) {
    const given = [U, I, R, P].filter((x) => x !== null && x !== "" && fin(+x)).length;
    if (given !== 2) return { error: given > 2 ? "many" : "few" };
    let u = U, i = I, r = R, p = P;
    if (u !== null && i !== null) { r = u / i; p = u * i; }
    else if (u !== null && r !== null) { i = u / r; p = u * u / r; }
    else if (u !== null && p !== null) { i = p / u; r = u * u / p; }
    else if (i !== null && r !== null) { u = i * r; p = i * i * r; }
    else if (i !== null && p !== null) { u = p / i; r = p / (i * i); }
    else { u = Math.sqrt(p * r); i = Math.sqrt(p / r); }
    if (![u, i, r, p].every(fin)) return { error: "zero" };
    return { U: u, I: i, R: r, P: p };
  }
  // трёхфазная сеть: активная, полная, реактивная мощность
  function threePhase(U, I, cos) { const S = S3 * U * I, P = S * cos, Q = S * Math.sqrt(Math.max(0, 1 - cos * cos)); return { P, S, Q }; }
  // номинальный ток двигателя: I = P / (√3 · U · cosφ · η)
  function motorCurrent(kW, U, cos, eff) { return kW * 1000 / (S3 * U * cos * eff); }
  // падение напряжения в кабеле, только активное сопротивление; ρ при 20 °C
  const RHO = { cu: 0.0175, al: 0.028 };
  function voltageDrop({ phases = 3, U, I, L, S, mat = "cu", cos = 1 }) {
    const r = RHO[mat] * L / S; const dU = (phases === 3 ? S3 : 2) * I * r * cos;
    return { dU, pct: dU / U * 100, R: r };
  }
  // труба: скорость по расходу и диаметр под скорость
  const area = (dmm) => Math.PI * Math.pow(dmm / 1000, 2) / 4;
  const velocity = (Qm3h, dmm) => Qm3h / 3600 / area(dmm);
  const diameterFor = (Qm3h, v) => Math.sqrt(4 * (Qm3h / 3600) / (Math.PI * v)) * 1000;
  // единицы
  const UNITS = {
    length: { m: 1, mm: 0.001, cm: 0.01, km: 1000, in: 0.0254, ft: 0.3048 },
    pressure: { Pa: 1, kPa: 1000, MPa: 1e6, bar: 1e5, atm: 101325, "kgf/cm²": 98066.5, psi: 6894.757293168, mmHg: 133.322387415, "mm H₂O": 9.80665 },
    power: { W: 1, kW: 1000, "hp (metric)": 735.49875, "hp (mech.)": 745.69987, "kcal/h": 1.163 },
    flow: { "m³/h": 1 / 3600, "l/s": 0.001, "l/min": 1 / 60000, "m³/s": 1, "US gpm": 0.0000630901964 },
    torque: { "N·m": 1, "kgf·m": 9.80665, "lbf·ft": 1.3558179483 },
    temperature: { "°C": "C", "°F": "F", K: "K" },
  };
  function convert(cat, x, a, b) {
    if (cat === "temperature") { const k = a === "°C" ? x + 273.15 : a === "°F" ? (x - 32) * 5 / 9 + 273.15 : x; return b === "°C" ? k - 273.15 : b === "°F" ? (k - 273.15) * 9 / 5 + 32 : k; }
    const u = UNITS[cat]; return x * u[a] / u[b];
  }

  // ---------- шильдики ----------
  const FIELDS = ["name", "inv", "model", "serial", "maker", "year", "place", "owner", "next", "url"];
  function parseCsv(text) {
    const rows = []; let row = [], cur = "", q = false; const src = String(text).replace(/^\ufeff/, "");
    const sep = (src.split("\n")[0].match(/;/g) || []).length >= (src.split("\n")[0].match(/,/g) || []).length ? ";" : ",";
    for (let i = 0; i < src.length; i++) {
      const ch = src[i];
      if (q) { if (ch === '"' && src[i + 1] === '"') { cur += '"'; i++; } else if (ch === '"') q = false; else cur += ch; }
      else if (ch === '"' && cur === "") q = true;
      else if (ch === sep) { row.push(cur); cur = ""; }
      else if (ch === "\n" || ch === "\r") { if (ch === "\r" && src[i + 1] === "\n") i++; row.push(cur); rows.push(row); row = []; cur = ""; }
      else cur += ch;
    }
    if (cur !== "" || row.length) { row.push(cur); rows.push(row); }
    return rows.filter((r) => r.some((c) => c.trim()));
  }
  // первая строка — заголовки: распознаём по смыслу на RU/EN/KK
  const ALIASES = { name: /^(name|наим|назв|оборуд|атау)/i, inv: /^(inv|инв|asset|тег|tag)/i, model: /^(model|модел|тип)/i, serial: /^(serial|s\/?n|зав|сер)/i, maker: /^(maker|manuf|изгот|производ|өндір)/i,
    year: /^(year|год|жыл)/i, place: /^(place|loc|мест|цех|участ|орны)/i, owner: /^(owner|resp|ответ|жауап)/i, next: /^(next|след|то\b|сервис|келес)/i, url: /^(url|link|ссылк|сілт)/i };
  function rowsToItems(rows) {
    if (!rows.length) return [];
    const head = rows[0].map((h) => Object.keys(ALIASES).find((k) => ALIASES[k].test(h.trim())) || null);
    const hasHead = head.filter(Boolean).length >= 2; const map = hasHead ? head : FIELDS;
    return (hasHead ? rows.slice(1) : rows).map((r) => { const o = {}; map.forEach((k, i) => { if (k) o[k] = (r[i] || "").trim(); }); return o; }).filter((o) => o.name || o.inv);
  }
  // что кодируется в QR: ссылка, если она есть, иначе короткая текстовая карточка
  function qrPayload(o, labels) {
    if (o.url && /^https?:\/\//i.test(o.url)) return o.url.trim();
    return FIELDS.filter((k) => k !== "url" && o[k]).map((k) => `${labels[k] || k}: ${o[k]}`).join("\n");
  }
  // QR в SVG по матрице модулей (qrcode-generator, MIT)
  function qrSvg(qrcode, text, { ecc = "M", margin = 2, x = 0, y = 0, size = 100 } = {}) {
    const q = qrcode(0, ecc); q.addData(text); q.make();
    const n = q.getModuleCount(), cell = size / (n + margin * 2); let d = "";
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) d += `M${(x + (c + margin) * cell).toFixed(3)} ${(y + (r + margin) * cell).toFixed(3)}h${cell.toFixed(3)}v${cell.toFixed(3)}h-${cell.toFixed(3)}z`;
    return { path: d, modules: n };
  }

  const api = { ohm, threePhase, motorCurrent, voltageDrop, RHO, velocity, diameterFor, UNITS, convert, FIELDS, parseCsv, rowsToItems, qrPayload, qrSvg };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.PlantEngine = api;
})(typeof window !== "undefined" ? window : globalThis);
