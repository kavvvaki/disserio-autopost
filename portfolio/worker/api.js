// disserio-portfolio Worker: only /api/* of Faunary and Roomtrace (contact form, client error reports).
// Pages are plain files on their own Workers (tools/static/export-atlas.mjs), so page views run no code and have no daily limit.
const SITES = { 'planner.disserio.com': 'home-planner', 'faunary.disserio.com': 'animal-atlas' };
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' } });

async function sha(s) { const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`dp:${s}`)); return [...new Uint8Array(d)].slice(0, 12).map((x) => x.toString(16).padStart(2, '0')).join(''); }

async function contact(req, env, siteId) {
  if ((+req.headers.get('content-length') || 0) > 12000) return json({ ok: false }, 413);
  let b; try { b = await req.json(); } catch { return json({ ok: false }, 400); }
  if (!b || typeof b !== 'object') return json({ ok: false }, 400);
  if (b.website) return json({ ok: true });
  const email = String(b.email || '').trim().slice(0, 120), message = String(b.message || '').trim().slice(0, 4000);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || message.length < 3) return json({ ok: false, error: 'invalid' }, 400);
  if (!env.DB) return json({ ok: false, error: 'storage' }, 503); // never say "sent" when nothing was saved
  const ipHash = await sha(req.headers.get('cf-connecting-ip') || '');
  const recent = await env.DB.prepare("SELECT COUNT(*) n FROM support_messages WHERE ip_hash = ?1 AND created_at > datetime('now','-1 hour')").bind(ipHash).first();
  if ((recent?.n || 0) >= 5) return json({ ok: false, error: 'rate' }, 429);
  await env.DB.prepare('INSERT INTO support_messages (site, locale, name, email, topic, message, country, ua, ip_hash) VALUES (?1,?2,?3,?4,?5,?6,?7,?8,?9)')
    .bind(siteId, String(b.locale || '').slice(0, 5), String(b.name || '').slice(0, 80), email, String(b.topic || '').slice(0, 60), message, req.cf?.country || '', (req.headers.get('user-agent') || '').slice(0, 200), ipHash).run();
  return json({ ok: true });
}

async function clientError(req, env, siteId) {
  let b; try { b = JSON.parse((await req.text()).slice(0, 4000)); } catch { return json({ ok: false }, 400); }
  const ev = { site: siteId, msg: String(b?.m || '').slice(0, 500), stack: String(b?.s || '').slice(0, 1500), path: String(b?.u || '').slice(0, 200), ua: (req.headers.get('user-agent') || '').slice(0, 200) };
  if (env.DB) await env.DB.prepare('INSERT INTO client_errors (site, msg, stack, path, ua) VALUES (?1,?2,?3,?4,?5)').bind(ev.site, ev.msg, ev.stack, ev.path, ev.ua).run().catch(() => {});
  if (env.SENTRY_DSN) await sentry(env.SENTRY_DSN, ev).catch(() => {});
  return json({ ok: true });
}

async function sentry(dsn, ev) {
  const m = /^https:\/\/([^@]+)@([^/]+)\/(\d+)$/.exec(dsn); if (!m) return;
  const [, k, host, project] = m;
  const event = { event_id: crypto.randomUUID().replace(/-/g, ''), timestamp: Date.now() / 1000, platform: 'javascript', level: 'error', environment: 'production', tags: { site: ev.site }, request: { url: ev.path, headers: { 'User-Agent': ev.ua } }, exception: { values: [{ type: 'Error', value: ev.msg }] }, extra: { stack: ev.stack } };
  await fetch(`https://${host}/api/${project}/envelope/?sentry_key=${k}&sentry_version=7`, { method: 'POST', body: `${JSON.stringify({ event_id: event.event_id, dsn })}\n${JSON.stringify({ type: 'event' })}\n${JSON.stringify(event)}`, headers: { 'content-type': 'application/x-sentry-envelope' } });
}

export default {
  async fetch(req, env) {
    const u = new URL(req.url); const site = SITES[u.hostname.toLowerCase()];
    if (!site || !['/api/contact', '/api/err'].includes(u.pathname)) return json({ ok: false }, 404);
    if (req.method !== 'POST') return json({ ok: false }, 405);
    return u.pathname === '/api/contact' ? contact(req, env, site) : clientError(req, env, site);
  },
};
