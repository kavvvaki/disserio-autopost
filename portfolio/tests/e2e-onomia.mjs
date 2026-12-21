// E2E for Onomia. BASE=http://localhost:8789 node tests/e2e-onomia.mjs (worker started with --local-upstream onomia.disserio.com)
import { chromium } from 'playwright';
const BASE = process.env.BASE || 'http://localhost:8789';
const browser = await chromium.launch(); const fails = [];
const ok = (c, m) => { if (!c) fails.push(m); console.log(`${c ? '✓' : '✗'} ${m}`); };
for (const [name, vp] of [['desktop', { width: 1440, height: 900 }], ['mobile', { width: 390, height: 844 }]]) {
  const ctx = await browser.newContext({ viewport: vp, hasTouch: name === 'mobile' });
  const page = await ctx.newPage(); const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  for (const loc of ['en', 'ru', 'kk', 'vi', 'de']) {
    const r = await page.goto(`${BASE}/${loc}/`, { waitUntil: 'networkidle' });
    ok(r.status() === 200 && (await page.locator('.roll li').count()) >= 30, `${name}/${loc}: home roll`);
    await page.waitForSelector('[data-day].ready', { timeout: 5000 }).catch(() => {});
    ok(await page.locator('[data-day].ready').count() === 1 && /\d\d:\d\d:\d\d/.test(await page.locator('[data-countdown]').textContent()), `${name}/${loc}: name of the day + countdown`);
    const sw = await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1); ok(sw, `${name}/${loc}: no horizontal scroll`);
  }
  // inline search on home
  await page.goto(`${BASE}/en/`, { waitUntil: 'networkidle' });
  await page.locator('#q').fill('mari');
  await page.waitForSelector('.big-find .search-res a', { timeout: 5000 }).catch(() => {});
  ok((await page.locator('.big-find .search-res a').count()) > 0, `${name}: search finds "mari"`);
  await page.locator('#q').press('Enter'); await page.waitForLoadState('networkidle');
  ok(/\/en\/name\/[a-z0-9-]+-\d+\/$/.test(new URL(page.url()).pathname), `${name}: search opens a name page`);
  // name page
  await page.goto(`${BASE}/en/name/john-4925477/`, { waitUntil: 'networkidle' });
  ok((await page.locator('h1.specimen').textContent()).trim() === 'John', `${name}: John specimen`);
  ok(await page.locator('svg.lifeline').count() === 1 && await page.locator('.axis span').count() >= 4, `${name}: lifeline with axis`);
  ok(await page.locator('.variants .cloud a').count() >= 10, `${name}: variants`);
  ok(await page.locator('.bars li').count() >= 3 && await page.locator('.ppl li').count() >= 4, `${name}: countries and people`);
  await page.locator('svg.lifeline').scrollIntoViewIfNeeded(); const box = await page.locator('svg.lifeline').boundingBox(); await page.mouse.move(box.x + box.width * 0.8, box.y + box.height / 2);
  ok(/\d{4}–\d{4}: [\d,]+/.test(await page.locator('.life-tip').textContent()), `${name}: lifeline readout`);
  const sw = await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1); ok(sw, `${name}: name page no horizontal scroll`);
  // cyrillic letter list + pager
  await page.goto(`${BASE}/ru/letter/${encodeURIComponent('а')}/`, { waitUntil: 'networkidle' });
  ok((await page.locator('.roll li').count()) === 120 && await page.locator('.pager a[rel=next]').count() === 1, `${name}: ru letter А list + pager`);
  await page.goto(`${BASE}/en/girls/page/2/`, { waitUntil: 'networkidle' });
  ok((await page.locator('.roll .rk').first().textContent()) === '121', `${name}: girls page 2 ranks`);
  // theme toggle
  await page.goto(`${BASE}/en/origins/`, { waitUntil: 'networkidle' });
  ok((await page.locator('.origins a').count()) >= 40, `${name}: origins hub`);
  await page.locator('[data-theme-toggle]').click(); ok(await page.evaluate(() => document.documentElement.dataset.theme) === 'light', `${name}: theme toggle`);
  await page.locator('[data-theme-toggle]').click();
  // 404
  const nf = await page.goto(`${BASE}/en/name/nope-1/`); ok(nf.status() === 404, `${name}: unknown name 404`);
  ok(errors.length === 0, `${name}: no JS errors ${errors.slice(0, 2).join(' | ')}`);
  await ctx.close();
}
await browser.close();
if (fails.length) { console.log(`FAILED ${fails.length}`); process.exit(1); } else console.log('ALL OK');
