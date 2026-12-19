/* DISSERIO Images v3 — эффекты: живой пример на первом экране, появление разделов, подсветка под курсором.
   Логика инструмента — в studio.js; здесь только оформление. При prefers-reduced-motion пример показывает один кадр. */
(() => {
  "use strict";
  const D = window.__IMG; if (!D) return;
  const S = D.s, $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const nf = new Intl.NumberFormat(D.lang);
  const fmt = (t, o) => t.replace(/\{(\w+)\}/g, (_, k) => o[k] ?? "");
  const MB = 1048576, bytes = (b) => (b >= MB ? nf.format(Math.round(b / MB)) + " " + D.units[1] : Math.round(b / 1024) + " " + D.units[0]);
  const MP = Object.fromEntries(D.mps.map((m) => [m.id, m]));

  // ---- появление при прокрутке ----
  document.documentElement.classList.add("fx");
  const io = "IntersectionObserver" in window ? new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" }) : null;
  $$("[data-reveal]").forEach((el, i) => { el.style.transitionDelay = (i % 3) * 70 + "ms"; io ? io.observe(el) : el.classList.add("in"); });

  // ---- подсветка под курсором (плитки, карточки) ----
  if (matchMedia("(hover: hover)").matches) {
    document.addEventListener("pointermove", (e) => {
      const t = e.target.closest && e.target.closest(".tile, .bn"); if (!t) return;
      const r = t.getBoundingClientRect();
      t.style.setProperty("--mx", ((e.clientX - r.left) / r.width) * 100 + "%");
      t.style.setProperty("--my", ((e.clientY - r.top) / r.height) * 100 + "%");
    }, { passive: true });
  }

  // ---- живой пример: фото «как снято» → кадр площадки → проверка → готово ----
  const frame = $("#sc-frame"); if (!frame) return;
  const order = ["amazon", "wildberries", "trendyol", "shopee", "kaspi", "mercadolibre"].filter((id) => MP[id]);
  const local = (D.top && Object.values(D.top).flat()) || [];
  const seq = [...new Set([...(D.locale || []).slice(0, 2), ...order])].filter((id) => MP[id]).slice(0, 5);
  void local;
  const dims = (m) => {
    const o = m.out || {};
    if (o.w && o.h) return [o.w, o.h];
    if (m.ratio) return [1200, Math.round(1200 / m.ratio)];
    if (m.ratioRec) return [1200, Math.round(1200 / m.ratioRec)];
    const l = o.w || Math.max(m.minW || 0, m.minLong || 0, 1600); return [l, l];
  };
  const ratioText = (r) => { for (let d = 1; d <= 20; d++) { const n = Math.round(r * d); if (n && Math.abs(n / d - r) < 0.004) return `${n}:${d}`; } return nf.format(Math.round(r * 100) / 100); };
  const lis = $$("#sc-checks li");
  let k = 0;
  function show(id, instant) {
    const m = MP[id], [w, h] = dims(m), r = w / h;
    frame.style.width = (r >= 1.25 ? 75 : 60 * r) + "%"; frame.style.height = (r >= 1.25 ? 75 * 1.25 / r : 75) + "%";
    $("#sc-mp").textContent = m.short || m.name;
    $("#sc-dw").textContent = nf.format(w) + " px"; $("#sc-dh").textContent = nf.format(h) + " px";
    const lines = [fmt(S.c_size_ok, { w, h }), m.ratio || m.ratioRec ? fmt(S.s_ratio, { r: ratioText(m.ratio || m.ratioRec) }) + " · " + S.c_ratio_ok : S.c_ratio_ok,
      (m.out && m.out.type === "image/png" ? "PNG" : "JPEG") + (m.maxBytes ? " · " + fmt(S.s_file, { s: bytes(m.maxBytes) }) : "") + (m.white ? " · " + S.white : "")];
    lis.forEach((li, i) => { li.textContent = lines[i]; li.classList.remove("on"); });
    frame.classList.remove("done", "scan");
    if (instant) { frame.classList.add("done"); lis.forEach((li) => li.classList.add("on")); return; }
    setTimeout(() => { void frame.offsetWidth; frame.classList.add("scan"); }, 950);
    setTimeout(() => frame.classList.add("done"), 1150);
    lis.forEach((li, i) => setTimeout(() => li.classList.add("on"), 1500 + i * 380));
  }
  if (reduce) { show(seq[0], true); return; }
  show(seq[0]);
  let timer = setInterval(() => { k = (k + 1) % seq.length; show(seq[k]); }, 4600);
  document.addEventListener("visibilitychange", () => { clearInterval(timer); if (!document.hidden) timer = setInterval(() => { k = (k + 1) % seq.length; show(seq[k]); }, 4600); });
})();
