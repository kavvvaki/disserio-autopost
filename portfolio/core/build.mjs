// Portfolio builder: assets + precomputed data per site (big catalogues). Pages: tools/static/export-atlas.mjs.
// node core/build.mjs [--no-data]
import { readdir, mkdir, writeFile, readFile, cp, rm, stat } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build as esbuild } from 'esbuild';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(ROOT, 'dist');
const hash = (b) => createHash('sha256').update(b).digest('hex').slice(0, 10);
const noData = process.argv.includes('--no-data');

async function buildSite(id) {
  const dir = join(ROOT, 'sites', id);
  const cfg = (await import(pathToFileURL(join(dir, 'site.config.mjs')))).default;
  const out = join(DIST, cfg.host);
  // Hashed assets live in one shared /assets/ folder served straight from static storage (no Worker invocation).
  const AS = join(DIST, 'assets');
  await rm(join(out, 'assets'), { recursive: true, force: true });
  await mkdir(AS, { recursive: true });
  await mkdir(out, { recursive: true });
  const assets = {};
  const put = async (name, buf) => { const f = `${name.replace(/\.[^.]+$/, '')}.${hash(buf)}.${name.split('.').pop()}`; await writeFile(join(AS, f), buf); assets[name] = `/assets/${f}`; };
  const css = (await Promise.all(cfg.css.map((f) => readFile(join(dir, f), 'utf8')))).join('\n');
  await put('site.css', Buffer.from((await esbuild({ stdin: { contents: css, loader: 'css' }, minify: true, write: false })).outputFiles[0].contents));
  const js = await esbuild({ entryPoints: [join(dir, cfg.app)], bundle: true, minify: true, format: 'esm', target: 'es2020', write: false });
  await put('app.js', Buffer.from(js.outputFiles[0].contents));
  await put('site.js', await readFile(join(dir, cfg.siteJs)));
  await cp(join(dir, 'brand/fonts'), join(AS, 'fonts'), { recursive: true });
  for (const d of ['media', 'geo']) if (await stat(join(dir, d)).catch(() => null)) await cp(join(dir, d), join(AS, d), { recursive: true });
  for (const [name, entry] of Object.entries(cfg.bundles || {})) {
    // Browser scripts may reuse the page renderer; its server-only parts (language files read from disk, site settings) become empty there.
    const serverOnly = { name: 'server-only', setup(b) { b.onResolve({ filter: /(more\/index|site\.config|tools\/words)\.mjs$/ }, (a) => ({ path: a.path, namespace: 'empty' })); b.onLoad({ filter: /.*/, namespace: 'empty' }, () => ({ contents: 'export default {}; export const HERO = {}, CARDS = {}, PROFILE = {}, NATIVE = {}, ogLocale = String, fitTitle = String, isRtl = () => false;' })); } };
    const b = await esbuild({ entryPoints: [join(dir, entry)], bundle: true, minify: true, format: 'esm', target: 'es2020', write: false, plugins: [serverOnly] });
    await put(name, Buffer.from(b.outputFiles[0].contents));
  }
  for (const f of ['favicon.svg', 'favicon.ico', 'apple-touch-icon.png']) await writeFile(join(out, f), await readFile(join(dir, 'brand', f)));
  await writeFile(join(out, 'site.webmanifest'), JSON.stringify({ name: cfg.brand.name, short_name: cfg.brand.name, start_url: '/', display: 'standalone', background_color: '#0a0e13', theme_color: '#0a0e13', icons: [{ src: '/favicon.svg', sizes: 'any', type: 'image/svg+xml' }] }));
  // AI assistants and search engines are welcome (ChatGPT, Claude, Perplexity, Gemini, Copilot, Yandex, Apple);
  // only mass SEO scrapers that bring no visitors are turned away.
  const noAI = ['AhrefsBot', 'SemrushBot', 'MJ12bot', 'DotBot', 'DataForSeoBot', 'BLEXBot', 'Bytespider', 'PetalBot', 'ImagesiftBot', 'Timpibot', 'Omgilibot', ...(cfg.blockBots || [])].map((b) => `User-agent: ${b}\nDisallow: /\n`).join('\n');
  await writeFile(join(out, 'robots.txt'), cfg.indexable ? `${noAI}\nUser-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: https://${cfg.host}/sitemap.xml\n` : 'User-agent: *\nDisallow: /\n');
  if (cfg.indexable) await writeFile(join(out, 'llms.txt'), `# ${cfg.brand?.name || id}\n\n> ${cfg.brand?.tagline || cfg.brand?.name || id}\n\n## Main pages\n\n${(cfg.locales || ['en']).map((l) => `- [${cfg.brand?.name || id} (${l})](https://${cfg.host}/${l}/)`).join('\n')}\n\n## Full list\n\n- [Sitemap](https://${cfg.host}/sitemap.xml)\n`);
  if (cfg.ads?.adsense) await writeFile(join(out, 'ads.txt'), `google.com, ${cfg.ads.adsense.replace('ca-', '')}, DIRECT, f08c47fec0942fa0\n`);
  await mkdir(join(DIST, '_data'), { recursive: true });
  const dataFile = join(DIST, '_data', `${id}.json`);
  if (cfg.data && (!noData || !(await stat(dataFile).catch(() => null)))) {
    const { buildData } = await import(pathToFileURL(join(dir, cfg.data)));
    const t0 = Date.now(); const data = await buildData((m) => console.log(`  ${id}: ${m}`));
    await writeFile(dataFile, JSON.stringify(data));
    console.log(`  ${id}: data ${Object.keys(data).length} layouts in ${Math.round((Date.now() - t0) / 1000)}s`);
  }
  await writeFile(join(DIST, '_data', `${id}.assets.json`), JSON.stringify(assets));
  return { id, cfg };
}

const only = process.env.SITES?.split(',');
const sites = (await readdir(join(ROOT, 'sites'), { withFileTypes: true })).filter((d) => d.isDirectory() && !d.name.startsWith('_') && (!only || only.includes(d.name))).map((d) => d.name);
await rm(join(DIST, 'assets'), { recursive: true, force: true });
const built = [];
for (const id of sites) {
  // Assets-only sites are exported separately (tools/static/export.mjs) and never enter the portfolio Worker.
  const { default: c } = await import(pathToFileURL(join(ROOT, 'sites', id, 'site.config.mjs')).href);
  if (c.delivery === 'assets') continue;
  built.push(await buildSite(id));
}
// Sites delivered from R2 keep their files out of the Worker's static assets (20k-file limit).
await writeFile(join(DIST, '.assetsignore'), ['_data', ...built.filter((b) => b.cfg.delivery === 'r2').map((b) => b.cfg.host)].join('\n') + '\n');
await writeFile(join(DIST, '_headers'),'/assets/*\n  Cache-Control: public, max-age=31536000, immutable\n  X-Content-Type-Options: nosniff\n');
console.log(`built: ${built.map((b) => `${b.id} → ${b.cfg.host}`).join(', ')}`);
