// 3d.disserio.com — студийная сцена. Модели строятся процедурно (без чужих ассетов): планетарный редуктор, колонка, павильон.
// Режимы: render (PBR), wire (каркас по рёбрам), draw (чертёж с разрезом и размерами). Разборка (exploded view) — ползунок.
// Сборка: ecosystem/sites/3d/build_scene.sh (esbuild) → assets/scene.js
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

const S = 0.01; // мм → единицы сцены
const TAU = Math.PI * 2;

// ---------- материалы ----------
function labelTex() {
  // этикетка демонстрационного флакона: собственная типографика, без чужих марок
  const c = document.createElement("canvas"); c.width = 512; c.height = 256; const x = c.getContext("2d");
  x.fillStyle = "#efe7d8"; x.fillRect(0, 0, 512, 256); x.strokeStyle = "#8a6a2c"; x.lineWidth = 3; x.strokeRect(14, 14, 484, 228);
  x.fillStyle = "#1f2a2c"; x.textAlign = "center"; x.font = "600 64px Georgia, serif"; x.fillText("Nº 05", 256, 112);
  x.font = "500 22px Georgia, serif"; x.fillText("демонстрационный флакон", 256, 160); x.font = "500 20px Georgia, serif"; x.fillStyle = "#8a6a2c"; x.fillText("50 ml", 256, 204);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
function mats() {
  return {
    steel: new THREE.MeshPhysicalMaterial({ color: 0x8f989c, metalness: 1, roughness: 0.34, clearcoat: 0.15 }),
    anod: new THREE.MeshPhysicalMaterial({ color: 0x31474f, metalness: 0.7, roughness: 0.42 }),
    brass: new THREE.MeshPhysicalMaterial({ color: 0xcda253, metalness: 1, roughness: 0.26 }),
    oxide: new THREE.MeshPhysicalMaterial({ color: 0x23292c, metalness: 0.8, roughness: 0.5 }),
    rubber: new THREE.MeshPhysicalMaterial({ color: 0x1c2224, metalness: 0, roughness: 0.85 }),
    fabric: new THREE.MeshPhysicalMaterial({ color: 0x5b6f66, metalness: 0, roughness: 0.95, sheen: 1, sheenColor: 0x9fb3a8 }),
    alu: new THREE.MeshPhysicalMaterial({ color: 0xd9d6cf, metalness: 0.9, roughness: 0.38 }),
    concrete: new THREE.MeshPhysicalMaterial({ color: 0xb9b3a7, metalness: 0, roughness: 0.92 }),
    glass: new THREE.MeshPhysicalMaterial({ color: 0xbfd6d6, metalness: 0, roughness: 0.05, transmission: 0.85, thickness: 0.05, ior: 1.45, transparent: true, opacity: 0.55 }),
    wood: new THREE.MeshPhysicalMaterial({ color: 0x9c7346, metalness: 0, roughness: 0.7 }),
    glassB: new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 0, roughness: 0.02, transmission: 1, thickness: 0.35, ior: 1.5, attenuationColor: 0xd9efe9, attenuationDistance: 2.5, specularIntensity: 1 }),
    liquid: new THREE.MeshPhysicalMaterial({ color: 0xd98a32, metalness: 0, roughness: 0.12, clearcoat: 1, emissive: 0x3a1a04, emissiveIntensity: 0.4 }),
    labelM: new THREE.MeshPhysicalMaterial({ color: 0xffffff, map: labelTex(), metalness: 0, roughness: 0.55 }),
    lawn: new THREE.MeshPhysicalMaterial({ color: 0x7d8a5f, metalness: 0, roughness: 1 }),
  };
}

// ---------- геометрия зубчатых колёс (упрощённый эвольвентный профиль) ----------
function toothRing(z, m, inner) {
  // точки профиля по окружности: z зубьев, модуль m (мм). inner=true — для внутреннего зацепления (зубья внутрь).
  const rp = (z * m) / 2, ra = inner ? rp - m : rp + m, rf = inner ? rp + 1.25 * m : rp - 1.25 * m;
  const pts = [], step = TAU / z;
  for (let i = 0; i < z; i++) {
    const a = i * step;
    const k = [[-0.5, rf], [-0.3, rf], [-0.2, rp], [-0.12, ra], [0.12, ra], [0.2, rp], [0.3, rf], [0.5, rf]];
    for (const [f, r] of k) { const t = a + f * step; pts.push(new THREE.Vector2(Math.cos(t) * r, Math.sin(t) * r)); }
  }
  return pts;
}
function gear(z, m, width, bore, mat) {
  const sh = new THREE.Shape(toothRing(z, m, false));
  const hole = new THREE.Path(); hole.absarc(0, 0, bore, 0, TAU, true); sh.holes.push(hole);
  const g = new THREE.ExtrudeGeometry(sh, { depth: width, bevelEnabled: true, bevelThickness: 0.6, bevelSize: 0.4, bevelSegments: 1, curveSegments: 6 });
  g.rotateX(-Math.PI / 2); g.scale(S, S, S);
  return new THREE.Mesh(g, mat);
}
function ringGear(z, m, outerR, width, mat) {
  const sh = new THREE.Shape(); sh.absarc(0, 0, outerR, 0, TAU, false);
  sh.holes.push(new THREE.Path(toothRing(z, m, true).reverse()));
  const g = new THREE.ExtrudeGeometry(sh, { depth: width, bevelEnabled: false, curveSegments: 48 });
  g.rotateX(-Math.PI / 2); g.scale(S, S, S);
  return new THREE.Mesh(g, mat);
}
// токарная деталь с острыми рёбрами: каждый отрезок профиля — своя поверхность (иначе нормали сглаживают углы и деталь выглядит «надувной»)
const lathe = (profile, mat, seg = 96) => {
  const parts = [];
  for (let i = 0; i < profile.length - 1; i++) {
    const [a, b] = [profile[i], profile[i + 1]]; if (a[0] === b[0] && a[1] === b[1]) continue;
    const g = new THREE.LatheGeometry([new THREE.Vector2(a[0] * S, a[1] * S), new THREE.Vector2(b[0] * S, b[1] * S)], seg); g.deleteAttribute("uv"); parts.push(g);
  }
  const g = mergeGeometries(parts, false);
  return new THREE.Mesh(g, mat);
};
const cyl = (r, h, mat, seg = 48) => { const g = new THREE.CylinderGeometry(r * S, r * S, h * S, seg); return new THREE.Mesh(g, mat); };
const box = (w, h, d, mat) => new THREE.Mesh(new THREE.BoxGeometry(w * S, h * S, d * S), mat);

// part: { obj, name, explode: Vector3 }
function part(obj, name, ex, y = 0) { obj.position.y += y * S; obj.userData.base = obj.position.clone(); obj.userData.ex = ex; obj.name = name; return obj; }

// ---------- модель 1: планетарный редуктор i = 5 (Z: солнце 12, сателлиты 18, корона 48, m = 2,4) ----------
function gearbox(M) {
  const g = new THREE.Group(), parts = [], m = 2.4;
  const housing = lathe([[0, 0], [70, 0], [70, 6], [64, 6], [64, 30], [58, 30], [58, 8], [0, 8]], M.anod);
  parts.push(part(housing, "Корпус", new THREE.Vector3(0, -0.55, 0)));
  const ring = ringGear(48, m, 63.5, 18, M.steel); parts.push(part(ring, "Коронное колесо Z48", new THREE.Vector3(0, -0.18, 0), 9));
  const sun = gear(12, m, 16, 5, M.brass); parts.push(part(sun, "Солнечное колесо Z12", new THREE.Vector3(0, 0.15, 0), 10));
  const planets = [];
  for (let i = 0; i < 3; i++) {
    const p = gear(18, m, 16, 4, M.steel), a = (i / 3) * TAU;
    p.position.set(Math.cos(a) * 36 * S, 0, Math.sin(a) * 36 * S);
    parts.push(part(p, `Сателлит Z18 №${i + 1}`, new THREE.Vector3(Math.cos(a) * 0.38, 0.15, Math.sin(a) * 0.38), 10)); planets.push(p);
  }
  const carrier = new THREE.Group();
  const plate = lathe([[8, 0], [46, 0], [46, 5], [8, 5]], M.brass); carrier.add(plate);
  for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU, pin = cyl(4, 22, M.steel, 24); pin.position.set(Math.cos(a) * 36 * S, -9 * S, Math.sin(a) * 36 * S); carrier.add(pin); }
  parts.push(part(carrier, "Водило с осями", new THREE.Vector3(0, 0.55, 0), 28));
  const bearing = new THREE.Group();
  bearing.add(lathe([[10, 0], [26, 0], [26, 12], [10, 12]], M.steel, 64));
  const balls = new THREE.InstancedMesh(new THREE.SphereGeometry(3.2 * S, 16, 12), M.steel, 14);
  const dm = new THREE.Matrix4(); for (let i = 0; i < 14; i++) { const a = (i / 14) * TAU; dm.makeTranslation(Math.cos(a) * 18 * S, 6 * S, Math.sin(a) * 18 * S); balls.setMatrixAt(i, dm); }
  bearing.add(balls);
  parts.push(part(bearing, "Подшипник 6005", new THREE.Vector3(0, 0.9, 0), 34));
  const cover = lathe([[26, 0], [70, 0], [70, 8], [62, 12], [30, 12], [26, 8]], M.anod);
  parts.push(part(cover, "Крышка", new THREE.Vector3(0, 1.2, 0), 31));
  const bolts = new THREE.Group();
  for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU + 0.2, b = new THREE.Group(); const head = cyl(5.5, 5, M.oxide, 6); head.position.y = 2.5 * S; const shank = cyl(3, 26, M.oxide, 16); shank.position.y = -13 * S; b.add(head, shank); b.position.set(Math.cos(a) * 66 * S, 0, Math.sin(a) * 66 * S); bolts.add(b); }
  parts.push(part(bolts, "Винты M6 × 8", new THREE.Vector3(0, 1.62, 0), 39));
  const shaft = new THREE.Group(); const sh = cyl(10, 96, M.steel, 48); sh.position.y = 48 * S; shaft.add(sh);
  const key = box(5, 22, 4, M.oxide); key.position.set(10 * S, 78 * S, 0); shaft.add(key);
  parts.push(part(shaft, "Выходной вал Ø20", new THREE.Vector3(0, 2.0, 0), 14));
  for (const p of parts) g.add(p);
  // кинематика: солнце ω, водило ω/5, сателлиты — вращение относительно водила с передаточным −12/18
  g.userData.tick = (t) => { const w = t * 0.6; sun.rotation.y = w; const wc = w / 5; for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU + wc, p = planets[i]; p.userData.base.set(Math.cos(a) * 36 * S, p.userData.base.y, Math.sin(a) * 36 * S); p.rotation.y = -(w - wc) * (12 / 18) + wc; } carrier.rotation.y = wc; };
  g.userData.meta = { title: "Планетарный редуктор, i = 5", dims: [140, 140, 140] };
  g.userData.dimsDraw = [{ a: [-0.7, 0.0, 0], b: [0.7, 0.0, 0], t: "Ø140" }, { a: [0.86, 0.0, 0], b: [0.86, 1.1, 0], t: "110" }, { a: [-0.1, 1.14, 0], b: [0.1, 1.14, 0], t: "Ø20" }];
  return { group: g, parts };
}

// ---------- модель 2: флакон 50 мл (продуктовая визуализация: стекло, жидкость, металл) ----------
function bottle(M) {
  const g = new THREE.Group(), parts = [];
  // стекло: толстое дно и стенки (профиль снаружи вверх, затем внутри вниз)
  const glass = lathe([[0, 0], [30, 0], [33, 2], [34, 8], [34, 74], [31, 82], [12, 88], [11, 96], [8, 96], [8, 88], [27, 80], [29, 72], [29, 12], [0, 12]], M.glassB, 128);
  parts.push(part(glass, "Флакон, стекло", new THREE.Vector3(0, 0, 0)));
  const liquid = lathe([[0, 12.5], [28.5, 12.5], [28.5, 60], [0, 60]], M.liquid, 96); parts.push(part(liquid, "Аромат", new THREE.Vector3(0.0, 0, 0.55)));
  const collar = lathe([[8, 0], [13, 0], [14, 2], [14, 12], [13, 14], [8, 14]], M.brass); parts.push(part(collar, "Ворот", new THREE.Vector3(0, 0.55, 0), 92));
  const pump = new THREE.Group(); const stem = cyl(1.4, 84, M.glassB, 12); stem.position.y = -30 * S; pump.add(stem); const act = lathe([[0, 0], [7, 0], [7.5, 6], [6, 9], [0, 9]], M.oxide); act.position.y = 12 * S; pump.add(act);
  parts.push(part(pump, "Помпа", new THREE.Vector3(0, 0.95, 0), 104));
  const cap = lathe([[0, 0], [17, 0], [17, 34], [16, 36], [0, 36]], M.brass, 96); parts.push(part(cap, "Колпачок", new THREE.Vector3(0, 1.45, 0), 100));
  const label = new THREE.Mesh(new THREE.CylinderGeometry(34.3 * S, 34.3 * S, 26 * S, 96, 1, true, -0.55, 1.1), M.labelM); label.position.y = 40 * S; parts.push(part(label, "Этикетка", new THREE.Vector3(0, 0, 0.35)));
  for (const p of parts) g.add(p);
  g.scale.setScalar(2.2);
  g.userData.tick = () => {}; g.userData.meta = { title: "Флакон 50 мл", dims: [68, 68, 136] };
  g.userData.dimsDraw = [{ a: [-0.34, 0.0, 0], b: [0.34, 0.0, 0], t: "Ø68" }, { a: [0.48, 0, 0], b: [0.48, 1.36, 0], t: "136" }];
  return { group: g, parts };
}

// ---------- модель 3: павильон (архитектурная визуализация) ----------
function pavilion(M) {
  const g = new THREE.Group(), parts = [];
  const plinth = box(520, 16, 320, M.concrete); plinth.position.y = 8 * S; parts.push(part(plinth, "Цоколь", new THREE.Vector3(0, -0.3, 0)));
  const cols = new THREE.Group(); for (let i = 0; i < 6; i++) for (const z of [-130, 130]) { const c = cyl(6, 190, M.alu, 20); c.position.set((-225 + i * 90) * S, 111 * S, z * S); cols.add(c); }
  parts.push(part(cols, "Колонны", new THREE.Vector3(0, 0, 0)));
  const roof = box(560, 14, 340, M.concrete); roof.position.y = 213 * S; parts.push(part(roof, "Плита покрытия", new THREE.Vector3(0, 0.9, 0)));
  const glass = box(340, 180, 200, M.glass); glass.position.set(-40 * S, 106 * S, 0); parts.push(part(glass, "Остекление", new THREE.Vector3(0, 0, 0.5)));
  const site = box(760, 4, 520, M.lawn); site.position.y = -2 * S; site.receiveShadow = true; g.add(site);
  const deck = box(180, 6, 260, M.wood); deck.position.set(190 * S, 19 * S, 0); parts.push(part(deck, "Терраса", new THREE.Vector3(0.4, 0, 0)));
  for (const p of parts) g.add(p);
  g.scale.setScalar(0.42); g.position.y = -0.05;
  g.userData.tick = () => {}; g.userData.meta = { title: "Павильон 5,6 × 3,4 м", dims: [5600, 3400, 2200] };
  g.userData.dimsDraw = [{ a: [-1.18, 0.0, 0], b: [1.18, 0.0, 0], t: "5600" }, { a: [1.3, 0, 0], b: [1.3, 0.93, 0], t: "2200" }];
  return { group: g, parts };
}

const MODELS = { gearbox, bottle, pavilion };

// ---------- студия ----------
export function mount(stage, opts = {}) {
  const canvas = stage.querySelector("canvas");
  let gl; try { gl = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: !!opts.still }); } catch (e) { stage.classList.add("no-gl"); return null; }
  gl.setPixelRatio(Math.min(window.devicePixelRatio || 1, opts.still ? 2 : 1.6));
  gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.05; gl.outputColorSpace = THREE.SRGBColorSpace;
  gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap; gl.localClippingEnabled = true;
  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(gl); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  const cam = new THREE.PerspectiveCamera(30, 1, 0.05, 100); cam.position.set(3.6, 2.6, 4.2);
  const ctl = new OrbitControls(cam, canvas); ctl.enableDamping = true; ctl.enableZoom = false; ctl.enablePan = false; ctl.target.set(0, 0.55, 0);
  ctl.minPolarAngle = 0.2; ctl.maxPolarAngle = 1.48;
  const key = new THREE.DirectionalLight(0xfff1dc, 2.4); key.position.set(3, 6, 2.5); key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3, near: 0.5, far: 20 }); key.shadow.radius = 6; key.shadow.bias = -0.0004;
  const rim = new THREE.DirectionalLight(0x9fc4d0, 1.1); rim.position.set(-4, 2.5, -3);
  scene.add(key, rim, new THREE.HemisphereLight(0xdfe8ea, 0x2a2018, 0.35));
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.ShadowMaterial({ opacity: 0.32 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const M = mats(), clip = new THREE.Plane(new THREE.Vector3(0, 0, -1), 0);
  const ink = new THREE.LineBasicMaterial({ color: 0x1c2a2e }), wireM = new THREE.LineBasicMaterial({ color: 0xe9e1cf, transparent: true, opacity: 0.85 });
  const ghost = new THREE.MeshBasicMaterial({ color: 0x86a8b2, transparent: true, opacity: 0.06, depthWrite: false }), paper = new THREE.MeshBasicMaterial({ color: 0xf4f1ea, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });
  let home = new THREE.Vector3(3.6, 2.6, 4.2), baseT = 0.5, baseD = 6, exSpan = 1, drawing = false;
  const grad = (stops) => { const c = document.createElement("canvas"); c.width = 16; c.height = 512; const x = c.getContext("2d"), gr = x.createLinearGradient(0, 0, 0, 512); stops.forEach(([o, col]) => gr.addColorStop(o, col)); x.fillStyle = gr; x.fillRect(0, 0, 16, 512); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
  const BG = { gearbox: () => grad([[0, "#24505a"], [0.6, "#14343c"], [1, "#0b1b20"]]), bottle: () => grad([[0, "#e9d9c8"], [0.7, "#c9ab90"], [1, "#9a7a62"]]), pavilion: () => grad([[0, "#9fb8c4"], [0.55, "#e7dccb"], [1, "#f2e6d3"]]) };
  let cur = null, mode = opts.mode || "render", ex = 0, exTarget = 0, t0 = performance.now(), running = false, visible = true;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  function decorate(root) {
    root.traverse((o) => {
      if (!o.isMesh || o.userData.edges) return;
      o.castShadow = true; o.receiveShadow = true; o.userData.mat = o.material;
      if (!o.isInstancedMesh) { const e = new THREE.LineSegments(new THREE.EdgesGeometry(o.geometry, 28), wireM); e.visible = false; e.userData.edges = true; o.add(e); o.userData.edgesObj = e; }
    });
  }
  function applyMode() {
    const draw = mode === "draw", wire = mode === "wire";
    stage.dataset.mode = mode;
    floor.visible = mode === "render";
    cur.group.traverse((o) => {
      if (o.userData.edges) { o.visible = draw || wire; o.material = draw ? ink : wireM; o.material.clippingPlanes = draw ? [clip] : null; return; }
      if (!o.isMesh) return;
      if (mode === "render") o.material = o.userData.mat;
      else if (wire) o.material = o.isInstancedMesh ? wireM.clone() : ghost;
      else { o.material = paper; paper.clippingPlanes = [clip]; }
      o.castShadow = mode === "render";
    });
    paper.side = THREE.DoubleSide; ghost.clippingPlanes = null;
    drawing = draw; cam.fov = draw ? 9 : 30; cam.updateProjectionMatrix();
    if (draw) { ctl.target.y = baseT; tween(cam.position.clone(), new THREE.Vector3(0.0001, baseT + 0.02, baseD * 3.4)); }
    else if (stage.dataset.lastDraw === "1") { cam.position.copy(home); }
    stage.dataset.lastDraw = draw ? "1" : "0";
    ctl.autoRotate = mode === "render" && !reduce && !opts.still; ctl.autoRotateSpeed = 0.6;
    kick();
  }
  let tw = null;
  function tween(a, b) { tw = { a, b, s: performance.now() }; }
  function load(name) {
    if (cur) { scene.remove(cur.group); }
    cur = MODELS[name](M); decorate(cur.group); scene.add(cur.group); stage.dataset.model = name;
    let tris = 0; cur.group.traverse((o) => { if (o.isMesh) tris += (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3 * (o.isInstancedMesh ? o.count : 1); });
    const box3 = new THREE.Box3().setFromObject(cur.group), c = box3.getCenter(new THREE.Vector3());
    ctl.target.set(0, Math.max(0.35, c.y), 0);
    const r = box3.getBoundingSphere(new THREE.Sphere()).radius, dist = r / Math.sin((cam.fov * Math.PI) / 360) * (stage.clientWidth < 700 ? 1.05 : stage.clientWidth > 1024 && !opts.still ? 1.32 : 0.95);
    const dir = cam.position.clone().sub(ctl.target).normalize(); cam.position.copy(ctl.target).addScaledVector(dir, dist); home = cam.position.clone(); baseT = ctl.target.y; baseD = dist; exSpan = box3.max.y - box3.min.y;
    if (opts.still) scene.background = BG[name] ? BG[name]() : null;
    opts.onInfo && opts.onInfo({ ...cur.group.userData.meta, parts: cur.parts.length, tris: Math.round(tris) });
    applyMode(); setExplode(ex, true);
  }
  function setExplode(v, now) { exTarget = v; if (now) ex = v; kick(); }
  function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; gl.setSize(w, h, false); cam.aspect = w / h; if (w > 1024 && !opts.still) cam.setViewOffset(w, h, 0, h * 0.2, w, h); else cam.clearViewOffset(); cam.updateProjectionMatrix(); kick(); }
  const dimsEl = stage.querySelector(".st-dims");
  function dims() {
    if (!dimsEl) return; if (mode !== "draw" || ex > 0.02) { dimsEl.innerHTML = ""; return; }
    const w = stage.clientWidth, h = stage.clientHeight, sc = cur.group.scale.x;
    const P = (p) => { const v = new THREE.Vector3(p[0], p[1], p[2]).multiplyScalar(1).project(cam); return [(v.x + 1) / 2 * w, (1 - v.y) / 2 * h]; };
    dimsEl.innerHTML = `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">` + (cur.group.userData.dimsDraw || []).map((d) => {
      const [x1, y1] = P(d.a.map((v, i) => (i === 1 ? v * sc + cur.group.position.y : v * sc))), [x2, y2] = P(d.b.map((v, i) => (i === 1 ? v * sc + cur.group.position.y : v * sc)));
      const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, vert = Math.abs(x2 - x1) < Math.abs(y2 - y1);
      return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/><circle cx="${x1}" cy="${y1}" r="2.5"/><circle cx="${x2}" cy="${y2}" r="2.5"/><text x="${vert ? mx + 10 : mx}" y="${vert ? my : my - 10}" ${vert ? "" : 'text-anchor="middle"'}>${d.t}</text>`;
    }).join("") + "</svg>";
  }
  function frame(now) {
    running = false;
    const t = (now - t0) / 1000;
    if (!reduce && !opts.still && mode !== "draw") cur.group.userData.tick(t);
    ex += (exTarget - ex) * (opts.still ? 1 : 0.12); if (Math.abs(exTarget - ex) < 0.001) ex = exTarget;
    for (const p of cur.parts) p.position.copy(p.userData.base).addScaledVector(p.userData.ex, ex / Math.max(cur.group.scale.x, 0.01) * 0.9);
    if (tw) { const k = Math.min(1, (now - tw.s) / 700), e = 1 - Math.pow(1 - k, 3); cam.position.lerpVectors(tw.a, tw.b, e); if (k >= 1) tw = null; }
    else if (!drawing) { const ty = baseT + ex * 0.55 * Math.max(exSpan, 0.6), d = baseD * (1 + ex * 1.05); const dir = cam.position.clone().sub(ctl.target).normalize(); ctl.target.y = ty; cam.position.copy(ctl.target).addScaledVector(dir, d); }
    ctl.update(); gl.render(scene, cam); dims();
    const animate = visible && !opts.still && (ctl.autoRotate || tw || ex !== exTarget || (!reduce && mode !== "draw"));
    if (animate) kick();
  }
  function kick() { if (!running) { running = true; requestAnimationFrame(frame); } }
  ctl.addEventListener("change", kick);
  new ResizeObserver(resize).observe(stage);
  new IntersectionObserver((es) => { visible = es[0].isIntersecting; if (visible) kick(); }).observe(stage);
  resize(); load(opts.model || "gearbox");
  return {
    setMode(m) { mode = m; applyMode(); },
    setModel(n) { load(n); },
    setExplode,
    get explode() { return exTarget; },
    snapshot() { gl.render(scene, cam); return canvas.toDataURL("image/webp", 0.9); },
    camera(p, k = 1) { const d = home.distanceTo(ctl.target) * k; cam.position.set(...p).sub(ctl.target).normalize().multiplyScalar(d).add(ctl.target); home = cam.position.clone(); ctl.update(); kick(); },
  };
}
window.DisserioStudio = { mount };
