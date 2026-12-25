// A payment confirmed hours later still opens the tools on the buyer's next visit; a visitor who never paid costs no request.
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeKey } from '../sites/mechanica/pay/key.mjs';

test('late confirmation gives access on the next visit', async () => {
  const store = {}; globalThis.localStorage = { getItem: (k) => store[k] ?? null, setItem: (k, v) => { store[k] = v; } };
  const pair = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']), jwk = (k) => crypto.subtle.exportKey('jwk', k);
  const pay = { on: true, api: '/pay', publicKey: await jwk(pair.publicKey) }; let asked = 0, ready = false;
  const key = await makeKey({ plan: 'month', until: Date.now() + 864e5, order: 'abcdef12' }, await jwk(pair.privateKey));
  globalThis.fetch = async () => { asked++; return ready ? new Response(JSON.stringify({ key })) : new Response('limit', { status: 429 }); };
  const { access, paying } = await import('../sites/mechanica/app/pro.js');
  assert.equal((await access(pay)).ok, false); assert.equal(asked, 0);
  paying(); assert.equal((await access(pay)).ok, false); assert.equal(asked, 1);
  ready = true; assert.equal((await access(pay)).ok, true); assert.equal(asked, 2);
  assert.equal((await access(pay)).ok, true); assert.equal(asked, 2);
});
test('a completed card payment opens the tools at once, for a day, while the server is silent', async () => {
  const store = {}; globalThis.localStorage = { getItem: (k) => store[k] ?? null, setItem: (k, v) => { store[k] = v; } };
  const pair = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']), jwk = (k) => crypto.subtle.exportKey('jwk', k), pay = { on: true, api: '/pay', publicKey: await jwk(pair.publicKey) };
  globalThis.fetch = async () => new Response('limit', { status: 429 });
  const { access, paidNow, paying } = await import('../sites/mechanica/app/pro.js');
  paying(); assert.equal((await access(pay)).ok, false, 'leaving to pay is not a payment');
  paidNow(); assert.deepEqual(await access(pay), { ok: true, soon: true });
  store['mechanica.paid'] = String(Date.now() - 9e7); assert.equal((await access(pay)).ok, false, 'a day later only the key counts');
  const key = await makeKey({ plan: 'year', until: Date.now() + 864e5, order: 'abcdef12' }, await jwk(pair.privateKey)); globalThis.fetch = async () => new Response(JSON.stringify({ key }));
  const a = await access(pay); assert.equal(a.key, key); assert.equal(store['mechanica.paid'], '0');
});
