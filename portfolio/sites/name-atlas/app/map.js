// World map (Natural Earth 110m, Equal Earth, pre-projected). Choropleth of notable bearers by citizenship
// (Wikidata) or official-register countries. Zoom with wheel, pinch, buttons and keyboard; pan by drag.
import { $, $$, esc, fill, U, C, nf, geo, record, regionName, disp } from './core.js';

const RAMP = ['#30409E', '#394FD6', '#6D5FE0', '#8A70E8', '#D7ED73'];
const REG = { us: 'US', no: 'NO', fr: 'FR', ie: 'IE' };
export async function mountMap(el, { k, mini = false, light = false, list = null, layer = 'b', onCountry } = {}) {
  const G = await geo().catch(() => null); if (!G) { el.innerHTML = `<p class="muted">${esc(U.common.error)}</p>`; return null; }
  el.innerHTML = `<svg viewBox="0 0 ${G.w} ${G.h}" role="img"><g class="vp">${Object.entries(G.c).map(([iso, c]) => `<path class="cty" data-iso="${iso}" d="${c.d}"/>`).join('')}</g></svg>${mini ? '' : `<div class="mctl"><button type="button" data-z="1" aria-label="${esc(U.map.zoomIn)}"><svg class="i" viewBox="0 0 24 24"><path d="M12 6v12M6 12h12"/></svg></button><button type="button" data-z="-1" aria-label="${esc(U.map.zoomOut)}"><svg class="i" viewBox="0 0 24 24"><path d="M6 12h12"/></svg></button><button type="button" data-z="0" aria-label="${esc(U.map.reset)}"><svg class="i" viewBox="0 0 24 24"><path d="M5 12a7 7 0 1 0 2-5M5 4v4h4"/></svg></button></div>`}`;
  const svg = $('svg', el), vp = $('.vp', svg); const paths = new Map($$('path', svg).map((p) => [p.dataset.iso, p]));
  let view = { x: 0, y: 0, s: 1 };
  const apply = () => { vp.setAttribute('transform', `translate(${view.x} ${view.y}) scale(${view.s})`); vp.style.strokeWidth = 0.5 / view.s; };
  const zoomAt = (f, cx = G.w / 2, cy = G.h / 2) => { const s = Math.max(1, Math.min(12, view.s * f)); const k2 = s / view.s; view.x = cx - (cx - view.x) * k2; view.y = cy - (cy - view.y) * k2; view.s = s; if (s === 1) view.x = view.y = 0; apply(); };
  let tip = null;
  const state = { rec: null, layer, vals: {} };
  const paint = () => {
    const v = state.vals; const max = Math.max(1, ...Object.values(v));
    for (const [iso, p] of paths) {
      const n = v[iso] || 0; p.classList.toggle('on', n > 0);
      if (!n) { p.style.fill = ''; continue; }
      const t = Math.log1p(n) / Math.log1p(max); p.style.fill = RAMP[Math.min(RAMP.length - 1, Math.floor(t * (RAMP.length - 0.01)))];
    }
    if (list) {
      const rows = Object.entries(v).sort((a, b) => b[1] - a[1]).slice(0, 15);
      list.innerHTML = rows.length ? rows.map(([iso, n]) => `<li data-iso="${iso}"><span>${esc(regionName(iso))}</span><b>${state.layer === 'p' ? esc(U.map.reg) : nf.format(n)}</b></li>`).join('') : `<li>${esc(fill(U.map.none, { name: state.rec ? disp(state.rec) : '' }))}</li>`;
    }
  };
  const show = async (key, lay = state.layer) => {
    state.layer = lay; const r = key ? await record(key) : state.rec; if (!r) return; state.rec = r;
    state.vals = lay === 'p' ? Object.fromEntries(Object.keys(r.pop || {}).map((cc) => [REG[cc], 1])) : (r.b?.c || {});
    paint();
  };
  if (k) await show(k);
  if (!mini) {
    $$('[data-z]', el).forEach((b) => b.addEventListener('click', () => { const z = +b.dataset.z; if (z === 0) { view = { x: 0, y: 0, s: 1 }; apply(); } else zoomAt(z > 0 ? 1.6 : 1 / 1.6); }));
    svg.addEventListener('wheel', (e) => { e.preventDefault(); const r = svg.getBoundingClientRect(); zoomAt(e.deltaY < 0 ? 1.25 : 0.8, ((e.clientX - r.left) / r.width) * G.w, ((e.clientY - r.top) / r.height) * G.h); }, { passive: false });
    const pts = new Map(); let last = null, pinch = 0;
    el.addEventListener('pointerdown', (e) => { pts.set(e.pointerId, e); el.setPointerCapture(e.pointerId); last = { x: e.clientX, y: e.clientY }; });
    el.addEventListener('pointermove', (e) => {
      if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, e); const r = svg.getBoundingClientRect(); const sc = G.w / r.width;
      if (pts.size === 2) { const [a, b] = [...pts.values()]; const d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY); if (pinch) zoomAt(d / pinch, ((a.clientX + b.clientX) / 2 - r.left) * sc, ((a.clientY + b.clientY) / 2 - r.top) * sc); pinch = d; return; }
      if (last && view.s > 1) { view.x += (e.clientX - last.x) * sc; view.y += (e.clientY - last.y) * sc; apply(); } last = { x: e.clientX, y: e.clientY };
    });
    const up = (e) => { pts.delete(e.pointerId); pinch = 0; if (!pts.size) last = null; };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    el.tabIndex = 0; el.addEventListener('keydown', (e) => { const m = { '+': () => zoomAt(1.4), '=': () => zoomAt(1.4), '-': () => zoomAt(1 / 1.4), ArrowLeft: () => { view.x += 30; }, ArrowRight: () => { view.x -= 30; }, ArrowUp: () => { view.y += 30; }, ArrowDown: () => { view.y -= 30; } }[e.key]; if (m) { e.preventDefault(); m(); apply(); } });
  }
  // tooltip
  el.style.position = 'relative';
  el.addEventListener('pointerover', (e) => {
    const p = e.target.closest('.cty'); if (!p) return; const n = state.vals[p.dataset.iso] || 0;
    tip ||= Object.assign(document.createElement('div'), { className: 'mtip' }); el.append(tip);
    tip.innerHTML = `<b>${esc(regionName(p.dataset.iso))}</b>${n ? (state.layer === 'p' ? esc(U.map.reg) : esc(fill(U.map.people, { n: nf.format(n) }))) : '—'}`;
  });
  el.addEventListener('pointermove', (e) => { if (!tip) return; const r = el.getBoundingClientRect(); const x = e.clientX - r.left, y = e.clientY - r.top; tip.style.left = `${Math.min(r.width - 160, x + 12)}px`; tip.style.top = `${y + 14}px`; });
  el.addEventListener('pointerleave', () => { tip?.remove(); tip = null; });
  el.addEventListener('click', (e) => { const p = e.target.closest('.cty.on'); if (p && onCountry) onCountry(p.dataset.iso, state); });
  return { show, state };
}
