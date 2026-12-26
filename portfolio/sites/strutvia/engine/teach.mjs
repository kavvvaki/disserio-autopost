// Solutions that the hints and "Show a solution" draw: they are the shapes the hints talk about. The light ones found by the search (light.mjs) stay the measure for the stars.
import { LIGHT } from './light.mjs';
const both = (L, a) => { const s = new Set(); return [...a, ...a.map(([x, y, u, v, m]) => [L - x, y, L - u, v, m])].filter((l) => { const k = [l.slice(0, 2), l.slice(2, 4)].map(String).sort().join(); return !s.has(k) && s.add(k); }); }, run = (p, m) => p.slice(1).map((q, i) => [...p[i], ...q, m]), own = (l) => l.filter((x) => x[4] !== 'deck');
const Y = [-12, -8, -6, -4, -2, -2, -2], X = [0, 4, 8, 12, 16, 20, 24], w = 'wood';
export const TEACH = { ...Object.fromEntries(Object.entries(LIGHT).map(([k, l]) => [k, own(l)])),
  mast: both(48, [[24, -6, 24, 0, 'heavy'], [24, 0, 24, 8, 'heavy'], ...[4, 8, 12, 16, 20].map((x) => [x, 0, 24, 8, 'cable']), [-8, 0, 24, 8, 'cable']]),
  wood: both(24, [...run([[0, -8], [4, -4], [8, -2], [12, -2]], w), [4, -4, 4, 0, w], [8, -2, 8, 0, w], [12, -2, 12, 0, w], [0, 0, 4, -4, w], [4, 0, 8, -2, w], [4, -4, 8, 0, w], [8, 0, 12, -2, w]]),
  tower: LIGHT.tower.map((l) => (Math.max(l[1], l[3]) === 4 && l[1] !== l[3] ? [...l.slice(0, 4), 'heavy'] : l)),
  train: both(48, [...run(X.map((x, i) => [x, Y[i]]), 'heavy'), ...X.slice(1).map((x, i) => [x, 0, x, Y[i + 1], x < 9 ? 'heavy' : 'steel']), ...X.slice(0, 6).map((x, i) => [x, 0, x + 4, Y[i + 1], x ? 'steel' : 'heavy'])]) };
