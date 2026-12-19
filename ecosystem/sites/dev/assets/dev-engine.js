/* dev.disserio.com — преобразования для разработчиков. Чистые функции, работают в браузере и в Node (тесты).
   Внешние библиотеки (js-yaml, sql-formatter) подставляются снаружи: root.jsyaml, root.sqlFormatter. */
(function (root) {
  "use strict";
  const enc = new TextEncoder(), dec = new TextDecoder();
  const ok = (out, info) => ({ out, info: info || "" });
  const fail = (error, at) => ({ out: "", error, at });

  // ---------- JSON ----------
  function jsonPos(src, msg) {
    const m = /position (\d+)/i.exec(msg) || /at (\d+)/.exec(msg); if (!m) { const lc = /line (\d+) column (\d+)/i.exec(msg); return lc ? { line: +lc[1], col: +lc[2] } : null; }
    const pos = +m[1], before = src.slice(0, pos), line = before.split("\n").length, col = pos - before.lastIndexOf("\n");
    return { line, col };
  }
  function parseJSON(src) {
    try { return { v: JSON.parse(src) }; } catch (e) { return { e: e.message, at: jsonPos(src, e.message) }; }
  }
  const sortKeys = (v) => (Array.isArray(v) ? v.map(sortKeys) : v && typeof v === "object" ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, sortKeys(v[k])])) : v);
  function json(src, o = {}) {
    if (!src.trim()) return ok("");
    const p = parseJSON(src); if (p.e) return fail(p.e, p.at);
    const v = o.sort ? sortKeys(p.v) : p.v;
    return ok(o.minify ? JSON.stringify(v) : JSON.stringify(v, null, o.indent === "tab" ? "\t" : +(o.indent || 2)), `${new Blob([src]).size} → ${new Blob([JSON.stringify(v)]).size} B`);
  }
  function json2yaml(src) {
    if (!src.trim()) return ok(""); const p = parseJSON(src); if (p.e) return fail(p.e, p.at);
    return ok(root.jsyaml.dump(p.v, { lineWidth: 120, noRefs: true }));
  }
  function yaml2json(src) {
    if (!src.trim()) return ok("");
    try { return ok(JSON.stringify(root.jsyaml.load(src), null, 2)); } catch (e) { return fail(e.reason || e.message, e.mark ? { line: e.mark.line + 1, col: e.mark.column + 1 } : null); }
  }
  // CSV (RFC 4180)
  function csvParse(text, sep) {
    const rows = []; let row = [], f = "", q = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (q) { if (c === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
      else if (c === '"') q = true; else if (c === sep) { row.push(f); f = ""; } else if (c === "\n" || c === "\r") { if (c === "\r" && text[i + 1] === "\n") i++; row.push(f); rows.push(row); row = []; f = ""; } else f += c;
    }
    if (f !== "" || row.length) { row.push(f); rows.push(row); }
    return rows.filter((r) => r.length > 1 || r[0] !== "");
  }
  const guessSep = (t) => { const l = t.split("\n")[0]; return [";", "\t", ","].sort((a, b) => l.split(b).length - l.split(a).length)[0]; };
  function csv2json(src) {
    if (!src.trim()) return ok(""); const rows = csvParse(src, guessSep(src)); const [h, ...b] = rows;
    if (!h) return ok("[]");
    return ok(JSON.stringify(b.map((r) => Object.fromEntries(h.map((k, i) => [k, r[i] ?? ""]))), null, 2), `${b.length} × ${h.length}`);
  }
  function json2csv(src) {
    if (!src.trim()) return ok(""); const p = parseJSON(src); if (p.e) return fail(p.e, p.at);
    const arr = Array.isArray(p.v) ? p.v : [p.v]; if (!arr.every((x) => x && typeof x === "object" && !Array.isArray(x))) return fail("array-of-objects");
    const keys = [...new Set(arr.flatMap(Object.keys))];
    const cell = (v) => { const s = v === null || v === undefined ? "" : typeof v === "object" ? JSON.stringify(v) : String(v); return /[",\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
    return ok([keys.map(cell).join(","), ...arr.map((r) => keys.map((k) => cell(r[k])).join(","))].join("\n"), `${arr.length} × ${keys.length}`);
  }

  // ---------- кодирование ----------
  const b64e = (s) => { let bin = ""; for (const b of enc.encode(s)) bin += String.fromCharCode(b); return btoa(bin); };
  function base64(src, o = {}) {
    if (o.mode === "decode") {
      try { const t = src.trim().replace(/-/g, "+").replace(/_/g, "/").replace(/\s/g, ""); const pad = t + "=".repeat((4 - (t.length % 4)) % 4); const bin = atob(pad); return ok(dec.decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)))); }
      catch { return fail("base64"); }
    }
    const r = b64e(src); return ok(o.url ? r.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "") : r);
  }
  function url(src, o = {}) {
    if (o.mode === "decode") { try { return ok(decodeURIComponent(src.replace(/\+/g, " "))); } catch { return fail("uri"); } }
    if (o.mode === "parse") {
      try { const u = new URL(src.trim()); const lines = [["protocol", u.protocol], ["host", u.host], ["path", u.pathname], ["hash", u.hash]].filter((x) => x[1]).map(([k, v]) => `${k.padEnd(9)} ${v}`);
        for (const [k, v] of u.searchParams) lines.push(`?${k.padEnd(8)} ${v}`); return ok(lines.join("\n")); } catch { return fail("url"); }
    }
    return ok(encodeURIComponent(src));
  }
  function jwt(src) {
    const t = src.trim(); if (!t) return ok("");
    const parts = t.split("."); if (parts.length < 2) return fail("jwt");
    const d = (p) => { const r = base64(p, { mode: "decode" }); if (r.error) throw 0; return JSON.parse(r.out); };
    try {
      const h = d(parts[0]), p = d(parts[1]);
      const now = Date.now() / 1000, notes = [];
      for (const k of ["iat", "nbf", "exp"]) if (typeof p[k] === "number") notes.push(`${k}: ${new Date(p[k] * 1000).toISOString()}`);
      const exp = typeof p.exp === "number" ? (p.exp < now ? "expired" : "valid") : "noexp";
      return { out: `// header\n${JSON.stringify(h, null, 2)}\n\n// payload\n${JSON.stringify(p, null, 2)}${notes.length ? "\n\n// " + notes.join("\n// ") : ""}`, info: exp, alg: h.alg };
    } catch { return fail("jwt"); }
  }
  async function hash(src, o = {}) {
    const alg = o.alg || "SHA-256"; const buf = await (root.crypto || require("crypto").webcrypto).subtle.digest(alg, enc.encode(src));
    const bytes = new Uint8Array(buf); return ok(o.b64 ? btoa(String.fromCharCode(...bytes)) : [...bytes].map((b) => b.toString(16).padStart(2, "0")).join(""), alg);
  }

  // ---------- regex ----------
  function regex(src, o = {}) {
    if (!o.pattern) return { out: "", matches: [] };
    let re; try { re = new RegExp(o.pattern, (o.flags || "g").includes("g") ? o.flags || "g" : (o.flags || "") + "g"); } catch (e) { return fail(e.message); }
    const matches = []; let m, guard = 0;
    while ((m = re.exec(src)) && guard++ < 5000) { matches.push({ i: m.index, s: m[0], g: m.slice(1), n: m.groups || null }); if (m[0] === "") re.lastIndex++; }
    const out = matches.map((x, k) => `${k + 1}. [${x.i}] ${JSON.stringify(x.s)}${x.g.length ? "  " + x.g.map((g, j) => `$${j + 1}=${JSON.stringify(g ?? null)}`).join(" ") : ""}`).join("\n");
    const rep = typeof o.replace === "string" && o.replace !== "" ? src.replace(new RegExp(re.source, re.flags), o.replace) : null;
    return { out: rep !== null ? rep : out, matches, info: String(matches.length) };
  }

  // ---------- время ----------
  function unixtime(src, o = {}) {
    const t = src.trim(); if (!t) return ok(String(Math.floor(Date.now() / 1000)), "now");
    let d;
    if (/^-?\d{1,13}(\.\d+)?$/.test(t)) { const n = +t; d = new Date(Math.abs(n) > 1e11 ? n : n * 1000); }
    else d = new Date(t);
    if (isNaN(d)) return fail("date");
    const tz = o.tz || Intl.DateTimeFormat().resolvedOptions().timeZone;
    const local = new Intl.DateTimeFormat("sv-SE", { timeZone: tz, dateStyle: "short", timeStyle: "medium" }).format(d);
    return ok([`unix      ${Math.floor(d / 1000)}`, `unix ms   ${+d}`, `ISO 8601  ${d.toISOString()}`, `UTC       ${d.toUTCString()}`, `${tz.padEnd(9)} ${local}`].join("\n"));
  }
  function uuid(src, o = {}) {
    const n = Math.min(1000, Math.max(1, +o.count || 5)), c = root.crypto || require("crypto").webcrypto, out = [];
    for (let i = 0; i < n; i++) {
      if (o.v === 7) { const b = c.getRandomValues(new Uint8Array(16)); let ts = Date.now(); for (let k = 5; k >= 0; k--) { b[k] = ts & 255; ts = Math.floor(ts / 256); } b[6] = (b[6] & 15) | 112; b[8] = (b[8] & 63) | 128; const h = [...b].map((x) => x.toString(16).padStart(2, "0")).join(""); out.push(`${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`); }
      else out.push(c.randomUUID());
    }
    return ok(o.upper ? out.join("\n").toUpperCase() : out.join("\n"));
  }

  // ---------- cron (5 полей: мин час день месяц день_недели) ----------
  const CRON_F = [[0, 59], [0, 23], [1, 31], [1, 12], [0, 6]];
  const NAMES = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12, sun: 0, mon: 1, tue: 2, wed: 3, thu: 4, fri: 5, sat: 6 };
  const MACROS = { "@yearly": "0 0 1 1 *", "@annually": "0 0 1 1 *", "@monthly": "0 0 1 * *", "@weekly": "0 0 * * 0", "@daily": "0 0 * * *", "@midnight": "0 0 * * *", "@hourly": "0 * * * *" };
  function cronField(s, [lo, hi], idx) {
    const set = new Set();
    for (const part of s.toLowerCase().split(",")) {
      let [r, st] = part.split("/"); const step = st === undefined ? 1 : +st; if (!(step >= 1)) throw new Error("step");
      let a, b;
      if (r === "*") { a = lo; b = hi; } else { const [x, y] = r.split("-").map((v) => (v in NAMES ? NAMES[v] : +v)); a = x; b = y === undefined ? (st !== undefined ? hi : x) : y; }
      if (idx === 4 && b === 7) b = 6, set.add(0);
      if (idx === 4 && a === 7) a = 0;
      if (!Number.isInteger(a) || !Number.isInteger(b) || a < lo || b > hi || a > b) throw new Error("range");
      for (let v = a; v <= b; v += step) set.add(v);
    }
    return set;
  }
  function cronParse(expr) {
    const e = MACROS[expr.trim().toLowerCase()] || expr.trim();
    const f = e.split(/\s+/); if (f.length !== 5) throw new Error("fields");
    const sets = f.map((x, i) => cronField(x, CRON_F[i], i));
    return { sets, domStar: f[2] === "*", dowStar: f[4] === "*", src: f };
  }
  function cronNext(expr, from = new Date(), n = 5) {
    const c = cronParse(expr), out = []; const d = new Date(from); d.setSeconds(0, 0); d.setMinutes(d.getMinutes() + 1);
    for (let guard = 0; out.length < n && guard < 600000; guard++) {
      const domOk = c.sets[2].has(d.getDate()), dowOk = c.sets[4].has(d.getDay());
      const dayOk = c.domStar || c.dowStar ? domOk && dowOk : domOk || dowOk;
      if (!c.sets[3].has(d.getMonth() + 1)) { d.setMonth(d.getMonth() + 1, 1); d.setHours(0, 0); continue; }
      if (!dayOk) { d.setDate(d.getDate() + 1); d.setHours(0, 0); continue; }
      if (!c.sets[1].has(d.getHours())) { d.setHours(d.getHours() + 1, 0); continue; }
      if (!c.sets[0].has(d.getMinutes())) { d.setMinutes(d.getMinutes() + 1); continue; }
      out.push(new Date(d)); d.setMinutes(d.getMinutes() + 1);
    }
    return out;
  }
  function cron(src, o = {}) {
    if (!src.trim()) return ok("");
    try {
      const runs = cronNext(src, o.from ? new Date(o.from) : new Date(), o.n || 8);
      const fmt = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")} ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")} ${["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][d.getDay()]}`;
      return { out: runs.map(fmt).join("\n"), runs, fields: cronParse(src).src };
    } catch (e) { return fail("cron:" + e.message); }
  }

  // ---------- XML, SQL ----------
  function xml(src, o = {}) {
    if (!src.trim()) return ok("");
    const P = root.DOMParser; if (!P) return fail("nodom");
    const doc = new P().parseFromString(src, "application/xml"); const err = doc.getElementsByTagName("parsererror")[0];
    if (err) return fail((err.textContent || "").split("\n").filter(Boolean).slice(0, 2).join(" "));
    if (o.minify) return ok(src.replace(/>\s+</g, "><").trim());
    const pad = "  "; let out = "", lvl = 0;
    src.replace(/>\s+</g, "><").trim().split(/(?=<)|(?<=>)/).forEach((tok) => {
      if (!tok.trim()) return;
      if (/^<\//.test(tok)) { lvl = Math.max(0, lvl - 1); out += pad.repeat(lvl) + tok + "\n"; }
      else if (/^<[^!?][^>]*[^/]>$/.test(tok) && !/^<.*<\//.test(tok)) { out += pad.repeat(lvl) + tok + "\n"; lvl++; }
      else out += pad.repeat(lvl) + tok + "\n";
    });
    // текст между открывающим и закрывающим тегом — в одну строку
    return ok(out.replace(/(<([\w:.-]+)[^>]*>)\n\s*([^<\n]+)\n\s*(<\/\2>)/g, "$1$3$4").trimEnd());
  }
  function sql(src, o = {}) {
    if (!src.trim()) return ok("");
    try { return ok(root.sqlFormatter.format(src, { language: o.dialect || "sql", keywordCase: o.upper === false ? "preserve" : "upper", tabWidth: 2 })); } catch (e) { return fail(e.message.split("\n")[0]); }
  }

  // ---------- diff (построчно, LCS) ----------
  function diff(a, b) {
    const A = a.split("\n"), B = b.split("\n");
    if (A.length * B.length > 4e6) return fail("diff-size");
    const n = A.length, m = B.length, L = Array.from({ length: n + 1 }, () => new Uint32Array(m + 1));
    for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = A[i] === B[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
    const ops = []; let i = 0, j = 0;
    while (i < n && j < m) { if (A[i] === B[j]) { ops.push([" ", A[i]]); i++; j++; } else if (L[i + 1][j] >= L[i][j + 1]) ops.push(["-", A[i++]]); else ops.push(["+", B[j++]]); }
    while (i < n) ops.push(["-", A[i++]]); while (j < m) ops.push(["+", B[j++]]);
    const add = ops.filter((x) => x[0] === "+").length, del = ops.filter((x) => x[0] === "-").length;
    return { out: ops.map(([k, s]) => k + " " + s).join("\n"), ops, info: `+${add} −${del}` };
  }

  // ---------- регистр и системы счисления ----------
  function cases(src) {
    const words = src.trim().replace(/([a-zа-яё0-9])([A-ZА-ЯЁ])/g, "$1 $2").split(/[^\p{L}\p{N}]+/u).filter(Boolean).map((w) => w.toLowerCase());
    if (!words.length) return ok("");
    const cap = (w) => w[0].toUpperCase() + w.slice(1);
    return ok([["camelCase", words[0] + words.slice(1).map(cap).join("")], ["PascalCase", words.map(cap).join("")], ["snake_case", words.join("_")], ["SCREAMING_SNAKE", words.join("_").toUpperCase()], ["kebab-case", words.join("-")], ["dot.case", words.join(".")], ["Title Case", words.map(cap).join(" ")]].map(([k, v]) => `${k.padEnd(16)} ${v}`).join("\n"));
  }
  function bases(src) {
    const t = src.trim().toLowerCase().replace(/_/g, ""); if (!t) return ok("");
    let n;
    try { n = /^0x[0-9a-f]+$/.test(t) ? BigInt(t) : /^0b[01]+$/.test(t) ? BigInt(t) : /^0o[0-7]+$/.test(t) ? BigInt(t) : /^-?\d+$/.test(t) ? BigInt(t) : null; } catch { n = null; }
    if (n === null) return fail("number");
    return ok([["dec", n.toString(10)], ["hex", "0x" + n.toString(16)], ["oct", "0o" + n.toString(8)], ["bin", "0b" + n.toString(2)]].map(([k, v]) => `${k}  ${v}`).join("\n"));
  }

  const api = { json, json2yaml, yaml2json, csv2json, json2csv, base64, url, jwt, hash, regex, unixtime, uuid, cron, cronNext, cronParse, xml, sql, diff, cases, bases, csvParse };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.DevEngine = api;
})(typeof window !== "undefined" ? window : globalThis);
