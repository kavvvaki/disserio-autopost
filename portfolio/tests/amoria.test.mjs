// Amoria v2: every locale mirrors English, the engine is stable, the secret match never leaks, every page renders.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as R from '../sites/amoria/render.mjs';
import cfg from '../sites/amoria/site.config.mjs';
import { person, quick, zodiacPair, chinesePair, animalOf, signOf, lifePath, namesPair } from '../sites/amoria/engine/compat.mjs';
import { TESTS, compare, deckOf, FREE_SET, WISHES, packAnswers, unpackAnswers } from '../sites/amoria/engine/tests.mjs';
import { SCENES, SCENE_KEYS, ending } from '../sites/amoria/engine/game.mjs';
import { handleMatch } from '../sites/amoria/api/match.mjs';
import { PLANS, PAY } from '../sites/amoria/pay/plans.mjs';

const L = {}; for (const l of cfg.locales) L[l] = (await import(`../sites/amoria/i18n/${l}.mjs`)).default;
const keys = (o, p = '') => Object.entries(o).flatMap(([k, v]) => (v && typeof v === 'object' ? keys(v, `${p}${k}.`) : [`${p}${k}`]));
const get = (o, k) => k.split('.').reduce((a, b) => a?.[b], o);
const ph = (s) => (String(s).match(/\{\w+\}/g) || []).sort().join();

test('every locale has every English key, the same placeholders and real translations', () => {
  const ref = keys(L.en);
  for (const [l, o] of Object.entries(L)) {
    const ks = new Set(keys(o));
    assert.deepEqual(ref.filter((k) => !ks.has(k)), [], `${l}: missing`);
    assert.deepEqual([...ks].filter((k) => !ref.includes(k)), [], `${l}: extra`);
    for (const k of ref) assert.equal(ph(get(o, k)), ph(get(L.en, k)), `${l}.${k}`);
    if (l !== 'en') assert.notEqual(o.home.h1, L.en.home.h1, `${l}: untranslated`);
    assert.equal(o.wishes.length, WISHES); assert.equal(o.loveQ.length, 10); assert.equal(o.sign.length, 12); assert.equal(o.animal.length, 12);
    for (const k of Object.keys(TESTS)) if (k !== 'love') { assert.equal(o.tests[k].q.length, TESTS[k].q, `${l}.${k}`); for (const q of o.tests[k].q) assert.equal(q[1].length, 4); }
    for (const k of SCENE_KEYS) assert.equal(o.game.scenes[k].length, 4, `${l}.game.${k}`);
  }
  assert.ok(cfg.locales.length >= 4);
});

test('compatibility engine: right signs, Chinese years, life paths, stable and in range', () => {
  assert.equal(signOf(3, 21), 0); assert.equal(signOf(1, 19), 9); assert.equal(signOf(12, 22), 9); assert.equal(signOf(2, 19), 11);
  assert.equal(animalOf(2000, 1, 20), 3); assert.equal(animalOf(2000, 2, 10), 4); assert.equal(animalOf(1984, 3, 1), 0);
  assert.equal(lifePath(1999, 3, 14), lifePath(1999, 3, 14)); assert.ok([1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 22].includes(lifePath(1987, 11, 29)));
  for (let a = 0; a < 12; a++) for (let b = 0; b < 12; b++) { const z = zodiacPair(a, b).score, c = chinesePair(a, b).score; assert.ok(z >= 30 && z <= 98 && c >= 30 && c <= 98); assert.equal(z, zodiacPair(b, a).score); }
  assert.equal(namesPair('Alina', 'Timur').score, namesPair('TIMUR', 'alina').score);
  const r = quick(person({ name: 'Alina', date: '1999-03-13' }), person({ name: 'Timur', date: '1997-06-26' }));
  assert.ok(r.total >= 30 && r.total <= 98 && r.zodiac && r.numbers && r.chinese);
});

test('tests for two: comparison and link packing', () => {
  const a = [0, 1, 2, 3, 0, 1, 2, 3, 0, 1]; assert.deepEqual(unpackAnswers(packAnswers(a), 10), a);
  assert.equal(compare('money', a, a).score, 100); assert.ok(compare('money', a, a.map((x) => 3 - x)).score < 60);
  assert.ok(compare('love', [0, 0, 0, 0, 0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0, 0, 0, 0]).score >= 95);
  assert.equal(ending({ love: 80, money: 50, calm: 60 }, 10), 'golden'); assert.equal(ending({ love: -1, money: 50, calm: 60 }, 4), 'love');
  for (const k of SCENE_KEYS) assert.equal(SCENES[k].length, 3);
});

test('secret match: partner sees only shared wishes, never the other answers, free deck enforced', async () => {
  const m = new Map(); const db = { get: async (k) => m.get(k) ?? null, put: async (k, v) => m.set(k, structuredClone(v)), delete: async (k) => m.delete(k) };
  const req = (u, b) => new Request(`https://a.x${u}`, b ? { method: 'POST', body: JSON.stringify(b) } : {});
  const A = Array(WISHES).fill(2); const B = Array(WISHES).fill(0); B[0] = 2; B[1] = 1; B[60] = 2; // 60 is not in the free deck
  const r = await (await handleMatch(req('/api/match', { name: 'A', deck: 'all', answers: packAnswers(A) }), db)).json();
  assert.equal((await handleMatch(req(`/api/match/${r.room}?t=nope`), db)).status, 403);
  assert.equal((await handleMatch(req(`/api/match/${r.room}/answer`, { t: r.a, answers: packAnswers(B) }), db)).status, 403);
  assert.equal((await handleMatch(req(`/api/match/${r.room}/answer`, { t: r.b, name: 'B', answers: packAnswers(B) }), db)).status, 200);
  assert.equal((await handleMatch(req(`/api/match/${r.room}/answer`, { t: r.b, name: 'B', answers: packAnswers(B) }), db)).status, 409);
  const v = await (await handleMatch(req(`/api/match/${r.room}?t=${r.b}`), db)).json();
  assert.deepEqual(v.matches, [[0, 'yes'], [1, 'maybe']]);
  assert.equal(JSON.stringify(v).includes('"a"'), false, 'raw answers never leave the server');
  assert.deepEqual(deckOf('all', false), FREE_SET); assert.equal(deckOf('intimacy', false).length, 12); assert.equal(deckOf('intimacy', true).length, 24);
  assert.equal((await handleMatch(req(`/api/match/${r.room}?t=${r.a}`), db, { now: Date.now() + 31 * 864e5 })).status, 410);
});

test('price as approved by the owner, payments off until set up', () => {
  assert.equal(PLANS.report.usd, 4.99); assert.equal(PLANS.report.kzt, 2490);
  assert.equal(PAY.on, false);
});

test('every page renders in every locale: no leftovers, right order on the home page', async () => {
  const all = R.staticPaths(null, cfg.locales); assert.equal(new Set(all).size, all.length);
  const per = all.length / cfg.locales.length; assert.ok(per > 180, `pages per locale ${per}`);
  for (const p of all) {
    const loc = p.split('/')[1];
    const r = await R.route({ locales: cfg.locales, loc, L: L[loc], assets: { 'site.css': '/a.css', 'app.js': '/a.js' }, origin: 'https://amoria.disserio.com', adsterra: { b728: 'x', b320: 'y', b300: 'z', native: 'n' } }, p);
    assert.ok(!r.status, `${p} → ${r.status}`);
    assert.ok(!/\{[a-z]+\}|undefined|NaN|\[object/.test(r.html.replace(/<script[\s\S]*?<\/script>/g, '')), `${p}: leftovers`);
    if (/\/(test|secret-match|full-report|ten-years-together|compatibility)\//.test(p)) assert.ok(!r.html.includes('data-adx='), `${p}: no ads on tests, results, game or payment`);
    if (p === `/${loc}/`) { assert.ok(r.html.indexOf('hero-result') < r.html.indexOf('id="check"')); assert.ok(!r.html.includes('class="adx-top"'), 'paid site: no top banner'); const cfg = JSON.parse((r.html.match(/data-adx='([^']+)'/) || [])[1] || '{}'); assert.ok(cfg.n && !cfg.b && !cfg.m && !cfg.s && !cfg.sb, 'paid site: native block only'); assert.ok(r.html.includes(L[loc].home.h1)); }
  }
});

test('sign pages: own texts, numbers from the engine, the same answers in FAQPage; other languages stay as they were', async () => {
  const { DEEP } = await import('../sites/amoria/i18n/deep.mjs'), ctx = (loc) => ({ locales: cfg.locales, loc, L: L[loc], assets: { 'site.css': '/a.css', 'app.js': '/a.js' }, origin: 'https://amoria.disserio.com' });
  for (const [l, D] of Object.entries(DEEP)) {
    assert.equal(D.sign.length, 12); assert.equal(new Set(D.sign.flat()).size, 48, l); assert.doesNotMatch(JSON.stringify(D), /[$€₸₽]/);
    for (let i = 0; i < 12; i++) {
      const p = R.urls.sign(l, i), h = (await R.route(ctx(l), p)).html, { faq } = R.signDeep(ctx(l), i), ld = [...h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].flatMap((m) => JSON.parse(m[1])).filter((x) => x['@type'] === 'FAQPage');
      assert.equal(ld.length, 1, p); assert.deepEqual(ld[0].mainEntity.map((x) => [x.name, x.acceptedAnswer.text]), faq); assert.doesNotMatch(faq.flat().join(), /\{|undefined/);
      const s = [...Array(12).keys()].filter((j) => j !== i).map((j) => zodiacPair(i, j).score); assert.ok(faq[0][1].includes(`${Math.max(...s)}%`)); assert.ok(faq[1][1].includes(`${Math.min(...s)}%`)); assert.ok(faq[2][1].includes(`${zodiacPair(i, i).score}%`));
      const best = [...Array(12).keys()].filter((j) => j !== i).sort((a, b) => zodiacPair(i, b).score - zodiacPair(i, a).score).slice(0, 3), F = { 0: 2, 1: 3, 2: 0, 3: 1 }; for (const j of best) assert.ok([i % 4, F[i % 4]].includes(j % 4), `${p} ${j}`);
    }
  }
  assert.deepEqual(Object.keys(DEEP).sort(), ['de', 'en', 'es', 'fr', 'pt', 'ru']); const de = (await R.route(ctx('it'), R.urls.sign('it', 0))).html; assert.ok(!de.includes('FAQPage') && !de.includes('sg4'));
});
