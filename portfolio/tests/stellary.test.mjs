// Stellary (space atlas): locales complete, astronomy matches known events, every page renders without leftovers.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as R from '../sites/space-atlas/render.mjs';
import * as S from '../sites/space-atlas/sky.mjs';
import cfg from '../sites/space-atlas/site.config.mjs';

const dir = new URL('../sites/space-atlas/i18n/', import.meta.url);
const paths = (o, p = '') => Object.entries(o).flatMap(([k, v]) => (v && typeof v === 'object' && !Array.isArray(v) ? paths(v, `${p}${k}.`) : [`${p}${k}`]));
const get = (o, p) => p.split('.').reduce((a, k) => a?.[k], o);
const ph = (s) => new Set(String(s).match(/\{\w+\}/g) || []);
const Ls = {}; for (const l of R.ALL_LOCALES) Ls[l] = (await import(new URL(`${l}.mjs`, dir))).default;

for (const loc of R.ALL_LOCALES) test(`stellary locale ${loc}`, () => {
  const L = Ls[loc];
  assert.deepEqual(paths(Ls.en).filter((p) => get(L, p) == null), []);
  for (const p of paths(Ls.en)) { const a = get(Ls.en, p); if (typeof a === 'string' && !p.startsWith('pages.')) assert.deepEqual([...ph(get(L, p))].sort(), [...ph(a)].sort(), `${loc} ${p}`); }
  assert.equal(L.live.dirs.length, 8);
});

test('astronomy matches known events', () => {
  const t = (s) => S.jd(new Date(s));
  assert.ok(S.planet('jupiter', t('2026-01-10T00:00Z')).elong > 178, 'Jupiter opposition 2026-01-10');
  assert.ok(Math.abs(S.planet('venus', t('2025-01-10T00:00Z')).elong - 47.2) < 0.5, 'Venus greatest elongation');
  assert.ok(Math.abs(S.planet('sun', t('2026-06-21T08:00Z')).dec - 23.44) < 0.05, 'solstice');
  const full = S.nextPhase(new Date('2026-12-15T00:00Z'), 180); // published: 2026-12-24 01:28 UTC
  assert.ok(Math.abs(full - new Date('2026-12-24T01:28Z')) < 90 * 60000, `full moon ${full.toISOString()}`);
  const r = S.riseSet(6.752, -16.716, 55.75, 37.62, new Date('2026-12-22T12:00Z')); // Sirius from Moscow
  assert.ok(r.rise && r.set && r.rise < r.transit && r.transit < r.set);
  assert.ok(S.riseSet(2.53, 89.26, 55.75, 37.62, new Date()).always, 'Polaris never sets in Moscow');
  assert.equal(S.tempFromBV(0.65), 5778);
});

test('every page renders, charts exist, under the asset limit', async () => {
  const all = R.staticPaths(null, cfg.locales);
  assert.equal(new Set(all).size, all.length, 'unique');
  assert.ok(all.length > 15000 && all.length < 19000, `pages ${all.length}`);
  const files = R.extraFiles(); assert.equal(Object.keys(files).filter((f) => f.startsWith('charts/')).length, 88);
  for (const [f, body] of Object.entries(files)) if (f.endsWith('.svg')) assert.ok(body.startsWith('<svg') && body.length < 400000, f);
  const assets = { 'site.css': '/a.css', 'app.js': '/a.js', 'index.json': '/i.json', 'sky.json': '/data/sky.json' };
  const sample = all.filter((_, i) => i % 61 === 0).concat(all.filter((p) => !/\/(star|messier|constellation)\//.test(p)));
  for (const p of sample) {
    const loc = p.split('/')[1];
    const r = await R.route({ locales: cfg.locales, loc, L: Ls[loc], assets, origin: 'https://stellary.disserio.com' }, p);
    assert.ok(!r.status, `${p} ${r.status}`);
    const visible = r.html.replace(/<script[\s\S]*?<\/script>/g, '');
    assert.ok(!/\{\w+\}|undefined|NaN|\[object/.test(visible), `leftover in ${p}: ${visible.match(/.{40}(\{\w+\}|undefined|NaN|\[object).{20}/)?.[0]}`);
    assert.ok(r.html.includes(`<html lang="${loc}"`));
  }
  const nf = await R.route({ locales: cfg.locales, loc: 'en', L: Ls.en, assets, origin: '' }, '/en/star/no-such-star/');
  assert.equal(nf.status, 404);
});
