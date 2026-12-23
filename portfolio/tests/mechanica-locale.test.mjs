// Mechanica locale order: saved choice, then the country's language (the browser picks if there are several), then English.
import test from 'node:test';
import assert from 'node:assert/strict';
import { COUNTRY_LANGS } from '../tools/locale.mjs';
import { pickLocale, rootScript } from '../tools/mechanica/locale-country.mjs';
const L = ['en', 'ru', 'kk', 'de', 'fr'];
test('order of preference', () => {
  assert.equal(pickLocale({ cookie: 'x=1; lang=fr', acceptLanguage: 'de', country: 'KZ' }, L), 'fr');
  assert.equal(pickLocale({ acceptLanguage: 'de-CH,de;q=0.9,en;q=0.5', country: 'KZ' }, L), 'kk', 'the country decides');
  assert.equal(pickLocale({ acceptLanguage: 'en-US,ru;q=0.8', country: 'KZ' }, L), 'ru', 'the browser picks among the languages of the country');
  assert.equal(pickLocale({ acceptLanguage: 'zh-CN', country: 'CN' }, L), 'en', 'no language of that country: English');
  assert.equal(pickLocale({ acceptLanguage: 'ru', country: 'JP' }, L), 'en');
  assert.equal(pickLocale({ acceptLanguage: 'de', country: 'XX' }, L), 'de', 'unknown country: the browser');
  assert.equal(pickLocale({ cookie: 'lang=xx', acceptLanguage: '', country: '' }, L), 'en');
});
test('country table and root script are valid', () => {
  assert.ok(Object.keys(COUNTRY_LANGS).length > 130);
  assert.doesNotThrow(() => new Function(rootScript(L)));
});
test('the page script chooses the same language as the server', async () => {
  for (const [country, languages, cookie] of [['KZ', ['de'], ''], ['KZ', ['en', 'ru'], ''], ['CN', ['zh'], ''], ['XX', ['de'], ''], ['CH', ['fr'], ''], ['KZ', ['kk'], 'lang=fr'], ['JP', ['ru'], '']]) {
    const got = await new Promise((ok) => new Function('location', 'document', 'navigator', 'fetch', 'setTimeout', rootScript(L))({ search: '', replace: ok }, { cookie }, { languages }, async () => ({ text: async () => `ip=1\nloc=${country}\n` }), () => 0));
    assert.equal(got, `/${pickLocale({ cookie, acceptLanguage: languages.join(), country }, L)}/`, country);
  }
});
