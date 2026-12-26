// Locale engine: saved choice beats the browser, the browser beats the country, the country beats the default.
import test from 'node:test';
import assert from 'node:assert/strict';
import { pickLocale, rootScript, rememberScript, OFFER, COUNTRY_LANGS } from '../tools/locale.mjs';
const L = ['en', 'ru', 'kk', 'de', 'fr'];
test('order of preference', () => {
  assert.equal(pickLocale({ cookie: 'x=1; lang=fr', acceptLanguage: 'de', country: 'KZ' }, L), 'fr');
  assert.equal(pickLocale({ acceptLanguage: 'de-CH,de;q=0.9,en;q=0.5', country: 'KZ' }, L), 'de');
  assert.equal(pickLocale({ acceptLanguage: 'zh-CN', country: 'KZ' }, L), 'kk');
  assert.equal(pickLocale({ acceptLanguage: 'zh-CN', country: 'CN' }, L), 'en');
  assert.equal(pickLocale({ cookie: 'lang=xx', acceptLanguage: '', country: '' }, L), 'en');
});
test('Traditional Chinese goes to /tw/ where a site has it, else to the Simplified page', () => { assert.equal(pickLocale({ acceptLanguage: 'zh-TW,zh;q=0.9' }, ['en', 'zh', 'tw']), 'tw'); assert.equal(pickLocale({ acceptLanguage: 'zh-HK' }, ['en', 'zh']), 'zh'); assert.equal(pickLocale({ acceptLanguage: 'zh-CN' }, ['en', 'zh', 'tw']), 'zh'); assert.equal(pickLocale({ acceptLanguage: 'tl' }, ['en', 'fil']), 'fil'); });
test('country table and root script are valid', () => {
  assert.ok(Object.keys(COUNTRY_LANGS).length > 130);
  assert.doesNotThrow(() => new Function(rootScript(L)));
});

test('a page in a foreign language offers the visitor their own, once and without a redirect', () => {
  assert.equal(Object.keys(OFFER).length, 43); assert.doesNotThrow(() => new Function(rememberScript)); assert.doesNotMatch(rememberScript, /location\.(replace|assign|href\s*=)/);
  const run = (lang, langs, alts, cookie = '') => { const made = []; const el = () => ({ style: {}, setAttribute() {}, append() {}, remove() {} });
    const doc = { cookie, documentElement: { lang }, addEventListener() {}, querySelector: (q) => { const l = /hreflang="(\w+)"/.exec(q)[1]; return alts.includes(l) ? { href: `https://x.disserio.com/${l}/a/` } : null; }, createElement: (t) => { const e = el(); e.t = t; made.push(e); return e; }, body: { append() { made.shown = true; } } };
    new Function('document', 'navigator', 'localStorage', 'location', rememberScript)(doc, { languages: langs }, { getItem: () => null, setItem() {} }, { search: '', hash: '' }); return made.shown ? made.find((e) => e.t === 'a') : null; };
  assert.equal(run('en', ['ru-RU', 'en'], ['en', 'ru']).textContent, 'Открыть на русском'); assert.equal(run('en', ['ru-RU'], ['en', 'ru']).href, '/ru/a/');
  assert.equal(run('ru', ['ru-RU'], ['en', 'ru']), null); assert.equal(run('en', ['de'], ['en', 'ru']), null, 'no such page'); assert.equal(run('en', ['ru'], ['en', 'ru'], 'lang=en'), null, 'already chosen');
  assert.equal(run('de', ['nb-NO', 'de'], ['de', 'nb']), null, 'reads this language too');
});
