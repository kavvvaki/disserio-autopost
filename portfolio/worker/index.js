// disserio-portfolio Worker: serves dist/<host>/ static builds for each portfolio site,
// picks the visitor's language on "/", and handles /api/contact and /api/err.
import SITES from '../dist/sites.json';

const META = {};
const SEC = {
  'x-content-type-options': 'nosniff',
  'referrer-policy': 'strict-origin-when-cross-origin',
  'permissions-policy': 'camera=(), microphone=(), geolocation=(), interest-cohort=()',
  'x-frame-options': 'SAMEORIGIN',
  'strict-transport-security': 'max-age=31536000; includeSubDomains',
  'content-security-policy': "default-src 'self'; script-src 'self' 'unsafe-inline' https://static.cloudflareinsights.com https://pagead2.googlesyndication.com https://*.googlesyndication.com https://www.googletagmanager.com https://*.adtrafficquality.google; img-src 'self' data: blob: https:; style-src 'self' 'unsafe-inline'; font-src 'self'; connect-src 'self' https://cloudflareinsights.com https://*.google-analytics.com https://*.googlesyndication.com https://*.adtrafficquality.google; frame-src https://*.googlesyndication.com https://*.doubleclick.net https://*.google.com; base-uri 'self'; form-action 'self'; frame-ancestors 'self'",
};

const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });

function pickLocale(req, meta) {
  const cookie = /(?:^|;\s*)lang=([a-z]{2})/.exec(req.headers.get('cookie') || '')?.[1];
  if (cookie && meta.locales.includes(cookie)) return cookie;
  const al = (req.headers.get('accept-language') || '').toLowerCase().split(',').map((p) => p.trim().split(';')[0].slice(0, 2));
  const ctry = req.cf?.country;
  for (const l of al) if (meta.locales.includes(l)) return l;
  if (['RU', 'BY', 'KZ', 'KG', 'UZ', 'TJ', 'AM', 'AZ'].includes(ctry) && meta.locales.includes('ru')) return 'ru';
  return meta.defaultLocale;
}

async function getMeta(env, host, origin) {
  if (META[host]) return META[host];
  const r = await env.ASSETS.fetch(new URL(`/${host}/_meta.json`, origin));
  META[host] = r.ok ? await r.json() : null;
  return META[host];
}

async function serve(env, req, host, path, status) {
  const u = new URL(req.url);
  const r = await env.ASSETS.fetch(new URL(`/${host}${path}`, u.origin), { headers: req.headers, method: req.method === 'HEAD' ? 'HEAD' : 'GET' });
  if (!r.ok && r.status !== 304) return null;
  const h = new Headers(r.headers);
  for (const [k, v] of Object.entries(SEC)) h.set(k, v);
  if (path.startsWith('/assets/')) h.set('cache-control', 'public, max-age=31536000, immutable');
  else if (/\.(xml|txt|json|webmanifest)$/.test(path)) h.set('cache-control', 'public, max-age=3600');
  else h.set('cache-control', 'public, max-age=300, s-maxage=3600, stale-while-revalidate=86400');
  return new Response(r.body, { status: status || r.status, headers: h });
}

async function contact(req, env, siteId) {
  if (req.method !== 'POST') return json({ ok: false }, 405);
  const len = +req.headers.get('content-length') || 0;
  if (len > 12000) return json({ ok: false }, 413);
  let b; try { b = await req.json(); } catch { return json({ ok: false }, 400); }
  if (b.website) return json({ ok: true }); // honeypot
  const email = String(b.email || '').trim().slice(0, 120), message = String(b.message || '').trim().slice(0, 4000);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || message.length < 3) return json({ ok: false, error: 'invalid' }, 400);
  const ip = req.headers.get('cf-connecting-ip') || '';
  const rec = { site: siteId, locale: String(b.locale || '').slice(0, 5), name: String(b.name || '').slice(0, 80), email, topic: String(b.topic || '').slice(0, 60), message, country: req.cf?.country || '', ua: (req.headers.get('user-agent') || '').slice(0, 200) };
  if (env.DB) {
    const recent = await env.DB.prepare("SELECT COUNT(*) n FROM support_messages WHERE ip_hash = ?1 AND created_at > datetime('now','-1 hour')").bind(await sha(ip)).first();
    if ((recent?.n || 0) >= 5) return json({ ok: false, error: 'rate' }, 429);
    await env.DB.prepare('INSERT INTO support_messages (site, locale, name, email, topic, message, country, ua, ip_hash) VALUES (?1,?2,?3,?4,?5,?6,?7,?8,?9)')
      .bind(rec.site, rec.locale, rec.name, rec.email, rec.topic, rec.message, rec.country, rec.ua, await sha(ip)).run();
  }
  if (env.NOTIFY_WEBHOOK) await fetch(env.NOTIFY_WEBHOOK, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ type: 'support', ...rec }) }).catch(() => {});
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
  const [, key, host, project] = m;
  const event = { event_id: crypto.randomUUID().replace(/-/g, ''), timestamp: Date.now() / 1000, platform: 'javascript', level: 'error', environment: 'production', tags: { site: ev.site }, request: { url: ev.path, headers: { 'User-Agent': ev.ua } }, exception: { values: [{ type: 'Error', value: ev.msg, stacktrace: undefined }] }, extra: { stack: ev.stack } };
  const body = `${JSON.stringify({ event_id: event.event_id, dsn })}\n${JSON.stringify({ type: 'event' })}\n${JSON.stringify(event)}`;
  await fetch(`https://${host}/api/${project}/envelope/?sentry_key=${key}&sentry_version=7`, { method: 'POST', body, headers: { 'content-type': 'application/x-sentry-envelope' } });
}

async function sha(s) { const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`dp:${s}`)); return [...new Uint8Array(d)].slice(0, 12).map((x) => x.toString(16).padStart(2, '0')).join(''); }

export default {
  async fetch(req, env) {
    const u = new URL(req.url);
    let host = u.hostname.toLowerCase();
    if (!SITES[host]) {
      if (host === 'localhost' || host === '127.0.0.1' || host.endsWith('.workers.dev')) host = u.searchParams.get('__host') || env.DEV_HOST || Object.keys(SITES)[0];
      else return new Response('Not found', { status: 404 });
    }
    const siteId = SITES[host];
    if (u.pathname === '/api/contact') return contact(req, env, siteId);
    if (u.pathname === '/api/err') return clientError(req, env, siteId);
    if (u.pathname.startsWith('/api/')) return json({ ok: false }, 404);
    if (req.method !== 'GET' && req.method !== 'HEAD') return new Response('Method not allowed', { status: 405 });

    const meta = await getMeta(env, host, u.origin);
    if (!meta) return new Response('Not found', { status: 404 });
    let path = u.pathname;
    if (path === '/' || path === '/index.html') {
      const loc = pickLocale(req, meta);
      return new Response(null, { status: 302, headers: { location: `/${loc}/`, vary: 'accept-language, cookie', 'cache-control': 'private, max-age=0' } });
    }
    // set language cookie when the visitor switches locale explicitly
    const seg = path.split('/')[1];
    const isLoc = meta.locales.includes(seg);
    if (!/\.[a-z0-9]+$/i.test(path) && !path.endsWith('/')) return Response.redirect(`${u.origin}${path}/${u.search}`, 301);
    const file = path.endsWith('/') ? `${path}index.html` : path;
    let res = await serve(env, req, host, file);
    if (!res) {
      const loc = isLoc ? seg : meta.defaultLocale;
      res = await serve(env, req, host, `/${loc}/404.html`, 404);
      if (!res) return new Response('Not found', { status: 404 });
    }
    if (!meta.indexable) res.headers.set('x-robots-tag', 'noindex');
    if (isLoc && res.headers.get('content-type')?.includes('text/html')) res.headers.append('set-cookie', `lang=${seg}; Path=/; Max-Age=31536000; SameSite=Lax; Secure`);
    return res;
  },
};
