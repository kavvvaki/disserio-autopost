// GameNexus model: genre groups, our estimates, and the picker. Shared by render.mjs (static pages) and app.js.
// Session and overall length are OUR estimates per genre group (shown as such), not measured play time.

export const GROUPS = ['adventure', 'action', 'shooter', 'platformer', 'rpg', 'strategy', 'sim', 'racing', 'sports', 'horror', 'puzzle', 'fighting', 'party', 'story', 'survival', 'roguelike', 'mmo'];
// s: one sitting in minutes, len: s short / m medium / l long / e endless, mood weights, kids: fine without a rating
export const G = {
  action: { s: 30, len: 'm', unwind: 0.5, challenge: 0.8, story: 0.2, friends: 0.3, kids: true },
  adventure: { s: 60, len: 'm', unwind: 0.4, challenge: 0.3, story: 0.9, friends: 0.1, kids: true },
  shooter: { s: 30, len: 'm', unwind: 0.3, challenge: 0.8, story: 0.3, friends: 0.6, kids: false },
  platformer: { s: 20, len: 's', unwind: 0.6, challenge: 0.7, story: 0.2, friends: 0.3, kids: true },
  rpg: { s: 90, len: 'l', unwind: 0.3, challenge: 0.4, story: 1, friends: 0.1, kids: true },
  strategy: { s: 90, len: 'l', unwind: 0.2, challenge: 0.9, story: 0.2, friends: 0.3, kids: true },
  sim: { s: 45, len: 'e', unwind: 1, challenge: 0.2, story: 0.1, friends: 0.2, kids: true },
  racing: { s: 15, len: 'e', unwind: 0.6, challenge: 0.4, story: 0, friends: 0.6, kids: true },
  sports: { s: 20, len: 'e', unwind: 0.5, challenge: 0.4, story: 0, friends: 0.8, kids: true },
  horror: { s: 60, len: 's', unwind: 0, challenge: 0.5, story: 0.7, friends: 0.2, kids: false },
  puzzle: { s: 15, len: 's', unwind: 0.7, challenge: 0.6, story: 0.1, friends: 0.1, kids: true },
  fighting: { s: 10, len: 'e', unwind: 0.2, challenge: 0.8, story: 0, friends: 0.9, kids: true },
  party: { s: 15, len: 'e', unwind: 0.7, challenge: 0.1, story: 0, friends: 1, kids: true },
  story: { s: 45, len: 's', unwind: 0.5, challenge: 0, story: 1, friends: 0, kids: false },
  survival: { s: 60, len: 'e', unwind: 0.2, challenge: 0.7, story: 0.2, friends: 0.5, kids: false },
  roguelike: { s: 25, len: 'e', unwind: 0.3, challenge: 1, story: 0.1, friends: 0.1, kids: true },
  mmo: { s: 120, len: 'e', unwind: 0.3, challenge: 0.4, story: 0.3, friends: 0.8, kids: false },
};
// Box colours per group (muted, like board-game boxes) and the cover pattern each group draws.
export const COLOR = { action: '#B5452F', adventure: '#2F6B5E', shooter: '#4A4F57', platformer: '#D99A2B', rpg: '#5B3F7A', strategy: '#7A5230', sim: '#5E8C5B', racing: '#B83A24', sports: '#2E7D4F', horror: '#2B2B33', puzzle: '#3A7CA5', fighting: '#9E2F2A', party: '#D2603B', story: '#8C5A7A', survival: '#59634B', roguelike: '#6B2E3E', mmo: '#3D5A80', table: '#1F4D3F' };
// Board games: boxes in several colours, picked by ID.
export const TABLE_COLORS = ['#1F4D3F', '#7A5230', '#2F4A6D', '#7A2E3B', '#A87A22', '#3E5E4F', '#4B3B6B'];
export const TIMES = ['15', '60', '180', 'wk'];
export const MOODS = ['unwind', 'challenge', 'story', 'friends', 'new'];
export const COMPANY = ['solo', 'duo', 'group', 'kids'];
export const PLATS = ['pc', 'ps', 'xbox', 'switch', 'mobile', 'retro'];
export const SOLO = 1, MULTI = 2, COOP = 4;
const MIN = { 15: 20, 60: 60, 180: 180, wk: 600 };

// The label group: the most specific kind (a football game that is also a simulation reads as sports).
const SPECIFIC = ['sports', 'racing', 'fighting', 'party', 'puzzle', 'horror', 'roguelike', 'platformer', 'shooter', 'strategy', 'story', 'rpg', 'survival', 'mmo', 'sim', 'action', 'adventure'];
export const lead = (g) => SPECIFIC.find((x) => g.g?.includes(x)) || g.g?.[0];
// Session for a game: the longest sitting among its groups (a strategy-shooter is a strategy evening).
export const session = (g) => (g.pmin ? (g.min || tableSession(g)) : Math.max(...g.g.map((x) => G[x]?.s || 30)));
export const length = (g) => { const order = 'smle'; return g.g.map((x) => G[x]?.len || 'm').reduce((a, b) => (order.indexOf(b) > order.indexOf(a) ? b : a), 's'); };
const tableSession = (t) => (t.pmax && t.pmax <= 2 ? 30 : 45);
export const kidsOk = (g) => (g.a != null ? g.a <= 10 : g.pmin ? true : g.g.every((x) => G[x]?.kids));
export const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };

export function fits(g, { time, company, plats }) {
  const table = !!g.pmin;
  if (plats && plats.length) { if (table ? !plats.includes('table') : !g.p.some((p) => plats.includes(p))) return false; }
  if (time && time !== 'wk' && session(g) > MIN[time]) return false;
  if (time === 'wk' && !table && !['l', 'e'].includes(length(g))) return false;
  if (company === 'solo') return table ? g.pmin === 1 : !!(g.m & SOLO);
  if (company === 'duo') return table ? g.pmin <= 2 && (g.pmax == null || g.pmax >= 2) : !!(g.m & (COOP | MULTI));
  if (company === 'group') return table ? (g.pmax == null || g.pmax >= 3) : !!(g.m & MULTI) && g.g.some((x) => G[x]?.friends >= 0.6);
  if (company === 'kids') return kidsOk(g) && (table ? (g.a == null || g.a <= 8) : true);
  return true;
}

export function score(g, { mood, time }, rnd) {
  const pop = Math.log2(2 + (g.pop || 1));
  let m = 0.5;
  if (mood === 'new') m = 1.2 - Math.min(1, pop / 7) + (g.d && g.d >= '2016' ? 0.3 : 0);
  else if (mood && !g.pmin) m = Math.max(...g.g.map((x) => G[x]?.[mood] ?? 0.2));
  else if (mood && g.pmin) m = mood === 'friends' ? 1 : mood === 'unwind' ? 0.7 : mood === 'challenge' ? 0.6 : 0.3;
  const t = time === 'wk' ? 1 : 1 - Math.max(0, session(g) - MIN[time || 60] * 0.6) / (MIN[time || 60] * 2);
  return m * 3 + t + (mood === 'new' ? 0 : pop * 0.35) + rnd() * 1.4;
}

export function rng(seed) { let s = seed >>> 0 || 1; return () => ((s = Math.imul(s ^ (s >>> 15), 2246822507) ^ Math.imul(s ^ (s >>> 13), 3266489909)) >>> 0) / 4294967296; }

// Deal n cards: best-scoring games that fit, with different lead groups; one board game when people play together.
export function deal(games, table, q, n = 3, seed = Date.now(), skip = new Set()) {
  const r = rng(seed);
  const pool = games.filter((g) => !skip.has(g.id) && fits(g, q)).map((g) => [score(g, q, r), g]).sort((a, b) => b[0] - a[0]);
  const wantTable = q.company && q.company !== 'solo' && (!q.plats?.length || q.plats.includes('table')) && q.time !== 'wk';
  const tpool = wantTable ? table.filter((g) => !skip.has(g.id) && fits(g, { ...q, plats: null })).map((g) => [score(g, q, r), g]).sort((a, b) => b[0] - a[0]) : [];
  const out = []; const used = new Set();
  for (const [, g] of pool) { if (out.length >= (tpool.length ? n - 1 : n)) break; const l = lead(g); if (used.has(l) && pool.length > n * 4) continue; used.add(l); out.push(g); }
  if (tpool.length) out.push(tpool[Math.floor(r() * Math.min(5, tpool.length))][1]);
  for (const [, g] of pool) { if (out.length >= n) break; if (!out.includes(g)) out.push(g); }
  return out;
}

// Similar games for a card: shared groups, same series first, then popularity.
export function similar(g, games, n = 6) {
  const gs = new Set(g.g);
  return games.filter((x) => x.id !== g.id).map((x) => [(x.ser && x.ser === g.ser ? 3 : 0) + x.g.filter((y) => gs.has(y)).length * 2 - Math.abs(x.g.length - g.g.length) * 0.5 + Math.log2(2 + x.pop) * 0.3 + (x.p.some((p) => g.p.includes(p)) ? 0.5 : 0), x])
    .sort((a, b) => b[0] - a[0]).slice(0, n).map(([, x]) => x);
}
