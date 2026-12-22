// disserio-portfolio Worker: renders every portfolio site on the edge.
// Host → site; "/" → visitor language by country (tie-break: Accept-Language); pages cached at the edge.
import REG, { BUILT, BUILD_ID } from './registry.gen.mjs';
import { COUNTRY_LANGS } from '../sites/home-planner/rooms.mjs';

const VERSION = BUILD_ID;
const BOTS = /ClaudeBot|anthropic-ai|GPTBot|CCBot|Bytespider|Amazonbot|meta-externalagent|FacebookBot|Diffbot|ImagesiftBot|Omgilibot|Timpibot|PetalBot|AhrefsBot|SemrushBot|MJ12bot|DotBot|DataForSeoBot|BLEXBot|l9scan/i;
const SEC = {
  'x-content-type-options': 'nosniff',
  'referrer-policy': 'strict-origin-when-cross-origin',
  'permissions-policy': 'camera=(), microphone=(), geolocation=()',
  'x-frame-options': 'SAMEORIGIN',
  'strict-transport-security': 'max-age=31536000; includeSubDomains',
  'content-security-policy': "default-src 'self'; script-src 'self' 'unsafe-inline' https://static.cloudflareinsights.com https://pagead2.googlesyndication.com https://*.googlesyndication.com https://www.googletagmanager.com https://*.adtrafficquality.google; img-src 'self' data: blob: https:; style-src 'self' 'unsafe-inline'; font-src 'self'; connect-src 'self' https://cloudflareinsights.com https://*.google-analytics.com https://*.googlesyndication.com https://*.adtrafficquality.google; frame-src https://*.googlesyndication.com https://*.doubleclick.net https://*.google.com https://*.adtrafficquality.google; base-uri 'self'; form-action 'self'; frame-ancestors 'self'",
};
// Static JSON data (entity shards, lists) read through ASSETS, kept warm in isolate memory.
const MEM = new Map();
function loader(env, origin, host) {
  return async (path) => {
    const k = `${host}${path}`;
    if (MEM.has(k)) return MEM.get(k);
    const r = await env.ASSETS.fetch(new URL(`/${host}${path}`, origin));
    const v = r.ok ? await r.json() : null;
    if (MEM.size > 400) MEM.delete(MEM.keys().next().value);
    MEM.set(k, v);
    return v;
  };
}
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });

export function pickLocale(req, locales, def) {
  const cookie = /(?:^|;\s*)lang=([a-z]{2})/.exec(req.headers.get('cookie') || '')?.[1];
  if (cookie && locales.includes(cookie)) return cookie;
  const al = (req.headers.get('accept-language') || '').toLowerCase().split(',').map((p) => p.trim().split(';')[0].slice(0, 2)).filter(Boolean);
  const cand = (COUNTRY_LANGS[req.cf?.country] || []).filter((l) => locales.includes(l));
  if (cand.length) return cand.find((l) => al.includes(l)) || cand[0];
  return al.find((l) => locales.includes(l)) || def;
}

async function staticAsset(env, req, host, path) {
  const u = new URL(req.url);
  const r = await env.ASSETS.fetch(new URL(path.startsWith('/assets/') ? path : `/${host}${path}`, u.origin), { headers: req.headers });
  if (!r.ok && r.status !== 304) return null;
  const h = new Headers(r.headers);
  h.set('x-content-type-options', 'nosniff');
  h.set('cache-control', path.startsWith('/assets/') ? 'public, max-age=31536000, immutable' : 'public, max-age=86400');
  return new Response(r.body, { status: r.status, headers: h });
}

function htmlResponse(html, status, extra = {}) {
  const h = new Headers({ 'content-type': 'text/html; charset=utf-8', 'cache-control': 'public, max-age=600, s-maxage=86400, stale-while-revalidate=604800', ...SEC, ...extra });
  return new Response(html, { status, headers: h });
}

async function contact(req, env, siteId) {
  if (req.method !== 'POST') return json({ ok: false }, 405);
  if ((+req.headers.get('content-length') || 0) > 12000) return json({ ok: false }, 413);
  let b; try { b = await req.json(); } catch { return json({ ok: false }, 400); }
  if (b.website) return json({ ok: true });
  const email = String(b.email || '').trim().slice(0, 120), message = String(b.message || '').trim().slice(0, 4000);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || message.length < 3) return json({ ok: false, error: 'invalid' }, 400);
  const ipHash = await sha(req.headers.get('cf-connecting-ip') || '');
  if (env.DB) {
    const recent = await env.DB.prepare("SELECT COUNT(*) n FROM support_messages WHERE ip_hash = ?1 AND created_at > datetime('now','-1 hour')").bind(ipHash).first();
    if ((recent?.n || 0) >= 5) return json({ ok: false, error: 'rate' }, 429);
    await env.DB.prepare('INSERT INTO support_messages (site, locale, name, email, topic, message, country, ua, ip_hash) VALUES (?1,?2,?3,?4,?5,?6,?7,?8,?9)')
      .bind(siteId, String(b.locale || '').slice(0, 5), String(b.name || '').slice(0, 80), email, String(b.topic || '').slice(0, 60), message, req.cf?.country || '', (req.headers.get('user-agent') || '').slice(0, 200), ipHash).run();
  }
  return json({ ok: true });
}

async function clientError(req, env, siteId) {
  if (req.method !== 'POST') return json({ ok: false }, 405);
  let b; try { b = JSON.parse((await req.text()).slice(0, 4000)); } catch { return json({ ok: false }, 400); }
  const ev = { site: siteId, msg: String(b.m || '').slice(0, 500), stack: String(b.s || '').slice(0, 1500), path: String(b.u || '').slice(0, 200), ua: (req.headers.get('user-agent') || '').slice(0, 200) };
  if (env.DB) await env.DB.prepare('INSERT INTO client_errors (site, msg, stack, path, ua) VALUES (?1,?2,?3,?4,?5)').bind(ev.site, ev.msg, ev.stack, ev.path, ev.ua).run().catch(() => {});
  if (env.SENTRY_DSN) await sentry(env.SENTRY_DSN, ev).catch(() => {});
  return json({ ok: true });
}

async function sentry(dsn, ev) {
  const m = /^https:\/\/([^@]+)@([^/]+)\/(\d+)$/.exec(dsn); if (!m) return;
  const [, k, host, project] = m;
  const event = { event_id: crypto.randomUUID().replace(/-/g, ''), timestamp: Date.now() / 1000, platform: 'javascript', level: 'error', environment: 'production', release: VERSION, tags: { site: ev.site }, request: { url: ev.path, headers: { 'User-Agent': ev.ua } }, exception: { values: [{ type: 'Error', value: ev.msg }] }, extra: { stack: ev.stack } };
  await fetch(`https://${host}/api/${project}/envelope/?sentry_key=${k}&sentry_version=7`, { method: 'POST', body: `${JSON.stringify({ event_id: event.event_id, dsn })}\n${JSON.stringify({ type: 'event' })}\n${JSON.stringify(event)}`, headers: { 'content-type': 'application/x-sentry-envelope' } });
}
async function sha(s) { const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`dp:${s}`)); return [...new Uint8Array(d)].slice(0, 12).map((x) => x.toString(16).padStart(2, '0')).join(''); }

export default {
  async fetch(req, env, ctx) {
    const u = new URL(req.url);
    let host = u.hostname.toLowerCase();
    if (!REG[host]) {
      if (host === 'localhost' || host === '127.0.0.1' || host.endsWith('.workers.dev')) host = env.DEV_HOST || Object.keys(REG).find((h) => REG[h].id === 'home-planner') || Object.keys(REG)[0];
      else return new Response('Not found', { status: 404 });
    }
    const S = REG[host];
    const p = u.pathname;
    // AI-training crawlers and SEO scrapers: they ignored our quota, not our robots.txt (served below).
    if (p !== '/robots.txt' && BOTS.test(req.headers.get('user-agent') || '')) return new Response('Forbidden', { status: 403, headers: { 'cache-control': 'public, max-age=86400' } });
    if (env.INDEXNOW_KEY && p === `/${env.INDEXNOW_KEY}.txt`) return new Response(env.INDEXNOW_KEY, { headers: { 'content-type': 'text/plain' } });
    if (p === '/api/contact') return contact(req, env, S.id);
    if (p === '/api/err') return clientError(req, env, S.id);
    if (p.startsWith('/api/')) return json({ ok: false }, 404);
    if (req.method !== 'GET' && req.method !== 'HEAD') return new Response('Method not allowed', { status: 405 });
    const locales = Object.keys(S.locales);
    if (p === '/' || p === '/index.html') {
      const loc = pickLocale(req, locales, S.site.defaultLocale);
      return new Response(null, { status: 302, headers: { location: `/${loc}/`, vary: 'accept-language, cookie', 'cache-control': 'private, no-store' } });
    }
    if (/^\/(assets\/|og\/|s\/[a-z]{2}\/[a-z0-9_]{1,8}\.json$|s\/(day|pack)-[a-z]{2}\.json$|sitemaps\/[a-z]{2}-\d+\.xml$|favicon\.svg$|robots\.txt$|ads\.txt$|site\.webmanifest$)/.test(p)) return (await staticAsset(env, req, host, p)) || new Response('Not found', { status: 404 });
    const origin = `https://${host}`;
    if (p === '/sitemap.xml') return new Response(S.render.sitemapIndex(origin, locales, S.data), { headers: { 'content-type': 'application/xml; charset=utf-8', 'cache-control': 'public, max-age=3600' } });
    const sm = /^\/sitemaps\/([a-z]{2})\.xml$/.exec(p);
    if (sm && locales.includes(sm[1])) return new Response(S.render.sitemap(origin, sm[1], BUILT, S.data), { headers: { 'content-type': 'application/xml; charset=utf-8', 'cache-control': 'public, max-age=3600' } });

    const seg = p.split('/')[1];
    if (!locales.includes(seg)) {
      const loc = pickLocale(req, locales, S.site.defaultLocale);
      return Response.redirect(`${u.origin}/${loc}${p}`, 302);
    }
    if (!p.endsWith('/')) return Response.redirect(`${u.origin}${p}/${u.search}`, 301);

    const cache = caches.default;
    const cacheKey = new Request(`${origin}${p}?v=${VERSION}`);
    let res = await cache.match(cacheKey);
    if (!res) {
      const rctx = { locales, loc: seg, L: S.locales[seg], data: S.data, assets: S.assets, origin, site: S.site, built: BUILT, load: loader(env, u.origin, host), Ls: S.locales };
      const { html, status = 200, redirect, noindex } = await S.render.route(rctx, p);
      if (redirect) return Response.redirect(`${u.origin}${redirect}`, 301);
      res = htmlResponse(html, status, S.site.indexable && !noindex ? {} : { 'x-robots-tag': 'noindex' });
      if (status === 200) ctx.waitUntil(cache.put(cacheKey, res.clone()));
    }
    res = new Response(res.body, res);
    res.headers.append('set-cookie', `lang=${seg}; Path=/; Max-Age=31536000; SameSite=Lax; Secure`);
    return res;
  },
};
