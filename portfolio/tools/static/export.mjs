// Exports a small site (≤ 20k files) as plain files for an assets-only Worker: no code runs per request,
// so requests are free and unlimited. Usage: node tools/static/export.mjs <site-dir-name>
import { rootScript, rememberScript, langPanel } from '../locale.mjs';
import { QUIET, noAds, finishAds } from '../siteads.mjs';
import { withFamily } from '../family.mjs';
import { mitgoTag, withMitgo, withShop } from '../partners.mjs';
import { mkdirSync, writeFileSync, readFileSync, readdirSync, rmSync, copyFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from 'esbuild';

// Icons: Google takes the site icon from the root page and /favicon.ico, phones take the 180 px one. Files: DISSERIO/BRAND/make_unit_icons.py.
const ICONS = '<link rel="icon" href="/favicon.ico" sizes="48x48"><link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/apple-touch-icon.png">';
const withIcons = (h) => (/rel="apple-touch-icon"/.test(h) ? h : h.replace('<link rel="icon" href="/favicon.svg" type="image/svg+xml">', ICONS));
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..');
const site = process.argv[2]; const SD = join(ROOT, 'sites', site);
const cfg = (await import(pathToFileURL(join(SD, 'site.config.mjs')))).default;
if (process.env.LOCALES) cfg.locales = process.env.LOCALES.split(','); // quick local preview
// Render only these locales' pages while links, hreflang and sitemaps still cover every locale: big sites are
// built and deployed one shard at a time so the runner never holds the whole site on disk.
const RL = process.env.RENDER_LOCALES ? process.env.RENDER_LOCALES.split(',').filter((l) => cfg.locales.includes(l)) : cfg.locales;
const R = await import(pathToFileURL(join(SD, 'render.mjs')));
const OUT = join(ROOT, 'dist-static', cfg.host); rmSync(OUT, { recursive: true, force: true }); mkdirSync(join(OUT, 'assets/fonts'), { recursive: true });
const h8 = (b) => createHash('sha1').update(b).digest('hex').slice(0, 10);
const write = (rel, body) => { const f = join(OUT, rel); mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, body); };
const assets = {};
// CSS: fonts + site, content-hashed
const css = cfg.css.map((f) => readFileSync(join(SD, f), 'utf8')).join('\n');
assets['site.css'] = `/assets/site.${h8(css)}.css`; write(assets['site.css'], css);
for (const f of readdirSync(join(SD, 'brand/fonts'))) if (f.endsWith('.woff2')) copyFileSync(join(SD, 'brand/fonts', f), join(OUT, 'assets/fonts', f));
// JS bundles
for (const [key, entry] of Object.entries(cfg.scripts)) {
  const r = await build({ entryPoints: [join(SD, entry)], bundle: true, minify: true, format: 'esm', write: false, target: 'es2020' });
  const code = r.outputFiles[0].text; assets[key] = `/assets/${key.replace('.js', '')}.${h8(code)}.js`; write(assets[key], code);
}
const idx = JSON.stringify(R.searchIndex()); assets['index.json'] = assets['colors.json'] = `/assets/index.${h8(idx)}.json`; write(assets['index.json'], idx);
// Language-neutral files from the renderer (charts, datasets); files under data/ get a version query for caching.
if (R.extraFiles) for (const [rel, body] of Object.entries(R.extraFiles(RL))) { write(rel, body); if (rel.startsWith('data/')) assets[rel.slice(5)] = `/${rel}?v=${h8(body)}`; }
// Locales and pages
const Ls = {}; for (const l of new Set([...RL, cfg.defaultLocale])) Ls[l] = (await import(pathToFileURL(join(SD, 'i18n', `${l}.mjs`)))).default;
const origin = `https://${cfg.host}`; const built = new Date().toISOString().slice(0, 10);
const ctxFor = (loc) => ({ locales: cfg.locales, loc, L: Ls[loc], assets, origin, built, adsense: cfg.ads?.adsense || null, adsterra: cfg.ads?.adsterra || null });
let n = 0; const refs = new Map(); // local image path -> first page that uses it
const ONLY = process.env.ONLY ? new RegExp(process.env.ONLY) : null; // dev preview: render only matching paths (asset gate still runs)
for (const p of R.staticPaths(null, RL).filter((x) => !ONLY || ONLY.test(x))) {
  const loc = p.split('/')[1]; const r = await R.route(ctxFor(loc), p);
  if (r.status) throw new Error(`static path ${p} returned ${r.status}`);
  r.html = withFamily(withShop(withMitgo(withIcons(finishAds(QUIET.test(p) ? noAds(r.html) : r.html, cfg, p, loc)), cfg.host, p), cfg.host, p), cfg.host, loc); const at = r.html.lastIndexOf('</body>'); // the last one: ad code carries a </body> inside a string
  // no WebGL (old phones, some crawlers): the home page shows a still picture of its 3D scene instead of an empty field
  const still = cfg.still && p.split('/').length === 3 ? `<script>addEventListener('load',function(){try{if(document.createElement('canvas').getContext('webgl2'))return}catch(e){}var c=document.getElementById('${cfg.still}');if(c)c.style.cssText+=';display:block!important;opacity:1;background:url(/still.webp) ${cfg.stillAt || '50%'} 50%/cover no-repeat'})</script>` : '';
  write(`${p.slice(1)}index.html`, at < 0 ? r.html : `${r.html.slice(0, at)}<script>${rememberScript}</script>${langPanel}${still}${r.html.slice(at)}`); n++;
  for (const m of r.html.matchAll(/(?:src|href)="(\/(?:img|brand)\/[^"?#]+)"/g)) if (!refs.has(m[1])) refs.set(m[1], p);
}
// Asset gate: every local image a page points to must exist in the build, or the build fails.
const missing = [...refs].filter(([u]) => !existsSync(join(OUT, decodeURIComponent(u.slice(1)))));
if (missing.length) { console.error(`missing assets (${missing.length}):\n${missing.slice(0, 30).map(([u, p]) => `  ${u}  (first used on ${p})`).join('\n')}`); process.exit(1); }
write('404.html', withIcons(noAds(R.notFound(ctxFor(cfg.defaultLocale)))));
// A missing page under /<locale>/ answers in that language: assets serve the nearest 404.html up the path.
for (const l of cfg.locales) if (existsSync(join(OUT, l))) write(`${l}/404.html`, withIcons(noAds(R.notFound(ctxFor(l)))));
// Root: saved choice, then browser languages, then country (tools/locale.mjs); search engines follow x-default.
const homes = cfg.locales.map((l) => `<a href="/${l}/" hreflang="${l}">${l.toUpperCase()}</a>`).join(' ');
write('index.html', `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${cfg.brand.name}</title><meta name="viewport" content="width=device-width,initial-scale=1">${ICONS}${cfg.yandexVerification ? `<meta name="yandex-verification" content="${cfg.yandexVerification}">` : ''}${mitgoTag(cfg.host)}<link rel="canonical" href="${origin}/en/">${cfg.locales.map((l) => `<link rel="alternate" hreflang="${l}" href="${origin}/${l}/">`).join('')}<link rel="alternate" hreflang="x-default" href="${origin}/en/"><script>${rootScript(cfg.locales, cfg.defaultLocale || 'en')}</script><style>body{background:${cfg.rootBg || '#17181d'};color:#eee;font:16px system-ui;display:grid;place-items:center;height:100vh;margin:0}a{color:#f2c14e;margin:0 .3em}</style></head><body><p>${homes}</p></body></html>`);
for (const [rel, body] of Object.entries(R.sitemapFiles(origin, cfg.locales, built))) write(rel, body);
const scrapers = ['AhrefsBot', 'SemrushBot', 'MJ12bot', 'DotBot', 'DataForSeoBot', 'BLEXBot', 'Bytespider', 'PetalBot'];
write('robots.txt', `${scrapers.map((b) => `User-agent: ${b}\nDisallow: /\n`).join('\n')}\n# Search engines and AI assistants are welcome.\nUser-agent: *\nAllow: /\n\nSitemap: ${origin}/sitemap.xml\n`);
// llms.txt: a short map of the site for AI assistants (llmstxt.org).
if (R.llmsTxt) write('llms.txt', R.llmsTxt(origin, cfg.locales)); else { const E = Ls.en || Ls[cfg.defaultLocale]; const S = E.site || {}; const tag = S.tagline || E.home?.description || '';
  write('llms.txt', `# ${cfg.brand.name}\n\n> ${tag}\n\n${E.home?.description ? `${E.home.description}\n\n` : ''}## Main pages\n\n${cfg.locales.map((l) => `- [${cfg.brand.name} (${l})](${origin}/${l}/)`).join('\n')}\n\n## Full list\n\n- [Sitemap](${origin}/sitemap.xml)\n`); }
if (cfg.ads?.adsense) write('ads.txt', `google.com, ${cfg.ads.adsense.replace('ca-', '')}, DIRECT, f08c47fec0942fa0\n`);
copyFileSync(join(ROOT, 'tools/lang.js'), join(OUT, 'lang.js'));
if (cfg.still) copyFileSync(join(SD, 'brand/img/still.webp'), join(OUT, 'still.webp'));
for (const f of ['favicon.svg', 'favicon.ico', 'apple-touch-icon.png']) copyFileSync(join(SD, 'brand', f), join(OUT, f));
if (cfg.indexnow) { const k = readFileSync(join(ROOT, 'wrangler.jsonc'), 'utf8').match(/"INDEXNOW_KEY":\s*"([a-f0-9]+)"/)?.[1]; if (k) write(`${k}.txt`, k); }
write('_headers', `/assets/*\n  Cache-Control: public, max-age=31536000, immutable\n/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n`);
// Shards: locales listed in cfg.shards move to their own assets-only Worker, bound to /<locale>/* routes on the
// same host. The main Worker keeps the root, shared assets, sitemaps and the base locales. Wrangler configs for the
// shards are generated next to them (dist-static/_shards/<worker>.jsonc) so the routes always match the build.
const renameSync = (await import('node:fs')).renameSync;
rmSync(join(ROOT, 'dist-static', '_shards'), { recursive: true, force: true });
for (const sh of cfg.shards || []) {
  sh.locales = sh.locales.filter((l) => existsSync(join(OUT, l))); // a partial build (LOCALES=...) moves only what it built
  if (!sh.locales.length) continue;
  const dir = join(ROOT, 'dist-static', '_shards', sh.worker); mkdirSync(dir, { recursive: true });
  for (const l of sh.locales) renameSync(join(OUT, l), join(dir, l));
  copyFileSync(join(OUT, '404.html'), join(dir, '404.html'));
  const zone = cfg.host.split('.').slice(-2).join('.');
  // `/<loc>` too, so the bare locale path redirects to `/<loc>/` inside its shard instead of hitting the main Worker's 404.
  const routes = sh.locales.flatMap((l) => [{ pattern: `${cfg.host}/${l}/*`, zone_name: zone }, { pattern: `${cfg.host}/${l}`, zone_name: zone }]);
  writeFileSync(join(ROOT, 'dist-static', '_shards', `${sh.worker}.jsonc`), JSON.stringify({ name: sh.worker, compatibility_date: '2025-09-01', assets: { directory: `./${sh.worker}`, not_found_handling: '404-page', html_handling: 'auto-trailing-slash' }, routes, workers_dev: false }, null, 1));
}
const count = (d) => readdirSync(d, { withFileTypes: true }).reduce((s, e) => s + (e.isDirectory() ? count(join(d, e.name)) : 1), 0);
const files = count(OUT);
const shards = (cfg.shards || []).filter((sh) => sh.locales.length).map((sh) => ({ worker: sh.worker, locales: sh.locales.length, files: count(join(ROOT, 'dist-static', '_shards', sh.worker)) }));
console.log(JSON.stringify({ host: cfg.host, pages: n, files, ...(shards.length ? { shards } : {}) }));
if ([files, ...shards.map((x) => x.files)].some((f) => f > 19500)) { console.error('too many files for an assets-only Worker (limit 20000)'); process.exit(1); }
