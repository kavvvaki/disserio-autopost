// Who may use the paid tools. While payments are switched off everyone may.
import { readKey } from '../pay/key.mjs';
const K = 'mechanica.key', O = 'mechanica.order', W = 'mechanica.paying', ls = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch { /* private mode */ } return null; };
export const order = () => { let o = ls(O); if (!/^[a-f0-9]{32}$/.test(o || '')) { o = [...crypto.getRandomValues(new Uint8Array(16))].map((x) => x.toString(16).padStart(2, '0')).join(''); ls(O, o); } return o; };
export async function fetchKey(pay, o) { try { const r = await fetch(`${pay.api}/key?o=${o}`, { cache: 'no-store' }); return r.status === 200 ? (await r.json()).key : null; } catch { return null; } }
// Set when someone goes to pay and cleared when the key arrives: the provider may confirm a payment hours later, on another visit.
export const paying = () => ls(W, '1');
export const useKey = async (pay, k) => { const r = await readKey(k, pay.publicKey); if (r?.live) { ls(K, k.trim()); ls(W, '0'); } return r?.live ? r : null; };
export async function access(pay) { if (!pay.on) return { ok: true, open: true }; const r = await readKey(ls(K) || '', pay.publicKey); if (r?.live) return { ok: true, ...r, key: ls(K) }; if (r || ls(W) === '1') { const k = await fetchKey(pay, order()), n = k && await useKey(pay, k); if (n) return { ok: true, ...n, key: k }; } return { ok: false }; }
export const save = (name, data, type) => { const a = document.createElement('a'); a.href = URL.createObjectURL(data instanceof Blob ? data : new Blob([data], { type })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); };
export const copyLink = async (u, el, done, ask) => { try { await navigator.clipboard.writeText(u); const t = el.textContent; el.textContent = done; setTimeout(() => { el.textContent = t; }, 1800); } catch { prompt(ask, u); } };
