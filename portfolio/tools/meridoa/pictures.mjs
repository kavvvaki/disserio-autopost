// Draws the social preview from the site's own live map. Usage: node tools/meridoa/pictures.mjs (after a build; build again afterwards)
import { createServer } from 'node:http';
import { readFileSync, existsSync, mkdirSync } from 'node:fs';
import { extname } from 'node:path';
import { chromium } from 'playwright';
const D = 'dist-static/meridoa.disserio.com', B = 'sites/meridoa/brand/img', T = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const srv = createServer((q, s) => { let p = q.url.split('?')[0]; if (p.endsWith('/')) p += 'index.html'; if (!existsSync(D + p)) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'content-type': T[extname(p)] || 'application/octet-stream' }); s.end(readFileSync(D + p)); }).listen(0);
let b; for (const o of [{}, { channel: 'chrome' }, { channel: 'msedge' }]) try { b = await chromium.launch({ ...o, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); break; } catch { /* next browser */ }
mkdirSync(B, { recursive: true }); const p = await b.newPage({ viewport: { width: 1200, height: 630 } }); await p.goto(`http://localhost:${srv.address().port}/en/?m=5`); await p.waitForSelector('#pins a');
await p.addStyleTag({ content: '.top,.find,.pick,.say p,#months,#sug{display:none!important}.sky{height:630px!important;min-height:0!important;margin:0!important}.say{left:50px!important;bottom:120px!important}.say h1{font-size:62px!important}.say::before{content:"Meridoa";font:600 26px Unbounded;display:block;margin-bottom:14px}' }); await p.waitForTimeout(3000); await p.screenshot({ path: `${B}/og.png` }); await b.close(); srv.close();
