// The history of each skill: one point for a day with games, the average of that day, from 0 to 1. Days without games give no point.
import { SKILLS, dayKey } from './games.mjs';
export const KEEP = 400; // results kept for one game: enough for a year of the daily set
export const DAYS = [30, 90, 365], FREE = 30;
export function history(runs, days, now = Date.now()) {
  const from = new Date(now); from.setHours(0, 0, 0, 0); from.setDate(from.getDate() - days + 1); const out = {};
  for (const [s, games] of Object.entries(SKILLS)) {
    const by = {}; for (const g of games) for (const x of runs[g] || []) if (x.t >= from.getTime() && x.t <= now) (by[dayKey(new Date(x.t))] ||= []).push(x);
    const a = Object.entries(by).sort(([p], [q]) => (p < q ? -1 : 1)).map(([k, xs]) => { const d = new Date(Math.min(...xs.map((x) => x.t))); d.setHours(12, 0, 0, 0); return { k, t: d.getTime(), at: Math.round((d - from) / 864e5 - 0.5), n: xs.length, v: xs.reduce((m, x) => m + x.h, 0) / xs.length }; });
    if (a.length) out[s] = a;
  }
  return out;
}
// The change is shown only when there is something to compare: the later half of the days against the earlier one, four days at least.
export function change(a) { if (a.length < 4) return null; const m = a.length >> 1, avg = (x) => x.reduce((s, p) => s + p.v, 0) / x.length; return avg(a.slice(-m)) - avg(a.slice(0, m)); }
