// Kaspi: a claim opens nothing; only the owner, with the password, opens access, once, for exactly the claim that was on the screen.
import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import vm from 'node:vm';
import worker from '../sites/mechanica/pay/worker.mjs';
import { readKey } from '../sites/mechanica/pay/key.mjs';
import { codeOf, TEXT, KASPI } from '../sites/mechanica/pay/kaspi.mjs';
import { ownerPage } from '../sites/mechanica/pay/owner.mjs';

const pair = crypto.generateKeyPairSync('ec', { namedCurve: 'P-256' }), pub = pair.publicKey.export({ format: 'jwk' }), O = '1234abcd'.repeat(4), NOW = Date.UTC(2027, 0, 1), PASS = 'длинный пароль 1';
const kv = () => { const m = new Map(); return { m, get: async (k) => m.get(k) ?? null, put: async (k, v) => { m.set(k, v); }, del: async (k) => { m.delete(k); }, list: async (p) => [...m].filter(([k]) => k.startsWith(p)) }; };
const env = (x) => ({ ORDERS: kv(), SIGN_KEY: JSON.stringify(pair.privateKey.export({ format: 'jwk' })), OWNER_PASS: PASS, ...x });
const call = (e, m, p, body, pass, now = NOW) => worker.fetch(new Request(`https://x${p}`, { method: m, body: body && JSON.stringify(body), headers: pass === undefined ? {} : { 'x-owner': encodeURIComponent(pass) } }), e, null, now);
const claim = (e, plan = 'month', o = O, now) => call(e, 'POST', '/pay/kaspi', { o, plan }, undefined, now), list = async (e, now) => (await (await call(e, 'GET', '/pay/owner/list', null, PASS, now)).json()).list;

test('claim, then the owner confirms', async () => {
  const e = env(); assert.equal((await claim(e)).status, 200); assert.equal((await call(e, 'GET', `/pay/key?o=${O}`)).status, 202, 'a claim opens nothing');
  const [x, ...more] = await list(e); assert.deepEqual([x.code, x.sum, more.length], [codeOf(O), 2500, 0]);
  assert.equal((await call(e, 'POST', '/pay/owner/confirm', { order: O, at: x.at }, PASS)).status, 200); const k = await (await call(e, 'GET', `/pay/key?o=${O}`)).json(), r = await readKey(k.key, pub, NOW); assert.equal(r.plan, 'month'); assert.ok(r.live);
  assert.equal((await list(e)).length, 0); assert.equal((await call(e, 'POST', '/pay/owner/confirm', { order: O, at: x.at }, PASS)).status, 409, 'not twice');
});
test('a plan changed after the owner looked is not confirmed', async () => { const e = env(); await claim(e); const [x] = await list(e); await claim(e, 'school', O, NOW + 5000); assert.equal((await call(e, 'POST', '/pay/owner/confirm', { order: O, at: x.at }, PASS)).status, 409); assert.equal((await list(e))[0].sum, 39500); });
test('refusing removes the claim and opens nothing', async () => { const e = env(); await claim(e); const [x] = await list(e); assert.equal((await call(e, 'POST', '/pay/owner/refuse', { order: O, at: x.at }, PASS)).status, 200); assert.equal((await call(e, 'GET', `/pay/key?o=${O}`)).status, 202); });
test('the owner page is closed without the right password', async () => {
  const e = env(); await claim(e); for (const p of [undefined, '', 'wrong']) assert.equal((await call(e, 'GET', '/pay/owner/list', null, p)).status, 401); for (let i = 0; i < 7; i++) await call(e, 'POST', '/pay/owner/confirm', { order: O, at: NOW }, 'x');
  assert.equal((await call(e, 'GET', '/pay/owner/list', null, PASS)).status, 429, 'ten misses close it for an hour'); assert.equal((await call(e, 'GET', '/pay/owner/list', null, PASS, NOW + 37e5)).status, 200);
  for (const p of [undefined, '', 'short']) assert.equal((await call(env({ OWNER_PASS: p }), 'GET', '/pay/owner/list', null, p ?? '')).status, 503);
});
test('bad and excessive claims are refused', async () => { const e = env(); for (const b of [{ o: 'x', plan: 'month' }, { o: O, plan: 'free' }, { o: O, plan: 'toString' }, {}]) assert.equal((await call(e, 'POST', '/pay/kaspi', b)).status, 400); for (let i = 0; i < 205; i++) await claim(e, 'month', i.toString(16).padStart(32, '0')); assert.equal(e.ORDERS.m.size, 200); assert.equal((await claim(e, 'month', O, NOW + 61 * 864e5)).status, 200, 'old claims make room'); });
test('codes, texts and the owner page', () => { assert.match(codeOf(O), /^M[2-9A-HJ-NP-Z]{6}$/); assert.notEqual(codeOf(O), codeOf('f'.repeat(32))); assert.deepEqual(Object.keys(TEXT.ru), Object.keys(TEXT.kk)); assert.match(KASPI, /^https:\/\/pay\.kaspi\.kz\/pay\/[a-z0-9]+$/); new vm.Script(ownerPage.match(/<script>([\s\S]*)<\/script>/)[1]); });
