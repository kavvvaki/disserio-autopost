/* technical: разделы паспорта — что внутри и по какому стандарту. */
(() => {
  const btns = document.querySelectorAll("[data-sec]"); if (!btns.length) return;
  const show = (i) => { document.querySelector(".tc-info0").hidden = i !== null; btns.forEach((b) => b.classList.toggle("on", b.dataset.sec === i)); document.querySelectorAll("[data-info]").forEach((x) => (x.hidden = x.dataset.info !== i)); };
  btns.forEach((b) => { b.addEventListener("click", () => show(b.classList.contains("on") ? null : b.dataset.sec)); b.addEventListener("mouseenter", () => matchMedia("(hover:hover)").matches && show(b.dataset.sec)); });
  document.querySelector(".tc-book").addEventListener("mouseleave", () => matchMedia("(hover:hover)").matches && show(null));
})();
