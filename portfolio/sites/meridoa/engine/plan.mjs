// Splits sights into days: near ones together, each day inside the chosen number of hours. Straight-line distances, so all times are estimates.
export const TIME = { museum: 120, gallery: 90, castle: 90, temple: 40, ruins: 75, monument: 15, square: 20, park: 60, zoo: 150, beach: 120, nature: 90, tower: 45, bridge: 15, market: 60, quarter: 50, stage: 30, building: 20 };
export const GROUP = { museum: 'art', gallery: 'art', stage: 'art', castle: 'past', temple: 'past', ruins: 'past', monument: 'past', park: 'nature', zoo: 'nature', beach: 'nature', nature: 'nature', square: 'city', tower: 'city', bridge: 'city', market: 'city', quarter: 'city', building: 'city' };
const R = Math.PI / 180;
export const km = (a, b) => { const x = (b.lon - a.lon) * R * Math.cos((a.lat + b.lat) / 2 * R), y = (b.lat - a.lat) * R; return Math.hypot(x, y) * 6371; };
/** Way between two sights: on foot up to 2 km in a line, otherwise by transport. Streets are about 1.3 times longer than the line. */
export const leg = (a, b) => { const d = km(a, b) * 1.3; return d <= 2.6 ? { km: d, min: Math.round(d / 4.5 * 60), foot: true } : { km: d, min: Math.round(12 + d / 20 * 60), foot: false }; };
const way = (s) => s.slice(1).reduce((n, p, i) => n + km(s[i], p), 0);
export const order = (s) => { if (s.length < 3) return [...s]; let best = null; for (const st of s) { const left = s.filter((x) => x !== st), r = [st]; while (left.length) { left.sort((a, b) => km(r.at(-1), a) - km(r.at(-1), b)); r.push(left.shift()); } for (let go = true; go;) { go = false; for (let i = 0; i < r.length - 1; i++) for (let j = i + 1; j < r.length; j++) { const t = [...r.slice(0, i), ...r.slice(i, j + 1).reverse(), ...r.slice(j + 1)]; if (way(t) < way(r) - 1e-6) { r.splice(0, r.length, ...t); go = true; } } } if (!best || way(r) < way(best)) best = r; } return best; };
export const minutes = (s) => s.reduce((n, p) => n + TIME[p.k], 0) + s.slice(1).reduce((n, p, i) => n + leg(s[i], p).min, 0);
export function plan(places, { days, hours, groups, keep = [], drop = [] }) {
  const cap = hours * 60, out = Array.from({ length: days }, () => []), no = new Set(drop), must = new Set(keep);
  const list = places.filter((p) => !no.has(p.q) && (must.has(p.q) || groups.includes(GROUP[p.k]))).map((p) => ({ ...p, v: Math.log(p.s) * (p.d > 6 ? 0.55 : 1) + (must.has(p.q) ? 99 : 0) })).sort((a, b) => b.v - a.v);
  let sum = 0; const take = []; for (const p of list) { const t = TIME[p.k] + 14; if (sum + t > cap * days && !must.has(p.q)) continue; take.push(p); sum += t; if (sum > cap * days * 0.97) break; }
  if (!take.length) return out;
  // seeds: sights far from each other, then every sight goes to the nearest day that still has room
  const seeds = [take[0]]; while (seeds.length < Math.min(days, take.length)) seeds.push(take.filter((p) => !seeds.includes(p)).sort((a, b) => Math.min(...seeds.map((s) => km(s, b))) - Math.min(...seeds.map((s) => km(s, a))))[0]);
  seeds.forEach((s, i) => out[i].push(s)); const mid = (g) => ({ lat: g.reduce((n, p) => n + p.lat, 0) / g.length, lon: g.reduce((n, p) => n + p.lon, 0) / g.length }), rest = take.filter((p) => !seeds.includes(p));
  for (const p of rest) { const g = out.map((d, i) => [i, d.length ? km(mid(d), p) : 0]).sort((a, b) => a[1] - b[1]); for (const [i] of g) { const t = order([...out[i], p]); if (minutes(t) <= cap || must.has(p.q)) { out[i] = t; break; } } }
  return out.map(order);
}
/** A trip in a link: city page + "#t=" + days, hours, groups, month and the sights of each day. */
export const pack = (t) => [t.days, t.hours, t.groups.map((g) => g[0]).join(''), t.m, t.plan.map((d) => d.map((q) => (+q.slice(1)).toString(36)).join('.')).join('_')].join('~');
export const unpack = (s) => { const [d, h, g, m, p = ''] = s.split('~'); if (!(+d >= 1 && +d <= 14) || !(+h >= 3 && +h <= 12) || !(+m >= 0 && +m < 12)) return null; return { days: +d, hours: +h, groups: ['art', 'past', 'nature', 'city'].filter((x) => g.includes(x[0])), m: +m, plan: p.split('_').map((x) => x.split('.').filter((y) => /^[0-9a-z]{1,9}$/.test(y)).map((y) => `Q${parseInt(y, 36)}`)) }; };
