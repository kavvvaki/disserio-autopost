// Every task is made here from a seed, so the report can show the same task again. No tasks are copied from published tests.
export const TESTS = ['logic', 'memory', 'attention', 'speed', 'space', 'numbers'];
export const LIMIT = { logic: 480, space: 360, numbers: 420, round: 30 }; // seconds
export const rng = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const int = (r, n) => Math.floor(r() * n), pick = (r, a) => a[int(r, a.length)];
export const shuffle = (r, a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = int(r, i + 1); [b[i], b[j]] = [b[j], b[i]]; } return b; };

// ---- logic: 3×3 matrices. A cell is { shape 0-3, fill 0-2, n 1-3, bar 0-3 or -1 }.
const VALUES = { shape: [0, 1, 2, 3], fill: [0, 1, 2], n: [1, 2, 3], bar: [0, 1, 2, 3] };
export const RULES = { row: (r) => r, col: (r, c) => c, up: (r, c) => (r + c) % 3, down: (r, c) => (r - c + 3) % 3 };
const same = (a, b) => a.shape === b.shape && a.fill === b.fill && a.n === b.n && a.bar === b.bar;
export function matrix(r, k) {
  const vary = shuffle(r, ['shape', 'fill', 'n', 'bar']).slice(0, k), rules = shuffle(r, Object.keys(RULES)), base = { shape: int(r, 4), fill: 0, n: 1, bar: -1 };
  const law = vary.map((a, i) => ({ a, rule: rules[i], v: shuffle(r, VALUES[a]).slice(0, 3) }));
  const cell = (y, x) => law.reduce((o, l) => ({ ...o, [l.a]: l.v[RULES[l.rule](y, x)] }), { ...base });
  const cells = [0, 1, 2].flatMap((y) => [0, 1, 2].map((x) => cell(y, x))), right = cells[8];
  // Wrong answers differ from the right one in one or two features, first of all in the features the rules use.
  const near = []; const alt = (o, a) => { const l = law.find((z) => z.a === a), vs = l ? l.v : a === 'bar' ? [-1] : VALUES[a]; return vs.filter((v) => v !== o[a]).map((v) => ({ ...o, [a]: v })); };
  const add = (o) => { if (!same(o, right) && !near.some((q) => same(q, o))) near.push(o); };
  const one = shuffle(r, vary.flatMap((a) => alt(right, a))), rest = shuffle(r, ['shape', 'fill', 'n'].filter((a) => !vary.includes(a)).flatMap((a) => alt(right, a)));
  one.slice(0, 3).forEach(add); shuffle(r, one.flatMap((o) => vary.flatMap((a) => alt(o, a)))).slice(0, 6).forEach((o) => near.length < 5 && add(o)); [...one, ...rest].forEach((o) => near.length < 5 && add(o));
  for (const o of rest) for (const a of vary) for (const q of alt(o, a)) if (near.length < 5) add(q);
  const options = shuffle(r, [right, ...near.slice(0, 5)]);
  return { kind: 'matrix', k, cells: cells.slice(0, 8), options, right: options.findIndex((o) => same(o, right)), law: law.map(({ a, rule }) => [a, rule]) };
}
const LOGIC = [1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4];

// ---- space: a figure of squares and four turned copies, three of which are mirror images.
const norm = (cs) => { const x = Math.min(...cs.map((c) => c[0])), y = Math.min(...cs.map((c) => c[1])); return cs.map(([a, b]) => [a - x, b - y]).sort((p, q) => p[0] - q[0] || p[1] - q[1]).join(';'); };
const mirror = (cs) => cs.map(([x, y]) => [-x, y]), quarter = (cs) => cs.map(([x, y]) => [-y, x]);
export const chiral = (cs) => { let m = mirror(cs); for (let i = 0; i < 4; i++) { if (norm(m) === norm(cs)) return false; m = quarter(m); } return true; };
export function turn(r, size, min, max) {
  let cs; do { cs = [[0, 0]]; while (cs.length < size) { const [x, y] = pick(r, cs), [a, b] = pick(r, [[1, 0], [-1, 0], [0, 1], [0, -1]]), n = [x + a, y + b]; if (!cs.some((c) => c[0] === n[0] && c[1] === n[1])) cs.push(n); } } while (!chiral(cs));
  const deg = (min + int(r, (max - min) / 5 + 1) * 5) * (r() < 0.5 ? 1 : -1), a = int(r, 36) * 5;
  const options = shuffle(r, [{ m: 0, deg }, { m: 1, deg: a }, { m: 1, deg: a + 60 }, { m: 1, deg: a + 120 }]);
  return { kind: 'turn', cells: cs, options, right: options.findIndex((o) => !o.m), deg: Math.abs(deg) };
}
const SPACE = [[4, 40, 70], [4, 60, 100], [5, 40, 80], [5, 70, 110], [5, 90, 135], [5, 110, 160], [6, 60, 100], [6, 90, 130], [6, 110, 160], [6, 130, 175], [7, 70, 110], [7, 100, 145], [7, 120, 170], [7, 135, 175]];

// ---- numbers: the next member of a row, or the larger of two values.
const SERIES = {
  add: (r) => { const d = 3 + int(r, 9), a = 2 + int(r, 20); return { v: { d }, s: (i) => a + d * i, near: [d - 1, d + 1, -d, 2 * d] }; },
  mul: (r) => { const m = 2 + int(r, 2), a = 2 + int(r, 4); return { v: { m }, s: (i) => a * m ** i, len: 5, near: [m, -m, a * m, -a * m, 2 * m] }; },
  alt: (r) => { const p = 6 + int(r, 7), q = 2 + int(r, 3), a = 5 + int(r, 15); return { v: { p, q }, s: (i) => a + Math.ceil(i / 2) * p - Math.floor(i / 2) * q, near: [p + q, -(p + q), p, -q, 1] }; },
  grow: (r) => { const d = 2 + int(r, 3), f = 1 + int(r, 5), a = 1 + int(r, 9); return { v: { d }, s: (i) => a + f * i + (d * i * (i - 1)) / 2, near: [d, -d, 2 * d, 1, -1] }; },
  sum: (r) => { const a = 1 + int(r, 5), b = a + 1 + int(r, 5), s = [a, b]; while (s.length < 8) s.push(s.at(-1) + s.at(-2)); return { v: {}, s: (i) => s[i], near: [a, -b, b, 2, -1] }; },
  mix: (r) => { const a = 2 + int(r, 9), b = 30 + int(r, 20), p = 3 + int(r, 5), q = 2 + int(r, 4); return { v: { p, q }, s: (i) => (i % 2 ? b - q * ((i - 1) / 2) : a + p * (i / 2)), near: [p, -p, q, -q, 1] }; },
  dbl: (r) => { const k = 1 + int(r, 4), s = [1 + int(r, 4)]; while (s.length < 8) s.push(s.at(-1) * 2 + k); return { v: { k }, s: (i) => s[i], len: 5, near: [k, -k, 2 * k, -2 * k, 1] }; },
};
export function series(r, type) {
  const o = SERIES[type](r), len = o.len || 6, shown = Array.from({ length: len }, (_, i) => o.s(i)), ans = o.s(len), set = [ans];
  for (const d of [...shuffle(r, o.near), 1, -1, 2, -2, 3, 5]) if (set.length < 5 && ans + d > 0 && !set.includes(ans + d)) set.push(ans + d);
  const options = shuffle(r, set); return { kind: 'series', type, shown, options, right: options.indexOf(ans), v: o.v, ans };
}
export function compare(r, share) {
  for (;;) {
    const p = share ? [[5 * (3 + int(r, 14)), 20 * (2 + int(r, 8))], [5 * (3 + int(r, 14)), 20 * (2 + int(r, 8))]] : [0, 1].map(() => { const b = 5 + int(r, 9); return [2 + int(r, b - 3), b]; });
    const val = p.map(([a, b]) => (share ? (a * b) / 100 : a / b)), gap = Math.abs(val[0] - val[1]) / Math.max(...val);
    if (gap > 0.04 && gap < 0.14 && p[0][1] !== p[1][1] && p[0][0] !== p[1][0]) return { kind: 'compare', share, options: p, val, right: val[0] > val[1] ? 0 : 1 };
  }
}
const NUMBERS = ['add', 'mul', 'cmp', 'alt', 'grow', 'cmp', 'mix', 'sum', 'pct', 'dbl', 'grow', 'pct'];

export function make(test, seed) {
  const r = rng(seed);
  if (test === 'logic') return LOGIC.map((k) => matrix(r, k));
  if (test === 'space') return SPACE.map((x) => turn(r, ...x));
  if (test === 'numbers') return NUMBERS.map((t) => (t === 'cmp' ? compare(r, false) : t === 'pct' ? compare(r, true) : series(r, t)));
  if (test === 'attention') return Array.from({ length: 6 }, () => { // 36 figures, 7 to 10 of them are the wanted one
    const want = { shape: int(r, 4), fill: int(r, 3), n: 1, bar: int(r, 4) }, n = 7 + int(r, 4), out = Array.from({ length: n }, () => want);
    while (out.length < 36) { const a = pick(r, ['shape', 'fill', 'bar']), o = { ...want, [a]: pick(r, VALUES[a]) }; if (!same(o, want)) out.push(o); }
    const cells = shuffle(r, out); return { want, cells, hit: cells.map((c) => same(c, want)), n };
  });
  return null;
}
export const daily = (d = new Date()) => { const day = d.toISOString().slice(0, 10), seed = +day.replace(/-/g, ''); return { day, item: matrix(rng(seed), 2) }; };
export const path = (r, len) => { const out = [int(r, 16)]; while (out.length < len) { const n = int(r, 16); if (n !== out.at(-1)) out.push(n); } return out; };
