// Corporate BS: both locales complete, every phrase and generator list has both languages, all pages render cleanly.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as R from '../sites/corporate-bs/render.mjs';
import { PHRASES, CATS } from '../sites/corporate-bs/phrases.mjs';
import { BUZZ, REPLIES, TONES, BINGO, KPI, REVIEW, CRISES, INTERVIEW } from '../sites/corporate-bs/tools.mjs';
import cfg from '../sites/corporate-bs/site.config.mjs';
import en from '../sites/corporate-bs/i18n/en.mjs';
import ru from '../sites/corporate-bs/i18n/ru.mjs';

const paths = (o, p = '') => Object.entries(o).flatMap(([k, v]) => (v && typeof v === 'object' && !Array.isArray(v) ? paths(v, `${p}${k}.`) : [`${p}${k}`]));
const get = (o, p) => p.split('.').reduce((a, k) => a?.[k], o);
const ph = (s) => [...new Set(String(s).match(/\{\w+\}/g) || [])].sort();
test('ru mirrors en', () => {
  assert.deepEqual(paths(en).filter((p) => get(ru, p) == null), []);
  for (const p of paths(en)) { const a = get(en, p); if (typeof a === 'string') assert.deepEqual(ph(get(ru, p)), ph(a), p); else if (Array.isArray(a)) assert.equal(get(ru, p).length, a.length, p); }
});
test('content in both languages', () => {
  assert.equal(new Set(PHRASES.map((p) => p.slug)).size, PHRASES.length);
  for (const p of PHRASES) { assert.ok(CATS[p.cat], p.slug); for (const l of ['en', 'ru']) for (const k of ['p', 'm', 'r']) assert.ok(p[l][k], `${p.slug}.${l}.${k}`); }
  assert.ok(BUZZ.en.length > 40 && BUZZ.ru.length > 40); for (const g of [REPLIES, TONES, BINGO, CRISES, INTERVIEW]) assert.equal(g.en.length, g.ru.length);
  assert.ok(BINGO.en.length >= 24 && BINGO.ru.length >= 24);
  for (const l of ['en', 'ru']) { assert.equal(KPI[l].objs.length, KPI.en.objs.length); assert.equal(REVIEW[l].mid.length, REVIEW.en.mid.length); for (const r of REPLIES[l]) assert.equal(r.a.length, 3); }
});
test('every page renders with no leftovers', async () => {
  const all = R.staticPaths(null, cfg.locales); assert.equal(new Set(all).size, all.length);
  for (const p of all) {
    const loc = p.split('/')[1]; const r = await R.route({ locales: cfg.locales, loc, L: loc === 'ru' ? ru : en, assets: { 'site.css': '/a.css', 'app.js': '/a.js' }, origin: 'https://x' }, p);
    assert.ok(!r.status, p); const text = r.html.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, ' ');
    assert.ok(!/\{\w+\}|undefined|\[object/.test(text), `${p} leftover`);
  }
});
