/* automation: расчёт освобождённых часов и вкладки «было/стало» на телефоне. */
(() => {
  const T = (window.__V || {}).s || {}, $ = (i) => document.getElementById(i);
  if (!$("au-req")) return;
  const loc = (window.__V || {}).lang === "en" ? "en" : "ru";
  function upd() {
    for (const k of ["req", "man", "auto", "days"]) $(`au-${k}-o`).textContent = $(`au-${k}`).value;
    const h = (+$("au-req").value * Math.max(0, +$("au-man").value - +$("au-auto").value) * +$("au-days").value) / 60;
    $("au-saved").textContent = `${Math.round(h).toLocaleString(loc)} ${T.h}`;
  }
  document.querySelectorAll(".au-calc input").forEach((i) => i.addEventListener("input", upd)); upd();
  const tabs = document.querySelectorAll(".au-ba [data-tab]");
  tabs.forEach((t) => t.addEventListener("click", () => { tabs.forEach((x) => x.setAttribute("aria-selected", String(x === t))); document.querySelector(".au-flows").dataset.show = t.dataset.tab; }));
})();
