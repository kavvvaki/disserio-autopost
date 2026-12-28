// The two ways to pay: a card in Paddle's own window first, Kaspi under it. The card number never comes here; whether an order is paid says only our server.
import { $, C, esc, fill } from './lib.js';
const K = C.card || {}; export const cardOn = !!K.on, byUsd = cardOn && !K.kaspi;
const fmt = (n, cur, d) => new Intl.NumberFormat(C.loc, { style: 'currency', currency: cur, currencyDisplay: 'narrowSymbol', minimumFractionDigits: d, maximumFractionDigits: d }).format(n);
export const cash = (kzt, usd) => (byUsd ? fmt(usd, 'USD', 2) : fmt(kzt, 'KZT', 0));
/** kaspi: the ready html of the Kaspi way. */
export const ways = (usd, kaspi, o, kzt) => (K.robo && o ? `<a class="btn go paycard" id="probo" href="/api/pay/start?id=${o.id}&amp;key=${o.key}" target="_blank" rel="noopener">${esc(K.go)} · ${fmt(kzt, 'KZT', 0)}</a>${K.kaspi ? `<details class="pwk"><summary>${esc(K.or)}</summary>${kaspi}</details>` : ''}` : !cardOn ? kaspi : `<button type="button" class="btn go paycard" id="pcard">${esc(K.go)} · ${fmt(usd, 'USD', 2)}</button><p class="sm">${esc(K.by)}</p>${K.kaspi ? `<details class="pwk"><summary>${esc(K.or)}</summary>${kaspi}</details>` : ''}${K.no ? `<p class="sm">${esc(fill(K.no, { m: 'info@soavtor.org' }))}</p>` : ''}`);
let P = null, after = null, back = null; const paddle = () => (P ||= new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'https://cdn.paddle.com/paddle/v2/paddle.js'; s.onload = () => { window.Paddle.Initialize({ token: K.token, eventCallback: (e) => { if (e.name === 'checkout.closed' && after) { after = null; back?.(); } if (e.name === 'checkout.completed') { const f = after; after = null; setTimeout(() => { try { window.Paddle.Checkout.close(); } catch { /* closed already */ } f?.(); }, 1500); } } }); ok(window.Paddle); }; s.onerror = () => { P = null; no(new Error('net')); }; document.head.append(s); }));
/** o: { id, plan, n, mail }; done: the buyer has paid, now ask the server; bad: the window did not open. A dialog of ours lies above everything, so it steps aside while the window of Paddle is open. */
export function bindCard(o, done, bad, root = document) {
  const r = $('#probo', root); if (r) { r.addEventListener('click', () => setTimeout(() => done(''), 50)); return; }
  const b = $('#pcard', root); if (!b) return; b.onclick = async () => { b.disabled = true; try { const pd = await paddle(), d = b.closest('dialog'), p = o.plan === 'live' ? K.prices.live.find(([from]) => o.n >= from)[1] : K.prices[o.plan];
    d?.close('card'); back = () => { if (d) { if (!d.isConnected) document.body.append(d); if (!d.open) d.showModal(); } }; after = () => { back(); done(K.wait); };
    pd.Checkout.open({ items: [{ priceId: p, quantity: o.plan === 'live' ? o.n : 1 }], customData: { site: 'textavera', order: o.id }, ...(o.mail ? { customer: { email: o.mail } } : {}), settings: { locale: C.loc, displayMode: 'overlay' } }); } catch (e) { bad(e); } finally { b.disabled = false; } };
}
