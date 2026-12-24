// Name network: force layout of a name, its Wikidata variants (solid) and confusable names (dashed).
// Click a node to recentre on it, double-click to open its profile. Simulation stops when it settles.
import { $, esc, fill, U, C, record, disp, nameUrl } from './core.js';

export async function mountGraph(el, k, { mini = false, onCenter } = {}) {
  el.innerHTML = `<svg aria-label="${esc(U.network.h1)}"><g class="edges"></g><g class="nodes"></g></svg>`;
  const svg = $('svg', el); const gE = $('.edges', svg), gN = $('.nodes', svg);
  let nodes = [], edges = [], raf = 0, center = null;
  const W = () => el.clientWidth, H = () => el.clientHeight;
  const load = async (key) => {
    const c = await record(key); if (!c) return;
    center = c; onCenter?.(c);
    const ring = [...(c.var || []).map((v) => [v, 'v']), ...(c.dif || []).map((v) => [v, 'd'])].slice(0, mini ? 12 : 28);
    const recs = await Promise.all(ring.map(([v, t]) => record(v).then((r) => r && { r, t })));
    const prev = new Map(nodes.map((n) => [n.k, n]));
    const w = W(), h = H();
    nodes = [{ k: c.k, r: c, t: 'c', x: w / 2, y: h / 2, vx: 0, vy: 0, fixed: true }];
    recs.filter(Boolean).forEach(({ r, t }, i) => { const a = (i / Math.max(1, recs.length)) * Math.PI * 2; const p = prev.get(r.k); nodes.push({ k: r.k, r, t, x: p ? p.x : w / 2 + Math.cos(a) * 140, y: p ? p.y : h / 2 + Math.sin(a) * 140, vx: 0, vy: 0 }); });
    // second ring: variants of variants (light)
    if (!mini) {
      const extra = [];
      for (const n of nodes.slice(1, 10)) for (const v of (n.r.var || []).slice(0, 3)) if (!nodes.some((m) => m.k === v) && !extra.some((m) => m.k === v)) extra.push({ k: v, from: n.k });
      const er = await Promise.all(extra.slice(0, 18).map((e) => record(e.k).then((r) => r && { ...e, r })));
      for (const e of er.filter(Boolean)) { const f = nodes.find((n) => n.k === e.from); nodes.push({ k: e.k, r: e.r, t: 'v2', x: f.x + (Math.random() - 0.5) * 60, y: f.y + (Math.random() - 0.5) * 60, vx: 0, vy: 0 }); edges.push(null); }
      edges = [];
      for (const n of nodes) if (n.t === 'v2') { const f = nodes.find((m) => m.k === er.find((x) => x && x.k === n.k)?.from); if (f) edges.push({ a: f, b: n, t: 'v' }); }
    } else edges = [];
    for (const n of nodes.slice(1)) if (n.t === 'v' || n.t === 'd') edges.push({ a: nodes[0], b: n, t: n.t });
    if (!nodes.length || nodes.length === 1) { el.insertAdjacentHTML('beforeend', `<div class="gempty">${esc(fill(U.network.empty, { name: disp(c) }))}</div>`); } else $('.gempty', el)?.remove();
    draw(); tick();
  };
  const draw = () => {
    gE.innerHTML = edges.map((e, i) => `<line class="ge${e.t === 'd' ? ' d' : ''}" data-e="${i}"/>`).join('');
    gN.innerHTML = nodes.map((n, i) => { const label = disp(n.r); const r = n.t === 'c' ? Math.max(30, label.length * 6.5) : Math.max(20, label.length * 4.8); n.rad = r; return `<g class="gn ${n.t === 'v2' ? 'v' : n.t}" data-i="${i}" tabindex="0" role="button" aria-label="${esc(label)}"><circle r="${r}"/><text style="font-size:${n.t === 'c' ? 16 : 12}px">${esc(label)}</text></g>`; }).join('');
    pos();
  };
  const pos = () => {
    edges.forEach((e, i) => { const l = gE.children[i]; if (!l) return; l.setAttribute('x1', e.a.x); l.setAttribute('y1', e.a.y); l.setAttribute('x2', e.b.x); l.setAttribute('y2', e.b.y); });
    nodes.forEach((n, i) => gN.children[i]?.setAttribute('transform', `translate(${n.x.toFixed(1)} ${n.y.toFixed(1)})`));
  };
  let alpha = 1;
  const step = () => {
    const w = W(), h = H(); nodes[0].x = w / 2; nodes[0].y = h / 2;
    for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) {
      const a = nodes[i], b = nodes[j]; let dx = b.x - a.x, dy = b.y - a.y; let d = Math.hypot(dx, dy) || 1; const min = a.rad + b.rad + 14;
      const f = (d < min ? (min - d) * 0.5 : 0) + 1800 / (d * d); dx /= d; dy /= d;
      if (!a.fixed) { a.vx -= dx * f * alpha; a.vy -= dy * f * alpha; } if (!b.fixed) { b.vx += dx * f * alpha; b.vy += dy * f * alpha; }
    }
    for (const e of edges) { const L = e.t === 'd' ? 210 : 160; const dx = e.b.x - e.a.x, dy = e.b.y - e.a.y; const d = Math.hypot(dx, dy) || 1; const f = (d - L) * 0.02 * alpha; if (!e.b.fixed) { e.b.vx -= (dx / d) * f; e.b.vy -= (dy / d) * f; } if (!e.a.fixed) { e.a.vx += (dx / d) * f; e.a.vy += (dy / d) * f; } }
    for (const n of nodes) { if (n.fixed && n !== drag) continue; n.vx *= 0.82; n.vy *= 0.82; n.x = Math.max(n.rad, Math.min(w - n.rad, n.x + n.vx)); n.y = Math.max(n.rad, Math.min(h - n.rad, n.y + n.vy)); }
    alpha *= 0.985;
  };
  const tick = () => { cancelAnimationFrame(raf); alpha = 1; const run = () => { step(); pos(); if (alpha > 0.02 && !document.hidden) raf = requestAnimationFrame(run); }; raf = requestAnimationFrame(run); };
  let drag = null, moved = false;
  svg.addEventListener('pointerdown', (e) => { const g = e.target.closest('.gn'); if (!g) return; drag = nodes[+g.dataset.i]; moved = false; svg.setPointerCapture(e.pointerId); });
  svg.addEventListener('pointermove', (e) => { if (!drag) return; const r = svg.getBoundingClientRect(); drag.x = e.clientX - r.left; drag.y = e.clientY - r.top; moved = true; if (drag !== nodes[0]) { pos(); } });
  svg.addEventListener('pointerup', (e) => { const d = drag; drag = null; if (d && !moved && d !== nodes[0]) load(d.k); else if (moved) tick(); });
  svg.addEventListener('dblclick', (e) => { const g = e.target.closest('.gn'); if (!g) return; const n = nodes[+g.dataset.i]; location.href = nameUrl(n.k, n.r.pg); });
  svg.addEventListener('keydown', (e) => { const g = e.target.closest('.gn'); if (!g || e.key !== 'Enter') return; const n = nodes[+g.dataset.i]; if (n === nodes[0]) location.href = nameUrl(n.k, n.r.pg); else load(n.k); });
  await load(k);
  return { load };
}
