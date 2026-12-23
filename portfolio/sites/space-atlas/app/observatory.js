// Stellary observatory prototype: one 3D scene, five states (Universe, System, Planet, Science, Sky, Deep space).
// Real data: planet positions from JPL elements (sky.mjs), stars/constellations/Messier from the site catalogues.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { makeBody, spin, WORLDS, canWebGL } from './space3d.js';
import { helio, jd, planet as geo, moon as moonPos } from '../sky.mjs';
import { P, MOONS, MISSIONS, FEATURES, ORDER } from '../facts.mjs';
const CFG = JSON.parse(document.getElementById('st-config').textContent); const O = CFG.obs; const X = O.X; const LOC = CFG.loc;
const NAMES = O.names; const SRC = Object.fromEntries(Object.entries(X.pv).map(([k, [s, t]]) => [k, { s, t }]));
const tn = (n) => O.tn[n] || n; const fill = (s, v) => String(s).replace(/\{(\w+)\}/g, (m, k) => (v[k] != null ? v[k] : m));
const DATA = { cons: [], mes: O.mes.map(([m, name, type, ra, dec, ly, mag]) => [m, name, type, ra, dec, ly, mag]) };

const $ = (s, r = document) => r.querySelector(s); const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const nf = (v, d = 0) => new Intl.NumberFormat(LOC === 'kk' ? 'kk-KZ' : LOC, { maximumFractionDigits: d, minimumFractionDigits: d }).format(v);
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const Q = new URLSearchParams(location.search); const root = document.querySelector('[data-obs]');
const phone = () => innerWidth < 760;
const AU = 149597870.7, C = 299792.458;

// ---------- renderer and scene ----------
const host = $('[data-stage]', root);
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: Q.has('shot') });
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, phone() ? 1.6 : 1.8)); renderer.outputColorSpace = THREE.SRGBColorSpace; host.appendChild(renderer.domElement);
const scene = new THREE.Scene(); scene.background = new THREE.Color(0x02030a);
const camera = new THREE.PerspectiveCamera(40, 1, 0.01, 8000);
const controls = new OrbitControls(camera, renderer.domElement); controls.enableDamping = true; controls.dampingFactor = 0.08; controls.rotateSpeed = 0.6;
const loader = new THREE.TextureLoader();
const T = (name) => { const t = loader.load(`/img/tex/${name}.webp`); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };

// Backdrop: dimmed Milky Way panorama + faint stars + real naked-eye stars (HYG) on the celestial sphere.
const back = new THREE.Group(); scene.add(back);
{ const m = new THREE.Mesh(new THREE.SphereGeometry(4000, 64, 32), new THREE.MeshBasicMaterial({ map: T('stars_milky_way-2k'), side: THREE.BackSide, color: new THREE.Color(0.2, 0.2, 0.23), depthWrite: false })); m.rotation.set(0.5, 1.9, 0.35); back.add(m);
  const n = 12000, pos = new Float32Array(n * 3), col = new Float32Array(n * 3); let s = 11; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < n; i++) { const u = r() * 2 - 1, t = r() * Math.PI * 2, q = Math.sqrt(1 - u * u); pos.set([3600 * q * Math.cos(t), 3600 * u, 3600 * q * Math.sin(t)], i * 3); const b = 0.2 + r() * r() * 0.6; col.set([b, b * 0.96, b * 1.05], i * 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  back.add(new THREE.Points(g, new THREE.PointsMaterial({ size: 1.2, sizeAttenuation: false, vertexColors: true, transparent: true, opacity: 0.8, depthWrite: false }))); }
const eq = (raH, dec, R) => { const a = (raH * 15 * Math.PI) / 180, b = (dec * Math.PI) / 180; return new THREE.Vector3(R * Math.cos(b) * Math.cos(a), R * Math.sin(b), -R * Math.cos(b) * Math.sin(a)); };
function starPoints(list, R, k = 1) {
  const pos = new Float32Array(list.length * 3), col = new Float32Array(list.length * 3), size = new Float32Array(list.length);
  list.forEach(([ra, dec, mag, ci], i) => { eq(ra, dec, R).toArray(pos, i * 3); const t = Math.max(-0.3, Math.min(1.8, ci ?? 0.6)); col.set([1 - Math.max(0, -t) * 0.25, 0.93 - Math.max(0, t - 0.6) * 0.2, 0.86 + Math.max(0, -t) * 0.3 - Math.max(0, t - 0.4) * 0.38], i * 3); size[i] = Math.max(1.2, (5.6 - mag * 0.85) * k); });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('size', new THREE.BufferAttribute(size, 1));
  return new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexColors: true, uniforms: { px: { value: renderer.getPixelRatio() } },
    vertexShader: 'attribute float size; uniform float px; varying vec3 vC; void main(){ vC = color; gl_PointSize = size * px; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: 'varying vec3 vC; void main(){ float d = length(gl_PointCoord - 0.5); float a = smoothstep(0.5, 0.05, d); gl_FragColor = vec4(vC, a * a); }' }));
}
fetch(CFG.sky).then((r) => r.json()).then((d) => { back.add(starPoints(d.stars, 3500)); buildSky(d); }).catch(() => {});

// ---------- the Solar System (compressed scale, true directions) ----------
const sys = new THREE.Group(); scene.add(sys);
const distScale = (au) => 12 * Math.sqrt(au);
const radius = (n) => (n === 'sun' ? 2 : 0.3 + 0.32 * Math.log2(1 + WORLDS[n].r * 1.4));
const toScene = (p) => { const r = Math.hypot(...p) || 1; const k = distScale(r) / r; return new THREE.Vector3(p[0] * k, p[2] * k, -p[1] * k); };
const glowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); const g = x.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, 'rgba(255,240,210,1)'); g.addColorStop(0.1, 'rgba(255,206,140,.8)'); g.addColorStop(0.35, 'rgba(255,160,80,.2)'); g.addColorStop(1, 'rgba(255,120,40,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 256); return new THREE.CanvasTexture(c); })();
const B = {}; const sun = makeBody('sun', radius('sun'), new THREE.Vector3(1, 0, 0)); sys.add(sun); B.sun = sun;
const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, blending: THREE.AdditiveBlending, depthWrite: false })); glow.scale.setScalar(18); sys.add(glow);
const orbits = new THREE.Group(); sys.add(orbits); const orbitLine = {};
let j0 = jd(new Date(Q.get('date') || Date.now())); let days = 0;
for (const n of ORDER) {
  const g = makeBody(n, radius(n), new THREE.Vector3(1, 0, 0)); sys.add(g); B[n] = g;
  const pts = []; for (let k = 0; k <= 256; k++) pts.push(toScene(helio(n, j0 + (P[n].year * k) / 256)));
  const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0xaab6d8, transparent: true, opacity: 0.2 })); orbits.add(line); orbitLine[n] = line;
}
const earthMoon = makeBody('moon', radius('earth') * 0.27, new THREE.Vector3(1, 0, 0)); sys.add(earthMoon); B.moon = earthMoon;

// Adaptive textures: 1k far, 2k near, 4k when the planet fills the screen (only where a 4k map exists).
const HAS4K = new Set(['earth', 'mars', 'jupiter', 'saturn', 'mercury']);
const texName = (n, q) => (n === 'earth' ? `earth_day-${q}` : n === 'venus' ? `venus_atmosphere-${q === '4k' ? '2k' : q}` : `${WORLDS[n].map}-${q}`);
const level = {};
function adapt(n, px) {
  const want = px > 1100 && HAS4K.has(n) && !phone() ? '4k' : px > 260 ? '2k' : '1k'; if (level[n] === want) return; level[n] = want;
  const u = B[n].userData.uniforms[0]; const t = T(texName(n, want)); u.map.value = t;
  if (n === 'earth') { u.night.value = T(`earth_night-${want}`); const b = loader.load(`/img/tex/earth_brc-${want}.webp`); b.anisotropy = 8; u.brc.value = b; }
}
for (const n of ORDER) adapt(n, 0);

// Moons of the focused planet: true orbit radii, compressed logarithmically; positions on the orbit are schematic.
const moonGroup = new THREE.Group(); scene.add(moonGroup); let moonFor = null;
function showMoons(n) {
  moonGroup.clear(); moonFor = n; const list = MOONS[n] || []; if (!list.length || n === 'earth') return;
  const R = radius(n); const holder = new THREE.Group(); holder.rotation.x = (WORLDS[n].tilt > 90 ? 180 - WORLDS[n].tilt : WORLDS[n].tilt) * Math.PI / 180 * 0.9; moonGroup.add(holder);
  list.forEach(([name, aKm, dKm], i) => {
    const a = R * (1.7 + 1.35 * Math.log10(aKm / P[n].rKm)); const pts = []; for (let k = 0; k <= 128; k++) { const t = (k / 128) * Math.PI * 2; pts.push(new THREE.Vector3(Math.cos(t) * a, 0, Math.sin(t) * a)); }
    holder.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0xc9d4ff, transparent: true, opacity: 0.22 })));
    const ang = i * 2.39 + 0.6; const dot = new THREE.Mesh(new THREE.SphereGeometry(Math.max(0.01, R * 0.009 * Math.cbrt(dKm / 1000)), 16, 12), new THREE.MeshBasicMaterial({ color: 0xd8dbe4 }));
    dot.position.set(Math.cos(ang) * a, 0, Math.sin(ang) * a); holder.add(dot); dot.userData.label = tn(name);
  });
}

// Surface features (Mars): named places at their real coordinates, attached to the rotating globe.
const featureGroup = {};
function addFeatures(n) {
  if (featureGroup[n] || !FEATURES[n]) return; const sphere = B[n].userData.sphere; const R = radius(n); const g = new THREE.Group(); sphere.add(g); featureGroup[n] = g;
  for (const [name, lat, lon] of FEATURES[n]) { const phi = ((lon + 180) / 360) * Math.PI * 2, th = ((90 - lat) / 180) * Math.PI; const p = new THREE.Vector3(-Math.cos(phi) * Math.sin(th), Math.cos(th), Math.sin(phi) * Math.sin(th)).multiplyScalar(R * 1.004);
    const m = new THREE.Mesh(new THREE.RingGeometry(R * 0.011, R * 0.016, 24), new THREE.MeshBasicMaterial({ color: 0xf0c27a, side: THREE.DoubleSide })); m.position.copy(p); m.lookAt(p.clone().multiplyScalar(2)); m.userData.label = tn(name); g.add(m); }
  g.visible = false;
}

// ---------- sky (stars and constellations, seen from inside) ----------
const skyG = new THREE.Group(); skyG.visible = false; scene.add(skyG);
const conLines = {};
function buildSky(d) {
  skyG.add(starPoints(d.stars.filter((f) => f[2] < 5.2), 100, 1.15));
  DATA.cons = Object.entries(d.centers).map(([ab, [ra, dec]]) => ({ ab, ra, dec, n: O.cons[ab]?.[0] || ab, la: O.cons[ab]?.[1] || ab, slug: O.cons[ab]?.[2], st: O.cons[ab]?.[3] || [] }));
  for (const [ab, lines] of Object.entries(d.lines)) { const pts = []; for (const l of lines) for (let i = 0; i < l.length - 1; i++) pts.push(eq(((l[i][0] + 360) % 360) / 15, l[i][1], 99), eq(((l[i + 1][0] + 360) % 360) / 15, l[i + 1][1], 99));
    const seg = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0x9cc2ff, transparent: true, opacity: 0.32 })); skyG.add(seg); conLines[ab] = seg; }
  if (S.mode === 'sky' && !S.con) pickCon(O.con || 'Ori');
}

// ---------- deep space (Messier objects at real distances, log scale) ----------
const deepG = new THREE.Group(); deepG.visible = false; scene.add(deepG);
const TYPE_C = { gc: 0xffe2a8, oc: 0xbcd2ff, s: 0xf2d9ff, e: 0xffe9d0, i: 0xe9d9ff, pn: 0x8ff0dc, sfr: 0xff8fae, rn: 0x9fb8ff, snr: 0xffb08a, pos: 0xdde3ff };
const logR = (ly) => 6 * Math.log10(1 + ly / 300);
const deepPts = DATA.mes.map(([m, name, type, ra, dec, ly, mag]) => { const p = eq(ra, dec, logR(ly)); const d = new THREE.Mesh(new THREE.SphereGeometry(['s', 'e', 'i'].includes(type) ? 0.16 : 0.1, 12, 8), new THREE.MeshBasicMaterial({ color: TYPE_C[type] || 0xffffff })); d.position.copy(p); d.userData = { label: m, name, type, ly, mag }; deepG.add(d); return d; });
for (const ly of [1000, 10000, 100000, 1e6, 1e7, 5e7]) { const r = logR(ly); const pts = []; for (let k = 0; k <= 160; k++) { const t = (k / 160) * Math.PI * 2; pts.push(new THREE.Vector3(Math.cos(t) * r, 0, Math.sin(t) * r)); } const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0x6f7ab0, transparent: true, opacity: 0.35 })); l.userData.ring = ly; deepG.add(l); }
const sunDot = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, blending: THREE.AdditiveBlending, depthWrite: false })); sunDot.scale.setScalar(1.4); deepG.add(sunDot);

// ---------- science overlay (ecliptic grid with longitude ring) ----------
const sci = new THREE.Group(); sci.visible = false; sys.add(sci);
{ const grid = new THREE.PolarGridHelper(78, 24, 12, 192, 0x2f3a63, 0x1b2342); grid.material.transparent = true; grid.material.opacity = 0.55; sci.add(grid); }

// ---------- labels ----------
const tags = $('[data-tags]'); const labelEls = new Map();
function tag(key, text, cls, onClick) { let el = labelEls.get(key); if (!el) { el = document.createElement(onClick ? 'button' : 'span'); el.className = `tag ${cls || ''}`; if (onClick) { el.type = 'button'; el.addEventListener('click', onClick); } tags.appendChild(el); labelEls.set(key, el); } el.textContent = text; return el; }
const tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3();
function placeTag(el, world, dy = 0) { tmp.copy(world).project(camera); const w = host.clientWidth, h = host.clientHeight; const vis = tmp.z < 1 && Math.abs(tmp.x) < 1.1 && Math.abs(tmp.y) < 1.1; el.hidden = !vis; if (vis) el.style.transform = `translate(${((tmp.x + 1) / 2) * w}px,${((1 - tmp.y) / 2) * h + dy}px)`; }

// ---------- state ----------
const S = { mode: 'universe', focus: null, science: false, speed: 0, surface: false, layer: 'surface', con: null, deep: null };
let fly = null; // {from:{p,t}, to:{p,t}, t, dur, follow}
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
function flyTo(pos, target, dur = 1.6, follow = null) { if (reduced || Q.has('shot') || !(dur > 0)) { camera.position.copy(pos); controls.target.copy(target); fly = null; return; } fly = { from: { p: camera.position.clone(), t: controls.target.clone() }, to: { p: pos.clone(), t: target.clone() }, t: 0, dur, follow }; }
function placeBodies() {
  const j = j0 + days;
  for (const n of ORDER) { const g = B[n]; g.position.copy(toScene(helio(n, j))); const d = tmp.copy(g.position).negate().normalize(); for (const u of g.userData.uniforms) u.sun.value.copy(d); }
  const m = moonPos(j); const e = B.earth.position; const a = (m.lam * Math.PI) / 180; const r = radius('earth') * 3.4; earthMoon.position.set(e.x + Math.cos(a) * r, e.y, e.z - Math.sin(a) * r); for (const u of earthMoon.userData.uniforms) u.sun.value.copy(tmp.copy(earthMoon.position).negate().normalize());
  if (moonFor) moonGroup.position.copy(B[moonFor].position);
}
// Camera presets
function preset(mode) {
  const E = B.earth.position.clone(); const toSun = E.clone().negate().normalize(); const up = new THREE.Vector3(0, 1, 0); const side = new THREE.Vector3().crossVectors(toSun, up).normalize(); const R = radius('earth');
  if (mode === 'universe') { const p = E.clone().addScaledVector(toSun, -2.1 * R).addScaledVector(side, 2.3 * R).addScaledVector(up, 0.45 * R); const t = E.clone().addScaledVector(toSun, 2.6).addScaledVector(side, -2.2).addScaledVector(up, 0.25); return [p, t]; }
  if (mode === 'overview') return [new THREE.Vector3(-30, phone() ? 70 : 42, phone() ? 70 : 74), new THREE.Vector3(0, -4, 0)];
  if (mode === 'science') return [new THREE.Vector3(0, phone() ? 120 : 96, phone() ? 40 : 52), new THREE.Vector3(0, 0, -4)];
  return null;
}
function focusPose(n, surface = false) {
  const g = B[n]; const R = radius(n); const toSun = g.position.clone().negate().normalize(); const side = new THREE.Vector3().crossVectors(toSun, new THREE.Vector3(0, 1, 0)).normalize();
  const k = surface ? 2.5 : n === 'saturn' ? 5.2 : n === 'sun' ? 4.5 : 3.1;
  const dir = toSun.clone().multiplyScalar(0.72).addScaledVector(side, 0.62).add(new THREE.Vector3(0, surface ? -0.42 : 0.22, 0)).normalize();
  return [g.position.clone().addScaledVector(dir, R * k), g.position.clone()];
}

function setMode(mode, opts = {}) {
  if (!opts.noHash && !Q.has('shot')) { const h = { overview: 'system', science: 'science', sky: 'sky', deep: 'deep' }[mode]; try { history.replaceState(null, '', h ? `#${h}` : location.pathname); } catch {} }
  S.mode = mode; root.dataset.mode = mode; $$('[data-mode-btn]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.modeBtn === mode || (mode === 'planet' && b.dataset.modeBtn === S.from)));
  sys.visible = mode !== 'sky' && mode !== 'deep'; back.visible = mode !== 'sky'; skyG.visible = mode === 'sky'; deepG.visible = mode === 'deep';
  sci.visible = mode === 'science' || (mode === 'planet' && S.science); root.classList.toggle('sci', sci.visible);
  orbits.children.forEach((l) => { l.material.opacity = mode === 'science' ? 0.38 : mode === 'overview' ? 0.26 : mode === 'universe' ? 0.04 : 0.12; });
  controls.enablePan = mode === 'overview' || mode === 'science' || mode === 'deep';
  controls.minDistance = 0.05; controls.maxDistance = mode === 'deep' ? 120 : 400;
  if (mode !== 'planet') { S.focus = null; S.surface = false; showMoons(null); Object.values(featureGroup).forEach((g) => (g.visible = false)); }
  if (mode === 'sky') { camera.position.set(0, 0, 0.01); controls.target.set(0, 0, -1); camera.fov = 60; controls.enableZoom = false; controls.rotateSpeed = -0.35; fly = null; }
  else { camera.fov = 40; controls.enableZoom = true; controls.rotateSpeed = 0.6; }
  if (mode === 'deep') { flyTo(new THREE.Vector3(18, 22, 46), new THREE.Vector3(0, 0, 0), 1.2); }
  const pr = preset(mode); if (pr) flyTo(pr[0], pr[1], opts.instant ? 0 : 1.8);
  camera.updateProjectionMatrix(); ui();
}
function select(n) {
  S.from = S.mode === 'planet' ? S.from : S.mode; S.focus = n; S.surface = false; S.layer = 'surface';
  document.documentElement.style.setProperty('--accent', P[n]?.c || '#f0c27a');
  showMoons(n); addFeatures(n); setMode('planet'); const [p, t] = focusPose(n); flyTo(p, t, 1.8, n); fillPlanet(n);
}
// Turn the globe so the named places face the camera (searches the rotation numerically; works with any axial tilt).
function faceFeatures(n) { const f = FEATURES[n]; if (!f) return; const sph = B[n].userData.sphere; const R = radius(n); const lat = f.reduce((a, x) => a + x[1], 0) / f.length, lon = -60; const phi = ((lon + 180) / 360) * Math.PI * 2, th = ((90 - lat) / 180) * Math.PI;
  const local = new THREE.Vector3(-Math.cos(phi) * Math.sin(th), Math.cos(th), Math.sin(phi) * Math.sin(th)); const [p] = focusPose(n, true); const want = p.clone().sub(B[n].position).normalize(); let best = 0, bd = -2;
  for (let k = 0; k < 360; k++) { sph.rotation.y = (k / 360) * Math.PI * 2; sph.updateWorldMatrix(true, false); const w = local.clone().applyMatrix4(sph.matrixWorld).sub(B[n].position).normalize(); const d = w.dot(want); if (d > bd) { bd = d; best = sph.rotation.y; } } sph.rotation.y = best; }
function surface(on) { if (!S.focus) return; S.surface = on; if (on) faceFeatures(S.focus); if (featureGroup[S.focus]) featureGroup[S.focus].visible = on; const [p, t] = focusPose(S.focus, on); flyTo(p, t, 1.4, S.focus); root.classList.toggle('surf', on); }

// ---------- UI fill ----------
const U = X.u; const fmtDist = (km) => (km > 1e9 ? `${nf(km / 1e9, 3)} ${U.bkm}` : km > 1e6 ? `${nf(km / 1e6, 1)} ${U.mkm}` : `${nf(km)} ${U.km}`);
const fmtLight = (km) => { const s = km / C; if (s < 60) return `${nf(s, 1)} ${U.s}`; if (s < 3600) return `${Math.floor(s / 60)} ${U.min} ${Math.round(s % 60)} ${U.s}`; return `${Math.floor(s / 3600)} ${U.h} ${Math.round((s % 3600) / 60)} ${U.min}`; };
const fmtDay = (h) => (h < 48 ? `${Math.floor(h)} ${U.h}${Math.round((h % 1) * 60) ? ` ${Math.round((h % 1) * 60)} ${U.min}` : ''}` : `${nf(h / 24)} ${U.earthDays}`);
const fromEarthKm = (n) => (n === 'earth' ? 0 : geo(n, j0 + days).dist * AU);
const dateTxt = () => new Date((j0 + days - 2440587.5) * 86400000).toLocaleDateString(LOC, { day: 'numeric', month: 'long', year: 'numeric' });
const prov = (k) => `<i class="pv pv-${k}" title="${SRC[k].t}">${SRC[k].s}</i>`;
function fillPlanet(n) {
  const p = P[n]; const box = $('[data-planet]'); if (!box || !p) return;
  $('[data-p-name]', box).textContent = NAMES[n]; $('[data-p-kind]', box).textContent = O.kinds[n]; $('[data-p-lead]', box).textContent = O.about[n] || '';
  const km = fromEarthKm(n);
  $('[data-p-stats]', box).innerHTML = [
    [X.diam, `${nf(p.rKm * 2)} ${U.km}`, 'nasa'], [n === 'earth' ? X.fromSun : X.fromEarth, n === 'earth' ? fmtDist(Math.hypot(...helio('earth', j0 + days)) * AU) : fmtDist(km), 'calc'],
    [X.light, n === 'earth' ? fmtLight(Math.hypot(...helio('earth', j0 + days)) * AU) : fmtLight(km), 'calc'], [X.day, fmtDay(p.dayH), 'nasa'], [X.grav, `${nf(p.g, 1)} m/s²`, 'nasa'], [X.temp, `${p.t < 0 ? '−' : ''}${nf(Math.abs(p.t))} °C`, 'nasa'],
  ].map(([k, v, s]) => `<div><dt>${k}</dt><dd>${v}</dd>${prov(s)}</div>`).join('');
  $('[data-p-moons]', box).innerHTML = (MOONS[n] || []).slice(0, 5).map(([m, a, d]) => `<li>${tn(m)}<small>${nf(d)} ${U.km}</small></li>`).join('') || `<li class="none">${X.noMoons}</li>`;
  $('[data-p-missions]', box).innerHTML = (MISSIONS[n] || []).map(([m, y, w]) => `<li>${m}<small>${y} · ${X.notes[w] || w}</small></li>`).join('');
  const pg = $('[data-p-page]', box); if (pg) { pg.href = O.bodyUrl.replace('/_/', `/${n}/`); pg.textContent = fill(X.page, { name: NAMES[n] }); pg.hidden = O.body === n; }
  $('[data-p-layers]', box).innerHTML = layersFor(n).map(([k, t]) => `<button type="button" data-layer="${k}" aria-pressed="${k === S.layer}">${t}</button>`).join('');
  $('[data-surface-btn]').hidden = !FEATURES[n];
  fillScience();
}
function layersFor(n) { const L = [['surface', X.surface]]; if (n === 'earth') L.push(['clouds', X.clouds], ['night', X.night]); if (WORLDS[n].atm) L.push(['atm', X.atm]); if (WORLDS[n].rings) L.push(['rings', X.rings]); if (MOONS[n]?.length && n !== 'earth') L.push(['moons', X.moonsL]); if (FEATURES[n]) L.push(['places', X.places]); return L; }
function applyLayer(k) {
  S.layer = k; const n = S.focus; if (!n) return; const g = B[n]; const u = g.userData.uniforms[0];
  u.atmK.value = k === 'atm' ? (WORLDS[n].atmK ?? 1) * 2.4 : WORLDS[n].atm ? (WORLDS[n].atmK ?? 1) : 0;
  if (g.userData.ring) g.userData.ring.material.uniforms.fade.value = 1;
  moonGroup.visible = k === 'moons' || k === 'surface'; if (featureGroup[n]) featureGroup[n].visible = k === 'places' || S.surface;
  if (n === 'earth') { u.isEarth.value = 1; u.cloudShift.value = k === 'clouds' ? u.cloudShift.value : u.cloudShift.value; document.body.dataset.layer = k; }
  $$('[data-layer]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.layer === k));
}
// Science: coordinates and orbital elements, each with what it means and where it comes from.
function fillScience() {
  const box = $('[data-sci]'); if (!box) return; const n = S.focus || 'mars'; const j = j0 + days; const h = helio(n, j); const r = Math.hypot(...h); const lon = ((Math.atan2(h[1], h[0]) * 180) / Math.PI + 360) % 360; const lat = (Math.asin(h[2] / r) * 180) / Math.PI;
  const gp = n === 'earth' ? null : geo(n, j); const el = P[n].el;
  $('[data-sci-name]', box).textContent = NAMES[n];
  const RW = X.rows, WH = X.why;
  $('[data-sci-rows]', box).innerHTML = [
    [RW[0], `${nf(r, 4)} ${U.au}`, 'calc', WH[0]], [RW[1], `${nf(lon, 2)}°`, 'calc', WH[1]], [RW[2], `${lat < 0 ? '−' : '+'}${nf(Math.abs(lat), 2)}°`, 'calc', WH[2]],
    ...(gp ? [[RW[3], `${Math.floor(gp.ra)}h ${nf((gp.ra % 1) * 60, 1)}m`, 'calc', WH[3]], [RW[4], `${gp.dec < 0 ? '−' : '+'}${nf(Math.abs(gp.dec), 2)}°`, 'calc', WH[4]], [RW[5], fmtDist(gp.dist * AU), 'calc', WH[5]], [RW[6], `${nf(gp.elong, 1)}°`, 'calc', WH[6]]] : []),
    [RW[7], `${nf(el[0], 4)} ${U.au}`, 'jpl', WH[7]], [RW[8], nf(el[1], 4), 'jpl', WH[8]], [RW[9], `${nf(el[2], 2)}°`, 'jpl', WH[9]], [RW[10], `${nf(P[n].year, 1)} ${U.d}`, 'nasa', WH[10]],
  ].map(([k, v, s, why]) => `<tr><th scope="row">${k}<small>${why}</small></th><td>${v}</td><td>${prov(s)}</td></tr>`).join('');
  $('[data-sci-date]').textContent = dateTxt();
}
function ui() {
  $$('[data-date]').forEach((el) => { el.textContent = dateTxt(); }); $$('[data-speed]').forEach((b) => b.setAttribute('aria-pressed', Number(b.dataset.speed) === S.speed));
  if (S.mode === 'science' || S.science) fillScience();
}
// Events on the timeline: oppositions of Mars, Jupiter and Saturn (computed: Earth and planet at the same heliocentric longitude).
const lonOf = (n, j) => Math.atan2(helio(n, j)[1], helio(n, j)[0]);
function nextOpposition(n, from) { let prev = null; for (let k = 0; k < 900; k++) { const j = from + k; let d = lonOf(n, j) - lonOf('earth', j); d = Math.atan2(Math.sin(d), Math.cos(d)); if (prev !== null && prev < 0 && d >= 0) return j; prev = d; } return null; }
function buildTimeline() {
  const tl = $('[data-tl-events]'); if (!tl) return; const span = 730; const ev = [];
  for (const n of ['mars', 'jupiter', 'saturn']) { let j = j0 - span; for (let k = 0; k < 4; k++) { const o = nextOpposition(n, j); if (!o || o > j0 + span) break; ev.push([o, fill(X.opp, { name: NAMES[n] })]); j = o + 30; } }
  tl.innerHTML = ev.map(([j, t]) => { const x = ((j - (j0 - span)) / (2 * span)) * 100; const d = new Date((j - 2440587.5) * 86400000).toLocaleDateString(LOC, { month: 'short', year: 'numeric' }); return `<button type="button" style="left:${x}%" data-jump="${j - j0}"><span>${t}</span><small>${d}</small></button>`; }).join('');
  $$('[data-jump]').forEach((b) => b.addEventListener('click', () => { days = Number(b.dataset.jump); $('[data-tl]').value = days; ui(); }));
}

// ---------- events ----------
$$('[data-mode-btn]').forEach((b) => b.addEventListener('click', () => { if (b.dataset.modeBtn === 'science' && S.mode === 'planet') { S.science = !S.science; setMode('planet'); fillScience(); return; } S.science = b.dataset.modeBtn === 'science'; setMode(b.dataset.modeBtn); }));
$$('[data-go]').forEach((b) => b.addEventListener('click', () => select(b.dataset.go)));
$$('[data-speed]').forEach((b) => b.addEventListener('click', () => { S.speed = Number(b.dataset.speed); ui(); }));
$('[data-tl]')?.addEventListener('input', (e) => { days = Number(e.target.value); ui(); });
$('[data-today]')?.addEventListener('click', () => { days = 0; const t = $('[data-tl]'); if (t) t.value = 0; ui(); });
$('[data-back]')?.addEventListener('click', () => setMode(S.from || 'overview'));
$('[data-surface-btn]')?.addEventListener('click', () => surface(!S.surface));
$('[data-planet]')?.addEventListener('click', (e) => { const b = e.target.closest('[data-layer]'); if (b) applyLayer(b.dataset.layer); });
$('[data-cam]')?.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; const k = b.dataset.camAct; const off = camera.position.clone().sub(controls.target);
  if (k === 'in') off.multiplyScalar(0.7); if (k === 'out') off.multiplyScalar(1.4); if (k === 'home') { if (S.focus) { const [p, t] = focusPose(S.focus, S.surface); flyTo(p, t, 1.2, S.focus); } else { const pr = preset(S.mode); if (pr) flyTo(pr[0], pr[1], 1.2); } return; }
  if (k === 'spin') { controls.autoRotate = !controls.autoRotate; b.setAttribute('aria-pressed', controls.autoRotate); return; }
  flyTo(controls.target.clone().add(off), controls.target.clone(), 0.6, S.focus); });
// search
const idx = () => [...ORDER.map((n) => ['p', n, NAMES[n]]), ['p', 'sun', NAMES.sun], ...DATA.cons.map((c) => ['c', c.ab, c.n]), ...DATA.mes.map((m) => ['m', m[0], m[1] ? `${m[0]} ${m[1]}` : m[0]])];
const sIn = $('[data-search]', root), sRes = $('[data-search-res]', root);
sIn?.addEventListener('input', () => { const q = sIn.value.trim().toLowerCase(); if (!q) { sRes.hidden = true; return; } const hits = idx().filter((x) => x[2].toLowerCase().includes(q)).slice(0, 8);
  sRes.innerHTML = hits.map(([t, k, n]) => `<li><button type="button" data-hit="${t}:${k}">${n}<small>${X.types2[t]}</small></button></li>`).join('') || `<li class="none">${X.none}</li>`; sRes.hidden = false; });
sRes?.addEventListener('click', (e) => { const b = e.target.closest('[data-hit]'); if (!b) return; const [t, k] = b.dataset.hit.split(':'); sRes.hidden = true; sIn.value = '';
  if (t === 'p') { if (k === 'sun') { setMode('overview'); } else select(k); } else if (t === 'c') { setMode('sky'); pickCon(k); } else if (t === 'm') { setMode('deep'); pickDeep(k); } else { setMode('sky'); } });
addEventListener('keydown', (e) => { if ((e.metaKey || e.ctrlKey) && e.key === 'k') { e.preventDefault(); sIn?.focus(); } if (e.key === 'Escape' && S.mode === 'planet') setMode(S.from || 'overview'); });
// picking in 3D
const ray = new THREE.Raycaster(); const ndc = new THREE.Vector2(); let down = null;
renderer.domElement.addEventListener('pointerdown', (e) => { down = [e.clientX, e.clientY]; });
renderer.domElement.addEventListener('pointerup', (e) => {
  if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return; const r = host.getBoundingClientRect(); ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(ndc, camera);
  if (sys.visible) { const hit = ray.intersectObjects(ORDER.map((n) => B[n].userData.sphere), false)[0]; if (hit) { const n = ORDER.find((k) => B[k].userData.sphere === hit.object); if (n && n !== S.focus) select(n); } }
  if (deepG.visible) { ray.params.Points = { threshold: 0.4 }; const hit = ray.intersectObjects(deepPts, false)[0]; if (hit) pickDeep(hit.object.userData.label); }
  if (skyG.visible) { const dir = ray.ray.direction; let best = null, bd = 1; for (const c of DATA.cons) { const v = eq(c.ra, c.dec, 1); const d = 1 - v.dot(dir); if (d < bd) { bd = d; best = c; } } if (best && bd < 0.02) pickCon(best.ab); }
});
function pickCon(ab) {
  const c = DATA.cons.find((x) => x.ab === ab); if (!c) return; S.con = ab; Object.entries(conLines).forEach(([k, l]) => { l.material.opacity = k === ab ? 0.95 : 0.22; l.material.color.set(k === ab ? 0xf0c27a : 0x9cc2ff); });
  const v = eq(c.ra, c.dec, 1); controls.target.copy(v.multiplyScalar(0.02)); controls.update(); camera.position.set(0, 0, 0); camera.lookAt(eq(c.ra, c.dec, 1)); controls.target.copy(eq(c.ra, c.dec, 0.0001)).add(camera.position);
  const box = $('[data-con]'); box.hidden = false; $('[data-con-name]', box).textContent = c.n; $('[data-con-la]', box).textContent = `${c.la} · ${c.ab}`;
  $('[data-con-stars]', box).innerHTML = c.st.map(([name, mag, ly]) => `<li>${name}<small>${nf(mag, 2)}<sup>m</sup>${ly ? ` · ${nf(ly)} ${U.ly}` : ''}</small></li>`).join(''); const cl = $('[data-con-page]', box); if (cl && c.slug) { cl.href = O.conUrl.replace('/_/', `/${c.slug}/`); cl.textContent = fill(X.page, { name: c.n }); }
}
function pickDeep(m) { const d = deepPts.find((x) => x.userData.label === m); if (!d) return; S.deep = m; const u = d.userData; const box = $('[data-deep]'); box.hidden = false;
  $('[data-deep-name]', box).textContent = u.name ? `${m} — ${u.name}` : m; $('[data-deep-kind]', box).textContent = X.types[u.type] || u.type; $('[data-deep-dist]', box).textContent = u.ly ? `${nf(u.ly)} ${U.ly}` : '—'; $('[data-deep-mag]', box).textContent = u.mag != null ? nf(u.mag, 1) : '—';
  flyTo(d.position.clone().multiplyScalar(1.35).add(new THREE.Vector3(2, 3, 4)), d.position.clone(), 1.4); }

// ---------- loop ----------
let last = performance.now(), visible = true; const ribbon = $('[data-ribbon]');
function frame(t) {
  const dt = Math.min(0.1, (t - last) / 1000); last = t;
  if (S.speed) { days += S.speed * dt; const tl = $('[data-tl]'); if (tl && Math.abs(days) <= 730) tl.value = days; if (Math.floor(t / 250) !== Math.floor((t - dt * 1000) / 250)) ui(); }
  placeBodies();
  if (!reduced) { for (const n of [...ORDER, 'sun', 'moon']) spin(B[n], dt, n === 'sun' ? 4 : S.mode === 'planet' ? 0.25 : 1.2); }
  if (fly) { fly.t = Math.min(1, fly.t + dt / fly.dur); const e = ease(fly.t); const followOff = fly.follow ? B[fly.follow].position.clone().sub(fly.to.t) : new THREE.Vector3();
    camera.position.lerpVectors(fly.from.p, fly.to.p.clone().add(followOff), e); controls.target.lerpVectors(fly.from.t, fly.to.t.clone().add(followOff), e); if (fly.t >= 1) fly = null; }
  else if (S.focus && S.mode === 'planet') { const p = B[S.focus].position; const d = tmp2.copy(p).sub(controls.target); controls.target.add(d); camera.position.add(d); }
  const w = host.clientWidth, h = host.clientHeight; renderer.setSize(w, h, false); camera.aspect = w / h;
  // Keep the subject clear of the side panel on wide screens
  const shift = !phone() && (S.mode === 'planet' || S.mode === 'universe') ? 0.36 : 0; if (shift) camera.setViewOffset(w * (1 + shift), h, 0, 0, w, h); else camera.clearViewOffset();
  camera.updateProjectionMatrix(); if (!fly) controls.update();
  // adaptive textures by on-screen size
  for (const n of ORDER) { const d = camera.position.distanceTo(B[n].position); const px = (radius(n) / Math.max(0.001, d)) * (h / (2 * Math.tan((camera.fov * Math.PI) / 360))) * 2; adapt(n, px); }
  renderer.render(scene, camera);
  // labels
  if (sys.visible) {
    for (const n of ORDER) { const el = tag(n, NAMES[n], n === S.focus ? 'on' : '', () => select(n)); const R = radius(n); tmp2.copy(B[n].position); tmp2.y += R * 1.25; placeTag(el, tmp2); if (S.mode === 'planet') el.hidden = true; if (S.mode === 'universe' && n === 'earth') el.hidden = true; }
    const sl = tag('sun', NAMES.sun, 'dim'); tmp2.set(0, radius('sun') * 1.3, 0); placeTag(sl, tmp2); if (S.mode === 'planet') sl.hidden = true;
  } else { for (const n of [...ORDER, 'sun']) { const el = labelEls.get(n); if (el) el.hidden = true; } }
  // moons and features labels
  let mi = 0; moonGroup.traverse((o) => { if (o.userData.label) { const el = tag(`m${mi++}`, o.userData.label, 'moon'); o.getWorldPosition(tmp2); placeTag(el, tmp2, 10); if (!moonGroup.visible || S.mode !== 'planet') el.hidden = true; } });
  for (let k = mi; k < 12; k++) { const el = labelEls.get(`m${k}`); if (el) el.hidden = true; }
  let fi = 0; for (const [n, g] of Object.entries(featureGroup)) g.children.forEach((o) => { const el = tag(`f${fi++}`, o.userData.label, 'place'); o.getWorldPosition(tmp2); placeTag(el, tmp2, -8); const facing = tmp.copy(tmp2).sub(B[n].position).normalize().dot(camera.position.clone().sub(tmp2).normalize()) > 0.15; if (!g.visible || !facing) el.hidden = true; });
  if (skyG.visible) { DATA.cons.forEach((c) => { const el = tag(`c${c.ab}`, c.n, c.ab === S.con ? 'con on' : 'con', () => pickCon(c.ab)); placeTag(el, eq(c.ra, c.dec, 98)); }); } else DATA.cons.forEach((c) => { const el = labelEls.get(`c${c.ab}`); if (el) el.hidden = true; });
  if (deepG.visible) { deepPts.forEach((d) => { const u = d.userData; if (!(u.mag < 8 || u.label === S.deep || ['s', 'e'].includes(u.type) && u.ly > 1e7)) { const el0 = labelEls.get(`d${u.label}`); if (el0) el0.hidden = true; return; } const el = tag(`d${u.label}`, u.label, u.label === S.deep ? 'deep on' : 'deep', () => pickDeep(u.label)); placeTag(el, d.position, -6); });
    deepG.children.forEach((o) => { if (o.userData.ring) { const el = tag(`r${o.userData.ring}`, o.userData.ring >= 1e6 ? `${nf(o.userData.ring / 1e6)} ${U.mly}` : `${nf(o.userData.ring)} ${U.ly}`, 'ring'); tmp2.set(logR(o.userData.ring), 0, 0); placeTag(el, tmp2); } }); }
  else { labelEls.forEach((el, k) => { if (k[0] === 'd' || k[0] === 'r' && k[1] !== 'x') if (/^[dr]\d|^dM/.test(k)) el.hidden = true; }); }
  if (Q.has('shot')) { frames++; if (frames > (Number(Q.get('frames')) || 70)) { document.body.dataset.ready = '1'; return; } }
  if (visible && !document.hidden) requestAnimationFrame(frame);
}
let frames = 0;
document.addEventListener('visibilitychange', () => { if (!document.hidden) { last = performance.now(); requestAnimationFrame(frame); } });
buildTimeline();
// initial state: the page decides (home = universe, 3D page = system, planet page = that planet); a hash can override.
const HASH = { system: 'overview', science: 'science', sky: 'sky', deep: 'deep', universe: 'universe' };
const st = Q.get('state') || HASH[location.hash.slice(1)] || root.dataset.state || 'universe'; const body0 = Q.get('body') || root.dataset.obsBody || null;
placeBodies(); setMode(st === 'planet' ? 'overview' : st, { instant: true, noHash: true }); { const pr = preset(S.mode); if (pr) { camera.position.copy(pr[0]); controls.target.copy(pr[1]); } }
if (st === 'planet' && body0) { S.from = 'overview'; select(body0); if (Q.get('sci') || location.hash === '#science') { S.science = true; setMode('planet', { noHash: true }); fillScience(); } if (Q.get('layer')) applyLayer(Q.get('layer')); if (Q.get('surface')) surface(true); }
if (st === 'deep') pickDeep(Q.get('obj') || 'M31');
if (st === 'science') fillScience();
requestAnimationFrame(frame);
window.__S = { S, select, setMode };
