// E2E for Roomtrace. BASE=http://localhost:8787 node tests/e2e.mjs
import { chromium } from 'playwright';
const BASE = process.env.BASE || 'http://localhost:8787';
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {}); const fails = [];
const ok = (c, m) => { if (!c) fails.push(m); console.log(`${c ? '✓' : '✗'} ${m}`); };
for (const [name, vp] of [['desktop', { width: 1440, height: 900 }], ['mobile', { width: 390, height: 844 }]]) {
  const ctx = await browser.newContext({ viewport: vp, hasTouch: name === 'mobile', acceptDownloads: true });
  await ctx.route((u) => !/^(localhost|upload\.wikimedia\.org)$/.test(u.hostname), (r) => r.abort()); // ads never decide a test
  const page = await ctx.newPage(); const errors = [];
  page.on('pageerror', (e) => { if (!/^Transition was/.test(e.message)) errors.push(e.message); }); page.on('console', (m) => { if (m.type() === 'error' && !/ERR_FAILED/.test(m.text())) errors.push(m.text()); });
  for (const loc of ['en', 'ru', 'kk', 'vi']) {
    await page.goto(`${BASE}/${loc}/`, { waitUntil: 'networkidle' }); await page.waitForSelector('#hp-app.ready');
    ok((await page.locator('.hp-canvas .item').count()) >= 3, `${name}/${loc}: planner renders`);
    ok((await page.locator('.lay-card').count()) === 3, `${name}/${loc}: three layouts at the top`);
    ok((await page.locator('#fit-p-door .fit-res b').count()) === 1, `${name}/${loc}: will-it-fit answers`);
  }
  await page.goto(`${BASE}/en/`, { waitUntil: 'networkidle' }); await page.waitForSelector('#hp-app.ready');
  await page.fill('form[data-lay] input[name=w]', '14'); await page.fill('form[data-lay] input[name=l]', '16'); await page.click('form[data-lay] button[type=submit]'); await page.waitForTimeout(500);
  ok((await page.textContent('[data-lay-size]')).includes('14 × 16'), `${name}: layouts recompute for a new size`);
  await page.locator('[data-open="0"]').click(); await page.waitForTimeout(500);
  ok(await page.evaluate(() => Math.abs(window.__hp.plan.room.w - 427) < 3), `${name}: layout opens in planner`);
  await page.click('#fit-t-stand'); await page.fill('#fit-p-stand input[name=ceil]', '94'); await page.click('#fit-p-stand button[type=submit]');
  ok(await page.locator('#fit-p-stand .fit-res.no').count() === 1, `${name}: wardrobe check answers`);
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
    if (!process.env.LOCAL_NO_API) {
    await page.goto(`${BASE}/ru/contact/`, { waitUntil: 'networkidle' });
    await page.fill('input[name=email]', 'qa@example.com'); await page.fill('textarea[name=message]', 'e2e test message'); await page.click('form.contact button');
    await page.waitForTimeout(600); ok((await page.locator('.form-status').textContent()).length > 3, `${name}: contact form submits`);
    }
  }
  ok(errors.length === 0, `${name}: no console errors ${errors.slice(0, 2).join(' | ')}`);
  await ctx.close();
}
await browser.close();
if (fails.length) { console.error(`\n${fails.length} failed`); process.exit(1); }
