// Owner, 25.12.2026: the pop-up (Adsterra's own Social Bar) is on every site except disserio.com, paid sites included (this replaces the rule of 24.12).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { siteAds } from '../tools/siteads.mjs';
const dir = new URL('../sites/', import.meta.url), ids = readdirSync(dir).filter((d) => existsSync(new URL(`${d}/site.config.mjs`, dir)));
const NO_ADS = new Set(['textavera']); // the owner, 26.12.2026: no advertising on the text check
test('every site is wired for the pop-up', () => { for (const id of ids) { if (NO_ADS.has(id)) continue; const f = new URL(`${id}/render.mjs`, dir); if (existsSync(f)) assert.match(readFileSync(f, 'utf8'), /siteAds\(|adxBlock\(/, id); } });
test('a Social Bar key looks like a key', async () => { for (const id of ids) { const a = (await import(new URL(`${id}/site.config.mjs`, dir))).default.ads?.adsterra; if (a?.social) assert.match(a.social, /^[0-9a-f]{32}$/, id); } });
test('no two sites share a unit', async () => { const seen = {}; for (const id of ids) { const a = (await import(new URL(`${id}/site.config.mjs`, dir))).default.ads?.adsterra || {}; for (const k of new Set(Object.values(a))) { assert.equal(seen[k], undefined, `${id} and ${seen[k]}`); seen[k] = id; } } });
test('legal, contact, payment, report and safety pages stay free of ads', () => { const c = { ads: { adsterra: { native: '', social: 'a'.repeat(32) } } }; assert.ok(siteAds(c, 'en', '/en/').includes('data-adx')); for (const p of ['privacy', 'terms', 'contact', 'report', 'pay', 'safety']) assert.equal(siteAds(c, 'en', `/en/${p}/`), '', p); assert.equal(siteAds({ ads: {} }, 'en', '/en/'), ''); });
test('the export takes every ad off quiet pages, whatever the site renders', async () => {
  const { noAds, QUIET } = await import('../tools/siteads.mjs');
  for (const id of ids) { const cfg = (await import(new URL(`${id}/site.config.mjs`, dir))).default; if (!cfg.scripts) continue; const R = await import(new URL(`${id}/render.mjs`, dir)), L = (await import(new URL(`${id}/i18n/en.mjs`, dir))).default;
    for (const p of ['/en/privacy/', '/en/terms/', '/en/contact/']) { assert.ok(QUIET.test(p)); const r = await R.route({ locales: cfg.locales, loc: 'en', L, assets: {}, origin: 'https://x', built: '2026-12-25', adsense: cfg.ads?.adsense, adsterra: cfg.ads?.adsterra }, p); if (r.status) continue; const h = noAds(r.html); assert.ok(!/data-adx|adsbygoogle|bauval/.test(h), `${id} ${p}`); assert.ok(h.includes('</main>') && h.includes('</html>'), `${id} ${p}: page kept`); } }
});
