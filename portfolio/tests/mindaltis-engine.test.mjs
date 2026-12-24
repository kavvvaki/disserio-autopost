import test from 'node:test';
import assert from 'node:assert/strict';
import { make, RULES, chiral, daily } from '../sites/mindaltis/engine/items.mjs';
import { result } from '../sites/mindaltis/engine/score.mjs';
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
test('the right answer has no favourite place', () => { const c = Array(6).fill(0); for (let s = 1; s <= N; s++) for (const it of make('logic', s)) c[it.right]++; const e = (N * 12) / 6; assert.ok(c.every((x) => Math.abs(x - e) < e * 0.15), c.join()); });
test('same seed gives the same tasks; the daily task follows the date', () => { assert.deepEqual(make('logic', 7), make('logic', 7)); assert.notDeepEqual(daily(new Date('2026-12-25')).item, daily(new Date('2026-12-26')).item); });
test('scores', () => {
  const it = make('logic', 3), all = { ans: it.map((x) => [x.right, 9000]) }; assert.equal(result('logic', all, it).h, 1); assert.equal(result('logic', { ans: [] }, it).h, 0);
  assert.equal(result('memory', { trials: [[3, 1], [4, 1], [5, 0], [5, 0]] }).best, 4); assert.equal(result('speed', { ms: Array(20).fill(300), early: 1 }).ms, 300);
  assert.equal(result('attention', { rounds: [[8, 8, 0, 9000]] }).h, 1);
});
