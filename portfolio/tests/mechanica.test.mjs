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
  for (const stroke of LIMITS.stroke) for (const cr of LIMITS.cr) for (const throttle of LIMITS.throttle) for (const timing of [-60, 0, 60]) for (const rpm of [800, 3000, 7000]) {
    const s = solve({ stroke, cr, throttle, timing, rpm }); const m = JSON.stringify(s.p); assert.ok(s.share || s.stall, m); const sum = Object.values(s.share || { all: 1 }).reduce((a, b) => a + b, 0);
    assert.ok([s.torque, s.power, s.eff, s.ve, s.peak, s.piston, s.exhaust, s.retard].every(Number.isFinite) && s.P.every((x) => x > 0) && s.Tg.every((x) => x > -60 && x < 2800), m);
    assert.ok(deckGap(s.p) > 0, `piston clears the head ${m}`); assert.ok(s.eff < 1 - cr ** -0.3, `below the ideal Otto limit ${m}`); assert.ok(Math.abs(sum - 1) < 1e-9, 'the energy shares add up');
    assert.ok(Math.abs(s.V[180] / s.V[0] - cr) < 1e-6, `compression ratio ${m}`); assert.ok(s.peak < 110 && s.ve < 1.1 && s.piston > 85 && s.piston < 330, m);
  }
  assert.ok(!solve({}).crash && !solve({}).stall && !solve({}).knock); assert.ok(solve({ cr: 13, timing: -60 }).crash, 'the text promises this collision');
});
test('energy is conserved: gas work plus wall heat stay below the heat released', () => {
  for (const rpm of [1000, 3000, 6000]) { const s = solve({ rpm, throttle: 1 }); assert.ok(s.share.exhaust > 0.3 && s.share.exhaust < 0.52, `${rpm} ${s.share.exhaust}`); assert.ok(s.share.heat > 0.12 && s.share.heat < 0.3); }
});
test('behaves like the real 86 x 86 mm engine it is checked against (Opel C20NE, 42.5 N·m and 21 kW per cylinder)', () => {
  const at = (rpm, x) => solve({ cr: 9.2, throttle: 1, rpm, ...x }); const best = Math.max(...[1500, 2000, 2600, 3000].map((n) => at(n).torque));
  assert.ok(best > 42.5 * 0.88 && best < 42.5 * 1.05, `torque ${best}`); const kw = Math.max(...[4000, 4500, 5000, 5400].map((n) => at(n).power)); assert.ok(kw > 12.5 && kw < 21.3, `power ${kw}`);
  assert.ok(at(5400, { valves: [0.042, 0.036] }).power > at(5400).power * 1.1, 'larger valves breathe better at speed');
  assert.ok(at(2600).torque > at(7000).torque * 2 && at(3000).fmep < at(6000).fmep);
});
test('each promise in the texts holds', () => {
  assert.ok(solve({ stroke: 11, rpm: 1500 }).torque > solve({ rpm: 1500 }).torque * 1.15); assert.ok(solve({ stroke: 11, rpm: 7000 }).power < solve({ rpm: 7000 }).power * 0.6);
  assert.ok(solve({ throttle: 0.35 }).eff < solve({}).eff * 0.85); assert.ok(solve({ cr: 13, throttle: 1, rpm: 1500 }).knock); assert.ok(solve({ throttle: 0.1 }).stall); assert.ok(!solve({ throttle: 0.1, rpm: 800 }).stall, 'it idles');
  assert.ok(solve({ timing: -60, cr: 13 }).torque < solve({}).torque * 0.2);
});
test('sliders move the results without jumps', () => {
  for (const [k, d, lim] of [['cr', 0.1, 0.5], ['stroke', 0.1, 0.8], ['throttle', 0.01, 2.2], ['rpm', 100, 1]]) { let last = null; for (let v = LIMITS[k][0]; v <= LIMITS[k][1]; v += d) { const { torque } = solve({ [k]: v }); if (last !== null) assert.ok(Math.abs(torque - last) < lim, `${k} ${v}: ${last} -> ${torque}`); last = torque; } }
});
test('locales match and every page renders', async () => {
  for (const l of cfg.locales) assert.deepEqual(shape(Ls[l]), shape(Ls.en), l);
  for (const p of R.staticPaths(null, cfg.locales)) {
    const loc = p.split('/')[1]; const r = await R.route({ locales: cfg.locales, loc, L: Ls[loc], assets: { 'site.css': '/a.css', 'app.js': '/a.js' }, origin: 'https://x' }, p);
    assert.ok(!r.status, p); assert.equal((r.html.match(/<h1[ >]/g) || []).length, 1, `${p} one h1`);
    assert.doesNotMatch(r.html.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, ' '), /\{\w+\}|undefined|NaN|\[object/, p);
  }
});
