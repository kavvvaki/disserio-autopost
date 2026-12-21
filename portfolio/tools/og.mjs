// OG cards (1200x630) per locale from the live hero. BASE=http://localhost:8787 HOST=planner.disserio.com node tools/og.mjs
import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';
const BASE = process.env.BASE || 'http://localhost:8787';
const host = process.env.HOST || 'planner.disserio.com';
const locs = (process.env.LOCALES || 'en,es,de,fr,pt,it,nl,pl,tr,ru,uk,kk,vi,id').split(',');
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
await mkdir(`dist/${host}/og`, { recursive: true });
for (const loc of locs) {
  await p.goto(`${BASE}/${loc}/`, { waitUntil: 'networkidle' });
  const css = host.startsWith('onomia') ? '.top .nav,.top .tools,.big-find,.stats,.day-note{display:none!important}.hero-grid{padding-top:70px;padding-bottom:40px;min-height:566px;align-items:center}.hero h1{font-size:84px}.lead{font-size:24px}.day-name{font-size:120px}'
    : host.startsWith('faunary') ? '.top .nav,.top .tools,.hero-search,.cta,.counter,.kicker{display:none!important}.hero{min-height:630px;padding-top:40px}.hero-grid{grid-template-columns:1fr 1fr}.hero h1{font-size:72px}.hero .lead{font-size:20px}.fan{height:520px}.fan .card{--w:230px;margin:-161px 0 0 -115px}'
    : '.top .nav,.top .tools,.fit-card,.stats,.cta-row{display:none!important}.hero{min-height:630px;padding-top:70px}.hero h1{font-size:64px}.hero-art{width:640px;top:40px;right:-30px}';
  await p.addStyleTag({ content: css });
  await p.waitForTimeout(300);
  await p.screenshot({ path: `dist/${host}/og/${loc}.png` });
}
await b.close(); console.log(`og: ${locs.length} cards`);
