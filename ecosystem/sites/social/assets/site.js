/* social: переключение формата сетки профиля по площадке. */
(() => {
  const hero = document.querySelector(".so-hero"); if (!hero) return;
  document.querySelectorAll("[data-plat]").forEach((b) => b.tagName === "BUTTON" && b.addEventListener("click", () => {
    hero.dataset.plat = b.dataset.plat; document.querySelectorAll(".so-plat button").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
  }));
})();
