// Faunary: locale completeness + render smoke tests (needs `node core/build.mjs` first).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import * as R from '../sites/animal-atlas/render.mjs';
import { slugify, idFromSlug, entitySlug } from '../sites/animal-atlas/slug.mjs';

const dir = new URL('../sites/animal-atlas/i18n/', import.meta.url);
const en = (await import(new URL('en.mjs', dir))).default;
const paths = (o, p = '') => Object.entries(o).flatMap(([k, v]) => (v && typeof v === 'object' && !Array.isArray(v) ? paths(v, `${p}${k}.`) : [`${p}${k}`]));
const enPaths = paths(en).filter((p) => !p.startsWith('meta.slug'));
const get = (o, p) => p.split('.').reduce((a, k) => a?.[k], o);
const ph = (s) => new Set(String(s).match(/\{\w+\}/g) || []);
const Ls = {};
for (const loc of R.ALL_LOCALES) Ls[loc] = (await import(new URL(`${loc}.mjs`, dir))).default;

for (const loc of R.ALL_LOCALES) {
  test(`faunary locale ${loc} complete, placeholders kept`, () => {
    const L = Ls[loc];
    assert.deepEqual(enPaths.filter((p) => get(L, p) == null), []);
    for (const p of enPaths) { const a = get(en, p), b = get(L, p); if (typeof a === 'string' && !p.startsWith('pages.')) { const A = ph(a); for (const x of ph(b)) assert.ok(A.has(x), `${loc} ${p} ${x}`); } }
    for (const g of [...R.SPECIES, ...R.BREEDS]) assert.equal(L.groups[g].length, 2);
    assert.equal(L.home.faq.length, en.home.faq.length);
  });
}

test('slugs', () => {
  assert.equal(slugify('Лев'), 'lev');
  assert.equal(slugify('Qırğız'), 'qirgiz');
  assert.equal(slugify('Ổ cá'), 'o-ca');
  assert.equal(idFromSlug(entitySlug('Grey wolf', 18498)), 18498);
});

test('units format per locale', () => {
  assert.equal(R.fmtMass('en', Ls.en, 190), '419 lb');
  assert.equal(R.fmtMass('ru', Ls.ru, 190), '190 кг');
  assert.equal(R.fmtLen('de', Ls.de, 250), '2,5 m');
  assert.equal(R.fmtLife('fr', Ls.fr, 0.5), '6 mois');
});

const built = existsSync('dist/_data/animal-atlas.json');
test('lion profile page', { skip: !built }, async () => {
  const data = JSON.parse(readFileSync('dist/_data/animal-atlas.json'));
  const assets = JSON.parse(readFileSync('dist/_data/animal-atlas.assets.json'));
  const load = async (p) => { try { return JSON.parse(readFileSync(`dist/faunary.disserio.com${p}`)); } catch { return null; } };
  assert.ok(data.profiles.includes(140));
  for (const loc of R.ALL_LOCALES) {
    const ctx = { locales: R.ALL_LOCALES, loc, L: Ls[loc], data, assets, origin: 'https://faunary.disserio.com', site: { indexable: true }, built: '2026-12-21', load };
    const first = await R.route(ctx, `/${loc}/mammals/x-140/`); const r = await R.route(ctx, first.redirect);
    assert.equal(r.status || 200, 200, loc);
    assert.match(r.html, /class="pf-hero"/); assert.match(r.html, /id="range-data"/); assert.match(r.html, /id="family-data"/);
    assert.doesNotMatch(r.html.replace(/<script type="application\/json"[^>]*>[\s\S]*?<\/script>/g, ''), /\{[a-zA-Z]+\}|undefined|NaN|null kg|>null</, loc);
    for (const m of r.html.matchAll(/\/assets\/media\/lion\/([\w-]+\.webp)/g)) assert.ok(existsSync(`dist/assets/media/lion/${m[1]}`), m[1]);
    if (loc === 'en' || loc === 'ru') assert.match(r.html, /id="natural"/);
  }
});

test('render routes', { skip: !built }, async () => {
  const data = JSON.parse(readFileSync('dist/_data/animal-atlas.json'));
  const assets = JSON.parse(readFileSync('dist/_data/animal-atlas.assets.json'));
  const load = async (p) => { try { return JSON.parse(readFileSync(`dist/faunary.disserio.com${p}`)); } catch { return null; } };
  for (const loc of ['en', 'ru', 'de', 'vi']) {
    const ctx = { locales: R.ALL_LOCALES, loc, L: Ls[loc], data, assets, origin: 'https://faunary.disserio.com', site: { indexable: true }, built: '2026-12-21', load };
    for (const p of [`/${loc}/`, `/${loc}/animals/`, `/${loc}/breeds/`, `/${loc}/mammals/`, `/${loc}/endangered/`, `/${loc}/dog/`, `/${loc}/compare/`, `/${loc}/about/`]) {
      const r = await R.route(ctx, p); assert.equal(r.status || 200, 200, p); assert.doesNotMatch(r.html.replace(/<script type="application\/json"[^>]*>[\s\S]*?<\/script>/g, ''), /\{[a-zA-Z]+\}|undefined|NaN/, p);
    }
    const r = await R.route(ctx, `/${loc}/mammals/x-140/`); assert.ok(r.redirect, 'slug redirect');
    const e = await R.route(ctx, r.redirect); assert.equal(e.status || 200, 200); assert.doesNotMatch(e.html.replace(/<script type="application\/json"[^>]*>[\s\S]*?<\/script>/g, ''), /\{[a-zA-Z]+\}|undefined|NaN/);
    assert.equal((await R.route(ctx, `/${loc}/nope/`)).status, 404);
    assert.equal((await R.route(ctx, `/${loc}/mammals/page/99999/`)).status, 404);
  }
});

test('robots.txt refuses the training crawler, search engines and assistants are welcome', (t) => {
  const f = new URL('../dist/faunary.disserio.com/robots.txt', import.meta.url);
  if (!existsSync(f)) return t.skip('build first');
  const g = readFileSync(f, 'utf8').split(/\n(?=User-agent: )/);
  assert.match(g.find((x) => x.startsWith('User-agent: ClaudeBot\n')), /^Disallow: \/$/m);
  assert.match(g.find((x) => x.startsWith('User-agent: *\n')), /^Allow: \/$/m);
});

test('a translated page has something of its own; a species without one leads to English', { skip: !built }, async () => {
  const data = JSON.parse(readFileSync('dist/_data/animal-atlas.json'));
  const total = Object.values(data.pages).reduce((a, b) => a + b, 0); assert.ok(data.pages.en > 55000 && total < 230000, `${total} pages`);
  const c = JSON.parse(readFileSync('dist/faunary.disserio.com/c/3.json')); const weak = Object.values(c).find((r) => !r.b && r.tn && !r.l.fr && !r.l.ru); assert.ok(weak);
  assert.match(R.eUrl('fr', weak), new RegExp(`^/en/${weak.g}/.+-${weak.id}/$`));
  const lion = Object.values(JSON.parse(readFileSync(`dist/faunary.disserio.com/c/${140 % 512}.json`))).find((r) => r.id === 140); assert.equal(R.eUrl('ru', lion), '/ru/mammals/lev-140/');
  const html = R.cmpHtml({ loc: 'ru', L: Ls.ru }, lion, weak); assert.match(html, /cmp-verdict/); assert.doesNotMatch(html, /undefined|NaN/);
});

test('light theme is loaded after every other stylesheet and phones have a menu', async () => {
  const cfg = (await import('../sites/animal-atlas/site.config.mjs')).default; assert.equal(cfg.css.at(-1), 'brand/light.css');
  const css = readFileSync(new URL('../sites/animal-atlas/brand/light.css', import.meta.url), 'utf8'); assert.match(css, /:root\[data-theme='light'\] \{ --bg: #f5f1e7/);
  assert.match(readFileSync(new URL('../sites/animal-atlas/render.mjs', import.meta.url), 'utf8'), /class="lang mnav"/);
});
