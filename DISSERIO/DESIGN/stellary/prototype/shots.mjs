// Captures the 12 review frames from the running prototype (python -m http.server 8790 in dist/).
import { chromium } from '../../../../portfolio/node_modules/playwright/index.mjs';
import { mkdirSync } from 'node:fs';
const OUT = new URL('./frames/', import.meta.url).pathname; mkdirSync(OUT, { recursive: true });
const D = [1440, 900], M = [390, 844];
const F = {
  '01-universe-desktop': ['state=universe', D], '02-overview-desktop': ['state=overview', D], '03-mars-desktop': ['state=planet&body=mars&rot=3.2', D],
  '04-saturn-desktop': ['state=planet&body=saturn&rot=1', D], '05-earth-desktop': ['state=planet&body=earth&rot=2.6', D], '06-mars-surface-desktop': ['state=planet&body=mars&surface=1&layer=places', D],
  '07-science-desktop': ['state=science', D], '08-sky-desktop': ['state=sky&con=Ori', D], '09-deep-desktop': ['state=deep&obj=M31', D],
  '10-universe-mobile': ['state=universe', M], '11-planet-mobile': ['state=planet&body=saturn&rot=1', M], '12-science-mobile': ['state=planet&body=jupiter&sci=1', M],
};
const only = process.argv.slice(2);
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
for (const [id, [q, [w, h]]] of Object.entries(F)) {
  if (only.length && !only.some((o) => id.startsWith(o))) continue;
  const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: w < 500 ? 2 : 1 }); const errs = [];
  p.on('pageerror', (e) => errs.push(String(e))); p.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
  await p.goto(`http://localhost:8790/?shot=1&frames=60&${q}`, { waitUntil: 'load' });
  await p.waitForFunction(() => document.body.dataset.ready === '1', null, { timeout: 240000 }).catch(() => errs.push('timeout'));
  await p.screenshot({ path: `${OUT}${id}.png`, timeout: 240000, type: 'png' });
  console.log(id, errs.length ? errs.slice(0, 3) : 'ok'); await p.close();
}
await b.close();
