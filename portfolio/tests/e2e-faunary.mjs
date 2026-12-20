// E2E for Faunary. BASE=http://localhost:8788 node tests/e2e-faunary.mjs (worker started with --local-upstream faunary.disserio.com)
import { chromium } from 'playwright';
const BASE = process.env.BASE || 'http://localhost:8788';
const browser = await chromium.launch(); const fails = [];
const ok = (c, m) => { if (!c) fails.push(m); console.log(`${c ? '✓' : '✗'} ${m}`); };
for (const [name, vp] of [['desktop', { width: 1440, height: 900 }], ['mobile', { width: 390, height: 844 }]]) {
  const ctx = await browser.newContext({ viewport: vp, hasTouch: name === 'mobile' });
  await ctx.route('https://upload.wikimedia.org/**', (r) => r.fulfill({ status: 200, contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"><rect width="10" height="10" fill="#486"/></svg>' }));
  const page = await ctx.newPage(); const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  for (const loc of ['en', 'ru', 'kk', 'vi', 'de']) {
    const r = await page.goto(`${BASE}/${loc}/`, { waitUntil: 'networkidle' });
    ok(r.status() === 200 && (await page.locator('.fan .card').count()) >= 3, `${name}/${loc}: home deck`);
    ok((await page.locator('.tiles .tile').count()) >= 10, `${name}/${loc}: group tiles`);
  }
  await page.goto(`${BASE}/en/mammals/`, { waitUntil: 'networkidle' });
  ok((await page.locator('.deck.grid .card').count()) === 48, `${name}: mammals grid 48`);
  const href = await page.locator('.deck.grid .card').first().getAttribute('href');
  await page.goto(BASE + href, { waitUntil: 'networkidle' });
  ok((await page.locator('h1').textContent()).length > 1 && (await page.locator('.facts div').count()) >= 3, `${name}: entity page`);
  await page.locator('[data-flip]').click(); ok(await page.locator('.entity-card .card.flipped').count() === 1, `${name}: card flips`);
  // search
  await page.locator('.top [data-search]').click(); await page.locator('#search input').fill('wol');
  await page.waitForSelector('#search .search-res a', { timeout: 5000 }).catch(() => {});
  ok((await page.locator('#search .search-res a').count()) > 0, `${name}: search finds "wol"`);
  await page.keyboard.press('Enter'); await page.waitForLoadState('networkidle');
  ok(/\/en\/[a-z]+\/[a-z0-9-]+-\d+\/$/.test(new URL(page.url()).pathname), `${name}: search opens entity`);
  // compare
  await page.goto(`${BASE}/en/compare/#140-19939`, { waitUntil: 'networkidle' });
  await page.waitForSelector('.cmp-out .card', { timeout: 5000 }).catch(() => {});
  ok((await page.locator('.cmp-out .card').count()) === 2, `${name}: compare two animals`);
  // 404, redirect, sitemap
  ok((await page.goto(`${BASE}/en/no-such/`)).status() === 404, `${name}: 404`);
  await page.goto(`${BASE}/ru/mammals/x-140/`); ok(/\/ru\/mammals\/lev-140\/$/.test(page.url()), `${name}: slug 301 → canonical`);
  ok(errors.length === 0, `${name}: no JS errors ${errors.slice(0, 2).join(' | ')}`);
  await ctx.close();
}
const sm = await (await fetch(`${BASE}/sitemap.xml`)).text();
ok((sm.match(/<sitemap>/g) || []).length > 14, 'sitemap index lists entity sitemaps');
const part = await fetch(`${BASE}/sitemaps/en-0.xml`); ok(part.status === 200, 'entity sitemap served');
await browser.close();
console.log(fails.length ? `FAIL ${fails.length}` : 'ALL OK'); process.exit(fails.length ? 1 : 0);
