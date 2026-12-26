// Only /api/* runs code. The text of a paper never comes here: an order holds a number, a sum, an address and a fingerprint of the text.
// Secrets ADMIN_TOKEN, TG_TOKEN and TG_CHAT are set by the deploy workflow; without them payments stay off.
import { DurableObject } from 'cloudflare:workers';
import { Orders } from '../../sites/textavera/api/orders.mjs';
import { PAY } from '../../sites/textavera/pay/plans.mjs';
const DAY = 864e5;
export class Shop extends DurableObject {
  constructor(ctx, env) { super(ctx, env); ctx.blockConcurrencyWhile(async () => { Orders.migrate(ctx.storage.sql); if (!(await ctx.storage.getAlarm())) await ctx.storage.setAlarm(Date.now() + DAY); }); }
  api() { const { TG_TOKEN, TG_CHAT } = this.env; return new Orders(this.ctx.storage.sql, this.env, { origin: 'https://textavera.disserio.com', tell: TG_TOKEN && TG_CHAT ? async (text) => { const r = await fetch(`https://api.telegram.org/bot${TG_TOKEN}/sendMessage`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ chat_id: TG_CHAT, text, disable_web_page_preview: true }) }); if (!r.ok) throw new Error('telegram'); } : null }); }
  async fetch(req) { return this.api().handle(req, req.headers.get('x-ip') || ''); }
  async alarm() { await this.api().tidy(); await this.ctx.storage.setAlarm(Date.now() + DAY); }
}
export default {
  async fetch(req, env) {
    const { pathname } = new URL(req.url); if (!pathname.startsWith('/api/')) return env.ASSETS.fetch(req);
    if (!PAY.on && pathname === '/api/order' && req.method === 'POST') return Response.json({ error: 'off' }, { status: 503 });
    const h = new Headers(req.headers); h.set('x-ip', req.headers.get('cf-connecting-ip') || ''); return env.ORDERS.get(env.ORDERS.idFromName('textavera')).fetch(new Request(req, { headers: h }));
  },
};
