// The texts under the tools: every number is worked out here by the same code that the tools use.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DEEP } from '../sites/mechanica/i18n/deep.mjs';
import { BASE, design } from '../sites/mechanica/sim/gears.mjs';
import { TASKS, sheet } from '../sites/mechanica/sim/tasks.mjs';
const has = (l, p, i, ...ns) => { const t = DEEP[l][p].rows[i][1]; for (const n of ns) { const v = String(+n.toFixed(2)); assert.match(t, new RegExp(`(^|[^\\d.,])${(l !== 'en' ? v.replace('.', ',') : v).replace('.', '\\.')}(?![\\d]|[.,]\\d)`), `${l} ${p} ${i}: ${v} in "${t}"`); } };
const D = (q) => { const d = design({ ...BASE, ...q }); assert.equal(d.stop, false); return d; }, out = (g) => 2 * (g.inner ? g.rim : g.tip);

test('gear sets', () => { for (const l in DEEP) {
  const a = D({}), b = D({ m: 1, z1: 20, z2: 40 }), c = D({ kind: 1 }), p = D({ kind: 2, z1: 18, z2: 18, n: 3 });
  has(l, 'gear-generator', 0, a.ratio, a.a, ...a.gears.map(out)); has(l, 'gear-generator', 1, b.ratio, b.a, ...b.gears.map(out)); has(l, 'gear-generator', 2, c.ratio, c.a, out(c.gears[1])); has(l, 'gear-generator', 3, p.zr, p.ratio); }
  assert.ok(design({ ...BASE, kind: 2, z1: 18, z2: 18, n: 5 }).bad.includes('fit'));
  assert.ok(design({ ...BASE, z1: 17 }).bad.includes('thin') && !design({ ...BASE, z1: 18 }).bad.includes('thin') && !design({ ...BASE, z1: 17, angle: 25 }).bad.includes('thin'));
  const g = D({ m: 3, z1: 21 }).gears[0]; assert.ok(Math.abs(out(g) / (21 + 2) - 3) < 1e-9, 'module from the outer diameter');
});
test('worksheet examples', () => { const A = (k, v) => TASKS[k][2](v), r = (k, v) => +A(k, v).toFixed(TASKS[k][3]);
  for (const l in DEEP) { has(l, 'worksheets', 0, r('swept', { b: 80, s: 90 })); has(l, 'worksheets', 1, r('sun', { s: 24, r: 72 })); has(l, 'worksheets', 2, r('outer', { r: 10, n: 400 })); has(l, 'worksheets', 3, r('stop', { v: 90, a: 5 })); has(l, 'worksheets', 4, r('hydro', { q: 30, p: 200 })); has(l, 'worksheets', 5, r('shaft', { t: 10, n: 3000 })); }
  const all = [...new Set(Object.values(TASKS).map((t) => t[0]))], one = sheet(7, 1, all, 13), two = sheet(7, 2, all, 13);
  assert.equal(one.length, 13); assert.deepEqual(one.map((x) => x.id), two.map((x) => x.id)); assert.notDeepEqual(one, two); assert.deepEqual(one, sheet(7, 1, all, 13));
});
test('practice: ten questions, half with pictures, four answers', () => { const s = readFileSync(new URL('../sites/mechanica/app/sections.js', import.meta.url), 'utf8'); for (const x of ['TOTAL = 10', 'pic: i % 2 === 0', '.slice(0, 3)]']) assert.ok(s.includes(x), x); });
test('languages match in shape; no prices', () => { for (const l in DEEP) { assert.doesNotMatch(JSON.stringify(DEEP[l]), /[$€₸₽]|USD/); for (const p of ['gear-generator', 'worksheets', 'practice']) { assert.equal(DEEP[l][p].rows.length, DEEP.en[p].rows.length); assert.equal(DEEP[l][p].faq.length, DEEP.en[p].faq.length); } } });
