// With payments open, a paid key removes every ad; without payments the pages stay exactly as they were.
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import * as R from '../sites/mechanica/render.mjs';
import cfg from '../sites/mechanica/site.config.mjs';
import { PAY } from '../sites/mechanica/pay/plans.mjs';
import { NO_ADS, paidCheck } from '../sites/mechanica/pay/noads.mjs';
import { TAX } from '../sites/mechanica/pay/tax.mjs';
import { LABEL } from '../tools/adx.mjs';
import { makeKey } from '../sites/mechanica/pay/key.mjs';

const L = (await import('../sites/mechanica/i18n/en.mjs')).default;
const page = (on, extra) => R.shell({ loc: 'en', L, origin: 'https://x', assets: {}, locales: cfg.locales, adsense: cfg.ads.adsense, adsterra: cfg.ads.adsterra, pay: { ...PAY, on } }, { title: 't', description: 'd', path: '/en/glossary/', f: (l) => `/${l}/glossary/`, body: '', ads: true, ...extra });
const run = (key, paid = null) => { const w = {}, cls = []; vm.runInNewContext(paidCheck.match(/<script>(.*?)<\/script>/)[1], { window: w, atob, JSON, Date, localStorage: { getItem: (k) => (k === 'mechanica.key' ? key : paid) }, document: { documentElement: { classList: { add: (c) => cls.push(c) } } } }); return [!!w.mcPaid, cls.length]; };

test('payments closed: no paid check on the page', () => { const h = page(false); assert.ok(!h.includes('mcPaid')); assert.ok(h.includes('adsbygoogle.js?client=')); assert.ok(h.includes('data-adx=')); });
test('payments open: the check comes first and gates both networks', () => {
  const h = page(true); assert.ok(h.indexOf('window.mcPaid=true') < h.indexOf('window.mcPaid||(function')); assert.match(h, /if\(!a\|\|navigator\.webdriver(\|\|window\.\w+)*\|\|window\.mcPaid\)return;/); assert.ok(!/<script async src="https:\/\/pagead2/.test(h));
});
test('only a live key hides ads', async () => {
  const k = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']), j = await crypto.subtle.exportKey('jwk', k.privateKey), key = (d) => makeKey({ plan: 'month', until: Date.now() + d, order: 'abcdef12' }, j);
  assert.deepEqual(run(await key(864e5)), [true, 1]); assert.deepEqual(run(await key(-864e5)), [false, 0]); assert.deepEqual(run(null, String(Date.now() - 1000)), [true, 1]); assert.deepEqual(run(null, String(Date.now() - 9e7)), [false, 0]); for (const x of [null, '', 'MC1.zz.', 'x']) assert.deepEqual(run(x), [false, 0]);
});
test('the promise is worded in all 40 languages', () => { assert.deepEqual(Object.keys(NO_ADS).sort(), Object.keys(LABEL).sort()); assert.deepEqual(Object.keys(TAX).sort(), Object.keys(LABEL).sort()); });
