// E2E for Roomtrace. BASE=http://localhost:8787 node tests/e2e.mjs
import { chromium } from 'playwright';
const BASE = process.env.BASE || 'http://localhost:8787';
const browser = await chromium.launch(); const fails = [];
const ok = (c, m) => { if (!c) fails.push(m); console.log(`${c ? '✓' : '✗'} ${m}`); };
for (const [name, vp] of [['desktop', { width: 1440, height: 900 }], ['mobile', { width: 390, height: 844 }]]) {
  const ctx = await browser.newContext({ viewport: vp, hasTouch: name === 'mobile', acceptDownloads: true });
  const page = await ctx.newPage(); const errors = [];
  page.on('pageerror', (e) => errors.push(e.message)); page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  for (const loc of ['en', 'ru', 'kk', 'vi']) {
    await page.goto(`${BASE}/${loc}/`, { waitUntil: 'networkidle' }); await page.waitForSelector('#hp-app.ready');
    ok((await page.locator('.hp-canvas .item').count()) >= 3, `${name}/${loc}: planner renders`);
    ok((await page.locator('.fit-out .v').count()) === 1, `${name}/${loc}: fit widget answers`);
  }
  await page.goto(`${BASE}/en/`, { waitUntil: 'networkidle' }); await page.waitForSelector('#hp-app.ready');
  await page.locator('#planner').scrollIntoViewIfNeeded();
  const before = await page.evaluate(() => window.__hp.plan.items.length);
  await page.locator('.hp-search').fill('wardrobe 200'); await page.locator('.hp-cat-item').first().click();
  ok(await page.evaluate(() => window.__hp.plan.items.length) === before + 1, `${name}: add furniture`);
  await page.locator('.hp-magic').click(); await page.locator('.hp-menu button', { hasText: 'Living room' }).click();
  ok(await page.evaluate(() => window.__hp.plan.items.some((i) => i.t.startsWith('sofa'))), `${name}: auto-arrange living room`);
  ok(await page.evaluate(() => window.__hp.analyze().issues.filter((i) => i.level !== 'info').length === 0), `${name}: arranged layout passes checks`);
  await page.locator('.hp-seg').click(); ok(await page.locator('.hp-iso svg').count() === 1, `${name}: 3D view`); await page.locator('.hp-seg').click();
  if (name === 'desktop') {
    await page.locator('button[title="Export"]').click();
    const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Image (PNG)' }).click()]);
    ok(/\.png$/.test(dl.suggestedFilename()), `${name}: PNG export`);
    await page.goto(`${BASE}/en/bedroom/12x14-ft/`, { waitUntil: 'networkidle' }); await page.waitForSelector('#hp-app.ready');
    ok(await page.evaluate(() => window.__hp.plan.room.w > 360), `${name}: room page loads its plan`);
    ok((await page.locator('.fit-table tr').count()) > 2, `${name}: fit table`);
    await page.goto(`${BASE}/ru/contact/`, { waitUntil: 'networkidle' });
    await page.fill('input[name=email]', 'qa@example.com'); await page.fill('textarea[name=message]', 'e2e test message'); await page.click('form.contact button');
    await page.waitForTimeout(600); ok((await page.locator('.form-status').textContent()).length > 3, `${name}: contact form submits`);
  }
  ok(errors.length === 0, `${name}: no console errors ${errors.slice(0, 2).join(' | ')}`);
  await ctx.close();
}
await browser.close();
if (fails.length) { console.error(`\n${fails.length} failed`); process.exit(1); }
