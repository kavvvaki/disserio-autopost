// Progress kept in the browser. `log` holds every solved puzzle once: "game|seed|level" → seconds.
export const KEY = 'orbiddle', today = (d = new Date()) => d.toISOString().slice(0, 10), id = (g, seed, l) => `${g}|${seed}|${l}`;
export const blank = () => ({ log: {}, n: {}, days: [], best: {} });
export function load(s) { try { const o = JSON.parse(s); return o && o.log && o.n && Array.isArray(o.days) ? { ...blank(), ...o } : blank(); } catch { return blank(); } }
/** Returns true when the puzzle is solved for the first time. */
export function solved(o, g, seed, l, sec, hints, now = today()) { const k = id(g, seed, l), first = !(k in o.log); if (first) { o.log[k] = sec; o.n[g] = (o.n[g] || 0) + 1; } if (seed === now && !o.days.includes(now)) { o.days.push(now); o.days = o.days.sort().slice(-800); } const b = `${g}${l}`; if (first && !hints && (!o.best[b] || sec < o.best[b])) o.best[b] = sec; return first; }
export function streak(days, now = today()) { const s = new Set(days), d = new Date(`${now}T00:00:00Z`); if (!s.has(now)) d.setUTCDate(d.getUTCDate() - 1); let n = 0; while (s.has(today(d))) { n++; d.setUTCDate(d.getUTCDate() - 1); } return n; }
export const parse = (h, now = today()) => { const q = new URLSearchParams(h.replace(/^#/, '')), s = q.get('s') || '', l = Math.min(2, Math.max(0, Math.round(+(q.get('l') ?? 1)) || 0)), day = /^\d{4}-\d\d-\d\d$/.test(s) && s <= now && s >= '2026-01-01'; return { seed: day || /^[a-z0-9]{4,12}$/.test(s) ? s : now, level: q.has('l') ? l : 1 }; };
export const clock = (s) => `${s >= 3600 ? `${Math.floor(s / 3600)}:` : ''}${String(Math.floor(s / 60) % 60).padStart(s >= 3600 ? 2 : 1, '0')}:${String(s % 60).padStart(2, '0')}`;
