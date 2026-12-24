// Draws the two still pictures from the site's own live relief: the sample map on the home page and the social preview.
// Usage: node tools/mindaltis/pictures.mjs   (after a build; build again afterwards)
import { createServer } from 'node:http';
import { readFileSync, existsSync, writeFileSync, mkdirSync } from 'node:fs';
import { extname } from 'node:path';
import { chromium } from 'playwright';
const D = 'dist-static/mindaltis.disserio.com', B = 'sites/mindaltis/brand/img', T = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const srv = createServer((q, s) => { let p = q.url.split('?')[0]; if (p.endsWith('/')) p += 'index.html'; if (!existsSync(D + p)) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'content-type': T[extname(p)] || 'application/octet-stream' }); s.end(readFileSync(D + p)); }).listen(0), O = `http://localhost:${srv.address().port}`;
let b; for (const o of [{}, { channel: 'chrome' }, { channel: 'msedge' }]) try { b = await chromium.launch(o); break; } catch { /* next browser */ }
mkdirSync(B, { recursive: true });
{ const p = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1.5 }); await p.goto(`${O}/en/report/`); await p.addStyleTag({ content: '#e-map{position:fixed!important;left:0;top:0;width:640px!important;height:400px!important}' }); await p.waitForTimeout(2200);
  const u = await p.evaluate(() => { const c = document.querySelector('#e-map'), o = document.createElement('canvas'); o.width = 960; o.height = 600; o.getContext('2d').drawImage(c, 0, 0, 960, 600); return o.toDataURL('image/webp', 0.55); }); writeFileSync(`${B}/sample.webp`, Buffer.from(u.split(',')[1], 'base64')); }
{ const p = await b.newPage({ viewport: { width: 1200, height: 630 } }); await p.goto(`${O}/en/`); await p.addStyleTag({ content: '.top,.card,.day,.say .go,.sec,.deep,footer{display:none!important}.hero{min-height:630px!important;height:630px;padding:70px 60px!important}.say{max-width:330px!important}.say h1{font-size:66px!important}.say .lead{font-size:25px!important}.say::before{content:"Mindaltis";display:block;font-weight:650;font-size:30px;margin-bottom:130px}.relief{width:66%!important}' }); await p.evaluate(() => dispatchEvent(new Event('resize'))); await p.waitForTimeout(2200); await p.screenshot({ path: `${B}/og.png` }); }
await b.close(); srv.close();
