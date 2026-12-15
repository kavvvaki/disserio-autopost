import * as THREE from 'three';
import {OrbitControls} from './OrbitControls.js';
import {RoomEnvironment} from './RoomEnvironment.js';
const box = document.getElementById('v3d');
const cv = box.querySelector('canvas');
const R = new THREE.WebGLRenderer({canvas: cv, antialias: true, alpha: true});
R.setPixelRatio(Math.min(devicePixelRatio, 2));
R.toneMapping = THREE.ACESFilmicToneMapping; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
scene.environment = new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(), 0.04).texture;
const cam = new THREE.PerspectiveCamera(30, 1, .1, 100); cam.position.set(0, 1.2, 9);
const ctl = new OrbitControls(cam, cv); ctl.enablePan = false; ctl.enableDamping = true; ctl.minDistance = 5; ctl.maxDistance = 14; ctl.autoRotate = true; ctl.autoRotateSpeed = 1.2;
const sun = new THREE.DirectionalLight(0xffffff, 2); sun.position.set(4, 8, 6); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); scene.add(sun);
const floor = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.ShadowMaterial({opacity: .35})); floor.rotation.x = -Math.PI / 2; floor.position.y = -1.9; floor.receiveShadow = true; scene.add(floor);
function rr(w, h, r) { const s = new THREE.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0); s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2); s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI); s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5); return s; }
function rbox(w, h, d, r, bev, mat) { const g = new THREE.ExtrudeGeometry(rr(w, h, r), {depth: d - 2 * bev, bevelEnabled: true, bevelThickness: bev, bevelSize: bev * .9, bevelSegments: 6, curveSegments: 24}); g.translate(0, 0, -(d - 2 * bev) / 2); const p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / w + .5, p.getY(i) / h + .5); const m = new THREE.Mesh(g, mat); m.castShadow = true; return m; }
function wall() { const c = document.createElement('canvas'); c.width = 512; c.height = 1024; const x = c.getContext('2d'); const g = x.createLinearGradient(0, 0, 512, 1024); g.addColorStop(0, '#ff7ab6'); g.addColorStop(.55, '#6a4cff'); g.addColorStop(1, '#1fd0ff'); x.fillStyle = g; x.fillRect(0, 0, 512, 1024); for (let i = 0; i < 7; i++) { x.beginPath(); x.fillStyle = `rgba(255,255,255,${.05 + i * .012})`; x.arc(120 + i * 50, 300 + i * 60, 160 + i * 30, 0, 7); x.fill(); } x.fillStyle = '#fff'; x.font = '700 120px sans-serif'; x.textAlign = 'center'; x.fillText('10:08', 256, 260); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
const frameM = new THREE.MeshPhysicalMaterial({color: 0x8d8f99, metalness: 1, roughness: .28});
const backM = new THREE.MeshPhysicalMaterial({color: 0x6a4cff, roughness: .2, clearcoat: .8});
const scrT = wall();
const scrM = new THREE.MeshPhysicalMaterial({color: 0xffffff, map: scrT, emissive: 0xffffff, emissiveMap: scrT, emissiveIntensity: .9, roughness: .15, clearcoat: 1});
const bumpM = new THREE.MeshPhysicalMaterial({color: 0x5b3fd6, roughness: .25, clearcoat: .6});
const P = new THREE.Group(); scene.add(P);
const layers = {};
layers.frame = rbox(1.6, 3.3, .18, .28, .05, frameM);
layers.screen = rbox(1.5, 3.2, .02, .24, .01, scrM); layers.screen.position.z = .092;
const back = rbox(1.5, 3.2, .02, .24, .01, backM); back.position.z = -.092; layers.back = back;
const bump = rbox(.85, .85, .06, .2, .02, bumpM); bump.position.set(.3, 1.12, -.13); layers.bump = bump;
const lensG = new THREE.Group();
[[.5, 1.3], [.5, .95], [.12, 1.12]].forEach(([x, y]) => {
  const ring = new THREE.Mesh(new THREE.CylinderGeometry(.17, .17, .05, 48), frameM); ring.rotation.x = Math.PI / 2; ring.position.set(x, y, -.17);
  const lens = new THREE.Mesh(new THREE.CylinderGeometry(.125, .125, .06, 48), new THREE.MeshPhysicalMaterial({color: 0x05070d, roughness: .05, metalness: .2, clearcoat: 1})); lens.rotation.x = Math.PI / 2; lens.position.set(x, y, -.18);
  lensG.add(ring, lens);
});
layers.lens = lensG;
const board = new THREE.Mesh(new THREE.BoxGeometry(1.2, 2.7, .05), new THREE.MeshStandardMaterial({color: 0x1b6b4a, roughness: .5, metalness: .3})); layers.board = board;
const batt = rbox(1.1, 1.5, .06, .08, .01, new THREE.MeshStandardMaterial({color: 0xcfd3dc, roughness: .6})); batt.position.z = -.03; layers.batt = batt;
for (const k in layers) { P.add(layers[k]); }
const base = {frame: 0, screen: .092, back: -.092, bump: -.13, lens: 0, board: .03, batt: -.03};
const off = {frame: 0, screen: 1.1, back: -1.3, bump: -1.9, lens: -2.2, board: .45, batt: -.55};
P.rotation.set(-.1, .5, .05);
let wire = false, exploded = false, ex = 0;
const info = document.getElementById('v3d-info');
const N = {frame: 'Aluminium frame', screen: 'Display glass', back: 'Back glass', bump: 'Camera module', lens: 'Lenses ×3', board: 'Main board', batt: 'Battery'};
function setColor(hex) { backM.color.set(hex); bumpM.color.set(hex).multiplyScalar(.85); }
box.querySelectorAll('[data-c]').forEach(b => b.addEventListener('click', () => { setColor(b.dataset.c); box.querySelectorAll('[data-c]').forEach(x => x.classList.toggle('on', x === b)); }));
box.querySelector('[data-act="explode"]').addEventListener('click', e => { exploded = !exploded; e.currentTarget.classList.toggle('on', exploded); });
box.querySelector('[data-act="wire"]').addEventListener('click', e => { wire = !wire; e.currentTarget.classList.toggle('on', wire); for (const k in layers) layers[k].traverse(o => { if (o.material) o.material.wireframe = wire; }); });
box.querySelector('[data-act="spin"]').addEventListener('click', e => { ctl.autoRotate = !ctl.autoRotate; e.currentTarget.classList.toggle('on', ctl.autoRotate); });
const ray = new THREE.Raycaster(), mv = new THREE.Vector2();
cv.addEventListener('pointermove', ev => { const r = cv.getBoundingClientRect(); mv.set((ev.clientX - r.left) / r.width * 2 - 1, -(ev.clientY - r.top) / r.height * 2 + 1); ray.setFromCamera(mv, cam); const hit = ray.intersectObjects(P.children, true)[0]; let key = null; if (hit) for (const k in layers) { let o = hit.object, f = false; while (o) { if (o === layers[k]) { f = true; break; } o = o.parent; } if (f) { key = k; break; } } info.textContent = key ? N[key] : info.dataset.hint; });
function size() { const w = box.clientWidth, h = Math.round(w * .72); R.setSize(w, h, false); cv.style.height = h + 'px'; cam.aspect = w / h; cam.updateProjectionMatrix(); }
addEventListener('resize', size); size();
let vis = true; new IntersectionObserver(e => vis = e[0].isIntersecting).observe(box);
R.setAnimationLoop(() => { if (!vis) return; ex += ((exploded ? 1 : 0) - ex) * .08; for (const k in layers) layers[k].position.z = base[k] + off[k] * ex * (k === 'lens' ? 1 : 1) * 1; layers.lens.position.z = off.lens * ex; ctl.update(); R.render(scene, cam); });
box.classList.add('ready');
