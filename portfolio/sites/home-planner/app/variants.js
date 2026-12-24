// Three distinct, fully checked layouts for one room: used at build time (room pages, home) and in the browser
// (the "your room" tool). Distinct = the main piece stands against a different wall, or is a different piece.
import { solveVariants, RECIPES } from './solver.js';
import { aabb, analyze } from './engine.js';
import { byId } from './catalog.js';

export function wallOf(it, room) {
  const b = aabb(it);
  const d = { left: b.x, right: room.w - (b.x + b.w), top: b.y, bottom: room.l - (b.y + b.h) };
  return Object.entries(d).sort((a, z) => a[1] - z[1])[0][0];
}

export function keyIndex(items, type, units) {
  const keys = new Set(RECIPES[type](units).find((s) => s.key).options.map((o) => o.key));
  const i = items.findIndex((it) => keys.has(it.t));
  return i < 0 ? 0 : i;
}

export function threeLayouts(base, type, n = 3) {
  const all = solveVariants(base, type, 14);
  const info = all.map((v) => { const k = keyIndex(v.items, type, base.units); return { v, key: v.items[k].t, wall: wallOf(v.items[k], base.room), k, set: v.items.map((it) => it.t.replace(/-\d+$/, '')).sort().join() }; });
  const area = (t) => (byId[t] ? byId[t].w * byId[t].d : 0); const top = Math.max(0, ...info.map((x) => area(x.key)));
  const pool = info.filter((x) => area(x.key) >= top * 0.6); // no single bed offered for a big bedroom
  const out = [];
  const grp = (w) => (w === 'left' || w === 'right' ? 'side' : w); // left/right layouts are often mirror images
  for (const pass of [(x) => !out.some((o) => grp(o.wall) === grp(x.wall)), (x) => !out.some((o) => o.set === x.set), (x) => !out.some((o) => o.key === x.key), (x) => !out.some((o) => o.wall === x.wall), () => true]) {
    for (const x of pool) { if (out.length >= n) break; if (!out.includes(x) && pass(x)) out.push(x); }
  }
  for (const x of info) { if (out.length >= n) break; if (!out.includes(x) && !out.some((o) => o.key === x.key && o.wall === x.wall)) out.push(x); }
  return out.map(({ v, key, wall, k }) => ({ items: v.items, filled: v.filled, key, wall, k }));
}

// Facts a person can verify on the drawing. Every flag comes from the same checks the planner runs.
export function facts(plan) {
  const a = analyze(plan);
  const bad = a.issues.filter((i) => i.level !== 'info');
  const area = plan.room.w * plan.room.l;
  const used = plan.items.reduce((s, it) => { const b = aabb(it); return s + b.w * b.h; }, 0);
  return {
    ok: bad.length === 0,
    path: !a.issues.some((i) => i.code === 'unreachable' || i.code === 'entry'),
    door: !a.issues.some((i) => i.code === 'door'),
    zones: !a.issues.some((i) => i.code === 'zone' || i.code === 'zoneWall'),
    window: !a.issues.some((i) => i.code === 'window'),
    free: Math.max(0, Math.round((1 - used / area) * 100)),
    a,
  };
}

// Compact form for the Worker bundle: [catalogIndex, cx, cy, rot] per item + key wall letter.
export const pack = (lay, IDX) => [lay.items.map((it) => [IDX[it.t], Math.round(it.cx), Math.round(it.cy), it.rot || 0]), lay.wall[0], lay.filled];
export const unpack = (p, IDS) => ({ items: p[0].map(([i, cx, cy, rot]) => ({ t: IDS[i], cx, cy, rot })), wall: { l: 'left', r: 'right', t: 'top', b: 'bottom' }[p[1]], filled: p[2] || [] });
