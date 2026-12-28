// Roomtrace v2: top tools (three checked layouts, "will it fit?"), strings, daylight shell.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { throughDoor, aroundCorner, standUp, maxLenAroundCorner } from '../sites/home-planner/app/fitcheck.js';
import { threeLayouts, facts } from '../sites/home-planner/app/variants.js';
import { standardRoom, ROOM_TYPES } from '../sites/home-planner/app/solver.js';
import V2 from '../sites/home-planner/v2/index.mjs';
import { route, ALL_LOCALES } from '../sites/home-planner/render.mjs';

test('corner formula: rod round a 1 m × 1 m corner is (2·1^(2/3))^(3/2) ≈ 2.83 m', () => {
  assert.ok(Math.abs(maxLenAroundCorner(100, 100, 0) - 282.84) < 0.5);
  assert.ok(maxLenAroundCorner(100, 100, 50) < maxLenAroundCorner(100, 100, 30));
  assert.equal(maxLenAroundCorner(80, 80, 85), 0);
});

test('door: fridge goes upright, sofa 95 deep fails an 80 door, mattress needs turning', () => {
  const f = throughDoor([60, 65, 185], { w: 80, h: 200 });
  assert.ok(f.ok && !f.tilt && f.face[1] === 185);
  const s = throughDoor([220, 95, 85], { w: 80, h: 200 });
  assert.ok(!s.ok && s.miss === 6);
  const m = throughDoor([160, 200, 25], { w: 80, h: 200 });
  assert.ok(m.ok && m.tilt);
});

test('corner and stand-up checks', () => {
  assert.ok(aroundCorner([220, 95, 85], { a: 110, b: 100, h: 250 }).ok);
  const r = aroundCorner([220, 95, 85], { a: 80, b: 80, h: 250 });
  assert.ok(!r.ok && r.wide === 85);
  const w = standUp({ w: 150, d: 60, h: 236 }, { ceiling: 240, niche: 148 });
  assert.equal(w.ceilOk, false); assert.equal(w.minCeiling, 245); assert.equal(w.nicheOk, false);
});

test('three layouts: distinct, every one passes all checks', () => {
  for (const type of ROOM_TYPES.filter((t) => t !== 'studio')) {
    const base = standardRoom(400, 460, 'metric');
    const list = threeLayouts(base, type);
    assert.ok(list.length >= 2, `${type}: ${list.length}`);
    const sigs = new Set(list.map((l) => l.items.map((it) => `${it.t}${Math.round(it.cx)}${Math.round(it.cy)}`).sort().join()));
    assert.equal(sigs.size, list.length, `${type}: duplicates`);
    for (const l of list) assert.ok(facts({ ...base, items: l.items }).ok, `${type}: layout with issues`);
  }
});

test('v2 strings: every locale, same keys and placeholders as English', () => {
  const keys = (o, p = '') => Object.entries(o).flatMap(([k, v]) => (typeof v === 'object' ? keys(v, `${p}${k}.`) : [`${p}${k}`]));
  const get = (o, k) => k.split('.').reduce((a, b) => a?.[b], o);
  const ph = (s) => (String(s).match(/\{\w+\}/g) || []).sort().join();
  const ref = keys(V2.en);
  for (const l of ALL_LOCALES) assert.ok(V2[l], l);
  for (const [l, o] of Object.entries(V2)) {
    assert.deepEqual(keys(o).sort(), [...ref].sort(), l);
    for (const k of ref) assert.equal(ph(get(o, k)), ph(get(V2.en, k)), `${l}.${k}`);
    if (l !== 'en') assert.notEqual(o.home.h1, V2.en.home.h1, `${l} untranslated`);
  }
});

const dataFile = new URL('../dist/_data/home-planner.json', import.meta.url);
test('home and room pages: tools at the top, daylight shell, bottom ad block', { skip: !existsSync(dataFile) }, async () => {
  const data = JSON.parse(readFileSync(dataFile));
  for (const loc of ['ru', 'en', 'kk']) {
    const L = (await import(`../sites/home-planner/i18n/${loc}.mjs`)).default;
    const ctx = { locales: ALL_LOCALES, loc, L, data, assets: { 'site.css': '/a.css', 'app.js': '/a.js', 'site.js': '/s.js' }, origin: 'https://planner.disserio.com', site: { indexable: true, adsterra: { b728: 'a', b320: 'b', b300: 'c', native: 'd' } }, built: '2026-12-24' };
    const h = route(ctx, `/${loc}/`).html;
    assert.ok(h.indexOf('id="layouts"') < h.indexOf('id="fit"') && h.indexOf('id="fit"') < h.indexOf('id="planner"'), `${loc}: order`);
    assert.equal((h.match(/class="lay-card"/g) || []).length, 3, `${loc}: 3 cards`);
    assert.ok(!h.includes('class="adx-top"'), `${loc}: no small top banner (owner, 25.12.2026)`); assert.ok(h.includes("data-adx="), `${loc}: bottom ad block`);
    assert.ok(h.includes('data-theme="light"') && !h.includes('bg-grid') && !h.includes('aurora'), `${loc}: daylight`);
    assert.ok(h.includes(V2[loc].home.h1));
  }
  const L = (await import('../sites/home-planner/i18n/ru.mjs')).default;
  const ctx = { locales: ALL_LOCALES, loc: 'ru', L, data, assets: {}, origin: 'https://planner.disserio.com', site: { indexable: true }, built: '2026-12-24' };
  const r = route(ctx, '/ru/spalnya/340x400-cm/');
  assert.equal(r.status || 200, 200);
  assert.equal((r.html.match(/class="lay-card"/g) || []).length, 3);
});

test('units speak the language of the page; both themes exist', async () => {
  const { fmt, setUnitNames } = await import('../sites/home-planner/app/engine.js'); const { readFileSync } = await import('node:fs');
  setUnitNames({ cm: 'см', m: 'м', dec: ',' }); assert.equal(fmt(340, 'metric', true), '340 см'); assert.equal(fmt(340, 'metric'), '3,40 м'); assert.equal(fmt(305, 'imperial'), '10′');
  setUnitNames({ cm: 'cm', m: 'm', dec: '.' }); assert.equal(fmt(60, 'metric'), '60 cm');
  const r = readFileSync(new URL('../sites/home-planner/render.mjs', import.meta.url), 'utf8'); assert.match(r, /themeHead\('rt\.theme'\)/); assert.match(r, /themeButton\(loc, 'th'\)/);
});

test('will it fit: a page for each piece in every language, honest tables', async () => {
  const { LANGS, RAW, KEYS, FIT_SLUG, words } = await import('../sites/home-planner/v2/fitpages.mjs'), { fitFacts, localeUrls } = await import('../sites/home-planner/render.mjs'), { PRESETS } = await import('../sites/home-planner/app/fitcheck.js'), ph = (s) => (s.match(/\{\w\}/g) || []).sort().join();
  assert.deepEqual(Object.keys(FIT_SLUG), PRESETS.map((p) => p[0])); for (const l of ALL_LOCALES) { assert.ok(LANGS.includes(l), l); assert.equal(RAW[l].length, KEYS.length, l); RAW[l].forEach((s, i) => assert.equal(ph(s), ph(RAW.en[i]), `${l} ${KEYS[i]}`)); }
  for (const [k, dims] of PRESETS) for (const imp of [false, true]) { const X = fitFacts(k, imp), cm = imp ? 2.54 : 1, H = imp ? 80 * 2.54 : 200; assert.ok(throughDoor(dims, { w: X.min * cm, h: H }).ok, `${k}: the named opening is enough`); assert.ok(!throughDoor(dims, { w: (X.min - 1) * cm, h: H }).ok, `${k}: a narrower one is not`); for (const d of X.doors) assert.equal(d.r.ok, d.w >= X.min, `${k} ${d.w}`); const s = X.doors.filter((d) => d.r.ok).map((d) => d.side); assert.ok(s.every((v, i) => v >= 0 && (!i || v > s[i - 1])), `${k}: a wider door leaves more room`); }
  for (const loc of ALL_LOCALES) { const L = (await import(`../sites/home-planner/i18n/${loc}.mjs`)).default, ctx = { locales: ALL_LOCALES, loc, L, data: {}, assets: { 'site.css': '/a.css', 'app.js': '/a.js', 'site.js': '/s.js' }, origin: 'https://planner.disserio.com', site: { indexable: true }, built: '2026-12-27' }, seen = new Set(); for (const u of localeUrls(loc).filter((x) => x.includes('/will-it-fit/'))) { const r = route(ctx, u), h = r.html; assert.ok(!r.status, u); assert.equal((h.match(/<h1/g) || []).length, 1, u); assert.ok(!/undefined|NaN|\{[a-z]\}/.test(h.replace(/<script[\s\S]*?<\/script>/g, '')), u); assert.ok(h.includes(`rel="canonical" href="https://planner.disserio.com${u}"`), u); const d = h.match(/name="description" content="([^"]*)/)[1]; assert.ok(d.length <= 200, `${u} ${d.length}`); assert.ok(!seen.has(d), u); seen.add(d); } assert.equal(seen.size, 9); }
});

test('a part of a wall stays in its place and furniture goes around it; every language has the new words', async () => {
  const { solveVariants, standardRoom } = await import('../sites/home-planner/app/solver.js'), { analyze } = await import('../sites/home-planner/app/engine.js'), X = await import('../sites/home-planner/v2/extra.mjs');
  const wall = { t: 'wall-part', cx: 50, cy: 390, rot: 0, w: 100, d: 60 }, base = { ...standardRoom(400, 420), items: [wall] }, V = solveVariants(base, 'bedroom', 6);
  assert.ok(V.length); for (const v of V) { assert.deepEqual(v.items[0], wall); assert.ok(v.items.length > 1); assert.ok(!analyze({ ...base, items: v.items }).issues.some((i) => i.level === 'error')); }
  const { readdirSync } = await import('node:fs'); for (const f of readdirSync(new URL('../sites/home-planner/i18n/', import.meta.url))) assert.ok(X.LANGS.includes(f.replace('.mjs', '')), f); for (const l of X.LANGS) for (const w of Object.values(X.extra(l))) assert.ok(w, l);
});
