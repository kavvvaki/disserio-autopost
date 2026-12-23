// Stellary observatory: every language has every UI string, pages carry the 3D stage and its data, facts are sane.
import test from 'node:test'; import assert from 'node:assert/strict';
import OBS from '../sites/space-atlas/i18n/obs.mjs';
import { P, ORDER, MOONS, MISSIONS, FEATURES } from '../sites/space-atlas/facts.mjs';
import cfg from '../sites/space-atlas/site.config.mjs';
import * as R from '../sites/space-atlas/render.mjs';
const keys = (o, p = '') => Object.entries(o).flatMap(([k, v]) => (v && typeof v === 'object' && !Array.isArray(v) ? keys(v, `${p}${k}.`) : [`${p}${k}`]));
test('every locale has every observatory string', () => {
  const want = keys(OBS.en);
  for (const loc of cfg.locales) { assert.ok(OBS[loc], `no strings for ${loc}`); const have = new Set(keys(OBS[loc])); for (const k of want) assert.ok(have.has(k), `${loc} misses ${k}`); assert.equal(OBS[loc].rows.length, 11); assert.equal(OBS[loc].why.length, 11); }
});
test('facts cover all eight planets with plausible values', () => {
  assert.equal(ORDER.length, 8);
  for (const n of ORDER) { const p = P[n]; assert.ok(p.rKm > 2000 && p.rKm < 80000, n); assert.ok(p.el[0] > 0.3 && p.el[0] < 31, n); assert.ok(p.el[1] >= 0 && p.el[1] < 0.25, n); assert.ok(MISSIONS[n]?.length, n); }
  for (const list of Object.values(MOONS)) for (const [, a, d] of list) assert.ok(a > 1000 && d > 1);
  for (const [, lat, lon] of FEATURES.mars) assert.ok(Math.abs(lat) <= 90 && Math.abs(lon) <= 180);
});
const ctx = async (loc) => ({ locales: cfg.locales, loc, L: (await import(`../sites/space-atlas/i18n/${loc}.mjs`)).default, assets: { 'site.css': '/a.css', 'app.js': '/a.js', 'obs.js': '/o.js', 'index.json': '/i.json', 'sky.json': '/s.json' }, origin: 'https://stellary.disserio.com', built: '2026-12-23', adsterra: null });
test('home, 3D page and planet pages carry the stage; other pages do not', async () => {
  for (const loc of ['en', 'ru', 'kk']) {
    const c = await ctx(loc);
    const home = (await R.route(c, `/${loc}/`)).html; assert.match(home, /data-obs data-state="universe"/); assert.match(home, /"obs":\{"X":/); assert.equal((home.match(/<h1/g) || []).length, 1);
    const sys = (await R.route(c, `/${loc}/solar-system-3d/`)).html; assert.match(sys, /data-state="overview"/); assert.equal((sys.match(/<h1/g) || []).length, 1);
    const mars = (await R.route(c, `/${loc}/planets/mars/`)).html; assert.match(mars, /data-obs-body="mars"/); assert.equal((mars.match(/<h1/g) || []).length, 1);
    const star = (await R.route(c, `/${loc}/star/sirius/`)).html; assert.doesNotMatch(star, /data-obs/);
  }
});
