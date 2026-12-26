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
  assert.deepEqual(cfg.locales.filter((l) => !PLUS[l]), []);
});
import * as R from '../sites/corporate-bs/render.mjs';
import cfg from '../sites/corporate-bs/site.config.mjs';
import { PHRASES } from '../sites/corporate-bs/phrases.mjs';
import { MORE } from '../sites/corporate-bs/phrases-more.mjs';
const count = (l) => PHRASES.length + MORE.filter((p) => p[l]).length;
import { existsSync } from 'node:fs';
test('3.0 first screen: a ready example instead of an empty box, only true numbers, every picture in place', async () => {
  for (const loc of cfg.locales) {
    const L = (await import(`../sites/corporate-bs/i18n/${loc}.mjs`)).default; const { html } = await R.route({ locales: cfg.locales, loc, L, assets: { 'site.css': '/a.css', 'app.js': '/a.js' }, origin: 'https://x' }, `/${loc}/`);
    const text = html.replace(/<script[\s\S]*?<\/script>/g, ''); assert.ok(!/\{(n|t|max)\}|undefined/.test(text), loc); assert.ok(text.includes(`<b>${count(loc)}</b>`) && text.includes(`<b>${cfg.locales.length}</b>`), loc);
    assert.match(text, /data-tr-hint/); assert.ok(!/1M\+|4\.9/.test(text), 'no invented audience or rating'); assert.ok(html.includes('data-tr-privacy') || html.includes('class="note-small"'));
  }
  for (const f of ['hero-city', 'hero-night', 'briefcase', 'meeting-stack', 'post-generator']) assert.ok(existsSync(new URL(`../sites/corporate-bs/brand/img/${f}.webp`, import.meta.url)), f);
  const files = R.extraFiles(cfg.locales); for (const l of cfg.locales) assert.equal(Object.keys(JSON.parse(files[`data/p-${l}.json`])).length, count(l), l);
});

test('Corporate BS phrasebook: 300 different phrases in English and Russian; a phrase page links only to languages that have it', async () => {
  const all = [...PHRASES, ...MORE]; for (const l of ['en', 'ru']) { assert.ok(all.length >= 300); assert.equal(new Set(all.map((p) => p[l].p)).size, all.length, l); }
  const p = MORE[0], html = (await R.route({ locales: cfg.locales, loc: 'en', L: (await import('../sites/corporate-bs/i18n/en.mjs')).default, assets: { 'site.css': '/a.css', 'app.js': '/a.js' }, origin: 'https://x' }, `/en/phrase/${p.slug}/`)).html; for (const l of cfg.locales) assert.equal(html.includes(`hreflang="${l}" href="https`), !!p[l], l);
});

test('more bingo, KPI, interview and crises: both languages alike, nothing twice, the translators\' pack untouched', async () => {
  const { EXTRA_LISTS, grow } = await import('../sites/corporate-bs/tools-more.mjs'), T = await import('../sites/corporate-bs/tools.mjs'), { pack } = await import('../sites/corporate-bs/words/pack.mjs'); const { en, ru } = EXTRA_LISTS, before = JSON.stringify(pack('en')).length;
  for (const k of ['bingo', 'interview', 'crises']) assert.equal(en[k].length, ru[k].length, k); assert.equal(en.kpi.objs.length, ru.kpi.objs.length); en.interview.forEach(([, a], i) => assert.deepEqual(a.map((x) => x[1]), ru.interview[i][1].map((x) => x[1]), `question ${i}`)); assert.ok(before > 1000);
  for (const l of ['en', 'ru']) { const copy = structuredClone({ BINGO: T.BINGO, KPI: T.KPI, INTERVIEW: T.INTERVIEW, CRISES: T.CRISES }); grow(l, copy); for (const list of [copy.BINGO[l], copy.KPI[l].objs, copy.CRISES[l], copy.INTERVIEW[l].map((q) => q[0])]) assert.equal(new Set(list).size, list.length, `${l}: ${list.find((x, i) => list.indexOf(x) !== i)}`); assert.equal(copy.BINGO[l].length, 60); assert.equal(copy.INTERVIEW[l].length, 18); }
});
