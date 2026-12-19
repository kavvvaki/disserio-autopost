/* visibility.disserio.com — проект замеров: бренд и конкуренты, запросы, ответы ассистентов, сводка. Хранится в браузере. */
(function () {
  "use strict";
  const V = window.VisEngine, D = JSON.parse(document.getElementById("v-data").textContent), s = D.s, lang = D.lang;
  const $ = (q) => document.querySelector(q);
  const esc = (x) => String(x ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const tpl = (k, o) => String(s[k] || "").replace(/\{(\w+)\}/g, (_, x) => o[x]);
  const loc = lang === "kk" ? "kk-KZ" : lang === "en" ? "en-GB" : "ru-RU";
  const today = () => new Date().toISOString().slice(0, 10);
  const KEY = "disserio-visibility-v1";
  const uid = () => "r" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  let P; try { P = JSON.parse(localStorage.getItem(KEY)); } catch { /* */ }
  function demo() {
    const d = D.demo; P = { brand: d.brand, aliases: d.aliases, domain: d.domain, category: d.category, market: d.market, competitors: d.competitors, prompts: [], runs: [], demo: true };
    P.prompts = V.prompts(s.T, proj()); P.runs = d.answers.map(([engine, pi, answer, ago]) => ({ id: uid(), engine, prompt: P.prompts[pi], answer, date: new Date(Date.now() + ago * 864e5).toISOString().slice(0, 10) }));
  }
  if (!P || !Array.isArray(P.runs)) demo();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch { /* */ } };
  function proj() { return { brand: P.brand.trim(), aliases: P.aliases.split(",").map((x) => x.trim()).filter(Boolean), domain: P.domain.trim(), category: P.category.trim(), market: P.market.trim(),
    competitors: P.competitors.split("\n").map((l) => l.split(",").map((x) => x.trim()).filter(Boolean)).filter((a) => a.length).map(([name, ...aliases]) => ({ name, aliases })) }; }
  const map = { "v-brand": "brand", "v-aliases": "aliases", "v-domain": "domain", "v-cat": "category", "v-market": "market", "v-comp": "competitors" };
  for (const [id, k] of Object.entries(map)) { $("#" + id).value = P[k] || ""; $("#" + id).addEventListener("input", (e) => { if (P.demo && k === "brand") { P.runs = []; P.prompts = []; P.demo = false; } P[k] = e.target.value; save(); all(); }); }
  $("#v-clear").onclick = () => { P = { brand: "", aliases: "", domain: "", category: "", market: "", competitors: "", prompts: [], runs: [], demo: false }; for (const [id, k] of Object.entries(map)) $("#" + id).value = ""; save(); all(); $("#v-brand").focus(); };
  $("#v-gen").onclick = () => { P.prompts = [...new Set([...P.prompts, ...V.prompts(s.T, proj())])]; save(); all(); };
  $("#v-addpf").addEventListener("submit", (e) => { e.preventDefault(); const t = $("#v-addp").value.trim(); if (t && !P.prompts.includes(t)) { P.prompts.push(t); save(); all(); } $("#v-addp").value = ""; });
  $("#v-prompts").addEventListener("click", async (e) => {
    const c = e.target.closest("[data-copy]"), x = e.target.closest("[data-pdel]");
    if (c) { try { await navigator.clipboard.writeText(P.prompts[+c.dataset.copy]); c.textContent = s.copied; setTimeout(() => (c.textContent = s.copy), 1200); } catch { /* */ } }
    if (x) { P.prompts.splice(+x.dataset.pdel, 1); save(); all(); }
  });
  $("#v-date").value = today();
  function live() {
    const t = $("#v-answer").value; $("#v-live").hidden = !t.trim(); if (!t.trim()) return;
    const pj = proj(), a = V.analyze(t, pj);
    $("#v-lsum").innerHTML = `<b class="${a.mentioned ? "yes" : "no"}">${esc(a.mentioned ? tpl("l_yes", { r: a.rank, n: a.of }) : s.l_no)}</b> · ${esc(a.brandCited ? s.l_cited : s.l_notcited)}${a.citations.domains.length ? ` · ${esc(s.l_doms)}: ${a.citations.domains.map(esc).join(", ")}` : ""}`;
    let html = "", i = 0; for (const m of V.marks(t, pj)) { html += esc(t.slice(i, m.s)) + `<mark data-k="${m.key === "brand" ? "brand" : "rival"}">${esc(t.slice(m.s, m.e))}</mark>`; i = m.e; } html += esc(t.slice(i));
    $("#v-hl").innerHTML = html.replace(/\n/g, "<br>");
  }
  $("#v-answer").addEventListener("input", live);
  $("#v-addf").addEventListener("submit", (e) => {
    e.preventDefault(); const answer = $("#v-answer").value.trim(); if (!answer) return;
    let engine = $("#v-engine").value; if (engine === "other") engine = s.other;
    P.runs.push({ id: uid(), date: $("#v-date").value || today(), engine, prompt: $("#v-prompt").value, answer }); if (P.demo) P.demo = false;
    save(); $("#v-answer").value = ""; live(); all();
  });
  $("#v-runs").addEventListener("click", (e) => { const b = e.target.closest("[data-rdel]"); if (b) { P.runs = P.runs.filter((r) => r.id !== b.dataset.rdel); save(); all(); } });
  function dl(name, text, type) { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 800); }
  document.querySelectorAll("[data-x]").forEach((b) => b.addEventListener("click", () => b.dataset.x === "csv" ? dl("ai-visibility.csv", V.toCsv(proj(), P.runs, s.csv_head), "text/csv") : dl("ai-visibility.json", JSON.stringify(P, null, 1), "application/json")));
  $("#v-imp").addEventListener("change", async (e) => { const f = e.target.files[0]; if (!f) return; try { const o = JSON.parse(await f.text()); if (Array.isArray(o.runs) && Array.isArray(o.prompts)) { P = o; for (const [id, k] of Object.entries(map)) $("#" + id).value = P[k] || ""; save(); all(); } } catch { /* */ } e.target.value = ""; });

  function all() {
    $("#v-demo").hidden = !P.demo;
    $("#v-prompts").innerHTML = P.prompts.map((p, i) => `<li><span>${esc(p)}</span><button type="button" class="v-btn v-sm" data-copy="${i}">${esc(s.copy)}</button><button type="button" class="v-x" data-pdel="${i}" aria-label="${esc(s.del_)}">✕</button></li>`).join("");
    const used = [...new Set([...P.prompts, ...P.runs.map((r) => r.prompt)])]; const cur = $("#v-prompt").value;
    $("#v-prompt").innerHTML = used.map((p) => `<option${p === cur ? " selected" : ""}>${esc(p)}</option>`).join("");
    const pj = proj(), g = V.aggregate(pj, P.runs); $("#v-none").hidden = g.total > 0; document.querySelector(".v-panels").hidden = g.total === 0;
    const sb = g.sov[0] || { share: 0, avgRank: null };
    $("#v-kpi").innerHTML = [[s.k_runs, g.total], [s.k_share, g.total ? Math.round(sb.share * 100) + " %" : "—"], [s.k_rank, sb.avgRank ?? "—"], [s.k_cited, g.total ? `${g.brandCited} / ${g.total}` : "—"]].map(([k, v]) => `<div><b>${esc(v)}</b><span>${esc(k)}</span></div>`).join("");
    $("#v-sov").innerHTML = g.sov.filter((x) => x.name).map((x) => `<div class="v-bar${x.key === "brand" ? " is-brand" : ""}"><span>${esc(x.name)}</span><i style="--w:${Math.round(x.share * 100)}%"></i><b>${Math.round(x.share * 100)} %</b><small>${x.avgRank ? "#" + x.avgRank : ""}</small></div>`).join("");
    // динамика: доля по датам
    const T = g.trend; if (T.length) { const W = 320, H = 110, xs = (i) => T.length === 1 ? W / 2 : 30 + i * (W - 60) / (T.length - 1), ys = (v) => H - 18 - v * (H - 34);
      $("#v-trend").innerHTML = `<svg viewBox="0 0 ${W} ${H}" class="v-chart" role="img" aria-label="${esc(s.trend)}"><line x1="10" x2="${W - 10}" y1="${ys(0)}" y2="${ys(0)}" class="ax"/><line x1="10" x2="${W - 10}" y1="${ys(1)}" y2="${ys(1)}" class="ax dash"/><polyline points="${T.map((t, i) => `${xs(i)},${ys(t.share)}`).join(" ")}" class="ln"/>${T.map((t, i) => `<circle cx="${xs(i)}" cy="${ys(t.share)}" r="4" class="pt"/><text x="${xs(i)}" y="${H - 3}" text-anchor="middle">${esc(new Date(t.date + "T12:00:00Z").toLocaleDateString(loc, { day: "numeric", month: "short" }))}</text><text x="${xs(i)}" y="${ys(t.share) - 8}" text-anchor="middle" class="v">${Math.round(t.share * 100)}%</text>`).join("")}</svg>`; } else $("#v-trend").innerHTML = "";
    $("#v-matrix").innerHTML = g.total ? `<table class="v-mx"><thead><tr><th></th>${g.engines.map((e) => `<th>${esc(e)}</th>`).join("")}</tr></thead><tbody>${g.matrix.map((r) => `<tr><th>${esc(r.prompt)}</th>${r.cells.map((c) => `<td>${c ? `<span class="v-cell ${c.mentioned ? "yes" : "no"}">${c.mentioned ? "#" + c.rank : "—"}${c.cited ? " ↗" : ""}</span>` : ""}</td>`).join("")}</tr>`).join("")}</tbody></table>` : "";
    $("#v-doms").innerHTML = g.domains.map(([d, n]) => `<li><span>${esc(d)}</span><b>${n}</b></li>`).join("");
    $("#v-runs").innerHTML = P.runs.slice().sort((a, b) => (a.date < b.date ? 1 : -1)).map((r) => { const a = V.analyze(r.answer, pj); return `<li><span class="v-cell ${a.mentioned ? "yes" : "no"}">${a.mentioned ? "#" + a.rank : "—"}</span><span><b>${esc(r.engine)}</b> · ${esc(new Date(r.date + "T12:00:00Z").toLocaleDateString(loc))}<small>${esc(r.prompt)}</small></span><button type="button" class="v-x" data-rdel="${r.id}" aria-label="${esc(s.del_)}">✕</button></li>`; }).join("");
  }
  all(); live();
})();
