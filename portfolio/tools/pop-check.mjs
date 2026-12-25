// Real-browser check of the pop-up with a stand-in for the ad server (no real ads are requested).
// Usage: node tools/pop-check.mjs
import { chromium } from 'playwright';
import { adxBlock } from './adx.mjs';
const K = 'b'.repeat(32), keys = { native: '', b300: 'a'.repeat(32), b728: '', b320: '', social: K }, bad = [], ok = (c, t) => { console.log(c ? 'ok  ' : 'FAIL', t); if (!c) bad.push(t); };
// Stand-in Social Bar: counts a show like the real one; the ad itself is a link that opens the advertiser.
const BAR = `document.cookie='sb_main_${K}=1; path=/; max-age=7200';document.cookie='sb_count_${K}='+((+(document.cookie.match(/sb_count_${K}=(\\d+)/)||[])[1]||0)+1)+'; path=/; max-age=7200';var a=document.createElement('a');a.id='bar';a.href='https://ad.example/';a.target='_blank';a.textContent='ad';a.style.cssText='position:fixed;z-index:2147483000;bottom:10px;left:10px;width:300px;height:250px;background:#8ac';document.body.appendChild(a);`;
let b; for (const o of [{}, { channel: 'chrome' }, { channel: 'msedge' }]) try { b = await chromium.launch(o); break; } catch { /* next browser */ }
await Promise.all([[1280, 800, 'en'], [390, 844, 'ar'], [390, 844, 'ru']].map(async ([w, h, loc]) => {
  const c = await b.newContext({ viewport: { width: w, height: h } }), p = await c.newPage(), n = `${w} ${loc}`; let bars = 0; await p.addInitScript(() => Object.defineProperty(navigator, 'webdriver', { get: () => false }));
  await c.route('**/*', (r) => { const u = r.request().url(); if (u.includes('/14/')) { bars++; return r.fulfill({ contentType: 'text/javascript', body: BAR }); } if (u.includes('/22/')) return r.fulfill({ contentType: 'text/javascript', body: '' }); return r.fulfill({ contentType: 'text/html; charset=utf-8', body: u.includes('ad.example') ? 'advertiser' : `<!doctype html><html dir="${loc === 'ar' ? 'rtl' : 'ltr'}"><body style="margin:0;font:18px sans-serif"><main><section style="height:900px">text</section><section style="height:900px">text</section></main>${adxBlock(keys, loc)}</body></html>` }); });
  await p.goto('https://site.example/'); await p.waitForSelector('#bar', { timeout: 5000 }); ok(bars === 1, `${n}: comes by itself soon after opening`);
  for (const [x, y] of [[15, 15], [150, 125], [290, 20]]) { const [q] = await Promise.all([c.waitForEvent('page'), p.locator('#bar').click({ position: { x, y } })]); await q.waitForLoadState(); ok(q.url() === 'https://ad.example/', `${n}: a click at ${x},${y} of the ad opens the advertiser`); await q.close(); }
  await p.waitForTimeout(1500); ok(bars === 1 && (await c.cookies()).some((q) => q.name === `sb_delay_${K}` && q.value === '1'), `${n}: told to wait, not loaded twice`);
  await p.reload(); await p.waitForSelector('#bar', { timeout: 5000 }); ok(bars === 2, `${n}: comes again on the next page`); await c.close();
})); await b.close(); process.exitCode = bad.length ? 1 : 0;
