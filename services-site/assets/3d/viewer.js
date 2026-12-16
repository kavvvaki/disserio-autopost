import * as THREE from 'three';
import {OrbitControls} from './OrbitControls.js';
import {RoomEnvironment} from './RoomEnvironment.js';
import {GLTFLoader} from './GLTFLoader.js';
import {MeshoptDecoder} from './meshopt_decoder.module.js';
const box = document.getElementById('v3d');
const cv = box.querySelector('canvas');
const R = new THREE.WebGLRenderer({canvas: cv, antialias: true, alpha: true});
R.setPixelRatio(Math.min(devicePixelRatio, 2));
R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.05; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
scene.environment = new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(), 0.04).texture;
const cam = new THREE.PerspectiveCamera(28, 1, .1, 100); cam.position.set(0, 0.4, 10.5);
const ctl = new OrbitControls(cam, cv); ctl.enablePan = false; ctl.enableDamping = true; ctl.minDistance = 5; ctl.maxDistance = 15; ctl.autoRotate = true; ctl.autoRotateSpeed = 1.4; ctl.target.set(0, 0, 0);
const sun = new THREE.DirectionalLight(0xffffff, 2.2); sun.position.set(4, 8, 6); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); scene.add(sun);
const floor = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.ShadowMaterial({opacity: .35})); floor.rotation.x = -Math.PI / 2; floor.position.y = -2.3; floor.receiveShadow = true; scene.add(floor);
const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
const cache = {}; let cur = null, mixer = null, wire = false;
const clock = new THREE.Clock();
function fit(o) {
  const b = new THREE.Box3().setFromObject(o), s = b.getSize(new THREE.Vector3());
  const k = 4.2 / Math.max(s.x, s.y, s.z); o.scale.setScalar(k);
  const b2 = new THREE.Box3().setFromObject(o), c = b2.getCenter(new THREE.Vector3()); o.position.sub(c);
  const g = new THREE.Group(); g.add(o); g.rotation.set(-.08, .5, 0);
  o.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = false; } });
  return g;
}
function show(name) {
  if (cur) scene.remove(cur.g);
  const apply = d => { cur = d; scene.add(d.g); mixer = d.clips.length ? new THREE.AnimationMixer(d.g.children[0]) : null; if (mixer) { const a = mixer.clipAction(d.clips[0]); a.play(); } setWire(); box.classList.remove('busy'); };
  if (cache[name]) return apply(cache[name]);
  box.classList.add('busy');
  loader.load('/assets/3d/m/' + name + '.glb', gl => { cache[name] = {g: fit(gl.scene), clips: gl.animations}; apply(cache[name]); });
}
function setWire() { if (!cur) return; cur.g.traverse(o => { if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => m.wireframe = wire); }); }
box.querySelectorAll('[data-m]').forEach(b => b.addEventListener('click', () => { box.querySelectorAll('[data-m]').forEach(x => x.classList.toggle('on', x === b)); show(b.dataset.m); }));
box.querySelector('[data-act="wire"]').addEventListener('click', e => { wire = !wire; e.currentTarget.classList.toggle('on', wire); setWire(); });
box.querySelector('[data-act="spin"]').addEventListener('click', e => { ctl.autoRotate = !ctl.autoRotate; e.currentTarget.classList.toggle('on', ctl.autoRotate); });
function size() { const w = box.clientWidth, h = Math.round(w * .82); R.setSize(w, h, false); cv.style.height = h + 'px'; cam.aspect = w / h; cam.updateProjectionMatrix(); }
addEventListener('resize', size); size();
let vis = true; new IntersectionObserver(e => vis = e[0].isIntersecting).observe(box);
R.setAnimationLoop(() => { const dt = clock.getDelta(); if (!vis) return; if (mixer) mixer.update(dt); ctl.update(); R.render(scene, cam); });
show('pro'); box.classList.add('ready');
