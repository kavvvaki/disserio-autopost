const R = Math.PI / 180, EARTH = 6371;
export const km = (a, b, c, d) => { const s = Math.sin((c - a) * R / 2) ** 2 + Math.cos(a * R) * Math.cos(c * R) * Math.sin((d - b) * R / 2) ** 2; return 2 * EARTH * Math.asin(Math.min(1, Math.sqrt(s))); };
/** Direction from the first point to the second: 0 north, 1 north-east … 7 north-west. */
export const side = (a, b, c, d) => { const y = Math.sin((d - b) * R) * Math.cos(c * R), x = Math.cos(a * R) * Math.sin(c * R) - Math.sin(a * R) * Math.cos(c * R) * Math.cos((d - b) * R); return Math.round(((Math.atan2(y, x) / R + 360) % 360) / 45) % 8; };
/** Nearest place from [[lat, lon, country], …]. */
export function nearest(P, la, lo) { let best = -1, m = Infinity; for (let i = 0; i < P.length; i++) { if (Math.abs(P[i][0] - la) * 111 > m) continue; const k = km(P[i][0], P[i][1], la, lo); if (k < m) { m = k; best = i; } } return { i: best, km: m, side: best < 0 ? 0 : side(P[best][0], P[best][1], la, lo) }; }
/** Search in names: beginnings first, accents ignored. */
export function find(names, en, q, max = 8) { const f = (s) => String(s || '').toLocaleLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/ё/g, 'е'), k = f(q.trim()), a = [], b = []; if (!k) return []; for (let i = 0; i < names.length && a.length < max; i++) { const x = f(names[i]), y = f(en[i]); if (x.startsWith(k) || y.startsWith(k)) a.push(i); else if (b.length < max && (x.includes(k) || y.includes(k))) b.push(i); } return [...a, ...b].slice(0, max); }
