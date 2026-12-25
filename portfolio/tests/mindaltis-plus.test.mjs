// Mindaltis Plus: the prices are the ones the owner approved, a key opens only its own site, the page sells only where there is a way to pay.
import test from 'node:test';
import assert from 'node:assert/strict';
import cfg from '../sites/mindaltis/site.config.mjs';
import { route } from '../sites/mindaltis/render.mjs';
import { PAY, PLUS } from '../sites/mindaltis/pay/plans.mjs';
import { PLANS } from '../sites/mechanica/pay/plans.mjs';
const origin = `https://${cfg.host}`, assets = Object.fromEntries(['site.css', 'home.js', 'game.js', 'course.js', 'duo.js', 'progress.js', 'plus.js'].map((k) => [k, `/${k}`]));
const page = async (loc, p, pay) => (await route({ locales: cfg.locales, loc, L: (await import(`../sites/mindaltis/i18n/${loc}.mjs`)).default, assets, origin, adsense: null, adsterra: { native: 'n', b300: 'b', b728: '', b320: '' }, pay }, `/${loc}/${p}`)).html;
test('prices are the approved ones and do not clash with the plans of Mechanica', () => { assert.deepEqual(PLUS, { plus30: { usd: 4.99, kzt: 2500, days: 30 }, plus365: { usd: 14.99, kzt: 7500, days: 365 } }); for (const k of Object.keys(PLUS)) assert.ok(!(k in PLANS)); });
test('Russian sells through Kaspi, English waits for cards and keeps everything open', async () => { const ru = await page('ru', 'plus/'), en = await page('en', 'plus/'); assert.match(ru, /id="kaspi"/); assert.doesNotMatch(ru, /id="card"/); assert.doesNotMatch(en, /id="kaspi"|id="card"|id="key"/); assert.match(ru, /4,99/); assert.match(ru, /2\s500/); assert.match(en, /\$4\.99/); const on = (h) => JSON.parse(h.match(/id="mx-config">([\s\S]*?)<\/script>|<script[^>]*id="mx-config"[^>]*>([\s\S]*?)<\/script>/).slice(1).find(Boolean)).plus.on; assert.equal(on(await page('ru', 'iq/')), true); assert.equal(on(await page('en', 'iq/')), false); });
test('with cards on, English sells by card and both prices are offered', async () => { const h = await page('en', 'plus/', { ...PAY, ways: { card: true, kaspi: true } }); assert.match(h, /id="card"/); assert.match(h, /"price":4\.99/); assert.match(h, /"price":14\.99/); });
test('no ads on the price page; refunds, the seller and payment data are described', async () => { assert.ok(!(await page('ru', 'plus/')).includes('data-adx')); assert.match(await page('ru', 'terms/'), /id="refunds"/); assert.match(await page('ru', 'privacy/'), /id="payments"/); });
