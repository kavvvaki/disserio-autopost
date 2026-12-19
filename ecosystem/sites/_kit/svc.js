/* Общее для сайтов направлений: фильтр каталога услуг по тегам. */
(() => {
  const btns = document.querySelectorAll(".v-filter [data-f]"); if (!btns.length) return;
  btns.forEach((b) => b.addEventListener("click", () => {
    btns.forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    document.querySelectorAll(".v-svc").forEach((li) => { li.hidden = !!b.dataset.f && !li.dataset.tags.split(" ").includes(b.dataset.f); });
  }));
})();
