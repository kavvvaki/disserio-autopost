// E2E for Faunary. BASE=http://localhost:8788 node tests/e2e-faunary.mjs (server: node tools/static/serve-atlas.mjs animal-atlas 8788)
import { chromium } from 'playwright';
const BASE = process.env.BASE || 'http://localhost:8788';
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {}); const fails = [];
const ok = (c, m) => { if (!c) fails.push(m); console.log(`${c ? '✓' : '✗'} ${m}`); };
for (const [name, vp] of [['desktop', { width: 1440, height: 900 }], ['mobile', { width: 390, height: 844 }]]) {
  const ctx = await browser.newContext({ viewport: vp, hasTouch: name === 'mobile' });
  await ctx.route('https://upload.wikimedia.org/**', (r) => r.fulfill({ status: 200, contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"><rect width="10" height="10" fill="#486"/></svg>' }));
  await ctx.route((u) => !/^(localhost|upload\.wikimedia\.org)$/.test(u.hostname), (r) => r.abort()); // ads never decide a test
  const page = await ctx.newPage(); const errors = [];
  page.on('pageerror', (e) => { if (!/^Transition was/.test(e.message)) errors.push(e.message); });
  for (const loc of ['en', 'ru', 'kk', 'vi', 'de']) {
    const r = await page.goto(`${BASE}/${loc}/`, { waitUntil: 'networkidle' });
    ok(r.status() === 200 && (await page.locator('.hx-slide').count()) >= 2 && (await page.locator('.hx-tile').count()) >= 5, `${name}/${loc}: home hero slides and tiles`);
    ok((await page.locator('.tiles .tile').count()) >= 10, `${name}/${loc}: group tiles`);
  }
  await page.goto(`${BASE}/en/mammals/`, { waitUntil: 'networkidle' });
  ok((await page.locator('.deck.grid .card').count()) === 48, `${name}: mammals grid 48`);
  const href = await page.locator('.deck.grid .card:not([href*="-140/"])').first().getAttribute('href');
  await page.goto(BASE + href, { waitUntil: 'networkidle' });
  ok((await page.locator('h1').textContent()).length > 1 && (await page.locator('.facts div').count()) >= 3, `${name}: entity page`);
  ok((await page.locator('.ex-card dl div').count()) >= 1, `${name}: entity glass fact card`);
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
  await page.goto(`${BASE}/ru/mammals/x-140/`); await page.waitForURL(/lev-140/, { timeout: 8000 }).catch(() => {}); ok(/\/ru\/mammals\/lev-140\/$/.test(page.url()), `${name}: a misspelled address leads to the species`);
  await page.goto(`${BASE}/fr/reptiles/nom-3259313/`); await page.waitForURL(/\/en\/reptiles\//, { timeout: 8000 }).catch(() => {}); ok(/\/en\/reptiles\/[a-z-]+-3259313\/$/.test(page.url()), `${name}: no French page → the English one (${page.url()})`);
  ok((await page.goto(`${BASE}/ru/no-such/`)).status() === 404 && (await page.locator('html').getAttribute('lang')) === 'ru', `${name}: 404 in the visitor's language`);
  await page.goto(`${BASE}/ru/compare/`, { waitUntil: 'networkidle' }); await page.fill('[data-cmp="a"]', 'лев'); await page.locator('.cmp-res a').first().click(); await page.waitForTimeout(300); await page.fill('[data-cmp="b"]', 'волк'); await page.locator('.cmp-res a[data-id="18498"]').click();
  await page.waitForSelector('.cmp-out .card', { timeout: 5000 }).catch(() => {}); ok((await page.locator('.cmp-out .card').count()) === 2, `${name}: compare by typing names (ru)`);
  // engagement
  await page.goto(`${BASE}/ru/pack/`, { waitUntil: 'networkidle' }); await page.locator('[data-pack-open]').click({ force: true }); await page.waitForTimeout(1200);
  ok((await page.locator('.pack-slot').count()) === 5, `${name}: daily pack deals 5 cards`);
  await page.locator('.pack-slot').first().click({ force: true }); await page.waitForTimeout(600);
  ok(await page.evaluate(() => Object.keys(JSON.parse(localStorage.getItem('fy.col') || '{}')).length) >= 1, `${name}: pack card saved to collection`);
  await page.goto(`${BASE}/ru/quiz/`, { waitUntil: 'networkidle' }); await page.locator('[data-quiz-start]').click();
  ok((await page.locator('.quiz-opts button').count()) === 4, `${name}: quiz shows 4 options`);
  await page.goto(`${BASE}/ru/`, { waitUntil: 'networkidle' }); await page.waitForTimeout(800);
  ok((await page.locator('[data-countdown]').textContent()).includes(':'), `${name}: daily countdown`);
  // lion profile
  await page.goto(`${BASE}/en/mammals/lion-140/`, { waitUntil: 'networkidle' });
  ok(await page.locator('.pf-hero h1').textContent() === 'Lion', `${name}: lion profile hero`);
  ok(await page.evaluate(() => [...document.querySelectorAll('.pf-hero img')].every((i) => i.complete && i.naturalWidth > 0)), `${name}: hero layers loaded`);
  await page.locator('#ctab-speed').click(); ok(!(await page.locator('#cpan-speed').isHidden()), `${name}: characteristics tab switch`);
  await page.locator('#tab-diet').click(); ok(!(await page.locator('#pan-diet').isHidden()), `${name}: chapter tab switch`);
  await page.locator('#range').scrollIntoViewIfNeeded(); await page.waitForSelector('.map svg .land', { timeout: 10000 }).catch(() => {});
  ok((await page.locator('.map svg .land.present').count()) >= 25, `${name}: map renders present range`);
  ok((await page.locator('.map svg .hex').count()) > 50, `${name}: map renders GBIF grid`);
  await page.locator('[data-layer="former"]').uncheck(); ok(await page.locator('.map.hide-former').count() === 1, `${name}: map layer toggle`);
  await page.locator('#family').scrollIntoViewIfNeeded();
  ok((await page.locator('.ft-svg .node').count()) > 20, `${name}: family graph`);
  await page.locator('.ft-svg .node.genus').first().click(); await page.waitForTimeout(300); ok((await page.locator('.ft-side h4').count()) === 1, `${name}: graph focus shows context`);
  await page.locator('[data-lb="1"]').click(); ok(await page.locator('dialog.lb[open]').count() === 1, `${name}: lightbox opens`);
  await page.keyboard.press('ArrowRight'); await page.keyboard.press('Escape'); ok(await page.locator('dialog.lb[open]').count() === 0, `${name}: lightbox closes`);
  ok(errors.length === 0, `${name}: no JS errors ${errors.slice(0, 2).join(' | ')}`);
  await ctx.close();
}
const sm = await (await fetch(`${BASE}/sitemap.xml`)).text();
ok((sm.match(/<sitemap>/g) || []).length > 14, 'sitemap index lists entity sitemaps');
const part = await fetch(`${BASE}/sitemaps/en-0.xml`); ok(part.status === 200, 'entity sitemap served');
await browser.close();
console.log(fails.length ? `FAIL ${fails.length}` : 'ALL OK'); process.exit(fails.length ? 1 : 0);
