// Shared by the pages (server side) and the browser: chart scale and paths.
import { CONST, COLLAPSE } from '../sim/kelp.mjs';
// 100 on the chart. Urchins: twice the mass at which the forest is lost, so that this threshold sits exactly in the middle.
export const SCALE = { otters: CONST.otterK.v, urchins: COLLAPSE * 2, kelp: 1 };
export const share = (k, v) => Math.min(100, (v / SCALE[k]) * 100);
export const lines = (log, k, X, Y) => log.map((q, i) => `${i ? 'L' : 'M'}${X(q.t).toFixed(1)} ${Y(share(k, q[k])).toFixed(1)}`).join('');
export const area = (d, x0, x1, y) => `${d}L${x1.toFixed(1)} ${y}L${x0.toFixed(1)} ${y}Z`;
export const clean = (s) => s.replace(/\s+/g, ' ').trim();
export const thin = (log, max) => { const n = Math.max(1, Math.ceil(log.length / max)); return log.filter((_, i) => i % n === 0 || i === log.length - 1); };
export function csv(log, marks, U) { const at = (t) => marks.filter((m) => Math.abs(m.t - t) < 0.021).map((m) => U.ev[m.id]).join('; '); return '\ufeff' + [[U.year, `${U.otters}, ${U.perKm}`, `${U.urchins}, ${U.perM}`, `${U.kelp}, %`, ''], ...log.map((q) => [q.t.toFixed(2), q.otters.toFixed(2), q.urchins.toFixed(1), (q.kelp * 100).toFixed(1), at(q.t)])].map((r) => r.map((x) => `"${String(x).replace(/"/g, '""')}"`).join(',')).join('\r\n'); }
export function download(name, text) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'text/csv' })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }
export const STORE = 'biosphere.runs'; export const runs = () => { try { return JSON.parse(localStorage.getItem(STORE)) || []; } catch { return []; } };
