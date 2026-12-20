import test from 'node:test';
import assert from 'node:assert/strict';
import { TEMPLATES, analyze, fmt, parseLen, encodePlan, decodePlan, sanitize } from '../sites/home-planner/app/engine.js';

test('all templates are conflict-free', () => {
  for (const [k, p] of Object.entries(TEMPLATES)) assert.equal(analyze(p).issues.filter((i) => i.level !== 'info').length, 0, k);
});
test('overlap and outside are errors', () => {
  const p = sanitize({ room: { w: 300, l: 300 }, doors: [], items: [{ t: 'box', cx: 50, cy: 50 }, { t: 'box', cx: 60, cy: 60 }, { t: 'box', cx: 290, cy: 150 }] });
  const codes = analyze(p).issues.map((i) => i.code);
  assert.ok(codes.includes('overlap')); assert.ok(codes.includes('outside'));
});
test('blocked door and unreachable wardrobe', () => {
  const p = sanitize({ room: { w: 300, l: 300 }, doors: [{ wall: 'bottom', offset: 20, width: 80 }], items: [{ t: 'wardrobe-200', cx: 100, cy: 30 }, { t: 'sofa-3', cx: 150, cy: 200, rot: 0, w: 300 }] });
  assert.ok(analyze(p).issues.some((i) => i.code === 'unreachable' || i.code === 'door' || i.code === 'entry'));
});
test('units parse and format', () => {
  assert.equal(Math.round(parseLen("6'4\"", 'metric')), 193);
  assert.equal(parseLen('1,9 м', 'metric'), 190);
  assert.equal(parseLen('3600 мм', 'metric'), 360);
  assert.equal(fmt(193, 'imperial'), '6′ 4″');
});
test('share link roundtrip', async () => {
  const d = await decodePlan(await encodePlan(TEMPLATES.studio));
  assert.equal(d.items.length, TEMPLATES.studio.items.length);
});
