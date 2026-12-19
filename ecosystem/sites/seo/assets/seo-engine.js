/* seo.disserio.com — анализ страницы и генераторы. Разбор HTML — через DOMParser (браузер),
   правила robots.txt, оценки и генераторы — чистые функции (тестируются в Node). */
(function (root) {
  "use strict";
  const AI_BOTS = [["GPTBot", "OpenAI"], ["OAI-SearchBot", "ChatGPT Search"], ["ChatGPT-User", "ChatGPT"], ["ClaudeBot", "Anthropic"], ["Claude-SearchBot", "Claude Search"], ["PerplexityBot", "Perplexity"], ["Google-Extended", "Gemini"], ["Applebot-Extended", "Apple"], ["CCBot", "Common Crawl"], ["Bytespider", "ByteDance"]];

  // ---------- robots.txt (RFC 9309: самая длинная подходящая строка, Allow выигрывает при равенстве) ----------
  function parseRobots(txt) {
    const groups = []; let cur = null, lastUA = false; const sitemaps = [];
    for (let line of String(txt || "").split(/\r?\n/)) {
      line = line.replace(/#.*/, "").trim(); if (!line) continue;
      const m = /^([\w-]+)\s*:\s*(.*)$/.exec(line); if (!m) continue;
      const k = m[1].toLowerCase(), v = m[2].trim();
      if (k === "user-agent") { if (!lastUA) { cur = { agents: [], rules: [] }; groups.push(cur); } cur.agents.push(v.toLowerCase()); lastUA = true; continue; }
      lastUA = false;
      if (k === "sitemap") { sitemaps.push(v); continue; }
      if (cur && (k === "allow" || k === "disallow")) cur.rules.push({ allow: k === "allow", path: v });
    }
    return { groups, sitemaps };
  }
  function ruleMatch(rule, path) {
    if (!rule) return -1;
    const anchored = rule.endsWith("$"); const pat = rule.replace(/\$$/, "");
    const re = new RegExp("^" + pat.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*") + (anchored ? "$" : ""));
    return re.test(path) ? pat.length : -1;
  }
  function robotsAllows(parsed, agent, path) {
    const a = agent.toLowerCase();
    let gs = parsed.groups.filter((g) => g.agents.some((x) => x !== "*" && a.includes(x)));
    if (!gs.length) gs = parsed.groups.filter((g) => g.agents.includes("*"));
    if (!gs.length) return { allowed: true, rule: null };
    let best = null, bl = -1;
    for (const g of gs) for (const r of g.rules) { const l = ruleMatch(r.path, path); if (l > bl || (l === bl && l >= 0 && r.allow)) { bl = l; best = r; } }
    return { allowed: !best || best.allow || best.path === "", rule: best };
  }

  // ---------- разбор страницы ----------
  function extract(html, base) {
    const doc = new root.DOMParser().parseFromString(html, "text/html");
    const q = (s) => doc.querySelector(s), qa = (s) => [...doc.querySelectorAll(s)];
    const meta = (n) => (q(`meta[name="${n}" i]`) || q(`meta[property="${n}" i]`))?.getAttribute("content")?.trim() ?? null;
    const abs = (h) => { try { return new URL(h, base).toString(); } catch { return null; } };
    const ld = qa('script[type="application/ld+json"]').map((s) => { try { const j = JSON.parse(s.textContent); return { ok: true, types: [].concat(j["@graph"] || j).map((x) => x && x["@type"]).flat().filter(Boolean) }; } catch (e) { return { ok: false, err: e.message }; } });
    const links = qa("a[href]").map((a) => ({ href: abs(a.getAttribute("href")), rel: (a.getAttribute("rel") || "").toLowerCase(), text: a.textContent.trim() })).filter((l) => l.href && /^https?:/.test(l.href));
    const host = (() => { try { return new URL(base).host; } catch { return ""; } })();
    qa("script,style,noscript,template,svg").forEach((n) => n.remove());
    const text = (doc.body?.textContent || "").replace(/\s+/g, " ").trim();
    const headScripts = [...new root.DOMParser().parseFromString(html, "text/html").querySelectorAll("head script[src]")];
    return {
      title: q("title")?.textContent.trim() ?? null, description: meta("description"), robots: meta("robots"), viewport: meta("viewport"),
      lang: doc.documentElement.getAttribute("lang"), charset: !!(q("meta[charset]") || q('meta[http-equiv="content-type" i]')),
      canonical: q('link[rel="canonical"]') ? abs(q('link[rel="canonical"]').getAttribute("href")) : null,
      hreflang: qa('link[rel="alternate"][hreflang]').map((l) => ({ lang: l.getAttribute("hreflang"), href: abs(l.getAttribute("href")) })),
      h1: qa("h1").map((h) => h.textContent.trim()), h2: qa("h2").length,
      og: { title: meta("og:title"), description: meta("og:description"), image: meta("og:image") ? abs(meta("og:image")) : null, url: meta("og:url"), type: meta("og:type"), site: meta("og:site_name") },
      twitter: meta("twitter:card"), ld,
      images: qa("img").length, noAlt: qa("img:not([alt])").length, noSize: qa("img:not([width]):not([style*=width])").length, lazy: qa('img[loading="lazy"]').length,
      linksInt: links.filter((l) => { try { return new URL(l.href).host === host; } catch { return false; } }).length, linksExt: links.filter((l) => { try { return new URL(l.href).host !== host; } catch { return false; } }).length,
      nofollow: links.filter((l) => l.rel.includes("nofollow")).length,
      words: (text.match(/[\p{L}\p{N}]+/gu) || []).length,
      blocking: headScripts.filter((s) => !s.hasAttribute("async") && !s.hasAttribute("defer") && s.getAttribute("type") !== "module").length,
      css: qa('link[rel="stylesheet"]').length, scripts: qa("script[src]").length + headScripts.length - headScripts.length,
      manifest: !!q('link[rel="manifest"]'), favicon: !!q('link[rel~="icon"]'),
    };
  }

  // ---------- проверки ----------
  // каждая проверка: {cat, id, st: "ok"|"warn"|"bad"|"info", w, v} — v: значения для текста
  function checks(page, x, extra = {}) {
    const C = [], add = (cat, id, st, w, v) => C.push({ cat, id, st, w, v: v || {} });
    const url = new URL(page.url), path = url.pathname + url.search;
    // индексация
    add("index", "status", page.status === 200 ? "ok" : page.status >= 400 ? "bad" : "warn", 3, { s: page.status });
    add("index", "redirects", page.hops.length === 0 ? "ok" : page.hops.length === 1 ? "warn" : "bad", 1, { n: page.hops.length });
    add("index", "https", url.protocol === "https:" ? "ok" : "bad", 2);
    const xr = (page.headers["x-robots-tag"] || "").toLowerCase(), mr = (x.robots || "").toLowerCase();
    add("index", "noindex", /noindex/.test(xr + " " + mr) ? "bad" : "ok", 3, { src: /noindex/.test(xr) ? "X-Robots-Tag" : "meta robots" });
    if (extra.robots !== undefined) {
      const r = extra.robots === null ? null : parseRobots(extra.robots);
      add("index", "robotsTxt", extra.robots === null ? "warn" : "ok", 1);
      if (r) {
        const g = robotsAllows(r, "Googlebot", path), y = robotsAllows(r, "YandexBot", path);
        add("index", "robotsAllow", g.allowed && y.allowed ? "ok" : "bad", 3, { rule: (g.rule || y.rule || {}).path || "" });
        add("index", "sitemap", r.sitemaps.length ? "ok" : "warn", 1, { list: r.sitemaps.slice(0, 3).join(", ") });
      }
    }
    const canonSelf = x.canonical && x.canonical.replace(/\/$/, "") === page.url.replace(/[#].*$/, "").replace(/\/$/, "");
    add("index", "canonical", !x.canonical ? "warn" : canonSelf ? "ok" : "warn", 2, { c: x.canonical || "" });
    if (x.hreflang.length) add("index", "hreflang", x.hreflang.some((h) => h.href && h.href.replace(/\/$/, "") === page.url.replace(/\/$/, "")) ? "ok" : "warn", 1, { n: x.hreflang.length, list: x.hreflang.map((h) => h.lang).join(", ") });
    // метатеги
    const tl = (x.title || "").length, dl = (x.description || "").length;
    add("meta", "title", !tl ? "bad" : tl < 15 || tl > 65 ? "warn" : "ok", 3, { n: tl, t: x.title || "" });
    add("meta", "desc", !dl ? "bad" : dl < 50 || dl > 170 ? "warn" : "ok", 2, { n: dl, t: x.description || "" });
    add("meta", "h1", x.h1.length === 1 ? "ok" : x.h1.length === 0 ? "bad" : "warn", 2, { n: x.h1.length, t: x.h1[0] || "" });
    add("meta", "lang", x.lang ? "ok" : "warn", 1, { l: x.lang || "" });
    add("meta", "viewport", x.viewport ? "ok" : "bad", 2);
    add("meta", "og", x.og.title && x.og.image ? "ok" : x.og.title || x.og.image ? "warn" : "bad", 1, { img: x.og.image || "" });
    // разметка
    const goodLd = x.ld.filter((l) => l.ok);
    add("schema", "jsonld", goodLd.length ? "ok" : "warn", 2, { types: [...new Set(goodLd.flatMap((l) => l.types))].join(", ") });
    if (x.ld.some((l) => !l.ok)) add("schema", "jsonldErr", "bad", 2, { n: x.ld.filter((l) => !l.ok).length });
    add("schema", "twitter", x.twitter ? "ok" : "warn", 0.5, { c: x.twitter || "" });
    // контент
    add("content", "words", x.words >= 300 ? "ok" : x.words >= 100 ? "warn" : "bad", 2, { n: x.words });
    add("content", "alt", !x.images ? "info" : x.noAlt === 0 ? "ok" : x.noAlt / x.images > 0.3 ? "bad" : "warn", 1, { n: x.noAlt, of: x.images });
    add("content", "links", x.linksInt >= 3 ? "ok" : "warn", 1, { i: x.linksInt, e: x.linksExt });
    add("content", "h2", x.h2 ? "ok" : "warn", 1, { n: x.h2 });
    // скорость (по ответу сервера и разметке — не замер в браузере пользователя)
    add("speed", "ttfb", page.ms < 800 ? "ok" : page.ms < 1800 ? "warn" : "bad", 2, { ms: page.ms });
    add("speed", "size", page.size < 150e3 ? "ok" : page.size < 500e3 ? "warn" : "bad", 1, { kb: Math.round(page.size / 1024) });
    add("speed", "gzip", page.headers["content-encoding"] ? "ok" : "info", 0.5, { e: page.headers["content-encoding"] || "" });
    add("speed", "blocking", x.blocking === 0 ? "ok" : x.blocking <= 2 ? "warn" : "bad", 1, { n: x.blocking });
    add("speed", "imgsize", !x.images ? "info" : x.noSize === 0 ? "ok" : "warn", 0.5, { n: x.noSize });
    // ИИ-поиск
    if (extra.robots !== undefined) {
      const r = parseRobots(extra.robots || "");
      const blocked = AI_BOTS.filter(([b]) => !robotsAllows(r, b, path).allowed).map((b) => b[0]);
      add("ai", "aibots", blocked.length === 0 ? "ok" : blocked.length < 4 ? "warn" : "info", 2, { list: blocked.join(", ") });
    }
    if (extra.llms !== undefined) add("ai", "llms", extra.llms ? "ok" : "info", 1);
    add("ai", "structure", x.h1.length === 1 && x.h2 >= 2 ? "ok" : "warn", 1, { n: x.h2 });
    add("ai", "facts", goodLd.length ? "ok" : "warn", 1);
    return C;
  }
  const CATS = ["index", "meta", "schema", "content", "speed", "ai"];
  function scores(C) {
    const out = {};
    for (const cat of CATS) {
      const L = C.filter((c) => c.cat === cat && c.st !== "info" && c.w > 0);
      const tot = L.reduce((a, c) => a + c.w, 0), got = L.reduce((a, c) => a + c.w * (c.st === "ok" ? 1 : c.st === "warn" ? 0.5 : 0), 0);
      out[cat] = tot ? Math.round((got / tot) * 100) : null;
    }
    const vals = Object.values(out).filter((v) => v !== null);
    out.total = vals.length ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length) : null;
    return out;
  }

  // ---------- генераторы ----------
  const esc = (s) => String(s || "").replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  function metaTags(f) {
    const L = [`<title>${esc(f.title)}</title>`, `<meta name="description" content="${esc(f.desc)}">`];
    if (f.url) L.push(`<link rel="canonical" href="${esc(f.url)}">`);
    L.push(`<meta property="og:type" content="${esc(f.type || "website")}">`, `<meta property="og:title" content="${esc(f.title)}">`, `<meta property="og:description" content="${esc(f.desc)}">`);
    if (f.url) L.push(`<meta property="og:url" content="${esc(f.url)}">`);
    if (f.site) L.push(`<meta property="og:site_name" content="${esc(f.site)}">`);
    if (f.image) L.push(`<meta property="og:image" content="${esc(f.image)}">`);
    if (f.locale) L.push(`<meta property="og:locale" content="${esc(f.locale)}">`);
    L.push(`<meta name="twitter:card" content="${f.image ? "summary_large_image" : "summary"}">`);
    return L.join("\n");
  }
  function robotsTxt(o) {
    let s = "User-agent: *\n";
    const dis = (o.disallow || []).map((x) => x.trim()).filter(Boolean);
    s += dis.length ? dis.map((x) => `Disallow: ${x.startsWith("/") ? x : "/" + x}`).join("\n") + "\n" : "Disallow:\n";
    for (const [b, v] of Object.entries(o.bots || {})) if (v === "allow" || v === "block") s += `\nUser-agent: ${b}\n${v === "block" ? "Disallow: /" : "Allow: /"}\n`;
    if (o.site) s += `\nSitemap: ${o.site.replace(/\/+$/, "")}/sitemap.xml\n`;
    return s;
  }
  function llmsTxt(o) {
    let s = `# ${o.name || "Site"}\n`;
    if (o.summary) s += `\n> ${o.summary.replace(/\s*\n+\s*/g, " ")}\n`;
    if (o.details) s += `\n${o.details.trim()}\n`;
    const L = (o.links || []).filter((l) => l.title && l.url);
    if (L.length) s += `\n## ${o.section || "Docs"}\n\n` + L.map((l) => `- [${l.title}](${l.url})${l.note ? ": " + l.note : ""}`).join("\n") + "\n";
    return s;
  }

  const api = { AI_BOTS, parseRobots, robotsAllows, extract, checks, scores, CATS, metaTags, robotsTxt, llmsTxt };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.SeoEngine = api;
})(typeof window !== "undefined" ? window : globalThis);
