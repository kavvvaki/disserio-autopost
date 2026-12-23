// Normal Life Office: both locales have every string, every page renders without leftovers, data is complete.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as R from '../sites/normal-office/render.mjs';
import { APPS, DEPTS, CERTS, REASONS, CLAUSES, NEXT, STEPS, APPEAL_LEVELS } from '../sites/normal-office/data.mjs';
import cfg from '../sites/normal-office/site.config.mjs';
import en from '../sites/normal-office/i18n/en.mjs';
import ru from '../sites/normal-office/i18n/ru.mjs';

const paths = (o, p = '') => Object.entries(o).flatMap(([k, v]) => (v && typeof v === 'object' && !Array.isArray(v) ? paths(v, `${p}${k}.`) : [`${p}${k}`]));
const get = (o, p) => p.split('.').reduce((a, k) => a?.[k], o);
const ph = (s) => [...new Set(String(s).match(/\{\w+\}/g) || [])].sort();

test('ru has every en string with the same placeholders', () => {
  assert.deepEqual(paths(en).filter((p) => get(ru, p) == null), []);
  for (const p of paths(en)) { const a = get(en, p); if (typeof a === 'string') assert.deepEqual(ph(get(ru, p)), ph(a), p); else if (Array.isArray(a)) assert.equal(get(ru, p).length, a.length, p); }
});
test('data has both languages everywhere', () => {
  for (const x of [...APPS, ...DEPTS, ...CERTS]) for (const k of ['t', 'd', 'b', 'wait']) if (x[k]) assert.ok(x[k].en && x[k].ru, `${x.slug}.${k}`);
  for (const a of APPS) { assert.ok(DEPTS.some((d) => d.slug === a.dept), a.slug); assert.equal(a.req.en.length, a.req.ru.length, a.slug); }
  for (const g of [REASONS, CLAUSES, NEXT, STEPS, APPEAL_LEVELS]) assert.equal(g.en.length, g.ru.length);
  assert.equal(new Set(APPS.map((a) => a.slug)).size, APPS.length);
});
test('every page renders with no leftovers', async () => {
  const all = R.staticPaths(null, cfg.locales);
  assert.equal(new Set(all).size, all.length);
  for (const p of all) {
    const loc = p.split('/')[1];
    const r = await R.route({ locales: cfg.locales, loc, L: loc === 'ru' ? ru : en, assets: { 'site.css': '/a.css', 'app.js': '/a.js' }, origin: 'https://x' }, p);
    assert.ok(!r.status, p);
    const text = r.html.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, ' ');
    assert.ok(!/\{\w+\}|undefined|\[object/.test(text), `${p} leftover`);
  }
  assert.equal((await R.route({ locales: cfg.locales, loc: 'en', L: en, assets: {}, origin: 'https://x' }, '/en/apply/nope/')).status, 404);
});
test('third wave: wizard, index and complaint book pages exist in every locale and in the sitemap', async () => {
  const all = R.staticPaths(null, cfg.locales);
  for (const loc of cfg.locales) for (const p of ['wizard', 'index', 'complaints']) assert.ok(all.includes(`/${loc}/${p}/`), `${loc}/${p}`);
  const r = await R.route({ locales: cfg.locales, loc: 'en', L: en, assets: {}, origin: 'https://x' }, '/en/complaints/');
  assert.match(r.html, /data-book-form/); assert.match(r.html, /name="hp"/);
  assert.match((await R.route({ locales: cfg.locales, loc: 'en', L: en, assets: {}, origin: 'https://x' }, '/en/queue/')).html, /data-stages/);
});
test('complaint screening rejects links, phone numbers, insults and accepts plain complaints', async () => {
  const { screen } = await import('../deploy/normallife/worker.mjs');
  assert.equal(screen('The form asks for a stamp only this form provides.'), null);
  assert.equal(screen('Очередь к врачу на 2041 год, и это ещё повезло.'), null);
  assert.equal(screen('short'), 'short');
  assert.equal(screen('x'.repeat(10) + ' ' + 'y'.repeat(280)), 'long');
  assert.equal(screen('visit example.com for answers'), 'link');
  assert.equal(screen('write me at @someone please today'), 'link');
  assert.equal(screen('call me +7 912 345 67 89 tonight'), 'number');
  assert.equal(screen('this office is shit and slow'), 'words');
});
