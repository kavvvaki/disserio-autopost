import test from 'node:test';
import assert from 'node:assert/strict';
import { turned, fits, clearRows, empty } from '../sites/corporate-bs/app/stack.js';
import { dailySeed } from '../sites/corporate-bs/app/extras.js';
import { PLUS } from '../sites/corporate-bs/plus.mjs';
import { NATIVE } from '../tools/words.mjs';
test('Meeting Stack: turning four times is a full circle, walls and the floor hold, full rows go away', () => {
  const s = [[0, 0], [1, 0], [2, 0], [0, 1]]; const key = (c) => c.map(String).sort().join(' '); assert.equal(key(turned(turned(turned(turned(s))))), key(s));
  const g = empty(); assert.ok(fits(g, s, 7, 14)); assert.ok(!fits(g, s, 8, 0)); assert.ok(!fits(g, s, 0, 15)); assert.ok(!fits(g, s, -1, 0));
  g[15].fill(1); g[14][3] = 2; assert.deepEqual(clearRows(g), [15]); assert.equal(g.length, 16); assert.equal(g[15][3], 2); assert.equal(g[15][0], 0);
  const two = empty(); two[14].fill(1); two[15].fill(1); assert.equal(clearRows(two).length, 2); assert.ok(two.every((r) => r.every((v) => !v)));
});
test('a bingo number always deals the same card; every language has the 2.0 texts', () => {
  const a = dailySeed(777), b = dailySeed(777); for (let i = 0; i < 30; i++) assert.equal(a(), b()); assert.notEqual(dailySeed(1)(), dailySeed(2)());
  assert.deepEqual(Object.keys(NATIVE).filter((l) => !PLUS[l]), []);
});
