/* business: простая модель окупаемости и график накопленного денежного потока. */
(() => {
  const T = (window.__V || {}).s || {}, $ = (i) => document.getElementById(i); if (!$("bz-inv")) return;
  const loc = (window.__V || {}).lang === "en" ? "en" : "ru";
  const fm = (x) => Math.round(x).toLocaleString(loc);
  function upd() {
    const v = (k) => Math.max(0, +$("bz-" + k).value || 0);
    const p = (v("price") - v("var")) * v("vol") - v("fix"), inv = v("inv");
    $("bz-profit").textContent = fm(p); $("bz-profit").classList.toggle("neg", p < 0);
    const pb = p > 0 ? Math.ceil(inv / p) : null; $("bz-pb").textContent = pb ? `${pb} ${T.mo}` : T.never;
    const pts = []; let c = -inv; for (let m = 0; m <= 24; m++) { pts.push(c); c += p; }
    const mx = Math.max(...pts, 1), mn = Math.min(...pts, -1), y = (x) => 10 + (mx - x) / (mx - mn) * 180, X = (m) => (m / 24) * 470 + 5;
    const path = pts.map((q, m) => `${m ? "L" : "M"}${X(m).toFixed(1)} ${y(q).toFixed(1)}`).join(" ");
    const grid = [0, 6, 12, 18, 24].map((m) => `<line class="g" x1="${X(m)}" y1="10" x2="${X(m)}" y2="190"/><text x="${m === 24 ? X(m) - 14 : X(m) + 3}" y="198">${m}</text>`).join("");
    $("bz-chart").innerHTML = `${grid}<line class="z" x1="5" x2="475" y1="${y(0)}" y2="${y(0)}"/><path class="a" d="${path} L${X(24)} ${y(0)} L${X(0)} ${y(0)} Z"/><path class="l" d="${path}"/>${pb && pb <= 24 ? `<circle cx="${X(pb)}" cy="${y(0)}" r="5"/>` : ""}`;
  }
  document.querySelectorAll(".bz-in input").forEach((i) => i.addEventListener("input", upd)); upd();
})();
