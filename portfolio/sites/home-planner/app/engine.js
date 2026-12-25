// Home Planner engine: pure logic, no DOM. Units: centimetres. Room origin top-left, y grows down.
import { byId } from './catalog.js';

export const WALLS = ['top', 'right', 'bottom', 'left'];
const LOCAL = { front: [0, 1], back: [0, -1], left: [-1, 0], right: [1, 0] };

export const def = (it) => byId[it.t] || byId.box;
export const size = (it) => ({ w: it.w ?? def(it).w, d: it.d ?? def(it).d });

export function rotVec([x, y], rot) {
  const r = ((rot % 360) + 360) % 360;
  if (r === 90) return [-y, x];
  if (r === 180) return [-x, -y];
  if (r === 270) return [y, -x];
  return [x, y];
}

export function aabb(it) {
  const { w, d } = size(it);
  const turned = ((it.rot || 0) / 90) % 2 !== 0;
  const W = turned ? d : w, H = turned ? w : d;
  return { x: it.cx - W / 2, y: it.cy - H / 2, w: W, h: H };
}

export function zoneRect(box, dir, cm) {
  const [dx, dy] = dir;
  if (dy === 1) return { x: box.x, y: box.y + box.h, w: box.w, h: cm };
  if (dy === -1) return { x: box.x, y: box.y - cm, w: box.w, h: cm };
  if (dx === 1) return { x: box.x + box.w, y: box.y, w: cm, h: box.h };
  return { x: box.x - cm, y: box.y, w: cm, h: box.h };
}

const EPS = 0.5;
export const overlaps = (a, b) => a.x < b.x + b.w - EPS && b.x < a.x + a.w - EPS && a.y < b.y + b.h - EPS && b.y < a.y + a.h - EPS;
const inside = (r, room) => r.x >= -EPS && r.y >= -EPS && r.x + r.w <= room.w + EPS && r.y + r.h <= room.l + EPS;

export function itemZones(it) {
  const box = aabb(it);
  return def(it).zones.map((z) => ({ ...z, rect: zoneRect(box, rotVec(LOCAL[z.side], it.rot || 0), z.cm) }));
}

// Opening geometry on a wall: returns segment [x1,y1,x2,y2] and inward normal.
export function opening(o, room) {
  const { wall, offset, width } = o;
  if (wall === 'top') return { seg: [offset, 0, offset + width, 0], n: [0, 1] };
  if (wall === 'bottom') return { seg: [offset, room.l, offset + width, room.l], n: [0, -1] };
  if (wall === 'left') return { seg: [0, offset, 0, offset + width], n: [1, 0] };
  return { seg: [room.w, offset, room.w, offset + width], n: [-1, 0] };
}

export function wallLength(wall, room) { return wall === 'top' || wall === 'bottom' ? room.w : room.l; }

// Door swing quarter: hinge point, radius, square bounding the swing inside room.
export function doorSwing(door, room) {
  if (door.swing === 'out' || door.swing === 'none') return null;
  const { seg: [x1, y1, x2, y2], n } = opening(door, room);
  const hinge = door.hinge === 'end' ? [x2, y2] : [x1, y1];
  const free = door.hinge === 'end' ? [x1, y1] : [x2, y2];
  const r = door.width;
  const xs = [x1, x2, x1 + n[0] * r, x2 + n[0] * r], ys = [y1, y2, y1 + n[1] * r, y2 + n[1] * r];
  const sq = { x: Math.min(...xs), y: Math.min(...ys), w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys) };
  return { hinge, free, r, n, sq };
}

function circleHitsRect(c, r, rect) {
  const nx = Math.max(rect.x, Math.min(c[0], rect.x + rect.w));
  const ny = Math.max(rect.y, Math.min(c[1], rect.y + rect.h));
  return (nx - c[0]) ** 2 + (ny - c[1]) ** 2 < (r - EPS) ** 2;
}

const solid = (it) => !def(it).floor;

// Main check. Returns { issues, zones, reach } where reach = { cell, nx, ny, cells:Uint8Array } (1 = reachable).
export function analyze(plan) {
  const { room, items, doors = [], windows = [] } = plan;
  const issues = [];
  const zones = [];
  const boxes = items.map(aabb);

  items.forEach((it, i) => {
    if (!solid(it)) return;
    if (!inside(boxes[i], room)) issues.push({ level: 'error', code: 'outside', a: i });
  });

  for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) {
    if (!solid(items[i]) || !solid(items[j])) continue;
    if (overlaps(boxes[i], boxes[j])) issues.push({ level: 'error', code: 'overlap', a: i, b: j });
  }

  items.forEach((it, i) => {
    if (!solid(it)) return;
    const zs = itemZones(it);
    const groupOk = {};
    const evald = zs.map((z) => {
      const blockers = [];
      items.forEach((o, j) => {
        if (j === i || !solid(o) || def(o).low || def(o).seat) return;
        if (overlaps(z.rect, boxes[j])) blockers.push(j);
      });
      const wall = !inside(z.rect, room);
      const ok = !blockers.length && !wall;
      if (z.group) groupOk[z.group] = groupOk[z.group] || ok;
      return { ...z, item: i, blockers, wall, ok };
    });
    evald.forEach((z) => {
      const covered = z.group && groupOk[z.group];
      const status = z.ok ? 'ok' : covered ? 'ok' : z.level;
      zones.push({ ...z, status });
      if (status === 'ok') return;
      if (z.blockers.length) z.blockers.forEach((b) => issues.push({ level: z.level, code: 'zone', a: i, b, side: z.side, cm: z.cm }));
      else issues.push({ level: z.level, code: 'zoneWall', a: i, side: z.side, cm: z.cm });
    });
  });

  doors.forEach((d, k) => {
    const s = doorSwing(d, room);
    if (!s) return;
    items.forEach((it, i) => {
      if (!solid(it)) return;
      if (overlaps(s.sq, boxes[i]) && circleHitsRect(s.hinge, s.r, boxes[i])) issues.push({ level: 'warn', code: 'door', a: i, door: k });
    });
  });

  windows.forEach((w, k) => {
    const { seg: [x1, y1, x2, y2] } = opening(w, room);
    const band = { x: Math.min(x1, x2) - (x1 === x2 ? 15 : 0), y: Math.min(y1, y2) - (y1 === y2 ? 15 : 0), w: Math.abs(x2 - x1) || 30, h: Math.abs(y2 - y1) || 30 };
    items.forEach((it, i) => { if (def(it).tall && overlaps(band, boxes[i])) issues.push({ level: 'info', code: 'window', a: i, win: k }); });
  });

  const reach = walk(plan, boxes);
  if (doors.length && reach) {
    if (!reach.started) issues.push({ level: 'warn', code: 'entry' });
    else items.forEach((it, i) => {
      if (!solid(it)) return;
      const zs = zones.filter((z) => z.item === i && z.level === 'warn');
      if (!zs.length) return;
      const reachable = zs.some((z) => rectReached(reach, z.rect));
      if (!reachable) issues.push({ level: 'warn', code: 'unreachable', a: i, path: plan.path || 60 });
    });
  }
  return { issues, zones, reach };
}

// Grid flood fill from doors for a person of width plan.path (cm).
export function walk(plan, boxes = plan.items.map(aabb)) {
  const { room, doors = [], items } = plan;
  if (!doors.length) return null;
  const cell = 10, r = (plan.path || 60) / 2;
  const nx = Math.ceil(room.w / cell), ny = Math.ceil(room.l / cell);
  const blocked = new Uint8Array(nx * ny);
  const obst = boxes.filter((_, i) => solid(items[i]));
  for (let gy = 0; gy < ny; gy++) for (let gx = 0; gx < nx; gx++) {
    const px = (gx + 0.5) * cell, py = (gy + 0.5) * cell;
    let b = px < r - 0.01 || py < r - 0.01 || px > room.w - r + 0.01 || py > room.l - r + 0.01;
    for (let k = 0; !b && k < obst.length; k++) {
      const o = obst[k];
      if (px > o.x - r && px < o.x + o.w + r && py > o.y - r && py < o.y + o.h + r) b = true;
    }
    blocked[gy * nx + gx] = b ? 1 : 0;
  }
  const cells = new Uint8Array(nx * ny);
  const q = [];
  doors.forEach((d) => {
    const { seg: [x1, y1, x2, y2], n } = opening(d, room);
    const steps = Math.max(1, Math.round(d.width / cell));
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const px = x1 + (x2 - x1) * t + n[0] * (r + 1), py = y1 + (y2 - y1) * t + n[1] * (r + 1);
      const gx = Math.min(nx - 1, Math.max(0, Math.floor(px / cell))), gy = Math.min(ny - 1, Math.max(0, Math.floor(py / cell)));
      const k = gy * nx + gx;
      // Opening must itself be at least the path width.
      if (d.width + EPS < (plan.path || 60)) continue;
      if (!blocked[k] && !cells[k]) { cells[k] = 1; q.push(k); }
    }
  });
  const started = q.length > 0;
  while (q.length) {
    const k = q.pop(), gx = k % nx, gy = (k / nx) | 0;
    const nb = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    for (const [dx, dy] of nb) {
      const x = gx + dx, y = gy + dy;
      if (x < 0 || y < 0 || x >= nx || y >= ny) continue;
      const kk = y * nx + x;
      if (!blocked[kk] && !cells[kk]) { cells[kk] = 1; q.push(kk); }
    }
  }
  return { cell, nx, ny, cells, started, r };
}

// A zone is usable if the walking corridor (cells reached, plus body radius r) touches it.
function rectReached(reach, rect) {
  const { cell, nx, ny, cells, r } = reach;
  const x0 = Math.max(0, Math.floor((rect.x - r) / cell)), x1 = Math.min(nx - 1, Math.floor((rect.x + rect.w + r) / cell));
  const y0 = Math.max(0, Math.floor((rect.y - r) / cell)), y1 = Math.min(ny - 1, Math.floor((rect.y + rect.h + r) / cell));
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (cells[y * nx + x]) return true;
  return false;
}

export function stats(plan) {
  const area = plan.room.w * plan.room.l;
  const used = plan.items.filter(solid).reduce((s, it) => { const { w, d } = size(it); return s + w * d; }, 0);
  return { area, used, free: Math.max(0, 1 - used / area) };
}

// ---------- units ----------
// Unit names and the decimal mark of the page's language (cm/m by default).
const UN = { cm: 'cm', m: 'm', dec: '.' };
export const setUnitNames = (meta = {}) => { for (const k of ['cm', 'm', 'dec']) if (meta[k]) UN[k] = meta[k]; };
export function fmt(cm, units, precise = false) {
  if (units === 'imperial') {
    const inch = cm / 2.54;
    const ft = Math.floor(inch / 12), rem = Math.round(inch - ft * 12);
    const [f, i] = rem === 12 ? [ft + 1, 0] : [ft, rem];
    return f ? `${f}′${i ? ` ${i}″` : ''}` : `${i}″`;
  }
  if (precise || cm < 100) return `${Math.round(cm)} ${UN.cm}`;
  return `${(cm / 100).toFixed(2).replace('.', UN.dec)} ${UN.m}`;
}

export function parseLen(str, units) {
  if (str == null) return NaN;
  const s = String(str).trim().toLowerCase().replace(',', '.').replace(/[’′]/g, "'").replace(/[”″]/g, '"');
  let m;
  if ((m = s.match(/^(\d+(?:\.\d+)?)\s*'\s*(?:(\d+(?:\.\d+)?)\s*(?:"|in)?)?$/))) return (+m[1] * 12 + (+m[2] || 0)) * 2.54;
  if ((m = s.match(/^(\d+(?:\.\d+)?)\s*(?:"|in|inch|inches)$/))) return +m[1] * 2.54;
  if ((m = s.match(/^(\d+(?:\.\d+)?)\s*(?:ft|feet)$/))) return +m[1] * 30.48;
  if ((m = s.match(/^(\d+(?:\.\d+)?)\s*(?:m|м)$/))) return +m[1] * 100;
  if ((m = s.match(/^(\d+(?:\.\d+)?)\s*(?:mm|мм)$/))) return +m[1] / 10;
  if ((m = s.match(/^(\d+(?:\.\d+)?)\s*(?:cm|см)?$/))) return units === 'imperial' && !/cm|см/.test(s) ? +m[1] * 2.54 : +m[1];
  return NaN;
}

// ---------- plans ----------
export function newPlan(over = {}) {
  return { v: 1, name: '', units: 'metric', path: 60, room: { w: 400, l: 350 }, doors: [{ wall: 'bottom', offset: 30, width: 80, swing: 'in', hinge: 'start' }], windows: [{ wall: 'top', offset: 140, width: 120 }], items: [], ...over };
}

export function sanitize(p) {
  const n = (v, lo, hi, d) => (Number.isFinite(+v) ? Math.min(hi, Math.max(lo, +v)) : d);
  const plan = newPlan();
  if (!p || typeof p !== 'object') return plan;
  plan.name = String(p.name || '').slice(0, 80);
  plan.units = p.units === 'imperial' ? 'imperial' : 'metric';
  plan.path = p.path === 90 ? 90 : 60;
  plan.room = { w: n(p.room?.w, 100, 3000, 400), l: n(p.room?.l, 100, 3000, 350) };
  const op = (o) => ({ wall: WALLS.includes(o?.wall) ? o.wall : 'bottom', offset: n(o?.offset, 0, 3000, 0), width: n(o?.width, 30, 400, 80) });
  plan.doors = (Array.isArray(p.doors) ? p.doors : []).slice(0, 8).map((d) => ({ ...op(d), swing: ['in', 'out', 'none'].includes(d?.swing) ? d.swing : 'in', hinge: d?.hinge === 'end' ? 'end' : 'start' }));
  plan.windows = (Array.isArray(p.windows) ? p.windows : []).slice(0, 12).map(op);
  plan.items = (Array.isArray(p.items) ? p.items : []).slice(0, 300).filter((it) => it && byId[it.t]).map((it) => {
    const o = { t: it.t, cx: n(it.cx, -500, 3500, 100), cy: n(it.cy, -500, 3500, 100), rot: [0, 90, 180, 270].includes(it.rot) ? it.rot : 0 };
    if (it.w != null) o.w = n(it.w, 5, 1000, byId[it.t].w);
    if (it.d != null) o.d = n(it.d, 5, 1000, byId[it.t].d);
    if (it.label) o.label = String(it.label).slice(0, 40);
    return o;
  });
  return plan;
}

const b64u = {
  enc: (u8) => { let s = ''; u8.forEach((c) => { s += String.fromCharCode(c); }); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); },
  dec: (str) => Uint8Array.from(atob(str.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0)),
};
async function pipe(u8, stream) { return new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(stream)).arrayBuffer()); }

export async function encodePlan(plan) {
  const json = new TextEncoder().encode(JSON.stringify(plan));
  return b64u.enc(await pipe(json, new CompressionStream('deflate-raw')));
}
export async function decodePlan(str) {
  const raw = await pipe(b64u.dec(str), new DecompressionStream('deflate-raw'));
  return sanitize(JSON.parse(new TextDecoder().decode(raw)));
}

// ---------- templates ----------
const D = (wall, offset, width = 80, hinge = 'start') => ({ wall, offset, width, swing: 'in', hinge });
const W = (wall, offset, width = 120) => ({ wall, offset, width });
const I = (t, cx, cy, rot = 0, extra = {}) => ({ t, cx, cy, rot, ...extra });

export const TEMPLATES = {
  bedroom: newPlan({ room: { w: 360, l: 400 }, doors: [D('bottom', 260, 80, 'end')], windows: [W('top', 120, 140)],
    items: [I('bed-eu-160', 180, 100), I('nightstand', 77, 20), I('nightstand', 283, 20), I('wardrobe-150', 30, 305, 270), I('rug-160', 180, 230, 90)] }),
  'living-room': newPlan({ room: { w: 480, l: 420 }, doors: [D('bottom', 380, 90, 'end')], windows: [W('top', 150, 180)],
    items: [I('rug-200', 240, 250, 90), I('sofa-3', 240, 330, 180), I('coffee-table', 240, 235), I('armchair', 80, 220, 270), I('tv-stand', 240, 20), I('bookshelf', 465, 230, 90), I('plant', 440, 40, 0)] }),
  studio: newPlan({ room: { w: 650, l: 500 }, doors: [D('bottom', 480, 85, 'end')], windows: [W('top', 80, 150), W('top', 360, 150)],
    items: [I('bed-eu-140', 130, 100), I('nightstand', 37, 20), I('sofa-2', 460, 330, 180), I('coffee-table', 460, 240), I('tv-stand', 460, 20), I('desk-120', 620, 160, 90), I('office-chair', 555, 160), I('wardrobe-100', 30, 300, 270), I('dining-round', 240, 370), I('dining-chair', 240, 295, 0), I('dining-chair', 240, 445, 180)] }),
  'home-office': newPlan({ room: { w: 300, l: 320 }, doors: [D('bottom', 200, 80, 'end')], windows: [W('top', 90, 120)],
    items: [I('desk-160', 150, 40), I('office-chair', 150, 110), I('bookshelf', 285, 160, 90), I('filing-cabinet', 35, 40), I('armchair', 50, 260, 270)] }),
  'kids-room': newPlan({ room: { w: 320, l: 360 }, doors: [D('bottom', 220, 80, 'end')], windows: [W('top', 100, 120)],
    items: [I('bed-eu-90', 45, 100), I('desk-120', 230, 30), I('office-chair', 230, 95), I('wardrobe-100', 290, 220, 90), I('toy-storage', 100, 340, 180), I('rug-160', 160, 200, 90)] }),
  'dining-room': newPlan({ room: { w: 400, l: 380 }, doors: [D('left', 250, 90)], windows: [W('top', 130, 140)],
    items: [I('dining-6', 220, 190), I('dining-chair', 175, 120, 0), I('dining-chair', 265, 120, 0), I('dining-chair', 175, 260, 180), I('dining-chair', 265, 260, 180), I('dresser', 220, 25, 0)] }),
};
