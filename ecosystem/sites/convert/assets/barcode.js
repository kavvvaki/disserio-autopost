/* Генератор штрихкодов (JsBarcode), всё в браузере. */
(() => {
  const $ = (i) => document.getElementById(i), S = window.__C.s; let ok = false;
  function go() {
    const v = $("bv").value.trim(); ok = false;
    if (!v) { $("bo").textContent = S.bc_bad; return; }
    try {
      JsBarcode("#bcv", v, { format: $("bt").value, width: Math.min(6, Math.max(1, +$("bw").value || 2)), height: Math.min(300, Math.max(30, +$("bh").value || 110)), displayValue: true, margin: 14, background: "#ffffff", lineColor: "#000000", font: "IBM Plex Mono", valid: (r) => { ok = r; } });
    } catch { ok = false; }
    $("bo").textContent = ok ? S.bc_ok : S.bc_bad; $("bo").className = "c-live " + (ok ? "ok" : "err"); $("bd").disabled = !ok;
  }
  function init() { ["bt", "bv", "bw", "bh"].forEach((i) => $(i).addEventListener("input", go)); $("bd").onclick = () => ok && $("bcv").toBlob((b) => { const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = "barcode-" + $("bv").value.trim() + ".png"; a.click(); }); go(); }
  window.JsBarcode ? init() : window.addEventListener("load", init);
})();
