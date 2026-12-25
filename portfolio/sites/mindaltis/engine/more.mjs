// The second set of tasks: overlays, folded paper, stacks of cubes, scales, gears, a secret code, a tower, shades, colours, time and the eye. All are made from a seed.
import { rng, shuffle, matrix, series, turn } from './items.mjs';
const int = (r, n) => Math.floor(r() * n), pick = (r, a) => a[int(r, a.length)], near = (r, ans, ds) => { const s = [ans]; for (const d of [...shuffle(r, ds), 1, -1, 2, -2, 3, 4]) if (s.length < 5 && ans + d > 0 && !s.includes(ans + d)) s.push(ans + d); const options = shuffle(r, s); return { options, right: options.indexOf(ans), ans }; };

// ---- overlays: the third picture of a row is made from the first two. A picture is a set of eight lines (bits).
export const OPS = { xor: (a, b) => a ^ b, or: (a, b) => a | b, and: (a, b) => a & b };
const bits = (n) => { let c = 0; for (; n; n &= n - 1) c++; return c; };
export function over(r, op) {
  const mask = (k) => shuffle(r, [0, 1, 2, 3, 4, 5, 6, 7]).slice(0, k).reduce((s, i) => s | (1 << i), 0), [lo, hi] = { xor: [2, 4], or: [1, 3], and: [4, 6] }[op];
  for (;;) {
    const g = [0, 1, 2].map(() => { const a = mask(lo + int(r, hi - lo + 1)), b = mask(lo + int(r, hi - lo + 1)); return [a, b, OPS[op](a, b)]; }), flat = g.flat(), right = flat[8];
    if (flat.some((x) => !x) || g.some(([a, b, c]) => a === b || c === a || c === b) || new Set(flat).size < 8) continue;
    const cols = [0, 1, 2].map((x) => [0, 1, 2].map((y) => g[y][x])), bad = Object.values(OPS).some((f) => [g, cols].some((t) => t.slice(0, 2).every(([a, b, c]) => f(a, b) === c) && f(t[2][0], t[2][1]) !== right)); if (bad) continue; // no other reading may give another answer
    const set = [right], add = (x) => { if (x && set.length < 6 && !set.includes(x)) set.push(x); }; shuffle(r, [...Object.values(OPS).map((f) => f(flat[6], flat[7])), flat[6], flat[7]]).slice(0, 3).forEach(add); shuffle(r, [0, 1, 2, 3, 4, 5, 6, 7]).forEach((i) => add(right ^ (1 << i)));
    const options = shuffle(r, set); return { kind: 'over', op, cells: flat.slice(0, 8), options, right: options.indexOf(right) };
  }
}
// ---- paper: a sheet of 4×4 cells is folded in half a few times and punched. `folds` name the half that moves: R, L, T, B.
export function unfold(folds, holes) {
  let reg = [0, 3, 0, 3], lay = new Map(); for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) lay.set(`${x},${y}`, [[x, y, 0]]); const steps = [reg];
  folds.forEach((f, j) => { const [a, b, c, d] = reg, mx = (a + b + 1) / 2, my = (c + d + 1) / 2, move = (x, y) => (f === 'R' ? x >= mx : f === 'L' ? x < mx : f === 'B' ? y >= my : y < my), next = new Map();
    for (const [k, v] of lay) { const [x, y] = k.split(',').map(Number), m = move(x, y), nx = m && 'RL'.includes(f) ? a + b - x : x, ny = m && 'TB'.includes(f) ? c + d - y : y, key = `${nx},${ny}`; next.set(key, [...(next.get(key) || []), ...v.map(([p, q, s]) => [p, q, m ? s | (1 << j) : s])]); }
    lay = next; reg = f === 'R' ? [a, mx - 1, c, d] : f === 'L' ? [mx, b, c, d] : f === 'B' ? [a, b, c, my - 1] : [a, b, my, d]; steps.push(reg); });
  const all = holes.flatMap(([x, y]) => lay.get(`${x},${y}`)); return { steps, all, mask: all.reduce((s, [x, y]) => s | (1 << (y * 4 + x)), 0) };
}
export function fold(r, n, punches = 1) {
  for (;;) {
    const folds = []; let w = 4, h = 4; while (folds.length < n) { const f = pick(r, ['R', 'L', 'T', 'B']), side = 'RL'.includes(f); if ((side ? w : h) < 2) continue; if (side) w /= 2; else h /= 2; folds.push(f); }
    const [a, b, c, d] = unfold(folds, []).steps.at(-1), cells = []; for (let y = c; y <= d; y++) for (let x = a; x <= b; x++) cells.push([x, y]); const holes = shuffle(r, cells).slice(0, Math.min(punches, cells.length)), u = unfold(folds, holes), right = u.mask;
    const flip = (m, f) => { let o = 0; for (let i = 0; i < 16; i++) if (m & (1 << i)) { const [x, y] = f(i % 4, i >> 2); o |= 1 << (y * 4 + x); } return o; }, of = (l) => l.reduce((s, [x, y]) => s | (1 << (y * 4 + x)), 0), set = [right], add = (m) => { if (m && set.length < 5 && !set.includes(m)) set.push(m); };
    const wrong = [...folds.map((_, j) => of(u.all.filter((q) => !(q[2] & (1 << j))))), ...cells.map((q) => unfold(folds, [q, ...holes.slice(1)]).mask), flip(right, (x, y) => [3 - x, y]), flip(right, (x, y) => [x, 3 - y]), flip(right, (x, y) => [y, x])]; shuffle(r, wrong).forEach(add); for (const i of shuffle(r, u.all)) add(right ^ (1 << (i[1] * 4 + i[0]))); for (let i = 0; i < 16; i++) add(right ^ (1 << ((i * 7) % 16)));
    const options = shuffle(r, set); return { kind: 'fold', folds, holes, steps: u.steps, options, right: options.indexOf(right), n: bits(right) };
  }
}
// ---- cubes: heights on a square floor. The top of every column can be seen at least in part, so the picture has one answer.
export const seenTop = (H, x, y) => { const n = H.length, h = H[y][x], at = (a, b) => (a < n && b < n ? H[b][a] : 0), hid = (p, q) => { for (let k = 0; k < n; k++) if (at(x + k + p, y + k + q) >= h + k + 1 || at(x + k + 1, y + k + 1) >= h + k + 1) return true; return false; }; return !hid(1, 0) || !hid(0, 1); };
export function cubes(r, n, top) {
  for (;;) { const H = Array.from({ length: n }, () => Array.from({ length: n }, () => int(r, top + 1))), sum = H.flat().reduce((a, b) => a + b, 0); if (sum < n * n * top * 0.4 || Math.max(...H.flat()) < top || !H.every((row, y) => row.every((_, x) => seenTop(H, x, y)))) continue; return { kind: 'cubes', H, ...near(r, sum, [1, -1, 2, -2, 3, -3]) }; }
}
// ---- scales: three figures; the circle weighs one. Each level hides the answer one step deeper.
const row = (s, n) => Array(n).fill(s);
export function scales(r, level) {
  const O = 0, A = 1, B = 2; let show, ask, ans;
  if (level === 1) { const a = 2 + int(r, 3), b = 1 + int(r, 3); show = [[[A], row(O, a)], [[B], [A, ...row(O, b)]]]; ask = [B]; ans = a + b; }
  if (level === 2) { const a = 2 + int(r, 3), x = 1 + int(r, 2 * a - 2); show = [[[A], row(O, a)], [[B, ...row(O, x)], [A, A]]]; ask = [B]; ans = 2 * a - x; }
  if (level === 3) { const b = 1 + int(r, 3), q = 1 + int(r, 3); show = [[[A, B], row(O, 2 * b + q)], [[A], [B, ...row(O, q)]]]; ask = [A]; ans = b + q; }
  if (level === 4) { const b = 2 + int(r, 3), a = 1 + int(r, 2 * b - 2); show = [[[A], row(O, a)], [[B, B], [A, ...row(O, 2 * b - a)]]]; ask = [A, B]; ans = a + b; }
  return { kind: 'scales', level, show, ask, ...near(r, ans, [1, -1, 2, -2, 3]) };
}
// ---- gears on a honeycomb: neighbours always touch. 0 clockwise, 1 anticlockwise, 2 cannot move at all.
const HEX = [[1, 0], [0, 1], [-1, 1], [-1, 0], [0, -1], [1, -1]];
export function turnOf(at, dir) { const d = at.map(() => -1); d[0] = dir; const go = [0]; let jam = false; while (go.length) { const i = go.pop(); at.forEach(([a, b], j) => { if (!HEX.some(([x, y]) => at[i][0] + x === a && at[i][1] + y === b)) return; if (d[j] < 0) { d[j] = 1 - d[i]; go.push(j); } else if (d[j] === d[i]) jam = true; }); } return jam ? 2 : d.at(-1); }
export function gears(r, n) {
  const want = pick(r, n > 3 ? [0, 0, 1, 1, 2] : [0, 1]);
  for (;;) { const at = [[0, 0]]; let ok = true; while (at.length < n && ok) { const free = HEX.map(([x, y]) => [at.at(-1)[0] + x, at.at(-1)[1] + y]).filter(([a, b]) => !at.some((q) => q[0] === a && q[1] === b)); if (free.length) at.push(pick(r, free)); else ok = false; } if (!ok) continue;
    const X = at.map(([a, b]) => a + b / 2), Y = at.map(([, b]) => b * 0.866); if (Math.max(...Y) - Math.min(...Y) > 2.7 || Math.max(...X) - Math.min(...X) > 5) continue; const dir = int(r, 2); if (turnOf(at, dir) === want) return { kind: 'gears', at, dir, n, options: [0, 1, 2], right: want }; }
}
// ---- the big test: 40 tasks from eight kinds, easy ones first; the short one has 12.
const L = { matrix: [1, 2, 2, 3, 3, 4], over: ['or', 'xor', 'and', 'xor', 'or'], series: ['add', 'alt', 'mul', 'grow', 'mix', 'sum', 'dbl'], turn: [[4, 40, 80], [5, 70, 110], [6, 60, 100], [6, 110, 160], [7, 120, 170]], fold: [[1, 1], [2, 1], [2, 1], [2, 2], [3, 1]], cubes: [[3, 2], [3, 3], [4, 2], [4, 3]], scales: [1, 2, 3, 4], gears: [3, 5, 6, 7] };
const S = { matrix: [2, 3], over: ['or', 'xor'], series: ['alt', 'grow'], turn: [[5, 70, 110]], fold: [[1, 1], [2, 1]], cubes: [[3, 3]], scales: [2], gears: [5] };
const MAKE = { matrix: (r, k) => matrix(r, k), over, series: (r, t) => series(r, t), turn: (r, a) => turn(r, ...a), fold: (r, a) => fold(r, ...a), cubes: (r, a) => cubes(r, ...a), scales, gears };
export const AREA = { matrix: 'pat', over: 'pat', series: 'num', scales: 'num', turn: 'spa', fold: 'spa', cubes: 'spa', gears: 'mec' };
// ---- a tower of four rings on three pegs; every state is the list of pegs, small ring first.
export const moves = (s) => { const o = []; for (let a = 0; a < 3; a++) { const i = s.indexOf(a); if (i < 0) continue; for (let b = 0; b < 3; b++) { const j = s.indexOf(b); if (b !== a && (j < 0 || j > i)) { const n = [...s]; n[i] = b; o.push(n); } } } return o; };
const spread = (s) => { const d = new Map([[s.join(''), 0]]), q = [s]; for (const x of q) for (const n of moves(x)) if (!d.has(n.join(''))) { d.set(n.join(''), d.get(x.join('')) + 1); q.push(n); } return d; };
export const least = (a, b) => spread(a).get(b.join(''));
export const TOWER = [4, 7, 10], CODE = ['duck', 'star', 'heart', 'car', 'tree', 'cup'], TRIES = 8;
export const marks = (secret, guess) => { const hit = guess.filter((x, i) => x === secret[i]).length; return { hit, near: guess.filter((x) => secret.includes(x)).length - hit }; };
// Colour distance as the eye sees it (OKLab): 0 is the same colour, about 0.02 is hard to tell apart.
export function lab(h, s, l) { const a = (s / 100) * Math.min(l / 100, 1 - l / 100), f = (n) => { const k = (n + h / 30) % 12, v = l / 100 - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)); return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }, [R, G, B] = [f(0), f(8), f(4)], x = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B), y = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B), z = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B); return [0.2104542553 * x + 0.793617785 * y - 0.0040720468 * z, 1.9779984951 * x - 2.428592205 * y + 0.4505937099 * z, 0.0259040371 * x + 0.7827717662 * y - 0.808675766 * z]; }
export const close = (a, b) => { const p = lab(...a), q = lab(...b); return Math.max(0, Math.round(100 * (1 - Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) / 0.3))); };
export function makeMore(test, seed, short) {
  const r = rng(seed);
  if (test === 'iq') return Object.entries(short ? S : L).flatMap(([k, a]) => a.map((x, i) => ({ d: (i + 0.5) / a.length, k, x }))).sort((a, b) => a.d - b.d).map(({ k, x }) => MAKE[k](r, x));
  if (test === 'fold') return [[1, 1], [1, 2], [2, 1], [2, 1], [2, 2], [3, 1], [3, 1], [3, 2]].map((a) => fold(r, ...a));
  if (test === 'cubes') return [[3, 2], [3, 2], [3, 3], [3, 3], [4, 2], [4, 3], [4, 3], [4, 4]].map((a) => cubes(r, ...a));
  if (test === 'scales') return [1, 1, 2, 2, 3, 3, 4, 4].map((l) => scales(r, l));
  if (test === 'gears') return [3, 4, 4, 5, 5, 6, 6, 7, 7, 8].map((n) => gears(r, n));
  if (test === 'code') return shuffle(r, CODE).slice(0, 4);
  if (test === 'tower') return TOWER.map((n) => { for (;;) { const a = Array.from({ length: 4 }, () => int(r, 3)), b = [...spread(a)].filter(([, d]) => d === n); if (b.length) return { from: a, to: [...pick(r, b)[0]].map(Number), n }; } });
  if (test === 'hue') return Array.from({ length: 70 }, (_, i) => { const k = Math.min(7, 2 + Math.floor((i + 1) / 2)); return { k, at: int(r, k * k), h: int(r, 360), l: 0.62 + r() * 0.12, d: Math.max(0.009, 0.11 * 0.92 ** i) * (r() < 0.5 ? 1 : -1) }; });
  if (test === 'paint') return Array.from({ length: 5 }, () => [int(r, 360), 40 + int(r, 46), 34 + int(r, 34)]);
  if (test === 'clock') return shuffle(r, [3, 5, 8, 10]);
  if (test === 'eye') return shuffle(r, [...shuffle(r, [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [2, 5]]).slice(0, 3).map(([a, b]) => ({ t: 'line', a, b, v: a / b })), ...[0, 1, 2].map(() => ({ t: 'size', v: 0.25 + r() * 0.6 })), ...shuffle(r, [30, 45, 60, 75, 120, 135, 150]).slice(0, 3).map((a) => ({ t: 'angle', a, v: a / 180 }))]).map((q) => ({ ...q, s: r() < 0.5 ? r() * 0.12 : 1 - r() * 0.12 }));
  return null;
}
