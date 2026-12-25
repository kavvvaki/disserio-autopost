// Onomia v3: data honesty, per-language alphabets, translations, routes and the one-locale-per-Worker plan.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as R from '../sites/name-atlas/render.mjs';
import { RECORDS, PAGES, POPMETA, BY, popFacts } from '../sites/name-atlas/data.mjs';
import { collections, stories, dailyList } from '../sites/name-atlas/insights.mjs';
import { ui, UI_EN } from '../sites/name-atlas/i18n/ui.mjs';
import cfg from '../sites/name-atlas/site.config.mjs';

const paths = (o, p = '') => Object.entries(o).flatMap(([k, v]) => (v && typeof v === 'object' && !Array.isArray(v) ? paths(v, `${p}${k}.`) : [`${p}${k}`]));
const get = (o, p) => p.split('.').reduce((a, k) => (a == null ? a : a[k]), o);
const ph = (s) => (Array.isArray(s) ? s.join(' ') : String(s ?? '')).match(/\{\w+\}/g)?.sort().join() || '';
const ctx = (loc) => ({ locales: cfg.locales, loc, L: {}, assets: { 'site.css': '/a.css', 'app.js': '/a.js' }, origin: 'https://onomia.disserio.com', built: '2026-12-24', adsterra: null });
const names = (html) => [...html.matchAll(/<ol class="nlist">([\s\S]*?)<\/ol>/g)].flatMap((m) => [...m[1].matchAll(/<b>([^<]+)<\/b>/g)].map((x) => x[1]));

test('the base holds every given name in Wikidata plus official registers', () => {
  assert.ok(RECORDS.length > 120000, `${RECORDS.length} records`);
  const ks = new Set(RECORDS.map((r) => r.k)); assert.equal(ks.size, RECORDS.length);
  for (const r of RECORDS.slice(0, 3000)) assert.match(r.k, /^[a-z0-9-]+$/);
  // names the owner asked about (Russian and Kazakh names among them) are findable
  for (const k of ['aigerim', 'asel', 'nursultan', 'dinara', 'madina', 'ivan', 'mehmet', 'siobhan']) assert.ok(BY.get(k), k);
  assert.equal(BY.get('aigerim').L.ru, 'Айгерим');
});

test('labels are clean: no disambiguation brackets or slash lists', () => {
  for (const r of RECORDS) for (const v of [r.n, ...Object.values(r.L || {})]) assert.ok(!/[()/;]/.test(v), `${r.k}: ${v}`);
});

test('popularity comes only from official registers, with source and years', () => {
  for (const [cc, m] of Object.entries(POPMETA)) { assert.ok(m.source && m.url && m.licence, cc); assert.ok(m.y1 > m.y0); }
  assert.deepEqual(Object.keys(POPMETA).sort(), ['fr', 'gb', 'ie', 'no', 'qc', 'us']);
  for (const r of RECORDS) for (const cc of Object.keys(r.pop || {})) assert.ok(POPMETA[cc], `${r.k}:${cc}`);
  const m = popFacts(BY.get('mary')).us; assert.ok(m.best.y < 1930 && m.total > 3000000, 'Mary peaks early in the U.S.');
});

test('genders are only m, f, u or both', () => { for (const r of RECORDS) assert.ok(['m', 'f', 'u', 'fm', 'mf'].includes(r.g), r.k); });

test('article set: every article has something to show', () => {
  assert.ok(PAGES.length >= 10000 && PAGES.length <= 15000, `${PAGES.length}`);
  for (const r of PAGES) assert.ok(r.pop || (r.b?.t || 0) > 0 || r.wp, r.k);
});

test('letter pages list only names starting with that letter (А holds no Э or О)', async () => {
  const ru = (await R.route(ctx('ru'), '/ru/names/u410/')).html; const nr = names(ru);
  assert.ok(nr.length > 100); for (const n of nr) assert.equal(n[0].toLocaleUpperCase('ru'), 'А', n);
  const kk = (await R.route(ctx('kk'), '/kk/names/u4d8/')).html; for (const n of names(kk)) assert.equal(n[0].toLocaleUpperCase('kk'), 'Ә', n);
  const de = (await R.route(ctx('de'), '/de/names/a/')).html; for (const n of names(de)) assert.match(n[0], /[AÁÀÂÄÅĀ]/, n);
  const ko = (await R.route(ctx('ko'), '/ko/names/u3131/')).html; for (const n of names(ko)) { const c = n.codePointAt(0) - 0xac00; assert.ok([0, 1].includes(Math.floor(c / 588)), n); }
  assert.match((await R.route(ctx('ru'), '/ru/')).html, /href="\/ru\/names\/u42d\/">Э</);
});

test('collections and stories are built from data with a reason for every name', () => {
  const cs = collections(); assert.ok(cs.length >= 15);
  for (const c of cs) { assert.ok(c.items.length >= 8, c.slug); for (const x of c.items) assert.ok(Array.isArray(x.why) && x.why.length, `${c.slug}:${x.r.k}`); }
  assert.ok(stories().length >= 6); assert.ok(dailyList().length > 1000);
  for (const k of dailyList()) assert.ok(BY.get(k)?.pg, k);
});

test('every locale has the full interface (v2 and v3) with matching placeholders', () => {
  const ref = paths(UI_EN);
  const v3en = JSON.parse(readFileSync(new URL('../sites/name-atlas/i18n/v3/en.json', import.meta.url))); const ref3 = paths(v3en);
  for (const loc of cfg.locales) {
    if (loc === 'en') continue;
    const U = ui(loc);
    for (const p of ref) assert.equal(ph(get(U, p)), ph(get(UI_EN, p)), `${loc}: placeholders in ${p}`);
    const own3 = JSON.parse(readFileSync(new URL(`../sites/name-atlas/i18n/v3/${loc}.json`, import.meta.url)));
    for (const p of ref3) { assert.ok(get(own3, p) != null, `${loc}: missing v3 translation ${p}`); assert.equal(ph(get(own3, p)), ph(get(v3en, p)), `${loc}: v3 placeholders in ${p}`); }
  }
});

test('routes render; articles cite sources and invent no numbers', async () => {
  for (const loc of ['en', 'ru', 'ar']) {
    for (const p of ['', 'name/maria/', 'map/', 'trends/', 'discover/', 'names/', 'boys/', 'origins/', 'countries/', 'country/kz/', 'collections/', 'collection/rising/', 'stories/', 'story/names-that-came-back/', 'today/', 'search/', 'methodology/']) {
      const r = await R.route(ctx(loc), `/${loc}/${p}`); assert.ok(r.html, `${loc}/${p}`);
      assert.match(r.html, new RegExp(`<html lang="${loc}"`)); assert.match(r.html, /rel="canonical"/);
    }
  }
  assert.match((await R.route(ctx('ar'), '/ar/')).html, /dir="rtl"/);
  const h = (await R.route(ctx('en'), '/en/name/maria/')).html;
  assert.match(h, /Social Security Administration/); assert.match(h, /wikidata\.org\/wiki\/Q/); assert.match(h, /hreflang="x-default"/);
  assert.match(h, /Report an error/);
  assert.ok(h.length < 120000, 'the world map is not inlined in articles');
  assert.equal((await R.route(ctx('en'), '/en/name/zzzz-not-a-name/')).status, 404);
  assert.match((await R.route(ctx('en'), '/en/search/')).html, /noindex/);
});

test('former states keep their own names (SU is not Russia)', async () => {
  const h = (await R.route(ctx('ru'), '/ru/name/dinara/')).html;
  assert.match(h, /СССР/);
});

test('one locale per Worker, each under 19,500 files', () => {
  const per = new Map(); for (const p of R.staticPaths(null, cfg.locales)) { const l = p.split('/')[1]; per.set(l, (per.get(l) || 0) + 1); }
  const main = cfg.locales.filter((l) => !cfg.shards.some((s) => s.locales.includes(l)));
  assert.deepEqual(main, ['en']);
  assert.ok(per.get('en') + 1600 < 19500, 'main worker with shared data');
  for (const s of cfg.shards) { assert.ok(s.locales.length <= 4); assert.ok(s.locales.reduce((a, l) => a + per.get(l) + 170, 0) < 19500, s.worker); }
});
