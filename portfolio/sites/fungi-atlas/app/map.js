// A small slippy map: GBIF base map tiles with GBIF occurrence density on top. Drag, wheel or buttons to zoom.
import { $, $$, C, esc } from './core.js';
const TILE = 256;
const base = (z, x, y) => `https://tile.gbif.org/3857/omt/${z}/${x}/${y}@2x.png?style=gbif-light`;
const dens = (z, x, y, k) => `https://api.gbif.org/v2/map/occurrence/density/${z}/${x}/${y}@2x.png?taxonKey=${k}${+k === 5 ? "&style=classic.point" : `&bin=hex&hexPerTile=${z < 3 ? 60 : 40}&style=green.poly`}`;
function mount(el) {
  if (el._map) return el._map;
  el.innerHTML = ''; el.style.touchAction = 'none'; el.style.cursor = 'grab';
  const layer = document.createElement('div'); layer.style.cssText = 'position:absolute;inset:0;overflow:hidden'; el.appendChild(layer);
  const M = C.map || { zin: '+', zout: '−' };
  const ctr = document.createElement('div'); ctr.style.cssText = 'position:absolute;inset-inline-end:10px;top:10px;display:grid;gap:6px;z-index:2';
  ctr.innerHTML = `<button class="btn ghost small" type="button" data-zz="1" aria-label="${esc(M.zin)}">+</button><button class="btn ghost small" type="button" data-zz="-1" aria-label="${esc(M.zout)}">−</button>`; el.appendChild(ctr);
  let z = +el.dataset.z || 1, key = el.dataset.key || 5; const W = () => el.clientWidth, H = () => el.clientHeight;
  let cx = (TILE * 2 ** z) / 2, cy = (TILE * 2 ** z) / 2 * 0.82; // world pixel at centre, a little north of the equator
  const cache = new Map();
  function render() {
    const n = 2 ** z, w = W(), h = H(); const x0 = Math.floor((cx - w / 2) / TILE), x1 = Math.floor((cx + w / 2) / TILE), y0 = Math.max(0, Math.floor((cy - h / 2) / TILE)), y1 = Math.min(n - 1, Math.floor((cy + h / 2) / TILE));
    const want = new Set();
    for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) {
      const wx = ((tx % n) + n) % n; const id = `${z}/${tx}/${ty}/${key}`; want.add(id);
      let t = cache.get(id); if (!t) { t = document.createElement('div'); t.style.cssText = `position:absolute;width:${TILE}px;height:${TILE}px`; t.innerHTML = `<img src="${base(z, wx, ty)}" alt="" width="256" height="256" draggable="false" style="position:absolute;inset:0;width:100%;height:100%"><img src="${dens(z, wx, ty, key)}" alt="" width="256" height="256" draggable="false" style="position:absolute;inset:0;width:100%;height:100%" onerror="this.remove()">`; cache.set(id, t); layer.appendChild(t); }
      t.style.transform = `translate(${Math.round(tx * TILE - cx + w / 2)}px,${Math.round(ty * TILE - cy + h / 2)}px)`;
    }
    for (const [id, t] of cache) if (!want.has(id)) { t.remove(); cache.delete(id); }
  }
  const zoom = (d, px = W() / 2, py = H() / 2) => { const nz = Math.max(0, Math.min(7, z + d)); if (nz === z) return; const f = 2 ** (nz - z); cx = (cx - W() / 2 + px) * f - px + W() / 2; cy = (cy - H() / 2 + py) * f - py + H() / 2; z = nz; render(); };
  let drag = null;
  el.addEventListener('pointerdown', (e) => { if (e.target.closest('button')) return; drag = { x: e.clientX, y: e.clientY, cx, cy }; el.setPointerCapture(e.pointerId); el.style.cursor = 'grabbing'; });
  el.addEventListener('pointermove', (e) => { if (!drag) return; cx = drag.cx - (e.clientX - drag.x); cy = Math.max(0, Math.min(TILE * 2 ** z, drag.cy - (e.clientY - drag.y))); render(); });
  el.addEventListener('pointerup', () => { drag = null; el.style.cursor = 'grab'; });
  el.addEventListener('wheel', (e) => { e.preventDefault(); const b = el.getBoundingClientRect(); zoom(e.deltaY < 0 ? 1 : -1, e.clientX - b.left, e.clientY - b.top); }, { passive: false });
  el.addEventListener('dblclick', (e) => { const b = el.getBoundingClientRect(); zoom(1, e.clientX - b.left, e.clientY - b.top); });
  ctr.addEventListener('click', (e) => { const b = e.target.closest('[data-zz]'); if (b) zoom(+b.dataset.zz); });
  addEventListener('resize', render);
  render();
  return (el._map = { setKey(k) { key = k; for (const t of cache.values()) t.remove(); cache.clear(); render(); } });
}
export function initMaps() {
  $$('[data-map]').forEach((el) => {
    const load = $('[data-map-load]', el);
    if (load) load.addEventListener('click', () => mount(el)); else mount(el);
  });
  const pick = $('[data-map-pick]'); const open = $('[data-map-open]');
  if (pick) {
    const full = $('[data-map][data-full]'); const P = new URLSearchParams(location.search);
    if (P.get('k') && $(`option[value="${CSS.escape(P.get('k'))}"]`, pick)) pick.value = P.get('k');
    const go = () => { const m = mount(full); m.setKey(pick.value); const o = pick.selectedOptions[0]; open.hidden = !o.dataset.u; if (o.dataset.u) open.href = o.dataset.u; history.replaceState(null, '', pick.value === '5' ? location.pathname : `?k=${pick.value}`); };
    pick.addEventListener('change', go); if (pick.value !== '5') go();
  }
}
