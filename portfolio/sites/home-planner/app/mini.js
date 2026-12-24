// Small top-view drawing of a plan for cards: walls, door swing, furniture with names, clearance zones
// (sage = enough room, clay = blocked) and the walking path from the door. Pure string output, used in the
// browser (layout cards) and at build time (room pages), so the picture matches the checks exactly.
import { analyze, aabb, doorSwing, opening } from './engine.js';
import { byId } from './catalog.js';

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
export function planSVG(plan, { names = {}, labels = true, walk = false, a = null } = {}) {
  const { room } = plan; const res = a || analyze(plan);
  const pad = 24; const W = room.w + pad * 2, H = room.l + pad * 2; const fs = Math.max(11, Math.round(Math.min(room.w, room.l) / 26));
  let s = `<svg class="mini" viewBox="${-pad} ${-pad} ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(names.__title || 'plan')}">`;
  s += `<rect x="0" y="0" width="${room.w}" height="${room.l}" class="m-floor"/>`;
  // zones under furniture
  for (const z of res.zones) {
    if (z.level === 'info' && z.status === 'ok') continue;
    const r = z.rect; s += `<rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" class="m-zone ${z.status === 'ok' ? 'ok' : 'bad'}"/>`;
  }
  // walking area reachable from the door (person of plan.path width), merged per row into bands
  const rc = res.reach;
  if (walk && rc && rc.cells) {
    for (let gy = 0; gy < rc.ny; gy++) {
      let x0 = -1;
      for (let gx = 0; gx <= rc.nx; gx++) {
        const on = gx < rc.nx && rc.cells[gy * rc.nx + gx];
        if (on && x0 < 0) x0 = gx;
        if (!on && x0 >= 0) { s += `<rect x="${x0 * rc.cell}" y="${gy * rc.cell}" width="${(gx - x0) * rc.cell}" height="${rc.cell}" class="m-walk"/>`; x0 = -1; }
      }
    }
  }
  plan.items.forEach((it, i) => {
    const b = aabb(it); const d = byId[it.t] || {};
    const hit = res.issues.some((x) => (x.a === i || x.b === i) && x.level !== 'info');
    s += `<rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="4" class="m-item${d.floor ? ' floor' : ''}${hit ? ' hit' : ''}"/>`;
    if (labels && !d.low && !d.floor && Math.max(b.w, b.h) > 60) {
      const vert = b.h > b.w * 1.4; const span = (vert ? b.h : b.w) - 10;
      const f = Math.min(fs, Math.max(9, (vert ? b.w : b.h) * 0.42));
      const name = (names[it.t] || d.n?.en || '').replace(/\s[\d×Ø″.]+.*$/, '');
      const max = Math.max(3, Math.floor(span / (f * 0.56)));
      const short = name.length > max ? `${name.slice(0, max - 1)}…` : name;
      const cx = b.x + b.w / 2, cy = b.y + b.h / 2;
      s += `<text x="${cx}" y="${cy + f / 3}" class="m-label" font-size="${f.toFixed(0)}" text-anchor="middle"${vert ? ` transform="rotate(-90 ${cx} ${cy})"` : ''}>${esc(short)}</text>`;
    }
  });
  for (const w of plan.windows || []) { const { seg: [x1, y1, x2, y2] } = opening(w, room); s += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="m-window"/>`; }
  s += `<rect x="-6" y="-6" width="${room.w + 12}" height="${room.l + 12}" class="m-wall" fill="none"/>`;
  for (const d of plan.doors || []) {
    const { seg: [x1, y1, x2, y2] } = opening(d, room);
    s += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="m-gap"/>`;
    const sw = doorSwing(d, room);
    if (sw) {
      const [hx, hy] = sw.hinge, [fx, fy] = sw.free, r = sw.r;
      const ox = hx + sw.n[0] * r, oy = hy + sw.n[1] * r; // open leaf end
      const cross = (fx - hx) * (oy - hy) - (fy - hy) * (ox - hx);
      s += `<line x1="${hx}" y1="${hy}" x2="${ox}" y2="${oy}" class="m-leaf"/><path d="M${fx} ${fy}A${r} ${r} 0 0 ${cross > 0 ? 1 : 0} ${ox} ${oy}" class="m-swing"/>`;
    }
  }
  return `${s}</svg>`;
}

// Short verdict for a plan: count of problems people must fix (errors and warnings, not comfort notes).
export function verdict(plan, a = null) {
  const res = a || analyze(plan);
  const bad = res.issues.filter((x) => x.level === 'error' || x.level === 'warn');
  return { ok: bad.length === 0, n: bad.length, issues: bad, res };
}
