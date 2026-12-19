/* engineering: смена примеров в поле чертежа и подсказки штампа. */
(() => {
  const figs = document.querySelectorAll(".eg-fig"), names = document.querySelectorAll(".eg-name");
  let i = 0;
  if (figs.length && !matchMedia("(prefers-reduced-motion: reduce)").matches) setInterval(() => { if (document.hidden) return; figs[i].classList.remove("on"); names[i].classList.remove("on"); i = (i + 1) % figs.length; figs[i].classList.add("on"); names[i].classList.add("on"); }, 4200);
  const cells = document.querySelectorAll(".eg-cell");
  cells.forEach((c) => c.addEventListener("click", () => {
    const on = c.getAttribute("aria-pressed") !== "true";
    cells.forEach((x) => x.setAttribute("aria-pressed", String(on && x === c)));
    document.querySelector(".eg-tip0").hidden = on;
    document.querySelectorAll("[data-tip]").forEach((t) => (t.hidden = !on || t.dataset.tip !== c.dataset.i));
  }));
})();
