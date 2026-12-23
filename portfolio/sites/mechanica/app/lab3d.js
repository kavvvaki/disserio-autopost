// The 3D view of the laboratory. Loaded on demand; the page and its numbers work without it.
import * as T from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { build } from './engine4.js';
import { studio, paint } from './studio.js';

const pause = () => new Promise((r) => setTimeout(r));
// Points the callout lines lead to, in each part's own coordinates.
const PIN = { piston: [3.6, 1, 0], rod: [0.4, 8, 0.4], crankshaft: [-3.4, -4, 2.5], flywheel: [7, 5, -11], camshafts: [-5, 8.6, 0.8], valves: [2.4, 2.4, 0], timing: [6, 24, -8], plug: [0.5, 3, 0.5], head: [6.5, 2, 0], block: [6.6, 20, 0], crankcase: [-8.6, -3, 0] };

export async function mount(view, { wake, onPick, onHover, params, casing }) {
  const gl = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  gl.setPixelRatio(Math.min(devicePixelRatio, 2)); const el = gl.domElement; el.setAttribute('aria-hidden', 'true'); el.style.touchAction = 'pan-y';
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(26, 1, 1, 600); await pause(); studio(gl, scene); await pause();
  const ctl = new OrbitControls(cam, el); ctl.enableDamping = true; ctl.enablePan = false; ctl.enableZoom = false; ctl.minPolarAngle = 0.25; ctl.maxPolarAngle = 1.62;
  const HOME = new T.Vector3(0.5, 0.22, 1).normalize(); cam.position.copy(HOME);
  let mdl, p = params, mode = casing, ex = 0, exT = 0, sel = null, only = null, zoom = 1, dist = 0, tx = 0, ty = 0; const hidden = new Set();
  const wide = () => cam.aspect > 1.05;
  const show = () => { for (const [k, g] of Object.entries(mdl.parts)) g.visible = only ? k === only : !hidden.has(k); mdl.root.children.forEach((c) => { if (c.isMesh) c.userData.veil = !!only || hidden.has('block'); }); };
  function rebuild() { if (mdl) { scene.remove(mdl.root); mdl.dispose(); } mdl = build(p); scene.add(mdl.root); mdl.casing(mode); mdl.explode(ex, wide()); show(); if (sel) paint(mdl.parts[sel], true); }
  function frameTo(snap) {
    let h = 46 + ex * (wide() ? 21 : 46), w = 25 + ex * (wide() ? 40 : 8), x = wide() ? ex * 13 : 0, y = 12.4 + ex * (wide() ? 1.5 : 11);
    if (only) { const b = new T.Box3().setFromObject(mdl.parts[only]), c = b.getCenter(new T.Vector3()), z = b.getSize(new T.Vector3()); h = z.y * 1.25 + 3; w = Math.hypot(z.x, z.z) * 1.15 + 2; x = c.x; y = c.y; }
    const t = Math.tan(cam.fov * Math.PI / 360), want = Math.max(h / 2 / t, w / 2 / t / cam.aspect) * 1.04 * zoom + 6, k = snap ? 1 : 0.16;
    dist += (want - dist) * k; tx += (x - tx) * k; ty += (y - ty) * k; const o = cam.position.clone().sub(ctl.target).setLength(dist); ctl.target.set(tx, ty, -2); cam.position.copy(ctl.target).add(o); return Math.abs(want - dist) > 0.05 || Math.abs(y - ty) > 0.02;
  }
  const ray = new T.Raycaster(), v2 = new T.Vector2(); const seen = (o) => { for (; o; o = o.parent) if (!o.visible) return false; return true; };
  const pick = (e) => { const b = el.getBoundingClientRect(); v2.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2); ray.setFromCamera(v2, cam); return ray.intersectObject(mdl.root, true).find(({ object: o }) => o.userData.part && !o.userData.skip && !(o.userData.front && mode === 'glass') && seen(o))?.object.userData.part || null; };
  let down = null, last = 0;
  el.addEventListener('pointerdown', (e) => { down = [e.clientX, e.clientY]; onHover(null); });
  el.addEventListener('pointerup', (e) => { if (down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 6) onPick(pick(e)); down = null; });
  el.addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse' || e.buttons || performance.now() - last < 60) return; last = performance.now(); const k = pick(e); el.style.cursor = k ? 'pointer' : 'grab'; onHover(k, e); });
  el.addEventListener('pointerleave', () => onHover(null));
  view.addEventListener('wheel', (e) => { if (!e.ctrlKey && !e.metaKey) return; e.preventDefault(); zoom = Math.min(1.7, Math.max(0.4, zoom * (1 + e.deltaY * 0.002))); wake(); }, { passive: false });
  ctl.addEventListener('change', wake); ctl.addEventListener('start', wake);
  const size = () => { const b = view.getBoundingClientRect(); if (!b.width) return; gl.setSize(b.width, b.height, false); cam.aspect = b.width / b.height; cam.updateProjectionMatrix(); wake(); };
  rebuild(); size(); frameTo(true); ctl.update(); await pause(); await gl.compileAsync(scene, cam); view.append(el); new ResizeObserver(size).observe(view);
  return {
    frame(deg, sim, dt) { const mv = Math.abs(exT - ex) > 0.001; ex = mv ? ex + (exT - ex) * Math.min(1, dt * 6) : exT; mdl.explode(ex, wide()); mdl.update(deg, sim); mdl.root.children.forEach((c) => { if (c.userData.veil) c.visible = false; else if (c.isMesh) c.visible = ex < 0.02; }); const f = frameTo(), c = ctl.update(); gl.render(scene, cam); return mv || f || c; },
    pins(ids) { const b = [el.clientWidth, el.clientHeight]; return ids.filter((k) => mdl.parts[k].visible).map((k) => { const v = mdl.parts[k].localToWorld(new T.Vector3(...PIN[k])).project(cam); return [k, (v.x + 1) / 2 * b[0], (1 - v.y) / 2 * b[1]]; }); },
    params(n, shape) { p = n; if (shape) rebuild(); }, casing(m) { mode = m; paint(mdl.parts[sel], false); mdl.casing(m); paint(mdl.parts[sel], !!sel); }, explode(v) { exT = v; },
    select(k) { paint(mdl.parts[sel], false); sel = k; paint(mdl.parts[sel], !!sel); }, hide(k, on) { on ? hidden.add(k) : hidden.delete(k); show(); }, isolate(k) { only = k; show(); },
    zoom(f) { zoom = Math.min(1.7, Math.max(0.4, zoom * f)); }, home() { zoom = 1; hidden.clear(); only = null; show(); cam.position.copy(ctl.target).addScaledVector(HOME, dist); }, info: () => gl.info.memory,
  };
}
