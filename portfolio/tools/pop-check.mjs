// Real-browser check of the large pop-up window with a stand-in for the ad server (no real ads are requested).
// Usage: node tools/pop-check.mjs [screenshot-dir]
import { chromium } from 'playwright';
import { adxBlock } from './adx.mjs';
const keys = { native: '', b300: 'a'.repeat(32), b728: '', b320: '', social: 'b'.repeat(32) }, dir = process.argv[2], bad = [], ok = (c, t) => { console.log(c ? 'ok  ' : 'FAIL', t); if (!c) bad.push(t); };
const AD = 'document.write(\'<a href="https://ad.example/" target="_blank" style="display:block;width:300px;height:250px;background:#8ac"><img alt="" width="300" height="250" src="data:image/gif;base64,R0lGODlhAQABAIAAAIiqzAAAACwAAAAAAQABAAACAkQBADs="></a>\')';
// Stand-in Social Bar with Adsterra's repeat rule: shows when neither cookie says wait, 5 at most, closes after 2 s, returns 1 s later.
const K = keys.social, BAR = `(()=>{const v=(n)=>+((document.cookie.match(new RegExp(n+'_${K}=([0-9]+)'))||[])[1]||0),set=(n,x,a)=>{document.cookie=n+'_${K}='+x+'; path=/; max-age='+a};window.shows=0;let open=false;setInterval(()=>{if(open)return;if(!v('sb_main')){set('sb_count',0,7200);set('sb_main',1,7200)}if(v('sb_idelay')||v('sb_delay')||v('sb_count')>=5)return;open=true;window.shows++;set('sb_count',v('sb_count')+1,7200);setTimeout(()=>{open=false},2000)},500)})()`;
let b; for (const o of [{}, { channel: 'chrome' }, { channel: 'msedge' }]) try { b = await chromium.launch(o); break; } catch { /* next browser */ }
await Promise.all([[1280, 800, 'en', true], [390, 844, 'ar', true], [390, 844, 'ru', false]].map(async ([w, h, loc, fill]) => {
  const c = await b.newContext({ viewport: { width: w, height: h } }), p = await c.newPage(), S = '[data-adx-sheet]', n = `${w} ${loc}`; let bars = 0; await p.addInitScript(() => Object.defineProperty(navigator, 'webdriver', { get: () => false }));
  await c.route('**/*', (r) => { const u = r.request().url(); if (u.includes('/22/')) return r.fulfill({ contentType: 'text/javascript', body: fill ? AD : '' }); if (u.includes('/14/')) { bars++; return r.fulfill({ contentType: 'text/javascript', body: BAR }); } return r.fulfill({ contentType: 'text/html; charset=utf-8', body: u.includes('ad.example') ? 'advertiser' : `<!doctype html><html dir="${loc === 'ar' ? 'rtl' : 'ltr'}"><body style="margin:0;font:18px sans-serif"><main><section style="height:900px">text</section><section style="height:900px">text</section></main>${adxBlock(keys, loc)}</body></html>` }); });
  const up = async () => { await p.waitForFunction((q) => document.querySelector(q)?.style.pointerEvents === 'auto', S, { timeout: 6000 }); }, gone = () => p.waitForSelector(S, { state: 'detached', timeout: 3000 }).then(() => true, () => false);
  await p.goto('https://site.example/');
  if (!fill) { await p.waitForTimeout(23000); ok(await p.locator(S).count() === 0 && bars === 1, `${n}: no banner came, Adsterra's own ad takes the turn`); return c.close(); }
  await up(); if (dir) await p.screenshot({ path: `${dir}/pop-${w}.png` });
  const r = await p.locator(S).boundingBox(); ok(r.width === 300 && r.height === 250 && r.x >= 0 && r.x + r.width <= w && r.y > h * 0.55 && r.y + r.height <= h, `${n}: large, at the bottom, inside the screen`); ok(await p.locator(`${S} button`).count() === 0, `${n}: no cross`);
  for (const [x, y] of [[8, 6], [150, 125], [293, 6], [293, 243]]) { const [q] = await Promise.all([c.waitForEvent('page', { timeout: 5000 }), p.mouse.click(r.x + x, r.y + y)]); await q.waitForLoadState(); ok(q.url() === 'https://ad.example/', `${n}: a click at ${x},${y} opens the advertiser`); await q.close(); await p.reload(); await up(); }
  ok(true, `${n}: comes again on every refresh`); await p.mouse.click(20, 100); ok(await gone() && c.pages().length === 1 && p.url() === 'https://site.example/', `${n}: a press outside only removes it`);
  await p.waitForTimeout(8000); ok(await p.locator(S).count() === 0 && bars === 1 && await p.evaluate(() => window.shows) === 1, `${n}: then Adsterra's own ad once, and neither comes back on the page`);
  await p.reload(); await up(); ok(bars === 1, `${n}: the own ad never comes together with the window`); await p.waitForTimeout(21500); ok(await p.locator(S).count() === 0 && bars === 2, `${n}: leaves by itself after 20 seconds`); await c.close();
})); await b.close(); process.exitCode = bad.length ? 1 : 0;
