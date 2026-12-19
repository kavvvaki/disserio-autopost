/* post.disserio.com — планер публикаций, лимиты площадок, экспорт в календарь, хештеги, UTM, страница ссылок.
   Чистые функции (браузер и Node). Публикации никуда не отправляются: это планирование и подготовка. */
(function (root) {
  "use strict";
  // лимиты длины текста поста (символы)
  const NET = {
    x: { name: "X", limit: 280, url: 23 }, threads: { name: "Threads", limit: 500 }, instagram: { name: "Instagram", limit: 2200, tags: 30 },
    linkedin: { name: "LinkedIn", limit: 3000 }, telegram: { name: "Telegram", limit: 4096, media: 1024 }, facebook: { name: "Facebook", limit: 63206 },
  };
  const URL_RE = /https?:\/\/[^\s]+/g;
  function length(text, net, hasMedia) {
    const n = NET[net] || {}; let len = [...text].length;
    if (n.url) { const urls = text.match(URL_RE) || []; for (const u of urls) len += n.url - [...u].length; }
    const limit = hasMedia && n.media ? n.media : n.limit;
    const tags = (text.match(/(^|\s)#[\p{L}\p{N}_]+/gu) || []).length;
    return { len, limit, over: limit ? len > limit : false, tags, tagsOver: n.tags ? tags > n.tags : false };
  }

  // ---------- даты недели и экспорт ----------
  const pad = (x) => String(x).padStart(2, "0");
  const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  function weekDays(anchor) { const d = new Date(anchor); d.setHours(0, 0, 0, 0); const wd = (d.getDay() + 6) % 7; d.setDate(d.getDate() - wd); return [...Array(7)].map((_, i) => { const x = new Date(d); x.setDate(d.getDate() + i); return x; }); }
  function monthGrid(anchor) { const first = new Date(anchor.getFullYear(), anchor.getMonth(), 1); const start = weekDays(first)[0]; return [...Array(42)].map((_, i) => { const x = new Date(start); x.setDate(start.getDate() + i); return x; }); }
  const icsEsc = (s) => String(s ?? "").replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
  function fold(line) { const out = []; let cur = ""; for (const ch of line) { if (new TextEncoder().encode(cur + ch).length > 73) { out.push(cur); cur = " " + ch; } else cur += ch; } out.push(cur); return out.join("\r\n"); }
  function ics(posts, stamp = new Date()) {
    const dt = (d) => `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}00Z`;
    const L = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//DISSERIO//post planner//RU", "CALSCALE:GREGORIAN"];
    for (const p of posts) {
      const start = new Date(`${p.date}T${p.time || "10:00"}:00`), end = new Date(start.getTime() + 30 * 60000);
      L.push("BEGIN:VEVENT", `UID:${p.id}@post.disserio.com`, `DTSTAMP:${dt(stamp)}`, `DTSTART:${dt(start)}`, `DTEND:${dt(end)}`, fold(`SUMMARY:${icsEsc(`[${(NET[p.net] || {}).name || p.net}] ${p.title || p.text.split("\n")[0].slice(0, 60)}`)}`), fold(`DESCRIPTION:${icsEsc(p.text)}`), "END:VEVENT");
    }
    L.push("END:VCALENDAR"); return L.join("\r\n") + "\r\n";
  }
  function csv(posts) {
    const c = (v) => { const s = String(v ?? ""); return /[";\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
    return "\ufeff" + [["date", "time", "network", "status", "text"].join(";"), ...posts.map((p) => [p.date, p.time, p.net, p.status || "draft", p.text].map(c).join(";"))].join("\n");
  }

  // ---------- хештеги ----------
  function hashtags(words, { max = 30, lang = "ru" } = {}) {
    const clean = (w) => w.toLocaleLowerCase(lang).replace(/[^\p{L}\p{N}_ ]/gu, "").trim();
    const out = [];
    for (const raw of String(words).split(/[,\n;]+/)) {
      const w = clean(raw); if (!w) continue;
      const parts = w.split(/\s+/);
      out.push("#" + parts.join(""));
      if (parts.length > 1) parts.filter((p) => p.length > 3).forEach((p) => out.push("#" + p));
    }
    return [...new Set(out)].filter((t) => t.length > 2).slice(0, max);
  }

  // ---------- UTM ----------
  function utm(base, p) {
    let u; try { u = new URL(String(base).trim()); } catch { return { error: "url" }; }
    if (!/^https?:$/.test(u.protocol)) return { error: "url" };
    const norm = (s) => String(s || "").trim().toLowerCase().replace(/\s+/g, "_");
    for (const k of ["source", "medium", "campaign", "term", "content"]) { const v = norm(p[k]); if (v) u.searchParams.set("utm_" + k, v); else u.searchParams.delete("utm_" + k); }
    const miss = ["source", "medium", "campaign"].filter((k) => !norm(p[k]));
    return { url: u.toString(), miss };
  }

  // ---------- страница ссылок ----------
  const h = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  function bioPage(o) {
    const links = (o.links || []).filter((l) => l.title && /^https?:\/\//i.test(l.url));
    const th = o.dark ? { bg: "#121212", fg: "#f2f2f2", btn: "#1f1f1f", line: "#333" } : { bg: "#faf7f2", fg: "#1c1a17", btn: "#ffffff", line: "#e3ddd2" };
    const acc = /^#[0-9a-f]{6}$/i.test(o.accent || "") ? o.accent : "#7c3aed";
    return `<!doctype html>
<html lang="${h(o.lang || "ru")}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${h(o.name || "Links")}</title>
<meta name="description" content="${h(o.bio || "")}"><style>
*{box-sizing:border-box}body{margin:0;min-height:100vh;background:${th.bg};color:${th.fg};font:16px/1.5 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;display:flex;justify-content:center;padding:48px 16px}
main{width:100%;max-width:480px;text-align:center}.av{width:88px;height:88px;border-radius:50%;margin:0 auto 14px;display:grid;place-items:center;background:${acc};color:#fff;font-size:34px;font-weight:700}
h1{margin:0;font-size:22px}p{margin:8px 0 26px;opacity:.75}a{display:block;margin:0 0 12px;padding:15px 18px;border:1px solid ${th.line};border-radius:14px;background:${th.btn};color:inherit;text-decoration:none;font-weight:600;transition:transform .15s,border-color .15s}
a:hover,a:focus-visible{transform:translateY(-2px);border-color:${acc};outline:none}footer{margin-top:30px;font-size:12px;opacity:.5}</style></head>
<body><main><div class="av" aria-hidden="true">${h((o.name || "?").trim().charAt(0).toUpperCase())}</div><h1>${h(o.name || "")}</h1><p>${h(o.bio || "")}</p>
${links.map((l) => `<a href="${h(l.url)}" rel="noopener">${h(l.title)}</a>`).join("\n")}
<footer>${h(o.footer || "")}</footer></main></body></html>
`;
  }

  const api = { NET, length, weekDays, monthGrid, ymd, ics, csv, hashtags, utm, bioPage };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.PostEngine = api;
})(typeof window !== "undefined" ? window : globalThis);
