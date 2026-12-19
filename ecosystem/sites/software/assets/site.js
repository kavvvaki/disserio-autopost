/* software: конфигуратор проекта — схема из блоков и ориентир по срокам. */
(() => {
  const box = document.getElementById("sw-conf"); if (!box) return;
  const M = JSON.parse(document.getElementById("sw-model").textContent), T = (window.__V || {}).s || {};
  const esc = (t) => String(t).replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]);
  const sch = document.getElementById("sw-schema");
  function upd() {
    const type = box.querySelector("input[name=sw-type]:checked").value, feats = [...box.querySelectorAll("input[name=sw-feat]:checked")].map((i) => i.value);
    const [a, b, base, svcSlug] = M.types[type];
    let lo = a, hi = b; const blocks = [...base];
    if (feats.includes("auth") || feats.includes("pay")) blocks.unshift("user");
    for (const f of feats) { const [x, y, blk] = M.feats[f]; lo += x; hi += y; if (!blocks.includes(blk)) blocks.push(blk); }
    // слои схемы: клиент → сервер → данные/внешние
    const layer = { user: 0, ui: 1, app: 1, pwa: 1, i18n: 1, admin: 1, cms: 2, catalog: 2, api: 2, auth: 2, analytics: 2, pubapi: 2, etl: 2, db: 3, pay: 3, erp: 3 };
    const rows = [[], [], [], []]; blocks.forEach((k) => rows[layer[k] ?? 2].push(k));
    sch.innerHTML = rows.filter((r) => r.length).map((r) => `<div class="sw-row">${r.map((k) => `<span class="sw-b sw-${k}">${esc(T.blocks[k])}</span>`).join("")}</div>`).join("");
    document.getElementById("sw-weeks").textContent = `${lo}–${hi} ${T.wk}`;
    const link = document.getElementById("sw-svc"); link.href = `/${svcSlug}/`; link.textContent = (document.querySelector(`.v-svc a[href="/${svcSlug}/"] b`) || {}).textContent || svcSlug;
    box.dataset.summary = `${T.types[type]}: ${feats.map((f) => T.feats[f]).join(", ")} (${lo}–${hi} ${T.wk})`;
  }
  box.addEventListener("change", upd); upd();
  document.getElementById("sw-send").addEventListener("click", () => {
    const ta = document.querySelector("#brief textarea[name=message]"); if (ta) { ta.value = box.dataset.summary + (ta.value ? "\n" + ta.value : ""); }
    document.getElementById("brief").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); ta && ta.focus({ preventScroll: true });
  });
})();
