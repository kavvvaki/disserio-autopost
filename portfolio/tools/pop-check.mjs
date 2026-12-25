// Real-browser check of the pop-up with a stand-in for the ad server (no real ads are requested).
// Usage: node tools/pop-check.mjs
import { chromium } from 'playwright';
import { adxBlock } from './adx.mjs';
const K = 'b'.repeat(32), keys = { native: '', b300: 'a'.repeat(32), b728: '', b320: '', social: K }, bad = [], ok = (c, t) => { console.log(c ? 'ok  ' : 'FAIL', t); if (!c) bad.push(t); };
// Stand-in Social Bar with Adsterra's repeat rule: 5 shows at most, the ad goes after 2 s and would return a second later.
const BAR = `(()=>{const v=(n)=>+((document.cookie.match(new RegExp(n+'_${K}=([0-9]+)'))||[])[1]||0),set=(n,x,a)=>{document.cookie=n+'_${K}='+x+'; path=/; max-age='+a};window.shows=0;let a=null;setInterval(()=>{if(a)return;if(!v('sb_main')){set('sb_count',0,7200);set('sb_main',1,7200)}if(v('sb_idelay')||v('sb_delay')||v('sb_count')>=5)return;window.shows++;set('sb_count',v('sb_count')+1,7200);a=document.createElement('a');a.id='bar';a.href='https://ad.example/';a.target='_blank';a.textContent='ad';a.style.cssText='position:fixed;z-index:9999999;bottom:10px;left:10px;width:300px;height:200px;background:#8ac';document.body.appendChild(a);setTimeout(()=>{a.remove();a=null},2000)},500)})()`;
let b; for (const o of [{}, { channel: 'chrome' }, { channel: 'msedge' }]) try { b = await chromium.launch(o); break; } catch { /* next browser */ }
await Promise.all([[1280, 800, 'en'], [390, 844, 'ar']].map(async ([w, h, loc]) => {
  const c = await b.newContext({ viewport: { width: w, height: h } }), p = await c.newPage(), n = `${w} ${loc}`; await p.addInitScript(() => Object.defineProperty(navigator, 'webdriver', { get: () => false }));
  await c.route('**/*', (r) => { const u = r.request().url(); if (u.includes('/14/')) return r.fulfill({ contentType: 'text/javascript', body: u.endsWith(`/14/${K}`) ? BAR : '' }); if (u.includes('/22/')) return r.fulfill({ contentType: 'text/javascript', body: '' }); return r.fulfill({ contentType: 'text/html; charset=utf-8', body: u.includes('ad.example') ? 'advertiser' : `<!doctype html><html dir="${loc === 'ar' ? 'rtl' : 'ltr'}"><body style="margin:0;font:18px sans-serif"><main><section style="height:900px">text</section><section style="height:900px">text</section></main>${adxBlock(keys, loc)}</body></html>` }); });
  await p.goto('https://site.example/'); await p.waitForSelector('#bar', { timeout: 5000 }); ok(true, `${n}: comes by itself after opening`);
  const [q] = await Promise.all([c.waitForEvent('page'), p.click('#bar', { position: { x: 290, y: 10 } })]); await q.waitForLoadState(); ok(q.url() === 'https://ad.example/', `${n}: nothing of ours stands in the way of a click`); await q.close();
  await p.waitForTimeout(9000); ok(await p.evaluate(() => window.shows) === 1, `${n}: once on the page, not again and again`);
  let k = 1; for (let i = 0; i < 3; i++) { await p.reload(); await p.waitForSelector('#bar', { timeout: 5000 }).then(() => k++, () => {}); await p.waitForTimeout(500); } ok(k === 4, `${n}: comes again on every refresh (${k} of 4)`); await c.close();
})); await b.close(); process.exitCode = bad.length ? 1 : 0;
