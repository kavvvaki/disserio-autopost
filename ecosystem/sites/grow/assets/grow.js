/* grow.disserio.com — разбор выгрузки и калькулятор A/B. Данные — в этом браузере. */
(function () {
  "use strict";
  const G = window.GrowEngine, D = JSON.parse(document.getElementById("g-data").textContent), s = D.s, lang = D.lang;
  const $ = (q) => document.querySelector(q);
  const esc = (x) => String(x ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const tpl = (k, o) => String(s[k] || "").replace(/\{(\w+)\}/g, (_, x) => o[x]);
  const loc = lang === "kk" ? "kk-KZ" : lang === "en" ? "en-GB" : "ru-RU";
  const n0 = (x) => isFinite(x) ? Math.round(x).toLocaleString(loc) : "—";
  const pct = (x, d = 0) => isFinite(x) ? (x * 100).toLocaleString(loc, { maximumFractionDigits: d, minimumFractionDigits: d }) + " %" : "—";
  const sgn = (x) => isFinite(x) ? (x >= 0 ? "+" : "−") + Math.abs(Math.round(x * 100)) + " %" : "—";
  const page = ($("[data-page]") || {}).dataset?.page;

  // =================== A/B ===================
  if (page === "ab") {
    const v = (id) => +$(id).value;
    const run = () => {
      const r = G.abTest(v("#ab-na"), v("#ab-ca"), v("#ab-nb"), v("#ab-cb"));
      $("#ab-ctra").textContent = r.error ? "" : pct(r.p1, 2); $("#ab-ctrb").textContent = r.error ? "" : pct(r.p2, 2);
      $("#ab-res").innerHTML = r.error ? "" : `<div class="g-kpi"><div><b>${sgn(r.lift)}</b><span>${esc(s.r_lift)}</span></div><div><b>${(r.ci[0] * 100).toFixed(2)} … ${(r.ci[1] * 100).toFixed(2)} п.п.</b><span>${esc(s.r_ci)}</span></div><div><b>${r.p < 0.001 ? "< 0,001" : r.p.toLocaleString(loc, { maximumFractionDigits: 3 })}</b><span>${esc(s.r_p)}</span></div></div><p class="g-verdict ${r.significant ? "yes" : "no"}">${esc(r.significant ? s.sig : s.nosig)}</p>`;
      const b = v("#ss-b") / 100, l = v("#ss-l") / 100; $("#ss-res").textContent = b > 0 && b < 1 && l > 0 ? tpl("ss_res", { n: n0(G.sampleSize(b, l)) }) : "";
    };
    document.querySelectorAll("input").forEach((i) => i.addEventListener("input", run)); run(); return;
  }
  if (page !== "lab") return;

  // =================== разбор канала ===================
  const KEY = "disserio-grow-v1";
  let st = null; try { st = JSON.parse(localStorage.getItem(KEY)); } catch { /* */ }
  function demoCsv() {
    // вымышленный канал: 4 месяца, ~3 публикации в неделю; после смены обложек просмотры растут — пример помечен
    let seed = 7; const r = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
    const start = new Date(); start.setDate(start.getDate() - 120); start.setHours(0, 0, 0, 0); const dec = new Date(start); dec.setDate(dec.getDate() + 70);
    const rows = ["date;title;views;likes;comments;format"]; let i = 0;
    for (let d = new Date(start); d < new Date(); d.setDate(d.getDate() + 1)) {
      const wd = (d.getDay() + 6) % 7; if (![0, 2, 4].includes(wd) && r() > 0.15) continue;
      const shorts = r() > 0.45, eve = r() > 0.4, h = eve ? 18 + Math.floor(r() * 3) : 9 + Math.floor(r() * 3);
      let v = 700 + r() * 600; if (shorts) v *= 1.5; if (eve) v *= 1.25; if (wd === 4) v *= 1.15; if (d >= dec) v *= 1.45;
      const t = D.titles[i++ % D.titles.length]; if (/\?/.test(t)) v *= 1.1;
      const ds = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`, dt = `${ds} ${String(h).padStart(2, "0")}:${r() > 0.5 ? "00" : "30"}`;
      rows.push([dt, t, Math.round(v), Math.round(v * (0.03 + r() * 0.03)), Math.round(v * 0.004 * r() * 3), shorts ? "Shorts" : "Video"].join(";"));
    }
    return { csv: rows.join("\n"), decs: [{ date: `${dec.getFullYear()}-${String(dec.getMonth() + 1).padStart(2, "0")}-${String(dec.getDate()).padStart(2, "0")}`, text: D.dec }] };
  }
  if (!st || !st.csv) { const d = demoCsv(); st = { csv: d.csv, decs: d.decs, demo: true }; }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch { /* quota: большие выгрузки не сохраняем */ } };
  let posts = [];
  function use(text, demo) {
    const r = G.load(text); $("#g-err").textContent = "";
    if (!r.posts.length) { $("#g-err").textContent = s.need; return false; }
    st = { csv: text, decs: demo ? st.decs : (st.demo ? [] : st.decs || []), demo: !!demo }; save(); posts = r.posts;
    $("#g-cols").textContent = s.cols + ": " + Object.keys(r.map).map((k) => s["c_" + k]).join(", ");
    render(); return true;
  }
  $("#g-file").addEventListener("change", async (e) => { const f = e.target.files[0]; if (f) use(await f.text(), false); e.target.value = ""; });
  $("#g-parse").onclick = () => use($("#g-paste").value, false);
  $("#g-decf").addEventListener("submit", (e) => { e.preventDefault(); const f = new FormData(e.target); st.decs.push({ date: f.get("date"), text: f.get("text") }); save(); e.target.reset(); render(); });
  $("#g-decs").addEventListener("click", (e) => { const b = e.target.closest("[data-del]"); if (b) { st.decs.splice(+b.dataset.del, 1); save(); render(); } });

  function chart() {
    const w = G.weekly(posts), ws = w.weeks; if (!ws.length) return "";
    const W = 760, H = 220, pl = 46, pb = 26, max = Math.max(...ws.map((x) => x.views)) * 1.1, bw = (W - pl - 10) / ws.length;
    const x = (i) => pl + i * bw, y = (v) => H - pb - v / max * (H - pb - 14);
    const maxP = Math.max(...ws.map((x) => x.posts)), yp = (v) => H - pb - v / maxP * (H - pb - 40);
    let g = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(s.chart)}">`;
    for (let k = 0; k <= 3; k++) { const v = max * k / 3; g += `<line x1="${pl}" x2="${W - 10}" y1="${y(v)}" y2="${y(v)}" class="gl"/><text x="${pl - 6}" y="${y(v) + 4}" text-anchor="end">${n0(v / 1000)}k</text>`; }
    ws.forEach((wk, i) => { g += `<rect x="${x(i) + 2}" y="${y(wk.views)}" width="${Math.max(2, bw - 4)}" height="${H - pb - y(wk.views)}" class="bar"><title>${esc(wk.week)}: ${n0(wk.views)}</title></rect>`; if (i % Math.ceil(ws.length / 8) === 0) g += `<text x="${x(i) + bw / 2}" y="${H - 8}" text-anchor="middle">${esc(new Date(wk.week + "T12:00:00").toLocaleDateString(loc, { day: "numeric", month: "short" }))}</text>`; });
    g += `<polyline class="pl" points="${ws.map((wk, i) => `${x(i) + bw / 2},${yp(wk.posts)}`).join(" ")}"/>`;
    const t0 = Date.parse(ws[0].week), t1 = Date.parse(ws.at(-1).week) + 6048e5;
    st.decs.forEach((d) => { const t = Date.parse(d.date + "T00:00:00"); if (t < t0 || t > t1) return; const px = pl + (t - t0) / (t1 - t0) * (W - pl - 10); g += `<line x1="${px}" x2="${px}" y1="10" y2="${H - pb}" class="dec"/><circle cx="${px}" cy="12" r="5" class="decd"/><text x="${px + 8}" y="16" class="dect">${esc(d.text.slice(0, 40))}</text>`; });
    return g + `</svg><p class="g-legend"><i class="lb"></i>${esc(s.chart)} <i class="lp"></i>${esc(s.ch_posts)}</p>`;
  }
  function render() {
    $("#g-demo").hidden = !st.demo;
    const w = G.weekly(posts), med = G.median(posts.map((p) => p.views)), er = G.median(posts.map(G.er));
    $("#g-kpi").innerHTML = [[s.k_posts, posts.length], [s.k_week, w.perWeek.toLocaleString(loc)], [s.k_med, n0(med)], [s.k_er, pct(er, 1)]].map(([k, v]) => `<div><b>${esc(v)}</b><span>${esc(k)}</span></div>`).join("");
    $("#g-chart").innerHTML = chart();
    $("#g-decs").innerHTML = st.decs.map((d, i) => { const e = G.effect(posts, d.date, 8); return `<li><time>${esc(new Date(d.date + "T12:00:00").toLocaleDateString(loc))}</time> <b>${esc(d.text)}</b><span>${esc(tpl("dec_eff", { b: n0(e.before), a: n0(e.after), c: sgn(e.change), nb: e.nb, na: e.na }))}</span><button type="button" class="g-x" data-del="${i}" aria-label="×">✕</button></li>`; }).join("");
    const t = G.timing(posts), hrs = ["0–3", "3–6", "6–9", "9–12", "12–15", "15–18", "18–21", "21–24"];
    const cell = (d, h) => { const ps = posts.filter((p) => (p.date.getDay() + 6) % 7 === d && Math.floor(p.date.getHours() / 3) === h); if (ps.length < 2) return `<td></td>`; const m = G.median(ps.map((p) => p.views)); const k = Math.min(1, m / (t.overall * 2)); return `<td style="--k:${k.toFixed(2)}" title="${esc(s.wd[d])} ${hrs[h]}: ${n0(m)} (${ps.length})">${n0(m / 1000 * 10) / 10 >= 1 ? (m / 1000).toFixed(1) + "k" : n0(m)}</td>`; };
    $("#g-heat").innerHTML = `<table class="g-heat"><thead><tr><th></th>${hrs.map((h) => `<th>${h}</th>`).join("")}</tr></thead><tbody>${s.wd.map((d, i) => `<tr><th>${esc(d)}</th>${hrs.map((_, h) => cell(i, h)).join("")}</tr>`).join("")}</tbody></table>`;
    $("#g-best").textContent = t.bestCell && t.bestCell.lift > 0 ? tpl("best", { d: s.wd[t.bestCell.day], h: hrs[t.bestCell.slot], l: sgn(t.bestCell.lift).replace("+", ""), n: t.bestCell.n }) : s.nobest;
    const f = G.formats(posts);
    $("#g-fmt").innerHTML = `<table class="g-tbl"><thead><tr><th></th><th>${esc(s.f_n)}</th><th>${esc(s.f_med)}</th><th>${esc(s.f_er)}</th></tr></thead><tbody>${f.map((x) => `<tr><th>${esc(x.format)}</th><td>${x.n}</td><td>${n0(x.med)}</td><td>${pct(x.er, 1)}</td></tr>`).join("")}</tbody></table>`;
    const tt = G.titles(posts);
    $("#g-tit").innerHTML = `<table class="g-tbl"><thead><tr><th>${esc(s.t_len)}</th><th>${esc(s.f_n)}</th><th>${esc(s.f_med)}</th></tr></thead><tbody>${tt.length.map((x) => `<tr><th>${x.from}–${x.to > 999 ? "…" : x.to}</th><td>${x.n}</td><td>${n0(x.med)}</td></tr>`).join("")}</tbody></table>
<p class="g-pair">${esc(s.t_q)}: ${esc(s.yes)} ${n0(tt.question.yes)} · ${esc(s.no)} ${n0(tt.question.no)}</p><p class="g-pair">${esc(s.t_num)}: ${esc(s.yes)} ${n0(tt.number.yes)} · ${esc(s.no)} ${n0(tt.number.no)}</p>`;
    const tp = G.top(posts, 5), li = (p) => `<li><b>${esc(p.title || "—")}</b><span>${n0(p.views)} · ${esc(p.date.toLocaleDateString(loc))}${p.format ? " · " + esc(p.format) : ""}</span></li>`;
    $("#g-topb").innerHTML = tp.best.map(li).join(""); $("#g-topw").innerHTML = tp.worst.map(li).join("");
  }
  $("#g-rep").onclick = () => {
    const w = G.weekly(posts), t = G.timing(posts), f = G.formats(posts), L = [s.h1, new Date().toLocaleDateString(loc), "", `${s.k_posts}: ${posts.length}`, `${s.k_week}: ${w.perWeek}`, `${s.k_med}: ${n0(G.median(posts.map((p) => p.views)))}`, "", $("#g-best").textContent, "", s.fmt + ":", ...f.map((x) => `  ${x.format}: ${x.n}, ${n0(x.med)}`), "", ...st.decs.map((d) => { const e = G.effect(posts, d.date); return `${d.date} ${d.text}: ${n0(e.before)} → ${n0(e.after)} (${sgn(e.change)})`; }), "", s.limits];
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([L.join("\n")], { type: "text/plain" })); a.download = "channel-report.txt"; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 800);
  };
  use(st.csv, st.demo);
})();
