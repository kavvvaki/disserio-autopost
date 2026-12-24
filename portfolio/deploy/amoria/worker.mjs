// Amoria: pages are static assets (free and unlimited). Only /api/* runs this script: the secret match and payments.
// One Durable Object keeps match rooms, orders and the signing key; secrets for payments are entered by the owner.
import { DurableObject } from 'cloudflare:workers';
import { handleMatch } from '../../sites/amoria/api/match.mjs';
import pay from '../../sites/amoria/pay/worker.mjs';

const ALG = { name: 'ECDSA', namedCurve: 'P-256' };
export class Store extends DurableObject {
  async get(k) { return (await this.ctx.storage.get(k)) ?? null; }
  async put(k, v) { await this.ctx.storage.put(k, v); }
  async delete(k) { await this.ctx.storage.delete(k); }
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
    const { pathname } = new URL(req.url);
    const db = env.STORE.get(env.STORE.idFromName('amoria'));
    if (pathname.startsWith('/api/match')) return handleMatch(req, db, { publicKey: (await db.keys()).open });
    if (req.method === 'GET' && pathname === '/api/pay/public') return Response.json((await db.keys()).open, { headers: { 'cache-control': 'no-store' } });
    if (pathname.startsWith('/api/pay/')) {
      const SIGN_KEY = pathname.startsWith('/api/pay/hook/') ? JSON.stringify((await db.keys()).own) : '';
      return pay.fetch(req, { ...env, ORDERS: db, SIGN_KEY: SIGN_KEY || (pathname.startsWith('/api/pay/start/') ? 'x' : '') }, ctx);
    }
    return env.ASSETS.fetch(req);
  },
};
