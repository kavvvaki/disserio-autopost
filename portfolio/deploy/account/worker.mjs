// id.disserio.com: one account for all sites. Pages are static, only /api/* runs code.
import { DurableObject } from 'cloudflare:workers';
import { Accounts } from '../../account/account.mjs';
export class Store extends DurableObject {
  constructor(ctx, env) { super(ctx, env); ctx.blockConcurrencyWhile(async () => Accounts.migrate(ctx.storage.sql)); }
  fetch(req) { const dev = this.env.DEV_ORIGIN; return new Accounts(this.ctx.storage.sql, this.env, dev ? { origin: dev, rp: 'localhost' } : {}).handle(req, req.headers.get('x-ip') || ''); }
}
export default {
  async fetch(req, env) { if (!new URL(req.url).pathname.startsWith('/api/')) return env.ASSETS.fetch(req); const h = new Headers(req.headers); h.set('x-ip', req.headers.get('cf-connecting-ip') || ''); return env.STORE.get(env.STORE.idFromName('all')).fetch(new Request(req, { headers: h, redirect: 'manual' })); },
};
