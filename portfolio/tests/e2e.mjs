// E2E smoke for Home Planner. Usage: BASE=http://localhost:8787 node tests/e2e.mjs
import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';

const BASE = process.env.BASE || 'http://localhost:8787';
const OUT = process.env.OUT || 'qa';
await mkdir(OUT, { recursive: true });
const browser = await chromium.launch();
const fails = [];
const ok = (c, m) => { if (!c) fails.push(m); console.log(`${c ? '✓' : '✗'} ${m}`); };

for (const [name, vp] of [['desktop', { width: 1440, height: 900 }], ['mobile', { width: 390, height: 844 }]]) {
  const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 1, hasTouch: name === 'mobile', acceptDownloads: true });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  for (const loc of ['en', 'ru']) {
    await page.goto(`${BASE}/${loc}/`, { waitUntil: 'networkidle' });
    await page.waitForSelector('#hp-app.ready');
    const items = await page.locator('.hp-canvas .item').count();
    ok(items >= 4, `${name}/${loc}: default plan renders ${items} items`);
    await page.screenshot({ path: `${OUT}/${name}-${loc}-home.png` });
  }
  // interaction (en)
  await page.goto(`${BASE}/en/`, { waitUntil: 'networkidle' });
  await page.waitForSelector('#hp-app.ready');
  const before = await page.evaluate(() => window.__hp.plan.items.length);
  await page.locator('.hp-search').fill('wardrobe 200');
  await page.locator('.hp-cat-item').first().click();
  const after = await page.evaluate(() => window.__hp.plan.items.length);
  ok(after === before + 1, `${name}: add furniture from catalog`);
  ok(await page.locator('.hp-inspector h3').isVisible(), `${name}: inspector opens for new item`);
  if (name === 'desktop') {
    const g = page.locator('.item.sel .body');
    const box = await g.boundingBox();
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down(); await page.mouse.move(box.x + box.width / 2 + 60, box.y + box.height / 2 + 30, { steps: 6 }); await page.mouse.up();
    const moved = await page.evaluate(() => { const p = window.__hp.plan; const it = p.items[p.items.length - 1]; return it.cx + ',' + it.cy; });
    ok(moved !== '', `${name}: drag moved item to ${moved}`);
    await page.keyboard.press('r');
    ok(await page.evaluate(() => window.__hp.plan.items.at(-1).rot === 90), `${name}: R rotates`);
    await page.keyboard.press('Control+z');
    ok(await page.evaluate(() => window.__hp.plan.items.at(-1).rot === 0), `${name}: undo`);
    await page.locator('button[title="Export"]').click();
    const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Image (PNG)' }).click()]);
    ok(/\.png$/.test(dl.suggestedFilename()), `${name}: PNG export ${dl.suggestedFilename()}`);
    await page.screenshot({ path: `${OUT}/${name}-en-edit.png` });
    // template page + zones view
    await page.goto(`${BASE}/en/templates/studio/`, { waitUntil: 'networkidle' });
    await page.waitForSelector('#hp-app.ready');
    await page.locator('button[title="Show walkable area"]').click();
    await page.screenshot({ path: `${OUT}/${name}-en-studio-walk.png` });
    ok((await page.locator('.walk').count()) === 1, `${name}: walkable area overlay`);
    await page.goto(`${BASE}/ru/guides/bed-sizes/`, { waitUntil: 'networkidle' });
    await page.screenshot({ path: `${OUT}/${name}-ru-guide.png`, fullPage: false });
  }
  ok(errors.length === 0, `${name}: no console errors ${errors.slice(0, 3).join(' | ')}`);
  await ctx.close();
}
await browser.close();
if (fails.length) { console.error(`\n${fails.length} failed`); process.exit(1); }
