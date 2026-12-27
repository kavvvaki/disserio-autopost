// Saving to the Disserio account: visited places and city routes on every device. The shared window comes from id.disserio.com
// only after the visitor has pressed the button once, so nobody else loads anything extra.
import { C, $, esc, fill, get, set } from './base.js';
const T = C.acct, SRC = location.hostname === 'localhost' ? 'http://localhost:8792/account.js' : 'https://id.disserio.com/account.js';
const load = async () => { if (!window.Disserio) await import(SRC); await window.Disserio.ready; return window.Disserio; };
/** Two devices into one: places by id without the ones removed later, routes by city with the newest first. */
export function merge(a, b) {
  const gone = {}; for (const g of [a.gone, b.gone]) for (const [k, t] of Object.entries(g || {})) gone[k] = Math.max(gone[k] || 0, +t || 0);
  const been = new Map(); for (const [id, t] of [...(a.been || []), ...(b.been || [])]) if (!((gone[id] || 0) >= t) && !(been.get(id) >= t)) been.set(id, t);
  const trips = new Map(); for (const x of [...(a.trips || []), ...(b.trips || [])]) if (x?.id && typeof x.t === 'string' && !((trips.get(x.id)?.d || -1) >= (x.d || 0))) trips.set(x.id, x);
  return { been: [...been].sort((p, q) => q[1] - p[1]).slice(0, 600), gone, trips: [...trips.values()].sort((p, q) => (q.d || 0) - (p.d || 0)).slice(0, 12) };
}
const mine = () => ({ been: get('meridoa.been', []), gone: get('meridoa.gone', {}), trips: get('meridoa.trips', []) });
let busy = null;
export const sync = () => (busy ||= (async () => { try { if (!get('meridoa.acct', 0)) return null; const A = await load(); if (!A.user) return null; const far = (await A.get('meridoa')) || {}, now = mine(), all = merge(now, far); if (JSON.stringify(all) !== JSON.stringify(merge(far, {}))) await A.put('meridoa', all); if (JSON.stringify(all) !== JSON.stringify(now)) { for (const k of ['been', 'gone', 'trips']) set(`meridoa.${k}`, all[k]); dispatchEvent(new Event('mc-synced')); } return A.user; } catch (e) { console.info(e); return null; } finally { busy = null; } })());
let t = 0; export const later = () => { clearTimeout(t); t = setTimeout(sync, 1500); };
/** The line with the button. After signing in it says where things are kept. */
export function panel(box) {
  if (!box) return; const paint = (u, bad) => { box.innerHTML = u ? `<p class="mu" role="status">${esc(fill(T.on, { m: u.mail }))}</p><button type="button" class="btn ln">${esc(T.mine)}</button>` : `<p class="mu">${esc(bad ? C.u.err : T.why)}</p><button type="button" class="btn ln">${esc(T.b)}</button>`; $('button', box).onclick = open; };
  const open = async () => { try { const A = await load(); set('meridoa.acct', 1); A.open(); } catch { paint(null, true); } };
  addEventListener('dx-account', async (e) => { paint(e.detail); if (e.detail) { await busy; sync(); } }); paint(null); if (get('meridoa.acct', 0)) load().then((A) => paint(A.user)).catch(() => {});
}
