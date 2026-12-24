import { TESTS, make } from '../engine/items.mjs';
import { result } from '../engine/score.mjs';
const K = 'mindaltis.v1'; let mem = {};
export const load = () => { try { return JSON.parse(localStorage.getItem(K)) || {}; } catch { return mem; } };
export const keep = (all) => { mem = all; try { localStorage.setItem(K, JSON.stringify(all)); return true; } catch { return false; } };
// The last run is kept whole for the report; earlier ones keep only the date and the height.
export function add(test, run) { const all = load(), old = all[test], r = result(test, run, make(test, run.seed)); all[test] = { run, past: [...(old?.past || []), { t: run.t, h: +r.h.toFixed(3) }].slice(-30) }; return keep(all); }
export const wipe = () => { mem = {}; try { localStorage.removeItem(K); } catch { /* private mode */ } };
export function results() { const all = load(), out = {}; for (const t of TESTS) if (all[t]?.run) try { const items = make(t, all[t].run.seed); out[t] = { ...all[t], items, r: result(t, all[t].run, items) }; } catch { /* a damaged record is skipped */ } return out; }
export const heights = (res, base = 0.62) => TESTS.map((t) => (res[t] ? 0.34 + res[t].r.h * 0.66 : base));
export const cfg = () => JSON.parse(document.getElementById('mx-config').textContent);
export const fill = (s, o) => s.replace(/\{(\w+)\}/g, (m, k) => (k in o ? o[k] : m));
export const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
export function brief(t, r, U) { const B = U.brief; return t === 'memory' ? [String(r.best), fill(B.memory, { n: r.best, k: r.tries })] : t === 'speed' ? [fill(U.ms, { n: r.ms }), fill(B.speed, { f: r.fast, e: r.early })] : t === 'attention' ? [`${r.hit} / ${r.all}`, fill(B.attention, { m: r.missed, w: r.wrong })] : [`${r.right} / ${r.n}`, fill(B.choice, { s: r.sec, k: r.skipped })]; }
