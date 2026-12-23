// Mechanica stage: one canvas, one mechanism. Rendering pauses when the stage is off screen or the tab is hidden.
import * as T from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { build } from './engine4.js';
import { solve, DEFAULTS, LIMITS, strokeOf } from '../sim/engine4.mjs';

const el = document.querySelector('[data-stage]');
if (el) start(el);
function start(el) {
  const { L, loc } = JSON.parse(document.getElementById('mc-config').textContent);
  const $ = (s) => el.querySelector(s), $$ = (s) => [...el.querySelectorAll(s)];
  const num = (v, d = 0) => new Intl.NumberFormat(loc, { minimumFractionDigits: d, maximumFractionDigits: d }).format(v);
  const view = $('.view'), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let gl; try { gl = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch { el.classList.add('no-gl'); return; }
  gl.setPixelRatio(Math.min(devicePixelRatio, 2)); gl.toneMapping = T.NeutralToneMapping; gl.toneMappingExposure = 0.92; gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFSoftShadowMap;
  view.append(gl.domElement); gl.domElement.setAttribute('aria-hidden', 'true');
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(28, 1, 1, 600); const pm = new T.PMREMGenerator(gl); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.75;
  const sun = new T.DirectionalLight('#fff8ea', 2.1); sun.position.set(26, 60, 46); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -45, right: 45, top: 60, bottom: -45, far: 180 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.22; scene.add(sun, sun.target); sun.target.position.y = 12;
  const floor = new T.Mesh(new T.PlaneGeometry(400, 400), new T.ShadowMaterial({ opacity: 0.16 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const ctl = new OrbitControls(cam, gl.domElement); ctl.enableDamping = true; ctl.enablePan = false; ctl.minPolarAngle = 0.25; ctl.maxPolarAngle = 1.62; ctl.enableZoom = false;
  // The page keeps its scroll: zoom needs Ctrl/⌘ or the buttons; touch drags rotate sideways and still scroll the page.
  gl.domElement.style.touchAction = 'pan-y'; view.addEventListener('wheel', (ev) => { if (!ev.ctrlKey && !ev.metaKey) return; ev.preventDefault(); zoom = Math.min(1.7, Math.max(0.45, zoom * (1 + ev.deltaY * 0.002))); wake(); }, { passive: false });
  let p = { ...DEFAULTS }, sim = solve(p), mdl, deg = 372, ex = 0, exT = 0, cut = true, run = !still, speed = 0.55, zoom = 1, sel = null, dist = 0, ty = 0, tx = 0;
  const dir = new T.Vector3(0.42, 0.2, 1).normalize(); cam.position.copy(dir);
  function rebuild() { if (mdl) { scene.remove(mdl.root); mdl.dispose(); } mdl = build(p); scene.add(mdl.root); mdl.cutaway(cut); mdl.explode(ex); if (sel) paint(sel, true); }
  function frameTo(snap) { const wd = cam.aspect > 1.25, h = 47 + ex * (wd ? 21 : 48), w = 24 + ex * (wd ? 60 : 8), t = Math.tan(cam.fov * Math.PI / 360); const want = Math.max(h / 2 / t, w / 2 / t / cam.aspect) * 1.06 * zoom + 8, wy = 11.6 + ex * (wd ? 1.5 : 12), wx = wd ? ex * 11 : 0; const k = snap ? 1 : 0.14; dist += (want - dist) * k; ty += (wy - ty) * k; tx += (wx - tx) * k; const o = cam.position.clone().sub(ctl.target).setLength(dist); ctl.target.set(tx, ty, -2); cam.position.copy(ctl.target).add(o); floor.position.y = -9.9 - ex * 11; return Math.abs(want - dist) > 0.05; }
  function paint(id, on) { mdl.parts[id]?.traverse((o) => { if (!o.isMesh || o.userData.skip) return; if (on) { if (o.userData.m0) return; o.userData.m0 = o.material; const mk = (x) => { const c = x.clone(); if (c.emissive) { c.emissive.set('#e8a100'); c.emissiveIntensity = 0.42; } return c; }; o.material = Array.isArray(o.material) ? o.material.map(mk) : mk(o.material); } else if (o.userData.m0) { o.material = o.userData.m0; delete o.userData.m0; } }); }
  function select(id) { if (sel) paint(sel, false); sel = id === sel ? null : id; if (sel) paint(sel, true); $$('[data-part]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.part === sel)); const c = $('.card'); c.hidden = !sel; if (sel) { c.querySelector('b').textContent = L.parts[sel][0]; c.querySelector('p').textContent = L.parts[sel][1]; c.querySelector('small').textContent = L.parts[sel][2]; } wake(); }
  const ray = new T.Raycaster(), ptr = new T.Vector2(), tip = $('.tip');
  const pick = (ev) => { const b = gl.domElement.getBoundingClientRect(); ptr.set((ev.clientX - b.left) / b.width * 2 - 1, 1 - (ev.clientY - b.top) / b.height * 2); ray.setFromCamera(ptr, cam); return ray.intersectObject(mdl.root, true).find((h) => h.object.userData.part && h.object.visible && !h.object.userData.skip && shown(h.object))?.object.userData.part || null; };
  const shown = (o) => { for (; o; o = o.parent) if (!o.visible) return false; return true; };
  let down = null, lastMove = 0; gl.domElement.addEventListener('pointerdown', (ev) => { down = [ev.clientX, ev.clientY]; tip.hidden = true; });
  gl.domElement.addEventListener('pointerup', (ev) => { if (down && Math.hypot(ev.clientX - down[0], ev.clientY - down[1]) < 6) { const id = pick(ev); if (id) select(id); else if (sel) select(sel); } down = null; });
  gl.domElement.addEventListener('pointermove', (ev) => { if (ev.pointerType !== 'mouse' || ev.buttons || performance.now() - lastMove < 50) return; lastMove = performance.now(); const id = pick(ev), b = view.getBoundingClientRect(); tip.hidden = !id; gl.domElement.style.cursor = id ? 'pointer' : 'grab'; if (id) { tip.textContent = L.parts[id][0]; tip.style.transform = `translate(${ev.clientX - b.left + 14}px,${ev.clientY - b.top + 14}px)`; } });
  gl.domElement.addEventListener('pointerleave', () => { tip.hidden = true; });

  // pressure-volume diagram
  const pv = $('.pv canvas'), g = pv.getContext('2d'); let base = null, bw = 0, bh = 0;
  const css = (n) => getComputedStyle(el).getPropertyValue(n).trim();
  const XY = (d) => [30 + (sim.V[d] / (sim.Vd + sim.Vc)) * (bw - 40), bh - 20 - (sim.P[d] / Math.max(60, sim.peak * 1.06)) * (bh - 32)];
  function drawBase() { const r = pv.getBoundingClientRect(), k = Math.min(devicePixelRatio, 2); if (!r.width) return; bw = r.width; bh = r.height; pv.width = bw * k; pv.height = bh * k; base = document.createElement('canvas'); base.width = pv.width; base.height = pv.height; const c = base.getContext('2d'); c.scale(k, k); c.strokeStyle = css('--line'); c.lineWidth = 1; c.fillStyle = css('--mute'); c.font = `500 11px ${getComputedStyle(el).fontFamily}`;
    const top = Math.max(60, sim.peak * 1.06); for (let v = 0; v <= top; v += 20) { const y = bh - 20 - v / top * (bh - 32); c.beginPath(); c.moveTo(30, y); c.lineTo(bw - 6, y); c.stroke(); c.textAlign = 'right'; c.fillText(v, 25, y + 4); }
    c.lineWidth = 2.4; c.lineJoin = 'round'; ['--c0', '--c1', '--c2', '--c3'].forEach((n, i) => { c.strokeStyle = css(n); c.beginPath(); for (let d = i * 180; d <= i * 180 + 180; d++) { const [x, y] = XY(d); d === i * 180 ? c.moveTo(x, y) : c.lineTo(x, y); } c.stroke(); }); }
  function drawDot(d) { if (!base) return; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, pv.width, pv.height); g.drawImage(base, 0, 0); const k = pv.width / bw; g.scale(k, k); const [x, y] = XY(Math.round(d)); g.fillStyle = css('--ink'); g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); g.fillStyle = css('--sheet'); g.beginPath(); g.arc(x, y, 2, 0, 7); g.fill(); }

  const out = (k, v) => { const n = $(`[data-out="${k}"]`); if (n && n.textContent !== v) n.textContent = v; };
  const fmt = { stroke: (v) => `${num(v * 10)} ${L.u.mm}`, cr: (v) => `${num(v, 1)} : 1`, throttle: (v) => `${num(v * 100)} %`, rpm: (v) => `${num(v)} ${L.u.rpm}`, timing: (v) => `${v > 0 ? '+' : ''}${num(v)}°` };
  function results() { sim = solve(p); for (const k in fmt) out(k, fmt[k](p[k])); out('power', num(sim.power, 1)); out('torque', num(sim.torque)); out('eff', num(sim.eff * 100)); out('peak', num(sim.peak)); out('cc', num(sim.Vd)); out('clear', num(Math.max(0, sim.clear.min * 10), 1));
    const w = $('.warn'); const msg = sim.crash ? L.warn.crash : sim.knock ? L.warn.knock : sim.pistonSpeed > 20 ? L.warn.speed : ''; w.hidden = !msg; w.classList.toggle('bad', sim.crash); if (msg) w.textContent = msg; el.classList.toggle('crash', sim.crash); drawBase(); }
  let q = 0; $$('input[data-k]').forEach((i) => { const k = i.dataset.k; if (LIMITS[k]) { [i.min, i.max] = LIMITS[k]; i.value = p[k]; } i.addEventListener('input', () => { if (k === 'explode') { exT = +i.value; wake(); return; } if (k === 'speed') { speed = +i.value; wake(); return; } if (k === 'turn') { deg = +i.value; setRun(false); wake(); return; } p = { ...p, [k]: +i.value }; results(); if (k === 'stroke' || k === 'cr' || k === 'timing') { cancelAnimationFrame(q); q = requestAnimationFrame(() => { rebuild(); wake(); }); } wake(); }); });
  const turn = $('input[data-k="turn"]'), playB = $('[data-act="play"]');
  function setRun(v) { run = v; playB.setAttribute('aria-pressed', v); playB.querySelector('span').textContent = v ? L.pause : L.play; }
  const acts = { play: () => setRun(!run), cut: (b) => { cut = !cut; mdl.cutaway(cut); b.setAttribute('aria-pressed', cut); }, explode: (b) => { exT = exT > 0.5 ? 0 : 1; }, zin: () => { zoom = Math.max(0.45, zoom * 0.82); }, zout: () => { zoom = Math.min(1.7, zoom / 0.82); }, reset: () => { p = { ...DEFAULTS }; $$('input[data-k]').forEach((i) => { if (p[i.dataset.k] != null) i.value = p[i.dataset.k]; }); zoom = 1; exT = 0; if (!cut) $('[data-act="cut"]').click(); cam.position.copy(ctl.target).addScaledVector(dir, dist); results(); rebuild(); } };
  $$('[data-act]').forEach((b) => b.addEventListener('click', () => { acts[b.dataset.act](b); wake(); }));
  $$('[data-part]').forEach((b) => b.addEventListener('click', () => select(b.dataset.part))); $('.card button').addEventListener('click', () => select(sel));
  $$('[data-stroke]').forEach((b) => b.addEventListener('click', () => { deg = +b.dataset.stroke * 180 + (b.dataset.stroke === '2' ? 25 : 80); setRun(false); wake(); }));
  let cur = -1;
  function hud() { const d = ((deg % 720) + 720) % 720, s = strokeOf(d); if (s !== cur) { cur = s; $$('[data-stroke]').forEach((b, i) => b.setAttribute('aria-current', i === s ? 'step' : 'false')); $('.now').textContent = L.strokes[s][1]; } el.style.setProperty('--turn', d / 720); if (document.activeElement !== turn || run) turn.value = d; out('turn', `${num(d)}°`); out('pnow', num(sim.P[Math.round(d)], 1)); drawDot(d); const xb = $('input[data-k="explode"]'); if (Math.abs(exT - xb.value) > 0.01) xb.value = exT; $('[data-act="explode"]').setAttribute('aria-pressed', exT > 0.5); }
  let raf = 0, last = 0, vis = true, frames = 0;
  function wake() { if (!raf && vis && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(tick); } }
  function tick(t) { raf = -1; frames++; // stays busy: OrbitControls fires 'change' inside update() and must not queue a second loop
     const dt = Math.min(0.05, (t - last) / 1000); last = t; if (run) deg = (deg + dt * speed * 360) % 720; const mv = Math.abs(exT - ex) > 0.001; ex = mv ? ex + (exT - ex) * Math.min(1, dt * 6) : exT; mdl.explode(ex < 0.002 ? 0 : ex, cam.aspect > 1.25); mdl.update(deg, sim); const f = frameTo(); const c = ctl.update(); gl.render(scene, cam); hud(); raf = (run || mv || f || c) && vis && !document.hidden ? requestAnimationFrame(tick) : 0; }
  ctl.addEventListener('change', wake); ctl.addEventListener('start', wake);
  const size = () => { const b = view.getBoundingClientRect(); if (!b.width) return; gl.setSize(b.width, b.height, false); cam.aspect = b.width / b.height; cam.updateProjectionMatrix(); drawBase(); wake(); };
  results(); rebuild(); size(); frameTo(true); setRun(run); new ResizeObserver(size).observe(view);
  new IntersectionObserver(([x]) => { vis = x.isIntersecting; wake(); }).observe(el); document.addEventListener('visibilitychange', wake);
  document.fonts?.ready.then(() => { drawBase(); wake(); }); el.classList.add('ready'); el.__mc = { set: (d) => { deg = d; setRun(false); wake(); }, get state() { return { deg, ex, p, sel, sim, frames }; } };
}
