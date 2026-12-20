// Auto-arrange: rule-based search for a comfortable layout of a room type.
// Used by the planner ("Auto-arrange") and at build time for room-size pages.
import { analyze, aabb, newPlan } from './engine.js';
import { byId } from './catalog.js';

const ROT = { top: 0, right: 90, bottom: 180, left: 270 };
const FAIL = new Set(['outside', 'overlap', 'zone', 'zoneWall', 'door', 'window', 'unreachable', 'entry']);

// Item with its back against `wall`; pos = 'start' | 'center' | 'end' | number (cm from wall start to item centre).
export function against(t, wall, pos, rm, extra = {}) {
  const room = rm.room || rm;
  const c = byId[t]; const w = extra.w ?? c.w, d = extra.d ?? c.d;
  const along = wall === 'top' || wall === 'bottom' ? room.w : room.l;
  const p = pos === 'start' ? w / 2 : pos === 'end' ? along - w / 2 : pos === 'center' ? along / 2 : pos;
  const q = Math.round(p);
  if (wall === 'top') return { t, cx: q, cy: d / 2, rot: 0, ...extra };
  if (wall === 'bottom') return { t, cx: q, cy: room.l - d / 2, rot: 180, ...extra };
  if (wall === 'left') return { t, cx: d / 2, cy: q, rot: 270, ...extra };
  return { t, cx: room.w - d / 2, cy: q, rot: 90, ...extra };
}

// Point in front of an item at distance gap, for placing a second item facing it.
function inFront(item, t2, gap, rotOverride) {
  const b = aabb(item); const c = byId[t2];
  const r = item.rot || 0;
  const rot = rotOverride ?? (r + 180) % 360;
  const turned = (rot / 90) % 2 !== 0;
  const W = turned ? c.d : c.w, H = turned ? c.w : c.d;
  if (r === 0) return { t: t2, cx: b.x + b.w / 2, cy: b.y + b.h + gap + H / 2, rot };
  if (r === 180) return { t: t2, cx: b.x + b.w / 2, cy: b.y - gap - H / 2, rot };
  if (r === 90) return { t: t2, cx: b.x - gap - W / 2, cy: b.y + b.h / 2, rot };
  return { t: t2, cx: b.x + b.w + gap + W / 2, cy: b.y + b.h / 2, rot };
}

function besides(item, t2) { // nightstands flush at both sides of a bed, at the head
  const b = aabb(item); const c = byId[t2]; const r = item.rot || 0;
  if (r === 0) return [{ t: t2, cx: b.x - c.w / 2, cy: c.d / 2 + b.y, rot: 0 }, { t: t2, cx: b.x + b.w + c.w / 2, cy: c.d / 2 + b.y, rot: 0 }];
  if (r === 180) return [{ t: t2, cx: b.x - c.w / 2, cy: b.y + b.h - c.d / 2, rot: 180 }, { t: t2, cx: b.x + b.w + c.w / 2, cy: b.y + b.h - c.d / 2, rot: 180 }];
  if (r === 270) return [{ t: t2, cx: b.x + c.d / 2, cy: b.y - c.w / 2, rot: 270 }, { t: t2, cx: b.x + c.d / 2, cy: b.y + b.h + c.w / 2, rot: 270 }];
  return [{ t: t2, cx: b.x + b.w - c.d / 2, cy: b.y - c.w / 2, rot: 90 }, { t: t2, cx: b.x + b.w - c.d / 2, cy: b.y + b.h + c.w / 2, rot: 90 }];
}

function chairsAround(table, n) {
  const b = aabb(table); const out = [];
  const long = b.w >= b.h; const per = n / 2;
  for (let k = 0; k < per; k++) {
    const f = (k + 0.5) / per;
    if (long) { out.push({ t: 'dining-chair', cx: b.x + b.w * f, cy: b.y - 27, rot: 0 }, { t: 'dining-chair', cx: b.x + b.w * f, cy: b.y + b.h + 27, rot: 180 }); }
    else { out.push({ t: 'dining-chair', cx: b.x - 27, cy: b.y + b.h * f, rot: 270 }, { t: 'dining-chair', cx: b.x + b.w + 27, cy: b.y + b.h * f, rot: 90 }); }
  }
  return out;
}

export function standardRoom(w, l, units = 'metric') {
  const dw = 80, win = Math.min(160, Math.round(w * 0.4));
  return newPlan({ units, room: { w, l }, doors: [{ wall: 'bottom', offset: Math.max(10, w - dw - 15), width: dw, swing: 'in', hinge: 'end' }], windows: [{ wall: 'top', offset: Math.round((w - win) / 2), width: win }], items: [] });
}

const WALLS3 = ['left', 'right', 'bottom', 'top'];
const POS = ['start', 'end', 'center'];
const opt = (key, gen, score = 1) => ({ key, gen, score });
const wallOpts = (types, score, walls = WALLS3) => types.flatMap((t, i) => walls.flatMap((wl) => POS.map((p) => opt(t, (r) => [against(t, wl, p, r)], score - i * 0.1))));

// Recipes: list of slots; required slots must succeed. Options ordered best → worst.
export const RECIPES = {
  bedroom: (u) => [
    { name: 'bed', key: true, options: (u === 'imperial' ? ['bed-us-king', 'bed-us-queen', 'bed-us-full', 'bed-us-twin'] : ['bed-eu-180', 'bed-eu-160', 'bed-eu-140', 'bed-eu-90']).flatMap((t, i) => ['top', 'left', 'right'].map((wl) => opt(t, (r) => { const bed = against(t, wl, 'center', r); return [bed, ...(byId[t].w >= 120 ? besides(bed, 'nightstand') : [])]; }, 10 - i))) },
    { name: 'storage', optional: true, options: wallOpts(['wardrobe-200', 'wardrobe-sliding', 'wardrobe-150', 'wardrobe-100'], 5) },
    { name: 'dresser', optional: true, options: wallOpts(['dresser'], 2) },
  ],
  'kids-room': (u) => [
    { name: 'bed', key: true, options: [u === 'imperial' ? 'bed-us-twin' : 'bed-eu-90', 'bunk-bed'].flatMap((t, i) => ['left', 'right', 'top'].flatMap((wl) => ['start', 'end'].map((p) => opt(t, (r) => [against(t, wl, p, r)], 10 - i * 3)))) },
    { name: 'desk', optional: true, options: wallOpts(['desk-120'], 4, ['top', 'left', 'right']).map((o) => ({ ...o, gen: (r) => { const [d] = o.gen(r); return [d, inFront(d, 'office-chair', 2, 0)]; } })) },
    { name: 'storage', optional: true, options: wallOpts(['wardrobe-100'], 3) },
    { name: 'toys', optional: true, options: wallOpts(['toy-storage'], 1) },
  ],
  'living-room': () => [
    { name: 'sofa', key: true, options: ['sofa-corner', 'sofa-3', 'sofa-2'].flatMap((t, i) => ['bottom', 'left', 'right'].map((wl) => opt(t, (r) => {
      const s = against(t, wl, 'center', r);
      const opp = { bottom: 'top', left: 'right', right: 'left' }[wl];
      const tv = against('tv-stand', opp, 'center', r);
      return [s, inFront(s, 'coffee-table', 42, wl === 'bottom' ? 0 : 90), tv];
    }, 10 - i))) },
    { name: 'armchair', optional: true, options: ['left', 'right', 'top', 'bottom'].flatMap((wl) => POS.map((p) => opt('armchair', (r) => [against('armchair', wl, p, r)], 3))) },
    { name: 'shelf', optional: true, options: wallOpts(['bookshelf'], 2) },
  ],
  'home-office': () => [
    { name: 'desk', key: true, options: ['desk-160', 'desk-120'].flatMap((t, i) => ['top', 'left', 'right'].flatMap((wl) => ['center', 'start', 'end'].map((p) => opt(t, (r) => { const d = against(t, wl, p, r); return [d, inFront(d, 'office-chair', 2, 0)]; }, 10 - i * 2)))) },
    { name: 'shelf', optional: true, options: wallOpts(['bookshelf'], 4) },
    { name: 'filing', optional: true, options: wallOpts(['filing-cabinet'], 2) },
    { name: 'armchair', optional: true, options: WALLS3.flatMap((wl) => POS.map((p) => opt('armchair', (r) => [against('armchair', wl, p, r)], 1))) },
  ],
  'dining-room': () => [
    { name: 'table', key: true, options: [['dining-6', 6], ['dining-4', 4], ['dining-round', 4]].map(([t, n], i) => opt(t, (r) => {
      const rot = r.room.w >= r.room.l ? 0 : 90; const tb = { t, cx: Math.round(r.room.w / 2), cy: Math.round(r.room.l / 2), rot };
      return [tb, ...(t === 'dining-round' ? [{ t: 'dining-chair', cx: tb.cx, cy: tb.cy - 77, rot: 0 }, { t: 'dining-chair', cx: tb.cx, cy: tb.cy + 77, rot: 180 }, { t: 'dining-chair', cx: tb.cx - 77, cy: tb.cy, rot: 270 }, { t: 'dining-chair', cx: tb.cx + 77, cy: tb.cy, rot: 90 }] : chairsAround(tb, n))];
    }, 10 - i * 2)) },
    { name: 'sideboard', optional: true, options: wallOpts(['dresser'], 3) },
    { name: 'plant', optional: true, options: ['top', 'left', 'right'].flatMap((wl) => ['start', 'end'].map((p) => opt('plant', (r) => [against('plant', wl, p, r)], 0.5))) },
  ],
  nursery: () => [
    { name: 'crib', key: true, options: ['left', 'right', 'top'].flatMap((wl) => POS.map((p) => opt('crib', (r) => [against('crib', wl, p, r)], 10))) },
    { name: 'changing', optional: true, options: wallOpts(['changing-table'], 5) },
    { name: 'storage', optional: true, options: wallOpts(['wardrobe-100'], 3) },
    { name: 'armchair', optional: true, options: WALLS3.flatMap((wl) => POS.map((p) => opt('armchair', (r) => [against('armchair', wl, p, r)], 2))) },
  ],
  'guest-room': (u) => [
    { name: 'bed', key: true, options: [...(u === 'imperial' ? ['bed-us-queen', 'bed-us-full'] : ['bed-eu-160', 'bed-eu-140']), 'sofa-bed', u === 'imperial' ? 'bed-us-twin' : 'bed-eu-90'].flatMap((t, i) => ['top', 'left', 'right'].map((wl) => opt(t, (r) => { const bed = against(t, wl, 'center', r); return [bed, ...(byId[t].kind === 'bed' && byId[t].w >= 120 ? besides(bed, 'nightstand') : [])]; }, 10 - i))) },
    { name: 'storage', optional: true, options: wallOpts(['wardrobe-100', 'dresser'], 4) },
    { name: 'desk', optional: true, options: wallOpts(['desk-120'], 2) },
  ],
  studio: (u) => [
    { name: 'bed', key: true, options: (u === 'imperial' ? ['bed-us-queen', 'bed-us-full'] : ['bed-eu-160', 'bed-eu-140']).flatMap((t, i) => ['left', 'right', 'top'].flatMap((wl) => ['center', 'start', 'end'].map((p) => opt(t, (r) => [against(t, wl, p, r)], 10 - i)))) },
    { name: 'sofa', options: ['sofa-3', 'sofa-2'].flatMap((t, i) => ['left', 'right', 'bottom', 'top'].flatMap((wl) => POS.map((p) => opt(t, (r) => { const s = against(t, wl, p, r); return [s, inFront(s, 'coffee-table', 42, wl === 'top' || wl === 'bottom' ? 0 : 90)]; }, 6 - i)))) },
    { name: 'storage', optional: true, options: wallOpts(['wardrobe-100'], 3) },
    { name: 'desk', optional: true, options: wallOpts(['desk-120'], 2).map((o) => ({ ...o, gen: (r) => { const [d] = o.gen(r); return [d, inFront(d, 'office-chair', 2, 0)]; } })) },
  ],
};
export const ROOM_TYPES = Object.keys(RECIPES);

const ok = (plan) => !analyze(plan).issues.some((i) => FAIL.has(i.code) && i.level !== 'info');

// Depth-first search. forceKey restricts the key slot to one furniture type.
export function solve(base, type, { forceKey, budget = 2500, onlyRequired = false } = {}) {
  const slots = RECIPES[type](base.units);
  let calls = 0, best = null; const filled = [];
  const plan = { ...base, items: [...base.items] };
  function dfs(i, score) {
    if (calls > budget) return true;
    if (i === slots.length) { if (!best || score > best.score) best = { score, items: [...plan.items], filled: [...filled] }; return true; }
    const slot = slots[i];
    let options = slot.options;
    if (slot.key && forceKey) options = options.filter((o) => o.key === forceKey);
    if (!(onlyRequired && slot.optional)) {
      for (const o of options) {
        const add = o.gen(plan);
        const n = plan.items.length;
        plan.items.push(...add); calls++;
        filled.push(slot.name);
        if (ok(plan) && dfs(i + 1, score + o.score)) { plan.items.length = n; filled.pop(); return true; }
        plan.items.length = n; filled.pop();
        if (calls > budget) return true;
      }
    }
    if (slot.optional || onlyRequired && slot.optional) return dfs(i + 1, score);
    return false;
  }
  dfs(0, 0);
  return best ? { ...base, items: best.items, filled: best.filled } : null;
}

// For pages: which key pieces fit, and how comfortably.
export function fitTable(base, type) {
  const keySlot = RECIPES[type](base.units).find((s) => s.key);
  const keys = [...new Set(keySlot.options.map((o) => o.key))];
  return keys.map((k) => {
    const r = solve(base, type, { forceKey: k, budget: 700 });
    if (!r) return { key: k, status: 'no' };
    return { key: k, status: r.filled.length > 1 ? 'fits' : 'tight', with: r.filled.filter((f) => f !== keySlot.name) };
  });
}

// Several distinct layouts: force each key option in turn, keep unique results.
export function solveVariants(base, type, max = 6, keep = null) {
  const slots = RECIPES[type](base.units);
  const keySlot = slots.find((s) => s.key);
  const out = []; const seen = new Set();
  const opts = keySlot.options.filter((o) => !keep || keep.includes(o.key));
  for (const o of opts) {
    if (out.length >= max) break;
    const saved = keySlot.options;
    const r = solveWith(base, type, o);
    void saved;
    if (!r) continue;
    const sig = r.items.map((it) => `${it.t}${Math.round(it.cx / 10)}${Math.round(it.cy / 10)}${it.rot}`).sort().join('|');
    if (seen.has(sig)) continue; seen.add(sig); out.push(r);
  }
  return out;
}
function solveWith(base, type, option) {
  const orig = RECIPES[type];
  RECIPES[type] = (u) => orig(u).map((s) => (s.key ? { ...s, options: [option] } : s));
  try { return solve(base, type, { budget: 800 }); } finally { RECIPES[type] = orig; }
}
