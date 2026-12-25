// The mycelium cut (home) and the mycelium explorer: a generative model of hyphae under a forest floor.
// Groups: mycorrhizal (teal, linked to tree roots), saprotrophic (orange, in dead wood and litter), parasitic (violet, in a living host).
import { $, $$, reduce } from './core.js';
const COL = { myco: '#45B9AC', sapro: '#F17845', para: '#7C5CC4', roots: '#7A5232' };
function rnd(seed) { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
// a branching random walk; returns segments in growth order
function grow(ox, oy, { seed, len = 90, step = 6, dir = Math.PI / 2, spread = 1.2, branch = 0.05, max = 260, down = 1, lvl0 = 0, bounds }) {
  const r = rnd(seed); const segs = []; let tips = [];
  for (let i = 0; i < 3; i++) tips.push({ x: ox, y: oy, a: dir + (r() - 0.5) * spread, l: 0, lvl: lvl0, w: 2.2 });
  let t = 0;
  while (tips.length && segs.length < max * 6) {
    const nt = [];
    for (const p of tips) {
      p.a += (r() - 0.5) * 0.5; if (down) p.a += (Math.PI / 2 - p.a) * 0.04 * down;
      const nx = p.x + Math.cos(p.a) * step, ny = p.y + Math.sin(p.a) * step * 0.8;
      if (bounds && (ny < bounds.top || ny > bounds.bottom || nx < bounds.left || nx > bounds.right)) { p.l = 1e9; continue; }
      segs.push({ x1: p.x, y1: p.y, x2: nx, y2: ny, w: p.w, lvl: p.lvl, t: t });
      p.x = nx; p.y = ny; p.l++;
      if (r() < branch && p.lvl < 3) nt.push({ x: p.x, y: p.y, a: p.a + (r() < 0.5 ? -1 : 1) * (0.5 + r() * 0.8), l: 0, lvl: p.lvl + 1, w: p.w * 0.68 });
    }
    tips = tips.concat(nt).filter((p) => p.l < len * (1 - p.lvl * 0.22)); t++;
  }
  return segs;
}
function scene(W, H, groundY, nodes, seed = 11) {
  // nodes: [{x, y, k}] base points on the ground
  const b = { top: groundY + 2, bottom: H - 4, left: 4, right: W - 4 };
  const roots = []; const trees = [W * 0.12, W * 0.5, W * 0.9];
  trees.forEach((x, i) => roots.push(...grow(x, groundY, { seed: seed + i * 7, len: 34, step: 9, spread: 1.8, branch: 0.09, bounds: b, max: 60 }).map((s) => ({ ...s, w: s.w * 2.2 }))));
  const hy = { myco: [], sapro: [], para: [] };
  nodes.forEach((n, i) => {
    const opt = n.k === 'myco' ? { len: 70, branch: 0.08, spread: 2.6 } : n.k === 'sapro' ? { len: 52, branch: 0.1, spread: 3, down: 0.4 } : { len: 40, branch: 0.06, spread: 1.4 };
    hy[n.k].push(...grow(n.x, groundY + 2, { seed: seed * 31 + i * 101, step: 6, bounds: b, max: 160, ...opt }));
  });
  // mycorrhizal hyphae reach for root tips: short bridges between nearby points
  const tips = roots.filter((s) => s.lvl >= 1);
  const bridges = [];
  for (const s of hy.myco.filter((_, i) => i % 9 === 0)) { let best = null, bd = 60; for (const r of tips) { const d = Math.hypot(r.x2 - s.x2, r.y2 - s.y2); if (d < bd) { bd = d; best = r; } } if (best) bridges.push({ x1: s.x2, y1: s.y2, x2: best.x2, y2: best.y2, w: 0.7, lvl: 3, t: s.t + 4 }); }
  hy.myco.push(...bridges);
  return { roots, hy, trees, maxT: Math.max(...Object.values(hy).flat().map((s) => s.t), 1) };
}
function draw(x, sc, layers, prog, zoom = 1) {
  x.lineCap = 'round';
  const seg = (s, col, a) => { x.strokeStyle = col; x.globalAlpha = a; x.lineWidth = Math.max(0.35, s.w / Math.sqrt(zoom)); x.beginPath(); x.moveTo(s.x1, s.y1); x.lineTo(s.x2, s.y2); x.stroke(); };
  if (layers.roots !== false) for (const s of sc.roots) seg({ ...s, w: s.w * 0.55 }, COL.roots, 0.28);
  for (const k of ['myco', 'sapro', 'para']) {
    if (layers[k] === false) continue;
    for (const s of sc.hy[k]) { if (s.t > prog) continue; if (s.lvl >= 3 && zoom < 1.5) continue; seg(s, COL[k], s.lvl >= 2 ? 0.28 : 0.6); }
  }
  x.globalAlpha = 1;
}

export function initMycelium() {
  // ---------- home cut ----------
  const cut = $('[data-cut]');
  if (cut) {
    const cv = $('[data-cut-canvas]', cut); const x = cv.getContext('2d'); const dpr = Math.min(2, devicePixelRatio || 1); let sc, prog = 0, layers = {}, W, H, gy;
    const build = () => {
      W = cut.clientWidth; H = cut.clientHeight; cv.width = W * dpr; cv.height = H * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0); gy = H * 0.58;
      const nodes = $$('.node', cut).map((n) => ({ x: n.offsetLeft, k: n.dataset.eco }));
      sc = scene(W, H, gy, nodes);
    };
    const paint = () => { x.clearRect(0, 0, W, H); draw(x, sc, layers, prog); };
    const run = () => { prog += 2; paint(); if (prog < sc.maxT && !document.hidden) requestAnimationFrame(run); };
    build();
    if (reduce) { prog = 1e9; paint(); } else new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); run(); } }, { threshold: 0.3 }).observe(cut);
    addEventListener('resize', () => { build(); paint(); });
    cut.addEventListener('click', (e) => { const b = e.target.closest('[data-layer]'); if (!b) return; const on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on); layers[b.dataset.layer] = on; $$(`.node[data-eco="${b.dataset.layer}"]`, cut).forEach((n) => { n.style.opacity = on ? '' : '.35'; }); paint(); });
  }
  // ---------- explorer ----------
  const ex = $('[data-explorer]');
  if (ex) {
    const cv = $('canvas', ex); const x = cv.getContext('2d'); const dpr = Math.min(2, devicePixelRatio || 1);
    const groups = JSON.parse(ex.dataset.nodes); let W, H, sc, nodes = [], layers = {}, z = 1, ox = 0, oy = 0, hov = null; const R = () => Math.max(11, Math.min(26, W / (nodes.length * 2.3)));
    const imgs = new Map();
    const build = () => {
      W = ex.clientWidth; H = ex.clientHeight; cv.width = W * dpr; cv.height = H * dpr;
      const gy = H * 0.42; const span = { myco: [0.02, 0.37], sapro: [0.4, 0.68], para: [0.71, 0.98] };
      nodes = groups.flatMap(([k, list]) => list.slice(0, k === 'para' ? 3 : 4).map(([n, im, u], i) => ({ k, n, im, u, i, x: W * (span[k][0] + ((span[k][1] - span[k][0]) * (i + 0.5)) / list.length), y: gy })));
      sc = scene(W, H, gy, nodes, 23); sc.gy = gy;
      for (const n of nodes) if (!imgs.has(n.im)) { const i = new Image(); i.onload = paint; i.src = n.im; imgs.set(n.im, i); }
    };
    function paint() {
      x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, W, H);
      x.save(); x.translate(ox, oy); x.scale(z, z);
      const night = document.documentElement.dataset.theme === 'dark'; const ink = night ? '#E8F1E4' : '#183A32';
      x.fillStyle = night ? '#1B2F28' : '#F1F5ED'; x.fillRect(-W, -H, W * 3, sc.gy + H); x.fillStyle = night ? '#0C1612' : '#CFD9C6'; x.fillRect(-W, sc.gy, W * 3, H * 2);
      // trees and the log above ground
      x.fillStyle = '#7A5232'; for (const t of sc.trees) x.fillRect(t - 7, sc.gy - 140, 14, 140);
      x.fillStyle = 'rgba(69,185,172,.25)'; for (const t of sc.trees) { x.beginPath(); x.arc(t, sc.gy - 160, 52, 0, 7); x.fill(); }
      x.fillStyle = '#9B7350'; x.beginPath(); x.roundRect?.(W * 0.5, sc.gy - 22, W * 0.2, 22, 11); x.fill();
      x.strokeStyle = ink; x.globalAlpha = 0.4; x.lineWidth = 1.5 / z; x.beginPath(); x.moveTo(-W, sc.gy); x.lineTo(W * 2, sc.gy); x.stroke(); x.globalAlpha = 1;
      draw(x, sc, layers, 1e9, z);
      for (const n of nodes) {
        if (layers[n.k] === false) continue; const r = R(); const i = imgs.get(n.im);
        x.save(); x.beginPath(); x.arc(n.x, n.y - r - 4, r, 0, 7); x.closePath(); x.fillStyle = '#fff'; x.fill(); x.clip(); if (i?.complete && i.naturalWidth) x.drawImage(i, n.x - r, n.y - 2 * r - 4, 2 * r, 2 * r); x.restore();
        x.lineWidth = 3 / z; x.strokeStyle = COL[n.k]; x.beginPath(); x.arc(n.x, n.y - r - 4, r, 0, 7); x.stroke();
        if (n === hov || z >= 1.6) { x.font = `600 ${12 / Math.min(z, 1.6)}px Inter, system-ui, sans-serif`; x.fillStyle = '#183A32'; x.textAlign = 'center'; const tw = x.measureText(n.n).width; x.fillStyle = '#fff'; x.fillRect(n.x - tw / 2 - 6, n.y - 2 * r - 28, tw + 12, 20); x.fillStyle = '#183A32'; x.fillText(n.n, n.x, n.y - 2 * r - 13); }
      }
      x.restore();
    }
    new MutationObserver(paint).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    const clampZ = (v) => Math.max(0.7, Math.min(5, v));
    const zoomAt = (f, px, py) => { const nz = clampZ(z * f); ox = px - ((px - ox) * nz) / z; oy = py - ((py - oy) * nz) / z; z = nz; paint(); };
    ex.addEventListener('click', (e) => {
      const b = e.target.closest('[data-layer],[data-zoom]');
      if (b?.dataset.layer) { const on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on); layers[b.dataset.layer] = on; paint(); return; }
      if (b?.dataset.zoom) { const d = +b.dataset.zoom; if (!d) { z = 1; ox = oy = 0; paint(); } else zoomAt(d > 0 ? 1.4 : 1 / 1.4, W / 2, H / 2); return; }
    });
    let drag = null, moved = 0;
    cv.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY, ox, oy }; moved = 0; cv.setPointerCapture(e.pointerId); });
    cv.addEventListener('pointermove', (e) => { if (!drag) { const n = hit(e); cv.style.cursor = n ? 'pointer' : 'grab'; if (n !== hov) { hov = n; paint(); } return; } const dx = e.clientX - drag.x, dy = e.clientY - drag.y; moved = Math.max(moved, Math.abs(dx) + Math.abs(dy)); ox = drag.ox + dx; oy = drag.oy + dy; paint(); });
    cv.addEventListener('pointerup', (e) => { if (drag && moved < 5) { const n = hit(e); if (n) location.href = n.u; } drag = null; });
    cv.addEventListener('wheel', (e) => { e.preventDefault(); const b = cv.getBoundingClientRect(); zoomAt(e.deltaY < 0 ? 1.15 : 1 / 1.15, e.clientX - b.left, e.clientY - b.top); }, { passive: false });
    function hit(e) { const b = cv.getBoundingClientRect(); const wx = (e.clientX - b.left - ox) / z, wy = (e.clientY - b.top - oy) / z; return nodes.find((n) => layers[n.k] !== false && Math.hypot(n.x - wx, n.y - R() - 4 - wy) < R() + 4); }
    build(); paint(); addEventListener('resize', () => { build(); paint(); });
  }
}
