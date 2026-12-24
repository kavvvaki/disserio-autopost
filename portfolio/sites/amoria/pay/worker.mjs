// Payment Worker: takes confirmed payments from Paddle, Robokassa and NOWPayments and hands out signed access keys.
// It never sees card data. `entry.mjs` gives it the storage ORDERS and the signing key SIGN_KEY. Secrets, for each provider in use:
// PADDLE_SECRET, ROBO_LOGIN + ROBO_PASS1 + ROBO_PASS2, NOW_API + NOW_IPN. A provider without its secrets answers 503.
import { makeKey } from './key.mjs';
import { PLANS, PAY } from './plans.mjs';

const enc = new TextEncoder(), hex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
const hmac = async (hash, key, text) => hex(await crypto.subtle.sign('HMAC', await crypto.subtle.importKey('raw', enc.encode(key), { name: 'HMAC', hash }, false, ['sign']), enc.encode(text)));
const same = (a, b) => { a = String(a || '').toLowerCase(); b = String(b || '').toLowerCase(); let d = a.length ^ b.length; for (let i = 0; i < b.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return !d; };
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
const ORDER = /^[a-f0-9]{32}$/, DAY = 864e5, day = (d) => new Date(d).toISOString();
export const sorted = (v) => (Array.isArray(v) ? v.map(sorted) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, sorted(v[k])])) : v);

// Adds time to an order exactly once for each payment, however many times the provider repeats its message.
async function paid(env, order, plan, payment, amount, now) {
  if (!ORDER.test(order || '') || !PLANS[plan]) return json({ error: 'order' }, 400); if (await env.ORDERS.get(`p:${payment}`)) return json({ ok: true, repeat: true });
  const o = JSON.parse(await env.ORDERS.get(`o:${order}`) || 'null') || { plan, payments: [] }, until = Math.max(now, o.until || 0) + (PLANS[plan].days + 3) * DAY; // three spare days so that a renewal has time to arrive
  o.plan = plan; o.until = until; o.payments.push([payment, amount, day(now)]); o.key = await makeKey({ plan, until, order: order.slice(0, 8) }, JSON.parse(env.SIGN_KEY)); await env.ORDERS.put(`o:${order}`, JSON.stringify(o)); await env.ORDERS.put(`p:${payment}`, order); return json({ ok: true });
}
async function paddle(req, env, now) {
  const body = await req.text(), h = Object.fromEntries((req.headers.get('paddle-signature') || '').split(';').map((x) => x.split('='))); if (!h.ts || Math.abs(now / 1000 - h.ts) > 300 || !same(h.h1, await hmac('SHA-256', env.PADDLE_SECRET, `${h.ts}:${body}`))) return json({ error: 'signature' }, 401);
  const e = JSON.parse(body); if (e.event_type !== 'transaction.completed') return json({ ok: true, skipped: e.event_type }); const d = e.data, ids = (d.items || []).map((i) => i.price?.id), plan = Object.keys(PAY.paddle.prices).find((k) => PAY.paddle.prices[k] && ids.includes(PAY.paddle.prices[k])) || (env.PADDLE_PRICES && Object.entries(JSON.parse(env.PADDLE_PRICES)).find(([, v]) => ids.includes(v))?.[0]); // the plan comes from the price that was paid, never from the browser
  return paid(env, d.custom_data?.order, plan, `paddle:${d.id}`, `${d.details?.totals?.total} ${d.currency_code}`, now);
}
const sha = async (t) => hex(await crypto.subtle.digest('SHA-256', enc.encode(t)));
const LANG = /^[a-z]{2}$/, shp = (o) => Object.keys(o).filter((k) => k.startsWith('Shp_')).sort().map((k) => `:${k}=${o[k]}`).join(''); // Robokassa signs its extra fields in alphabetical order
async function roboStart(env, order, plan, lang) { const extra = { Shp_lang: lang, Shp_order: order, Shp_plan: plan }; const sum = PLANS[plan].kzt.toFixed(2), inv = 1 + crypto.getRandomValues(new Uint32Array(1))[0] % 2147483646, sig = await sha(`${env.ROBO_LOGIN}:${sum}:${inv}:${env.ROBO_PASS1}${shp(extra)}`); return Response.redirect(`https://auth.robokassa.kz/Merchant/Index.aspx?${new URLSearchParams({ MerchantLogin: env.ROBO_LOGIN, OutSum: sum, InvId: inv, Description: `Amoria full report ${plan}`, ...extra, Culture: ['ru', 'kk', 'uk'].includes(lang) ? 'ru' : 'en', SignatureValue: sig, ...(env.ROBO_TEST ? { IsTest: 1 } : {}) })}`, 303); }
async function robokassa(req, env, now) {
  const f = Object.fromEntries(new URLSearchParams(await req.text())), sig = await sha(`${f.OutSum}:${f.InvId}:${env.ROBO_PASS2}${shp(f)}`); if (!same(f.SignatureValue, sig)) return new Response('bad sign', { status: 401 }); if (!PLANS[f.Shp_plan] || +f.OutSum < PLANS[f.Shp_plan].kzt) return new Response('bad sum', { status: 400 });
  const r = await paid(env, f.Shp_order, f.Shp_plan, `robo:${f.InvId}`, `${f.OutSum} KZT`, now); return r.ok ? new Response(`OK${f.InvId}`) : r;
}
async function nowStart(env, order, plan, origin, lang) { const r = await fetch('https://api.nowpayments.io/v1/invoice', { method: 'POST', headers: { 'x-api-key': env.NOW_API, 'content-type': 'application/json' }, body: JSON.stringify({ price_amount: PLANS[plan].usd, price_currency: 'usd', order_id: `${order}.${plan}`, order_description: `Amoria full report ${plan}`, ipn_callback_url: `${origin}/api/pay/hook/crypto`, success_url: `${origin}/${lang}/full-report/?paid=1`, cancel_url: `${origin}/${lang}/full-report/` }) }), j = await r.json().catch(() => ({})); return /^https:\/\/nowpayments\.io\//.test(j.invoice_url || '') ? Response.redirect(j.invoice_url, 303) : json({ error: 'provider' }, 502); }
async function nowpayments(req, env, now) {
  const e = JSON.parse(await req.text()); if (!same(req.headers.get('x-nowpayments-sig'), await hmac('SHA-512', env.NOW_IPN, JSON.stringify(sorted(e))))) return json({ error: 'signature' }, 401); if (e.payment_status !== 'finished') return json({ ok: true, skipped: e.payment_status });
  const [order, plan] = String(e.order_id).split('.'); if (!PLANS[plan] || e.price_currency !== 'usd' || +e.price_amount < PLANS[plan].usd) return json({ error: 'sum' }, 400); return paid(env, order, plan, `now:${e.payment_id}`, `${e.price_amount} usd`, now);
}
export default {
  async fetch(req, env, _c, now = Date.now()) {
    const u = new URL(req.url), at = `${req.method} ${u.pathname}`, q = u.searchParams, order = q.get('o') || '', plan = q.get('plan'), lang = LANG.test(q.get('l') || '') ? q.get('l') : 'en', need = (...k) => (env.SIGN_KEY && k.every((x) => env[x]) ? null : json({ error: 'not connected' }, 503));
    try {
      if (at === 'GET /api/pay/key') { if (!ORDER.test(order)) return json({ error: 'order' }, 400); const o = JSON.parse(await env.ORDERS.get(`o:${order}`) || 'null'); return o ? json({ key: o.key, plan: o.plan, until: o.until }) : json({ wait: true }, 202); }
      if (at === 'GET /api/pay/start/kz' || at === 'GET /api/pay/start/crypto') { const no = at.endsWith('kz') ? need('ROBO_LOGIN', 'ROBO_PASS1', 'ROBO_PASS2') : need('NOW_API', 'NOW_IPN'); if (no) return no; if (!ORDER.test(order) || !PLANS[plan]) return json({ error: 'order' }, 400); return at.endsWith('kz') ? roboStart(env, order, plan, lang) : nowStart(env, order, plan, u.origin, lang); }
      if (at === 'GET /api/pay/back/kz' || at === 'GET /api/pay/fail/kz') { const l = LANG.test(q.get('Shp_lang') || '') ? q.get('Shp_lang') : 'en', o = q.get('Shp_order') || ''; return Response.redirect(`${u.origin}/${l}/full-report/${at.includes('back') && ORDER.test(o) ? '?paid=1' : ''}`, 303); } // only brings the buyer back; the key comes from the signed message
      if (at === 'POST /api/pay/hook/paddle') return need('PADDLE_SECRET') || paddle(req, env, now); if (at === 'POST /api/pay/hook/kz') return need('ROBO_LOGIN', 'ROBO_PASS1', 'ROBO_PASS2') || robokassa(req, env, now); if (at === 'POST /api/pay/hook/crypto') return need('NOW_API', 'NOW_IPN') || nowpayments(req, env, now);
      return json({ error: 'not found' }, 404);
    } catch (e) { console.error('pay', e.message); return json({ error: 'server' }, 500); }
  },
};
