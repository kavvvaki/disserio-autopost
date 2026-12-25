// The Plus page: choosing a plan, paying by card (Paddle's own window) or by Kaspi (confirmed by the owner), keeping the key.
import { access, asked, copyLink, fetchKey, order, paidNow, useKey } from '../../mechanica/app/pro.js';
import { codeOf } from '../../mechanica/pay/kaspi.mjs';
import { cfg, fill } from './store.js';
const C = cfg(), pay = C.plus, T = C.T, $ = (s) => document.querySelector(s), plan = () => $('[name=plan]:checked').value, on = (s, e, f) => $(s)?.addEventListener(e, f), say = (t) => { const s = $('#state'); s.textContent = t; s.hidden = false; };
const show = (r, key) => { say(fill(T.ok, { d: new Date(r.until).toLocaleDateString(C.nf, { day: 'numeric', month: 'long', year: 'numeric' }) }).replace('..', '.')); $('#mine').hidden = false; $('#mine code').textContent = key; $('#go').hidden = false; };
async function wait(text = T.wait, every = 3000) { say(text); for (let i = 0; i < 100; i++) { const k = await fetchKey(pay, order()), r = k && await useKey(pay, k); if (r) { show(r, k); return; } await new Promise((f) => { setTimeout(f, every); }); } }
let P = null; const paddle = () => (P ||= new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'https://cdn.paddle.com/paddle/v2/paddle.js'; s.onload = () => { window.Paddle.Initialize({ token: pay.paddle.token, eventCallback: (e) => { if (e.name === 'checkout.completed') { paidNow(); wait(); } } }); ok(window.Paddle); }; s.onerror = no; document.head.append(s); })); // loaded only when someone presses Pay
if (pay.on) {
  access(pay).then((a) => { if (a.key) show(a, a.key); else if (a.soon) wait(); else if (asked() && T.kaspi) wait(T.kaspi.wait, 20000); });
  on('#card', 'click', async () => (await paddle()).Checkout.open({ items: [{ priceId: pay.paddle.prices[plan()], quantity: 1 }], customData: { order: order() }, settings: { locale: C.loc } }));
  const box = $('#kaspi'); if (box) {
    const sum = () => { $('#ksum').textContent = `${new Intl.NumberFormat(C.nf).format(C.kzt[plan()])} ₸`; }; sum(); document.querySelectorAll('[name=plan]').forEach((x) => x.addEventListener('change', sum));
    on('#bykaspi', 'click', () => { $('#kcode').textContent = codeOf(order()); box.hidden = false; $('#bykaspi').setAttribute('aria-expanded', 'true'); box.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); });
    on('#kcopy', 'click', (e) => copyLink(codeOf(order()), e.currentTarget, T.kaspi.done, ''));
    on('#kpaid', 'click', async (e) => { const b = e.currentTarget; b.disabled = true; let ok = false; try { ok = (await fetch(`${pay.api}/kaspi`, { method: 'POST', body: JSON.stringify({ o: order(), plan: plan() }) })).ok; } catch { /* no connection */ } b.disabled = false; if (ok) { asked(true); box.hidden = true; $('#bykaspi').setAttribute('aria-expanded', 'false'); wait(T.kaspi.wait, 20000); } else say(T.kaspi.bad); $('#state').scrollIntoView({ block: 'nearest' }); });
  }
  on('#key', 'submit', async (e) => { e.preventDefault(); const k = $('#key input').value, r = await useKey(pay, k); $('#bad').hidden = !!r; if (r) show(r, k.trim()); });
  on('#copy', 'click', (e) => copyLink($('#mine code').textContent, e.currentTarget, T.copied, ''));
}
