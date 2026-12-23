// Mechanica: the engine model obeys its own physics, both locales match, every page renders without leftovers.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as R from '../sites/mechanica/render.mjs';
import cfg from '../sites/mechanica/site.config.mjs';
import { solve, pinHeight, valveLift, deckGap, LIMITS, VALVE, ROD } from '../sites/mechanica/sim/engine4.mjs';

const Ls = Object.fromEntries(await Promise.all(cfg.locales.map(async (l) => [l, (await import(`../sites/mechanica/i18n/${l}.mjs`)).default])));
const shape = (v) => (Array.isArray(v) ? v.map(shape) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, shape(x)])) : typeof v);
test('slider-crank and valve timing', () => {
  assert.ok(Math.abs(pinHeight(0, 8.6) - pinHeight(180, 8.6) - 8.6) < 1e-9, 'travel equals the stroke');
  assert.ok(Math.abs(pinHeight(0, 8.6) - (ROD + 4.3)) < 1e-9);
  assert.equal(valveLift(VALVE.intake, VALVE.intake), VALVE.lift); assert.equal(valveLift(300, VALVE.intake), 0); assert.equal(valveLift(300, VALVE.exhaust), 0);
});
test('results stay physical over the whole range of controls', () => {
  for (const stroke of LIMITS.stroke) for (const cr of LIMITS.cr) for (const throttle of LIMITS.throttle) for (const timing of [-60, 0, 60]) {
    const s = solve({ stroke, cr, throttle, timing }); const otto = 1 - cr ** (1 - 1.3); const m = JSON.stringify(s.p);
    assert.ok(deckGap(s.p) > 0, `piston clears the head ${m}`); assert.ok(s.W > 0 && s.eff > 0.2 && s.eff < otto, `below the ideal Otto limit ${m} ${s.eff}`);
    assert.ok(Math.abs(s.V[180] / s.V[0] - cr) < 1e-6, `compression ratio ${m}`); assert.ok(s.peak > 10 && s.peak < 120, m);
  }
  const a = solve({ throttle: 0.4 }), b = solve({ throttle: 1 }); assert.ok(b.torque > a.torque && b.eff > a.eff, 'throttling costs torque and efficiency');
  assert.ok(!solve({}).crash); assert.ok(solve({ cr: 13, timing: -60 }).crash, 'the text promises this collision');
  assert.ok(Math.abs(solve({ rpm: 6000 }).power / solve({ rpm: 3000 }).power - 2) < 1e-9);
});
test('locales match and every page renders', async () => {
  for (const l of cfg.locales) assert.deepEqual(shape(Ls[l]), shape(Ls.en), l);
  for (const p of R.staticPaths(null, cfg.locales)) {
    const loc = p.split('/')[1]; const r = await R.route({ locales: cfg.locales, loc, L: Ls[loc], assets: { 'site.css': '/a.css', 'app.js': '/a.js' }, origin: 'https://x' }, p);
    assert.ok(!r.status, p); assert.equal((r.html.match(/<h1[ >]/g) || []).length, 1, `${p} one h1`);
    assert.doesNotMatch(r.html.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, ' '), /\{\w+\}|undefined|NaN|\[object/, p);
  }
});
