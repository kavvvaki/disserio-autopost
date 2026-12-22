// Spend It All: both locales complete, every item has both languages and a price, all pages render cleanly.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as R from '../sites/spend-it-all/render.mjs';
import { ITEMS, CATS, MILESTONES, LIFESTYLES } from '../sites/spend-it-all/items.mjs';
import cfg from '../sites/spend-it-all/site.config.mjs';
import en from '../sites/spend-it-all/i18n/en.mjs';
import ru from '../sites/spend-it-all/i18n/ru.mjs';

const paths = (o, p = '') => Object.entries(o).flatMap(([k, v]) => (v && typeof v === 'object' && !Array.isArray(v) ? paths(v, `${p}${k}.`) : [`${p}${k}`]));
const get = (o, p) => p.split('.').reduce((a, k) => a?.[k], o);
const ph = (s) => [...new Set(String(s).match(/\{\w+\}/g) || [])].sort();
test('ru mirrors en', () => {
  assert.deepEqual(paths(en).filter((p) => get(ru, p) == null), []);
  for (const p of paths(en)) { const a = get(en, p); if (typeof a === 'string') assert.deepEqual(ph(get(ru, p)), ph(a), p); else if (Array.isArray(a)) assert.equal(get(ru, p).length, a.length, p); }
});
test('items and data', () => {
  assert.equal(new Set(ITEMS.map((i) => i.slug)).size, ITEMS.length);
  for (const i of ITEMS) { assert.ok(CATS.some((c) => c.slug === i.cat), i.slug); assert.ok(i.price >= 0 && i.price < 5e6, i.slug); for (const l of ['en', 'ru']) assert.ok(i[l].n && i[l].j, `${i.slug}.${l}`); }
  for (const c of CATS) assert.ok(ITEMS.some((i) => i.cat === c.slug) && c.en && c.ru, c.slug);
  for (const m of MILESTONES) assert.ok(m.en && m.ru); for (const s of LIFESTYLES) assert.ok(s.y > 0 && s.en.length === 2 && s.ru.length === 2);
});
test('every page renders with no leftovers', async () => {
  const all = R.staticPaths(null, cfg.locales); assert.equal(new Set(all).size, all.length);
  for (const p of all) {
    const loc = p.split('/')[1]; const r = await R.route({ locales: cfg.locales, loc, L: loc === 'ru' ? ru : en, assets: { 'site.css': '/a.css', 'app.js': '/a.js' }, origin: 'https://x' }, p);
    assert.ok(!r.status, p); const text = r.html.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, ' ');
    assert.ok(!/\{\w+\}|undefined|NaN|\[object/.test(text), `${p} leftover`);
  }
});
