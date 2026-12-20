// Home Planner UI. Mounts into #hp-app. Locale strings come from ui-strings.js.
import { CATALOG, CATEGORIES, byId } from './catalog.js';
import { analyze, aabb, itemZones, size, def, doorSwing, opening, wallLength, fmt, parseLen, newPlan, sanitize, encodePlan, decodePlan, TEMPLATES, stats, WALLS } from './engine.js';
import { strings } from './ui-strings.js';

const NS = 'http://www.w3.org/2000/svg';
const root = document.getElementById('hp-app');
const LOCALE = document.documentElement.lang || 'en';
const T = strings(LOCALE);
const KEY = 'hp.current', PLANS = 'hp.plans';
const track = (name, p = {}) => { try { window.gtag?.('event', name, p); } catch { /* ignore */ } };

const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* quota/private mode */ } },
};

let plan, sel = -1, result, view = { x: -60, y: -60, s: 1 }, opts = { zones: true, walk: false };
const hist = { past: [], future: [] };
const nameOf = (i) => plan.items[i]?.label || (def(plan.items[i]).n[LOCALE] || def(plan.items[i]).n.en);

// ---------- DOM helpers ----------
const h = (tag, attrs = {}, ...kids) => {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'class') el.className = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  kids.flat().forEach((c) => c != null && el.append(c.nodeType ? c : document.createTextNode(c)));
  return el;
};
const s = (tag, attrs = {}, ...kids) => {
  const el = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) if (v != null) el.setAttribute(k, v);
  kids.flat().forEach((c) => c != null && el.append(c.nodeType ? c : document.createTextNode(c)));
  return el;
};
const toast = (msg) => {
  const t = h('div', { class: 'hp-toast', role: 'status' }, msg);
  document.body.append(t); setTimeout(() => t.remove(), 2200);
};

// ---------- layout ----------
const svg = s('svg', { class: 'hp-canvas', role: 'img', 'aria-label': 'Room plan' });
const tabs = ['furniture', 'room', 'plans'];
let tab = 'furniture';
const side = h('div', { class: 'hp-side' });
const panel = h('div', { class: 'hp-panel' });
const issuesBox = h('div', { class: 'hp-issues', 'aria-live': 'polite' });
const inspector = h('div', { class: 'hp-inspector' });
const statusChip = h('button', { class: 'hp-chip', type: 'button', onclick: () => issuesBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' }) });

const tbtn = (label, icon, fn, extra = {}) => h('button', { type: 'button', class: 'hp-tool', title: label, 'aria-label': label, onclick: fn, ...extra }, h('span', { class: `i i-${icon}`, 'aria-hidden': 'true' }));
const zonesBtn = tbtn(T.zones, 'zones', () => { opts.zones = !opts.zones; zonesBtn.setAttribute('aria-pressed', opts.zones); render(); }, { 'aria-pressed': 'true' });
const walkBtn = tbtn(T.walkArea, 'walk', () => { opts.walk = !opts.walk; walkBtn.setAttribute('aria-pressed', opts.walk); render(); }, { 'aria-pressed': 'false' });
const exportMenu = h('div', { class: 'hp-menu', hidden: true },
  h('button', { type: 'button', onclick: () => exportPNG() }, T.png),
  h('button', { type: 'button', onclick: () => exportSVG() }, T.svg),
  h('button', { type: 'button', onclick: () => { exportMenu.hidden = true; track('hp_print'); window.print(); } }, T.print),
  h('button', { type: 'button', onclick: () => exportJSON() }, T.json));
const toolbar = h('div', { class: 'hp-toolbar' },
  tbtn(T.undo, 'undo', undo), tbtn(T.redo, 'redo', redo), tbtn(T.fit, 'fit', () => { fit(); render(); }),
  zonesBtn, walkBtn,
  h('span', { class: 'hp-sep' }),
  statusChip,
  h('span', { class: 'hp-grow' }),
  tbtn(T.share, 'share', share),
  h('div', { class: 'hp-menu-wrap' }, tbtn(T.export, 'export', () => { exportMenu.hidden = !exportMenu.hidden; }), exportMenu));

root.replaceChildren(
  h('div', { class: 'hp-shell' },
    h('aside', { class: 'hp-left' },
      h('div', { class: 'hp-tabs', role: 'tablist' }, tabs.map((k) => h('button', { type: 'button', role: 'tab', 'data-tab': k, onclick: () => { tab = k; renderSide(); } }, T[k]))),
      side),
    h('section', { class: 'hp-stage' }, toolbar, h('div', { class: 'hp-canvas-wrap' }, svg), h('p', { class: 'hp-hint' }, T.selectHint)),
    h('aside', { class: 'hp-right' }, inspector, h('h3', {}, T.check), issuesBox, h('p', { class: 'hp-disclaimer' }, T.disclaimer))));

// ---------- state ----------
function commit(save = true) {
  hist.past.push(JSON.stringify(plan)); if (hist.past.length > 100) hist.past.shift();
  hist.future = [];
  if (save) persist();
}
function snapshotBefore() { hist.past.push(JSON.stringify(plan)); if (hist.past.length > 100) hist.past.shift(); hist.future = []; }
function undo() { if (!hist.past.length) return; hist.future.push(JSON.stringify(plan)); plan = JSON.parse(hist.past.pop()); sel = -1; persist(); renderAll(); }
function redo() { if (!hist.future.length) return; hist.past.push(JSON.stringify(plan)); plan = JSON.parse(hist.future.pop()); sel = -1; persist(); renderAll(); }
let saveT;
function persist() { clearTimeout(saveT); saveT = setTimeout(() => { store.set(KEY, plan); if (plan.id) { const all = store.get(PLANS, {}); if (all[plan.id]) { all[plan.id] = { name: plan.name, updated: Date.now(), plan }; store.set(PLANS, all); } } }, 300); }
const change = (fn) => { snapshotBefore(); fn(); persist(); renderAll(); };

// ---------- geometry/view ----------
function fit() {
  const r = svg.getBoundingClientRect();
  const pad = 70, W = plan.room.w + pad * 2, H = plan.room.l + pad * 2;
  const sc = Math.min((r.width || 600) / W, (r.height || 500) / H);
  view.s = sc; view.x = -pad - ((r.width || 600) / sc - W) / 2; view.y = -pad - ((r.height || 500) / sc - H) / 2;
}
function applyView() {
  const r = svg.getBoundingClientRect();
  svg.setAttribute('viewBox', `${view.x} ${view.y} ${(r.width || 600) / view.s} ${(r.height || 500) / view.s}`);
}
function toRoom(ev) {
  const pt = svg.createSVGPoint(); pt.x = ev.clientX; pt.y = ev.clientY;
  const m = svg.getScreenCTM(); if (!m) return { x: 0, y: 0 };
  const p = pt.matrixTransform(m.inverse()); return { x: p.x, y: p.y };
}

// ---------- rendering ----------
function draw(target, { forExport = false } = {}) {
  const { room } = plan, u = plan.units;
  target.replaceChildren();
  const fs = Math.max(9, Math.min(16, room.w / 32));
  target.append(s('defs', {},
    s('pattern', { id: 'g10', width: 10, height: 10, patternUnits: 'userSpaceOnUse' }, s('path', { d: 'M10 0H0V10', fill: 'none', class: 'grid-minor' })),
    s('pattern', { id: 'g100', width: 100, height: 100, patternUnits: 'userSpaceOnUse' }, s('rect', { width: 100, height: 100, fill: 'url(#g10)' }), s('path', { d: 'M100 0H0V100', fill: 'none', class: 'grid-major' })),
    s('pattern', { id: 'hatch-warn', width: 8, height: 8, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' }, s('rect', { width: 3, height: 8, class: 'hatch-warn' })),
    s('pattern', { id: 'hatch-info', width: 8, height: 8, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' }, s('rect', { width: 2, height: 8, class: 'hatch-info' })),
    s('pattern', { id: 'hatch-ok', width: 8, height: 8, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' }, s('rect', { width: 2, height: 8, class: 'hatch-ok' }))));
  const wt = 12;
  target.append(s('rect', { x: -wt, y: -wt, width: room.w + wt * 2, height: room.l + wt * 2, class: 'wall' }));
  target.append(s('rect', { x: 0, y: 0, width: room.w, height: room.l, class: 'floor' }));
  target.append(s('rect', { x: 0, y: 0, width: room.w, height: room.l, fill: 'url(#g100)' }));

  if (opts.walk && result.reach) {
    const { cell, nx, ny, cells } = result.reach; let d = '';
    for (let y = 0; y < ny; y++) { let x = 0; while (x < nx) { if (!cells[y * nx + x]) { x++; continue; } const x0 = x; while (x < nx && cells[y * nx + x]) x++; d += `M${x0 * cell} ${y * cell}h${(x - x0) * cell}v${cell}h${-(x - x0) * cell}z`; } }
    target.append(s('path', { d, class: 'walk' }));
  }

  const zl = s('g', { class: 'zones' });
  result.zones.forEach((z) => {
    if (!(opts.zones || z.item === sel) || (z.status === 'ok' && z.item !== sel)) return;
    const r = z.rect;
    zl.append(s('rect', { x: r.x, y: r.y, width: r.w, height: r.h, class: `zone z-${z.status}`, fill: `url(#hatch-${z.status === 'ok' ? 'ok' : z.status})` }));
  });
  target.append(zl);

  // openings
  plan.windows.forEach((w) => {
    const { seg: [x1, y1, x2, y2] } = opening(w, room);
    const horiz = y1 === y2; const o = horiz ? (y1 === 0 ? -wt : 0) : (x1 === 0 ? -wt : 0);
    target.append(horiz ? s('rect', { x: x1, y: y1 + o, width: x2 - x1, height: wt, class: 'window' }) : s('rect', { x: x1 + o, y: y1, width: wt, height: y2 - y1, class: 'window' }));
    target.append(horiz ? s('line', { x1, y1: y1 + o + wt / 2, x2, y2: y1 + o + wt / 2, class: 'window-line' }) : s('line', { x1: x1 + o + wt / 2, y1, x2: x1 + o + wt / 2, y2, class: 'window-line' }));
  });
  plan.doors.forEach((d) => {
    const { seg: [x1, y1, x2, y2] } = opening(d, room);
    const horiz = y1 === y2; const o = horiz ? (y1 === 0 ? -wt : 0) : (x1 === 0 ? -wt : 0);
    target.append(horiz ? s('rect', { x: x1, y: y1 + o, width: x2 - x1, height: wt, class: 'door-gap' }) : s('rect', { x: x1 + o, y: y1, width: wt, height: y2 - y1, class: 'door-gap' }));
    const sw = doorSwing(d, room);
    if (sw) {
      const [hx, hy] = sw.hinge, [fx, fy] = sw.free, [nx, ny] = sw.n;
      const lx = hx + nx * sw.r, ly = hy + ny * sw.r;
      const cross = (fx - hx) * ny - (fy - hy) * nx; const sweep = cross > 0 ? 0 : 1;
      target.append(s('path', { d: `M${hx} ${hy}L${lx} ${ly}A${sw.r} ${sw.r} 0 0 ${sweep} ${fx} ${fy}`, class: 'door-swing' }));
      target.append(s('line', { x1: hx, y1: hy, x2: lx, y2: ly, class: 'door-leaf' }));
    }
  });

  const bad = new Set(result.issues.filter((i) => i.level === 'error').flatMap((i) => [i.a, i.b]));
  const warn = new Set(result.issues.filter((i) => i.level === 'warn').map((i) => i.a));
  const order = plan.items.map((_, i) => i).sort((a, b) => (def(plan.items[b]).floor ? 1 : 0) - (def(plan.items[a]).floor ? 1 : 0));
  order.forEach((i) => {
    const it = plan.items[i], d = def(it), b = aabb(it);
    const g = s('g', { class: `item${d.floor ? ' rug' : ''}${bad.has(i) ? ' err' : warn.has(i) ? ' warn' : ''}${i === sel ? ' sel' : ''}`, 'data-i': i, tabindex: forExport ? null : 0 });
    if (d.shape === 'round') g.append(s('ellipse', { cx: it.cx, cy: it.cy, rx: b.w / 2, ry: b.h / 2, class: 'body' }));
    else g.append(s('rect', { x: b.x, y: b.y, width: b.w, height: b.h, rx: d.floor ? 4 : 2, class: 'body' }));
    detail(g, it, b, d);
    const label = nameOf(i).replace(/\s[\d×Ø″.]+.*$/, '');
    const fsz = Math.max(7, Math.min(fs, b.w / (label.length * 0.62), b.h / 2.2));
    if (fsz >= 7 && !d.floor) g.append(s('text', { x: it.cx, y: it.cy + fsz * 0.35, class: 'label', 'font-size': fsz.toFixed(1) }, label));
    target.append(g);
  });

  // room dimensions
  const dimY = -wt - 26, dimX = -wt - 26;
  target.append(dim(0, dimY, room.w, dimY, fmt(room.w, u, true), fs), dim(dimX, 0, dimX, room.l, fmt(room.l, u, true), fs, true));

  if (sel >= 0 && !forExport) {
    const b = aabb(plan.items[sel]);
    const lines = [
      [b.x, b.y + b.h / 2, 0, b.y + b.h / 2], [b.x + b.w, b.y + b.h / 2, room.w, b.y + b.h / 2],
      [b.x + b.w / 2, b.y, b.x + b.w / 2, 0], [b.x + b.w / 2, b.y + b.h, b.x + b.w / 2, room.l]];
    lines.forEach(([x1, y1, x2, y2]) => { const len = Math.abs(x2 - x1) + Math.abs(y2 - y1); if (len > 2) target.append(dim(x1, y1, x2, y2, fmt(len, u, true), fs * 0.85, x1 === x2, 'dim-sel')); });
  }
  if (forExport) {
    const legendY = room.l + wt + 30;
    target.append(s('text', { x: 0, y: legendY, class: 'legend', 'font-size': fs }, `${plan.name || T.untitled} · ${fmt(room.w, u, true)} × ${fmt(room.l, u, true)}`));
    target.append(s('line', { x1: room.w - 100, y1: legendY - fs / 3, x2: room.w, y2: legendY - fs / 3, class: 'scale' }), s('text', { x: room.w - 100, y: legendY + fs, class: 'legend', 'font-size': fs * 0.8 }, fmt(100, u, true)));
  }
}

function detail(g, it, b, d) {
  const id = d.kind;
  const front = itemZones({ ...it, t: it.t })[0];
  const rot = it.rot || 0;
  if (id === 'bed') {
    // pillows at the head (opposite the front)
    const head = { 0: 'top', 90: 'right', 180: 'bottom', 270: 'left' }[rot];
    const n = (size(it).w >= 120) ? 2 : 1, P = 14;
    for (let k = 0; k < n; k++) {
      if (head === 'top' || head === 'bottom') { const pw = b.w / n - 12; g.append(s('rect', { x: b.x + 6 + k * (b.w / n), y: head === 'top' ? b.y + 6 : b.y + b.h - 6 - P * 1.6, width: pw, height: P * 1.6, rx: 5, class: 'detail' })); }
      else { const ph = b.h / n - 12; g.append(s('rect', { y: b.y + 6 + k * (b.h / n), x: head === 'left' ? b.x + 6 : b.x + b.w - 6 - P * 1.6, height: ph, width: P * 1.6, rx: 5, class: 'detail' })); }
    }
  } else if (id === 'sofa') {
    const back = { 0: 'top', 90: 'right', 180: 'bottom', 270: 'left' }[rot], t = 18;
    const r = back === 'top' ? [b.x, b.y, b.w, t] : back === 'bottom' ? [b.x, b.y + b.h - t, b.w, t] : back === 'left' ? [b.x, b.y, t, b.h] : [b.x + b.w - t, b.y, t, b.h];
    g.append(s('rect', { x: r[0], y: r[1], width: r[2], height: r[3], rx: 4, class: 'detail' }));
  } else if (front && !d.floor && d.shape !== 'round') {
    // front edge marker
    const fr = front.rect; const horiz = fr.h === front.cm;
    const y = fr.y === b.y + b.h ? b.y + b.h - 2 : b.y + 2, x = fr.x === b.x + b.w ? b.x + b.w - 2 : b.x + 2;
    g.append(horiz ? s('line', { x1: b.x + 4, y1: y, x2: b.x + b.w - 4, y2: y, class: 'front' }) : s('line', { x1: x, y1: b.y + 4, x2: x, y2: b.y + b.h - 4, class: 'front' }));
  }
}

function dim(x1, y1, x2, y2, text, fs, vertical = false, cls = 'dim') {
  const g = s('g', { class: cls });
  g.append(s('line', { x1, y1, x2, y2 }));
  const tick = 5;
  if (vertical) g.append(s('line', { x1: x1 - tick, y1, x2: x1 + tick, y2: y1 }), s('line', { x1: x2 - tick, y1: y2, x2: x2 + tick, y2 }));
  else g.append(s('line', { x1, y1: y1 - tick, x2: x1, y2: y1 + tick }), s('line', { x1: x2, y1: y2 - tick, x2, y2: y2 + tick }));
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
  const t = s('text', { x: mx, y: my, 'font-size': fs.toFixed(1), class: 'dim-text', transform: vertical ? `rotate(-90 ${mx} ${my})` : null, dy: -fs * 0.35 }, text);
  g.append(t);
  return g;
}

function render() {
  result = analyze(plan);
  applyView();
  draw(svg);
  const n = result.issues.filter((i) => i.level !== 'info').length;
  const st = stats(plan);
  statusChip.className = `hp-chip ${n ? 'chip-warn' : 'chip-ok'}`;
  statusChip.textContent = `${n ? T.issuesN(n) : '✓'} · ${Math.round(st.free * 100)}% ${T.free}`;
  renderIssues();
  renderInspector();
}
function renderAll() { render(); renderSide(); }

function renderIssues() {
  const list = result.issues;
  if (!plan.items.length) { issuesBox.replaceChildren(h('p', { class: 'muted' }, T.empty)); return; }
  if (!list.length) { issuesBox.replaceChildren(h('p', { class: 'ok' }, T.noIssues)); return; }
  const rank = { error: 0, warn: 1, info: 2 };
  issuesBox.replaceChildren(h('ul', {}, [...list].sort((a, b) => rank[a.level] - rank[b.level]).slice(0, 40).map((i) => {
    const fn = T.msg[i.code];
    const txt = fn ? fn(i.a != null ? nameOf(i.a) : '', i.b != null ? nameOf(i.b) : '', i.side ? T.side[i.side] : '', i.cm ? fmt(i.cm, plan.units, true) : '', i.path ? fmt(i.path, plan.units, true) : '') : i.code;
    return h('li', { class: `lv-${i.level}` }, h('button', { type: 'button', onclick: () => { if (i.a != null) { sel = i.a; render(); } } }, h('b', {}, T.lv[i.level]), ' ', txt));
  })));
}

const field = (label, value, onchange, attrs = {}) => h('label', { class: 'hp-field' }, h('span', {}, label), h('input', { value, onchange: (e) => onchange(e.target.value, e), ...attrs }));
const lenField = (label, cm, set) => field(label, fmt(cm, plan.units, true).replace(' cm', ''), (v, e) => { const c = parseLen(v, plan.units); if (Number.isFinite(c) && c > 0) change(() => set(Math.round(c))); else e.target.value = fmt(cm, plan.units, true); }, { inputmode: 'decimal', autocomplete: 'off' });
const select = (label, value, options, onchange) => h('label', { class: 'hp-field' }, h('span', {}, label), h('select', { onchange: (e) => onchange(e.target.value) }, options.map(([v, t]) => h('option', { value: v, selected: String(v) === String(value) }, t))));

function renderInspector() {
  if (sel < 0 || !plan.items[sel]) { inspector.replaceChildren(); inspector.hidden = true; return; }
  inspector.hidden = false;
  const it = plan.items[sel], d = def(it), sz = size(it);
  inspector.replaceChildren(
    h('div', { class: 'hp-insp-head' }, h('h3', {}, nameOf(sel)), h('button', { type: 'button', class: 'hp-x', 'aria-label': T.close, onclick: () => { sel = -1; render(); } }, '×')),
    field(T.label, it.label || '', (v) => change(() => { it.label = v.slice(0, 40) || undefined; })),
    h('div', { class: 'hp-row' }, lenField(T.width, sz.w, (c) => { it.w = c; }), lenField(T.depth, sz.d, (c) => { it.d = c; })),
    h('div', { class: 'hp-row hp-actions' },
      h('button', { type: 'button', onclick: rotate }, '⟳ ', T.rotate),
      h('button', { type: 'button', onclick: duplicate }, '⧉ ', T.duplicate),
      h('button', { type: 'button', class: 'danger', onclick: remove }, '✕ ', T.del)),
    (it.w != null || it.d != null) ? h('button', { type: 'button', class: 'linkish', onclick: () => change(() => { delete it.w; delete it.d; }) }, `${T.resetSize}: ${fmt(d.w, plan.units, true)} × ${fmt(d.d, plan.units, true)}`) : null);
}

function renderSide() {
  root.querySelectorAll('[data-tab]').forEach((b) => b.setAttribute('aria-selected', b.dataset.tab === tab));
  if (tab === 'furniture') side.replaceChildren(furniturePanel());
  else if (tab === 'room') side.replaceChildren(roomPanel());
  else side.replaceChildren(plansPanel());
}

let q = '', cat = 'all', region = store.get('hp.region', LOCALE === 'en' ? 'US' : 'EU');
function furniturePanel() {
  const list = h('div', { class: 'hp-cat-list' });
  const fill = () => {
    const ql = q.trim().toLowerCase();
    const items = CATALOG.filter((c) => (cat === 'all' || c.cat === cat) && (!c.region || c.region === region || ql) && (!ql || (c.n[LOCALE] || c.n.en).toLowerCase().includes(ql) || c.n.en.toLowerCase().includes(ql)));
    list.replaceChildren(...items.map((c) => h('button', { type: 'button', class: 'hp-cat-item', onclick: () => add(c.id) },
      h('span', { class: 'hp-swatch', style: `aspect-ratio:${c.w}/${c.d}` + (c.shape === 'round' ? ';border-radius:50%' : '') }),
      h('span', { class: 'hp-cat-name' }, c.n[LOCALE] || c.n.en), h('small', {}, `${fmt(c.w, plan.units, true)} × ${fmt(c.d, plan.units, true)}`))));
  };
  fill();
  return h('div', {},
    h('input', { type: 'search', class: 'hp-search', placeholder: T.search, value: q, oninput: (e) => { q = e.target.value; fill(); } }),
    h('div', { class: 'hp-pills' }, ['all', ...CATEGORIES].map((c) => h('button', { type: 'button', 'aria-pressed': cat === c, onclick: (e) => { cat = c; e.target.parentNode.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b === e.target)); fill(); } }, c === 'all' ? T.all : T.cats[c]))),
    select(T.region, region, [['EU', 'EU'], ['US', 'US'], ['UK', 'UK']], (v) => { region = v; store.set('hp.region', v); fill(); }),
    list);
}

function openingRows(kind) {
  const arr = plan[kind];
  return arr.map((o, k) => h('fieldset', { class: 'hp-open' },
    h('legend', {}, `${kind === 'doors' ? '🚪' : '🪟'} ${k + 1}`),
    h('div', { class: 'hp-row' },
      select(T.wall, o.wall, WALLS.map((w) => [w, T.walls[w]]), (v) => change(() => { o.wall = v; o.offset = Math.min(o.offset, wallLength(v, plan.room) - o.width); })),
      lenField(T.offset, o.offset, (c) => { o.offset = Math.max(0, Math.min(c, wallLength(o.wall, plan.room) - o.width)); }),
      lenField(T.width, o.width, (c) => { o.width = Math.max(30, Math.min(c, wallLength(o.wall, plan.room))); })),
    kind === 'doors' ? h('div', { class: 'hp-row' },
      select(T.swing, o.swing, [['in', T.swingIn], ['out', T.swingOut], ['none', T.swingNone]], (v) => change(() => { o.swing = v; })),
      select(T.hinge, o.hinge, [['start', T.hingeStart], ['end', T.hingeEnd]], (v) => change(() => { o.hinge = v; }))) : null,
    h('button', { type: 'button', class: 'linkish danger', onclick: () => change(() => { arr.splice(k, 1); }) }, T.del)));
}

function roomPanel() {
  return h('div', {},
    h('div', { class: 'hp-row' }, lenField(T.width, plan.room.w, (c) => { plan.room.w = Math.max(100, Math.min(3000, c)); }), lenField(T.length, plan.room.l, (c) => { plan.room.l = Math.max(100, Math.min(3000, c)); })),
    h('div', { class: 'hp-row' },
      select(T.units, plan.units, [['metric', T.metric], ['imperial', T.imperial]], (v) => change(() => { plan.units = v; })),
      select(T.path, plan.path, [[60, T.path60], [90, T.path90]], (v) => change(() => { plan.path = +v; }))),
    h('h4', {}, T.doors), ...openingRows('doors'),
    h('button', { type: 'button', class: 'hp-add', onclick: () => change(() => { plan.doors.push({ wall: 'bottom', offset: 20, width: 80, swing: 'in', hinge: 'start' }); }) }, '+ ', T.addDoor),
    h('h4', {}, T.windows), ...openingRows('windows'),
    h('button', { type: 'button', class: 'hp-add', onclick: () => change(() => { plan.windows.push({ wall: 'top', offset: 40, width: 120 }); }) }, '+ ', T.addWindow),
    h('h4', {}, T.templates),
    h('div', { class: 'hp-tpls' }, Object.keys(TEMPLATES).map((k) => h('button', { type: 'button', onclick: () => loadTemplate(k) }, T.tpl[k]))));
}

function plansPanel() {
  const all = store.get(PLANS, {});
  const rows = Object.entries(all).sort((a, b) => b[1].updated - a[1].updated);
  const fileInput = h('input', { type: 'file', accept: '.json,application/json', hidden: true, onchange: async (e) => { const f = e.target.files[0]; if (!f) return; try { const p = sanitize(JSON.parse(await f.text())); snapshotBefore(); plan = p; sel = -1; persist(); fit(); renderAll(); } catch { toast('✕'); } } });
  return h('div', {},
    field(T.planName, plan.name, (v) => change(() => { plan.name = v.slice(0, 80); })),
    h('div', { class: 'hp-row hp-actions' },
      h('button', { type: 'button', onclick: savePlan }, T.save),
      h('button', { type: 'button', onclick: () => { if (confirm(T.confirmNew)) { savePlan(true); snapshotBefore(); plan = newPlan({ units: plan.units }); sel = -1; persist(); fit(); renderAll(); } } }, T.newPlan)),
    h('button', { type: 'button', class: 'linkish', onclick: () => fileInput.click() }, T.importJson), fileInput,
    h('h4', {}, T.saved),
    rows.length ? h('ul', { class: 'hp-saved' }, rows.map(([id, r]) => h('li', {},
      h('button', { type: 'button', onclick: () => { snapshotBefore(); plan = sanitize(r.plan); plan.id = id; sel = -1; persist(); fit(); renderAll(); } }, r.name || T.untitled),
      h('small', {}, new Date(r.updated).toLocaleDateString(LOCALE)),
      h('button', { type: 'button', class: 'hp-x', 'aria-label': T.del, onclick: () => { if (confirm(T.confirmDel)) { delete all[id]; store.set(PLANS, all); renderSide(); } } }, '×')))) : h('p', { class: 'muted' }, T.none));
}

function savePlan(silent) {
  const all = store.get(PLANS, {});
  plan.id = plan.id || `p${Date.now().toString(36)}`;
  all[plan.id] = { name: plan.name || T.untitled, updated: Date.now(), plan };
  store.set(PLANS, all); store.set(KEY, plan);
  if (silent !== true) { toast(T.savedToast); renderSide(); track('hp_save'); }
}

// ---------- actions ----------
function freeSpot(t) {
  const c = byId[t]; const { room } = plan;
  for (let r = 0; r < 12; r++) for (let a = 0; a < 8; a++) {
    const cx = room.w / 2 + Math.cos(a * Math.PI / 4) * r * 25, cy = room.l / 2 + Math.sin(a * Math.PI / 4) * r * 25;
    const it = { t, cx, cy, rot: 0 }; const b = aabb(it);
    if (b.x < 0 || b.y < 0 || b.x + b.w > room.w || b.y + b.h > room.l) continue;
    if (c.floor || !plan.items.some((o) => !def(o).floor && overlapsBox(b, aabb(o)))) return { cx: Math.round(cx), cy: Math.round(cy) };
  }
  return { cx: Math.round(room.w / 2), cy: Math.round(room.l / 2) };
}
const overlapsBox = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
function add(t) { change(() => { plan.items.push({ t, ...freeSpot(t), rot: 0 }); sel = plan.items.length - 1; }); track('hp_add', { item: t }); }
function rotate() { if (sel < 0) return; change(() => { const it = plan.items[sel]; it.rot = ((it.rot || 0) + 90) % 360; }); }
function duplicate() { if (sel < 0) return; change(() => { const it = { ...plan.items[sel] }; it.cx += 20; it.cy += 20; plan.items.push(it); sel = plan.items.length - 1; }); }
function remove() { if (sel < 0) return; change(() => { plan.items.splice(sel, 1); sel = -1; }); }
function loadTemplate(k) { snapshotBefore(); plan = sanitize(JSON.parse(JSON.stringify(TEMPLATES[k]))); plan.name = T.tpl[k]; plan.units = store.get('hp.units', plan.units); sel = -1; persist(); fit(); renderAll(); track('hp_template', { template: k }); }

// ---------- pointer interaction ----------
const pointers = new Map();
let drag = null, pan = null, pinch = null;
svg.addEventListener('pointerdown', (ev) => {
  svg.setPointerCapture(ev.pointerId);
  pointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
  exportMenu.hidden = true;
  if (pointers.size === 2) { const [a, b] = [...pointers.values()]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), s: view.s }; drag = null; pan = null; return; }
  const g = ev.target.closest('.item');
  if (g) {
    sel = +g.dataset.i; const it = plan.items[sel]; const p = toRoom(ev);
    drag = { dx: p.x - it.cx, dy: p.y - it.cy, moved: false, before: JSON.stringify(plan) };
    render();
  } else { pan = { x: ev.clientX, y: ev.clientY, vx: view.x, vy: view.y, moved: false }; }
});
svg.addEventListener('pointermove', (ev) => {
  if (!pointers.has(ev.pointerId)) return;
  pointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
  if (pinch && pointers.size === 2) { const [a, b] = [...pointers.values()]; zoomAt((a.x + b.x) / 2, (a.y + b.y) / 2, (pinch.s * Math.hypot(a.x - b.x, a.y - b.y) / pinch.d) / view.s); return; }
  if (drag && sel >= 0) {
    const p = toRoom(ev); const it = plan.items[sel];
    let cx = p.x - drag.dx, cy = p.y - drag.dy;
    const snap = snapPos(it, cx, cy); it.cx = snap.cx; it.cy = snap.cy; drag.moved = true;
    render();
  } else if (pan) {
    const dx = (ev.clientX - pan.x) / view.s, dy = (ev.clientY - pan.y) / view.s;
    if (Math.abs(dx) + Math.abs(dy) > 2) pan.moved = true;
    view.x = pan.vx - dx; view.y = pan.vy - dy; applyView();
  }
});
const endPointer = (ev) => {
  pointers.delete(ev.pointerId);
  if (pointers.size < 2) pinch = null;
  if (drag) { if (drag.moved) { hist.past.push(drag.before); hist.future = []; persist(); track('hp_move'); } drag = null; render(); }
  if (pan) { if (!pan.moved && sel >= 0) { sel = -1; render(); } pan = null; }
};
svg.addEventListener('pointerup', endPointer);
svg.addEventListener('pointercancel', endPointer);
svg.addEventListener('wheel', (ev) => { ev.preventDefault(); zoomAt(ev.clientX, ev.clientY, ev.deltaY < 0 ? 1.12 : 1 / 1.12); }, { passive: false });
function zoomAt(cx, cy, k) {
  const r = svg.getBoundingClientRect();
  const ns = Math.min(8, Math.max(0.15, view.s * k)); const kk = ns / view.s;
  const px = view.x + (cx - r.left) / view.s, py = view.y + (cy - r.top) / view.s;
  view.x = px - (px - view.x) / kk; view.y = py - (py - view.y) / kk; view.s = ns; applyView();
}

function snapPos(it, cx, cy) {
  const b0 = aabb({ ...it, cx, cy }); const { room } = plan;
  const tol = Math.max(4, 10 / view.s);
  let x = b0.x, y = b0.y;
  const cand = (v, targets) => { let best = v, bd = tol; targets.forEach((t) => { const d = Math.abs(v - t); if (d < bd) { bd = d; best = t; } }); return best; };
  const others = plan.items.filter((o, i) => i !== sel && !def(o).floor).map(aabb);
  const xs = [0, room.w - b0.w, ...others.flatMap((o) => [o.x - b0.w, o.x + o.w, o.x, o.x + o.w - b0.w])];
  const ys = [0, room.l - b0.h, ...others.flatMap((o) => [o.y - b0.h, o.y + o.h, o.y, o.y + o.h - b0.h])];
  const sx = cand(x, xs), sy = cand(y, ys);
  x = sx !== x ? sx : Math.round(x / 5) * 5; y = sy !== y ? sy : Math.round(y / 5) * 5;
  return { cx: x + b0.w / 2, cy: y + b0.h / 2 };
}

document.addEventListener('keydown', (ev) => {
  if (ev.target.closest('input,select,textarea')) return;
  const mod = ev.ctrlKey || ev.metaKey;
  if (mod && ev.key.toLowerCase() === 'z') { ev.preventDefault(); ev.shiftKey ? redo() : undo(); return; }
  if (mod && ev.key.toLowerCase() === 'y') { ev.preventDefault(); redo(); return; }
  if (sel < 0) return;
  if (mod && ev.key.toLowerCase() === 'd') { ev.preventDefault(); duplicate(); return; }
  if (ev.key === 'r' || ev.key === 'R' || ev.key === 'к' || ev.key === 'К') { rotate(); return; }
  if (ev.key === 'Delete' || ev.key === 'Backspace') { ev.preventDefault(); remove(); return; }
  if (ev.key === 'Escape') { sel = -1; render(); return; }
  const step = ev.shiftKey ? 10 : 1; const mv = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[ev.key];
  if (mv) { ev.preventDefault(); change(() => { plan.items[sel].cx += mv[0]; plan.items[sel].cy += mv[1]; }); }
});
svg.addEventListener('focusin', (ev) => { const g = ev.target.closest?.('.item'); if (g && +g.dataset.i !== sel) { sel = +g.dataset.i; render(); svg.querySelector(`.item[data-i="${sel}"]`)?.focus(); } });

// ---------- export / share ----------
function exportSVGString() {
  const out = s('svg', { xmlns: NS, viewBox: `${-90} ${-90} ${plan.room.w + 180} ${plan.room.l + 160}`, width: Math.round((plan.room.w + 180) * 2), height: Math.round((plan.room.l + 160) * 2) });
  const prevSel = sel; sel = -1; result = analyze(plan); draw(out, { forExport: true }); sel = prevSel;
  out.prepend(s('style', {}, EXPORT_CSS));
  out.prepend(s('rect', { x: -90, y: -90, width: plan.room.w + 180, height: plan.room.l + 160, fill: '#fbf8f1' }));
  return new XMLSerializer().serializeToString(out);
}
const download = (blob, name) => { const a = h('a', { href: URL.createObjectURL(blob), download: name }); document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500); };
const fileBase = () => (plan.name || 'room-plan').replace(/[^\p{L}\p{N} _-]+/gu, '').trim().replace(/\s+/g, '-') || 'room-plan';
function exportSVG() { exportMenu.hidden = true; download(new Blob([exportSVGString()], { type: 'image/svg+xml' }), `${fileBase()}.svg`); track('hp_export', { format: 'svg' }); render(); }
function exportJSON() { exportMenu.hidden = true; const { id, ...p } = plan; download(new Blob([JSON.stringify(p, null, 1)], { type: 'application/json' }), `${fileBase()}.json`); track('hp_export', { format: 'json' }); }
function exportPNG() {
  exportMenu.hidden = true;
  const str = exportSVGString(); render();
  const img = new Image();
  img.onload = () => { const c = h('canvas', { width: img.width, height: img.height }); c.getContext('2d').drawImage(img, 0, 0); c.toBlob((b) => download(b, `${fileBase()}.png`), 'image/png'); };
  img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(str)}`;
  track('hp_export', { format: 'png' });
}
async function share() {
  const { id, ...p } = plan;
  const url = `${location.origin}${location.pathname}#p=${await encodePlan(p)}`;
  try { await navigator.clipboard.writeText(url); toast(T.copied); } catch { prompt(T.share, url); }
  history.replaceState(null, '', url); track('hp_share');
}

const EXPORT_CSS = `.wall{fill:#2b2a27}.floor{fill:#fffdf7}.grid-minor{stroke:#ece6d8;stroke-width:.4}.grid-major{stroke:#d9d0bd;stroke-width:.8}
.item .body{fill:#e9dfcc;stroke:#5a4d3a;stroke-width:1.2}.item.rug .body{fill:#efe6f3;stroke:#b9a6c6;stroke-dasharray:4 3}.item.err .body{stroke:#c0392b;stroke-width:2.2}
.detail{fill:#fffaf0;stroke:#5a4d3a;stroke-width:.8}.front{stroke:#b4532a;stroke-width:3}.label{font-family:system-ui,sans-serif;text-anchor:middle;fill:#2b2a27}
.window{fill:#cfe6f2}.window-line{stroke:#2c7fb8;stroke-width:1.5}.door-gap{fill:#fffdf7}.door-swing{fill:none;stroke:#7a6f5c;stroke-dasharray:3 3}.door-leaf{stroke:#2b2a27;stroke-width:2.5}
.zone{stroke-width:.8}.z-warn{stroke:#d98e04}.z-info{stroke:#3a7bd5}.z-ok{stroke:#3c9d5d}.hatch-warn{fill:#f2b43c;opacity:.5}.hatch-info{fill:#7aa7e8;opacity:.4}.hatch-ok{fill:#7cc496;opacity:.35}
.dim line{stroke:#5a4d3a;stroke-width:.8}.dim-text{font-family:system-ui,sans-serif;text-anchor:middle;fill:#5a4d3a}.walk{fill:#9ad1b0;opacity:.35}.legend{font-family:system-ui,sans-serif;fill:#2b2a27}.scale{stroke:#2b2a27;stroke-width:2}`;

// ---------- boot ----------
async function boot() {
  const tplKey = root.dataset.template;
  const fromHash = location.hash.startsWith('#p=') ? location.hash.slice(3) : null;
  if (fromHash) { try { plan = await decodePlan(fromHash); track('hp_open_shared'); } catch { plan = null; } }
  if (!plan && tplKey && TEMPLATES[tplKey]) { plan = sanitize(JSON.parse(JSON.stringify(TEMPLATES[tplKey]))); plan.name = T.tpl[tplKey]; }
  if (!plan) { const saved = store.get(KEY, null); plan = saved ? sanitize(saved) : null; if (saved?.id) plan.id = saved.id; }
  if (!plan) { plan = sanitize(JSON.parse(JSON.stringify(TEMPLATES.bedroom))); plan.name = T.tpl.bedroom; }
  if (!fromHash && !store.get(KEY, null) && LOCALE === 'en') plan.units = 'imperial';
  fit(); renderAll();
  new ResizeObserver(() => applyView()).observe(svg);
  root.classList.add('ready');
  window.__hp = { get plan() { return plan; }, analyze: () => analyze(plan) };
}
boot();
