import test from 'node:test';
import assert from 'node:assert/strict';
import { withMitgo } from '../tools/partners.mjs';

test('the Mitgo tag is on the root and language homes only', () => {
  const h = '<head></head>';
  for (const p of ['/', '/en/', '/pt-br/']) assert.match(withMitgo(h, 'faunary.disserio.com', p), /mitgo-verification/);
  assert.equal(withMitgo(h, 'faunary.disserio.com', '/en/about/'), h);
  assert.equal(withMitgo(h, 'nadiroc.disserio.com', '/en/'), h);
});
