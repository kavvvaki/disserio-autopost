// Draws the social preview from the site's own live map. Usage: node tools/meridoa/pictures.mjs (after a build; build again afterwards)
import { createServer } from 'node:http';
import { readFileSync, existsSync, mkdirSync } from 'node:fs';
import { extname } from 'node:path';
import { chromium } from 'playwright';
const D = 'dist-static/meridoa.disserio.com', B = 'sites/meridoa/brand/img', T = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.webp': 'image/webp', '.json': 'application/json' };
const srv = createServer((q, s) => { let p = q.url.split('?')[0]; if (p.endsWith('/')) p += 'index.html'; if (!existsSync(D + p)) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'content-type': T[extname(p)] || 'application/octet-stream' }); s.end(readFileSync(D + p)); }).listen(0);
let b; for (const o of [{}, { channel: 'chrome' }, { channel: 'msedge' }]) try { b = await chromium.launch(o); break; } catch { /* next browser */ }
mkdirSync(B, { recursive: true }); const p = await b.newPage({ viewport: { width: 1200, height: 630 } }); await p.goto(`http://localhost:${srv.address().port}/en/?m=6`); await p.waitForSelector('#earth.ok');
await p.addStyleTag({ content: '.top nav,.top .lang,.top .menu,.say p,.search,.quick,.top-p,.sunny,.adx{display:none!important}.hero{margin:0!important;height:630px!important;min-height:0!important}.hero .stage{inset:20px 0 20px 46%!important}.say{top:230px!important;width:560px!important}.say h1{font-size:74px!important}.top{position:absolute!important;padding:44px!important}.logo svg{scale:1.25}.logo b{font-size:40px!important}' }); await p.waitForTimeout(3500); await p.screenshot({ path: `${B}/og.png` }); await b.close(); srv.close();
