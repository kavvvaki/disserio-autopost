// Precomputes checked layouts for every room type × size. Output is bundled into the Worker.
import { solve, standardRoom, fitTable } from './app/solver.js';
import { CATALOG } from './app/catalog.js';
import { threeLayouts, pack } from './app/variants.js';
import { TYPES, metricSizes, imperialSizes, key, toCm } from './rooms.mjs';

const IDX = Object.fromEntries(CATALOG.map((c, i) => [c.id, i]));
export async function buildData(log = () => {}) {
  const out = {}; let n = 0; const t0 = Date.now();
  for (const type of TYPES) for (const units of ['metric', 'imperial']) {
    for (const [w, l] of units === 'imperial' ? imperialSizes() : metricSizes()) {
      const base = standardRoom(toCm(units, w), toCm(units, l), units);
      const r = solve(base, type, { budget: 1500 });
      const ft = fitTable(base, type).map((f) => [IDX[f.key], f.status, f.with || []]);
      const v = r ? threeLayouts(base, type).map((x) => pack(x, IDX)) : [];
      out[key(type, units, w, l)] = r ? { i: r.items.map((it) => [IDX[it.t], Math.round(it.cx), Math.round(it.cy), it.rot || 0]), f: r.filled, ft, v } : null;
      if (++n % 250 === 0) log(`${n} rooms… ${Math.round((Date.now() - t0) / 1000)}s`);
    }
  }
  for (const k of Object.keys(out)) if (!out[k]) delete out[k];
  return out;
}
