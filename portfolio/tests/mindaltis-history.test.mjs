// The progress chart: a point for a day with games, the right window, and a change only when there is something to compare.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { DAYS, FREE, KEEP, change, history } from '../sites/mindaltis/engine/history.mjs';
import { SKILLS } from '../sites/mindaltis/engine/games.mjs';
const now = new Date(2026, 11, 28, 15).getTime(), D = 864e5, [s, [g, g2]] = Object.entries(SKILLS)[0], run = (ago, h) => ({ t: now - ago * D, v: 1, h });
test('one point for a day, the average of all games of the skill', () => { const h = history({ [g]: [run(0, 0.2), run(0.1, 0.4)], [g2]: [run(0, 0.6)] }, 30, now); assert.deepEqual(Object.keys(h), [s]); assert.equal(h[s].length, 1); assert.equal(h[s][0].n, 3); assert.ok(Math.abs(h[s][0].v - 0.4) < 1e-9); assert.equal(h[s][0].at, 29); });
test('the window holds exactly its days and nothing from the future', () => { const runs = { [g]: [run(400, 0.1), run(364, 0.1), run(89, 0.2), run(30, 0.3), run(29, 0.4), run(-1, 0.9)] }; assert.deepEqual(DAYS.map((n) => history(runs, n, now)[s].length), [1, 3, 4]); assert.equal(history(runs, 30, now)[s][0].at, 0); assert.equal(history(runs, 365, now)[s][0].at, 0); });
test('no games, no line; the change needs four days', () => { assert.deepEqual(history({}, 30, now), {}); assert.equal(change([{ v: 0 }, { v: 1 }, { v: 1 }]), null); assert.equal(change([{ v: 0.2 }, { v: 0.2 }, { v: 0.5 }, { v: 0.5 }]), 0.3); });
test('thirty days are free, a year of daily games fits in the storage limit', () => { assert.equal(FREE, 30); assert.ok(KEEP >= 365); });
test('every language that sells Plus names the chart in the table', async () => { const dir = new URL('../sites/mindaltis/more/i18n/', import.meta.url); for (const f of readdirSync(dir)) { const m = await import(new URL(f, dir)), r = (m.default || m).plus.rows; assert.equal(r.length, 7, f); assert.match(r[6], /90/, f); } });
test('another language is offered once: by the shared label, not by a second bar', async () => { const src = (await import('node:fs')).readFileSync(new URL('../sites/mindaltis/render.mjs', import.meta.url), 'utf8'); assert.doesNotMatch(src, /className='hint'/); assert.match(src, /'lang='\+l/); });
