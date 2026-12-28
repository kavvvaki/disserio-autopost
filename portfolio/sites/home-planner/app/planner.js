// Roomtrace planner UI. Reads strings and initial state from <script id="rt-config">.
import { CATALOG, CATEGORIES, byId } from './catalog.js';
import { analyze, aabb, size, def, doorSwing, opening, wallLength, fmt, parseLen, newPlan, setUnitNames, sanitize, encodePlan, decodePlan, TEMPLATES, stats, WALLS } from './engine.js';
import { solveVariants, solve, standardRoom, RECIPES, ROOM_TYPES } from './solver.js';
import { isoSVG, tracePath } from './iso.js';
import { initTools } from './tools.js';

const CFG = JSON.parse(document.getElementById('rt-config')?.textContent || '{}');
setUnitNames(CFG.v2?.meta);
const T = CFG.ui || {}; const LOCALE = CFG.loc || 'en'; const NAMES = CFG.items || {}, X = CFG.x || {};
const NS = 'http://www.w3.org/2000/svg';
const root = document.getElementById('hp-app');
const KEY = 'rt.current', PLANS = 'rt.plans';
const fill = (s, v) => String(s || '').replace(/\{(\w+)\}/g, (m, k) => (v[k] != null ? v[k] : ''));
const plural = (o, n) => (typeof o === 'string' ? fill(o, { n }) : fill(o[new Intl.PluralRules(LOCALE).select(n)] || o.other, { n }));
const track = (name, p = {}) => { try { window.gtag?.('event', name, p); } catch { /* */ } };
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* */ } } };
const itemName = (t) => NAMES[t] || byId[t]?.n.en || t;

let plan, sel = -1, result, view = { x: 0, y: 0, s: 1 }, opts = { zones: true, walk: false, mode: '2d', orbit: 0 };
let trace = null, variants = null, variantIx = 0, roomType = CFG.type || 'bedroom';
const hist = { past: [], future: [] };
const nameOf = (i) => plan.items[i]?.label || itemName(plan.items[i]?.t);

const h = (tag, attrs = {}, ...kids) => {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) { if (v == null || v === false) continue; if (k.startsWith('on')) el.addEventListener(k.slice(2), v); else if (k === 'class') el.className = v; else if (k === 'html') el.innerHTML = v; else el.setAttribute(k, v === true ? '' : v); }
  kids.flat().forEach((c) => c != null && el.append(c.nodeType ? c : document.createTextNode(c)));
  return el;
};
const s = (tag, attrs = {}, ...kids) => { const el = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(attrs)) if (v != null) el.setAttribute(k, v); kids.flat().forEach((c) => c != null && el.append(c.nodeType ? c : document.createTextNode(c))); return el; };
const toast = (msg) => { const t = h('div', { class: 'rt-toast', role: 'status' }, msg); document.body.append(t); setTimeout(() => t.remove(), 2400); };
const ICON = (d) => `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const I = {
  undo: ICON('<path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 010 12h-3"/>'), redo: ICON('<path d="M15 14l5-5-5-5"/><path d="M20 9H10a6 6 0 000 12h3"/>'),
  fit: ICON('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>'), zones: ICON('<rect x="7" y="3" width="10" height="8" rx="1"/><path d="M5 14h14v7H5z" stroke-dasharray="2 2"/>'),
  walk: ICON('<path d="M4 20c4 0 4-8 8-8s4-8 8-8" stroke-dasharray="3 3"/><circle cx="20" cy="4" r="1.6" fill="currentColor"/>'), cube: ICON('<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M12 12l8-4.5M12 12v9M12 12L4 7.5"/>'),
  orbit: ICON('<path d="M20 12a8 8 0 1 1-2.3-5.6"/><path d="M20 4v4h-4"/>'), magic: ICON('<path d="M5 19L19 5M15 4v3M18 7h3M4 14h3M7 11v3M17 17h3M19 15v4"/>'),
  share: ICON('<path d="M10 14a5 5 0 007 0l3-3a5 5 0 00-7-7l-1 1"/><path d="M14 10a5 5 0 00-7 0l-3 3a5 5 0 007 7l1-1"/>'), download: ICON('<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>'),
  trace: ICON('<path d="M4 20V12h8V4h8" stroke-dasharray="3 3"/><circle cx="20" cy="4" r="2" fill="currentColor"/>'), next: ICON('<path d="M9 6l6 6-6 6"/>'),
};

// ---------- layout ----------
const svg = s('svg', { class: 'hp-canvas', role: 'img', 'aria-label': 'Room plan' });
const iso = h('div', { class: 'hp-iso', hidden: true });
let tab = 'furniture';
const side = h('div', { class: 'hp-side' });
const issuesBox = h('div', { class: 'hp-issues', 'aria-live': 'polite' });
const inspector = h('div', { class: 'hp-inspector' });
const statusChip = h('button', { class: 'hp-chip', type: 'button', onclick: () => issuesBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' }) });
const tbtn = (label, icon, fn, extra = {}) => h('button', { type: 'button', class: 'hp-tool', title: label, 'aria-label': label, onclick: fn, html: I[icon], ...extra });
const zonesBtn = tbtn(T.zones, 'zones', () => { opts.zones = !opts.zones; zonesBtn.setAttribute('aria-pressed', opts.zones); render(); }, { 'aria-pressed': 'true' });
const walkBtn = tbtn(T.walkArea, 'walk', () => { opts.walk = !opts.walk; walkBtn.setAttribute('aria-pressed', opts.walk); render(); }, { 'aria-pressed': 'false' });
const traceBtn = tbtn(T.traceTo, 'trace', () => { if (sel < 0) { sel = plan.items.findIndex((it) => def(it).zones.length); } trace = sel >= 0 ? tracePath(plan, sel) : null; render(); track('rt_trace'); });
const modeBtn = h('button', { type: 'button', class: 'hp-seg', onclick: () => setMode(opts.mode === '2d' ? '3d' : '2d') }, h('span', { 'data-m': '2d' }, '2D'), h('span', { 'data-m': '3d' }, '3D'));
const orbitBtn = tbtn(T.orbit, 'orbit', () => { opts.orbit = (opts.orbit + 1) % 4; render(); }, { hidden: true });
const arrangeMenu = h('div', { class: 'hp-menu', hidden: true }, h('p', { class: 'hp-menu-h' }, T.arrangeAs), ...ROOM_TYPES.map((t) => h('button', { type: 'button', onclick: () => autoArrange(t) }, T.types?.[t] || t)));
const nextBtn = h('button', { type: 'button', class: 'hp-next', hidden: true, onclick: () => cycleVariant() });
const exportMenu = h('div', { class: 'hp-menu', hidden: true },
  h('button', { type: 'button', onclick: () => exportPNG() }, T.png), h('button', { type: 'button', onclick: () => exportSVG() }, T.svg),
  h('button', { type: 'button', onclick: () => { exportMenu.hidden = true; track('rt_print'); window.print(); } }, T.print), X.list && h('button', { type: 'button', onclick: () => shopList() }, X.list), h('button', { type: 'button', onclick: () => exportJSON() }, T.json));
const closeMenus = () => { exportMenu.hidden = true; arrangeMenu.hidden = true; };
const toolbar = h('div', { class: 'hp-toolbar' },
  h('div', { class: 'hp-group' }, tbtn(T.undo, 'undo', undo), tbtn(T.redo, 'redo', redo), tbtn(T.fit, 'fit', () => { fit(); render(); })),
  h('div', { class: 'hp-group' }, zonesBtn, walkBtn, traceBtn),
  modeBtn, orbitBtn,
  h('div', { class: 'hp-menu-wrap' }, h('button', { type: 'button', class: 'hp-magic', onclick: (e) => { e.stopPropagation(); const o = arrangeMenu.hidden; closeMenus(); arrangeMenu.hidden = !o; } }, h('span', { html: I.magic }), T.autoArrange), arrangeMenu),
  nextBtn,
  h('span', { class: 'hp-grow' }), statusChip,
  tbtn(T.share, 'share', share),
  h('div', { class: 'hp-menu-wrap' }, tbtn(T.export, 'download', (e) => { e.stopPropagation(); const o = exportMenu.hidden; closeMenus(); exportMenu.hidden = !o; }), exportMenu));
document.addEventListener('click', (e) => { if (!e.target.closest('.hp-menu-wrap')) closeMenus(); });

root.replaceChildren(h('div', { class: 'hp-shell' },
  h('aside', { class: 'hp-left' }, h('div', { class: 'hp-tabs', role: 'tablist' }, ['furniture', 'room', 'plans'].map((k) => h('button', { type: 'button', role: 'tab', 'data-tab': k, onclick: () => { tab = k; renderSide(); } }, T[k]))), side),
  h('section', { class: 'hp-stage' }, toolbar, h('div', { class: 'hp-canvas-wrap' }, svg, iso), h('p', { class: 'hp-hint' }, T.selectHint)),
  h('aside', { class: 'hp-right' }, inspector, h('h3', {}, T.check), issuesBox, h('p', { class: 'hp-disclaimer' }, T.disclaimer))));

// ---------- state ----------
function snapshotBefore() { hist.past.push(JSON.stringify(plan)); if (hist.past.length > 100) hist.past.shift(); hist.future = []; }
function undo() { if (!hist.past.length) return; hist.future.push(JSON.stringify(plan)); plan = JSON.parse(hist.past.pop()); sel = -1; trace = null; persist(); renderAll(); }
function redo() { if (!hist.future.length) return; hist.past.push(JSON.stringify(plan)); plan = JSON.parse(hist.future.pop()); sel = -1; trace = null; persist(); renderAll(); }
let saveT;
function persist() { clearTimeout(saveT); saveT = setTimeout(() => { store.set(KEY, plan); if (plan.id) { const all = store.get(PLANS, {}); if (all[plan.id]) { all[plan.id] = { name: plan.name, updated: Date.now(), plan }; store.set(PLANS, all); } } }, 300); }
const change = (fn) => { snapshotBefore(); fn(); trace = null; variants = null; nextBtn.hidden = true; persist(); renderAll(); };
function setPlan(p, { keepHistory = true } = {}) { if (keepHistory && plan) snapshotBefore(); plan = p; sel = -1; trace = null; persist(); fit(); renderAll(); }

// ---------- view ----------
function fit() {
  const r = svg.getBoundingClientRect(); const W0 = r.width || 700, H0 = r.height || 520;
  const pad = 70, W = plan.room.w + pad * 2, H = plan.room.l + pad * 2;
  view.s = Math.min(W0 / W, H0 / H); view.x = -pad - (W0 / view.s - W) / 2; view.y = -pad - (H0 / view.s - H) / 2;
}
function applyView() { const r = svg.getBoundingClientRect(); svg.setAttribute('viewBox', `${view.x} ${view.y} ${(r.width || 700) / view.s} ${(r.height || 520) / view.s}`); }
function toRoom(ev) { const pt = svg.createSVGPoint(); pt.x = ev.clientX; pt.y = ev.clientY; const m = svg.getScreenCTM(); if (!m) return { x: 0, y: 0 }; const p = pt.matrixTransform(m.inverse()); return { x: p.x, y: p.y }; }
function setMode(m) { opts.mode = m; modeBtn.dataset.mode = m; orbitBtn.hidden = m !== '3d'; svg.style.display = m === '3d' ? 'none' : ''; iso.hidden = m !== '3d'; render(); if (m === '2d') { fit(); render(); } track('rt_mode', { mode: m }); }
const theme = () => (document.documentElement.dataset.theme === 'light' ? 'light' : 'dark');
new MutationObserver(() => { if (opts.mode === '3d') render(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
addEventListener('rt-theme', () => render());

// ---------- 2D rendering ----------
function draw(target, { forExport = false } = {}) {
  const { room } = plan, u = plan.units; target.replaceChildren();
  const fs = Math.max(9, Math.min(15, room.w / 34)), wt = 12;
  target.append(s('defs', {},
    s('pattern', { id: 'g10', width: 10, height: 10, patternUnits: 'userSpaceOnUse' }, s('path', { d: 'M10 0H0V10', fill: 'none', class: 'grid-minor' })),
    s('pattern', { id: 'g100', width: 100, height: 100, patternUnits: 'userSpaceOnUse' }, s('rect', { width: 100, height: 100, fill: 'url(#g10)' }), s('path', { d: 'M100 0H0V100', fill: 'none', class: 'grid-major' })),
    ...['warn', 'info', 'ok'].map((k) => s('pattern', { id: `hatch-${k}`, width: 8, height: 8, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' }, s('rect', { width: k === 'warn' ? 3 : 2, height: 8, class: `hatch-${k}` }))),
    s('filter', { id: 'glow', x: '-50%', y: '-50%', width: '200%', height: '200%' }, s('feGaussianBlur', { stdDeviation: 4, result: 'b' }), s('feMerge', {}, s('feMergeNode', { in: 'b' }), s('feMergeNode', { in: 'SourceGraphic' })))));
  target.append(s('rect', { x: -wt, y: -wt, width: room.w + wt * 2, height: room.l + wt * 2, rx: 3, class: 'wall' }), s('rect', { x: 0, y: 0, width: room.w, height: room.l, class: 'floor' }), s('rect', { x: 0, y: 0, width: room.w, height: room.l, fill: 'url(#g100)' }));
  if (opts.walk && result.reach) {
    const { cell, nx, ny, cells } = result.reach; let d = '';
    for (let y = 0; y < ny; y++) { let x = 0; while (x < nx) { if (!cells[y * nx + x]) { x++; continue; } const x0 = x; while (x < nx && cells[y * nx + x]) x++; d += `M${x0 * cell} ${y * cell}h${(x - x0) * cell}v${cell}h${-(x - x0) * cell}z`; } }
    target.append(s('path', { d, class: 'walk' }));
  }
  const zl = s('g', { class: 'zones' });
  result.zones.forEach((z) => { if (!(opts.zones || z.item === sel) || (z.status === 'ok' && z.item !== sel)) return; const r = z.rect; zl.append(s('rect', { x: r.x, y: r.y, width: r.w, height: r.h, class: `zone z-${z.status}`, fill: `url(#hatch-${z.status === 'ok' ? 'ok' : z.status})` })); });
  target.append(zl);
  plan.windows.forEach((w) => { const { seg: [x1, y1, x2, y2] } = opening(w, room); const hz = y1 === y2; const o = hz ? (y1 === 0 ? -wt : 0) : (x1 === 0 ? -wt : 0); target.append(hz ? s('rect', { x: x1, y: y1 + o, width: x2 - x1, height: wt, class: 'window' }) : s('rect', { x: x1 + o, y: y1, width: wt, height: y2 - y1, class: 'window' })); });
  plan.doors.forEach((d) => {
    const { seg: [x1, y1, x2, y2] } = opening(d, room); const hz = y1 === y2; const o = hz ? (y1 === 0 ? -wt : 0) : (x1 === 0 ? -wt : 0);
    target.append(hz ? s('rect', { x: x1, y: y1 + o, width: x2 - x1, height: wt, class: 'door-gap' }) : s('rect', { x: x1 + o, y: y1, width: wt, height: y2 - y1, class: 'door-gap' }));
    const sw = doorSwing(d, room);
    if (sw) { const [hx, hy] = sw.hinge, [fx, fy] = sw.free, [nx, ny] = sw.n; const lx = hx + nx * sw.r, ly = hy + ny * sw.r; const sweep = ((fx - hx) * ny - (fy - hy) * nx) > 0 ? 0 : 1; target.append(s('path', { d: `M${hx} ${hy}L${lx} ${ly}A${sw.r} ${sw.r} 0 0 ${sweep} ${fx} ${fy}Z`, class: 'door-swing' }), s('line', { x1: hx, y1: hy, x2: lx, y2: ly, class: 'door-leaf' })); }
  });
  if (trace && trace.length > 1 && !forExport) {
    const d = trace.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join('');
    target.append(s('path', { d, class: 'trace-glow' }), s('path', { d, class: 'trace-line' }));
    const [ex, ey] = trace[trace.length - 1]; target.append(s('circle', { cx: ex, cy: ey, r: 7, class: 'trace-dot' }));
  }
  const bad = new Set(result.issues.filter((i) => i.level === 'error').flatMap((i) => [i.a, i.b]));
  const warn = new Set(result.issues.filter((i) => i.level === 'warn').map((i) => i.a));
  plan.items.map((_, i) => i).sort((a, b) => (def(plan.items[b]).floor ? 1 : 0) - (def(plan.items[a]).floor ? 1 : 0)).forEach((i) => {
    const it = plan.items[i], d = def(it), b = aabb(it);
    const g = s('g', { class: `item cat-${d.cat}${d.fixed ? ' wallpart' : ''}${d.floor ? ' rug' : ''}${bad.has(i) ? ' err' : warn.has(i) ? ' warn' : ''}${i === sel ? ' sel' : ''}`, 'data-i': i, tabindex: forExport ? null : 0 });
    if (d.shape === 'round') g.append(s('ellipse', { cx: it.cx, cy: it.cy, rx: b.w / 2, ry: b.h / 2, class: 'body' }));
    else g.append(s('rect', { x: b.x, y: b.y, width: b.w, height: b.h, rx: d.floor ? 6 : 4, class: 'body' }));
    detail(g, it, b, d);
    const label = nameOf(i).replace(/\s[\d×Ø″.]+.*$/, '');
    const fsz = Math.min(fs, b.w / (label.length * 0.6), b.h / 2.4); // a name that would stick out of its piece is not drawn
    if (fsz >= 7 && !d.floor) g.append(s('text', { x: it.cx, y: it.cy + fsz * 0.35, class: 'label', 'font-size': fsz.toFixed(1) }, label));
    target.append(g);
  });
  target.append(dim(0, -wt - 26, room.w, -wt - 26, fmt(room.w, u, true), fs), dim(-wt - 26, 0, -wt - 26, room.l, fmt(room.l, u, true), fs, true));
  if (sel >= 0 && !forExport && plan.items[sel]) {
    const b = aabb(plan.items[sel]);
    [[b.x, b.y + b.h / 2, 0, b.y + b.h / 2], [b.x + b.w, b.y + b.h / 2, room.w, b.y + b.h / 2], [b.x + b.w / 2, b.y, b.x + b.w / 2, 0], [b.x + b.w / 2, b.y + b.h, b.x + b.w / 2, room.l]]
      .forEach(([x1, y1, x2, y2]) => { const len = Math.abs(x2 - x1) + Math.abs(y2 - y1); if (len > 2) target.append(dim(x1, y1, x2, y2, fmt(len, u, true), fs * 0.85, x1 === x2, 'dim-sel')); });
  }
  if (forExport) {
    const ly = room.l + wt + 34;
    target.append(s('text', { x: 0, y: ly, class: 'legend', 'font-size': fs * 1.1 }, `${plan.name || T.untitled} · ${fmt(room.w, u, true)} × ${fmt(room.l, u, true)}`), s('text', { x: room.w, y: ly, class: 'legend brand', 'font-size': fs * 0.9, 'text-anchor': 'end' }, 'Roomtrace'));
  }
}
function detail(g, it, b, d) {
  const rot = it.rot || 0;
  if (d.kind === 'bed') {
    const head = { 0: 'top', 90: 'right', 180: 'bottom', 270: 'left' }[rot]; const n = size(it).w >= 120 ? 2 : 1, P = 22;
    for (let k = 0; k < n; k++) {
      if (head === 'top' || head === 'bottom') g.append(s('rect', { x: b.x + 7 + k * (b.w / n), y: head === 'top' ? b.y + 7 : b.y + b.h - 7 - P, width: b.w / n - 14, height: P, rx: 6, class: 'detail' }));
      else g.append(s('rect', { y: b.y + 7 + k * (b.h / n), x: head === 'left' ? b.x + 7 : b.x + b.w - 7 - P, height: b.h / n - 14, width: P, rx: 6, class: 'detail' }));
    }
    const fold = head === 'top' ? [b.x + 4, b.y + b.h * 0.42, b.x + b.w - 4, b.y + b.h * 0.42] : head === 'bottom' ? [b.x + 4, b.y + b.h * 0.58, b.x + b.w - 4, b.y + b.h * 0.58] : head === 'left' ? [b.x + b.w * 0.42, b.y + 4, b.x + b.w * 0.42, b.y + b.h - 4] : [b.x + b.w * 0.58, b.y + 4, b.x + b.w * 0.58, b.y + b.h - 4];
    g.append(s('line', { x1: fold[0], y1: fold[1], x2: fold[2], y2: fold[3], class: 'detail-line' }));
  } else if (d.kind === 'sofa') {
    const back = { 0: 'top', 90: 'right', 180: 'bottom', 270: 'left' }[rot], t = 20;
    const r = back === 'top' ? [b.x, b.y, b.w, t] : back === 'bottom' ? [b.x, b.y + b.h - t, b.w, t] : back === 'left' ? [b.x, b.y, t, b.h] : [b.x + b.w - t, b.y, t, b.h];
    g.append(s('rect', { x: r[0], y: r[1], width: r[2], height: r[3], rx: 5, class: 'detail' }));
  } else if (d.zones.length && !d.floor && d.shape !== 'round') {
    const z = d.zones[0]; const map = { front: [0, 1], back: [0, -1], left: [-1, 0], right: [1, 0] }[z.side];
    const v = rot === 90 ? [-map[1], map[0]] : rot === 180 ? [-map[0], -map[1]] : rot === 270 ? [map[1], -map[0]] : map;
    if (v[1]) { const y = v[1] > 0 ? b.y + b.h - 2.5 : b.y + 2.5; g.append(s('line', { x1: b.x + 5, y1: y, x2: b.x + b.w - 5, y2: y, class: 'front' })); }
    else { const x = v[0] > 0 ? b.x + b.w - 2.5 : b.x + 2.5; g.append(s('line', { x1: x, y1: b.y + 5, x2: x, y2: b.y + b.h - 5, class: 'front' })); }
  }
}
function dim(x1, y1, x2, y2, text, fs, vertical = false, cls = 'dim') {
  const g = s('g', { class: cls }); g.append(s('line', { x1, y1, x2, y2 }));
  const k = 5; if (vertical) g.append(s('line', { x1: x1 - k, y1, x2: x1 + k, y2: y1 }), s('line', { x1: x2 - k, y1: y2, x2: x2 + k, y2 })); else g.append(s('line', { x1, y1: y1 - k, x2: x1, y2: y1 + k }), s('line', { x1: x2, y1: y2 - k, x2, y2: y2 + k }));
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
  g.append(s('text', { x: mx, y: my, 'font-size': fs.toFixed(1), class: 'dim-text', transform: vertical ? `rotate(-90 ${mx} ${my})` : null, dy: -fs * 0.4 }, text));
  return g;
}

function render() {
  result = analyze(plan);
  if (opts.mode === '3d') { iso.innerHTML = isoSVG(plan, { theme: theme(), view: opts.orbit, trace: trace || null, idPrefix: 'app', labels: true, names: NAMES }); }
  else { applyView(); draw(svg); }
  const n = result.issues.filter((i) => i.level !== 'info').length;
  statusChip.className = `hp-chip ${n ? 'chip-warn' : 'chip-ok'}`;
  statusChip.textContent = `${n ? plural(T.issues, n) : '✓'} · ${Math.round(stats(plan).free * 100)}% ${T.free}`;
  renderIssues(); renderInspector();
}
function renderAll() { render(); renderSide(); }

function renderIssues() {
  if (!plan.items.length) { issuesBox.replaceChildren(h('p', { class: 'muted' }, T.empty)); return; }
  if (!result.issues.length) { issuesBox.replaceChildren(h('p', { class: 'ok' }, '✓ ', T.noIssues)); return; }
  const rank = { error: 0, warn: 1, info: 2 };
  issuesBox.replaceChildren(h('ul', {}, [...result.issues].sort((a, b) => rank[a.level] - rank[b.level]).slice(0, 40).map((i) => {
    const txt = fill(T.msg?.[i.code] || i.code, { a: i.a != null ? nameOf(i.a) : '', b: i.b != null ? nameOf(i.b) : '', side: i.side ? T.side[i.side] : '', cm: i.cm ? fmt(i.cm, plan.units, true) : '', path: i.path ? fmt(i.path, plan.units, true) : '' });
    return h('li', { class: `lv-${i.level}` }, h('button', { type: 'button', onclick: () => { if (i.a != null) { sel = i.a; render(); } } }, h('b', {}, T.lv[i.level]), ' ', txt));
  })));
}
const field = (label, value, onchange, attrs = {}) => h('label', { class: 'hp-field' }, h('span', {}, label), h('input', { value, onchange: (e) => onchange(e.target.value, e), ...attrs }));
const lenField = (label, cm, set) => field(label, (plan.units === 'imperial' ? fmt(cm, plan.units, true) : String(Math.round(cm))), (v, e) => { const c = parseLen(v, plan.units); if (Number.isFinite(c) && c > 0) change(() => set(Math.round(c))); else e.target.value = fmt(cm, plan.units, true); }, { inputmode: 'decimal', autocomplete: 'off' });
const select = (label, value, options, onchange) => h('label', { class: 'hp-field' }, h('span', {}, label), h('select', { onchange: (e) => onchange(e.target.value) }, options.map(([v, t]) => h('option', { value: v, selected: String(v) === String(value) }, t))));

function renderInspector() {
  if (sel < 0 || !plan.items[sel]) { inspector.replaceChildren(); inspector.hidden = true; return; }
  inspector.hidden = false; const it = plan.items[sel], d = def(it), sz = size(it);
  inspector.replaceChildren(
    h('div', { class: 'hp-insp-head' }, h('h3', {}, nameOf(sel)), h('button', { type: 'button', class: 'hp-x', 'aria-label': T.close, onclick: () => { sel = -1; render(); } }, '×')),
    field(T.label, it.label || '', (v) => change(() => { it.label = v.slice(0, 40) || undefined; })),
    h('div', { class: 'hp-row' }, lenField(T.width, sz.w, (c) => { it.w = c; }), lenField(T.depth, sz.d, (c) => { it.d = c; })),
    h('div', { class: 'hp-row hp-actions' }, h('button', { type: 'button', onclick: rotate }, '⟳ ', T.rotate), h('button', { type: 'button', onclick: duplicate }, '⧉ ', T.duplicate), h('button', { type: 'button', class: 'danger', onclick: remove }, '✕ ', T.del)),
    (it.w != null || it.d != null) ? h('button', { type: 'button', class: 'linkish', onclick: () => change(() => { delete it.w; delete it.d; }) }, `${T.resetSize}: ${fmt(d.w, plan.units, true)} × ${fmt(d.d, plan.units, true)}`) : null);
}
function renderSide() {
  root.querySelectorAll('[data-tab]').forEach((b) => b.setAttribute('aria-selected', b.dataset.tab === tab));
  side.replaceChildren(tab === 'furniture' ? furniturePanel() : tab === 'room' ? roomPanel() : plansPanel());
}
let q = '', cat = 'all', region = store.get('rt.region', LOCALE === 'en' ? 'US' : 'EU');
function furniturePanel() {
  const list = h('div', { class: 'hp-cat-list' });
  const fillList = () => {
    const ql = q.trim().toLowerCase();
    const items = CATALOG.filter((c) => (cat === 'all' || c.cat === cat) && (!c.region || c.region === region || ql) && (!ql || itemName(c.id).toLowerCase().includes(ql) || c.n.en.toLowerCase().includes(ql)));
    list.replaceChildren(...items.map((c) => h('button', { type: 'button', class: `hp-cat-item cat-${c.cat}`, onclick: () => add(c.id) }, h('span', { class: 'hp-swatch', style: `aspect-ratio:${c.w}/${c.d}${c.shape === 'round' ? ';border-radius:50%' : ''}` }), h('span', { class: 'hp-cat-name' }, itemName(c.id)), h('small', {}, `${fmt(c.w, plan.units, true)} × ${fmt(c.d, plan.units, true)}`))));
  };
  fillList();
  return h('div', {},
    h('input', { type: 'search', class: 'hp-search', placeholder: T.search, value: q, oninput: (e) => { q = e.target.value; fillList(); } }),
    h('div', { class: 'hp-pills' }, ['all', ...CATEGORIES].map((c) => h('button', { type: 'button', 'aria-pressed': cat === c, onclick: (e) => { cat = c; e.target.parentNode.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b === e.target)); fillList(); } }, c === 'all' ? T.all : T.cats[c]))),
    select(T.region, region, [['EU', 'EU'], ['US', 'US'], ['UK', 'UK']], (v) => { region = v; store.set('rt.region', v); fillList(); }), list);
}
function openingRows(kind) {
  const arr = plan[kind];
  return arr.map((o, k) => h('fieldset', { class: 'hp-open' }, h('legend', {}, `${kind === 'doors' ? T.doors : T.windows} ${k + 1}`),
    h('div', { class: 'hp-row' }, select(T.wall, o.wall, WALLS.map((w) => [w, T.walls[w]]), (v) => change(() => { o.wall = v; o.offset = Math.max(0, Math.min(o.offset, wallLength(v, plan.room) - o.width)); })),
      lenField(T.offset, o.offset, (c) => { o.offset = Math.max(0, Math.min(c, wallLength(o.wall, plan.room) - o.width)); }), lenField(T.width, o.width, (c) => { o.width = Math.max(30, Math.min(c, wallLength(o.wall, plan.room))); })),
    kind === 'doors' ? h('div', { class: 'hp-row' }, select(T.swing, o.swing, [['in', T.swingIn], ['out', T.swingOut], ['none', T.swingNone]], (v) => change(() => { o.swing = v; })), select(T.hinge, o.hinge, [['start', T.hingeStart], ['end', T.hingeEnd]], (v) => change(() => { o.hinge = v; }))) : null,
    h('button', { type: 'button', class: 'linkish danger', onclick: () => change(() => { arr.splice(k, 1); }) }, T.del)));
}
function roomPanel() {
  return h('div', {},
    h('div', { class: 'hp-row' }, lenField(T.width, plan.room.w, (c) => { plan.room.w = Math.max(100, Math.min(3000, c)); }), lenField(T.length, plan.room.l, (c) => { plan.room.l = Math.max(100, Math.min(3000, c)); })),
    h('div', { class: 'hp-row' }, select(T.units, plan.units, [['metric', T.metric], ['imperial', T.imperial]], (v) => change(() => { plan.units = v; store.set('rt.units', v); })), select(T.path, plan.path, [[60, T.path60], [90, T.path90]], (v) => change(() => { plan.path = +v; }))),
    h('h4', {}, T.doors), ...openingRows('doors'), h('button', { type: 'button', class: 'hp-add', onclick: () => change(() => { plan.doors.push({ wall: 'bottom', offset: 20, width: 80, swing: 'in', hinge: 'start' }); }) }, '+ ', T.addDoor),
    h('h4', {}, T.windows), ...openingRows('windows'), h('button', { type: 'button', class: 'hp-add', onclick: () => change(() => { plan.windows.push({ wall: 'top', offset: 40, width: 120 }); }) }, '+ ', T.addWindow),
    h('h4', {}, T.templates), h('div', { class: 'hp-tpls' }, ROOM_TYPES.map((k) => h('button', { type: 'button', onclick: () => autoArrange(k, true) }, T.types?.[k] || k))));
}
function plansPanel() {
  const all = store.get(PLANS, {}); const rows = Object.entries(all).sort((a, b) => b[1].updated - a[1].updated);
  const fileInput = h('input', { type: 'file', accept: '.json,application/json', hidden: true, onchange: async (e) => { const f = e.target.files[0]; if (!f) return; try { setPlan(sanitize(JSON.parse(await f.text()))); } catch { toast('✕'); } } });
  return h('div', {}, field(T.planName, plan.name, (v) => change(() => { plan.name = v.slice(0, 80); })),
    h('div', { class: 'hp-row hp-actions' }, h('button', { type: 'button', onclick: savePlan }, T.save), h('button', { type: 'button', onclick: () => { if (confirm(T.confirmNew)) { savePlan(true); setPlan(newPlan({ units: plan.units })); } } }, T.newPlan)),
    h('button', { type: 'button', class: 'linkish', onclick: () => fileInput.click() }, T.importJson), fileInput, h('h4', {}, T.saved),
    rows.length ? h('ul', { class: 'hp-saved' }, rows.map(([id, r]) => h('li', {}, h('button', { type: 'button', onclick: () => { const p = sanitize(r.plan); p.id = id; setPlan(p); } }, r.name || T.untitled), h('small', {}, new Date(r.updated).toLocaleDateString(LOCALE)), h('button', { type: 'button', class: 'hp-x', 'aria-label': T.del, onclick: () => { if (confirm(T.confirmDel)) { delete all[id]; store.set(PLANS, all); renderSide(); } } }, '×')))) : h('p', { class: 'muted' }, T.none));
}
function savePlan(silent) { const all = store.get(PLANS, {}); plan.id = plan.id || `p${Date.now().toString(36)}`; all[plan.id] = { name: plan.name || T.untitled, updated: Date.now(), plan }; store.set(PLANS, all); store.set(KEY, plan); if (silent !== true) { toast(T.savedToast); renderSide(); track('rt_save'); } }

// ---------- actions ----------
const overlapsBox = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
function freeSpot(t) {
  const c = byId[t]; const { room } = plan;
  if (c.fixed) for (const [cx, cy] of [[c.w / 2, c.d / 2], [room.w - c.w / 2, c.d / 2], [c.w / 2, room.l - c.d / 2], [room.w - c.w / 2, room.l - c.d / 2]]) if (!plan.items.some((o) => !def(o).floor && overlapsBox(aabb({ t, cx, cy, rot: 0 }), aabb(o)))) return { cx, cy }; // a part of a wall starts in a corner
  for (let r = 0; r < 14; r++) for (let a = 0; a < 8; a++) {
    const cx = room.w / 2 + Math.cos(a * Math.PI / 4) * r * 25, cy = room.l / 2 + Math.sin(a * Math.PI / 4) * r * 25;
    const b = aabb({ t, cx, cy, rot: 0 });
    if (b.x < 0 || b.y < 0 || b.x + b.w > room.w || b.y + b.h > room.l) continue;
    if (c.floor || !plan.items.some((o) => !def(o).floor && overlapsBox(b, aabb(o)))) return { cx: Math.round(cx), cy: Math.round(cy) };
  }
  return { cx: Math.round(room.w / 2), cy: Math.round(room.l / 2) };
}
function add(t) { change(() => { plan.items.push({ t, ...freeSpot(t), rot: 0 }); sel = plan.items.length - 1; }); track('rt_add', { item: t }); }
function rotate() { if (sel < 0) return; change(() => { const it = plan.items[sel]; it.rot = ((it.rot || 0) + 90) % 360; }); }
function duplicate() { if (sel < 0) return; change(() => { const it = { ...plan.items[sel] }; it.cx += 20; it.cy += 20; plan.items.push(it); sel = plan.items.length - 1; }); }
function remove() { if (sel < 0) return; change(() => { plan.items.splice(sel, 1); sel = -1; }); }
function autoArrange(type, fresh = false) {
  closeMenus(); roomType = type;
  const walls = plan.items.filter((it) => def(it).fixed), base = { ...plan, items: walls }, last = (v) => ({ ...v, items: [...v.items.filter((it) => !def(it).fixed), ...walls] }); // parts of walls stay where they are
  if (fresh) Object.assign(base, standardRoom(plan.room.w, plan.room.l, plan.units), { name: plan.name });
  variants = solveVariants(base, type, 6).map(last); variantIx = 0;
  if (!variants.length) { toast(T.noArrange); nextBtn.hidden = true; return; }
  snapshotBefore(); plan = { ...base, items: variants[0].items, name: plan.name || T.types?.[type] || '' }; sel = -1;
  trace = tracePath(plan, 0); persist(); renderAll(); showNext(); track('rt_arrange', { type });
}
function showNext() { nextBtn.hidden = !(variants && variants.length > 1); nextBtn.innerHTML = `${fill(T.arranged, { n: variantIx + 1, total: variants?.length || 1 })} ${I.next}`; }
function cycleVariant() { if (!variants) return; variantIx = (variantIx + 1) % variants.length; plan = { ...plan, items: variants[variantIx].items }; sel = -1; trace = tracePath(plan, 0); persist(); render(); showNext(); }

// ---------- pointer ----------
const pointers = new Map(); let drag = null, pan = null, pinch = null;
svg.addEventListener('pointerdown', (ev) => {
  svg.setPointerCapture(ev.pointerId); pointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY }); closeMenus();
  if (pointers.size === 2) { const [a, b] = [...pointers.values()]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), s: view.s }; drag = null; pan = null; return; }
  const g = ev.target.closest('.item');
  if (g) { sel = +g.dataset.i; const it = plan.items[sel]; const p = toRoom(ev); drag = { dx: p.x - it.cx, dy: p.y - it.cy, moved: false, before: JSON.stringify(plan) }; render(); }
  else pan = { x: ev.clientX, y: ev.clientY, vx: view.x, vy: view.y, moved: false };
});
svg.addEventListener('pointermove', (ev) => {
  if (!pointers.has(ev.pointerId)) return; pointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
  if (pinch && pointers.size === 2) { const [a, b] = [...pointers.values()]; zoomAt((a.x + b.x) / 2, (a.y + b.y) / 2, (pinch.s * Math.hypot(a.x - b.x, a.y - b.y) / pinch.d) / view.s); return; }
  if (drag && sel >= 0) { const p = toRoom(ev); const it = plan.items[sel]; const sn = snapPos(it, p.x - drag.dx, p.y - drag.dy); it.cx = sn.cx; it.cy = sn.cy; drag.moved = true; trace = null; render(); }
  else if (pan) { const dx = (ev.clientX - pan.x) / view.s, dy = (ev.clientY - pan.y) / view.s; if (Math.abs(dx) + Math.abs(dy) > 2) pan.moved = true; view.x = pan.vx - dx; view.y = pan.vy - dy; applyView(); }
});
const endPointer = (ev) => {
  pointers.delete(ev.pointerId); if (pointers.size < 2) pinch = null;
  if (drag) { if (drag.moved) { hist.past.push(drag.before); hist.future = []; variants = null; nextBtn.hidden = true; persist(); track('rt_move'); } drag = null; render(); }
  if (pan) { if (!pan.moved && sel >= 0) { sel = -1; render(); } pan = null; }
};
svg.addEventListener('pointerup', endPointer); svg.addEventListener('pointercancel', endPointer);
svg.addEventListener('wheel', (ev) => { ev.preventDefault(); zoomAt(ev.clientX, ev.clientY, ev.deltaY < 0 ? 1.12 : 1 / 1.12); }, { passive: false });
function zoomAt(cx, cy, k) { const r = svg.getBoundingClientRect(); const ns = Math.min(8, Math.max(0.15, view.s * k)); const kk = ns / view.s; const px = view.x + (cx - r.left) / view.s, py = view.y + (cy - r.top) / view.s; view.x = px - (px - view.x) / kk; view.y = py - (py - view.y) / kk; view.s = ns; applyView(); }
function snapPos(it, cx, cy) {
  const b0 = aabb({ ...it, cx, cy }); const { room } = plan; const tol = Math.max(4, 10 / view.s);
  const cand = (v, ts) => { let best = v, bd = tol; ts.forEach((t) => { const d = Math.abs(v - t); if (d < bd) { bd = d; best = t; } }); return best; };
  const others = plan.items.filter((o, i) => i !== sel && !def(o).floor).map(aabb);
  const sx = cand(b0.x, [0, room.w - b0.w, ...others.flatMap((o) => [o.x - b0.w, o.x + o.w, o.x, o.x + o.w - b0.w])]);
  const sy = cand(b0.y, [0, room.l - b0.h, ...others.flatMap((o) => [o.y - b0.h, o.y + o.h, o.y, o.y + o.h - b0.h])]);
  const x = sx !== b0.x ? sx : Math.round(b0.x / 5) * 5, y = sy !== b0.y ? sy : Math.round(b0.y / 5) * 5;
  return { cx: x + b0.w / 2, cy: y + b0.h / 2 };
}
document.addEventListener('keydown', (ev) => {
  if (ev.target.closest('input,select,textarea') || !root.contains(document.activeElement) && document.activeElement !== document.body) return;
  const mod = ev.ctrlKey || ev.metaKey;
  if (mod && ev.key.toLowerCase() === 'z') { ev.preventDefault(); ev.shiftKey ? redo() : undo(); return; }
  if (mod && ev.key.toLowerCase() === 'y') { ev.preventDefault(); redo(); return; }
  if (sel < 0) return;
  if (mod && ev.key.toLowerCase() === 'd') { ev.preventDefault(); duplicate(); return; }
  if ('rRкК'.includes(ev.key) && ev.key.length === 1) { rotate(); return; }
  if (ev.key === 'Delete' || ev.key === 'Backspace') { ev.preventDefault(); remove(); return; }
  if (ev.key === 'Escape') { sel = -1; render(); return; }
  const st = ev.shiftKey ? 10 : 1; const mv = { ArrowLeft: [-st, 0], ArrowRight: [st, 0], ArrowUp: [0, -st], ArrowDown: [0, st] }[ev.key];
  if (mv) { ev.preventDefault(); change(() => { plan.items[sel].cx += mv[0]; plan.items[sel].cy += mv[1]; }); }
});

// ---------- export / share ----------
function exportSVGString() {
  const out = s('svg', { xmlns: NS, viewBox: `-90 -90 ${plan.room.w + 180} ${plan.room.l + 170}`, width: Math.round((plan.room.w + 180) * 2), height: Math.round((plan.room.l + 170) * 2) });
  const ps = sel; sel = -1; result = analyze(plan); draw(out, { forExport: true }); sel = ps;
  out.prepend(s('style', {}, EXPORT_CSS)); out.prepend(s('rect', { x: -90, y: -90, width: plan.room.w + 180, height: plan.room.l + 170, fill: '#FFFFFF' }));
  return new XMLSerializer().serializeToString(out);
}
const download = (blob, name) => { const a = h('a', { href: URL.createObjectURL(blob), download: name }); document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500); };
const fileBase = () => (plan.name || 'roomtrace-plan').replace(/[^\p{L}\p{N} _-]+/gu, '').trim().replace(/\s+/g, '-') || 'roomtrace-plan';
function exportSVG() { closeMenus(); download(new Blob([exportSVGString()], { type: 'image/svg+xml' }), `${fileBase()}.svg`); track('rt_export', { format: 'svg' }); render(); }
function exportJSON() { closeMenus(); const { id, ...p } = plan; download(new Blob([JSON.stringify(p, null, 1)], { type: 'application/json' }), `${fileBase()}.json`); track('rt_export', { format: 'json' }); }
function exportPNG() { closeMenus(); const str = exportSVGString(); render(); const img = new Image(); img.onload = () => { const c = h('canvas', { width: img.width, height: img.height }); c.getContext('2d').drawImage(img, 0, 0); c.toBlob((b) => download(b, `${fileBase()}.png`), 'image/png'); }; img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(str)}`; track('rt_export', { format: 'png' }); }
/** What is in the plan: names, sizes and how many, for a shop or a mover. */
function shopRows() { const m = new Map(); plan.items.forEach((it, i) => { if (def(it).fixed) return; const z = size(it), n = nameOf(i).replace(/\s[\d×Ø″.]+.*$/, ''), k = `${n}|${z.w}|${z.d}`, r = m.get(k); r ? r.n++ : m.set(k, { name: n, w: z.w, d: z.d, n: 1 }); }); return [...m.values()].sort((a, b) => a.name.localeCompare(b.name, LOCALE)); }
function shopList() {
  closeMenus(); const R = shopRows(), len = (c) => fmt(c, plan.units, true), text = R.map((r) => `${r.name}: ${len(r.w)} × ${len(r.d)}${r.n > 1 ? ` × ${r.n}` : ''}`).join('\n'), d = h('dialog', { class: 'hp-dlg' }); d.append(h('div', { class: 'hp-insp-head' }, h('h3', {}, X.list), h('button', { type: 'button', class: 'hp-x', 'aria-label': T.close, onclick: () => d.close() }, '×')),
    ...(R.length ? [h('table', {}, h('tbody', {}, R.map((r) => h('tr', {}, h('th', { scope: 'row' }, r.name), h('td', {}, `${len(r.w)} × ${len(r.d)}`), h('td', {}, `× ${r.n}`))))), h('p', { class: 'muted' }, fill(X.total, { n: R.reduce((s0, r) => s0 + r.n, 0) })), h('div', { class: 'hp-row hp-actions' }, h('button', { type: 'button', onclick: async (e) => { try { await navigator.clipboard.writeText(text); e.target.textContent = `✓ ${X.done}`; } catch { getSelection().selectAllChildren(d.querySelector('table')); } } }, X.copy), h('button', { type: 'button', onclick: () => download(new Blob(['\ufeff', R.map((r) => [`"${r.name.replace(/"/g, '""')}"`, len(r.w), len(r.d), r.n].join(';')).join('\r\n')], { type: 'text/csv' }), `${fileBase()}.csv`) }, X.csv))] : [h('p', {}, X.noItems)]));
  document.body.append(d); d.addEventListener('close', () => d.remove()); d.addEventListener('click', (e) => { if (e.target === d) d.close(); }); d.showModal(); track('rt_list');
}
async function share() { const { id, ...p } = plan; const url = `${location.origin}${location.pathname}#p=${await encodePlan(p)}`; try { await navigator.clipboard.writeText(url); toast(T.copied); } catch { prompt(T.share, url); } history.replaceState(null, '', url); track('rt_share'); }
// Exported pictures: ink on white paper with sand furniture, ready to print (the same look in both themes).
const EXPORT_CSS = `.wall{fill:#26302A}.item.wallpart .body{fill:#26302A!important}.item.wallpart .label{display:none}.floor{fill:#FBFAF7}.grid-minor{stroke:rgba(38,48,42,.05);stroke-width:.4}.grid-major{stroke:rgba(38,48,42,.12);stroke-width:.8}.item .body{fill:#E8DCC6;stroke:#26302A;stroke-width:1.4}.item.rug .body{fill:rgba(126,155,132,.12);stroke:#46654F;stroke-opacity:.5;stroke-dasharray:5 4}.item.err .body{fill:#EBC3B1;stroke:#9E4A2A;stroke-width:2.4}.detail{fill:rgba(255,255,255,.55);stroke:#26302A;stroke-opacity:.45;stroke-width:.8}.detail-line{stroke:#26302A;stroke-opacity:.3}.front{stroke:#46654F;stroke-width:3;stroke-linecap:round}.label{font-family:Onest,system-ui,sans-serif;font-weight:600;text-anchor:middle;fill:#26302A}.window{fill:#7FA6BF}.door-gap{fill:#FBFAF7}.door-swing{fill:rgba(126,155,132,.06);stroke:#3C4740;stroke-dasharray:3 3}.door-leaf{stroke:#26302A;stroke-width:2.5}.zone{stroke-width:.8}.z-warn{stroke:#C46F4E}.z-info{stroke:#4E7FA0}.z-ok{stroke:#7E9B84}.hatch-warn{fill:#C46F4E;opacity:.4}.hatch-info{fill:#4E7FA0;opacity:.3}.hatch-ok{fill:#7E9B84;opacity:.28}.dim line{stroke:#5F6B63;stroke-width:.8}.dim-text{font-family:Onest,system-ui,sans-serif;text-anchor:middle;fill:#3C4740}.walk{fill:#7E9B84;opacity:.2}.legend{font-family:Onest,system-ui,sans-serif;fill:#26302A}.legend.brand{fill:#46654F;font-weight:700}`;

// ---------- "Will it fit?" widget (home) ----------
// ---------- boot ----------
async function boot() {
  const fromHash = location.hash.startsWith('#p=') ? location.hash.slice(3) : null;
  if (fromHash) { try { plan = await decodePlan(fromHash); track('rt_open_shared'); } catch { plan = null; } }
  if (!plan && CFG.mode === 'room' && CFG.plan) plan = sanitize(CFG.plan);
  if (!plan) { const saved = store.get(KEY, null); if (saved) { plan = sanitize(saved); if (saved.id) plan.id = saved.id; } }
  if (!plan) { const u = store.get('rt.units', CFG.units || 'metric'); const base = standardRoom(u === 'imperial' ? 366 : 360, u === 'imperial' ? 427 : 420, u); const r = solve(base, 'bedroom'); plan = r ? { ...base, items: r.items, name: T.types.bedroom } : sanitize(TEMPLATES.bedroom); }
  fit(); renderAll(); modeBtn.dataset.mode = '2d';
  if (CFG.mode === 'room' && plan.items.length) { trace = tracePath(plan, 0); render(); }
  new ResizeObserver(() => { if (opts.mode === '2d') applyView(); }).observe(svg);
  root.classList.add('ready');
  initTools({ cfg: CFG, track, open: (p) => { setPlan(sanitize(p)); trace = tracePath(plan, 0); render(); document.getElementById('planner')?.scrollIntoView({ behavior: 'smooth' }); } });
  window.__hp = { get plan() { return plan; }, analyze: () => analyze(plan) };
}
boot();
