// Amoria: both locales complete, every topic/scene/sign has both languages, every page renders without leftovers.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as R from '../sites/amoria/render.mjs';
import { TOPICS } from '../sites/amoria/topics.mjs';
import { SCENES, ENDINGS } from '../sites/amoria/game.mjs';
import { SIGNS, pair } from '../sites/amoria/zodiac.mjs';
import cfg from '../sites/amoria/site.config.mjs';
import en from '../sites/amoria/i18n/en.mjs';
import ru from '../sites/amoria/i18n/ru.mjs';

const paths = (o, p = '') => Object.entries(o).flatMap(([k, v]) => (v && typeof v === 'object' && !Array.isArray(v) ? paths(v, `${p}${k}.`) : [`${p}${k}`]));
const get = (o, p) => p.split('.').reduce((a, k) => a?.[k], o);
const ph = (s) => [...new Set(String(s).match(/\{\w+\}/g) || [])].sort();
test('ru mirrors en', () => {
  assert.deepEqual(paths(en).filter((p) => get(ru, p) == null), []);
  for (const p of paths(en)) { const a = get(en, p); if (typeof a === 'string') assert.deepEqual(ph(get(ru, p)), ph(a), p); else if (Array.isArray(a)) assert.equal(get(ru, p).length, a.length, p); }
});
test('content data is complete', () => {
  for (const t of TOPICS) for (const l of ['en', 'ru']) { assert.ok(t[l].pros.length >= 10 && t[l].cons.length >= 5, `${t.slug}.${l}`); assert.equal(t.en.pros.length, t.ru.pros.length); }
  for (const s of SCENES) for (const l of ['en', 'ru']) { assert.equal(s[l].length, 4, s.k); for (const a of s[l].slice(1)) assert.equal(a[1].length, 3); }
  for (const s of SCENES) assert.deepEqual(s.en.slice(1).map((a) => a[1]), s.ru.slice(1).map((a) => a[1]), `${s.k} effects match`);
  for (const e of Object.values(ENDINGS)) assert.ok(e.en.length === 2 && e.ru.length === 2);
  assert.equal(SIGNS.length, 12); for (const a of SIGNS) for (const b of SIGNS) { const p = pair(a, b); assert.ok(p.score >= 31 && p.score <= 98); }
  assert.equal(pair(SIGNS[0], SIGNS[5]).score, pair(SIGNS[0], SIGNS[5]).score);
});
test('every page renders with no leftovers', async () => {
  const all = R.staticPaths(null, cfg.locales); assert.equal(new Set(all).size, all.length); assert.ok(all.length > 330);
  for (const p of all) {
    const loc = p.split('/')[1]; const r = await R.route({ locales: cfg.locales, loc, L: loc === 'ru' ? ru : en, assets: { 'site.css': '/a.css', 'app.js': '/a.js' }, origin: 'https://x' }, p);
    assert.ok(!r.status, p); const text = r.html.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, ' ');
    assert.ok(!/\{\w+\}|undefined|NaN|\[object/.test(text), `${p} leftover`);
  }
});
