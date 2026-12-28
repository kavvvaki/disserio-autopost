import { GAMES as ALL_G, SKILLS as ALL_S, UNIT, better, dayKey, skillOf } from '../engine/games.mjs';
import { KEEP } from '../engine/history.mjs';
const K = 'mindaltis.v2'; let mem = {};
export const cfg = () => JSON.parse(document.getElementById('mx-config').textContent);
const HAS = cfg().names, GAMES = ALL_G.filter((g) => HAS[g]), SKILLS = Object.fromEntries(Object.entries(ALL_S).map(([s, a]) => [s, a.filter((g) => HAS[g])]).filter(([, a]) => a.length)); // a language may not have every test yet
export const load = () => { try { mem = JSON.parse(localStorage.getItem(K)) || {}; } catch { /* private mode */ } return { ...mem, runs: mem.runs || {}, days: mem.days || {} }; };
export const keep = (all) => { mem = all; try { localStorage.setItem(K, JSON.stringify(all)); return true; } catch { return false; } };
export const wipe = () => { mem = {}; try { localStorage.removeItem(K); } catch { /* private mode */ } };
export const set = (k, v) => keep({ ...load(), [k]: v });
// Short runs come from the check-up and the daily set; records count full runs only.
export function add(g, r, short) { const all = load(), old = all.runs[g] || [], full = old.filter((x) => !x.s), best = full.reduce((b, x) => (b === null || better(g, x.v, b) ? x.v : b), null); all.runs[g] = [...old, { t: Date.now(), v: r.v, h: r.h, ...(short ? { s: 1 } : {}) }].slice(-KEEP); return { kept: keep(all), best, record: !short && best !== null && better(g, r.v, best), first: !short && best === null }; }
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
export const say = (C, g, v, of) => { const n = nf(C.nf, v, g === 'clock' ? 2 : 1), u = ['ms', 's'].includes(UNIT[g]) && UNIT[g]; if (g === 'eye') return `${n}%`; if (g === 'code' && v > 8) return '✕'; return u ? fill(C.play[u], { n }) : of ? `${n} / ${of}` : n; };
export async function share(C, text, url, btn) { const old = btn.textContent; try { if (navigator.share && matchMedia('(pointer:coarse)').matches) return await navigator.share({ text, url }); await navigator.clipboard.writeText(`${text} ${url}`); btn.textContent = C.res.copied; } catch (e) { if (e.name !== 'AbortError') prompt(C.res.copy, `${text} ${url}`); } setTimeout(() => { btn.textContent = old; }, 2200); }
// Awards: counted from the saved results, so nothing extra is stored but the longest row of right answers.
export function awards(all = load()) { const R = all.runs, has = GAMES.filter((g) => R[g]?.length), top = (k, have, ns) => ns.map((n, i) => ({ k, n, have, of: n, m: i })), days = Object.keys(all.days).sort(); let run = 0, long = 0, was = null; for (const k of days) { const n = Math.round(Date.parse(`${k}T00:00:00Z`) / 864e5); run = n - 1 === was ? run + 1 : 1; was = n; long = Math.max(long, run); }
  return [...top('tests', has.length, [5, 20, 50]), ...top('high', has.filter((g) => R[g].some((x) => x.h >= 0.9)).length, [1, 5, 20]), ...top('combo', all.combo || 0, [10, 25, 50]), ...top('marathon', (R.marathon || []).reduce((m, x) => Math.max(m, x.v), 0), [10, 25, 50]), ...top('days', long, [3, 7, 30]), ...Object.entries(SKILLS).map(([s, a]) => ({ k: 'skill', s, have: a.filter((g) => R[g]?.length).length, of: a.length, m: 2 }))]; }
export const medal = (A, C, a) => `<li class="medal m${a.m}${a.have >= a.of ? '' : ' off'}${a.s ? ` s-${a.s}` : ''}"><i>${a.n || '★'}</i><b>${fill(A[a.k], { n: a.n, s: a.s ? C.skills[a.s] : '' })}</b><small dir="ltr">${Math.min(a.have, a.of)} / ${a.of}</small></li>`;
export const el = (h) => { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstChild; };
export const safe = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
