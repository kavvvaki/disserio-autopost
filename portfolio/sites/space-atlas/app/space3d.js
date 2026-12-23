// Stellary 3D: the planet on the horizon (home), the Solar System explorer and the globe on planet pages.
// Loaded on demand by app.js only where a 3D stage is on the page. Positions come from sky.mjs (JPL orbital elements).
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { helio, jd, moon as moonPos } from '../sky.mjs';

const TEX = globalThis.STELLARY_TEX || '/img/tex/';
const small = () => Math.min(innerWidth, innerHeight) < 700 || (navigator.deviceMemory && navigator.deviceMemory <= 4);
const Q = () => (small() ? '1k' : '2k');
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const loader = new THREE.TextureLoader();
const texCache = new Map();
function tex(name, srgb = true) {
  const key = `${name}-${Q()}`; if (texCache.has(key)) return texCache.get(key);
  const t = loader.load(`${TEX}${key}.webp`); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; texCache.set(key, t); return t;
}
export const canWebGL = () => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; } };

// Physical radius relative to Earth, axial tilt (deg), rotation period (h, negative = retrograde), atmosphere tint.
export const WORLDS = {
  sun: { r: 109, tilt: 7.25, rot: 609, atm: [1, 0.6, 0.2], map: 'sun', emissive: true },
  mercury: { r: 0.383, tilt: 0.03, rot: 1407.6, atm: null, map: 'mercury' },
  venus: { r: 0.949, tilt: 177.4, rot: -5832.5, atm: [1, 0.82, 0.5], map: 'venus_atmosphere', atmK: 1.4 },
  earth: { r: 1, tilt: 23.44, rot: 23.93, atm: [0.35, 0.62, 1], earth: true },
  moon: { r: 0.273, tilt: 6.68, rot: 655.7, atm: null, map: 'moon' },
  mars: { r: 0.532, tilt: 25.19, rot: 24.62, atm: [1, 0.55, 0.38], map: 'mars', atmK: 0.6, sat: 0.72 },
  jupiter: { r: 11.21, tilt: 3.13, rot: 9.93, atm: [0.95, 0.8, 0.62], map: 'jupiter', atmK: 0.7 },
  saturn: { r: 9.45, tilt: 26.73, rot: 10.66, atm: [0.98, 0.88, 0.66], map: 'saturn', atmK: 0.6, rings: true },
  uranus: { r: 4.01, tilt: 97.77, rot: -17.24, atm: [0.6, 0.92, 0.95], map: 'uranus', atmK: 0.9 },
  neptune: { r: 3.88, tilt: 28.32, rot: 16.11, atm: [0.4, 0.55, 1], map: 'neptune', atmK: 0.9 },
};

const VERT = `varying vec3 vN; varying vec3 vW; varying vec2 vUv;
void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position,1.0); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }`;
// One shader for every body: day side lit by the Sun, a soft terminator, a thin rim of atmosphere; Earth adds city lights and clouds.
const FRAG = `uniform sampler2D map; uniform sampler2D night; uniform sampler2D brc; uniform vec3 sun; uniform vec3 atm; uniform float atmK; uniform float isEarth; uniform float emissive; uniform float cloudShift; uniform float fade; uniform float amb; uniform float sat;
varying vec3 vN; varying vec3 vW; varying vec2 vUv;
void main(){
  vec3 n = normalize(vN); vec3 v = normalize(cameraPosition - vW); float d = dot(n, sun);
  vec3 day = texture2D(map, vUv).rgb; day = mix(vec3(dot(day, vec3(0.299, 0.587, 0.114))), day, sat);
  float lit = smoothstep(-0.08, 0.22, d);
  vec3 col = day * (amb + 1.06 * max(d, 0.0));
  if (isEarth > 0.5) {
    vec3 brcS = texture2D(brc, vUv).rgb; float cl = texture2D(brc, vec2(vUv.x + cloudShift, vUv.y)).b;
    vec3 lights = texture2D(night, vUv).rgb * vec3(1.0, 0.78, 0.5) * 1.9;
    float ocean = 1.0 - smoothstep(0.02, 0.08, brcS.r); vec3 h = normalize(sun + v);
    col += ocean * pow(max(dot(n, h), 0.0), 60.0) * 0.55 * lit;
    col = mix(lights * (1.0 - cl), col, lit);
    col = mix(col, vec3(1.0) * (0.04 + 1.0 * max(d, 0.0)), cl * 0.85);
  }
  if (emissive > 0.5) col = day * 1.25;
  float rim = pow(1.0 - max(dot(n, v), 0.0), 2.6);
  col += atm * rim * atmK * smoothstep(-0.35, 0.4, d);
  gl_FragColor = vec4(col, fade);
}`;
const HALO_FRAG = `uniform vec3 atm; uniform vec3 sun; uniform float atmK; uniform float fade; varying vec3 vN; varying vec3 vW; varying vec2 vUv;
void main(){ vec3 n = normalize(vN); vec3 v = normalize(cameraPosition - vW); float f = pow(1.0 - abs(dot(n, v)), 4.0); float s = smoothstep(-0.45, 0.5, dot(n, sun));
  gl_FragColor = vec4(atm * f * s * atmK * 1.3, f * s * fade); }`;
const RING_VERT = `varying vec2 vUv; varying vec3 vW; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position,1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
const RING_FRAG = `uniform sampler2D map; uniform float fade; uniform vec3 sun; uniform vec3 center; uniform float R; varying vec2 vUv; varying vec3 vW;
void main(){ vec4 c = texture2D(map, vec2(vUv.x, 0.5));
  vec3 p = vW - center; float along = dot(p, -sun); vec3 perp = p + sun * along; float shadow = (along > 0.0 && length(perp) < R) ? 0.18 : 1.0;
  gl_FragColor = vec4(c.rgb * 1.45 * shadow, min(1.0, c.a * 1.25) * fade); }`;

/** A body as a group: textured sphere, halo, rings. radius in scene units. */
export function makeBody(name, radius, sunDir) {
  const W = WORLDS[name]; const g = new THREE.Group(); g.name = name;
  const seg = small() ? 64 : 112;
  const u = {
    map: { value: W.earth ? tex('earth_day') : tex(W.map) }, night: { value: W.earth ? tex('earth_night') : null }, brc: { value: W.earth ? tex('earth_brc', false) : null },
    sun: { value: sunDir }, atm: { value: new THREE.Color(...(W.atm || [0, 0, 0])) }, atmK: { value: W.atm ? (W.atmK ?? 1) : 0 },
    isEarth: { value: W.earth ? 1 : 0 }, amb: { value: 0.055 }, sat: { value: W.sat ?? 1 }, emissive: { value: W.emissive ? 1 : 0 }, cloudShift: { value: 0 }, fade: { value: 1 },
  };
  const tilt = new THREE.Group(); tilt.rotation.z = THREE.MathUtils.degToRad(Math.min(W.tilt, 180 - W.tilt) * Math.sign(90 - W.tilt || 1)); g.add(tilt);
  const mat = new THREE.ShaderMaterial({ uniforms: u, vertexShader: VERT, fragmentShader: FRAG, transparent: true });
  const sphere = new THREE.Mesh(new THREE.SphereGeometry(radius, seg, seg / 2), mat); tilt.add(sphere);
  g.userData = { sphere, uniforms: [u], W };
  if (W.atm) {
    const hu = { atm: u.atm, sun: u.sun, atmK: u.atmK, fade: u.fade };
    const halo = new THREE.Mesh(new THREE.SphereGeometry(radius * (W.earth ? 1.035 : 1.025), seg, seg / 2), new THREE.ShaderMaterial({ uniforms: hu, vertexShader: VERT, fragmentShader: HALO_FRAG, side: THREE.BackSide, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
    g.add(halo);
  }
  if (W.rings) {
    const inner = radius * 1.24, outer = radius * 2.27; const geo = new THREE.RingGeometry(inner, outer, 160, 1);
    const pos = geo.attributes.position, uv = geo.attributes.uv; const v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) { v.fromBufferAttribute(pos, i); uv.setXY(i, (v.length() - inner) / (outer - inner), 0.5); }
    const ru = { map: { value: tex('saturn_ring_alpha') }, fade: u.fade, sun: u.sun, center: { value: new THREE.Vector3() }, R: { value: radius } };
    const ring = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: ru, vertexShader: RING_VERT, fragmentShader: RING_FRAG, side: THREE.DoubleSide, transparent: true, depthWrite: false }));
    ring.rotation.x = -Math.PI / 2; tilt.add(ring); tilt.rotation.x = 0.2; g.userData.ring = ring; g.userData.ringU = ru;
  }
  return g;
}
export function spin(g, dt, hoursPerSecond) {
  const W = g.userData.W; g.userData.sphere.rotation.y += (dt * hoursPerSecond / W.rot) * Math.PI * 2;
  const u = g.userData.uniforms[0]; if (W.earth) u.cloudShift.value = (u.cloudShift.value + dt * 0.0016) % 1;
  if (g.userData.ringU) g.getWorldPosition(g.userData.ringU.center.value);
}
function setFade(g, f) { for (const u of g.userData.uniforms) u.fade.value = f; }

// Real stars from the site's own catalogue as the backdrop: [ra h, dec, mag, B-V].
const starCache = { p: null };
export function starField(skyUrl, radius) {
  const group = new THREE.Group();
  (starCache.p ||= fetch(skyUrl).then((r) => r.json()).catch(() => null)).then((d) => {
    if (!d) return; const list = d.stars; const pos = new Float32Array(list.length * 3), col = new Float32Array(list.length * 3), size = new Float32Array(list.length);
    list.forEach(([ra, dec, mag, ci], i) => {
      const a = ra * 15 * Math.PI / 180, b = dec * Math.PI / 180; pos.set([radius * Math.cos(b) * Math.cos(a), radius * Math.sin(b), -radius * Math.cos(b) * Math.sin(a)], i * 3);
      const t = Math.max(-0.3, Math.min(1.8, ci ?? 0.6)); col.set([1 - Math.max(0, -t) * 0.2 - Math.max(0, t - 0.6) * 0.05, 0.92 - Math.max(0, t - 0.6) * 0.18 + Math.max(0, -t) * 0.02, 0.85 + Math.max(0, -t) * 0.3 - Math.max(0, t - 0.4) * 0.35], i * 3);
      size[i] = Math.max(1.1, 5.2 - mag * 0.8);
    });
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.setAttribute('size', new THREE.BufferAttribute(size, 1));
    const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexColors: true,
      uniforms: { k: { value: Math.min(devicePixelRatio, 1.75) } },
      vertexShader: 'attribute float size; uniform float k; varying vec3 vC; void main(){ vC = color; gl_PointSize = size * k; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: 'varying vec3 vC; void main(){ float d = length(gl_PointCoord - 0.5); float a = smoothstep(0.5, 0.0, d); gl_FragColor = vec4(vC, a * a); }' });
    group.add(new THREE.Points(geo, mat));
  });
  return group;
}

// Common renderer loop: pauses off screen, in hidden tabs and when the stage is removed.
function stage(host, { onFrame, camera, scene }) {
  const renderer = new THREE.WebGLRenderer({ antialias: !small(), alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, small() ? 1.5 : 1.75)); renderer.outputColorSpace = THREE.SRGBColorSpace;
  host.appendChild(renderer.domElement); renderer.domElement.setAttribute('aria-hidden', 'true');
  let visible = true, last = performance.now(), raf = 0;
  const resize = () => { const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); };
  new ResizeObserver(resize).observe(host); resize();
  const loop = (t) => { raf = 0; const dt = Math.min(0.1, (t - last) / 1000); last = t; onFrame(dt, t); renderer.render(scene, camera); if (visible && !document.hidden) raf = requestAnimationFrame(loop); };
  const wake = () => { if (!raf && visible && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(loop); } };
  new IntersectionObserver((e) => { visible = e[0].isIntersecting; wake(); }, { rootMargin: '120px' }).observe(host);
  document.addEventListener('visibilitychange', wake);
  wake(); host.classList.add('gl-on');
  return { renderer, wake, once: () => { onFrame(0, performance.now()); renderer.render(scene, camera); } };
}

// ---------- Home: one world on the horizon ----------
export function horizon(host, { sky, initial = 'earth' }) {
  const scene = new THREE.Scene(); const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 2000);
  const sunDir = new THREE.Vector3(-0.55, 0.42, 0.72).normalize();
  scene.add(starField(sky, 900));
  const R = 10; let cur = null, next = null, t = 1;
  const K = (n) => (WORLDS[n].rings ? 0.42 : 1), Y = (n) => (WORLDS[n].rings ? -R * 0.42 * 0.35 : -R);
  const place = (g) => { const k = K(g.name); g.scale.setScalar(k); g.position.set(0, Y(g.name), 0); if (g.userData.ringU) g.userData.ringU.R.value = R * k; };
  const build = (name) => { const g = makeBody(name, R, sunDir); place(g); g.userData.sphere.rotation.y = Math.random() * Math.PI * 2; scene.add(g); return g; };
  cur = build(initial);
  // The limb sits in the lower part of the frame; on phones the camera backs off so the curve reads.
  // The limb sits a little below the middle of the hero (desktop) or high in the short stage on phones.
  const frame = () => { const short = host.clientHeight < 520; camera.fov = short ? 30 : 34; camera.position.set(0, 2, 21); camera.lookAt(0, short ? -1.6 : 1.15, 0); camera.updateProjectionMatrix(); };
  const S = stage(host, { scene, camera, onFrame: (dt) => {
    frame();
    if (!reduced) { spin(cur, dt, 1.4); if (next) spin(next, dt, 1.4); }
    if (next) {
      t = Math.min(1, t + dt / 1.25); const e = t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
      cur.position.y = Y(cur.name) - e * R * 1.6; setFade(cur, 1 - e);
      next.position.y = Y(next.name) - (1 - e) * R * 1.6; setFade(next, e);
      if (t >= 1) { scene.remove(cur); cur = next; next = null; }
    }
  } });
  return {
    go(name) {
      if (name === (next || cur).name) return;
      if (next) { scene.remove(cur); cur = next; place(cur); setFade(cur, 1); }
      next = build(name); setFade(next, 0); t = reduced ? 0.999 : 0; S.wake();
    },
  };
}

// ---------- Planet page: a globe to turn and zoom ----------
export function globe(host, { body, sky }) {
  const scene = new THREE.Scene(); const camera = new THREE.PerspectiveCamera(34, 1, 0.05, 2000);
  const sunDir = new THREE.Vector3(-0.8, 0.25, 0.55).normalize();
  scene.add(starField(sky, 900));
  const g = makeBody(body, 1, sunDir); scene.add(g);
  const far = WORLDS[body].rings ? 7.2 : 3.6; camera.position.set(0, 0.35, far);
  const controls = new OrbitControls(camera, host); controls.enableDamping = true; controls.enablePan = false; controls.minDistance = WORLDS[body].rings ? 2.6 : 1.35; controls.maxDistance = far * 1.6;
  controls.autoRotate = !reduced; controls.autoRotateSpeed = 0.35; controls.addEventListener('start', () => { controls.autoRotate = false; });
  const S = stage(host, { scene, camera, onFrame: (dt) => { if (!reduced) spin(g, dt, body === 'sun' ? 2 : 0.6); controls.update(); } });
  controls.addEventListener('change', S.wake);
  return { controls };
}

// ---------- Explorer: the Solar System in 3D at the real positions ----------
const ORDER = ['mercury', 'venus', 'earth', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune'];
const PERIOD = { mercury: 87.97, venus: 224.7, earth: 365.26, mars: 686.98, jupiter: 4332.6, saturn: 10759, uranus: 30687, neptune: 60190 };
const distScale = (au) => 12 * Math.pow(au, 0.5);
const sizeScale = (name) => (name === 'sun' ? 1.9 : 0.32 + 0.33 * Math.log2(1 + WORLDS[name].r * 1.4));
const toScene = (p) => { const r = Math.hypot(p[0], p[1], p[2]) || 1; const k = distScale(r) / r; return new THREE.Vector3(p[0] * k, p[2] * k, -p[1] * k); };

export function explorer(host, { sky, labels, onSelect, onTime }) {
  const scene = new THREE.Scene(); const camera = new THREE.PerspectiveCamera(42, 1, 0.05, 4000);
  scene.add(starField(sky, 1500));
  const sunDir = new THREE.Vector3(1, 0, 0);
  const bodies = {};
  const sun = makeBody('sun', sizeScale('sun'), sunDir); scene.add(sun); bodies.sun = sun;
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); const gr = x.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,210,140,.85)'); gr.addColorStop(0.25, 'rgba(255,170,80,.35)'); gr.addColorStop(1, 'rgba(255,140,40,0)'); x.fillStyle = gr; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })(), blending: THREE.AdditiveBlending, depthWrite: false }));
  glow.scale.setScalar(11); scene.add(glow);
  const orbits = new THREE.Group(); scene.add(orbits);
  const j0 = jd(new Date());
  for (const n of ORDER) {
    const g = makeBody(n, sizeScale(n), new THREE.Vector3(1, 0, 0)); g.userData.u = g.userData.uniforms[0]; scene.add(g); bodies[n] = g;
    const pts = []; for (let k = 0; k <= 180; k++) pts.push(toScene(helio(n, j0 + (PERIOD[n] * k) / 180)));
    const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: n === 'earth' ? 0x8cbcff : 0x8a8f9e, transparent: true, opacity: n === 'earth' ? 0.55 : 0.28 }));
    orbits.add(line);
  }
  const moonG = makeBody('moon', 0.16, new THREE.Vector3(1, 0, 0)); scene.add(moonG); bodies.moon = moonG;
  camera.position.set(0, 58, 100);
  const controls = new OrbitControls(camera, host); controls.enableDamping = true; controls.minDistance = 1.2; controls.maxDistance = 260; controls.target.set(0, 0, 0);
  let days = 0, speed = 0, focus = null, wantDist = null;
  const tmp = new THREE.Vector3();
  function placeAll() {
    const j = j0 + days;
    for (const n of ORDER) { const g = bodies[n]; g.position.copy(toScene(helio(n, j))); const d = tmp.copy(g.position).negate().normalize(); for (const u of g.userData.uniforms) u.sun.value.copy(d); }
    const m = moonPos(j); const e = bodies.earth.position; const ang = (m.lam * Math.PI) / 180; moonG.position.set(e.x + Math.cos(ang) * 0.95, e.y, e.z - Math.sin(ang) * 0.95); for (const u of moonG.userData.uniforms) u.sun.value.copy(tmp.copy(moonG.position).negate().normalize());
  }
  // HTML labels follow their bodies
  const tags = {}; if (labels) for (const n of ['sun', ...ORDER, 'moon']) { const b = document.createElement('button'); b.type = 'button'; b.className = 'x3-tag'; b.textContent = labels[n]; b.dataset.body = n; b.addEventListener('click', () => api.select(n)); labels.host.appendChild(b); tags[n] = b; }
  let showLabels = true;
  const S = stage(host, { scene, camera, onFrame: (dt) => {
    if (speed) { days += speed * dt; onTime?.(days); }
    placeAll(); if (!reduced) for (const n of Object.keys(bodies)) spin(bodies[n], dt, n === 'sun' ? 6 : 1.8);
    if (focus) { const p = bodies[focus].position; const delta = tmp.copy(p).sub(controls.target); controls.target.add(delta.multiplyScalar(0.12)); camera.position.add(delta);
      if (wantDist) { const off = camera.position.clone().sub(controls.target); const len = off.length(); const nl = len + (wantDist - len) * 0.08; off.setLength(nl); camera.position.copy(controls.target).add(off); if (Math.abs(nl - wantDist) < 0.05) wantDist = null; } }
    const w = host.clientWidth, h = host.clientHeight;
    if (w > 900) camera.setViewOffset(w + 380, h, 0, 0, w, h); else camera.clearViewOffset();
    controls.update();
    for (const [n, el] of Object.entries(tags)) {
      tmp.copy(bodies[n].position); tmp.y += sizeScale(n) * (n === 'sun' ? 0.9 : 1.6); tmp.project(camera);
      const vis = showLabels && tmp.z < 1 && Math.abs(tmp.x) < 1.05 && Math.abs(tmp.y) < 1.05;
      el.style.transform = `translate(${((tmp.x + 1) / 2) * w}px, ${((1 - tmp.y) / 2) * h}px) translate(-50%, ${n === 'moon' ? '140%' : '-100%'})`; el.hidden = !vis;
    }
  } });
  controls.addEventListener('change', S.wake);
  const ray = new THREE.Raycaster(); const ndc = new THREE.Vector2(); let down = null;
  host.addEventListener('pointerdown', (e) => { down = [e.clientX, e.clientY]; });
  host.addEventListener('pointerup', (e) => {
    if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return; const r = host.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects(Object.values(bodies).map((g) => g.userData.sphere), false)[0]; if (hit) { let o = hit.object; while (o && !bodies[o.name] && o.parent) o = o.parent; const n = Object.keys(bodies).find((k) => bodies[k] === o || bodies[k].userData.sphere === hit.object); if (n) api.select(n); }
  });
  const api = {
    select(n) { focus = n; wantDist = sizeScale(n) * (n === 'sun' ? 4.5 : n === 'saturn' ? 9 : 6); Object.values(tags).forEach((t) => t.classList.toggle('on', t.dataset.body === n)); onSelect?.(n, api.distanceFromEarth(n)); S.wake(); },
    overview() { focus = null; wantDist = null; controls.target.set(0, 0, 0); camera.position.set(0, 58, 100); S.wake(); },
    setSpeed(v) { speed = v; S.wake(); }, today() { days = 0; onTime?.(0); S.wake(); },
    setDays(v) { days = v; onTime?.(v); S.wake(); },
    orbits(v) { orbits.visible = v; S.wake(); }, labels(v) { showLabels = v; S.wake(); },
    distanceFromEarth(n) { const j = j0 + days; if (n === 'earth') return 0; if (n === 'moon') return moonPos(j).dist / 149597870.7; const e = helio('earth', j); const p = n === 'sun' ? [0, 0, 0] : helio(n, j); return Math.hypot(p[0] - e[0], p[1] - e[1], p[2] - e[2]); },
    get days() { return days; },
  };
  placeAll(); return api;
}
