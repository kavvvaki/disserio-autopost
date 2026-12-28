// Isometric "dollhouse" renderer → SVG string. Works in the browser and in Node (build-time art).
import { aabb, def, walk, opening } from './engine.js';

export const HEIGHT = {
  bed: 52, nightstand: 55, dresser: 85, wardrobe: 215, bookshelf: 190, 'shoe-cabinet': 100, sofa: 80, armchair: 78, 'coffee-table': 42,
  ottoman: 42, 'tv-stand': 50, 'side-table': 55, piano: 125, dining: 75, 'dining-chair': 46, 'bar-stool': 75, desk: 75, 'office-chair': 50,
  'filing-cabinet': 70, counter: 90, fridge: 185, stove: 90, island: 92, bathtub: 58, shower: 200, toilet: 42, sink: 85, washer: 85, crib: 95,
  'bunk-bed': 165, 'changing-table': 95, 'toy-storage': 60, rug: 1.5, plant: 115, 'floor-lamp': 160, radiator: 60, box: 80, 'wall-part': 130,
};
export function heightOf(t) {
  if (HEIGHT[t] != null) return HEIGHT[t];
  const k = Object.keys(HEIGHT).find((p) => t.startsWith(p));
  return k ? HEIGHT[k] : 70;
}

const PALETTE = {
  dark: { floor: '#26332C', grid: 'rgba(234,240,232,.07)', wallBack: 'rgba(234,240,232,.05)', wallEdge: 'rgba(234,240,232,.45)', top: '#A48D66', left: '#7C6A4B', right: '#65563C', edge: 'rgba(20,27,23,.75)', rugTop: 'rgba(143,179,152,.2)', trace: '#A4CCAE', window: 'rgba(143,187,214,.45)', glow: 'rgba(164,204,174,.25)' },
  light: { floor: '#F3EFE6', grid: 'rgba(38,48,42,.08)', wallBack: 'rgba(38,48,42,.05)', wallEdge: 'rgba(38,48,42,.5)', top: '#EFE4CF', left: '#D3C4A5', right: '#BFAF8E', edge: 'rgba(38,48,42,.55)', rugTop: 'rgba(126,155,132,.2)', trace: '#46654F', window: 'rgba(127,166,191,.5)', glow: 'rgba(70,101,79,.18)' },
};
// Edge tint by kind of furniture: muted, from the site's own palette.
const ACCENT = { bedroom: '#7E9B84', living: '#7E9B84', dining: '#B58A4C', office: '#6F8FA3', kitchen: '#C46F4E', bath: '#7FA6BF', kids: '#C98F6B', storage: '#8C8468', decor: '#7E9B84' };

// Rotate the plan by k*90° (view direction) so users can orbit the 3D view.
function rotated(plan, k) {
  const { w, l } = plan.room; k = ((k % 4) + 4) % 4;
  if (!k) return plan;
  const rp = (x, y) => (k === 1 ? [l - y, x] : k === 2 ? [w - x, l - y] : [y, w - x]);
  const room = k % 2 ? { w: l, l: w } : { w, l };
  const items = plan.items.map((it) => { const [cx, cy] = rp(it.cx, it.cy); return { ...it, cx, cy, rot: ((it.rot || 0) + k * 90) % 360 }; });
  const wallMap = { top: 0, right: 1, bottom: 2, left: 3 }, names = ['top', 'right', 'bottom', 'left'];
  const mo = (o) => { const L = o.wall === 'top' || o.wall === 'bottom' ? w : l; const nw = names[(wallMap[o.wall] + k) % 4]; const flip = (o.wall === 'top' && k >= 2) || (o.wall === 'bottom' && k < 2 && k > 0) ; void flip; const off = (k === 2 || (k === 1 && (o.wall === 'top' || o.wall === 'bottom')) || (k === 3 && (o.wall === 'left' || o.wall === 'right'))) ? L - o.offset - o.width : o.offset; return { ...o, wall: nw, offset: off, hinge: off !== o.offset ? (o.hinge === 'end' ? 'start' : 'end') : o.hinge }; };
  return { ...plan, room, items, doors: (plan.doors || []).map(mo), windows: (plan.windows || []).map(mo) };
}

// Shortest path (grid BFS) from the first door to item `target` access area. Returns [[x,y],...] in cm.
export function tracePath(plan, target) {
  const reach = walk(plan); if (!reach || !reach.started) return null;
  const { cell, nx, ny, cells } = reach;
  const b = aabb(plan.items[target]);
  const goal = (gx, gy) => { const px = (gx + 0.5) * cell, py = (gy + 0.5) * cell; return px > b.x - reach.r - cell && px < b.x + b.w + reach.r + cell && py > b.y - reach.r - cell && py < b.y + b.h + reach.r + cell; };
  const d = plan.doors[0]; const { seg: [x1, y1, x2, y2], n } = opening(d, plan.room);
  const sx = Math.floor(((x1 + x2) / 2 + n[0] * (reach.r + 1)) / cell), sy = Math.floor(((y1 + y2) / 2 + n[1] * (reach.r + 1)) / cell);
  const start = Math.min(ny - 1, Math.max(0, sy)) * nx + Math.min(nx - 1, Math.max(0, sx));
  if (!cells[start]) return null;
  const prev = new Int32Array(nx * ny).fill(-1); prev[start] = start;
  const q = [start]; let end = -1;
  for (let qi = 0; qi < q.length; qi++) {
    const k = q[qi], gx = k % nx, gy = (k / nx) | 0;
    if (goal(gx, gy)) { end = k; break; }
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const x = gx + dx, y = gy + dy; if (x < 0 || y < 0 || x >= nx || y >= ny) continue;
      const kk = y * nx + x; if (cells[kk] && prev[kk] < 0) { prev[kk] = k; q.push(kk); }
    }
  }
  if (end < 0) return null;
  const pts = []; for (let k = end; ; k = prev[k]) { pts.push([(k % nx + 0.5) * cell, (((k / nx) | 0) + 0.5) * cell]); if (k === start) break; }
  pts.push([(x1 + x2) / 2, (y1 + y2) / 2]);
  // simplify collinear points
  const out = [pts[0]];
  for (let i = 1; i < pts.length - 1; i++) { const [a, c] = [out[out.length - 1], pts[i + 1]]; const p = pts[i]; if (!((a[0] === p[0] && p[0] === c[0]) || (a[1] === p[1] && p[1] === c[1]))) out.push(p); }
  out.push(pts[pts.length - 1]);
  return out.reverse();
}

export function isoSVG(plan0, { theme = 'dark', view = 0, wallH = 240, trace: trace0 = null, width, labels = false, names = null, idPrefix = 'iso', zones = null } = {}) {
  const zoneItems = zones ? new Set(zones.filter((z) => z.status !== 'ok').map((z) => z.item)) : null;
  const plan = rotated(plan0, view);
  const k = ((view % 4) + 4) % 4, W0 = plan0.room.w, L0 = plan0.room.l;
  const trace = trace0 && k ? trace0.map(([x, y]) => (k === 1 ? [L0 - y, x] : k === 2 ? [W0 - x, L0 - y] : [y, W0 - x])) : trace0;
  const P = PALETTE[theme] || PALETTE.dark;
  const C = Math.cos(Math.PI / 6), S = Math.sin(Math.PI / 6);
  const pr = (x, y, z = 0) => [(x - y) * C, (x + y) * S - z];
  const { w, l } = plan.room;
  const pts = [pr(0, 0, wallH), pr(w, 0, wallH), pr(0, l, wallH), pr(w, l, 0), pr(0, l, 0), pr(w, 0, 0)];
  const minX = Math.min(...pts.map((p) => p[0])) - 30, maxX = Math.max(...pts.map((p) => p[0])) + 30;
  const minY = Math.min(...pts.map((p) => p[1])) - 30, maxY = Math.max(...pts.map((p) => p[1])) + 30;
  const poly = (arr, fill, stroke = 'none', extra = '') => `<polygon points="${arr.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ')}" fill="${fill}" stroke="${stroke}" stroke-width="1" stroke-linejoin="round"${extra}/>`;
  const id = idPrefix;
  let s = `<defs><filter id="${id}-blur" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="7"/></filter>
<linearGradient id="${id}-fl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${P.left}" stop-opacity=".95"/><stop offset="1" stop-color="${P.left}" stop-opacity=".75"/></linearGradient>
<linearGradient id="${id}-fr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${P.right}"/><stop offset="1" stop-color="${P.right}" stop-opacity=".8"/></linearGradient>
<radialGradient id="${id}-win" cx=".5" cy="0" r="1"><stop offset="0" stop-color="${P.window}" stop-opacity=".55"/><stop offset="1" stop-color="${P.window}" stop-opacity="0"/></radialGradient></defs>`;
  // floor + grid
  s += poly([pr(0, 0), pr(w, 0), pr(w, l), pr(0, l)], P.floor, P.wallEdge);
  for (let x = 50; x < w; x += 50) { const [a, b] = [pr(x, 0), pr(x, l)]; s += `<line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}" stroke="${P.grid}"/>`; }
  for (let y = 50; y < l; y += 50) { const [a, b] = [pr(0, y), pr(w, y)]; s += `<line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}" stroke="${P.grid}"/>`; }
  // back walls (top = y=0, left = x=0) as glass panels with window cut-outs drawn lighter
  s += poly([pr(0, 0, 0), pr(w, 0, 0), pr(w, 0, wallH), pr(0, 0, wallH)], P.wallBack, P.wallEdge);
  s += poly([pr(0, 0, 0), pr(0, l, 0), pr(0, l, wallH), pr(0, 0, wallH)], P.wallBack, P.wallEdge);
  (plan.windows || []).forEach((o) => {
    if (o.wall === 'top') s += poly([pr(o.offset, 0, 90), pr(o.offset + o.width, 0, 90), pr(o.offset + o.width, 0, 210), pr(o.offset, 0, 210)], P.window);
    if (o.wall === 'left') s += poly([pr(0, o.offset, 90), pr(0, o.offset + o.width, 90), pr(0, o.offset + o.width, 210), pr(0, o.offset, 210)], P.window);
  });
  (plan.doors || []).forEach((o) => {
    if (o.wall === 'top') s += poly([pr(o.offset, 0, 0), pr(o.offset + o.width, 0, 0), pr(o.offset + o.width, 0, 205), pr(o.offset, 0, 205)], P.floor, P.wallEdge);
    if (o.wall === 'left') s += poly([pr(0, o.offset, 0), pr(0, o.offset + o.width, 0), pr(0, o.offset + o.width, 205), pr(0, o.offset, 205)], P.floor, P.wallEdge);
  });
  // daylight from windows on the floor
  (plan.windows || []).forEach((o) => {
    const depth = Math.min(l, w) * 0.55;
    if (o.wall === 'top') s += poly([pr(o.offset, 0), pr(o.offset + o.width, 0), pr(o.offset + o.width + depth * 0.25, depth), pr(o.offset + depth * 0.25, depth)], `url(#${id}-win)`);
    if (o.wall === 'left') s += poly([pr(0, o.offset), pr(0, o.offset + o.width), pr(depth, o.offset + o.width + depth * 0.25), pr(depth, o.offset + depth * 0.25)], `url(#${id}-win)`);
  });
  // soft contact shadows
  s += `<g filter="url(#${id}-blur)" opacity="${theme === 'dark' ? 0.7 : 0.35}">`;
  plan.items.forEach((it) => { if (def(it).floor) return; const b = aabb(it); const o = Math.min(26, heightOf(it.t) * 0.18); s += poly([pr(b.x + 4, b.y + 4), pr(b.x + b.w + o, b.y + 4), pr(b.x + b.w + o, b.y + b.h + o), pr(b.x + 4, b.y + b.h + o)], '#000'); });
  s += '</g>';
  // clearance conflicts on the floor
  if (zones && !k) zones.filter((z) => z.status !== 'ok').forEach((z) => { const r = z.rect; s += poly([pr(r.x, r.y, 1), pr(r.x + r.w, r.y, 1), pr(r.x + r.w, r.y + r.h, 1), pr(r.x, r.y + r.h, 1)], z.status === 'warn' ? 'rgba(196,111,78,.32)' : 'rgba(111,179,255,.22)', z.status === 'warn' ? '#ff5d6c' : '#6fb3ff', ' stroke-dasharray="5 4" class="iso-zone"'); });
  // trace path on the floor
  if (trace && trace.length > 1) {
    const d = trace.map(([x, y], i) => { const [X, Y] = pr(x, y, 1); return `${i ? 'L' : 'M'}${X.toFixed(1)} ${Y.toFixed(1)}`; }).join('');
    s += `<path d="${d}" fill="none" stroke="${P.glow}" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/>`;
    s += `<path class="iso-trace" d="${d}" fill="none" stroke="${P.trace}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="10 8"/>`;
    const [ex, ey] = pr(...trace[trace.length - 1], 1);
    s += `<circle cx="${ex.toFixed(1)}" cy="${ey.toFixed(1)}" r="7" fill="${P.trace}"/><circle class="iso-pulse" cx="${ex.toFixed(1)}" cy="${ey.toFixed(1)}" r="14" fill="none" stroke="${P.trace}" stroke-width="2"/>`;
  }
  // furniture boxes, painter's order
  const boxes = plan.items.map((it) => ({ it, b: aabb(it), h: heightOf(it.t), d: def(it) })).sort((a, b) => (a.b.x + a.b.w + a.b.y + a.b.h) - (b.b.x + b.b.w + b.b.y + b.b.h) || a.h - b.h);
  boxes.forEach(({ it, b, h, d }, n) => {
    const outer = s; s = '';
    (() => {
    const x0 = b.x, y0 = b.y, x1 = b.x + b.w, y1 = b.y + b.h;
    const acc = ACCENT[d.cat] || '#8C8468';
    if (d.floor) { s += poly([pr(x0, y0, 1), pr(x1, y0, 1), pr(x1, y1, 1), pr(x0, y1, 1)], P.rugTop, P.edge, ' stroke-dasharray="4 3"'); return; }
    const round = d.shape === 'round';
    if (round) {
      const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, r = Math.min(b.w, b.h) / 2;
      const [tx, ty] = pr(cx, cy, h), [bx, by] = pr(cx, cy, 0);
      s += `<ellipse cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" rx="${(r * C * 1.41).toFixed(1)}" ry="${(r * S * 1.41).toFixed(1)}" fill="${P.right}"/>`;
      s += `<rect x="${(bx - r * C * 1.41).toFixed(1)}" y="${ty.toFixed(1)}" width="${(r * C * 2.82).toFixed(1)}" height="${(by - ty).toFixed(1)}" fill="${P.left}"/>`;
      s += `<ellipse cx="${tx.toFixed(1)}" cy="${ty.toFixed(1)}" rx="${(r * C * 1.41).toFixed(1)}" ry="${(r * S * 1.41).toFixed(1)}" fill="${P.top}" stroke="${acc}" stroke-opacity=".8"/>`;
      return;
    }
    s += poly([pr(x0, y1, 0), pr(x1, y1, 0), pr(x1, y1, h), pr(x0, y1, h)], `url(#${id}-fl)`, P.edge);   // front-left face (y = y1)
    s += poly([pr(x1, y0, 0), pr(x1, y1, 0), pr(x1, y1, h), pr(x1, y0, h)], `url(#${id}-fr)`, P.edge);  // front-right face (x = x1)
    s += poly([pr(x0, y0, h), pr(x1, y0, h), pr(x1, y1, h), pr(x0, y1, h)], P.top, acc, ' stroke-opacity=".85"');
    if (d.kind === 'bed') { // pillows + duvet hint
      const head = { 0: 'top', 90: 'right', 180: 'bottom', 270: 'left' }[it.rot || 0];
      const ph = 28, inset = 8;
      const pr2 = head === 'top' ? [x0 + inset, y0 + inset, x1 - inset, y0 + inset + ph] : head === 'bottom' ? [x0 + inset, y1 - inset - ph, x1 - inset, y1 - inset] : head === 'left' ? [x0 + inset, y0 + inset, x0 + inset + ph, y1 - inset] : [x1 - inset - ph, y0 + inset, x1 - inset, y1 - inset];
      s += poly([pr(pr2[0], pr2[1], h + 6), pr(pr2[2], pr2[1], h + 6), pr(pr2[2], pr2[3], h + 6), pr(pr2[0], pr2[3], h + 6)], 'rgba(255,255,255,.18)', acc, ' stroke-opacity=".5"');
    }
    if (labels && b.w * b.h > 3000) {
      const [lx, ly] = pr((x0 + x1) / 2, (y0 + y1) / 2, h);
      s += `<text x="${lx.toFixed(1)}" y="${(ly + 4).toFixed(1)}" text-anchor="middle" font-size="13" fill="${theme === 'dark' ? '#FFF8EA' : '#222'}" font-family="Onest,system-ui,sans-serif">${String((names && names[it.t]) || d.n.en || '').replace(/\s[\d×Ø″.]+.*$/, '').replace(/&/g, '&amp;').replace(/</g, '&lt;')}</text>`;
    }
    })();
    s = `${outer}<g class="iso-item${zoneItems && zoneItems.has(plan0.items.indexOf(it)) ? ' iso-bad' : ''}" style="--i:${n}">${s}</g>`;
  });
  // front walls as low outline (cut-away)
  s += poly([pr(0, l, 0), pr(w, l, 0), pr(w, l, 12), pr(0, l, 12)], P.left, P.wallEdge);
  s += poly([pr(w, 0, 0), pr(w, l, 0), pr(w, l, 12), pr(w, 0, 12)], P.right, P.wallEdge);
  const vbW = maxX - minX, vbH = maxY - minY;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${minX.toFixed(0)} ${minY.toFixed(0)} ${vbW.toFixed(0)} ${vbH.toFixed(0)}"${width ? ` width="${width}" height="${Math.round(width * vbH / vbW)}"` : ''} role="img" aria-label="3D room view" data-id="${idPrefix}">${s}</svg>`;
}
