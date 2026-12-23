// Locale engine: saved choice beats the browser, the browser beats the country, the country beats the default.
import test from 'node:test';
import assert from 'node:assert/strict';
import { pickLocale, rootScript, COUNTRY_LANGS } from '../tools/locale.mjs';
const L = ['en', 'ru', 'kk', 'de', 'fr'];
test('order of preference', () => {
  assert.equal(pickLocale({ cookie: 'x=1; lang=fr', acceptLanguage: 'de', country: 'KZ' }, L), 'fr');
  assert.equal(pickLocale({ acceptLanguage: 'de-CH,de;q=0.9,en;q=0.5', country: 'KZ' }, L), 'de');
  assert.equal(pickLocale({ acceptLanguage: 'zh-CN', country: 'KZ' }, L), 'kk');
  assert.equal(pickLocale({ acceptLanguage: 'zh-CN', country: 'CN' }, L), 'en');
  assert.equal(pickLocale({ cookie: 'lang=xx', acceptLanguage: '', country: '' }, L), 'en');
});
test('country table and root script are valid', () => {
  assert.ok(Object.keys(COUNTRY_LANGS).length > 130);
  assert.doesNotThrow(() => new Function(rootScript(L)));
});
