import test from 'node:test'; import assert from 'node:assert/strict'; import { sameNumbers } from '../tools/numbers.mjs';
test('a number word may become digits, but a number is never changed, added or lost', () => {
  for (const [e, r, t] of [['in a three by three table', 'три на три', 'tabella 3×3'], ['one to five minutes', 'одну-пять минут', '1〜5分'], ['an extra tenth of a second', 'десятая', '0,1 s'], ['the 2-back trainer', 'два шага назад', 'два кроки назад']]) assert.ok(sameNumbers(e, r, t), t);
  for (const [e, r, t] of [['one to five minutes', 'одну-пять', '1–6 min'], ['Up to 25 numbers', 'до 25 чисел', 'jusqu’à 52'], ['Up to 25 numbers', 'до 25 чисел', 'jusqu’à']]) assert.ok(!sameNumbers(e, r, t), t);
});
