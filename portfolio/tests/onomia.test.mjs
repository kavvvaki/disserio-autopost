// Onomia v2: data honesty, translations, routes and page budget.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import * as R from '../sites/name-atlas/render.mjs';
import { RECORDS, PAGES, POPMETA, BY, popFacts } from '../sites/name-atlas/data.mjs';
import { ui, UI_EN } from '../sites/name-atlas/i18n/ui.mjs';
import cfg from '../sites/name-atlas/site.config.mjs';

const paths = (o, p = '') => Object.entries(o).flatMap(([k, v]) => (v && typeof v === 'object' && !Array.isArray(v) ? paths(v, `${p}${k}.`) : [`${p}${k}`]));
const get = (o, p) => p.split('.').reduce((a, k) => (a == null ? a : a[k]), o);
const ph = (s) => (Array.isArray(s) ? s.join(' ') : String(s ?? '')).match(/\{\w+\}/g)?.sort().join() || '';
const ctx = (loc) => ({ locales: cfg.locales, loc, L: {}, assets: { 'site.css': '/a.css', 'app.js': '/a.js' }, origin: 'https://onomia.disserio.com', built: '2026-12-24', adsterra: null });

test('canonical records: unique slugs, no duplicate spellings', () => {
  assert.ok(RECORDS.length > 40000);
  const ks = new Set(RECORDS.map((r) => r.k)); assert.equal(ks.size, RECORDS.length);
  const names = new Set(RECORDS.map((r) => r.n)); assert.equal(names.size, RECORDS.length, 'one record per spelling');
  for (const r of RECORDS.slice(0, 2000)) assert.match(r.k, /^[a-z0-9-]+$/);
});

test('popularity comes only from official registers, with source and years', () => {
  for (const [cc, m] of Object.entries(POPMETA)) { assert.ok(m.source && m.url && m.licence, cc); assert.ok(m.y1 > m.y0); }
  for (const r of RECORDS) for (const cc of Object.keys(r.pop || {})) assert.ok(POPMETA[cc], `${r.k}:${cc}`);
  const m = popFacts(BY.get('mary')).us; assert.ok(m.best.y < 1930 && m.total > 3000000, 'Mary peaks early in the U.S.');
});

test('genders are only m, f, u or both', () => { for (const r of RECORDS) assert.ok(['m', 'f', 'u', 'fm', 'mf'].includes(r.g), r.k); });

test('page set: about 3000 documented names, every one has data', () => {
  assert.ok(PAGES.length >= 2500 && PAGES.length <= 3500);
  for (const r of PAGES) assert.ok(r.pop || r.b || r.wp, r.k);
});

test('every locale has the full interface with matching placeholders', () => {
  const ref = paths(UI_EN);
  for (const loc of cfg.locales) {
    const U = ui(loc);
    if (loc === 'en') continue;
    const own = loc === 'ru' ? null : JSON.parse(readFileSync(new URL(`../sites/name-atlas/i18n/ui/${loc}.json`, import.meta.url)));
    for (const p of ref) {
      assert.ok(get(U, p) != null, `${loc}: ${p}`);
      if (own) assert.ok(get(own, p) != null, `${loc}: missing own translation ${p}`);
      assert.equal(ph(get(U, p)), ph(get(UI_EN, p)), `${loc}: placeholders in ${p}`);
    }
  }
});

test('routes render for en and ru; profile has sources and no invented numbers', async () => {
  for (const loc of ['en', 'ru']) {
    for (const p of [`/${loc}/`, `/${loc}/name/maria/`, `/${loc}/map/`, `/${loc}/trends/`, `/${loc}/discover/`, `/${loc}/names/m/`, `/${loc}/boys/`, `/${loc}/origins/`, `/${loc}/methodology/`]) {
      const r = await R.route(ctx(loc), p); assert.ok(r.html, p);
      assert.match(r.html, new RegExp(`<html lang="${loc}"`)); assert.match(r.html, /rel="canonical"/);
    }
  }
  const h = (await R.route(ctx('en'), '/en/name/maria/')).html;
  assert.match(h, /Social Security Administration/); assert.match(h, /wikidata\.org\/wiki\/Q/);
  assert.match(h, /hreflang="x-default"/);
  assert.equal((await R.route(ctx('en'), '/en/name/zzzz-not-a-name/')).status, 404);
});

test('static paths fit the shard plan (≤ 19,500 files per Worker)', () => {
  const per = new Map(); for (const p of R.staticPaths(null, cfg.locales)) { const l = p.split('/')[1]; per.set(l, (per.get(l) || 0) + 1); }
  const main = cfg.locales.filter((l) => !cfg.shards.some((s) => s.locales.includes(l)));
  assert.ok(main.reduce((s, l) => s + per.get(l), 0) + 600 < 19500, 'main worker');
  for (const s of cfg.shards) assert.ok(s.locales.reduce((a, l) => a + per.get(l), 0) < 19500, s.worker);
});
