// Stellary design prototypes: real WebGL scenes (real textures, real orbital positions) for the concept frames.
// Configured per frame through window.PROTO. Not shipped; the chosen concept is rebuilt properly in the site.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { makeBody, starField, spin, WORLDS } from '../../../../portfolio/sites/space-atlas/app/space3d.js';
import { helio, jd } from '../../../../portfolio/sites/space-atlas/sky.mjs';

const P = Object.assign({ scene: 'system', offsetX: 0, exposure: 1 }, window.PROTO || {});
const host = document.querySelector('[data-stage]');
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.outputColorSpace = THREE.SRGBColorSpace; host.appendChild(renderer.domElement);
const scene = new THREE.Scene(); scene.background = new THREE.Color(0x02030a);
const camera = new THREE.PerspectiveCamera(P.fov || 40, 1, 0.05, 6000);
const loader = new THREE.TextureLoader();

// Milky Way backdrop: the real all-sky panorama, dimmed so planets stay the subject.
const skyTex = loader.load('/img/tex/stars_milky_way-2k.webp'); skyTex.colorSpace = THREE.SRGBColorSpace;
const sky = new THREE.Mesh(new THREE.SphereGeometry(3000, 64, 32), new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, color: new THREE.Color(P.skyDim ?? 0.22, P.skyDim ?? 0.22, (P.skyDim ?? 0.22) * 1.1) }));
sky.rotation.set(0.5, 1.9, 0.35); scene.add(sky);
// Faint background stars below naked-eye limit, so the sky has depth (seeded, static).
{ const n = 14000, pos = new Float32Array(n * 3), col = new Float32Array(n * 3); let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < n; i++) { const u = r() * 2 - 1, t = r() * Math.PI * 2, q = Math.sqrt(1 - u * u); pos.set([2600 * q * Math.cos(t), 2600 * u, 2600 * q * Math.sin(t)], i * 3); const b = 0.25 + r() * r() * 0.75, w = r(); col.set([b * (0.9 + w * 0.1), b * 0.93, b * (1.05 - w * 0.15)], i * 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  scene.add(new THREE.Points(g, new THREE.PointsMaterial({ size: 1.3, sizeAttenuation: false, vertexColors: true, transparent: true, opacity: 0.85, depthWrite: false }))); } scene.add(starField('/data/sky.json', 2800));
const glowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); const g = x.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, 'rgba(255,236,200,1)'); g.addColorStop(0.12, 'rgba(255,200,130,.75)'); g.addColorStop(0.4, 'rgba(255,150,70,.18)'); g.addColorStop(1, 'rgba(255,120,40,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 256); return new THREE.CanvasTexture(c); })();
const glow = (s) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); sp.scale.setScalar(s); return sp; };

const ORDER = ['mercury', 'venus', 'earth', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune'];
const PERIOD = { mercury: 87.97, venus: 224.7, earth: 365.26, mars: 686.98, jupiter: 4332.6, saturn: 10759, uranus: 30687, neptune: 60190 };
const dist = (au) => 12 * Math.pow(au, 0.5);
const size = (n) => (n === 'sun' ? 2.1 : 0.34 + 0.36 * Math.log2(1 + WORLDS[n].r * 1.4));
const toScene = (p) => { const r = Math.hypot(p[0], p[1], p[2]) || 1; const k = dist(r) / r; return new THREE.Vector3(p[0] * k, p[2] * k, -p[1] * k); };
const bodies = {}; const j0 = jd(new Date(P.date || Date.now()));
const lightFrom = (g, src) => { for (const u of g.userData.uniforms) u.sun.value.copy(src.clone().sub(g.position).normalize()); };
const label = (text, obj, cls = '') => { const el = document.createElement('div'); el.className = `tag ${cls}`; el.innerHTML = text; document.querySelector('[data-tags]')?.appendChild(el); labels.push([el, obj]); };
const labels = [];

if (P.scene === 'system') {
  const sun = makeBody('sun', size('sun'), new THREE.Vector3(1, 0, 0)); scene.add(sun); bodies.sun = sun; scene.add(glow(16));
  const orbitMat = (n) => new THREE.LineBasicMaterial({ color: n === P.focus ? 0xe8c98a : 0x9aa6c8, transparent: true, opacity: n === P.focus ? 0.85 : P.orbitOpacity ?? 0.22 });
  for (const n of ORDER) {
    const g = makeBody(n, size(n) * (P.big || 1), new THREE.Vector3(1, 0, 0)); g.position.copy(toScene(helio(n, j0))); lightFrom(g, new THREE.Vector3()); for (const u of g.userData.uniforms) u.amb.value = 0.16; scene.add(g); bodies[n] = g;
    const pts = []; for (let k = 0; k <= 240; k++) pts.push(toScene(helio(n, j0 + (PERIOD[n] * k) / 240)));
    scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), orbitMat(n)));
    if (P.labels !== false) label(P.names?.[n] || n, g, n === P.focus ? 'on' : '');
  }
  if (P.grid) { const grid = new THREE.PolarGridHelper(80, 24, 16, 128, 0x3a4566, 0x1c2438); grid.material.transparent = true; grid.material.opacity = 0.35; scene.add(grid); }
  if (P.names?.sun && P.labels !== false) label(P.names.sun, sun);
}

if (P.scene === 'planet') {
  // One world as the subject; the Sun is off-frame, its direction set per frame for a dramatic terminator.
  const n = P.planet; const R = 10; const sunDir = new THREE.Vector3(...(P.sun || [-1, 0.25, 0.6])).normalize();
  const g = makeBody(n, R, sunDir); scene.add(g); bodies[n] = g; if (P.rot) g.userData.sphere.rotation.y = P.rot;
  if (P.tiltX) g.children[0].rotation.x = P.tiltX;
  // Neighbours placed for composition (art-directed): other bodies far behind, lit from the same Sun.
  for (const [m, pos, r] of P.extras || []) { const e = makeBody(m, r, sunDir); e.position.set(...pos); scene.add(e); bodies[m] = e; if (P.extraLabels) label(P.extraLabels[m] || m, e); }
  if (P.sunSprite) { const s = glow(P.sunSprite[3]); s.position.set(...P.sunSprite.slice(0, 3)); scene.add(s); }
  // Real orbits of major moons drawn as thin rings (radius in planet radii), with a dot and name for each moon.
  for (const [name, a, ang, dot] of P.moons || []) {
    const pts = []; for (let k = 0; k <= 160; k++) { const t = (k / 160) * Math.PI * 2; pts.push(new THREE.Vector3(Math.cos(t) * a * R, 0, Math.sin(t) * a * R)); }
    const ring = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0xc9d4ff, transparent: true, opacity: 0.28 }));
    const holder = new THREE.Group(); holder.rotation.x = P.moonTilt || 0.12; holder.add(ring); scene.add(holder);
    const m = makeBody('moon', dot || 0.35, sunDir); m.position.set(Math.cos(ang) * a * R, 0, Math.sin(ang) * a * R); holder.add(m); label(name, m, 'moon');
  }
}

camera.position.set(...(P.cam || [0, 60, 100])); const target = new THREE.Vector3(...(P.target || [0, 0, 0]));
const controls = new OrbitControls(camera, renderer.domElement); controls.target.copy(target); controls.enableDamping = true; controls.update();
const tmp = new THREE.Vector3();
function frame() {
  const w = host.clientWidth, h = host.clientHeight; renderer.setSize(w, h, false); camera.aspect = w / h;
  if (P.offsetX) camera.setViewOffset(w * (1 + Math.abs(P.offsetX)), h, P.offsetX > 0 ? 0 : w * Math.abs(P.offsetX), 0, w, h); else camera.clearViewOffset();
  camera.updateProjectionMatrix(); controls.update(); renderer.render(scene, camera);
  for (const [el, o] of labels) { o.getWorldPosition(tmp); tmp.project(camera); el.style.transform = `translate(${((tmp.x + 1) / 2) * w}px,${((1 - tmp.y) / 2) * h}px)`; el.style.marginLeft = el.classList.contains('moon') ? '' : (o.userData?.sphere ? `${(o.userData.sphere.geometry.parameters.radius * o.scale.x) / tmp.copy(o.position).distanceTo(camera.position) * h * 0.9 + 6}px` : ''); el.hidden = tmp.z > 1; }
}
let n = 0; const loop = () => { frame(); if (++n < (P.frames || 90) || window.LIVE) requestAnimationFrame(loop); else document.body.dataset.ready = '1'; };
addEventListener('resize', frame); loop();
window.__spin = (dt) => { for (const g of Object.values(bodies)) spin(g, dt, 1); frame(); };
