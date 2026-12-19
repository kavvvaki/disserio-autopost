/* visibility.disserio.com — видимость бренда в ответах ИИ-ассистентов по ручным замерам:
   набор запросов, разбор ответа (упоминания, порядок, ссылки), доля упоминаний, матрица «запрос × ассистент», динамика.
   Ответы вставляет пользователь — мы не обращаемся к ассистентам и не обещаем полноты. */
(function (root) {
  "use strict";
  const norm = (s) => String(s || "").toLowerCase().replace(/ё/g, "е");
  const escRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  // запросы покупателя по шаблонам
  function prompts(T, { brand, category, market, competitors = [] }) {
    const fill = (t, extra = {}) => t.replace(/\{(\w+)\}/g, (_, k) => ({ brand, category, market, ...extra })[k] ?? "");
    const out = T.base.map((t) => fill(t));
    if (brand) out.push(...T.brand.map((t) => fill(t)));
    for (const c of competitors.slice(0, 3)) for (const t of [].concat(T.vs || [])) out.push(fill(t, { rival: c.name }));
    return [...new Set(out.map((x) => x.replace(/\s+/g, " ").replace(/\s([?,.])/g, "$1").trim()).filter((x) => x.length > 8))];
  }
  // найти упоминания сущности по именам; границы слова учитывают кириллицу
  function findAll(text, names) {
    const t = norm(text), hits = [];
    for (const n of names.map(norm).filter(Boolean)) {
      const re = new RegExp(`(^|[^\\p{L}\\p{N}])(${escRe(n)})(?=$|[^\\p{L}\\p{N}])`, "gu"); let m;
      while ((m = re.exec(t))) hits.push(m.index + m[1].length);
    }
    return [...new Set(hits)].sort((a, b) => a - b);
  }
  const URL_RE = /\bhttps?:\/\/[^\s)\]>"'«»]+/gi;
  const domainOf = (u) => { try { return new URL(u.replace(/[.,;:!?]+$/, "")).hostname.replace(/^www\./, ""); } catch { return null; } };
  function citations(text) {
    const urls = (String(text).match(URL_RE) || []).map((u) => u.replace(/[.,;:!?]+$/, ""));
    const bare = (String(text).match(/\b(?:[a-z0-9-]+\.)+(?:com|ru|kz|org|net|io|ai|app|uz|by|ua|de|uk|co|info|pro|shop|store|example)\b/gi) || []);
    const domains = [...new Set([...urls.map(domainOf), ...bare.map((d) => d.toLowerCase().replace(/^www\./, ""))].filter(Boolean))];
    return { urls: [...new Set(urls)], domains };
  }
  // разбор одного ответа: кто упомянут, в каком порядке, есть ли ссылка на сайт бренда
  function analyze(answer, project) {
    const ents = [{ key: "brand", name: project.brand, names: [project.brand, ...(project.aliases || [])] }, ...(project.competitors || []).map((c, i) => ({ key: "c" + i, name: c.name, names: [c.name, ...(c.aliases || [])] }))];
    const found = ents.map((e) => { const pos = findAll(answer, e.names); return { key: e.key, name: e.name, count: pos.length, first: pos.length ? pos[0] : null }; });
    const ranked = found.filter((f) => f.count).sort((a, b) => a.first - b.first); ranked.forEach((f, i) => (f.rank = i + 1));
    const cit = citations(answer), bd = (project.domain || "").toLowerCase().replace(/^https?:\/\//, "").replace(/^www\./, "").replace(/\/.*$/, "");
    const brand = found[0];
    return { entities: found, mentioned: brand.count > 0, rank: brand.rank || null, of: ranked.length, citations: cit, brandCited: !!bd && cit.domains.some((d) => d === bd || d.endsWith("." + bd)) };
  }
  // сводка по набору замеров
  function aggregate(project, runs) {
    const ents = [{ key: "brand", name: project.brand }, ...(project.competitors || []).map((c, i) => ({ key: "c" + i, name: c.name }))];
    const res = runs.map((r) => ({ r, a: analyze(r.answer, project) }));
    const n = res.length || 1;
    const sov = ents.map((e) => { const hits = res.filter((x) => x.a.entities.find((f) => f.key === e.key).count > 0); const ranks = hits.map((x) => x.a.entities.find((f) => f.key === e.key).rank);
      return { key: e.key, name: e.name, share: hits.length / n, answers: hits.length, avgRank: ranks.length ? +(ranks.reduce((a, b) => a + b, 0) / ranks.length).toFixed(2) : null }; });
    const dom = new Map(); for (const x of res) for (const d of x.a.citations.domains) dom.set(d, (dom.get(d) || 0) + 1);
    const engines = [...new Set(runs.map((r) => r.engine))], promptsUsed = [...new Set(runs.map((r) => r.prompt))];
    const matrix = promptsUsed.map((p) => ({ prompt: p, cells: engines.map((e) => { const xs = res.filter((x) => x.r.prompt === p && x.r.engine === e); if (!xs.length) return null; const last = xs.sort((a, b) => (a.r.date < b.r.date ? 1 : -1))[0].a; return { mentioned: last.mentioned, rank: last.rank, cited: last.brandCited }; }) }));
    const byDate = new Map(); for (const x of res) { const d = x.r.date.slice(0, 10); const v = byDate.get(d) || { n: 0, m: 0 }; v.n++; if (x.a.mentioned) v.m++; byDate.set(d, v); }
    const trend = [...byDate].sort((a, b) => (a[0] < b[0] ? -1 : 1)).map(([date, v]) => ({ date, share: v.m / v.n, n: v.n }));
    return { total: runs.length, sov, domains: [...dom].sort((a, b) => b[1] - a[1]).slice(0, 12), engines, matrix, trend, brandCited: res.filter((x) => x.a.brandCited).length };
  }
  function toCsv(project, runs, head) {
    const c = (v) => { const t = String(v ?? ""); return /[";\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t; };
    return "\ufeff" + [head.join(";"), ...runs.map((r) => { const a = analyze(r.answer, project); return [r.date, r.engine, r.prompt, a.mentioned ? 1 : 0, a.rank || "", a.of, a.brandCited ? 1 : 0, a.citations.domains.join(" "), a.entities.filter((e) => e.key !== "brand" && e.count).map((e) => e.name).join(", ")].map(c).join(";"); })].join("\n");
  }
  // выделение упоминаний в тексте ответа (для подсветки): [{s,e,key}]
  function marks(answer, project) {
    const ents = [{ key: "brand", names: [project.brand, ...(project.aliases || [])] }, ...(project.competitors || []).map((c, i) => ({ key: "c" + i, names: [c.name, ...(c.aliases || [])] }))];
    const out = []; for (const e of ents) for (const n of e.names.filter(Boolean)) for (const p of findAll(answer, [n])) out.push({ s: p, e: p + n.length, key: e.key });
    return out.sort((a, b) => a.s - b.s || b.e - a.e).filter((m, i, arr) => !arr.slice(0, i).some((x) => x.s <= m.s && x.e >= m.e));
  }

  const api = { prompts, findAll, citations, analyze, aggregate, toCsv, marks };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.VisEngine = api;
})(typeof window !== "undefined" ? window : globalThis);
