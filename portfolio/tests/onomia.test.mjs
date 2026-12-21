// Onomia: locale completeness, slugs/letters, render smoke tests against built data (needs `node core/build.mjs` first).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import * as R from '../sites/name-atlas/render.mjs';
import { slugify, idFromSlug, nameSlug, letterOf, letterKey, shardOf } from '../sites/name-atlas/slug.mjs';

const dir = new URL('../sites/name-atlas/i18n/', import.meta.url);
const en = (await import(new URL('en.mjs', dir))).default;
const paths = (o, p = '') => Object.entries(o).flatMap(([k, v]) => (v && typeof v === 'object' && !Array.isArray(v) ? paths(v, `${p}${k}.`) : [`${p}${k}`]));
const get = (o, p) => p.split('.').reduce((a, k) => a?.[k], o);
const ph = (s) => new Set(String(s).match(/\{\w+\}/g) || []);
const Ls = {}; for (const loc of R.ALL_LOCALES) Ls[loc] = (await import(new URL(`${loc}.mjs`, dir))).default;

for (const loc of R.ALL_LOCALES) {
  test(`onomia locale ${loc} complete, placeholders kept`, () => {
    const L = Ls[loc];
    assert.deepEqual(paths(en).filter((p) => get(L, p) == null), []);
    for (const p of paths(en)) { const a = get(en, p), b = get(L, p); if (typeof a === 'string' && !p.startsWith('pages.')) { const A = ph(a); for (const x of ph(b)) assert.ok(A.has(x), `${loc} ${p} ${x}`); } }
  });
}

test('slugs and letters', () => {
  assert.equal(slugify('Анна'), 'anna');
  assert.equal(slugify('Jürgen'), 'jurgen');
  assert.equal(idFromSlug(nameSlug('John', 4925477)), 4925477);
  assert.equal(letterOf('İsmail', 'en'), 'i');
  assert.equal(letterOf('Émile', 'fr'), 'e');
  assert.equal(letterOf('Анна', 'ru'), 'а');
  assert.equal(letterOf('Анна', 'en'), '#');
  assert.equal(letterKey('а'), 'u430');
});

const DIST = new URL('../dist/onomia.disserio.com/', import.meta.url);
const built = existsSync(new URL('../dist/_data/name-atlas.json', import.meta.url));
test('render: home, name, lists, 404', { skip: !built && 'build first' }, async () => {
  const data = JSON.parse(readFileSync(new URL('../dist/_data/name-atlas.json', import.meta.url)));
  const assets = JSON.parse(readFileSync(new URL('../dist/_data/name-atlas.assets.json', import.meta.url)));
  assert.ok(data.n > 40000, 'names');
  const load = async (p) => { const f = new URL(`.${p}`, DIST); return existsSync(f) ? JSON.parse(readFileSync(f)) : null; };
  for (const loc of ['en', 'ru', 'vi']) {
    const ctx = { locales: R.ALL_LOCALES, loc, L: Ls[loc], data, assets, origin: 'https://onomia.disserio.com', site: { indexable: true }, built: '2026-12-21', load };
    const home = await R.route(ctx, `/${loc}/`);
    assert.match(home.html, /<h1>/); assert.ok(!/\{\w+\}/.test(home.html.replace(/<script[\s\S]*?<\/script>/g, '')), `${loc} home placeholders`);
    const id = data.top[0][0]; const label = R.labelOf(data.top[0][3], loc);
    const page = await R.route(ctx, `/${loc}/name/${nameSlug(label, id)}/`);
    assert.equal(page.status || 200, 200);
    assert.match(page.html, /class="specimen"/); assert.match(page.html, /svg class="lifeline"/); assert.match(page.html, /hreflang="ru"/);
    assert.ok(!/\{\w+\}/.test(page.html.replace(/<script[\s\S]*?<\/script>/g, '').replace(/data-life='[^']*'/g, '')), `${loc} name placeholders`);
    const wrong = await R.route(ctx, `/${loc}/name/wrong-${id}/`); assert.ok(wrong.redirect, 'slug redirect');
    for (const p of ['/names/', '/boys/', '/girls/', '/unisex/', '/origins/', '/about/', '/contact/']) { const r = await R.route(ctx, `/${loc}${p}`); assert.ok(r.html && !r.status, `${loc}${p}`); }
    const L1 = Object.keys(data.letters[loc])[0]; const lr = await R.route(ctx, `/${loc}/letter/${L1 === '#' ? 'other' : encodeURIComponent(L1)}/`); assert.ok(lr.html && !lr.status, `${loc} letter ${L1}`);
    assert.equal((await R.route(ctx, `/${loc}/name/nope-1/`)).status, 404);
  }
  assert.ok(existsSync(new URL(`d/${shardOf(data.top[0][0])}.json`, DIST)));
  assert.match(R.sitemapIndex('https://onomia.disserio.com', R.ALL_LOCALES, data), /sitemaps\/en-0\.xml/);
});
