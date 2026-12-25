// Publish a portfolio site as static files to R2 (served by an R2 custom domain + CDN, no Worker per request).
// Renders every path with the site's own renderer, uploads only what changed (sha1 manifest), deletes stale keys.
// Usage: node tools/static/publish.mjs onomia.disserio.com site-onomia [--dry] [--limit N]
// Env: PUBLISH_URL (r2-publisher endpoint), PUBLISH_KEY (per-run secret). With --dry nothing is sent.
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, dirname, extname, relative } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createHash } from 'node:crypto';
import { gzipSync, gunzipSync } from 'node:zlib';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..');
const [host, bucket] = process.argv.slice(2);
const DRY = process.argv.includes('--dry');
const LIMIT = +(process.argv[process.argv.indexOf('--limit') + 1] || 0) || Infinity;
if (!host || !bucket) { console.error('usage: publish.mjs <host> <bucket> [--dry] [--limit N]'); process.exit(2); }
const { PUBLISH_URL, PUBLISH_KEY } = process.env;
if (!DRY && (!PUBLISH_URL || !PUBLISH_KEY)) { console.error('PUBLISH_URL / PUBLISH_KEY missing'); process.exit(2); }

// ---- site modules, the same ones the Worker uses ----
const siteDir = readdirSync(join(ROOT, 'sites')).find((d) => existsSync(join(ROOT, 'sites', d, 'site.config.mjs')) && readFileSync(join(ROOT, 'sites', d, 'site.config.mjs'), 'utf8').includes(`'${host}'`));
if (!siteDir) throw new Error(`no site for ${host}`);
const cfg = (await import(pathToFileURL(join(ROOT, 'sites', siteDir, 'site.config.mjs')))).default;
const R = await import(pathToFileURL(join(ROOT, 'sites', siteDir, 'render.mjs')));
const Ls = {}; for (const l of cfg.locales) Ls[l] = (await import(pathToFileURL(join(ROOT, 'sites', siteDir, 'i18n', `${l}.mjs`)))).default;
const data = JSON.parse(readFileSync(join(ROOT, 'dist/_data', `${cfg.id}.json`)));
const assets = JSON.parse(readFileSync(join(ROOT, 'dist/_data', `${cfg.id}.assets.json`)));
const DIST = join(ROOT, 'dist', host);
const MEM = new Map();
const load = async (p) => { if (MEM.has(p)) return MEM.get(p); let v = null; try { v = JSON.parse(readFileSync(join(DIST, p))); } catch {} if (MEM.size > 3000) MEM.delete(MEM.keys().next().value); MEM.set(p, v); return v; };
const site = { indexable: cfg.indexable, ga4: cfg.analytics?.ga4 || null, cfBeacon: cfg.analytics?.cfBeacon || null, adsense: cfg.ads?.adsense || null, defaultLocale: cfg.defaultLocale };
const origin = `https://${host}`; const built = new Date().toISOString().slice(0, 10);
const key = /"INDEXNOW_KEY":\s*"([a-f0-9]+)"/.exec(readFileSync(join(ROOT, 'wrangler.jsonc'), 'utf8'))?.[1];

const TYPES = { '.html': 'text/html; charset=utf-8', '.xml': 'application/xml; charset=utf-8', '.json': 'application/json; charset=utf-8', '.txt': 'text/plain; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
const TEXT = /^(text\/|application\/(json|xml|manifest)|image\/svg)/;
const HTML_CC = 'public, max-age=600, s-maxage=86400, stale-while-revalidate=604800';

// ---- everything the site serves, as [key, bytes, type, cacheControl] ----
async function* items() {
  const walk = function* (dir, base) { for (const f of readdirSync(dir)) { const fp = join(dir, f); if (statSync(fp).isDirectory()) yield* walk(fp, base); else yield [relative(base, fp).split('\\').join('/'), fp]; } };
  // Renderers without staticPaths: core URLs per locale plus every URL listed in the built entity sitemaps.
  const paths = R.staticPaths ? await R.staticPaths(data, cfg.locales, load) : (() => {
    const out = new Set(cfg.locales.flatMap((l) => (R.coreUrls ? R.coreUrls(l, data) : R.localeUrls(l))));
    if (existsSync(join(DIST, 'sitemaps'))) for (const [rel, fp] of walk(join(DIST, 'sitemaps'), DIST)) for (const m of readFileSync(fp, 'utf8').matchAll(/<loc>https?:\/\/[^/<]+(\/[^<]*)<\/loc>/g)) out.add(m[1]);
    return [...out];
  })();
  let n = 0;
  for (const p of paths) {
    if (n++ >= LIMIT) break;
    const loc = p.split('/')[1];
    const ctx = { locales: cfg.locales, loc, L: Ls[loc], data, assets, origin, site, built, load, Ls };
    const r = await R.route(ctx, p);
    if (!r?.html || r.status) { console.warn('skip', p, r?.status || (r?.redirect ? `→ ${r.redirect}` : '')); continue; }
    yield [decodeURIComponent(p.slice(1)), Buffer.from(r.html), TYPES['.html'], HTML_CC];
  }
  yield ['sitemap.xml', Buffer.from(R.sitemapIndex(origin, cfg.locales, data)), TYPES['.xml'], 'public, max-age=3600'];
  for (const l of cfg.locales) yield [`sitemaps/${l}.xml`, Buffer.from(R.sitemap(origin, l, built, data)), TYPES['.xml'], 'public, max-age=3600'];
  if (key) yield [`${key}.txt`, Buffer.from(key), TYPES['.txt'], 'public, max-age=86400'];
  // Client-facing static files only (render-time data d/, g/, r.json stay out of the bucket).
  for (const [rel, fp] of walk(DIST, DIST)) if (/^(og\/|s\/|sitemaps\/[a-z]{2}-\d+\.xml$|favicon\.(svg|ico)$|apple-touch-icon\.png$|robots\.txt$|llms\.txt$|site\.webmanifest$|ads\.txt$)/.test(rel)) yield [rel, readFileSync(fp), TYPES[extname(rel)] || 'application/octet-stream', /\.txt$/.test(rel) ? 'public, max-age=3600' : 'public, max-age=86400'];
  for (const [rel, fp] of walk(join(ROOT, 'dist/assets'), join(ROOT, 'dist'))) yield [rel, readFileSync(fp), TYPES[extname(rel)] || 'application/octet-stream', 'public, max-age=31536000, immutable'];
}

// ---- transport ----
// A freshly set Worker secret can take a little while to reach every edge: allow 403 for the first minute only.
let authOk = false; const tAuth = Date.now();
const api = async (path, init = {}) => {
  let last = '';
  for (let i = 0; i < 10; i++) {
    try {
      const r = await fetch(`${PUBLISH_URL}${path}${path.includes('?') ? '&' : '?'}bucket=${bucket}`, { ...init, headers: { authorization: `Bearer ${PUBLISH_KEY}`, ...(init.headers || {}) } });
      if (r.status !== 403) authOk = true;
      if (r.status === 404 && path.startsWith('/get')) return null;
      if (r.ok) return r;
      if (r.status === 403 && (authOk || Date.now() - tAuth > 90000)) throw new Error('publisher: forbidden');
      last = `HTTP ${r.status} ${(await r.text()).slice(0, 120)}`;
    } catch (e) { if (String(e).includes('forbidden')) throw e; last = String(e).slice(0, 120); }
    await new Promise((s) => setTimeout(s, Math.min(20000, 1500 * 2 ** i)));
  }
  throw new Error(`publisher ${path} failed: ${last}`);
};
function frame(batch) {
  const head = Buffer.from(JSON.stringify(batch.map(([k, b, t, cc, enc]) => [k, b.length, t, cc, enc || ''])));
  const len = Buffer.alloc(4); len.writeUInt32BE(head.length);
  return Buffer.concat([len, head, ...batch.map((x) => x[1])]);
}

const t0 = Date.now();
const old = DRY ? {} : await (async () => { const r = await api('/get?key=_meta/manifest.json.gz'); return r ? JSON.parse(gunzipSync(Buffer.from(await r.arrayBuffer()))) : {}; })();
const next = {}; let batch = [], bytes = 0, sent = 0, same = 0, total = 0, rawBytes = 0, storedBytes = 0; const inflight = new Set();
// Progress is checkpointed into the manifest, so a failed run resumes where it stopped instead of re-uploading.
const MAX_PUT = +(process.env.MAX_PUT || 100000); let queued = 0;
const done = {}; let failed = null; let lastCk = 0;
const putManifest = (m) => api('/put', { method: 'POST', body: frame([['_meta/manifest.json.gz', gzipSync(JSON.stringify(m)), 'application/octet-stream', 'no-store', '']]) });
const flush = async () => {
  if (!batch.length) return; const b = batch; batch = []; bytes = 0; if (DRY) return;
  // R2 gives 1M free writes a month for the whole account; in December 2026 one big publish went over it and cost $4.50.
  queued += b.length; if (queued > MAX_PUT) { await Promise.allSettled(inflight); await putManifest({ ...old, ...done }).catch(() => {}); throw new Error(`stopped at ${MAX_PUT} uploads: check R2 Class A usage, then set MAX_PUT for this run`); }
  const p = api('/put', { method: 'POST', body: frame(b) }).then(() => { sent += b.length; for (const x of b) done[x[0]] = x[5]; }, (e) => { failed = failed || e; }).finally(() => inflight.delete(p));
  inflight.add(p); if (inflight.size >= 8) await Promise.race(inflight);
  if (failed) { await Promise.allSettled(inflight); await putManifest({ ...old, ...done }).catch(() => {}); throw failed; }
  if (sent - lastCk >= 25000) { lastCk = sent; await putManifest({ ...old, ...done }); }
};
for await (const [k, body, type, cc] of items()) {
  total++; rawBytes += body.length;
  const h = createHash('sha1').update(body).update(type).update(cc).digest('hex').slice(0, 16);
  next[k] = h;
  if (old[k] === h) { same++; continue; }
  const z = TEXT.test(type) && body.length > 512 ? gzipSync(body, { level: 6 }) : null;
  const out = z || body; storedBytes += out.length;
  batch.push([k, out, type, cc, z ? 'gzip' : '', h]); bytes += out.length;
  if (batch.length >= 25 || bytes > 1_000_000) await flush(); // small batches: the Free plan allows ~10 ms CPU per publisher request
  if (total % 50000 === 0) console.log(`${total} items, ${Math.round((Date.now() - t0) / 1000)}s`);
}
await flush(); await Promise.allSettled(inflight); if (failed) { await putManifest({ ...old, ...done }).catch(() => {}); throw failed; }
const stale = Object.keys(old).filter((k) => !(k in next));
if (!DRY && stale.length) await api('/del', { method: 'POST', body: JSON.stringify(stale), headers: { 'content-type': 'application/json' } });
if (!DRY) await putManifest(next);
console.log(JSON.stringify({ host, bucket, total, changed: total - same, uploaded: sent, unchanged: same, deleted: stale.length, rawMB: Math.round(rawBytes / 1e6), storedMB: Math.round(storedBytes / 1e6), seconds: Math.round((Date.now() - t0) / 1000), dry: DRY }));
