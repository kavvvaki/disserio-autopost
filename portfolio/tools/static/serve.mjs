// Local preview of a static (R2) site: renders pages on request with the site's renderer, serves dist files.
// Usage: node tools/static/serve.mjs herbaria.disserio.com [port]
import { createServer } from 'node:http';
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join, dirname, extname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..');
const host = process.argv[2]; const port = +(process.argv[3] || 8790);
const siteDir = readdirSync(join(ROOT, 'sites')).find((d) => existsSync(join(ROOT, 'sites', d, 'site.config.mjs')) && readFileSync(join(ROOT, 'sites', d, 'site.config.mjs'), 'utf8').includes(`'${host}'`));
if (!siteDir) throw new Error(`no site for ${host}`);
const cfg = (await import(pathToFileURL(join(ROOT, 'sites', siteDir, 'site.config.mjs')))).default;
const R = await import(pathToFileURL(join(ROOT, 'sites', siteDir, 'render.mjs')));
const Ls = {}; for (const l of cfg.locales) Ls[l] = (await import(pathToFileURL(join(ROOT, 'sites', siteDir, 'i18n', `${l}.mjs`)))).default;
const data = JSON.parse(readFileSync(join(ROOT, 'dist/_data', `${cfg.id}.json`)));
const assets = JSON.parse(readFileSync(join(ROOT, 'dist/_data', `${cfg.id}.assets.json`)));
const DIST = join(ROOT, 'dist', host);
const load = async (p) => { try { return JSON.parse(readFileSync(join(DIST, p))); } catch { return null; } };
const site = { indexable: cfg.indexable, ga4: null, cfBeacon: null, adsense: null, defaultLocale: cfg.defaultLocale };
const TYPES = { '.html': 'text/html; charset=utf-8', '.xml': 'application/xml', '.json': 'application/json', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.txt': 'text/plain', '.webmanifest': 'application/manifest+json' };

createServer(async (req, res) => {
  const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  const file = path.startsWith('/assets/') ? join(ROOT, 'dist', path) : join(DIST, path);
  if (!path.endsWith('/') && existsSync(file) && statSync(file).isFile()) { res.writeHead(200, { 'content-type': TYPES[extname(file)] || 'application/octet-stream' }); return res.end(readFileSync(file)); }
  if (path === '/') { res.writeHead(302, { location: `/${cfg.defaultLocale}/` }); return res.end(); }
  const loc = path.split('/')[1];
  if (!cfg.locales.includes(loc)) { res.writeHead(404); return res.end('not found'); }
  const ctx = { locales: cfg.locales, loc, L: Ls[loc], data, assets, origin: `https://${host}`, site, built: new Date().toISOString().slice(0, 10), load, Ls };
  try {
    const r = await R.route(ctx, path.endsWith('/') ? path : `${path}/`);
    if (r.redirect) { res.writeHead(301, { location: r.redirect }); return res.end(); }
    res.writeHead(r.status || 200, { 'content-type': TYPES['.html'] }); res.end(r.html);
  } catch (e) { console.error(path, e); res.writeHead(500); res.end(String(e.stack)); }
}).listen(port, () => console.log(`${host} → http://localhost:${port}/`));
