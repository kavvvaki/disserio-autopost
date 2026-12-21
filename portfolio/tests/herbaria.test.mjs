// Herbaria: locale completeness, slugs, render smoke tests against built data (needs `node core/build.mjs` first).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import * as R from '../sites/plant-atlas/render.mjs';
import { slugify, idFromSlug, entitySlug, shardOf } from '../sites/plant-atlas/slug.mjs';

const dir = new URL('../sites/plant-atlas/i18n/', import.meta.url);
const en = (await import(new URL('en.mjs', dir))).default;
const paths = (o, p = '') => Object.entries(o).flatMap(([k, v]) => (v && typeof v === 'object' && !Array.isArray(v) ? paths(v, `${p}${k}.`) : [`${p}${k}`]));
const get = (o, p) => p.split('.').reduce((a, k) => a?.[k], o);
const ph = (s) => new Set(String(s).match(/\{\w+\}/g) || []);
const Ls = {}; for (const loc of R.ALL_LOCALES) Ls[loc] = (await import(new URL(`${loc}.mjs`, dir))).default;
const clean = (h) => h.replace(/<script[\s\S]*?<\/script>/g, '');

for (const loc of R.ALL_LOCALES) {
  test(`herbaria locale ${loc} complete, placeholders kept`, () => {
    const L = Ls[loc];
    assert.deepEqual(paths(en).filter((p) => get(L, p) == null), []);
    for (const p of paths(en)) { const a = get(en, p), b = get(L, p); if (typeof a === 'string' && !p.startsWith('pages.')) { const A = ph(a), B = ph(b); for (const x of B) assert.ok(A.has(x), `${loc} ${p} ${x}`); for (const x of A) assert.ok(B.has(x), `${loc} ${p} missing ${x}`); } }
    for (const g of R.GROUPS) assert.equal(L.groups[g]?.length, 2, `${loc} group ${g}`);
  });
}

test('slugs', () => {
  assert.equal(slugify('Шиповник собачий'), 'shipovnik-sobachiy');
  assert.equal(slugify('Tầm xuân'), 'tam-xuan');
  assert.equal(idFromSlug(entitySlug('Rosa canina', 146066)), 146066);
});

const DIST = new URL('../dist/herbaria.disserio.com/', import.meta.url);
const built = existsSync(new URL('../dist/_data/plant-atlas.json', import.meta.url));
test('render: home, plant, lists, families, 404', { skip: !built && 'build first' }, async () => {
  const data = JSON.parse(readFileSync(new URL('../dist/_data/plant-atlas.json', import.meta.url)));
  const assets = JSON.parse(readFileSync(new URL('../dist/_data/plant-atlas.assets.json', import.meta.url)));
  assert.ok(data.total > 30000, 'plants'); assert.ok(data.families.length > 100, 'families');
  const load = async (p) => { const f = new URL(`.${p}`, DIST); return existsSync(f) ? JSON.parse(readFileSync(f)) : null; };
  const top = data.top[0];
  for (const loc of ['en', 'ru', 'vi', 'kk']) {
    const ctx = { locales: R.ALL_LOCALES, loc, L: Ls[loc], data, assets, origin: 'https://herbaria.disserio.com', site: { indexable: true }, built: '2026-12-22', load };
    const home = await R.route(ctx, `/${loc}/`);
    assert.match(home.html, /<h1>/); assert.ok(!/\{\w+\}/.test(clean(home.html)), `${loc} home placeholders`);
    const page = await R.route(ctx, `/${loc}/plant/${entitySlug(top.l?.[loc] || top.tn, top.id)}/`);
    assert.equal(page.status || 200, 200);
    assert.match(page.html, /class="specimen"/); assert.match(page.html, /"@type":"Taxon"/); assert.match(page.html, /hreflang="ru"/);
    assert.ok(!/\{\w+\}/.test(clean(page.html)), `${loc} plant placeholders`);
    assert.ok((await R.route(ctx, `/${loc}/plant/wrong-${top.id}/`)).redirect, 'slug redirect');
    for (const p of ['/orchids/', '/mosses/', '/families/', '/endangered/', '/endangered/page/2/', '/about/', '/contact/']) { const r = await R.route(ctx, `/${loc}${p}`); assert.ok(r.html && !r.status, `${loc}${p}`); assert.ok(!/\{\w+\}/.test(clean(r.html)), `${loc}${p} placeholders`); }
    const f = data.families[0]; const fr = await R.route(ctx, R.urls.family(loc, f)); assert.ok(fr.html && !fr.status, `${loc} family`); assert.match(fr.html, /class="mini"/);
    assert.equal((await R.route(ctx, `/${loc}/plant/nope-1/`)).status, 404);
    assert.equal((await R.route(ctx, `/${loc}/orchids/page/9999/`)).status, 404);
  }
  assert.ok(existsSync(new URL(`d/${shardOf(top.id)}.json`, DIST)));
  assert.match(R.sitemapIndex('https://herbaria.disserio.com', R.ALL_LOCALES, data), /sitemaps\/en-0\.xml/);
  const all = await R.staticPaths(data, R.ALL_LOCALES, load);
  assert.equal(new Set(all).size, all.length, 'unique static paths');
  assert.ok(all.length > 15000 * 14 / 14, `static paths ${all.length}`);
});
