// Ten tasks. Every task has a worked example that the tests check. Coordinates in metres, the road lies at y = 0.
import { MAT, mass } from './statics.mjs';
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
export function model(t, lines) { const nodes = t.fix.map(([x, y]) => ({ x, y, fix: true })), at = (x, y) => { let i = nodes.findIndex((n) => n.x === x && n.y === y); if (i < 0) { nodes.push({ x, y }); i = nodes.length - 1; } return i; }; for (const h of t.hold || []) at(h[0], h[1]); const members = []; for (const [a, b, c, d, m] of lines) { const p = at(a, b), q = at(c, d); if (p !== q && !members.some((e) => (e.a === p && e.b === q) || (e.a === q && e.b === p))) members.push({ a: p, b: q, m }); } return { nodes, members }; }
/** The road is laid already, people build only what carries it. */
export const road = (L) => Array.from({ length: L / 4 }, (_, i) => [i * 4, 0, i * 4 + 4, 0, 'deck']);
export const EXAMPLE = LIGHT;
/** Weight of the light solution without the road, kg, both planes. */
export const PAR = Object.fromEntries(TASKS.map((t) => [t.id, mass(model(t, EXAMPLE[t.id]))]));
export const stars = (id, kg) => (kg <= PAR[id] * 1.4 ? 3 : kg <= PAR[id] * 2.5 ? 2 : 1);
/** Free task: any span and any load. */
export const free = (L, ride) => ({ id: 'free', L, ride, fix: [[0, 0], [L, 0], [0, -4], [L, -4], [0, -8], [L, -8], ...(L > 24 ? [[L / 2, -8]] : []), [-8, 0], [L + 8, 0]], mats: ['deck', 'wood', 'steel', 'heavy', 'cable'], low: -12, high: 14, water: -14 });
const KEY = { wood: 'w', steel: 's', heavy: 'h', cable: 'c' }, BACK = Object.fromEntries(Object.entries(KEY).map(([k, v]) => [v, k])), c36 = (n) => n.toString(36);
/** Short text of a drawing for a link: two signs per joint and one for the material. */
export const pack = (lines) => lines.filter((l) => l[4] !== 'deck').map(([a, b, c, d, m]) => c36(a / 2 + 4) + c36(b / 2 + 8) + c36(c / 2 + 4) + c36(d / 2 + 8) + KEY[m]).join('');
export const unpack = (t, s) => (/^([0-9a-z]{4}[wshc]){0,150}$/.test(s) ? (s.match(/.{5}/g) || []).map((q) => { const n = [...q.slice(0, 4)].map((x) => parseInt(x, 36)); return [n[0] * 2 - 8, n[1] * 2 - 16, n[2] * 2 - 8, n[3] * 2 - 16, BACK[q[4]]]; }).filter((l) => allowed(t, l)) : []);
export const area = (t) => [t.L ? (t.id === 'mast' || t.id === 'free' ? -8 : 0) : t.span[0], t.L ? t.L + (t.id === 'mast' || t.id === 'free' ? 8 : 0) : t.span[1]];
const inside = (t, x, y) => { const [a, b] = area(t); return x >= a && x <= b && y >= t.low && y <= t.high && !(t.keep && x > t.keep[0] && x < t.keep[2] && y > t.keep[1] - 1 && y < t.keep[3]); };
/** A part may stand here: inside the field, not too long and not inside the ground. */
export function allowed(t, [a, b, c, d, m]) { if (!t.mats.includes(m) || !inside(t, a, b) || !inside(t, c, d) || (a === c && b === d) || Math.hypot(c - a, d - b) > MAT[m].max + 1e-9) return false; if (t.L && m !== 'cable') for (const k of [.1, .5, .9]) { const x = a + (c - a) * k, y = b + (d - b) * k; if (y < 0 && (x < 0 || x > t.L)) return false; } return !(b === 0 && d === 0 && t.L && Math.min(a, c) >= 0 && Math.max(a, c) <= t.L); }
export const points = (t) => { const o = [], [a, b] = area(t); for (let x = a; x <= b; x += 2) for (let y = t.low; y <= t.high; y += 2) if (inside(t, x, y) && !(t.L && y < 0 && (x < 0 || x > t.L))) o.push([x, y]); return o; };
