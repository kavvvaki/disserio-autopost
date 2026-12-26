/** Reads the free-form start_date of OpenStreetMap. Gives [from, to, kind]: 0 exact year, 1 span or estimate; null when it cannot be read safely. */
export function when(s, now = 2026) {
  s = String(s || '').trim().toLowerCase(); let m; const ok = (a, b, k) => (a <= b && a >= 1 && b <= now + 6 ? [a, b, k] : null);
  if ((m = /^(\d{4})(-\d{2}){0,2}$/.exec(s))) return ok(+m[1], +m[1], 0);
  if ((m = /^(\d{4})(?:-\d{2}){0,2}\s*(?:\.\.|\s-\s|–)\s*(\d{4})(?:-\d{2}){0,2}$/.exec(s))) return ok(+m[1], +m[2], +m[1] === +m[2] ? 0 : 1);
  if ((m = /^(\d{4})-(\d{4})$/.exec(s))) return ok(+m[1], +m[2], 1);
  if ((m = /^(early|mid|late)?\s*(\d{3})0s$/.exec(s))) { const d = +m[2] * 10; return ok(d, d % 100 === 0 && !m[1] ? d + 9 : d + 9, 1); }
  if ((m = /^(early|mid|late)?\s*c(\d{1,2})$/.exec(s))) { const c = (+m[2] - 1) * 100, [a, b] = { early: [1, 33], mid: [34, 66], late: [67, 100] }[m[1]] || [1, 100]; return ok(c + a, Math.min(now, c + b), 1); }
  if ((m = /^(?:~|ca?\.?\s*)(\d{4})$/.exec(s))) return ok(+m[1] - 5, Math.min(now, +m[1] + 5), 1);
  return null;
}
/** The year a building joins the time line: the exact one, or the end of its span. */
export const stand = (w) => w[1];
const num = (s) => { const n = parseFloat(String(s || '').replace(',', '.')); return n > 0 && n < 1000 ? n : 0; };
export const tall = (t) => (/'|ft/.test(t.height || '') ? num(t.height) * .3048 : num(t.height)) || num(t['building:levels']) * 3.2 || 0;
/** Overpass answer to map features; only buildings, holes are dropped. */
export function features(els) {
  const o = []; for (const e of els) { const t = e.tags || {}, ring = e.geometry || (e.members || []).filter((m) => m.role === 'outer' && m.geometry && m.geometry.length > 3 && m.geometry[0].lat === m.geometry.at(-1).lat && m.geometry[0].lon === m.geometry.at(-1).lon).map((m) => m.geometry)[0]; if (!ring || ring.length < 4) continue; const w = when(t.start_date || t.construction_date || t.year_of_construction);
    o.push({ type: 'Feature', id: e.id, properties: { id: `${e.type}/${e.id}`, y: w ? stand(w) : 0, a: w ? w[0] : 0, b: w ? w[1] : 0, k: w ? w[2] : 2, h: tall(t) || 9, hs: tall(t) ? 1 : 0, n: t.name || '' }, geometry: { type: 'Polygon', coordinates: [ring.map((p) => [p.lon, p.lat])] }, tags: t }); } return o;
}
export const middle = (f) => { const c = f.geometry.coordinates[0]; let x = 0, y = 0; for (const p of c) { x += p[0]; y += p[1]; } return [x / c.length, y / c.length]; };
export const holds = (f, x, y) => { const c = f.geometry.coordinates[0]; let r = false; for (let i = 0, j = c.length - 1; i < c.length; j = i++) if ((c[i][1] > y) !== (c[j][1] > y) && x < (c[j][0] - c[i][0]) * (y - c[i][1]) / (c[j][1] - c[i][1]) + c[i][0]) r = !r; return r; };
/** Ages of a set of dated buildings: shares of the five eras and the year half of them are older than. */
export const ages = (years, ERAS) => { const l = [...years].sort((a, b) => a - b), o = ERAS.map(() => 0); for (const y of l) { let i = ERAS.length - 1; while (y < ERAS[i]) i--; o[i]++; } return { n: l.length, med: l[l.length >> 1] || 0, part: o.map((v) => (l.length ? v / l.length * 100 : 0)) }; };
