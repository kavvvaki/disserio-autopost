// What Cloudflare runs: the payment Worker plus its storage. Kept apart from worker.mjs so that the tests need no Cloudflare modules.
// The signing key is made here on first use and never leaves the storage; only its public half can be read, at GET /pay/public.
import { DurableObject } from 'cloudflare:workers';
import worker from './worker.mjs';

const ALG = { name: 'ECDSA', namedCurve: 'P-256' };
export class Orders extends DurableObject {
  async get(k) { return (await this.ctx.storage.get(k)) ?? null; }
  async put(k, v) { await this.ctx.storage.put(k, v); }
  async del(k) { await this.ctx.storage.delete(k); }
  async list(prefix) { return [...(await this.ctx.storage.list({ prefix, limit: 500 })).entries()]; }
  keys() {
    return this.ctx.blockConcurrencyWhile(async () => {
      let k = await this.ctx.storage.get('sign'); if (k) return k;
      const { kty, crv, x, y, d } = await crypto.subtle.exportKey('jwk', (await crypto.subtle.generateKey(ALG, true, ['sign', 'verify'])).privateKey);
      k = { open: { kty, crv, x, y }, own: { kty, crv, x, y, d } }; await this.ctx.storage.put('sign', k); return k;
    });
  }
}
export default {
  async fetch(req, env, ctx) {
    const store = env.STORE.get(env.STORE.idFromName('orders')), { pathname } = new URL(req.url);
    if (req.method === 'GET' && pathname === '/pay/public') return Response.json((await store.keys()).open, { headers: { 'cache-control': 'no-store' } });
    const SIGN_KEY = pathname.startsWith('/pay/hook/') || pathname.startsWith('/pay/start/') || pathname.startsWith('/pay/owner/') ? JSON.stringify((await store.keys()).own) : '';
    return worker.fetch(req, { ...env, ORDERS: store, SIGN_KEY }, ctx);
  },
};
