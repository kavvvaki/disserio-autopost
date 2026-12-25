// The catalogue of games and how a run turns into a number and into points from 0 to 100. The scale is ours; it does not compare people.
export const SKILLS = { mind: ['iq', 'logic', 'fold', 'scales', 'gears', 'cubes', 'code', 'tower', 'space', 'numbers', 'math', 'marathon', 'odd', 'like', 'four', 'next', 'mirror', 'half', 'dice', 'heavy', 'route'], attention: ['hue', 'eye', 'schulte', 'stroop', 'attention', 'tangle', 'twin', 'differ', 'tally', 'middle', 'truth'], memory: ['paint', 'memory', 'digits', 'order', 'seen', 'n-back', 'pairs', 'backward', 'flash', 'missing'], speed: ['clock', 'speed', 'aim', 'dots', 'bigger', 'tap', 'go', 'sound'],
  maths: ['times', 'divide', 'percent', 'squares', 'hundred', 'minus', 'parts', 'letter', 'sign', 'chain', 'roman', 'binary', 'area', 'hours', 'dial', 'estimate', 'prime', 'units'], world: ['flags', 'ensign', 'europe', 'asia', 'africa', 'america', 'part', 'money', 'speech'] };
// The third set: every test that is not a plain choice, with the number of right answers a second that gives 100 points.
export const MODE = { marathon: 'marathon', times: 'type', divide: 'type', percent: 'type', squares: 'type', hundred: 'type', middle: 'sprint', truth: 'sprint', dots: 'sprint', bigger: 'sprint', tap: 'tap', go: 'go', sound: 'sound', pairs: 'pairs', backward: 'backward', flash: 'flash' }, RATE = { times: 0.6, divide: 0.55, percent: 0.4, squares: 0.45, hundred: 0.5, middle: 1.5, truth: 0.6, dots: 1, bigger: 1.3 };
export const GAMES = Object.values(SKILLS).flat(), skillOf = Object.fromEntries(Object.entries(SKILLS).flatMap(([s, a]) => a.map((g) => [g, s])));
export const LIMIT = { iq: 1500, fold: 300, cubes: 300, scales: 300, gears: 180, code: 300, tower: 300, hue: 45, logic: 300, space: 240, numbers: 300, round: 30, stroop: 45, math: 60 }, SHORT = { iq: 480, logic: 150, space: 120, numbers: 150, round: 30, stroop: 25, math: 30 }; // seconds
export const CHECKUP = ['speed', 'schulte', 'stroop', 'memory', 'logic', 'math'];
export const UNIT = { speed: 'ms', aim: 'ms', schulte: 's', clock: 's', eye: '%', code: 'n', tower: 'n', go: 'ms', sound: 'ms', pairs: 'n' }; // the rest are plain counts; for these less is better
const mean = (a) => a.reduce((s, x) => s + x, 0) / Math.max(1, a.length), cl = (v) => Math.max(0, Math.min(1, v)), count = (a) => a.filter(Boolean).length;
export const median = (a) => { const b = [...a].sort((x, y) => x - y), m = b.length >> 1; return !b.length ? 0 : b.length % 2 ? b[m] : (b[m - 1] + b[m]) / 2; };
const SCORE = {
  speed: (d) => { const v = Math.round(median(d.ms)); return { v, h: cl((600 - v) / 420), x: { f: Math.min(...d.ms), e: d.early } }; },
  aim: (d) => { const v = Math.round(median(d.ms)); return { v, h: cl((1300 - v) / 900) * cl(1 - d.miss / (d.ms.length * 2)), x: { m: d.miss, n: d.ms.length } }; },
  schulte: (d) => { const v = Math.round(d.sec * 10) / 10, k = d.n / 25; return { v, h: cl((90 * k - v) / (72 * k)), x: { m: d.bad, n: d.n } }; },
  stroop: (d) => ({ v: Math.max(0, d.ok - d.bad), h: cl((d.ok - d.bad) / d.sec / 1.1), x: { a: d.ok, m: d.bad } }),
  attention: (d) => ({ v: d.hit, of: d.all, h: cl((d.hit - d.wrong) / d.all), x: { m: d.all - d.hit, w: d.wrong, s: Math.round(d.sec) } }),
  memory: (d) => ({ v: d.best, h: cl((d.best - 2) / 7), x: { n: d.tries.length } }),
  digits: (d) => ({ v: d.best, h: cl((d.best - 2) / 9), x: { n: d.tries.length } }),
  order: (d) => ({ v: d.best, h: cl((d.best - 2) / 9), x: { n: d.tries.length } }),
  seen: (d) => ({ v: d.ok, of: d.n, h: cl((d.ok / d.n - 0.5) * 2), x: { m: d.n - d.ok } }),
  'n-back': (d) => ({ v: Math.max(0, d.hit - d.wrong), of: d.all, h: cl((d.hit - d.wrong) / Math.max(1, d.all)), x: { a: d.hit, m: d.all - d.hit, w: d.wrong } }),
  hue: (d) => ({ v: d.ok, h: cl(d.ok / 32), x: { m: d.bad } }),
  paint: (d) => { const v = mean(d.pts); return { v: Math.round(v), of: 100, h: cl(v / 100), x: { b: Math.max(...d.pts), w: Math.min(...d.pts) } }; },
  clock: (d) => { const v = Math.round(mean(d.err.map(Math.abs)) * 100) / 100, s = mean(d.err); return { v, h: cl(1 - v / 1.5), x: { b: Math.min(...d.err.map(Math.abs)) }, late: s > 0 }; },
  eye: (d) => { const v = Math.round(mean(d.err) * 10) / 10; return { v, h: cl(1 - v / 14), x: { b: Math.min(...d.err) } }; },
  code: (d) => ({ v: d.ok ? d.n : 9, h: d.ok ? cl((9.500 - d.n) / 6.500) : 0, x: { s: Math.round(d.sec) } }),
  tower: (d) => ({ v: d.moves, h: cl(1 - (d.moves / d.least - 1) / 1.5), x: { a: d.least, s: Math.round(d.sec) } }),
  math: (d) => ({ v: d.ok, h: cl(d.ok / d.sec / 0.5), x: { s: d.sec } }),
  type: (d, g) => ({ v: d.ok, h: cl(d.ok / d.sec / RATE[g]), x: { s: d.sec } }), sprint: (d, g) => { const v = Math.max(0, d.ok - d.bad); return { v, h: cl(v / d.sec / RATE[g]), x: { a: d.ok, m: d.bad } }; },
  tap: (d) => ({ v: d.n, h: cl((d.n - 20) / 60), x: {} }), pairs: (d) => ({ v: d.turns, h: cl(1 - (d.turns - 9) / 17), x: {} }), backward: (d) => ({ v: d.best, h: cl((d.best - 2) / 7), x: {} }), flash: (d) => ({ v: d.best, h: cl((d.best - 2) / 9), x: {} }),
  go: (d) => { const v = Math.round(median(d.ms)) || 900; return { v, h: cl((650 - v) / 370) * cl(1 - (d.wrong * 2 + d.miss) / d.n), x: { w: d.wrong, m: d.miss } }; }, sound: (d) => { const v = Math.round(median(d.ms)); return { v, h: cl((520 - v) / 370), x: { f: Math.min(...d.ms), e: d.early } }; },
  marathon: (d, g, items) => { const ok = d.ans.map((a, i) => a[0] === items[i].right), v = count(ok); return { v, ok, h: cl(v / 40), x: {} }; },
};
const choice = (d, items) => { const ok = items.map((it, i) => d.ans[i]?.[0] === it.right), n = items.length, right = count(ok), guess = items.reduce((s, it) => s + 1 / it.options.length, 0), done = d.ans.filter((a) => a && a[0] >= 0); return { v: right, of: n, ok, h: cl((right - guess) / (n - guess)), x: { s: done.length ? Math.round(done.reduce((s, a) => s + a[1], 0) / done.length / 1000) : 0, k: n - done.length } }; };
export const score = (g, d, items) => { const r = SCORE[g] ? SCORE[g](d, g, items) : MODE[g] ? SCORE[MODE[g]](d, g, items) : choice(d, items); return { ...r, h: Math.round(r.h * 1000) / 1000 }; };
export const better = (g, a, b) => (UNIT[g] ? a < b : a > b);
export const points = (h) => Math.round(h * 100);
export const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
// Three games a day, the same for everyone: a quick one, a memory one and a thinking one.
const DAY = { memory: ['memory', 'digits', 'order', 'seen', 'n-back'], mind: ['logic', 'space', 'numbers', 'math'] }; // only games every language has
export function dayPlan(key) { const n = Math.round(Date.parse(`${key}T00:00:00Z`) / 864e5), quick = ['schulte', 'speed', 'stroop', 'aim', 'attention'], seed = n * 7919; return [quick[n % 5], DAY.memory[(n + 2) % 5], DAY.mind[(n + 1) % 4]].map((g, i) => ({ g, seed: seed + i })); }
// A challenge travels inside the link: seed, number, points and the name of the sender. No server takes part.
const b64 = { to: (s) => btoa(unescape(encodeURIComponent(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''), from: (s) => decodeURIComponent(escape(atob(s.replace(/-/g, '+').replace(/_/g, '/')))) };
export const pack = ({ seed, v, h, name = '' }) => b64.to(JSON.stringify([1, seed, v, h, name.slice(0, 20)]));
export function unpack(s) { try { const [k, seed, v, h, name] = JSON.parse(b64.from(s)); return k === 1 && Number.isInteger(seed) && seed >= 0 && Number.isFinite(v) && h >= 0 && h <= 1 ? { seed, v, h, name: String(name || '').slice(0, 20) } : null; } catch { return null; } }
