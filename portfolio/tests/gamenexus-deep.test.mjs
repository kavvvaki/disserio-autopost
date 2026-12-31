// The texts under the tools must say what the tools really do: the numbers are read from app.js.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DEEP } from '../sites/gamenexus/i18n/deep.mjs';
import * as R from '../sites/gamenexus/render.mjs';
import cfg from '../sites/gamenexus/site.config.mjs';
const app = readFileSync(new URL('../sites/gamenexus/app/app.js', import.meta.url), 'utf8');
const PATHS = { play: '/play/', guess: '/play/guess/', hl: '/play/higher-lower/', year: '/play/year/', swipe: '/swipe/', roulette: '/roulette/', tier: '/tier-list/', compare: '/compare/', tables: '/tables/' };
const Ls = {}; for (const l of [...Object.keys(DEEP), 'it']) Ls[l] = (await import(`../sites/gamenexus/i18n/${l}.mjs`)).default;
const get = (loc, p) => R.route({ locales: cfg.locales, loc, L: Ls[loc], assets: { 'site.css': '/a.css', 'app.js': '/a.js', [`g-${loc}.json`]: '/d.json' }, origin: 'https://gamenexus.disserio.com' }, `/${loc}${p}`);

test('the rules in the texts are the rules in the code', () => {
  for (const s of ['tries.length >= 6', 'tries.length >= 3) h.push(fill(G3.hintG', 'tries.length >= 4) h.push(fill(G3.hintY', '100 - off * 15', 'n >= 5) return over()', 'const TOTAL = 15', '.slice(0, 12)', 'items = c.slice(0, 10)', 'ids.length > 3) ids.shift()']) assert.ok(app.includes(s), s);
  assert.ok(R.GAMES.length > 2000);
  assert.ok(app.includes('st.counted !== dayKey()'), 'the streak is counted every day, not once');
});
test('every tool has a block in every language of the file; no prices', () => {
  for (const [l, T] of Object.entries(DEEP)) for (const k of Object.keys(PATHS)) {
    assert.ok(T[k].faq.length >= 3, `${l} ${k}`); assert.equal(T[k].how.length, DEEP.en[k].how.length); assert.equal(T[k].faq.length, DEEP.en[k].faq.length);
    assert.doesNotMatch(JSON.stringify(T[k]), /[$€₸₽]|USD|\bPro\b/, `${l} ${k}`);
  }
});
test('pages show the block and the same answers in FAQPage; other languages stay as they were', async () => {
  for (const [k, p] of Object.entries(PATHS)) {
    for (const l of Object.keys(DEEP)) { const h = (await get(l, p)).html, D = DEEP[l][k];
      const ld = [...h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].flatMap((m) => JSON.parse(m[1])).filter((x) => x['@type'] === 'FAQPage');
      assert.equal(ld.length, 1, p); assert.deepEqual(ld[0].mainEntity.map((x) => [x.name, x.acceptedAnswer.text]), D.faq); assert.equal((h.match(/<details><summary>/g) || []).length, D.faq.length); }
    const it = (await get('it', p)).html; assert.ok(!it.includes('"FAQPage"'), `it ${p}`);
  }
});
