/* 3d: лёгкий рендер кронштейна на canvas — каркас, рендер с плоской заливкой; «чертёж» — три вида в SVG. */
(() => {
  const cv = document.getElementById("td-c"); if (!cv) return;
  const stage = cv.closest(".td-stage"), ctx = cv.getContext("2d"), T = (window.__V || {}).s || {};
  // меш: основание 120×60×10, стенка 120×10×70 с отверстием Ø24 (16 сегментов)
  const V = [], F = [];
  const box = (x0, y0, z0, x1, y1, z1) => { const b = V.length; for (const [x, y, z] of [[x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0],[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]]) V.push([x, y, z]); [[0,1,2,3],[4,7,6,5],[0,4,5,1],[1,5,6,2],[2,6,7,3],[3,7,4,0]].forEach((f) => F.push(f.map((i) => i + b))); };
  box(-60, 0, -30, 60, 10, 30);
  // стенка с отверстием: кольцо из квадов между прямоугольником и окружностью на двух гранях + цилиндр
  // контур стенки — прямоугольник с углами в точках 2, 6, 10, 14; точки отверстия — на тех же углах
  const N = 16, cx = 0, cy = 45, r = 12, zf = -30, zb = -20, hw = 60, hh = 35;
  const RECT = [[1, 0], [1, .5], [1, 1], [.5, 1], [0, 1], [-.5, 1], [-1, 1], [-1, .5], [-1, 0], [-1, -.5], [-1, -1], [-.5, -1], [0, -1], [.5, -1], [1, -1], [1, -.5]].map(([a, b]) => [cx + a * hw, cy + b * hh]);
  const ring = (z) => { const o = V.length; for (const [x, y] of RECT) { const a = Math.atan2(y - cy, x - cx); V.push([cx + r * Math.cos(a), cy + r * Math.sin(a), z]); } return o; };
  const outer = (z) => { const o = V.length; for (const [x, y] of RECT) V.push([x, y, z]); return o; };
  const fi = ring(zf), fo = outer(zf), bi = ring(zb), bo = outer(zb);
  for (let i = 0; i < N; i++) { const j = (i + 1) % N; F.push([fo + i, fo + j, fi + j, fi + i]); F.push([bo + j, bo + i, bi + i, bi + j]); F.push([fi + i, fi + j, bi + j, bi + i]); F.push([fo + j, fo + i, bo + i, bo + j]); }
  let ry = -0.7, rx = -0.45, auto = !matchMedia("(prefers-reduced-motion: reduce)").matches && matchMedia("(hover:hover)").matches, drag = null, mode = "wire", live = matchMedia("(hover:hover)").matches;
  const css = (n) => getComputedStyle(stage).getPropertyValue(n).trim();
  function proj([x, y, z]) {
    const cy_ = Math.cos(ry), sy = Math.sin(ry), cx_ = Math.cos(rx), sx = Math.sin(rx);
    let X = x * cy_ + z * sy, Z = -x * sy + z * cy_; const Y = (y - 40) * cx_ - Z * sx; Z = (y - 40) * sx + Z * cx_;
    const s = 2.7 * (420 / (420 + Z));
    return [cv.width / 2 + X * s, cv.height / 2 - 10 - Y * s, Z];
  }
  function draw() {
    const P = V.map(proj), fg = css("--fg"), acc = css("--accent");
    ctx.clearRect(0, 0, cv.width, cv.height);
    const faces = F.map((f) => { const p = f.map((i) => P[i]); const ax = p[1][0] - p[0][0], ay = p[1][1] - p[0][1], bx = p[2][0] - p[0][0], by = p[2][1] - p[0][1]; return { p, z: p.reduce((a, q) => a + q[2], 0) / p.length, n: ax * by - ay * bx }; }).sort((a, b) => b.z - a.z);
    ctx.lineJoin = "round";
    for (const f of faces) {
      ctx.beginPath(); f.p.forEach((q, i) => (i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]))); ctx.closePath();
      if (mode === "render") { if (f.n > 0) continue; const shade = Math.min(1, Math.max(0.25, -f.n / 4000)); ctx.fillStyle = `color-mix(in srgb, ${acc} ${Math.round(40 + shade * 60)}%, #1d1d1f)`; ctx.fill(); ctx.strokeStyle = "rgba(0,0,0,.25)"; ctx.lineWidth = 0.6; ctx.stroke(); }
      else { ctx.strokeStyle = f.n > 0 ? `color-mix(in srgb, ${fg} 25%, transparent)` : fg; ctx.lineWidth = f.n > 0 ? 0.6 : 1.1; ctx.stroke(); }
    }
  }
  function loop() { if (auto && !drag && mode !== "draw" && !document.hidden) { ry += 0.006; draw(); } requestAnimationFrame(loop); }
  cv.addEventListener("pointerdown", (e) => { if (!live) { live = true; auto = false; stage.querySelector(".td-hint").textContent = stage.querySelector(".td-hint").dataset.hint; } drag = [e.clientX, e.clientY]; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener("pointermove", (e) => { if (!drag) return; ry += (e.clientX - drag[0]) * 0.01; rx = Math.max(-1.3, Math.min(0.4, rx + (e.clientY - drag[1]) * 0.01)); drag = [e.clientX, e.clientY]; draw(); });
  cv.addEventListener("pointerup", () => (drag = null));
  // чертёж: три вида
  const L = (x1, y1, x2, y2, c = "") => `<line class="${c}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
  stage.querySelector(".td-draw").innerHTML = `<svg viewBox="0 0 640 480"><g class="dw">
<rect x="80" y="120" width="240" height="160"/><line x1="80" y1="260" x2="320" y2="260"/><circle cx="200" cy="190" r="24"/>${L(170, 190, 230, 190, "ax")}${L(200, 160, 200, 220, "ax")}<text x="150" y="300">${T.front || ""}</text>
<rect x="80" y="330" width="240" height="120"/><line x1="80" y1="350" x2="320" y2="350"/>${L(176, 330, 176, 350, "hid")}${L(224, 330, 224, 350, "hid")}<text x="150" y="470">${T.top || ""}</text>
<path d="M400 120h20v140h100v20H400z"/>${L(400, 166, 420, 166, "hid")}${L(400, 214, 420, 214, "hid")}<text x="420" y="300">${T.side || ""}</text>
<line class="dim" x1="80" y1="100" x2="320" y2="100"/><text x="185" y="94">120</text><line class="dim" x1="60" y1="120" x2="60" y2="280"/><text x="30" y="205">80</text><line class="dim" x1="400" y1="100" x2="520" y2="100"/><text x="450" y="94">60</text><text x="232" y="168">Ø24</text></g></svg>`;
  stage.querySelectorAll("[data-mode]").forEach((b) => b.tagName === "BUTTON" && b.addEventListener("click", () => { mode = b.dataset.mode; stage.dataset.mode = mode; stage.querySelectorAll(".td-modes button").forEach((x) => x.setAttribute("aria-pressed", String(x === b))); draw(); }));
  if (!live) stage.querySelector(".td-hint").textContent = stage.querySelector(".td-hint").dataset.tap;
  new MutationObserver(draw).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  draw(); loop();
})();
