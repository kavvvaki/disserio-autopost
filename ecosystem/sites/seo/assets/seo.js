/* seo.disserio.com — интерфейс. Загрузка страницы — только через /api/fetch этого же сайта; разбор HTML — здесь. */
(() => {
  "use strict";
  const O = window.SeoEngine, C = window.__O || { s: {} }, T = C.s, $ = (s) => document.querySelector(s);
  if (!O) return;
  const esc = (t) => String(t ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const label = (c) => fill((c.st === "ok" && T.c[c.id + "_ok"]) || T.c[c.id] || c.id, c.v);
  const fill = (tpl, v) => tpl.replace(/\{(\w+)\}/g, (_, k) => (v[k] === undefined || v[k] === "" ? "—" : v[k]));
  const status = $("#o-status");
  const setStatus = (m, kind) => { if (!status) return; status.textContent = m || ""; status.className = "o-status " + (kind || ""); };
  const store = window.__kit?.store || { get: () => null, set: () => {} };
  const api = (u) => fetch("/api/fetch?url=" + encodeURIComponent(u)).then(async (r) => { const j = await r.json().catch(() => ({ error: "net" })); return j; }, () => ({ error: "net" }));
  const origin = (u) => { try { return new URL(u).origin; } catch { return null; } };
  const norm = (u) => { u = u.trim(); if (!/^https?:\/\//i.test(u)) u = "https://" + u; return u; };
  let report = null;

  // ---------- приборы ----------
  function gauge(v, label, big) {
    const R = big ? 74 : 44, W = big ? 14 : 9, cx = R + W, cy = R + W, L = Math.PI * R;
    const pct = v === null ? 0 : v / 100, col = v === null ? "var(--line)" : v >= 80 ? "var(--ok)" : v >= 50 ? "var(--warn)" : "var(--bad)";
    const ticks = [...Array(11)].map((_, i) => { const a = Math.PI - (i / 10) * Math.PI, r1 = R + W / 2 + 3, r2 = r1 + (i % 5 ? 3 : 6); return `<line x1="${cx + r1 * Math.cos(a)}" y1="${cy - r1 * Math.sin(a)}" x2="${cx + r2 * Math.cos(a)}" y2="${cy - r2 * Math.sin(a)}"/>`; }).join("");
    const svgW = (R + W) * 2 + 16, svgH = R + W + 12;
    return `<figure class="o-g${big ? " big" : ""}"><svg viewBox="-8 -8 ${svgW} ${svgH}" aria-hidden="true"><g class="tk">${ticks}</g>
<path d="M ${cx - R} ${cy} A ${R} ${R} 0 0 1 ${cx + R} ${cy}" class="trk" stroke-width="${W}"/>
<path d="M ${cx - R} ${cy} A ${R} ${R} 0 0 1 ${cx + R} ${cy}" class="val" stroke="${col}" stroke-width="${W}" stroke-dasharray="${L}" stroke-dashoffset="${L * (1 - pct)}" style="--L:${L}"/></svg>
<figcaption><b>${v === null ? "—" : v}</b><span>${esc(label)}</span></figcaption></figure>`;
  }

  function render(page, list, sc) {
    $("#o-res").hidden = false;
    const when = new Date().toLocaleString(C.lang === "en" ? "en-GB" : C.lang === "kk" ? "kk-KZ" : "ru-RU");
    $("#o-meta").innerHTML = `<span><b>${esc(T.final_url)}:</b> <a href="${esc(page.url)}" rel="noopener nofollow" target="_blank">${esc(page.url)}</a></span>` + (page.status ? `<span><b>${esc(T.response)}:</b> ${page.status} · ${page.ms} ms · ${Math.round(page.size / 1024)} KB</span>` : "") + `<span><b>${esc(T.checked_at)}:</b> ${esc(when)}</span>`;
    $("#o-total").innerHTML = gauge(sc.total, T.total, true);
    $("#o-gauges").innerHTML = O.CATS.map((c) => `<a href="#cat-${c}">${gauge(sc[c], T.cats[c])}</a>`).join("");
    const row = (c) => `<li class="o-c ${c.st}"><details><summary><i aria-label="${esc(T["st_" + c.st])}"></i><span>${esc(label(c))}</span></summary>${c.st !== "ok" && T.tip[c.id] ? `<p>${esc(T.tip[c.id])}</p>` : ""}</details></li>`;
    const pri = list.filter((c) => c.st === "bad" || c.st === "warn").sort((a, b) => (a.st === "bad" ? 0 : 1) - (b.st === "bad" ? 0 : 1) || b.w - a.w).slice(0, 6);
    $("#o-fix").innerHTML = pri.map((c) => `<li class="${c.st}"><b>${esc(label(c))}</b><span>${esc(T.tip[c.id] || "")}</span></li>`).join("") || `<li class="ok"><b>${esc(T.st_ok)}</b></li>`;
    $("#o-all").innerHTML = O.CATS.map((cat) => { const L = list.filter((c) => c.cat === cat); return L.length ? `<section class="o-cat" id="cat-${cat}"><h3>${esc(T.cats[cat])} <small>${sc[cat] ?? "—"}</small></h3><ul>${L.map(row).join("")}</ul></section>` : ""; }).join("");
    report = { page, list, sc, when };
    requestAnimationFrame(() => $("#o-res").classList.add("on"));
    $("#o-res").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
  }
  function mdReport() {
    if (!report) return "";
    const { page, list, sc, when } = report, mark = { ok: "✅", warn: "⚠️", bad: "❌", info: "ℹ️" };
    let s = `# SEO: ${page.url}\n\n${T.checked_at}: ${when}\n\n${T.total}: **${sc.total ?? "—"}**\n\n`;
    for (const cat of O.CATS) { const L = list.filter((c) => c.cat === cat); if (!L.length) continue; s += `## ${T.cats[cat]} — ${sc[cat] ?? "—"}\n\n` + L.map((c) => `- ${mark[c.st]} ${label(c)}${c.st !== "ok" && T.tip[c.id] ? `\n  ${T.tip[c.id]}` : ""}`).join("\n") + "\n\n"; }
    return s;
  }
  $("#o-copy")?.addEventListener("click", (e) => { navigator.clipboard?.writeText(mdReport()); const b = e.currentTarget, o = b.textContent; b.textContent = T.copied; setTimeout(() => (b.textContent = o), 1200); });
  $("#o-md")?.addEventListener("click", () => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([mdReport()], { type: "text/markdown" })); a.download = "seo-report.md"; a.click(); });

  // ---------- проверка ----------
  const form = $("#o-form");
  if (form) {
    const btn = form.querySelector("button[type=submit]");
    const saved = store.get("seo:last"); if (saved && $("#o-u") && form.dataset.mode === "url") $("#o-u").value = saved;
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (form.dataset.mode === "html") {
        const html = $("#o-h").value; if (!html.trim()) return;
        const base = $("#o-u").value.trim() ? norm($("#o-u").value) : "https://example.invalid/";
        const page = { url: base, status: 0, hops: [], headers: {}, ms: 0, size: new Blob([html]).size };
        const x = O.extract(html, base); const list = O.checks(page, x).filter((c) => !["status", "redirects", "https", "ttfb", "gzip"].includes(c.id));
        setStatus(""); return render(page, list, O.scores(list));
      }
      const u = norm($("#o-u").value); $("#o-u").value = u; store.set("seo:last", u);
      btn.disabled = true; setStatus(T.checking, "busy");
      const page = await api(u);
      if (page.error) { btn.disabled = false; return setStatus(T["e_" + page.error] || T.e_net, "err"); }
      if (!/<html|<head|<body|<title/i.test(page.body || "")) { btn.disabled = false; return setStatus(T.e_html, "err"); }
      const o = origin(page.url);
      const [rb, ll] = await Promise.all([api(o + "/robots.txt"), api(o + "/llms.txt")]);
      const robots = !rb.error && rb.status === 200 && !/<html/i.test(rb.body || "") ? rb.body : null;
      const llms = !ll.error && ll.status === 200 && !/<html/i.test(ll.body || "") && (ll.body || "").trim().startsWith("#");
      const x = O.extract(page.body, page.url);
      const list = O.checks(page, x, { robots, llms });
      btn.disabled = false; setStatus("");
      render(page, list, O.scores(list));
    });
  }

  // ---------- метатеги ----------
  if (document.querySelector("[data-page=meta]")) {
    const v = (id) => $("#" + id).value.trim();
    const LIM = { mt: 60, md: 160 };
    function upd() {
      const f = { title: v("mt"), desc: v("md").replace(/\s+/g, " "), url: v("mu"), image: v("mi"), site: v("ms") };
      $("#m-code").textContent = O.metaTags(f);
      const host = (() => { try { return new URL(f.url).host; } catch { return f.site || "example.kz"; } })();
      const cut = (s, n) => (s.length > n ? s.slice(0, n - 1).trimEnd() + "…" : s);
      $("#pv-serp .u").textContent = `${f.site || host} › ${host}`; $("#pv-serp b").textContent = cut(f.title || "Title", 60); $("#pv-serp p").textContent = cut(f.desc || "Description", 160);
      $("#pv-card .img").style.backgroundImage = f.image ? `url("${f.image.replace(/"/g, "%22")}")` : ""; $("#pv-card .img").classList.toggle("none", !f.image);
      $("#pv-card small").textContent = host.toUpperCase(); $("#pv-card b").textContent = cut(f.title || "Title", 80); $("#pv-card p").textContent = cut(f.desc || "", 120);
      document.querySelectorAll(".o-cnt").forEach((c) => { const n = v(c.dataset.for).length, lim = LIM[c.dataset.for]; c.textContent = lim ? `${n} / ${lim}` : ""; c.classList.toggle("over", lim && n > lim); });
    }
    document.querySelectorAll(".o-genf input,.o-genf textarea").forEach((i) => i.addEventListener("input", upd));
    $("#m-copy").onclick = (e) => { navigator.clipboard?.writeText($("#m-code").textContent); const b = e.currentTarget, o = b.textContent; b.textContent = T.copied; setTimeout(() => (b.textContent = o), 1200); };
    $("#m-load").onclick = async () => {
      const u = v("mu"); if (!u) return $("#mu").focus(); setStatus(T.checking, "busy");
      const p = await api(norm(u)); if (p.error) return setStatus(T["e_" + p.error] || T.e_net, "err");
      const x = O.extract(p.body || "", p.url); $("#mt").value = x.og.title || x.title || ""; $("#md").value = x.og.description || x.description || ""; $("#mi").value = x.og.image || ""; $("#ms").value = x.og.site || ""; $("#mu").value = x.canonical || p.url;
      setStatus(""); upd();
    };
    upd();
  }

  // ---------- robots и llms ----------
  if (document.querySelector("[data-page=robots]")) {
    const bots = {};
    document.querySelectorAll(".o-tri").forEach((g) => g.querySelectorAll("button").forEach((b) => b.addEventListener("click", () => { bots[g.dataset.bot] = b.dataset.v; g.querySelectorAll("button").forEach((x) => x.setAttribute("aria-checked", String(x === b))); upd(); })));
    function upd() {
      const site = $("#r-site").value.trim();
      $("#r-out").textContent = O.robotsTxt({ disallow: $("#r-dis").value.split("\n"), bots, site });
      const links = $("#l-links").value.split("\n").map((l) => l.split("|").map((x) => x.trim())).filter((x) => x[0] && x[1]).map(([title, url, note]) => ({ title, url, note }));
      $("#l-out").textContent = O.llmsTxt({ name: $("#l-name").value.trim() || T.name, summary: $("#l-sum").value.trim(), links, section: T.l_sec });
    }
    document.querySelectorAll(".o-genf input,.o-genf textarea").forEach((i) => i.addEventListener("input", upd));
    document.querySelectorAll("[data-copy]").forEach((b) => b.addEventListener("click", () => { navigator.clipboard?.writeText($("#" + b.dataset.copy).textContent); const o = b.textContent; b.textContent = T.copied; setTimeout(() => (b.textContent = o), 1200); }));
    upd();
  }
})();
