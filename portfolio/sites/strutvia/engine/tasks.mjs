// Ten tasks. Every task has a worked example that the tests check. Coordinates in metres, the road lies at y = 0.
import { MAT, mass, cost } from './statics.mjs';
import { LIGHT } from './light.mjs';
const CAR = [[0, 700], [2.6, 700]], TRUCK = [[0, 5000], [3.6, 7500], [4.9, 7500]], LONG = [[0, 6000], [3.6, 9000], [4.9, 9000], [10, 8000], [11.3, 8000]], TRAIN = Array.from({ length: 12 }, (_, i) => [Math.floor(i / 2) * 6 + (i % 2) * 2, 10000]);
export const RIDE = { car: CAR, truck: TRUCK, long: LONG, train: TRAIN };
export const TASKS = [
  { id: 'plank', L: 8, ride: 'car', fix: [[0, 0], [8, 0], [0, -4], [8, -4]], mats: ['deck', 'wood'], low: -6, high: 6, water: -8 },
  { id: 'river', L: 16, ride: 'truck', fix: [[0, 0], [16, 0], [0, -4], [16, -4]], mats: ['deck', 'wood', 'steel'], low: -6, high: 8, water: -9 },
  { id: 'air', L: 24, ride: 'truck', fix: [[0, 0], [24, 0]], mats: ['deck', 'steel', 'heavy'], low: 0, high: 8, water: -4 },
  { id: 'arch', L: 32, ride: 'long', fix: [[0, 0], [32, 0], [0, -8], [32, -8]], mats: ['deck', 'wood', 'steel', 'heavy'], low: -10, high: 4, water: -14 },
  { id: 'mast', L: 48, ride: 'truck', fix: [[0, 0], [48, 0], [24, -6], [-8, 0], [56, 0]], mats: ['deck', 'steel', 'heavy', 'cable'], low: -6, high: 16, water: -8 },
  { id: 'wood', L: 24, ride: 'long', fix: [[0, 0], [24, 0], [0, -8], [24, -8]], mats: ['deck', 'wood'], low: -10, high: 6, water: -14 },
  { id: 'crate', L: 0, span: [0, 16], hold: [[12, 4, 8000]], fix: [[0, 0], [0, 4], [0, 8]], mats: ['wood', 'steel', 'heavy', 'cable'], low: 0, high: 12, water: -8 },
  { id: 'tower', L: 0, span: [-4, 12], hold: [[2, 20, 20000, 30000], [6, 20, 20000, 30000]], fix: [[0, 0], [4, 0], [8, 0]], mats: ['wood', 'steel', 'heavy', 'cable'], low: 0, high: 22, water: null },
  { id: 'roof', L: 0, span: [0, 24], hold: [[4, 6, 6000], [8, 6, 6000], [12, 6, 6000], [16, 6, 6000], [20, 6, 6000]], fix: [[0, 0], [24, 0], [0, 4], [24, 4]], keep: [2, 0, 22, 4], mats: ['wood', 'steel', 'heavy', 'cable'], low: 0, high: 12, water: null },
  { id: 'train', L: 48, ride: 'train', fix: [[0, 0], [48, 0], [0, -12], [48, -12]], mats: ['deck', 'steel', 'heavy', 'cable'], low: -14, high: 10, water: -18 },
];
export const testOf = (t) => (t.ride ? { axles: RIDE[t.ride], L: t.L } : { hold: t.hold });
/** Builds a model from lines: [x1, y1, x2, y2, material]. */
export function model(t, lines) { const nodes = t.fix.map(([x, y]) => ({ x, y, fix: true })); for (const l of lines) if (l[4] === 'pier' && !nodes.some((n) => n.x === l[0] && n.y === l[1])) nodes.push({ x: l[0], y: l[1], fix: true }); const at = (x, y) => { let i = nodes.findIndex((n) => n.x === x && n.y === y); if (i < 0) { nodes.push({ x, y }); i = nodes.length - 1; } return i; }; for (const h of t.hold || []) at(h[0], h[1]); const members = []; for (const [a, b, c, d, m] of lines) { if (m === 'pier') continue; const p = at(a, b), q = at(c, d); if (p !== q && !members.some((e) => (e.a === p && e.b === q) || (e.a === q && e.b === p))) members.push({ a: p, b: q, m }); } return { nodes, members }; }
/** The road is laid already, people build only what carries it. */
export const road = (L) => Array.from({ length: L / 4 }, (_, i) => [i * 4, 0, i * 4 + 4, 0, 'deck']);
export const EXAMPLE = LIGHT;
/** Weight of the light solution without the road, kg, both planes. */
export const PAR = Object.fromEntries(TASKS.map((t) => [t.id, mass(model(t, EXAMPLE[t.id]))]));
/** Play money for a task: about two and a half times what the light solution costs. How hard a task is, 1 to 5: between the number of parts and the cost of that solution. */
export const BUDGET = Object.fromEntries(TASKS.map((t) => [t.id, Math.ceil(cost(EXAMPLE[t.id]) * 2.5 / 100) * 100]));
export const HARD = Object.fromEntries(TASKS.map((t) => { const n = EXAMPLE[t.id].filter((l) => l[4] !== 'deck').length; const c = cost(EXAMPLE[t.id]), a = n < 3 ? 1 : n < 10 ? 2 : n < 15 ? 3 : n < 20 ? 4 : 5, b = c < 300 ? 1 : c < 3000 ? 2 : c < 6000 ? 3 : c < 10000 ? 4 : 5; return [t.id, Math.floor((a + b) / 2)]; }));
export const stars = (id, kg) => (kg <= PAR[id] * 1.4 ? 3 : kg <= PAR[id] * 2.5 ? 2 : 1);
/** Free task: any span and any load. Limits: allowed materials, the largest number of parts, play money. */
export const free = (L, ride, { mats, parts = 0, budget = 0 } = {}) => ({ id: 'free', L, ride, parts, budget, rule: !!(mats || parts || budget), fix: [[0, 0], [L, 0], [0, -4], [L, -4], [0, -8], [L, -8], ...(L > 24 ? [[L / 2, -8]] : []), [-8, 0], [L + 8, 0]], mats: ['deck', ...(mats?.length ? mats : ['wood', 'steel', 'heavy', 'cable'])], piers: 6, low: -12, high: 14, water: -14 });
const KEY = { wood: 'w', steel: 's', heavy: 'h', cable: 'c', pier: 'p' }, BACK = Object.fromEntries(Object.entries(KEY).map(([k, v]) => [v, k])), c36 = (n) => n.toString(36);
/** Short text of a drawing for a link: two signs per joint and one for the material. A drawing on the one-metre grid starts with "-" and takes two signs per number. */
export const pack = (lines) => { const l = lines.filter((x) => x[4] !== 'deck'), fine = l.some((x) => x.slice(0, 4).some((v) => v % 2)); return fine ? `-${l.map((x) => x.slice(0, 4).map((v, i) => c36(v + (i % 2 ? 16 : 8)).padStart(2, '0')).join('') + KEY[x[4]]).join('')}` : l.map(([a, b, c, d, m]) => c36(a / 2 + 4) + c36(b / 2 + 8) + c36(c / 2 + 4) + c36(d / 2 + 8) + KEY[m]).join(''); };
export const unpack = (t, s) => { let l = []; if (/^([0-9a-z]{4}[wshcp]){0,150}$/.test(s)) l = (s.match(/.{5}/g) || []).map((q) => { const n = [...q.slice(0, 4)].map((x) => parseInt(x, 36)); return [n[0] * 2 - 8, n[1] * 2 - 16, n[2] * 2 - 8, n[3] * 2 - 16, BACK[q[4]]]; }); else if (/^-([0-9a-z]{8}[wshcp]){0,150}$/.test(s)) l = (s.slice(1).match(/.{9}/g) || []).map((q) => [...[0, 2, 4, 6].map((i) => parseInt(q.slice(i, i + 2), 36) - (i % 4 ? 16 : 8)), BACK[q[8]]]); return clean(t, l); };
/** Keeps only the parts that the rules of the task allow, each once, no more than 150. */
export const clean = (t, lines) => { const seen = new Set(), o = []; let piers = 0; for (const l of lines) { if (!Array.isArray(l) || l.length !== 5 || !l.slice(0, 4).every(Number.isInteger) || !allowed(t, l) || (l[4] === 'pier' && ++piers > (t.piers || 0))) continue; const k = [l.slice(0, 2), l.slice(2, 4)].map(String).sort().join() + (l[4] === 'pier'); if (seen.has(k) || o.length >= 150) continue; seen.add(k); o.push(l); } return o; };
export const area = (t) => [t.L ? (t.id === 'mast' || t.id === 'free' ? -8 : 0) : t.span[0], t.L ? t.L + (t.id === 'mast' || t.id === 'free' ? 8 : 0) : t.span[1]];
const inside = (t, x, y) => { const [a, b] = area(t); return x >= a && x <= b && y >= t.low && y <= t.high && !(t.keep && x > t.keep[0] && x < t.keep[2] && y > t.keep[1] - 1 && y < t.keep[3]); };
/** A part may stand here: inside the field, not too long and not inside the ground. */
export function allowed(t, [a, b, c, d, m]) { if (m === 'pier') return !!t.piers && a === c && b === d && a > 0 && a < t.L && b < 0 && b >= t.low; if (!t.mats.includes(m) || !inside(t, a, b) || !inside(t, c, d) || (a === c && b === d) || Math.hypot(c - a, d - b) > MAT[m].max + 1e-9) return false; if (t.L && m !== 'cable') for (const k of [.1, .5, .9]) { const x = a + (c - a) * k, y = b + (d - b) * k; if (y < 0 && (x < 0 || x > t.L)) return false; } return !(b === 0 && d === 0 && t.L && Math.min(a, c) >= 0 && Math.max(a, c) <= t.L); }
/** The rules of a free task as text for a link: span.load.materials.parts.budget, for example 24.truck.ws.12.5000 */
export const ruleText = (t) => [t.L, t.ride, ...(t.rule ? [t.mats.filter((m) => m !== 'deck').map((m) => KEY[m]).join(''), t.parts, t.budget] : [])].join('.');
export const ruleOf = (s) => { const [L, ride, m, p, b] = String(s).split('.'); if (![8, 16, 24, 32, 40, 48].includes(+L) || !RIDE[ride]) return null; const mats = [...new Set(m || '')].map((c) => BACK[c]).filter((x) => x && x !== 'pier'); return free(+L, ride, { mats: mats.length && mats.length < 4 ? mats : undefined, parts: Math.min(150, Math.max(0, parseInt(p, 10) || 0)), budget: Math.min(1e6, Math.max(0, parseInt(b, 10) || 0)) }); };
/** Tasks of the day and the ready modes: rules plus the task whose solution proves that they can be met. */
export const DAILY = [['16.truck.ws.6.2600', 'river'], ['24.truck.sh.16.6400', 'air'], ['24.long.w.20.3600', 'wood'], ['32.long.wsh.18.6000', 'arch'], ['8.car.w.2.300', 'plank'], ['16.car.w.6.1500', 'river'], ['24.car.s.16.5600', 'air'], ['32.truck.ws.18.5400', 'arch'], ['24.truck.w.14.2200', 'wood'], ['16.truck.s.5.2300', 'river'], ['32.car.ws.17.5200', 'arch'], ['24.long.ws.15.2100', 'wood']];
export const MODES = { wood: DAILY[2][0], few: DAILY[9][0], cheap: DAILY[3][0] };
export const today = (d = new Date()) => DAILY[Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5) % DAILY.length][0];
export const points = (t, g = 2) => { const o = [], [a, b] = area(t); for (let x = a; x <= b; x += g) for (let y = t.low; y <= t.high; y += g) if (inside(t, x, y) && !(t.L && y < 0 && (x < 0 || x > t.L))) o.push([x, y]); return o; };
