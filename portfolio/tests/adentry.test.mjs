// The ad windows on entry in a page: marked, closable, never over the page's own clicks. Behaviour in a real browser: node tools/entry-check.mjs
import test from 'node:test'; import assert from 'node:assert/strict'; import vm from 'node:vm';
import { adEntry, entryScript } from '../tools/adentry.mjs'; import { finishAds } from '../tools/siteads.mjs';
const K = { b300: 'a'.repeat(32) }, page = '<html><body><main>x</main><aside data-adx=\'{}\'></aside></body></html>', cfg = { ads: { entry: true, adsterra: K } };
test('the script is valid in every language', () => { for (const l of ['en', 'ru', 'ar', 'ja']) new vm.Script(/<script>([\s\S]*)<\/script>$/.exec(adEntry(K, l))[1]); });
test('no own clicks and no reset of the network cookies', () => { for (const x of ['.click()', 'dispatchEvent', 'document.cookie', 'location', 'window.open']) assert.ok(!entryScript.includes(x), x); });
test('only on sites that ask for it, never on quiet pages', () => { assert.ok(finishAds(page, cfg, '/en/', 'en').includes('adx-win')); assert.ok(!finishAds(page, cfg, '/en/privacy/', 'en').includes('adx-win')); assert.ok(!finishAds(page, { ads: { adsterra: K } }, '/en/', 'en').includes('adx-win')); });
