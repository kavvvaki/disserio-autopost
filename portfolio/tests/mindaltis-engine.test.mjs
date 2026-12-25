import test from 'node:test';
import assert from 'node:assert/strict';
import { make, RULES, chiral, sumOf, rng, PICTURES } from '../sites/mindaltis/engine/items.mjs';
import { GAMES, SKILLS, CHECKUP, better, dayPlan, pack, unpack, points, score } from '../sites/mindaltis/engine/games.mjs';
const calc = (q) => { const [a, o, b] = q.trim().split(' '); return { '+': +a + +b, '−': a - b, '×': a * b, '÷': a / b }[o]; };
const N = 400, key = (o) => JSON.stringify(o);
test('every matrix has one answer: any rule that fits the eight cells gives the same ninth', () => {
  for (let s = 1; s <= N; s++) for (const it of make('logic', s)) {
    assert.equal(it.options.length, 6); assert.equal(new Set(it.options.map(key)).size, 6);
    for (const a of ['shape', 'fill', 'n', 'bar']) { const v = it.cells.map((c) => c[a]), ends = new Set();
      if (new Set(v).size === 1) ends.add(v[0]);
      for (const f of Object.values(RULES)) { const map = {}; let ok = true; v.forEach((x, i) => { const g = f(Math.floor(i / 3), i % 3); if (g in map && map[g] !== x) ok = false; map[g] = x; }); if (ok && new Set(Object.values(map)).size === 3) ends.add(map[f(2, 2)]); }
      assert.deepEqual([...ends], [it.options[it.right][a]], `${s} ${a}`); }
  }
});
test('turned figures: one true copy, three different mirror images', () => { for (let s = 1; s <= N; s++) for (const it of make('space', s)) { assert.ok(chiral(it.cells)); assert.equal(it.options.filter((o) => !o.m).length, 1); assert.equal(it.options[it.right].m, 0); assert.ok(it.deg >= 40 && it.deg <= 175); } });
test('numbers: options differ, the marked one is right', () => { for (let s = 1; s <= N; s++) for (const it of make('numbers', s)) {
  if (it.kind === 'compare') { assert.ok(it.val[it.right] > it.val[1 - it.right]); continue; }
  assert.equal(new Set(it.options).size, 5, key(it)); assert.equal(it.options[it.right], it.ans); assert.ok(it.shown.every(Number.isInteger) && it.shown.every((x) => x > 0), key(it));
} });
test('attention: 36 figures, 7 to 10 wanted', () => { for (let s = 1; s <= N; s++) for (const g of make('attention', s)) { assert.equal(g.cells.length, 36); assert.equal(g.hit.filter(Boolean).length, g.n); assert.ok(g.n >= 7 && g.n <= 10); } });
test('the right answer has no favourite place', () => { const c = Array(6).fill(0); let n = 0; for (let s = 1; s <= N; s++) for (const it of make('logic', s)) { c[it.right]++; n++; } assert.ok(c.every((x) => Math.abs(x - n / 6) < n / 6 * 0.15), c.join()); });
test('sums are right and stay whole and above zero', () => { const r = rng(5); for (let i = 0; i < 4000; i++) { const { q, a } = sumOf(r, i % 30), v = calc(q); assert.equal(v, a, q); assert.ok(Number.isInteger(a) && a > 0, q); } });
test('Schulte, colours, pictures and 2-back are well formed', () => { for (let s = 1; s <= N; s++) {
  assert.deepEqual([...make('schulte', s)].sort((a, b) => a - b), Array.from({ length: 25 }, (_, i) => i + 1));
  for (const q of make('stroop', s)) assert.ok(q.ink >= 0 && q.ink < 4 && q.word >= 0 && q.word < 4);
  for (const short of [true, false]) { const was = new Set(), a = make('seen', s, short); assert.equal(a.length, short ? 18 : 30); for (const { p, old } of a) { assert.ok(PICTURES.includes(p)); assert.equal(was.has(p), old); was.add(p); } const n = make('n-back', s, short), hits = n.filter((p, i) => i > 1 && p === n[i - 2]).length; assert.ok(n.every((p) => p >= 0 && p < 9)); assert.ok(hits >= 0); } } });
test('every game: same seed gives the same tasks, short runs are shorter', () => { for (const g of GAMES) { assert.deepEqual(make(g, 7), make(g, 7)); if (['logic', 'space', 'numbers', 'attention', 'schulte', 'aim', 'seen', 'n-back'].includes(g)) assert.ok(make(g, 7, true).length < make(g, 7).length, g); } });
test('games in six groups; the check-up touches the first four', () => { assert.equal(new Set(GAMES).size, GAMES.length); for (const k of ['mind', 'attention', 'memory', 'speed']) { const s = SKILLS[k]; assert.ok(s.some((g) => CHECKUP.includes(g))); } });
test('the daily set follows the date and mixes skills', () => { const seen = new Set(); for (let d = 1; d <= 28; d++) { const k = `2027-02-${String(d).padStart(2, '0')}`, p = dayPlan(k); assert.deepEqual(p, dayPlan(k)); assert.ok(SKILLS.memory.includes(p[1].g) && SKILLS.mind.includes(p[2].g)); p.forEach((x) => { assert.ok(GAMES.includes(x.g)); seen.add(x.g); }); } assert.equal(seen.size, 14); });
test('scores stay between 0 and 1 and grow with the result', () => {
  const S = (g, d, it) => score(g, d, it).h, all = make('logic', 3), full = { ans: all.map((x) => [x.right, 9000]) };
  assert.equal(S('logic', full, all), 1); assert.equal(S('logic', { ans: [] }, all), 0); assert.equal(score('logic', full, all).v, 8);
  const sp = score('speed', { ms: [300, 200, 250, 900, 240], early: 1 }); assert.equal(sp.v, 250); assert.equal(sp.x.f, 200); assert.ok(S('speed', { ms: [200], early: 0 }) > S('speed', { ms: [400], early: 0 }));
  assert.ok(S('aim', { ms: [500, 500], miss: 0 }) > S('aim', { ms: [500, 500], miss: 2 })); assert.ok(S('schulte', { n: 25, sec: 30, bad: 0 }) > S('schulte', { n: 25, sec: 60, bad: 0 })); assert.equal(S('stroop', { ok: 3, bad: 9, sec: 45 }), 0);
  assert.equal(S('attention', { hit: 8, all: 8, wrong: 0, sec: 9 }), 1); assert.equal(S('seen', { ok: 15, n: 30 }), 0); assert.equal(S('math', { ok: 30, sec: 60 }), 1); assert.equal(S('n-back', { hit: 0, wrong: 3, all: 7 }), 0); for (const g of ['memory', 'digits', 'order']) { assert.equal(S(g, { best: 0, tries: [] }), 0); assert.ok(S(g, { best: 7, tries: [] }) > S(g, { best: 5, tries: [] })); }
  assert.ok(better('speed', 200, 300)); assert.ok(better('math', 20, 10)); assert.equal(points(0.456), 46);
});
test('a challenge survives the link and rubbish does not', () => { const c = { seed: 123456, v: 31.4, h: 0.81, name: 'Жомарт 😀' }; const s = pack(c); assert.match(s, /^[\w-]+$/); assert.deepEqual(unpack(s), c); for (const x of ['', 'abc', '%%%', pack({ seed: -1, v: 1, h: 0.5 }), pack({ seed: 1, v: 1, h: 7 }), pack({ seed: 1.5, v: 1, h: 0.5 })]) assert.equal(unpack(x), null, x); assert.equal(unpack(pack({ ...c, name: 'x'.repeat(99) })).name.length, 20); });
