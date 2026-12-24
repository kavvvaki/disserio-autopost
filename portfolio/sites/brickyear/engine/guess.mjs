import { NOW } from './time.mjs';
/** Answers of the quiz: spans of years that do not overlap. */
export const SPANS = [[0, 1699], [1700, 1799], [1800, 1849], [1850, 1879], [1880, 1899], [1900, 1919], [1920, 1939], [1940, 1959], [1960, 1979], [1980, 1999], [2000, NOW]];
export const span = (y) => SPANS.findIndex(([a, b]) => y >= a && y <= b);
/** Takes a building of a random span first, so rare old houses come up as often as common ones. */
export function question(C, big, used = new Set(), rnd = Math.random) {
  const by = SPANS.map(() => []); for (let k = 0; k < C.n; k++) if (C.kind[k] === 0 && !used.has(k) && big(k)) by[span(C.year[k])].push(k);
  const can = by.map((l, i) => [i, l.length]).filter(([, n]) => n > 2).map(([i]) => i), right = can[Math.floor(rnd() * can.length)], k = by[right][Math.floor(rnd() * by[right].length)], other = can.filter((i) => i !== right); while (other.length > 3) other.splice(Math.floor(rnd() * other.length), 1);
  return { k, right, pick: [right, ...other].sort((a, b) => a - b) };
}
