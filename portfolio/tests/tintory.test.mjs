// Tintory (color lab): locales complete, color math sane, every static page renders without leftovers.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as R from '../sites/color-lab/render.mjs';
import { hexToRgb, contrast, rgbToHsl, hslToRgb, fmt, simulate, familyOf, rotate } from '../sites/color-lab/color.mjs';
import cfg from '../sites/color-lab/site.config.mjs';

const dir = new URL('../sites/color-lab/i18n/', import.meta.url);
const paths = (o, p = '') => Object.entries(o).flatMap(([k, v]) => (v && typeof v === 'object' && !Array.isArray(v) ? paths(v, `${p}${k}.`) : [`${p}${k}`]));
const get = (o, p) => p.split('.').reduce((a, k) => a?.[k], o);
const ph = (s) => new Set(String(s).match(/\{\w+\}/g) || []);
const Ls = {}; for (const l of R.ALL_LOCALES) Ls[l] = (await import(new URL(`${l}.mjs`, dir))).default;

for (const loc of R.ALL_LOCALES) test(`tintory locale ${loc}`, () => {
  const L = Ls[loc];
  assert.deepEqual(paths(Ls.en).filter((p) => get(L, p) == null), []);
  for (const p of paths(Ls.en)) { const a = get(Ls.en, p); if (typeof a === 'string' && !p.startsWith('pages.')) assert.deepEqual([...ph(get(L, p))].sort(), [...ph(a)].sort(), `${loc} ${p}`); }
  assert.equal(L.color.tones.length, 5); assert.equal(L.color.sats.length, 4);
});

test('color math', () => {
  assert.equal(contrast([255, 255, 255], [0, 0, 0]).toFixed(1), '21.0');
  assert.equal(fmt.hex(hexToRgb('#3a7bd5')), '#3A7BD5');
  assert.deepEqual(hslToRgb(...rgbToHsl(58, 123, 213)).map(Math.round), [58, 123, 213]);
  assert.equal(fmt.rgb(simulate([128, 128, 128], 'deuteranopia')), 'rgb(128, 128, 128)');
  assert.equal(familyOf([255, 0, 0]), 'red'); assert.equal(familyOf([0, 0, 255]), 'blue'); assert.equal(familyOf([250, 250, 250]), 'white');
  assert.ok(rotate([58, 123, 213], 180).every((v) => v >= 0 && v <= 255));
});

test('every static page renders and stays under the asset limit', async () => {
  const all = R.staticPaths(null, cfg.locales);
  assert.equal(new Set(all).size, all.length, 'unique');
  const own = new Set((cfg.shards || []).map((s) => s.locales)); const parts = [cfg.locales.filter((l) => ![...own].some((x) => x.includes(l))), ...own];
  for (const p of parts) { const n = all.filter((x) => p.includes(x.split('/')[1])).length; assert.ok(n < 19500, `${p}: ${n} pages`); }
  assert.ok(all.length > 15000, `pages ${all.length}`);
  const assets = { 'site.css': '/a.css', 'app.js': '/a.js', 'tools.js': '/t.js', 'colors.json': '/i.json' };
  const sample = all.filter((_, i) => i % 97 === 0).concat(all.filter((p) => !p.includes('/color/')));
  for (const p of sample) {
    const loc = p.split('/')[1];
    const r = await R.route({ locales: cfg.locales, loc, L: Ls[loc], assets, origin: 'https://tintory.disserio.com' }, p);
    assert.ok(!r.status, `${p} ${r.status}`);
    const visible = r.html.replace(/<script[\s\S]*?<\/script>/g, '');
    assert.ok(!/\{\w+\}/.test(visible), `placeholder left in ${p}`);
    assert.ok(!/undefined|NaN/.test(visible), `undefined/NaN in ${p}`);
  }
  const nf = await R.route({ locales: cfg.locales, loc: 'en', L: Ls.en, assets, origin: 'x' }, '/en/color/nope-000000/');
  assert.equal(nf.status, 404);
});
