import { GAMES as ALL_G, SKILLS as ALL_S, better, dayKey, skillOf } from '../engine/games.mjs';
const K = 'mindaltis.v2'; let mem = {};
export const cfg = () => JSON.parse(document.getElementById('mx-config').textContent);
const HAS = cfg().names, GAMES = ALL_G.filter((g) => HAS[g]), SKILLS = Object.fromEntries(Object.entries(ALL_S).map(([s, a]) => [s, a.filter((g) => HAS[g])])); // a language may not have every test yet
export const load = () => { try { mem = JSON.parse(localStorage.getItem(K)) || {}; } catch { /* private mode */ } return { ...mem, runs: mem.runs || {}, days: mem.days || {} }; };
export const keep = (all) => { mem = all; try { localStorage.setItem(K, JSON.stringify(all)); return true; } catch { return false; } };
export const wipe = () => { mem = {}; try { localStorage.removeItem(K); } catch { /* private mode */ } };
export const set = (k, v) => keep({ ...load(), [k]: v });
// Short runs come from the check-up and the daily set; records count full runs only.
export function add(g, r, short) { const all = load(), old = all.runs[g] || [], full = old.filter((x) => !x.s), best = full.reduce((b, x) => (b === null || better(g, x.v, b) ? x.v : b), null); all.runs[g] = [...old, { t: Date.now(), v: r.v, h: r.h, ...(short ? { s: 1 } : {}) }].slice(-60); return { kept: keep(all), best, record: !short && best !== null && better(g, r.v, best), first: !short && best === null }; }
export const bestOf = (runs, g) => (runs[g] || []).filter((x) => !x.s).reduce((b, x) => (b === null || better(g, x.v, b) ? x.v : b), null);
const mean = (a) => a.reduce((s, x) => s + x, 0) / a.length;
export const level = (runs, g) => (runs[g]?.length ? mean(runs[g].slice(-3).map((x) => x.h)) : null);
export const profile = (runs) => Object.fromEntries(Object.entries(SKILLS).map(([s, gs]) => { const a = gs.map((g) => level(runs, g)).filter((x) => x !== null); return [s, a.length ? mean(a) : null]; }));
// The next game: a skill never tried, then the lowest one; inside it the game played longest ago.
export function advise(runs, skip) { const p = profile(runs), s = Object.keys(p).sort((a, b) => (p[a] ?? -1) - (p[b] ?? -1)); for (const k of s) { const g = SKILLS[k].filter((x) => x !== skip).sort((a, b) => (runs[a]?.at(-1)?.t || 0) - (runs[b]?.at(-1)?.t || 0))[0]; if (g && !(k === skillOf[skip] && s.length > 1)) return g; } return GAMES[0]; }
export function streak(days, now = new Date()) { const d = new Date(now); let n = 0; if (!days[dayKey(d)]) d.setDate(d.getDate() - 1); while (days[dayKey(d)]) { n++; d.setDate(d.getDate() - 1); } return n; }
export const fill = (s, o) => s.replace(/\{(\w+)\}/g, (m, k) => (k in o ? o[k] : m));
export const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
export const nf = (loc, v, d = 1) => new Intl.NumberFormat(`${loc}-u-nu-latn`, { maximumFractionDigits: d }).format(v);
export const say = (C, g, v, of) => { const n = nf(C.nf, v, g === 'clock' ? 2 : 1), u = { speed: 'ms', aim: 'ms', schulte: 's', clock: 's' }[g]; if (g === 'eye') return `${n}%`; if (g === 'code' && v > 8) return '✕'; return u ? fill(C.play[u], { n }) : of ? `${n} / ${of}` : n; };
export async function share(C, text, url, btn) { const old = btn.textContent; try { if (navigator.share && matchMedia('(pointer:coarse)').matches) return await navigator.share({ text, url }); await navigator.clipboard.writeText(`${text} ${url}`); btn.textContent = C.res.copied; } catch (e) { if (e.name !== 'AbortError') prompt(C.res.copy, `${text} ${url}`); } setTimeout(() => { btn.textContent = old; }, 2200); }
export const el = (h) => { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstChild; };
export const safe = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
