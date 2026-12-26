// Smart buys: the best basket for a budget, price targets and a playing plan. Pure functions, tested in tests/gamenexus-buy.test.mjs.
const FREE_LIMIT = 10, PRO_LIMIT = 300;
export const WATCH_MAX = { free: FREE_LIMIT, pro: PRO_LIMIT };
/** How much a game is worth buying now: critics, people playing, reviews and the discount. Shown to nobody as a rating. */
export const worth = (g, pct) => { const m = g.m3 || {}; return Math.max(1, ((m.mc || 66) - 50) * 1.3 + Math.log10((m.on || 0) + 1) * 7 + Math.log10((m.rec || 0) + 1) * 3 + (pct || 0) * .3); };
const family = (g) => (g.ser || g.title.toLowerCase().replace(/[:\-–—].*$/, '').replace(/\b(\d+|[ivx]+)\b.*$/, '').trim() || g.id);
/** items: [{g, now, was, pct}] in the smallest unit of one currency. Picks up to max games that fit the budget and are worth the most together; one game per series. */
export function basket(items, budget, max = 6) {
  const best = new Map(); for (const x of items) { if (!(x.now > 0) || x.now > budget) continue; const v = worth(x.g, x.pct) ** 1.6, k = family(x.g), o = best.get(k); if (!o || v / Math.sqrt(x.now) > o.v / Math.sqrt(o.now)) best.set(k, { ...x, v }); }
  const l = [...best.values()].sort((a, b) => b.v - a.v).slice(0, 160), W = 300, c = l.map((x) => Math.max(1, Math.ceil(x.now / budget * W))), dp = Array.from({ length: max + 1 }, () => new Float64Array(W + 1)), take = l.map(() => Array.from({ length: max + 1 }, () => new Uint8Array(W + 1)));
  for (let i = 0; i < l.length; i++) for (let k = max; k > 0; k--) for (let w = W; w >= c[i]; w--) { const v = dp[k - 1][w - c[i]] + l[i].v; if (v > dp[k][w]) { dp[k][w] = v; take[i][k][w] = 1; } }
  const out = []; let w = W, k = max; for (let i = l.length - 1; i >= 0 && k > 0; i--) if (take[i][k][w]) { out.push(l[i]); w -= c[i]; k--; }
  return out.sort((a, b) => b.v - a.v);
}
/** Price targets against today's prices of the region: reached ones first, then the nearest. */
export const targets = (watch, prices) => watch.map((x) => { const p = prices[x.st]; return { ...x, now: p?.[0] ?? null, cur: p?.[3] || '', hit: !!p && p[0] <= x.to, gap: p ? p[0] / Math.max(1, x.to) : 99 }; }).sort((a, b) => b.hit - a.hit || a.gap - b.gap);
// Rough hours of a whole game by genre: an estimate, always shown as one. Null: the game has no end.
const HOURS = { action: 15, adventure: 15, shooter: 12, platformer: 9, rpg: 45, strategy: 35, sim: null, racing: null, sports: null, horror: 10, puzzle: 9, fighting: null, party: null, story: 9, survival: null, roguelike: null, mmo: null };
export const hoursOf = (g) => { const l = (g.g || []).map((x) => HOURS[x]).filter((x) => x !== undefined); if (!l.length) return 15; return l.some((x) => x === null) && !l.some((x) => x > 20) ? null : Math.max(...l.map((x) => x || 0)) || null; };
/** Games in the order given, each with the day it ends at this many hours a week. */
export function plan(games, perWeek, from = new Date()) { let h = 0; return games.map((g) => { const n = hoursOf(g); if (n === null) return { g, n: null, end: null }; h += n; const d = new Date(from); d.setDate(d.getDate() + Math.ceil(h / Math.max(.5, perWeek) * 7)); return { g, n, end: d }; }); }
