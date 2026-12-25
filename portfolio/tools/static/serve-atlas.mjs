// Serves an export of export-atlas.mjs the way Cloudflare does: longest route prefix, folder pages, nearest 404.html.
// Usage: node tools/static/serve-atlas.mjs animal-atlas 8788   (used by the e2e tests and tools/og.mjs)
import { createServer } from 'node:http';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { join, dirname, extname, normalize } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..');
const cfg = (await import(pathToFileURL(join(ROOT, 'sites', process.argv[2], 'site.config.mjs')))).default; const port = +process.argv[3] || 8788;
const MAIN = join(ROOT, 'dist-static', cfg.host);
const table = (cfg.shards || []).flatMap((s) => s.prefixes.map((p) => [p, join(ROOT, 'dist-static/_shards', s.worker)])).sort((a, b) => b[0].length - a[0].length);
const T = { '.html': 'text/html; charset=utf-8', '.xml': 'application/xml', '.json': 'application/json', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.txt': 'text/plain', '.webmanifest': 'application/manifest+json' };
const isFile = (f) => existsSync(f) && statSync(f).isFile();
createServer((req, res) => {
  const p = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname));
  const dir = (table.find(([x]) => p.startsWith(x) || p === x.slice(0, -1)) || [0, MAIN])[1];
  const send = (f, code = 200) => { res.writeHead(code, { 'content-type': T[extname(f)] || 'application/octet-stream' }); res.end(readFileSync(f)); };
  if (p.startsWith('/api/')) { res.writeHead(req.method === 'POST' ? 200 : 405, { 'content-type': 'application/json' }); return res.end('{"ok":true}'); }
  if (p.endsWith('/')) { if (isFile(join(dir, p, 'index.html'))) return send(join(dir, p, 'index.html')); } else { if (isFile(join(dir, p))) return send(join(dir, p)); if (isFile(join(dir, p, 'index.html'))) { res.writeHead(307, { location: `${p}/` }); return res.end(); } }
  for (let d = p; ; d = dirname(d)) { const f = join(dir, d, '404.html'); if (isFile(f)) return send(f, 404); if (d === '/' || d === '.') break; }
  res.writeHead(404); res.end('not found');
}).listen(port, () => console.log(`${cfg.host} → http://localhost:${port}/`));
