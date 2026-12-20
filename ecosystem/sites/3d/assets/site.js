/* 3d.disserio.com — связка интерфейса со сценой (assets/scene.js). */
(() => {
  const T = (window.__V || {}).s || {}, $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
  const stage = $("#st-stage"); if (!stage) return;
  const nf = (n) => n.toLocaleString(document.documentElement.lang === "en" ? "en" : "ru");
  let st = null;
  function info(m) {
    $("#st-title").textContent = m.title; $("#st-parts").textContent = m.parts;
    $("#st-size").textContent = m.dims.map(nf).join(" × "); $("#st-tris").textContent = nf(Math.round(m.tris / 1000) * 1000);
  }
  function init() {
    if (!window.DisserioStudio) { stage.classList.add("no-gl"); return; }
    const p = new URLSearchParams(location.search);
    st = window.DisserioStudio.mount(stage, { onInfo: info, still: p.has("still"), model: p.get("model") || "gearbox", mode: p.get("mode") || "render" });
    if (!st) return;
    stage.classList.add("live"); window.__st = st;
    if (p.has("ex")) { const v = +p.get("ex"); st.setExplode(v, true); $("#st-ex").value = v * 100; }
  }
  window.addEventListener("load", init);
  // режимы
  $$(".st-rail [data-mode]").forEach((b) => b.addEventListener("click", () => {
    $$(".st-rail [data-mode]").forEach((x) => x.setAttribute("aria-pressed", String(x === b))); st && st.setMode(b.dataset.mode);
    const say = $("#st-say"); if (say) say.textContent = b.textContent + ": " + ($("#st-title").textContent || "");
  }));
  // разборка
  const ex = $("#st-ex"), exb = $("#st-exb");
  const syncBtn = () => { exb.textContent = +ex.value > 50 ? T.ex_btn2 : T.ex_btn; };
  ex.addEventListener("input", () => { st && st.setExplode(ex.value / 100); syncBtn(); });
  exb.addEventListener("click", () => { const to = +ex.value > 50 ? 0 : 100; ex.value = to; st && st.setExplode(to / 100); syncBtn(); });
  // работы
  $$(".st-tabs [data-work]").forEach((b) => b.addEventListener("click", () => {
    $$(".st-tabs [data-work]").forEach((x) => x.setAttribute("aria-selected", String(x === b)));
    $$(".st-work").forEach((f) => (f.hidden = f.dataset.work !== b.dataset.work));
  }));
  $$(".st-open").forEach((b) => b.addEventListener("click", () => {
    if (st) st.setModel(b.dataset.model);
    stage.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
  }));
  // что приложить — по выбранной задаче; задача уходит в бриф
  const form = document.querySelector("#brief form[data-lead]");
  $$('input[name="st-task"]').forEach((r) => r.addEventListener("change", () => {
    $$(".st-need").forEach((u) => (u.hidden = u.dataset.for !== r.value));
    if (form) form.dataset.service = "3d:" + r.value;
  }));
  const first = $('input[name="st-task"]:checked'); if (first && form) form.dataset.service = "3d:" + first.value;
})();
