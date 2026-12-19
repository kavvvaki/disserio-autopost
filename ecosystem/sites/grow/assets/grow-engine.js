/* grow.disserio.com — анализ выгрузки публикаций канала: лучшее время, форматы, длина заголовка, регулярность, динамика,
   эффект решений (до/после) и A/B-тест CTR заголовков или обложек. Только ваши данные, без обещаний роста. */
(function (root) {
  "use strict";
  function parseCsv(text) {
    const src = String(text).replace(/^\ufeff/, ""), first = src.split(/\r?\n/)[0];
    const sep = [";", ",", "\t"].map((c) => [c, (first.split(c).length)]).sort((a, b) => b[1] - a[1])[0][0];
    const rows = []; let row = [], cur = "", q = false;
    for (let i = 0; i < src.length; i++) { const ch = src[i];
      if (q) { if (ch === '"' && src[i + 1] === '"') { cur += '"'; i++; } else if (ch === '"') q = false; else cur += ch; }
      else if (ch === '"' && cur === "") q = true; else if (ch === sep) { row.push(cur); cur = ""; }
      else if (ch === "\n" || ch === "\r") { if (ch === "\r" && src[i + 1] === "\n") i++; row.push(cur); rows.push(row); row = []; cur = ""; } else cur += ch; }
    if (cur !== "" || row.length) { row.push(cur); rows.push(row); }
    return rows.filter((r) => r.some((c) => c.trim()));
  }
  // распознавание столбцов выгрузок YouTube Studio, Instagram, TikTok, VK, Telegram и своих таблиц
  const COLS = { date: /^(date|дата|published|publish time|время публикации|video publish time|posted|created)/i, title: /^(title|название|заголовок|caption|подпись|text|текст|description|video title)/i,
    views: /^(views|просмотр|охват|reach|plays|воспроизвед|impressions reach)/i, likes: /^(likes|лайк|нрав|reactions|реакц)/i, comments: /^(comments|коммент)/i, shares: /^(shares|репост|поделил)/i,
    impressions: /^(impressions|показ)/i, ctr: /^(impressions click|ctr|кликабельн)/i, format: /^(format|формат|type|тип|post type|content type)/i, saves: /^(saves|сохран)/i };
  function num(v) { if (v == null) return NaN; const t = String(v).replace(/\s|\u00a0/g, "").replace(/%$/, ""); if (!t) return NaN; return +t.replace(/,(?=\d{1,2}$)/, ".").replace(/,/g, ""); }
  function date(v) {
    const t = String(v || "").trim(); let m;
    if ((m = t.match(/^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{1,2}):(\d{2}))?/))) return new Date(+m[1], +m[2] - 1, +m[3], +(m[4] || 12), +(m[5] || 0));
    if ((m = t.match(/^(\d{1,2})[./](\d{1,2})[./](\d{4})(?:,?\s+(\d{1,2}):(\d{2}))?/))) return new Date(+m[3], +m[2] - 1, +m[1], +(m[4] || 12), +(m[5] || 0));
    const d = new Date(t); return isNaN(d) ? null : d;
  }
  function load(text) {
    const r = parseCsv(text); if (r.length < 2) return { posts: [], map: {} };
    const map = {}; r[0].forEach((h, i) => { const k = Object.keys(COLS).find((c) => COLS[c].test(h.trim()) && !(c in map)); if (k) map[k] = i; });
    const posts = r.slice(1).map((row) => { const p = {}; for (const [k, i] of Object.entries(map)) p[k] = row[i]; const d = date(p.date);
      return { date: d, title: (p.title || "").trim(), views: num(p.views), likes: num(p.likes) || 0, comments: num(p.comments) || 0, shares: num(p.shares) || 0, saves: num(p.saves) || 0, impressions: num(p.impressions), ctr: num(p.ctr), format: (p.format || "").trim() }; })
      .filter((p) => p.date && isFinite(p.views)).sort((a, b) => a.date - b.date);
    return { posts, map };
  }
  const median = (a) => { if (!a.length) return NaN; const s = a.slice().sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
  const er = (p) => p.views > 0 ? (p.likes + p.comments + p.shares + p.saves) / p.views : 0;
  // лучшее время: медиана просмотров по дню недели и по 3-часовым окнам; ячейка учитывается, если в ней ≥ minN постов
  function timing(posts, minN = 2) {
    const cell = (k) => { const g = {}; for (const p of posts) (g[k(p)] = g[k(p)] || []).push(p.views); return Object.fromEntries(Object.entries(g).map(([x, v]) => [x, { n: v.length, med: median(v) }])); };
    const wd = cell((p) => (p.date.getDay() + 6) % 7), hr = cell((p) => Math.floor(p.date.getHours() / 3)), all = median(posts.map((p) => p.views));
    const best = (o) => Object.entries(o).filter(([, v]) => v.n >= minN).sort((a, b) => b[1].med - a[1].med)[0];
    const bw = best(wd), bh = best(hr);
    const cells = cell((p) => ((p.date.getDay() + 6) % 7) * 8 + Math.floor(p.date.getHours() / 3)), bc = best(cells);
    return { weekday: wd, hours: hr, cells, overall: all, bestCell: bc ? { day: Math.floor(+bc[0] / 8), slot: +bc[0] % 8, lift: bc[1].med / all - 1, n: bc[1].n } : null, bestDay: bw ? { k: +bw[0], lift: bw[1].med / all - 1, n: bw[1].n } : null, bestHours: bh ? { k: +bh[0], lift: bh[1].med / all - 1, n: bh[1].n } : null };
  }
  function formats(posts) {
    const g = {}; for (const p of posts) { const f = p.format || "—"; (g[f] = g[f] || []).push(p); }
    return Object.entries(g).map(([f, ps]) => ({ format: f, n: ps.length, med: median(ps.map((p) => p.views)), er: median(ps.map(er)) })).sort((a, b) => b.med - a.med);
  }
  function titles(posts) {
    const b = [[0, 40], [40, 60], [60, 80], [80, 1e9]], out = b.map(([a, z]) => { const ps = posts.filter((p) => p.title && p.title.length >= a && p.title.length < z); return { from: a, to: z, n: ps.length, med: median(ps.map((p) => p.views)) }; });
    const q = posts.filter((p) => /\?/.test(p.title)), nq = posts.filter((p) => p.title && !/\?/.test(p.title)), nums = posts.filter((p) => /\d/.test(p.title)), nn = posts.filter((p) => p.title && !/\d/.test(p.title));
    return { length: out.filter((x) => x.n), question: { yes: median(q.map((p) => p.views)), no: median(nq.map((p) => p.views)), n: q.length }, number: { yes: median(nums.map((p) => p.views)), no: median(nn.map((p) => p.views)), n: nums.length } };
  }
  // недели (с понедельника): число публикаций и сумма просмотров
  function weekly(posts) {
    const key = (d) => { const x = new Date(d); x.setHours(0, 0, 0, 0); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x.toISOString().slice(0, 10); };
    const g = new Map(); for (const p of posts) { const k = key(p.date), v = g.get(k) || { week: k, posts: 0, views: 0 }; v.posts++; v.views += p.views; g.set(k, v); }
    const ws = [...g.values()].sort((a, b) => (a.week < b.week ? -1 : 1));
    const span = ws.length ? (Date.parse(ws.at(-1).week) - Date.parse(ws[0].week)) / 6048e5 + 1 : 0;
    return { weeks: ws, perWeek: span ? +(posts.length / span).toFixed(1) : 0, gaps: ws.length ? Math.round(span - ws.length) : 0 };
  }
  // эффект решения: медиана просмотров N постов до и после даты (не причинность — сравнение периодов)
  function effect(posts, iso, n = 8) {
    const t = new Date(iso + "T00:00:00"), before = posts.filter((p) => p.date < t).slice(-n), after = posts.filter((p) => p.date >= t).slice(0, n);
    const b = median(before.map((p) => p.views)), a = median(after.map((p) => p.views));
    return { before: b, after: a, nb: before.length, na: after.length, change: isFinite(a / b) ? a / b - 1 : NaN };
  }
  function top(posts, k = 5) { const s = posts.slice().sort((a, b) => b.views - a.views); return { best: s.slice(0, k), worst: s.slice(-k).reverse() }; }

  // A/B: сравнение долей (CTR) — двусторонний z-тест; размер выборки для заданного эффекта
  function phi(z) { const t = 1 / (1 + 0.2316419 * Math.abs(z)), d = 0.3989422804014327 * Math.exp(-z * z / 2); const p = d * t * (0.31938153 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429)))); return z > 0 ? 1 - p : p; }
  function abTest(n1, c1, n2, c2) {
    if (!(n1 > 0 && n2 > 0) || c1 < 0 || c2 < 0 || c1 > n1 || c2 > n2) return { error: true };
    const p1 = c1 / n1, p2 = c2 / n2, p = (c1 + c2) / (n1 + n2), se = Math.sqrt(p * (1 - p) * (1 / n1 + 1 / n2));
    const z = se ? (p2 - p1) / se : 0, pv = 2 * (1 - phi(Math.abs(z))), seu = Math.sqrt(p1 * (1 - p1) / n1 + p2 * (1 - p2) / n2);
    return { p1, p2, lift: p1 ? p2 / p1 - 1 : NaN, z, p: pv, ci: [p2 - p1 - 1.96 * seu, p2 - p1 + 1.96 * seu], significant: pv < 0.05 };
  }
  function sampleSize(base, liftRel, alpha = 0.05, power = 0.8) {
    const za = 1.959964, zb = power >= 0.9 ? 1.281552 : 0.841621, p1 = base, p2 = base * (1 + liftRel), pb = (p1 + p2) / 2;
    return Math.ceil(Math.pow(za * Math.sqrt(2 * pb * (1 - pb)) + zb * Math.sqrt(p1 * (1 - p1) + p2 * (1 - p2)), 2) / Math.pow(p2 - p1, 2));
  }

  const api = { parseCsv, load, num, date, median, er, timing, formats, titles, weekly, effect, top, phi, abTest, sampleSize };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.GrowEngine = api;
})(typeof window !== "undefined" ? window : globalThis);
