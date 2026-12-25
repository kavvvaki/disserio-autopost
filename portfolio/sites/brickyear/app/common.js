export const C = JSON.parse(document.getElementById('by-config').textContent), T = C.T, $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)], calm = matchMedia('(prefers-reduced-motion: reduce)').matches, esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
export { fill, plural } from '../engine/say.mjs'; import { fill } from '../engine/say.mjs';
const nf = new Intl.NumberFormat(C.loc), pf = new Intl.NumberFormat(C.loc, { style: 'percent', maximumFractionDigits: 0 }); export const num = (n) => nf.format(n), pct = (p) => pf.format(p / 100);
export const store = { get(k) { try { return localStorage.getItem(`by-${k}`); } catch { return null; } }, set(k, v) { try { localStorage.setItem(`by-${k}`, v); } catch { /* private window */ } } };
/** Saved city, then the country of the connection. */
export async function mine() { const s = store.get('city'); if (s && C.cities[s]) return s; const k = await Promise.race([fetch('/cdn-cgi/trace').then((r) => r.ok ? r.text() : '').then((x) => (/loc=([A-Z]{2})/.exec(x) || [])[1]).catch(() => 0), new Promise((r) => setTimeout(r, 1500))]); return { US: 'new-york', CA: 'new-york', MX: 'new-york', FR: 'paris', BE: 'paris', CH: 'paris', LU: 'paris', MC: 'paris' }[k] || 'amsterdam'; }
export const PERIOD = { 1800: 0, 1850: 1801, 1914: 1851, 1939: 1915, 1967: 1940, 1975: 1968, 1981: 1976, 1989: 1982, 1999: 1990, 2007: 2000, 2024: 2008 };
/** Words about the year of one building. */
export const built = (D, k) => { const y = D.year[k]; if (D.kind[k] === 2) return ['?', T.unk]; if (D.kind[k] === 1) return PERIOD[y] ? [`${PERIOD[y]}–${y}`, fill(T.by, { a: PERIOD[y], b: y })] : [`< ${y}`, fill(T.before, { b: y })]; return [String(y), T.built]; };
export const fail = (e) => { const m = $('#msg'); if (m) { m.hidden = false; m.textContent = /webgl2/.test(e.message) ? C.ui.gl : C.ui.fail; } $('.load')?.remove(); if (/webgl2/.test(e.message)) $('#map')?.classList.add('still'); document.body.classList.add('live'); console.warn(e.message); };
export const view = (id, V) => { const [x, y, d, a, p] = V[id]; return { x, y, d: d * (innerWidth < 900 ? .72 : 1), a, p }; };
