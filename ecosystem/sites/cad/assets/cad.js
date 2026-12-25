/* cad.disserio.com — просмотрщик моделей на three.js. Файлы читаются локально. Ось Z — вверх, как в САПР. */
import { THREE, OrbitControls, STLLoader, OBJLoader, GLTFLoader, PLYLoader, ThreeMFLoader, STLExporter, OBJExporter, GLTFExporter, DxfParser } from "./vendor/cad-vendor.min.js";

const CE = window.CadEngine, C = window.__C || {}, s = C.s || {}, lang = C.lang || "ru";
const $ = (q) => document.querySelector(q);
const esc = (x) => String(x ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const loc = ({ kk: "kk-KZ", en: "en-GB", ru: "ru-RU" }[lang] || lang);
const f = (x, d = 1) => isFinite(x) ? x.toLocaleString(loc, { maximumFractionDigits: d }) : "—";
const tpl = (k, o) => String(s[k] || "").replace(/\{(\w+)\}/g, (_, x) => o[x]);
const MM = !/^(ru|kk)$/.test(lang) ? "mm" : "мм", CM3 = !/^(ru|kk)$/.test(lang) ? "cm³" : "см³", CM2 = !/^(ru|kk)$/.test(lang) ? "cm²" : "см²", G = !/^(ru|kk)$/.test(lang) ? "g" : "г";

const vp = $("#c-vp"), cv = $("#c-cv"), msg = $("#c-msg");
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, preserveDrawingBuffer: true }); renderer.setClearColor(0x000000, 0); }
catch { msg.textContent = s.no_gl; vp.classList.add("no-gl"); throw new Error("no webgl"); }
renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1)); renderer.localClippingEnabled = true;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 1e7); camera.up.set(0, 0, 1);
const controls = new OrbitControls(camera, cv); controls.enableDamping = true; controls.dampingFactor = 0.12;
scene.add(new THREE.HemisphereLight(0xffffff, 0x50555c, 1.4));
const sun = new THREE.DirectionalLight(0xffffff, 1.6); sun.position.set(1, -1.4, 2); scene.add(sun);
const sun2 = new THREE.DirectionalLight(0xffffff, 0.5); sun2.position.set(-1.5, 1, -0.5); scene.add(sun2);
let grid = null;
const model = new THREE.Group(); scene.add(model);
const helpers = new THREE.Group(); scene.add(helpers);
const clip = new THREE.Plane(new THREE.Vector3(0, 0, -1), 0);
let mode = "edges", is2d = false, box = new THREE.Box3(), unitScale = 1, rawStats = null, dirty = true;
const css = () => getComputedStyle(vp);
const mat = () => new THREE.MeshStandardMaterial({ color: new THREE.Color(css().getPropertyValue("--model").trim() || "#9fb3c8"), metalness: 0.15, roughness: 0.55, side: THREE.DoubleSide, clippingPlanes: [], polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });

function resize() { const r = vp.getBoundingClientRect(); renderer.setSize(r.width, r.height, false); camera.aspect = r.width / Math.max(1, r.height); camera.updateProjectionMatrix(); dirty = true; }
new ResizeObserver(resize).observe(vp);
controls.addEventListener("change", () => { dirty = true; });
function loop() { controls.update(); if (dirty) { renderer.render(scene, camera); drawAxes(); dirty = false; } requestAnimationFrame(loop); }

// мини-оси в углу
const ax = $("#c-axes").getContext("2d");
function drawAxes() {
  ax.clearRect(0, 0, 96, 96); const m = camera.matrixWorldInverse; const cols = { X: "#e8590c", Y: "#2f9e44", Z: "#1c7ed6" };
  const axes = [["X", new THREE.Vector3(1, 0, 0)], ["Y", new THREE.Vector3(0, 1, 0)], ["Z", new THREE.Vector3(0, 0, 1)]].map(([n, v]) => [n, v.clone().transformDirection(m)]).sort((a, b) => a[1].z - b[1].z);
  for (const [n, v] of axes) { ax.strokeStyle = cols[n]; ax.fillStyle = cols[n]; ax.lineWidth = 2.5; ax.beginPath(); ax.moveTo(48, 48); ax.lineTo(48 + v.x * 32, 48 - v.y * 32); ax.stroke(); ax.font = "bold 12px IBM Plex Sans, sans-serif"; ax.fillText(n, 44 + v.x * 40, 52 - v.y * 40); }
}

function clear() { model.clear(); helpers.clear(); measureReset(); $("#c-layers").hidden = true; }
function meshes() { const out = []; model.traverse((o) => { if (o.isMesh) out.push(o); }); return out; }
function applyMode() {
  model.traverse((o) => {
    if (o.isMesh) { o.material.wireframe = mode === "wire"; o.visible = true; }
    if (o.userData.edges) o.visible = mode === "edges";
  });
  dirty = true;
}
function decorate() {
  for (const m of meshes()) {
    m.material = mat(); m.material.clippingPlanes = $("#c-sec").checked ? [clip] : [];
    const tri = m.geometry.index ? m.geometry.index.count / 3 : m.geometry.attributes.position.count / 3;
    if (tri < 400000) { const e = new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry, 28), new THREE.LineBasicMaterial({ color: css().getPropertyValue("--edge").trim() || "#1b1e22", clippingPlanes: m.material.clippingPlanes })); e.userData.edges = true; m.add(e); }
  }
  applyMode();
}
function frame() {
  model.updateMatrixWorld(true); box = new THREE.Box3().setFromObject(model);
  if (box.isEmpty()) return;
  if (grid) scene.remove(grid);
  const size = box.getSize(new THREE.Vector3()), span = Math.max(size.x, size.y, size.z) || 1, step = Math.pow(10, Math.floor(Math.log10(span / 2)));
  const gs = Math.ceil(span * 2 / step) * step;
  grid = new THREE.GridHelper(gs, Math.round(gs / step), css().getPropertyValue("--grid1").trim() || "#3a3f45", css().getPropertyValue("--grid2").trim() || "#262a2f");
  grid.userData.args = [gs, Math.round(gs / step)]; grid.rotation.x = Math.PI / 2; const c = box.getCenter(new THREE.Vector3()); grid.position.set(c.x, c.y, is2d ? c.z - 0.01 : box.min.z); scene.add(grid);
  view(is2d ? "top" : "iso");
}
function view(k) {
  if (box.isEmpty()) return;
  const c = box.getCenter(new THREE.Vector3()), r = box.getBoundingSphere(new THREE.Sphere()).radius || 1, d = r / Math.sin(THREE.MathUtils.degToRad(camera.fov / 2)) * 1.08;
  const dirs = { iso: [1, -1.2, 0.9], front: [0, -1, 0.0001], top: [0, -0.0001, 1], right: [1, 0, 0.0001], fit: null };
  const cur = camera.position.clone().sub(controls.target).normalize();
  const dir = dirs[k] ? new THREE.Vector3(...dirs[k]).normalize() : cur;
  camera.position.copy(c).addScaledVector(dir, d); camera.near = d / 1000; camera.far = d * 100; camera.updateProjectionMatrix(); controls.target.copy(c); controls.update(); dirty = true;
}

// ---------- свойства ----------
function stats() {
  if (is2d) return;
  const arrs = []; let n = 0;
  for (const m of meshes()) { const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry; const p = g.attributes.position.clone(); p.applyMatrix4(m.matrixWorld); arrs.push(p.array); n += p.array.length; }
  const all = new Float32Array(n); let o = 0; for (const a of arrs) { all.set(a, o); o += a.length; }
  const st = CE.meshStats(all), eps = Math.max(1e-6, Math.max(...st.size) * 1e-5);
  // замкнутость — по каждому телу отдельно: касание тел не считается дырой
  st.closed = st.triangles < 600000 ? arrs.reduce((acc, a) => { const w = CE.watertight(a, null, eps); return { closed: acc.closed && w.closed, openEdges: acc.openEdges + w.openEdges }; }, { closed: true, openEdges: 0 }) : null;
  rawStats = st; showStats();
}
function showStats() {
  const st = rawStats; if (!st) return; const k = +$("#c-units").value || 1;
  $("#p-tris").textContent = f(st.triangles, 0);
  $("#p-size").textContent = st.size.map((v) => f(v * k, 2)).join(" × ") + " " + MM;
  $("#p-vol").textContent = `${f(st.volume * k ** 3 / 1000, 2)} ${CM3}`;
  $("#p-area").textContent = `${f(st.area * k * k / 100, 2)} ${CM2}`;
  $("#p-closed").textContent = st.closed == null ? "—" : st.closed.closed ? s.closed_y : tpl("closed_n", { n: st.closed.openEdges });
  $("#p-closed").className = st.closed && !st.closed.closed ? "is-warn" : "";
  const mass = CE.mass(st.volume * k ** 3, $("#c-mat").value, +$("#c-fill").value);
  $("#p-mass").textContent = st.closed && !st.closed.closed ? "—" : `${f(mass, mass < 10 ? 2 : 0)} ${G}`;
}
["#c-units", "#c-mat", "#c-fill"].forEach((q) => $(q).addEventListener("change", showStats));

// ---------- разрез ----------
function section() {
  $(".c-sec").hidden = is2d;
  const on = $("#c-sec").checked && !is2d, axn = { X: 0, Y: 1, Z: 2 }[$("#c-secax").value], t = +$("#c-secpos").value / 1000;
  const nrm = [0, 0, 0]; nrm[axn] = -1; clip.normal.set(...nrm);
  const lo = box.min.getComponent(axn), hi = box.max.getComponent(axn); clip.constant = lo + (hi - lo) * t;
  model.traverse((o) => { if (o.material) o.material.clippingPlanes = on ? [clip] : []; }); dirty = true;
}
["#c-sec", "#c-secax", "#c-secpos"].forEach((q) => $(q).addEventListener("input", section));

// ---------- замер ----------
let measuring = false, pts = [];
const ray = new THREE.Raycaster();
function measureReset() { pts = []; helpers.clear(); $("#c-mlabel").hidden = true; dirty = true; }
$("#c-measure").addEventListener("click", () => { measuring = !measuring; $("#c-measure").setAttribute("aria-pressed", String(measuring)); vp.classList.toggle("is-measure", measuring); measureReset(); msg.textContent = measuring ? s.measure_h : ""; });
let down = null;
cv.addEventListener("pointerdown", (e) => { down = [e.clientX, e.clientY]; });
cv.addEventListener("pointerup", (e) => {
  if (!measuring || !down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 4) return;
  const r = cv.getBoundingClientRect(); ray.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1), camera);
  const hit = ray.intersectObjects(meshes(), false).find((h) => !$("#c-sec").checked || clip.distanceToPoint(h.point) >= 0); if (!hit) return;
  if (pts.length === 2) measureReset();
  pts.push(hit.point.clone()); const sz = (box.getSize(new THREE.Vector3()).length() || 1) * 0.006;
  const dot = new THREE.Mesh(new THREE.SphereGeometry(sz, 16, 12), new THREE.MeshBasicMaterial({ color: 0xff6b3d, depthTest: false })); dot.position.copy(hit.point); dot.renderOrder = 10; helpers.add(dot);
  if (pts.length === 2) {
    const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0xff6b3d, depthTest: false })); l.renderOrder = 10; helpers.add(l);
    const k = +$("#c-units").value || 1, d = pts[1].clone().sub(pts[0]);
    const lab = $("#c-mlabel"); lab.hidden = false; lab.innerHTML = `<b>${f(d.length() * k, 2)} ${MM}</b><span>ΔX ${f(Math.abs(d.x) * k, 2)} · ΔY ${f(Math.abs(d.y) * k, 2)} · ΔZ ${f(Math.abs(d.z) * k, 2)}</span>`;
  }
  dirty = true;
});

// ---------- загрузка ----------
let occt = null;
function loadOcct() {
  if (occt) return occt;
  occt = new Promise((res, rej) => {
    const sc = document.createElement("script"); sc.src = `/assets/vendor/occt-import-js.js?v=${C.v}`; sc.onerror = () => rej(new Error("occt"));
    sc.onload = () => window.occtimportjs({ locateFile: (p) => `/assets/vendor/${p}?v=${C.v}` }).then(res, rej); document.head.appendChild(sc);
  });
  return occt;
}
function meshFromGeometry(g) { if (!g.attributes.normal) g.computeVertexNormals(); return new THREE.Mesh(g, mat()); }
async function openFile(file) {
  const ext = (file.name.split(".").pop() || "").toLowerCase();
  msg.textContent = s.loading; $("#c-drophint").hidden = true;
  try {
    if (ext === "dwg") { msg.textContent = s.dwg; return; }
    const buf = await file.arrayBuffer(); let obj = null; is2d = false;
    if (ext === "stl") obj = meshFromGeometry(new STLLoader().parse(buf));
    else if (ext === "obj") obj = new OBJLoader().parse(new TextDecoder().decode(buf));
    else if (ext === "ply") obj = meshFromGeometry(new PLYLoader().parse(buf));
    else if (ext === "3mf") obj = new ThreeMFLoader().parse(buf);
    else if (ext === "glb" || ext === "gltf") { const g = await new GLTFLoader().parseAsync(ext === "gltf" ? new TextDecoder().decode(buf) : buf, ""); obj = g.scene; obj.rotation.x = Math.PI / 2; }
    else if (["step", "stp", "iges", "igs", "brep"].includes(ext)) {
      msg.textContent = s.step_load; const oc = await loadOcct(); msg.textContent = s.loading;
      const data = new Uint8Array(buf), r = ext.startsWith("st") ? oc.ReadStepFile(data, null) : ext.startsWith("ig") ? oc.ReadIgesFile(data, null) : oc.ReadBrepFile(data, null);
      if (!r.success) throw new Error("STEP/IGES");
      obj = new THREE.Group();
      for (const m of r.meshes) {
        const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(m.attributes.position.array, 3));
        if (m.attributes.normal) g.setAttribute("normal", new THREE.Float32BufferAttribute(m.attributes.normal.array, 3));
        if (m.index) g.setIndex(m.index.array); obj.add(meshFromGeometry(g));
      }
    } else if (ext === "dxf") { obj = dxf(new TextDecoder().decode(buf)); is2d = true; }
    else { msg.textContent = s.unknown; return; }
    clear(); model.add(obj); $("#c-fname").textContent = file.name; $("#p-file").textContent = file.name;
    const k = ext === "dxf" ? 1 : CE.guessUnit(new THREE.Box3().setFromObject(obj).getSize(new THREE.Vector3()).toArray()) === "m" ? 1000 : 1; $("#c-units").value = String(k);
    vp.classList.toggle("is-2d", is2d); controls.enableRotate = !is2d;
    if (!is2d) decorate(); frame(); stats(); section(); msg.textContent = "";
    document.querySelectorAll("[data-exp]").forEach((b) => (b.disabled = is2d));
  } catch (err) { msg.textContent = tpl("err", { e: err && err.message || err }); }
}
function dxf(text) {
  const parsed = new DxfParser().parseSync(text), r = CE.dxfToPolylines(parsed), g = new THREE.Group(), byLayer = {};
  for (const p of r.polylines) { const L = p.layer || "0"; (byLayer[L] = byLayer[L] || []).push(p); }
  const color = new THREE.Color(css().getPropertyValue("--line2d").trim() || "#e3e5e8");
  for (const [L, list] of Object.entries(byLayer)) {
    const v = []; for (const p of list) for (let i = 0; i < p.pts.length - 1; i++) v.push(p.pts[i][0], p.pts[i][1], 0, p.pts[i + 1][0], p.pts[i + 1][1], 0);
    const ls = new THREE.LineSegments(new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(v, 3)), new THREE.LineBasicMaterial({ color })); ls.name = L; g.add(ls);
  }
  const b = CE.bounds2d(r.polylines);
  $("#p-tris").textContent = "—"; $("#p-size").textContent = `${f(b.w, 2)} × ${f(b.h, 2)}`; ["#p-vol", "#p-area", "#p-closed", "#p-mass"].forEach((q) => ($(q).textContent = "—"));
  $("#c-layers").hidden = false;
  $("#c-laylist").innerHTML = Object.keys(byLayer).map((L) => `<label class="c-chk"><input type="checkbox" checked data-layer="${esc(L)}"> ${esc(L)} <small>${byLayer[L].length}</small></label>`).join("") +
    (Object.keys(r.skipped).length ? `<p class="c-note">${esc(tpl("skipped", { t: Object.entries(r.skipped).map(([k, n]) => `${k} ×${n}`).join(", ") }))}</p>` : "");
  rawStats = null; return g;
}
$("#c-laylist").addEventListener("change", (e) => { const L = e.target.dataset.layer; model.traverse((o) => { if (o.isLineSegments && o.name === L) o.visible = e.target.checked; }); dirty = true; });
$("#c-file").addEventListener("change", (e) => e.target.files[0] && openFile(e.target.files[0]));
["dragenter", "dragover"].forEach((t) => vp.addEventListener(t, (e) => { e.preventDefault(); vp.classList.add("is-over"); }));
["dragleave", "drop"].forEach((t) => vp.addEventListener(t, () => vp.classList.remove("is-over")));
vp.addEventListener("drop", (e) => { e.preventDefault(); const fl = e.dataTransfer.files[0]; if (fl) openFile(fl); });

document.querySelectorAll("[data-view]").forEach((b) => b.addEventListener("click", () => view(b.dataset.view)));
document.querySelectorAll("[data-mode]").forEach((b) => b.addEventListener("click", () => { mode = b.dataset.mode; document.querySelectorAll("[data-mode]").forEach((x) => x.setAttribute("aria-pressed", String(x === b))); applyMode(); }));

// ---------- экспорт ----------
function dl(name, data, type) { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([data], { type })); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 800); }
function exportable() { const g = new THREE.Group(); for (const m of meshes()) { const c = new THREE.Mesh(m.geometry, new THREE.MeshStandardMaterial({ color: 0xb0b8c0 })); c.applyMatrix4(m.matrixWorld); g.add(c); } const k = +$("#c-units").value || 1; g.scale.setScalar(k); g.updateMatrixWorld(true); return g; }
document.querySelectorAll("[data-exp]").forEach((b) => b.addEventListener("click", async () => {
  if (!meshes().length) return; const base = ($("#c-fname").textContent || "model").replace(/\.[^.]+$/, ""), g = exportable();
  if (b.dataset.exp === "stl") dl(base + ".stl", new STLExporter().parse(g, { binary: true }), "model/stl");
  if (b.dataset.exp === "obj") dl(base + ".obj", new OBJExporter().parse(g), "text/plain");
  if (b.dataset.exp === "glb") { g.rotation.x = -Math.PI / 2; g.updateMatrixWorld(true); dl(base + ".glb", await new GLTFExporter().parseAsync(g, { binary: true }), "model/gltf-binary"); }
}));

// ---------- пример: кронштейн 80×50×56 мм ----------
function sample() {
  const plate = (w, h, holes) => { const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(w, 0); sh.lineTo(w, h); sh.lineTo(0, h); sh.lineTo(0, 0); for (const [x, y, r] of holes) { const p = new THREE.Path(); p.absarc(x, y, r, 0, Math.PI * 2, true); sh.holes.push(p); } return sh; };
  const base = new THREE.ExtrudeGeometry(plate(80, 50, [[16, 22, 4], [64, 22, 4]]), { depth: 6, bevelEnabled: false, curveSegments: 40 });
  const wall = new THREE.ExtrudeGeometry(plate(80, 50, [[40, 26, 5]]), { depth: 6, bevelEnabled: false, curveSegments: 40 });
  wall.rotateX(Math.PI / 2); wall.translate(0, 50, 6);
  const tri = new THREE.Shape(); tri.moveTo(44, 6); tri.lineTo(12, 6); tri.lineTo(44, 38); tri.lineTo(44, 6);
  const rib = new THREE.ExtrudeGeometry(tri, { depth: 5, bevelEnabled: false });
  rib.applyMatrix4(new THREE.Matrix4().set(0, 0, 1, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1)); const rib2 = rib.clone(); rib.translate(6, 0, 0); rib2.translate(69, 0, 0);
  const g = new THREE.Group(); for (const geo of [base, wall, rib, rib2]) g.add(meshFromGeometry(geo));
  clear(); model.add(g); is2d = false; vp.classList.remove("is-2d"); controls.enableRotate = true;
  $("#c-fname").textContent = "bracket"; $("#p-file").textContent = s.sample; $("#c-units").value = "1"; decorate(); frame(); stats(); section();
  document.querySelectorAll("[data-exp]").forEach((b) => (b.disabled = false));
}
$("#c-sample").addEventListener("click", sample);

// смена темы: перекрасить модель, рёбра, сетку и линии DXF без смены вида
function recolor() {
  const cs = css(), mc = new THREE.Color(cs.getPropertyValue("--model").trim()), ec = new THREE.Color(cs.getPropertyValue("--edge").trim()), lc = new THREE.Color(cs.getPropertyValue("--line2d").trim());
  model.traverse((o) => { if (o.isMesh) o.material.color = mc; else if (o.userData.edges) o.material.color = ec; else if (o.isLineSegments) o.material.color = lc; });
  if (grid) { const p = grid.position.clone(), [gs, gd] = grid.userData.args || [100, 10]; scene.remove(grid); grid = new THREE.GridHelper(gs, gd, cs.getPropertyValue("--grid1").trim(), cs.getPropertyValue("--grid2").trim()); grid.userData.args = [gs, gd]; grid.rotation.x = Math.PI / 2; grid.position.copy(p); scene.add(grid); }
  dirty = true;
}
new MutationObserver(() => requestAnimationFrame(recolor)).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => requestAnimationFrame(recolor));

resize(); sample(); loop();
window.__cad = { view, stats: () => rawStats, openFile };
