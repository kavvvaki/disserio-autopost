// Keeps GBIF hex cells that fall inside the species' present or former range countries (drops zoo records elsewhere).
import { geoContains } from 'd3-geo';
import { readFileSync } from 'node:fs';
const countries = JSON.parse(readFileSync(new URL('../geo/countries.json', import.meta.url)));
export function rangeCells(gbifFile, range) {
  const keep = new Set([...range.present, ...Object.keys(range.former)]);
  const feats = countries.features.filter((f) => keep.has(f.properties.iso));
  const g = JSON.parse(readFileSync(gbifFile));
  const f = (cells) => cells.map(([x, y, n]) => { const c = feats.find((ft) => geoContains(ft, [x, y])); return c ? [x, y, n] : null; }).filter(Boolean);
  const out = { recent: f(g.recent), old: f(g.old) };
  const byIso = {}; for (const iso of keep) { const a = g.countsRecent?.[iso] || 0, b = g.countsOld?.[iso] || 0; if (a || b) byIso[iso] = [a, b]; }
  return { ...out, byIso };
}
