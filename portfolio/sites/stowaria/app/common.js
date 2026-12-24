import { graph, reach, way } from '../engine/sea.mjs';
import { byAir } from '../engine/goods.mjs';
import { fill, speak } from '../engine/say.mjs';
export const C = JSON.parse(document.getElementById('sw-config').textContent), T = C.T, $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)], calm = matchMedia('(prefers-reduced-motion: reduce)').matches, N = speak(C.loc, C.u), up = (s) => s[0].toUpperCase() + s.slice(1), esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'), COLOR = { food: '#ff4a2b', wear: '#ffd02e', tech: '#00a86b', home: '#fff6ea' };
export { fill }; const get = (u) => fetch(u).then((r) => { if (!r.ok) throw new Error(u); return r.json(); });
export const store = { get(k) { try { return localStorage.getItem(`sw-${k}`); } catch { return null; } }, set(k, v) { try { localStorage.setItem(`sw-${k}`, v); } catch { /* private window */ } } };
export const base = () => Promise.all([get(C.net), get(C.world), get(C.land)]).then(([net, W, land]) => ({ G: graph(net), W, land })), book = {}, trade = (c) => book[c] ||= get(`/data/t/${c}.json?v=${C.v}`);
export const ways = ({ G, W }, to, list, closed) => { const T0 = reach(G, W, to, closed); return list.map(([iso, good]) => way(G, W, T0, iso, good && byAir(good))); };
/** Saved choice, then the country of the connection, then a guess by language. */
export async function mine() { const s = store.get('to'); if (s && C.names[s]) return s; const k = await Promise.race([fetch('/cdn-cgi/trace').then((r) => r.ok ? r.text() : '').then((x) => (/loc=([A-Z]{2})/.exec(x) || [])[1]).catch(() => 0), new Promise((r) => setTimeout(r, 1200))]); return C.names[k] ? k : C.def; }
export const lane = (w, o) => w && w.mode !== 'none' ? { pts: w.pts, mode: w.mode, w: 3, color: '#ff4a2b', ...o } : null;
