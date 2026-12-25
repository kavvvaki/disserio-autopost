// Mycora (fungi atlas): locales complete, edibility is conservative and explained, every page renders without leftovers.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as R from '../sites/fungi-atlas/render.mjs';
import DATA from '../sites/fungi-atlas/data/fungi.json' with { type: 'json' };
import cfg from '../sites/fungi-atlas/site.config.mjs';

const dir = new URL('../sites/fungi-atlas/i18n/', import.meta.url);
const paths = (o, p = '') => Object.entries(o).flatMap(([k, v]) => (v && typeof v === 'object' && !Array.isArray(v) ? paths(v, `${p}${k}.`) : [`${p}${k}`]));
const get = (o, p) => p.split('.').reduce((a, k) => a?.[k], o);
const ph = (s) => new Set(String(s).match(/\{\w+\}/g) || []);
const Ls = {}; for (const l of R.ALL_LOCALES) Ls[l] = (await import(new URL(`${l}.mjs`, dir))).default;

for (const loc of R.BASE_LOCALES) test(`mycora locale ${loc}`, () => {
  const L = Ls[loc];
  assert.deepEqual(paths(Ls.en).filter((p) => get(L, p) == null), []);
  for (const p of paths(Ls.en)) { const a = get(Ls.en, p); if (typeof a === 'string' && !p.startsWith('pages.')) assert.deepEqual([...ph(get(L, p))].sort(), [...ph(a)].sort(), `${loc} ${p}`); }
  // every morphology value in the data has a translation (no raw keys shown)
  for (const [f, vals] of Object.entries(DATA.used)) for (const v of Object.keys(vals)) if (f !== 'edib' && !/^[0-9a-f]{32}$/.test(v)) assert.ok(L.terms[f][v], `${loc} terms.${f}.${v}`);
});

test('edibility is one conservative rating per species', () => {
  const amanita = DATA.species.find((s) => s.lat === 'Amanita phalloides'); assert.equal(amanita?.m.edib?.[0], 'deadly');
  for (const s of DATA.species) assert.ok(!s.m.edib || s.m.edib.length === 1);
  assert.ok(DATA.species.every((s) => s.ph.length && s.ph.every((p) => ['cc0', 'cc-by', 'cc-by-sa'].includes(p.lic))), 'only free licences');
});

test('every page renders, under the asset limit', async () => {
  const all = R.staticPaths(null, cfg.locales);
  assert.equal(new Set(all).size, all.length, 'unique');
  const base = all.filter((p) => R.BASE_LOCALES.includes(p.split('/')[1]));
  assert.ok(base.length > 15000 && base.length < 19000, `main Worker pages ${base.length}`);
  for (const sh of cfg.shards) { const n = all.filter((p) => sh.locales.includes(p.split('/')[1])).length; assert.ok(n < 19000, `${sh.worker} pages ${n}`); }
  const assets = { 'site.css': '/a.css', 'app.js': '/a.js', 'index.json': '/i.json' };
  const sample = all.filter((_, i) => i % 53 === 0).concat(all.filter((p) => !/\/species\/[^/]+\/$/.test(p)).filter((_, i) => i % 3 === 0));
  for (const p of sample) {
    const loc = p.split('/')[1];
    const r = await R.route({ locales: cfg.locales, loc, L: Ls[loc], assets, origin: 'https://mycora.disserio.com' }, p);
    assert.ok(!r.status, `${p} ${r.status}`);
    const visible = r.html.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, ' ');
    assert.ok(!/\{\w+\}|undefined|NaN|\[object|-mushroom-cap/.test(visible), `leftover in ${p}: ${visible.match(/.{40}(\{\w+\}|undefined|NaN|\[object|-mushroom-cap).{20}/)?.[0]}`);
  }
  const sp = await R.route({ locales: cfg.locales, loc: 'ru', L: Ls.ru, assets, origin: '' }, '/ru/species/amanita-phalloides/');
  assert.ok(sp.html.includes(Ls.ru.terms.edib.deadly) && sp.html.includes(Ls.ru.site.warn.slice(0, 30)), 'deadly species shows rating and warning');
});

// v3: interface strings, tools, client data
import { UI_SOURCES } from '../sites/fungi-atlas/i18n/ui.mjs';
test('mycora v3 interface strings complete in every source locale', () => {
  for (const [loc, L] of Object.entries(UI_SOURCES)) {
    assert.deepEqual(paths(UI_SOURCES.en).filter((p) => get(L, p) == null), [], loc);
    for (const p of paths(UI_SOURCES.en)) { const a = get(UI_SOURCES.en, p); if (typeof a === 'string') assert.deepEqual([...ph(get(L, p))].sort(), [...ph(a)].sort(), `${loc} ${p}`); }
  }
});
test('mycora v3 tools render and client data is consistent', async () => {
  const assets = { 'site.css': '/a.css', 'app.js': '/a.js', 'index.json': '/i.json' };
  for (const loc of ['en', 'ru']) for (const t of ['identify', 'spore-print', 'map', 'season', 'mycelium', 'anatomy', 'compare', 'journal', 'safety', 'methodology', 'species', 'lichens']) {
    const r = await R.route({ locales: cfg.locales, loc, L: Ls[loc], assets, origin: '' }, `/${loc}/${t}/`); assert.ok(!r.status, t);
    assert.ok(!/\{\w+\}|undefined|NaN/.test(r.html.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, ' ')), `${loc} ${t}`);
  }
  const f = R.extraFiles(); const cat = JSON.parse(f['data/cat.json']);
  assert.equal(cat.rows.length, DATA.species.length);
  for (const r of cat.rows) assert.ok(/^\d+\.\w*$/.test(r[2]), `photo id ${r[0]} ${r[2]}`);
  assert.ok(f['data/names-ru.json'].includes('Мухомор'));
});

// later locales ship only the strings the site shows: every one of them must be present, with the same placeholders
import { readFileSync as _rf, readdirSync as _rd } from 'node:fs';
const SRC = JSON.parse(_rf(new URL('../sites/fungi-atlas/i18n/ext/_source.json', import.meta.url)));
for (const f of _rd(new URL('../sites/fungi-atlas/i18n/ext/', import.meta.url)).filter((x) => /^[a-z]{2}\.json$/.test(x))) test(`mycora ext locale ${f}`, () => {
  const D = JSON.parse(_rf(new URL(`../sites/fungi-atlas/i18n/ext/${f}`, import.meta.url)));
  const missing = paths(SRC).filter((p) => get(D, p) == null); assert.deepEqual(missing, [], f);
  for (const p of paths(SRC)) { const a = get(SRC, p); if (typeof a === 'string' && !p.includes('.pages.')) assert.deepEqual([...ph(get(D, p))].sort(), [...ph(a)].sort(), `${f} ${p}`); }
  assert.ok(UI_SOURCES[f.slice(0, 2)], `ui/${f} missing`);
  assert.ok(R.ALL_LOCALES.includes(f.slice(0, 2)), 'run i18n/make-locales.mjs');
});
test('safety corrections only make a rating more cautious, name a source, and reach the page', async () => {
  const { SAFETY, ORDER } = await import('../sites/fungi-atlas/data/safety.mjs'); const { readFileSync } = await import('node:fs');
  const data = JSON.parse(readFileSync(new URL('../sites/fungi-atlas/data/fungi.json', import.meta.url))).species, R = await import('../sites/fungi-atlas/render.mjs'), L = (await import('../sites/fungi-atlas/i18n/en.mjs')).default;
  const page = async (slug) => (await R.route({ locales: ['en', 'ru'], loc: 'en', L, assets: {}, origin: 'https://x' }, `/en/species/${slug}/`)).html;
  for (const [slug, [ed, url]] of Object.entries(SAFETY)) { const s = data.find((x) => x.slug === slug); assert.ok(s, slug); assert.match(url, /^https:/); const was = s.m.edib?.[0]; if (was) assert.ok(ORDER.indexOf(ed) < ORDER.indexOf(was), `${slug}: ${was} -> ${ed}`); const h = await page(slug); assert.ok(h.includes(`safe s-${ed}`) && h.includes(url.replace(/&/g, '&amp;')), slug); }
  // no folk medicine on anything harmful; the deadly warning stands before the article, where no ad can get above it
  for (const s of data.filter((x) => x.m.med && ['deadly', 'poisonous', 'psychoactive', 'caution', 'inedible'].includes(x.m.edib?.[0]))) assert.ok(!(await page(s.slug)).includes(L.sp.medicinal), s.slug);
  const h = await page('amanita-phalloides'); assert.ok(h.indexOf('class="warnbox"') < h.indexOf('<article'));
});

test('dark theme: a switch on every page, no flash, and drawings readable in both themes', () => {
  const css = _rf(new URL('../sites/fungi-atlas/brand/dark.css', import.meta.url), 'utf8'), main = _rf(new URL('../sites/fungi-atlas/brand/myco.css', import.meta.url), 'utf8'), r = _rf(new URL('../sites/fungi-atlas/render.mjs', import.meta.url), 'utf8');
  assert.match(r, /themeHead\('myc\.theme'\)/); assert.match(r, /themeButton\(loc, 'th'\)/); assert.match(css, /:root\[data-theme=dark\]\{color-scheme:dark/); assert.match(css, /svg\[stroke="#183A32"\]/);
  assert.match(main, /\[hidden\]\{display:none!important\}/, 'a hidden button must not show up as an empty pill');
});
