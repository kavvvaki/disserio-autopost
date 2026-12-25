// Owner, 25.12.2026: the large pop-up window is on every site except disserio.com, paid sites included (this replaces the rule of 24.12).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { siteAds } from '../tools/siteads.mjs';
const dir = new URL('../sites/', import.meta.url), ids = readdirSync(dir).filter((d) => existsSync(new URL(`${d}/site.config.mjs`, dir)));
test('every site is wired for the pop-up window', () => { for (const id of ids) { const f = new URL(`${id}/render.mjs`, dir); if (existsSync(f)) assert.match(readFileSync(f, 'utf8'), /siteAds\(|adxBlock\(/, id); } });
test('a site with Adsterra keys has the key of its window', async () => { for (const id of ids) { const a = (await import(new URL(`${id}/site.config.mjs`, dir))).default.ads?.adsterra; if (a?.b300) assert.match(a.pop || (a.social && a.b300) || '', /^[0-9a-f]{32}$/, id); } });
test('no two sites share a unit', async () => { const seen = {}; for (const id of ids) { const a = (await import(new URL(`${id}/site.config.mjs`, dir))).default.ads?.adsterra || {}; for (const k of new Set(Object.values(a))) { assert.equal(seen[k], undefined, `${id} and ${seen[k]}`); seen[k] = id; } } });
test('legal, contact, payment, report and safety pages stay free of ads', () => { const c = { ads: { adsterra: { native: '', pop: 'a'.repeat(32) } } }; assert.ok(siteAds(c, 'en', '/en/').includes('data-adx-sheet')); for (const p of ['privacy', 'terms', 'contact', 'report', 'pay', 'safety']) assert.equal(siteAds(c, 'en', `/en/${p}/`), '', p); assert.equal(siteAds({ ads: {} }, 'en', '/en/'), ''); });
