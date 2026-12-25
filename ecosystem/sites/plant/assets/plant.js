/* plant.disserio.com — бирки с QR и инженерные калькуляторы. Всё в браузере. */
(function () {
  "use strict";
  const P = window.PlantEngine, C = window.__PL || {}, s = C.s || {}, lang = C.lang || "ru";
  const $ = (q, r = document) => r.querySelector(q);
  const esc = (x) => String(x ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const loc = ({ kk: "kk-KZ", en: "en-GB", ru: "ru-RU" }[lang] || lang);
  const f = (x, d = 3) => isFinite(x) ? x.toLocaleString(loc, { maximumFractionDigits: d }) : "—";
  const page = ($("[data-page]") || {}).dataset?.page;
  function download(name, text, type) { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 800); }

  // =================== бирки ===================
  if (page === "labels") {
    if (window.qrcode) window.qrcode.stringToBytes = window.qrcode.stringToBytesFuncs["UTF-8"];
    const F = P.FIELDS, L = Object.fromEntries(F.map((k) => [k, s["f_" + k]]));
    const KEY = "disserio-plant-labels-v1";
    let mode = "one";
    try { const st = JSON.parse(localStorage.getItem(KEY)); if (st) { F.forEach((k) => { if (st.one && k in st.one) $("#l-" + k).value = st.one[k]; }); $("#l-csv").value = st.csv || ""; ["size", "style"].forEach((k) => st[k] && ($("#l-" + k).value = st[k])); } } catch { /* */ }
    const one = () => Object.fromEntries(F.map((k) => [k, $("#l-" + k).value.trim()]));
    const items = () => mode === "one" ? [one()] : P.rowsToItems(P.parseCsv($("#l-csv").value));
    const dims = () => $("#l-size").value.split("x").map(Number);
    const short = ((o) => o[lang] || o.en)({ ru: { inv: "Инв. №", serial: "Зав. №", model: "Модель", year: "Год", place: "Место", owner: "Отв.", next: "ТО до", maker: "Изг." },
      en: { inv: "Asset", serial: "S/N", model: "Model", year: "Year", place: "Loc.", owner: "Resp.", next: "Service by", maker: "Mfr." },
      kk: { inv: "Инв. №", serial: "Зауыт. №", model: "Моделі", year: "Жылы", place: "Орны", owner: "Жауапты", next: "ТҚ дейін", maker: "Өндір." } });
    // ширина текста меряется на canvas тем же шрифтом, что в бирке
    const mctx = document.createElement("canvas").getContext("2d");
    const tw_ = (t, size, bold) => { mctx.font = `${bold ? 700 : 400} ${size * 10}px Commissioner, Arial, sans-serif`; return mctx.measureText(t).width / 10; };
    function fit(t, size, width, bold) { if (tw_(t, size, bold) <= width) return t; let a = t; while (a.length > 1 && tw_(a + "…", size, bold) > width) a = a.slice(0, -1); return a.trimEnd() + "…"; }
    function wrap(text, size, width, max, bold) {
      const words = String(text).split(/\s+/), lines = []; let cur = "";
      for (const w of words) { const t = cur ? cur + " " + w : w; if (tw_(t, size, bold) > width && cur) { lines.push(cur); cur = w; } else cur = t; }
      if (cur) lines.push(cur); if (lines.length > max) { lines.length = max; lines[max - 1] += " …"; } return lines.map((l) => fit(l, size, width, bold));
    }
    function label(o, w, h, style, ox = 0, oy = 0) {
      const tall = h > w * 1.2, pad = Math.max(3, Math.min(w, h) * 0.06);
      const qs = tall ? Math.min(w - pad * 2, h * 0.45) : Math.min(h - pad * 2, w * 0.36);
      const qx = tall ? (w - qs) / 2 : w - pad - qs, qy = tall ? h - pad - qs : (h - qs) / 2;
      const tw = tall ? w - pad * 2 : w - pad * 2.6 - qs, th = tall ? h - pad * 3 - qs : h - pad * 2;
      const bg = style === "plate" ? "#d9dcdf" : style === "warn" ? "#ffd43b" : "#ffffff", ink = "#111";
      const q = P.qrSvg(window.qrcode, P.qrPayload(o, L) || "-", { ecc: "M", margin: 1, x: ox + qx, y: oy + qy, size: qs });
      const rows = ["inv", "serial", "model", "place", "next", "owner", "year"].filter((k) => o[k]);
      let titleSize = Math.max(2.6, Math.min(h * 0.1, 6));
      const longest = String(o.name || o.inv || "—").split(/\s+/).reduce((a, b) => (b.length > a.length ? b : a), "");
      while (titleSize > 2.6 && tw_(longest, titleSize, true) > tw) titleSize -= 0.2;
      const rowSize = Math.max(1.9, Math.min(th / (rows.length + 3.2), titleSize * 0.62));
      const title = wrap(o.name || o.inv || "—", titleSize, tw, 2, true);
      let y = oy + pad + titleSize, out = "";
      out += `<rect x="${ox}" y="${oy}" width="${w}" height="${h}" rx="${style === "tag" ? 2 : 3}" fill="${bg}" stroke="${ink}" stroke-width="${style === "tag" ? 0.3 : 0.5}"/>`;
      if (style === "plate") { const r = 1.1, m = pad * 0.55; for (const [cx, cy] of [[m, m], [w - m, m], [m, h - m], [w - m, h - m]]) out += `<circle cx="${ox + cx}" cy="${oy + cy}" r="${r}" fill="#9aa0a6" stroke="#5f6368" stroke-width="0.25"/>`; }
      if (style === "warn") { let d = ""; for (let x = 1.5; x <= w - 7.5; x += 6) d += `M${ox + x} ${oy + h - 0.8}l3 -3h3l-3 3z`; out += `<path d="${d}" fill="${ink}"/>`; }
      out += `<rect x="${ox + qx}" y="${oy + qy}" width="${qs}" height="${qs}" fill="#fff"/><path d="${q.path}" fill="${ink}"/>`;
      title.forEach((t, i) => { out += `<text x="${ox + pad}" y="${y + i * titleSize * 1.12}" font-size="${titleSize}" font-weight="700" fill="${ink}">${esc(t)}</text>`; });
      y += (title.length - 1) * titleSize * 1.12 + rowSize * 1.7;
      const lim = tall ? 99 : Math.floor((oy + h - pad - y) / (rowSize * 1.32)) + 1;
      rows.slice(0, lim).forEach((k, i) => {
        const val = k === "next" && /^\d{4}-\d{2}-\d{2}$/.test(o[k]) ? new Date(o[k] + "T12:00").toLocaleDateString(loc) : o[k];
        const lab = short[k] + ": ", lw = tw_(lab, rowSize, false), vv = fit(String(val), rowSize, Math.max(4, tw - lw), true);
        out += `<text x="${ox + pad}" y="${y + i * rowSize * 1.32}" font-size="${rowSize}" fill="${ink}"><tspan fill="#444">${esc(lab)}</tspan><tspan font-weight="700">${esc(vv)}</tspan></text>`;
      });
      return out;
    }
    const FONT = `font-family="Commissioner, Arial, sans-serif"`;
    function svgOf(list, w, h, cols) {
      cols = Math.max(1, Math.min(cols, list.length));
      const gap = 4, W = cols * w + (cols - 1) * gap, rows = Math.ceil(list.length / cols), H = rows * h + (rows - 1) * gap;
      return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}mm" height="${H}mm" viewBox="0 0 ${W} ${H}" ${FONT}>${list.map((o, i) => label(o, w, h, $("#l-style").value, (i % cols) * (w + gap), Math.floor(i / cols) * (h + gap))).join("")}</svg>`;
    }
    function expanded() { const n = Math.max(1, Math.min(50, +$("#l-copies").value || 1)); return items().flatMap((o) => Array(n).fill(o)); }
    function render() {
      const [w, h] = dims(), list = items(), o = list[0] || { name: "—" };
      $("#l-preview").innerHTML = svgOf([o], w, h, 1).replace(/width="[\d.]+mm" height="[\d.]+mm"/, `class="pl-svg" style="aspect-ratio:${w}/${h}"`);
      $("#l-qrnote").textContent = o.url && /^https?:\/\//i.test(o.url) ? s.qr_url : s.qr_text;
      $("#l-count").textContent = mode === "batch" ? (s.csv_ok || "").replace("{n}", list.length) : "";
      try { localStorage.setItem(KEY, JSON.stringify({ one: one(), csv: $("#l-csv").value, size: $("#l-size").value, style: $("#l-style").value })); } catch { /* */ }
    }
    function sheet() {
      const [w, h] = dims(), cols = Math.max(1, Math.floor((210 - 16 + 4) / (w + 4))), rows = Math.max(1, Math.floor((297 - 16 + 4) / (h + 4))), per = cols * rows, all = expanded(), pages = [];
      for (let i = 0; i < all.length; i += per) pages.push(all.slice(i, i + per));
      $("#l-sheet").innerHTML = pages.map((pg) => `<div class="pl-a4">${svgOf(pg, w, h, cols)}</div>`).join("");
    }
    document.querySelectorAll("[data-mode]").forEach((b) => b.addEventListener("click", () => {
      mode = b.dataset.mode; document.querySelectorAll("[data-mode]").forEach((x) => x.setAttribute("aria-selected", String(x === b)));
      $("#l-one").hidden = mode !== "one"; $("#l-batch").hidden = mode !== "batch"; render();
    }));
    document.querySelector(".pl-work").addEventListener("input", render);
    $("#l-csvfile").addEventListener("change", async (e) => { const fl = e.target.files[0]; if (fl) { $("#l-csv").value = await fl.text(); render(); } });
    $("#l-tpl").onclick = () => download("birki.csv", "\ufeff" + [F.map((k) => s["f_" + k]).join(";"), F.map((k) => s["v_" + k] || "").join(";")].join("\n"), "text/csv");
    $("#l-print").onclick = () => { sheet(); window.print(); };
    $("#l-svg").onclick = () => { const [w, h] = dims(); download(mode === "one" ? "birka.svg" : "birki.svg", `<?xml version="1.0" encoding="UTF-8"?>\n` + svgOf(expanded(), w, h, Math.max(1, Math.floor(198 / (w + 4)))), "image/svg+xml"); };
    addEventListener("beforeprint", sheet);
    render();
  }

  // =================== калькуляторы ===================
  if (page === "calc") {
    const v = (id) => { const x = $(id).value.trim().replace(",", "."); return x === "" ? null : +x; };
    const out = (k, rows) => { $("#o-" + k).innerHTML = rows.map(([a, b]) => `<span>${esc(a)}</span><b>${b}</b>`).join(""); };
    const U = !/^(ru|kk)$/.test(lang) ? { V: "V", A: "A", O: "Ω", W: "W", kW: "kW", kVA: "kVA", kvar: "kvar", ms: "m/s", mm: "mm" } : { V: "В", A: "А", O: "Ом", W: "Вт", kW: "кВт", kVA: "кВ·А", kvar: "квар", ms: "м/с", mm: "мм" };
    function ohm() {
      const r = P.ohm({ U: v("#c-u"), I: v("#c-i"), R: v("#c-r"), P: v("#c-p") });
      if (r.error) { $("#o-ohm").innerHTML = `<span class="pl-err">${esc(s["e_" + r.error])}</span>`; return; }
      out("ohm", [["U", `${f(r.U)} ${U.V}`], ["I", `${f(r.I)} ${U.A}`], ["R", `${f(r.R)} ${U.O}`], ["P", `${f(r.P)} ${U.W}`]]);
    }
    function p3() { const r = P.threePhase(v("#c-u3"), v("#c-i3"), v("#c-c3")); out("3ph", [[s.r_active, `${f(r.P / 1000, 2)} ${U.kW}`], [s.r_full, `${f(r.S / 1000, 2)} ${U.kVA}`], [s.r_react, `${f(r.Q / 1000, 2)} ${U.kvar}`]]); }
    function mot() { out("mot", [[s.r_cur, `${f(P.motorCurrent(v("#c-pk"), v("#c-um"), v("#c-cm"), v("#c-em")), 1)} ${U.A}`]]); }
    function vd() {
      const r = P.voltageDrop({ phases: +$("#c-ph").value, U: v("#c-uv"), I: v("#c-iv"), L: v("#c-l"), S: v("#c-s"), mat: $("#c-mat").value, cos: v("#c-cv") });
      out("vd", [[s.r_drop, `${f(r.dU, 2)} ${U.V} · ${f(r.pct, 2)} %`], [s.r_res, `${f(r.R, 4)} ${U.O}`]]);
      $("#o-vd").classList.toggle("is-hi", r.pct > 5);
    }
    function pipe() { out("pipe", [[s.r_v, `${f(P.velocity(v("#c-q"), v("#c-d")), 2)} ${U.ms}`], [s.r_d, `${f(P.diameterFor(v("#c-q"), v("#c-v")), 1)} ${U.mm}`]]); }
    function fill() {
      const c = $("#c-cat").value, keys = Object.keys(P.UNITS[c]);
      ["#c-from", "#c-to"].forEach((q, i) => { $(q).innerHTML = keys.map((k) => `<option>${esc(k)}</option>`).join(""); $(q).selectedIndex = Math.min(i, keys.length - 1); });
      if (c === "pressure") { $("#c-from").value = "bar"; $("#c-to").value = "psi"; } unit();
    }
    function unit() { const x = v("#c-x"); if (x === null) { $("#o-unit").innerHTML = ""; return; } const a = $("#c-from").value, b = $("#c-to").value; out("unit", [[`${f(x, 6)} ${a}`, `${f(P.convert($("#c-cat").value, x, a, b), 6)} ${b}`]]); }
    const map = { ohm, "3ph": p3, mot, vd, pipe, unit };
    document.querySelectorAll(".pl-plate").forEach((pl) => pl.addEventListener("input", (e) => { const k = pl.id.slice(2); if (k === "unit" && e.target.id === "c-cat") fill(); else map[k](); }));
    ohm(); p3(); mot(); vd(); pipe(); fill();
  }
})();
