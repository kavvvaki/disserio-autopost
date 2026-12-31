// Exports a big catalogue (Faunary, Roomtrace) as plain files for assets-only Workers: page views run no code,
// so they are free and have no daily limit. Reads the output of core/build.mjs, renders every page with the site's
// own renderer and spreads the files over Workers of up to 20,000 files (site.config.mjs → shards: [{ worker, prefixes }]).
// Usage: SITES=<dir> node core/build.mjs && node tools/static/export-atlas.mjs <dir> [--sizes]
//   --sizes prints files per path prefix and stops: use it to plan the shards.
import { mkdirSync, writeFileSync, readFileSync, readdirSync, rmSync, cpSync, existsSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { rootScript, rememberScript, langPanel } from '../locale.mjs';
import { noAds, finishAds } from '../siteads.mjs';
import { withFamily } from '../family.mjs';
import { mitgoTag, withMitgo, withShop } from '../partners.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..');
const id = process.argv[2]; const SD = join(ROOT, 'sites', id);
const cfg = (await import(pathToFileURL(join(SD, 'site.config.mjs')))).default;
const R = await import(pathToFileURL(join(SD, 'render.mjs')));
const Ls = {}; for (const l of cfg.locales) Ls[l] = (await import(pathToFileURL(join(SD, 'i18n', `${l}.mjs`)))).default;
const DIST = join(ROOT, 'dist', cfg.host);
const data = JSON.parse(readFileSync(join(ROOT, 'dist/_data', `${id}.json`))), assets = JSON.parse(readFileSync(join(ROOT, 'dist/_data', `${id}.assets.json`)));
const origin = `https://${cfg.host}`, built = new Date().toISOString().slice(0, 10);
const site = { indexable: cfg.indexable, ga4: cfg.analytics?.ga4 || null, cfBeacon: cfg.analytics?.cfBeacon || null, adsense: cfg.ads?.adsense || null, adsterra: cfg.ads?.adsterra || null, defaultLocale: cfg.defaultLocale };
const MEM = new Map();
const load = async (p) => { if (MEM.has(p)) return MEM.get(p); let v = null; try { v = JSON.parse(readFileSync(join(DIST, p))); } catch {} if (MEM.size > 2500) MEM.delete(MEM.keys().next().value); MEM.set(p, v); return v; };

// Every page: the renderer's own lists plus the species sitemaps written by the data build.
const pages = new Set(cfg.locales.flatMap((l) => R.localeUrls(l, data)));
const smDir = join(DIST, 'sitemaps');
if (existsSync(smDir)) for (const f of readdirSync(smDir)) for (const m of readFileSync(join(smDir, f), 'utf8').matchAll(/<loc>https?:\/\/[^/<]+(\/[^<]*)<\/loc>/g)) pages.add(m[1]);
if (R.extraPaths) for (const p of R.extraPaths(cfg.locales, data)) pages.add(p);
if (process.argv.includes('--sizes')) {
  const by = {}; for (const p of pages) { const [, l, g] = p.split('/'); by[l] = by[l] || {}; by[l][g] = (by[l][g] || 0) + 1; }
  for (const [l, o] of Object.entries(by)) console.log(l, Object.values(o).reduce((a, b) => a + b, 0), Object.entries(o).filter(([, n]) => n > 900).map(([g, n]) => `${g}:${n}`).join(' '));
  console.log('total', pages.size); process.exit(0);
}

const MAIN = join(ROOT, 'dist-static', cfg.host), SH = join(ROOT, 'dist-static', '_shards');
rmSync(MAIN, { recursive: true, force: true }); for (const s of cfg.shards || []) for (const f of [s.worker, `${s.worker}.jsonc`]) rmSync(join(SH, f), { recursive: true, force: true }); mkdirSync(MAIN, { recursive: true }); mkdirSync(SH, { recursive: true });
const shards = cfg.shards || [];
const table = shards.flatMap((s) => s.prefixes.map((p) => [p, join(SH, s.worker)])).sort((a, b) => b[0].length - a[0].length); // the longest prefix wins, as in Cloudflare routes
const dirOf = (path) => (table.find(([p]) => path.startsWith(p)) || [null, MAIN])[1];
const made = new Set();
const write = (dir, rel, body) => { const f = join(dir, rel), d = dirname(f); if (!made.has(d)) { mkdirSync(d, { recursive: true }); made.add(d); } writeFileSync(f, body); };
const remember = (h) => { const at = h.lastIndexOf('</body>'); return at < 0 ? h : `${h.slice(0, at)}<script>${rememberScript}</script>${langPanel}${h.slice(at)}`; };
const ctxFor = (loc) => ({ locales: cfg.locales, loc, L: Ls[loc], data, assets, origin, site, built, load, Ls });

// The same security headers the Worker used to send.
const CSP = "default-src 'self'; script-src 'self' 'unsafe-inline' https:; img-src 'self' data: blob: https:; style-src 'self' 'unsafe-inline'; font-src 'self'; connect-src 'self' https:; frame-src https: about:; base-uri 'self'; form-action 'self'; frame-ancestors 'self'";
const HEAD = `/assets/*\n  Cache-Control: public, max-age=31536000, immutable\n/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n  Permissions-Policy: camera=(), microphone=(), geolocation=()\n  X-Frame-Options: SAMEORIGIN\n  Strict-Transport-Security: max-age=31536000; includeSubDomains\n  Content-Security-Policy: ${CSP}\n`;

let n = 0; const t0 = Date.now(); const bad = [];
for (const p of pages) {
  const r = await R.route(ctxFor(p.split('/')[1]), p);
  if (!r?.html || r.status) { bad.push(`${p} → ${r?.redirect || r?.status}`); continue; }
  write(dirOf(p), `${p.slice(1)}index.html`, remember(withFamily(withShop(withMitgo(finishAds(r.html, cfg, p, p.split('/')[1]), cfg.host, p), cfg.host, p), cfg.host, p.split('/')[1])));
  if (++n % 50000 === 0) console.log(`${n} pages, ${Math.round((Date.now() - t0) / 1000)}s`);
}
if (bad.length) { console.error(`${bad.length} listed pages do not render:\n${bad.slice(0, 20).join('\n')}`); process.exit(1); }
// 404 in the visitor's language: Cloudflare serves the nearest 404.html up the path.
for (const l of cfg.locales) { const h = noAds((await R.route(ctxFor(l), `/${l}/404/`)).html); for (const d of new Set([dirOf(`/${l}/`), ...table.filter(([p]) => p.startsWith(`/${l}/`)).map((x) => x[1])])) write(d, `${l}/404.html`, h); }
const nf = noAds((await R.route(ctxFor(cfg.defaultLocale), `/${cfg.defaultLocale}/404/`)).html);
for (const d of [MAIN, ...shards.map((s) => join(SH, s.worker))]) { write(d, '404.html', nf); write(d, '_headers', HEAD); }

// Shared files live in the main Worker.
cpSync(join(ROOT, 'dist/assets'), join(MAIN, 'assets'), { recursive: true });
for (const f of readdirSync(DIST)) if (/^(og|s|c|sitemaps|favicon\.(svg|ico)|apple-touch-icon\.png|robots\.txt|ads\.txt|llms\.txt|site\.webmanifest)$/.test(f)) cpSync(join(DIST, f), join(MAIN, f), { recursive: true });
cpSync(join(ROOT, 'tools/lang.js'), join(MAIN, 'lang.js'));
write(MAIN, 'sitemap.xml', R.sitemapIndex(origin, cfg.locales, data));
for (const l of cfg.locales) write(MAIN, `sitemaps/${l}.xml`, R.sitemap(origin, l, built, data));
const key = /"INDEXNOW_KEY":\s*"([a-f0-9]+)"/.exec(readFileSync(join(ROOT, 'wrangler.jsonc'), 'utf8'))?.[1]; if (key) write(MAIN, `${key}.txt`, key);
const icons = '<link rel="icon" href="/favicon.ico" sizes="48x48"><link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/apple-touch-icon.png">';
write(MAIN, 'index.html', `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${cfg.brand.name}</title><meta name="viewport" content="width=device-width,initial-scale=1">${icons}${mitgoTag(cfg.host)}<link rel="canonical" href="${origin}/en/">${cfg.locales.map((l) => `<link rel="alternate" hreflang="${l}" href="${origin}/${l}/">`).join('')}<link rel="alternate" hreflang="x-default" href="${origin}/en/"><script>${rootScript(cfg.locales, cfg.defaultLocale)}</script><style>body{background:${cfg.rootBg || '#0b100e'};color:#eee;font:16px system-ui;display:grid;place-items:center;height:100vh;margin:0}a{color:#e9c46a;margin:0 .3em}</style></head><body><p>${cfg.locales.map((l) => `<a href="/${l}/" hreflang="${l}">${l.toUpperCase()}</a>`).join(' ')}</p></body></html>`);

// Shard configs: routes always match the build.
const zone = cfg.host.split('.').slice(-2).join('.');
for (const s of shards) {
  const routes = s.prefixes.flatMap((p) => [{ pattern: `${cfg.host}${p}*`, zone_name: zone }, { pattern: `${cfg.host}${p.replace(/\/$/, '')}`, zone_name: zone }]);
  writeFileSync(join(SH, `${s.worker}.jsonc`), JSON.stringify({ name: s.worker, compatibility_date: '2025-09-01', assets: { directory: `./${s.worker}`, not_found_handling: '404-page', html_handling: 'auto-trailing-slash' }, routes, workers_dev: false }, null, 1));
}
const count = (d) => readdirSync(d, { withFileTypes: true }).reduce((a, e) => a + (e.isDirectory() ? count(join(d, e.name)) : 1), 0);
const files = { main: count(MAIN), ...Object.fromEntries(shards.map((s) => [s.worker, count(join(SH, s.worker))])) };
// Every internal link must exist in the export (about 4,000 pages, spread over all Workers).
let links = 0; const dead = new Map(); const all = [...pages]; const step = Math.max(1, Math.floor(all.length / 4000));
const has = (u) => pages.has(u) || (!u.endsWith('/') && existsSync(join(MAIN, decodeURIComponent(u))) && statSync(join(MAIN, decodeURIComponent(u))).isFile());
for (let i = 0; i < all.length; i += step) for (const m of readFileSync(join(dirOf(all[i]), all[i].slice(1), 'index.html'), 'utf8').matchAll(/(?:href|src)="(\/[^"/#?][^"#?]*)/g)) { links++; if (m[1] !== '/' && !m[1].startsWith('/og/') && !has(m[1])) dead.set(m[1], all[i]); }
console.log(JSON.stringify({ host: cfg.host, pages: n, files, linksChecked: links, deadLinks: dead.size, seconds: Math.round((Date.now() - t0) / 1000) }));
if (dead.size) { console.error([...dead].slice(0, 20).map(([u, p]) => `  ${u}  (on ${p})`).join('\n')); process.exit(1); }
const over = Object.entries(files).filter(([, f]) => f > 19700); if (over.length) { console.error(`too many files for one Worker (limit 20000): ${JSON.stringify(over)}`); process.exit(1); }
