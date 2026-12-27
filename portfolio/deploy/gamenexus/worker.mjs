// GameNexus: pages are static assets (free and unlimited). Only /api/* runs code: accounts, library sync, Tables,
// moderation and Pro. Everything is stored in one SQLite Durable Object. Secrets (ADMIN_TOKEN, GOOGLE_CLIENT_ID,
// GOOGLE_CLIENT_SECRET, PADDLE_SECRET) come from GitHub Secrets through the deploy workflow; missing ones switch that part off.
import { DurableObject } from 'cloudflare:workers';
import { Api, respond } from '../../sites/gamenexus/api/api.mjs';

export class Store extends DurableObject {
  constructor(ctx, env) { super(ctx, env); ctx.blockConcurrencyWhile(async () => Api.migrate(ctx.storage.sql)); }
  async fetch(req) { const origin = this.env.DEV_ORIGIN || 'https://gamenexus.disserio.com'; const { TG_TOKEN, TG_CHAT } = this.env, TELL = TG_TOKEN && TG_CHAT ? (text) => fetch(`https://api.telegram.org/bot${TG_TOKEN}/sendMessage`, { method: 'POST', signal: AbortSignal.timeout(6000), headers: { 'content-type': 'application/json' }, body: JSON.stringify({ chat_id: TG_CHAT, text, disable_web_page_preview: true }) }) : null; return respond(new Api(this.ctx.storage.sql, { ...this.env, TELL }, origin), req, req.headers.get('x-ip') || ''); }
}
export default {
  async fetch(req, env) {
    const { pathname } = new URL(req.url);
    if (!pathname.startsWith('/api/')) return env.ASSETS.fetch(req);
    const h = new Headers(req.headers); h.set('x-ip', req.headers.get('cf-connecting-ip') || '');
    return env.STORE.get(env.STORE.idFromName('gamenexus')).fetch(new Request(req, { headers: h }));
  },
};
