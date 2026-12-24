// Ready experiments and the comparison with published numbers. One source for the simulator, the pages and the tests.
import { run, step, START, DEFAULTS, CONST, COLLAPSE, state } from './kelp.mjs';
export const YEARS = 60;
// The sea floor long after the forest was lost: thirty years without otters.
export const BARREN = (() => { const { otters, urchins, kelp } = run({ ...START, otters: 0 }, DEFAULTS, 30).at(-1); return { otters, urchins, kelp }; })();
export const SCENARIOS = {
  gone: { s: { ...START, otters: 0 }, p: {} },
  orca: { s: START, p: { orca: CONST.orca.v } },
  back: { s: { ...BARREN, otters: START.otters }, p: {} },
  few: { s: { ...BARREN, otters: 1 }, p: {} },
  cull: { s: BARREN, p: { cull: 1.5 } },
};
export function outcome(id) { const { s, p } = SCENARIOS[id], log = run(s, { ...DEFAULTS, ...p }, YEARS), from = state(s), hit = log.find((x) => (from === 'barren' ? x.kelp > 0.5 : x.kelp < 0.1)); return { from, to: from === 'barren' ? 'forest' : 'barren', years: hit?.t ?? null, at: hit, end: log.at(-1), log }; }
// How long until the state changes when the urchins are held at one level, in months.
export function hold(kelp, urchins, years) { let s = { otters: 0, urchins, kelp }, t = 0; const from = state(s); while (t < years) { s = { ...step(s, DEFAULTS), urchins, otters: 0 }; t += 1 / 730; if (state(s) !== from && state(s) !== 'change') return t * 12; } return null; }
// Published value, model value, and whether the model was fitted to it.
export function checks() {
  let b = { otters: 0, urchins: COLLAPSE * 1.5, kelp: 0 }; for (let i = 0; i < 3650; i++) b = { ...step(b, DEFAULTS), urchins: COLLAPSE * 1.5, otters: 0 };
  const alone = run({ ...START, otters: 0 }, DEFAULTS, 25), orca = run(START, { ...DEFAULTS, orca: CONST.orca.v }, 25);
  return { loss: hold(0.98, COLLAPSE * 1.5, 20), regain: hold(b.kelp, 34, 20), graze: alone.find((x) => x.urchins > COLLAPSE).t, left: (orca.find((x) => x.t >= 10).otters / START.otters) * 100, adak: orca.find((x) => x.kelp < 0.1).t };
}
