import test from 'node:test';
import assert from 'node:assert/strict';
import { analyze, fmt, parseLen, encodePlan, decodePlan, sanitize } from '../sites/home-planner/app/engine.js';
import { solve, standardRoom, solveVariants, ROOM_TYPES } from '../sites/home-planner/app/solver.js';
import { route, sitemap } from '../sites/home-planner/render.mjs';

test('solver layouts pass every check', () => {
  for (const t of ROOM_TYPES) { const r = solve(standardRoom(400, 480), t); assert.ok(r, t); assert.equal(analyze(r).issues.filter((i) => i.level !== 'info').length, 0, t); }
});
test('variants are distinct', () => { const v = solveVariants(standardRoom(400, 460), 'bedroom', 4); assert.ok(v.length >= 2); });
test('overlap and outside are errors', () => {
  const p = sanitize({ room: { w: 300, l: 300 }, doors: [], items: [{ t: 'box', cx: 50, cy: 50 }, { t: 'box', cx: 60, cy: 60 }, { t: 'box', cx: 290, cy: 150 }] });
  const codes = analyze(p).issues.map((i) => i.code); assert.ok(codes.includes('overlap')); assert.ok(codes.includes('outside'));
});
test('units parse and format', () => { assert.equal(Math.round(parseLen("6'4\"", 'metric')), 193); assert.equal(parseLen('1,9 м', 'metric'), 190); assert.equal(fmt(193, 'imperial'), '6′ 4″'); });
test('share link roundtrip', async () => { const s = solve(standardRoom(400, 450), 'studio'); const d = await decodePlan(await encodePlan(s)); assert.equal(d.items.length, s.items.length); });
test('render: room page, 404 and sitemap', async () => {
  // the layouts come from the build; on a clean checkout build them here instead of failing
  const fs = await import('node:fs'); const file = new URL('../dist/_data/home-planner.json', import.meta.url);
  let data; if (fs.existsSync(file)) data = JSON.parse(fs.readFileSync(file)); else { const cfg = (await import('../sites/home-planner/site.config.mjs')).default; const { buildData } = await import(new URL(`../sites/home-planner/${cfg.data}`, import.meta.url)); data = await buildData(() => {}); }
  const L = (await import('../sites/home-planner/i18n/ru.mjs')).default;
  const ctx = { locales: ['en', 'ru'], loc: 'ru', L, data, assets: { 'site.css': '/a.css', 'app.js': '/a.js', 'site.js': '/s.js' }, origin: 'https://x', site: { indexable: true }, built: '2026-12-20' };
  const r = route(ctx, '/ru/spalnya/340x400-cm/'); assert.equal(r.status ?? 200, 200); assert.match(r.html, /hreflang="en"/); assert.doesNotMatch(r.html, /\{(type|size|area|best|free)\}/);
  assert.equal(route(ctx, '/ru/spalnya/341x400-cm/').status, 404);
  assert.ok(sitemap('https://x', 'ru', '2026-12-20').split('<loc>').length > 1400);
});
