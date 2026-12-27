// Pulsaterra: pages are static; only /api/* and the page of one event run code. Both services are asked once a minute for everybody, and the last good
// answer is kept for a day: when a service is silent, visitors see its last data together with the age.
import { alike, detail, emscUrl, fromEmsc, fromUsgs, HOURS, merge, rows, usgsUrl } from '../../sites/pulsaterra/engine/live.mjs';
const SITE = 'https://pulsaterra.disserio.com', UA = { 'user-agent': 'Pulsaterra/2.0 (+https://pulsaterra.disserio.com; support@disserio.com)', accept: 'application/json' }, J = (o, max = 0, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': max ? `public, max-age=${max}` : 'no-store', 'x-content-type-options': 'nosniff' } }), key = (k) => new Request(`${SITE}/_cache/${k}`), TTL = { hour: 60, day: 60, week: 180, month: 600 };
async function source(name, url, f, ctx) { // {ok, at, rows}: fresh or the last good answer
  const c = caches.default, k = key(name); try { const r = await fetch(url, { headers: UA, signal: AbortSignal.timeout(9000) }); if (!r.ok && r.status !== 204) throw new Error(r.status); const o = { at: Date.now(), rows: r.status === 204 ? [] : rows(await r.json(), f) }; ctx.waitUntil(c.put(k, J(o, 86400))); return { ok: true, ...o }; } catch (e) { console.log(name, String(e?.message).slice(0, 80)); const old = await c.match(k); return old ? { ok: false, ...(await old.json()) } : { ok: false, at: 0, rows: [] }; }
}
async function list(span, ctx) {
  const c = caches.default, k = key(`list-${span}`), hit = await c.match(k); if (hit) return hit; const now = Date.now(), [u, e] = await Promise.all([source(`usgs-${span}`, usgsUrl(span), fromUsgs, ctx), span === 'month' ? { ok: true, at: 0, rows: [], none: true } : source(`emsc-${span}`, emscUrl(span, now), fromEmsc, ctx)]);
  const from = now - HOURS[span] * 36e5 - 6e4, r = J({ span, now, src: { usgs: { ok: u.ok, at: u.at }, ...(e.none ? {} : { emsc: { ok: e.ok, at: e.at } }) }, rows: merge(u.rows, e.rows).filter((q) => q.t >= from) }, u.ok && e.ok ? TTL[span] : 30); if (u.at || e.at) ctx.waitUntil(c.put(k, r.clone())); return r;
}
const ID = /^[a-z]{1,6}[0-9a-z_]{4,24}$/i;
async function one(id, ctx) {
  const c = caches.default, k = key(`one-${id}`), hit = await c.match(k); if (hit) return hit.json(); let q = null, state = 'no';
  try { if (/^e\d{8}_\d+$/.test(id)) { const r = await fetch(`https://www.seismicportal.eu/fdsnws/event/1/query?format=json&eventid=${id.slice(1)}`, { headers: UA, signal: AbortSignal.timeout(9000) }); if (r.ok && r.status !== 204) { const j = await r.json(); q = fromEmsc(j.features?.[0] || j); } } else { const r = await fetch(`https://earthquake.usgs.gov/fdsnws/event/1/query?format=geojson&eventid=${encodeURIComponent(id)}`, { headers: UA, signal: AbortSignal.timeout(9000) }); if (r.ok) q = detail(await r.json()); else if (r.status === 409) state = 'gone'; else if (r.status >= 500) state = 'late'; } } catch { state = 'late'; }
  if (q && q.s === 'usgs' && Date.now() - q.t < 7 * 864e5) { const l = await (await list(Date.now() - q.t < 23 * 36e5 ? 'day' : 'week', ctx)).json(), a = l.rows.find((x) => x.id === q.id)?.alt || l.rows.find((x) => x.s === 'emsc' && alike(x, q)); if (a) q.alt = { s: 'emsc', id: a.id, m: a.m, mt: a.mt, d: a.d, la: a.la, lo: a.lo, url: a.url }; }
  const o = q ? { state: 'ok', at: Date.now(), q } : { state, at: Date.now() }; if (state !== 'late' || q) ctx.waitUntil(c.put(k, J(o, q && Date.now() - q.t > 30 * 864e5 ? 86400 : 120))); return o;
}
async function page(req, env, ctx, loc, id) {
  const u = new URL(req.url), shell = await env.ASSETS.fetch(new Request(`${u.origin}/${loc}/quake/`, { headers: req.headers })), o = await one(id, ctx), q = o.q; if (!shell.ok) return shell; const path = `/quake/${id}/`, big = q && q.m >= 6 && q.rev, name = q ? `M${q.m.toFixed(1)} ${q.pl}` : '';
  const R = new HTMLRewriter().on('script#ev-data', { element(e) { e.setInnerContent(JSON.stringify(o).replace(/</g, '\\u003c'), { html: true }); } }).on('link[rel=canonical],link[hreflang]', { element(e) { e.setAttribute('href', e.getAttribute('href').replace('/quake/', path)); } }).on('header a[hreflang],.menu a[hreflang]', { element(e) { e.setAttribute('href', e.getAttribute('href').replace('/quake/', path)); } }).on('meta[name=robots]', { element(e) { if (big) e.setAttribute('content', 'index,follow,max-image-preview:large'); } });
  if (q) R.on('title', { element(e) { e.setInnerContent(`${name} | Pulsaterra`); } }).on('meta[property="og:title"]', { element(e) { e.setAttribute('content', name); } }).on('meta[property="og:url"]', { element(e) { e.setAttribute('content', `${SITE}/${loc}${path}`); } }).on('meta[name=description]', { element(e) { e.setAttribute('content', `${name}. ${new Date(q.t).toISOString().slice(0, 16).replace('T', ' ')} UTC, ${q.d ?? '?'} km. ${e.getAttribute('content')}`); } }).on('h1', { element(e) { e.setInnerContent(name); } });
  const r = R.transform(shell); return new Response(r.body, { status: o.state === 'no' ? 404 : o.state === 'gone' ? 410 : 200, headers: { ...Object.fromEntries(r.headers), 'cache-control': 'public, max-age=60' } });
}
export default { async fetch(req, env, ctx) {
  const u = new URL(req.url), p = u.pathname; if (req.method !== 'GET' && req.method !== 'HEAD') return J({ error: 'method' }, 0, 405);
  if (p === '/api/quakes') { const s = u.searchParams.get('span') || 'day'; return Object.hasOwn(HOURS, s) ? list(s, ctx) : J({ error: 'span' }, 0, 400); }
  if (p === '/api/quake') { const id = u.searchParams.get('id') || ''; return ID.test(id) ? J(await one(id, ctx), 60) : J({ error: 'id' }, 0, 400); }
  const m = /^\/([a-z]{2,3})\/quake\/([^/]+)\/?$/.exec(p); if (m && ID.test(m[2])) { if (!p.endsWith('/')) return Response.redirect(`${u.origin}${p}/`, 301); return page(req, env, ctx, m[1], m[2]); } return p.startsWith('/api/') ? J({ error: 'path' }, 0, 404) : env.ASSETS.fetch(req);
} };
