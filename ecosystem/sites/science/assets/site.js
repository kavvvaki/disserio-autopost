/* science: переключение шагов пути статьи. */
(() => {
  const btns = document.querySelectorAll("[data-step]"); if (!btns.length) return;
  const show = (i) => { btns.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.step === String(i)))); document.querySelectorAll("[data-panel]").forEach((p) => (p.hidden = p.dataset.panel !== String(i))); };
  btns.forEach((b) => { b.addEventListener("click", () => show(b.dataset.step)); b.addEventListener("mouseenter", () => matchMedia("(hover:hover)").matches && show(b.dataset.step)); });
})();
