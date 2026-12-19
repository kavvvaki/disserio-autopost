/* store.disserio.com — предпросмотр листов и сборка файлов в браузере. */
(function () {
  "use strict";
  const SE = window.StoreEngine, D = JSON.parse(document.getElementById("s-data").textContent), s = D.s, lang = D.lang;
  const $ = (q) => document.querySelector(q);
  const esc = (x) => String(x ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const loc = lang === "kk" ? "kk-KZ" : lang === "en" ? "en-GB" : "ru-RU";
  const today = new Date().toISOString().slice(0, 10);
  const fmtCell = (c) => {
    if (c == null || c === "") return "";
    const o = typeof c === "object" ? c : { v: c };
    if (o.t === "d") return new Date(o.v + "T12:00:00Z").toLocaleDateString(loc);
    if (o.s === 5) return Math.round(o.v * 100) + " %";
    if (typeof o.v === "number") return o.v.toLocaleString(loc, { maximumFractionDigits: o.s === 2 ? 0 : 2 });
    return o.v;
  };
  // предпросмотр: как лист таблицы — буквы столбцов, номера строк, формулы показываются значками
  function table(sh, rows = 6) {
    const cols = sh.rows[0].length;
    return `<table class="s-grid"><thead><tr><th></th>${Array.from({ length: cols }, (_, i) => `<th>${SE.col(i)}</th>`).join("")}</tr></thead><tbody>${sh.rows.slice(0, rows).map((r, ri) =>
      `<tr><th>${ri + 1}</th>${Array.from({ length: cols }, (_, ci) => { const c = r[ci], o = c && typeof c === "object" ? c : {}; const cls = [ri === 0 ? "h" : "", o.f ? "f" : "", o.s === 6 ? "in" : "", o.s === 7 ? "tot" : "", typeof o.v === "number" && o.v < 0 && o.s === 7 ? "neg" : ""].filter(Boolean).join(" ");
        return `<td class="${cls}"${o.f ? ` title="=${esc(o.f)}"` : ""}>${esc(fmtCell(c))}</td>`; }).join("")}</tr>`).join("")}</tbody></table>`;
  }
  const sheets = {
    ue: () => SE.unitEconomics(s, s.ue_items),
    cp: () => SE.contentPlan(s, $("#o-cp-start").value || today, 4),
    eq: () => SE.equipment(s, today, s.eq_items),
  };
  function previews() {
    for (const k of ["ue", "cp", "eq"]) $("#pv-" + k).innerHTML = table(sheets[k](), k === "cp" ? 7 : 4);
    const fr = SE.frame($("#o-fr-fmt").value); $("#pv-fr").innerHTML = SE.frameSvg(fr).replace(/width="\d+mm" height="\d+mm"/, `class="s-frame" style="aspect-ratio:${fr.W}/${fr.H}"`);
  }
  $("#o-cp-start").value = today;
  $("#o-cp-start").addEventListener("input", previews); $("#o-fr-fmt").addEventListener("change", previews);
  function dl(name, data, type) { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([data], { type })); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 800); }
  const names = { ue: "unit-economics", cp: "content-plan", eq: "maintenance-schedule" };
  document.querySelectorAll("[data-get]").forEach((b) => b.addEventListener("click", async () => {
    const k = b.dataset.get;
    if (k === "fr-dxf" || k === "fr-svg") { const f = $("#o-fr-fmt").value, fr = SE.frame(f); return k === "fr-dxf" ? dl(`frame-${f}.dxf`, SE.frameDxf(fr), "application/dxf") : dl(`frame-${f}.svg`, `<?xml version="1.0" encoding="UTF-8"?>\n` + SE.frameSvg(fr), "image/svg+xml"); }
    const bytes = await SE.xlsx(window.JSZip, [sheets[k]()]);
    dl(`${names[k]}.xlsx`, bytes, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
  }));
  previews();
})();
