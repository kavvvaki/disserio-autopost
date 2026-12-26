import test from 'node:test';
import assert from 'node:assert/strict';
import { withMitgo } from '../tools/partners.mjs';

test('the Mitgo tag is on the root and language homes only', () => {
  const h = '<head></head>';
  for (const p of ['/', '/en/', '/pt-br/']) assert.match(withMitgo(h, 'faunary.disserio.com', p), /mitgo-verification/);
  assert.equal(withMitgo(h, 'faunary.disserio.com', '/en/about/'), h);
  assert.equal(withMitgo(h, 'nadiroc.disserio.com', '/en/'), h);
});
import { readFileSync } from 'node:fs';
import { withShop, amazonUrl } from '../tools/partners.mjs';
test('the Amazon block: English content pages only, tagged, disclosed, sponsored', () => {
  const h = '<main></main><footer></footer>', out = withShop(h, 'stellary.disserio.com', '/en/planets/mars/');
  assert.equal((out.match(/tag=disserio-20/g) || []).length, 4); assert.equal((out.match(/rel="sponsored nofollow noopener"/g) || []).length, 4);
  assert.match(out, /As an Amazon Associate I earn from qualifying purchases\./); assert.ok(out.indexOf('class="shp"') < out.indexOf('<footer'));
  for (const p of ['/en/', '/ru/planets/mars/', '/en/privacy/', '/en/contact/', '/en/safety/']) assert.equal(withShop(h, 'mycora.disserio.com', p), h, p);
  assert.equal(withShop(h, 'pastimo.disserio.com', '/en/x/'), h); assert.match(amazonUrl('a b&c'), /k=a\+b%26c&tag=/);
  const S = JSON.parse(readFileSync(new URL('../tools/partners.json', import.meta.url))).shop;
  for (const [host, s] of Object.entries(S)) { assert.ok(s.items.length >= 6, host); for (const i of s.items) assert.ok(i.length === 3 && i.every(Boolean), `${host}: ${i}`); }
});
