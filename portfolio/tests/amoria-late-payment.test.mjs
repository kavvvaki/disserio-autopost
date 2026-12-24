// A payment confirmed hours later still opens the full report on the buyer's next visit; a visitor who never paid costs no request.
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeKey } from '../sites/amoria/pay/key.mjs';

test('amoria: late confirmation gives the report on the next visit', async () => {
  const store = {}; globalThis.localStorage = { getItem: (k) => store[k] ?? null, setItem: (k, v) => { store[k] = v; } };
  const pair = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']), jwk = (k) => crypto.subtle.exportKey('jwk', k);
  const pay = { on: true, api: '/api/pay', publicKey: await jwk(pair.publicKey) }; let asked = 0, ready = false;
  const key = await makeKey({ plan: 'report', until: Date.now() + 864e5 * 3650, order: 'abcdef12' }, await jwk(pair.privateKey));
  globalThis.fetch = async () => { asked++; return ready ? new Response(JSON.stringify({ key })) : new Response('limit', { status: 429 }); };
  const { access, paying } = await import('../sites/amoria/app/paid.mjs');
  assert.equal(await access(pay), null); assert.equal(asked, 0); // never paid: no request
  paying(); assert.equal(await access(pay), null); assert.equal(asked, 1); // paid, not confirmed yet
  assert.equal(await access(pay), null); assert.equal(asked, 2); // still waiting on the next visit
  ready = true; assert.equal(await access(pay), key); assert.equal(asked, 3); // confirmed: key arrives by itself
  assert.equal(await access(pay), key); assert.equal(asked, 3); // stored, no more requests
});

test('amoria: payments off never call the server', async () => {
  const store = { 'am.paying': '1' }; globalThis.localStorage = { getItem: (k) => store[k] ?? null, setItem: (k, v) => { store[k] = v; } };
  let asked = 0; globalThis.fetch = async () => { asked++; return new Response('{}'); };
  const { access } = await import('../sites/amoria/app/paid.mjs');
  assert.equal(await access({ on: false, api: '/api/pay', publicKey: null }, true), null); assert.equal(asked, 0);
});
