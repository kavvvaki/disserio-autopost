// Top-of-page tools: three checked layouts for the visitor's room, and "Will it fit?".
import { standardRoom } from './solver.js';
import { threeLayouts, unpack } from './variants.js';
import { planSVG } from './mini.js';
import { layoutCardHTML } from './layhtml.js';
import { throughDoor, aroundCorner, standUp, PRESETS } from './fitcheck.js';
import { fitText } from './fittext.js';
import { CATALOG } from './catalog.js';
import { parseLen } from './engine.js';

const IDS = CATALOG.map((c) => c.id);
const fill = (s, v) => String(s).replace(/\{(\w+)\}/g, (m, k) => (v[k] != null ? v[k] : m));

export function initTools({ cfg, open, track }) {
  const V = cfg.v2; if (!V) return;
  layouts(cfg, V, open, track);
  fitTool(cfg, V, track);
}

// ---------- layouts ----------
const PNG_CSS = '.m-floor{fill:#FBFAF7}.m-wall{stroke:#26302A;stroke-width:12}.m-gap{stroke:#FBFAF7;stroke-width:15}.m-leaf{stroke:#26302A;stroke-width:3}.m-swing{fill:none;stroke:#26302A;stroke-width:1.5;stroke-dasharray:5 5}.m-window{stroke:#7FA6BF;stroke-width:9}.m-zone.ok{fill:#7E9B84;fill-opacity:.24}.m-zone.bad{fill:#C46F4E;fill-opacity:.38}.m-item{fill:#E8DCC6;stroke:#26302A;stroke-width:1.6}.m-item.floor{fill:none;stroke-dasharray:6 5;stroke-opacity:.5}.m-item.hit{fill:#EBC3B1}.m-label{fill:#26302A;font-family:Onest,system-ui,sans-serif}';

function layouts(cfg, V, open, track) {
  const form = document.querySelector('form[data-lay]'); const box = document.querySelector('[data-lay-cards]');
  if (!form || !box || !cfg.lay) return;
  const msg = document.querySelector('[data-lay-msg]'); const sizeEl = document.querySelector('[data-lay-size]');
  const Y = V.lay, M = V.meta, units = cfg.lay.units, imp = units === 'imperial';
  const path = cfg.path || (imp ? '24″' : '60 cm');
  const toCm = (u, v) => (u === 'imperial' ? Math.round(v * 30.48) : v);
  let state = { type: cfg.lay.type, w: toCm(units, cfg.lay.w), l: toCm(units, cfg.lay.l), list: cfg.lay.v.map((p) => unpack(p, IDS)) };
  const base = () => standardRoom(state.w, state.l, units);
  const num = (v) => { const s = String(Math.round(v * 100) / 100); return M.dec === ',' ? s.replace('.', ',') : s; };
  const ft = (cm) => num(Math.round((cm / 30.48) * 10) / 10);
  const sizeText = () => (imp ? `${ft(state.w)} × ${ft(state.l)} ${M.ft}` : `${num(state.w / 100)} × ${num(state.l / 100)} ${M.m}`);
  const areaText = () => (imp ? `${Math.round((state.w / 30.48) * (state.l / 30.48))} ${M.sq}` : `${num(Math.round((state.w * state.l) / 1000) / 10)} ${M.sqm}`);
  const parse = (raw) => {
    const t = String(raw).trim().replace(',', '.'); if (!t) return NaN;
    if (imp) { const c = parseLen(/^\d+(\.\d+)?$/.test(t) ? `${t}'` : t, 'imperial'); return c; }
    const n = Number(t); if (!Number.isFinite(n)) return parseLen(t, 'metric');
    return n < 20 ? n * 100 : n; // 3.4 → m, 340 → cm
  };
  const draw = () => {
    const b = base();
    box.innerHTML = state.list.map((lay, i) => layoutCardHTML({ ...b, items: lay.items }, lay, i, { Y, names: cfg.items, path, type: state.type })).join('');
    msg.innerHTML = state.list.length ? (state.list.length < 3 ? `<p class="lay-msg">${fill(Y.fewer, { n: state.list.length })}</p>` : '') : `<p class="lay-msg bad">${Y.none}</p>`;
    sizeEl.textContent = `${V.types[state.type]} · ${sizeText()} · ${areaText()}`;
  };
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const w = parse(form.w.value), l = parse(form.l.value), type = form.type.value;
    const okRange = (v) => v >= 150 && v <= 1500;
    form.w.setCustomValidity(okRange(w) ? '' : '1.5–15 m'); form.l.setCustomValidity(okRange(l) ? '' : '1.5–15 m');
    if (!okRange(w) || !okRange(l)) { form.reportValidity(); return; }
    box.classList.add('busy');
    setTimeout(() => {
      const snap = (v) => (imp ? Math.round(v) : Math.round(v / 5) * 5);
      state = { type, w: snap(w), l: snap(l), list: [] };
      state.list = threeLayouts(base(), type);
      draw(); box.classList.remove('busy'); box.scrollLeft = 0;
      track('rt_layouts', { type, n: state.list.length });
    }, 30);
  });
  form.type.addEventListener('change', () => form.requestSubmit());
  box.addEventListener('click', (e) => {
    const o = e.target.closest('[data-open]'), p = e.target.closest('[data-png]');
    if (o) { const lay = state.list[+o.dataset.open]; open({ ...base(), items: lay.items.map((it) => ({ ...it })), name: V.types[state.type] }); track('rt_layout_open', { type: state.type }); }
    if (p) { const i = +p.dataset.png; png({ ...base(), items: state.list[i].items }, `roomtrace-${state.type}-${state.w}x${state.l}-${i + 1}.png`); track('rt_layout_png', { type: state.type }); }
  });
  function png(plan, name) {
    const svg = planSVG(plan, { names: cfg.items }).replace('<svg ', '<svg width="1200" ').replace('>', `><style>${PNG_CSS}</style>`);
    const vb = svg.match(/viewBox="([-\d.]+) ([-\d.]+) ([\d.]+) ([\d.]+)"/); const W = 1200, H = Math.round((W * +vb[4]) / +vb[3]);
    const img = new Image(); img.onload = () => {
      const c = document.createElement('canvas'); c.width = W; c.height = H + 60; const g = c.getContext('2d');
      g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, W, H);
      g.fillStyle = '#5F6B63'; g.font = '22px Onest, system-ui, sans-serif'; g.fillText(`${V.types[state.type]} · ${sizeText()} · planner.disserio.com`, 24, H + 38);
      c.toBlob((b) => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }, 'image/png');
    };
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  }
}

// ---------- will it fit ----------
function fitTool(cfg, V, track) {
  const boxEl = document.querySelector('.fit-box'); if (!boxEl) return;
  const F = V.fit; const imp = boxEl.dataset.units === 'imperial';
  const u = imp ? 'in' : V.meta.cm; const cv = (cm) => (imp ? Math.round(cm / 2.54) : Math.round(cm));
  const toCm = (v) => { const n = Number(String(v).trim().replace(',', '.')); return Number.isFinite(n) && n > 0 ? (imp ? n * 2.54 : n) : NaN; };
  const tabs = [...boxEl.querySelectorAll('[role=tab]')];
  const select = (t) => { tabs.forEach((x) => { const on = x === t; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; document.getElementById(x.getAttribute('aria-controls')).hidden = !on; }); };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => { select(t); track('rt_fit_tab', { tab: t.id }); });
    t.addEventListener('keydown', (e) => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!d) return; const n = tabs[(i + d + tabs.length) % tabs.length]; select(n); n.focus(); e.preventDefault(); });
  });
  boxEl.querySelectorAll('form[data-fit]').forEach((f) => {
    const kind = f.dataset.fit; const res = f.querySelector('.fit-res');
    const run = (user) => {
      const dims = ['w', 'd', 'h'].map((k) => toCm(f[k].value));
      if (dims.some((x) => !(x > 0))) return;
      let out;
      if (kind === 'door') { const dw = toCm(f.dw.value), dh = toCm(f.dh.value); if (!(dw > 0 && dh > 0)) return; out = fitText.door(F, throughDoor(dims, { w: dw, h: dh }), u, cv); }
      if (kind === 'corner') { const a = toCm(f.a.value), b = toCm(f.b.value), h = toCm(f.ch.value); if (!(a > 0 && b > 0 && h > 0)) return; out = fitText.corner(F, aroundCorner(dims, { a, b, h }), u, cv); }
      if (kind === 'stand') { const c = toCm(f.ceil.value); if (!(c > 0)) return; const n = toCm(f.niche.value); out = fitText.stand(F, standUp({ w: dims[0], d: dims[1], h: dims[2] }, { ceiling: c, niche: n > 0 ? n : 0 }), u, cv, c); }
      res.className = `fit-res ${out.cls}`; res.innerHTML = out.html;
      if (user) track('rt_fit_check', { kind, ok: out.cls === 'ok' });
    };
    f.preset.addEventListener('change', () => { const p = PRESETS.find((x) => x[0] === f.preset.value); if (p) { ['w', 'd', 'h'].forEach((k, i) => { f[k].value = cv(p[1][i]); }); run(true); } });
    ['w', 'd', 'h'].forEach((k) => f[k].addEventListener('input', () => { f.preset.value = 'custom'; }));
    let t; f.addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => run(false), 250); });
    f.addEventListener('submit', (e) => { e.preventDefault(); run(true); });
  });
}
