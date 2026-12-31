import test from 'node:test';
import assert from 'node:assert/strict';
import { TITLES, RELATED, familyLinks, withFamily } from '../tools/family.mjs';
test('every related site is known, has English and is not the site itself', () => {
  for (const [s, list] of Object.entries(RELATED)) { assert.equal(new Set(list).size, 5, s); for (const x of list) { assert.notEqual(x, s); assert.ok(TITLES[x]?.en, `${s} → ${x}`); } }
});
test('links use the page language when the target has it, English otherwise', () => {
  assert.match(familyLinks('faunary.disserio.com', 'ru'), /mycora\.disserio\.com\/ru\/"/);
  assert.ok(!TITLES.meridoa.vi); assert.match(familyLinks('faunary.disserio.com', 'vi'), /meridoa\.disserio\.com\/en\/" lang="en"/);
  assert.doesNotMatch(familyLinks('onomia.disserio.com', 'ar'), /nofollow|undefined/);
});
test('added once, inside the last footer; other hosts and pages without a footer are untouched', () => {
  const h = '<body><main></main><footer>x</footer></body>', a = withFamily(h, 'onomia.disserio.com', 'en');
  assert.match(a, /x<nav class="dsr-family"[\s\S]*<\/nav><\/footer><\/body>$/); assert.equal(withFamily(a, 'onomia.disserio.com', 'en'), a);
  assert.equal(withFamily(h, 'meridoa.disserio.com', 'en'), h); assert.equal(withFamily('<main></main>', 'onomia.disserio.com', 'en'), '<main></main>');
});
