// GameNexus API on a real SQLite (node:sqlite stands in for the Durable Object storage): accounts, recovery codes,
// passkeys (a real P-256 key signs like an authenticator would), library sync, Tables, polls, posts, reports, Kaspi + admin.
import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { Api, respond, LIMITS } from '../sites/gamenexus/api/api.mjs';

const ORIGIN = 'https://gamenexus.disserio.com';
const sqlOf = (db) => ({ exec: (s, ...a) => { const st = db.prepare(s); const isRead = /^\s*(SELECT|PRAGMA)/i.test(s); const rows = isRead ? st.all(...a) : (st.run(...a), []); return { toArray: () => rows.map((r) => ({ ...r })) }; } });
function server(env = {}) {
  const db = new DatabaseSync(':memory:'); const sql = sqlOf(db); Api.migrate(sql);
  const jar = {};
  const call = async (who, method, path, body, headers = {}) => {
    const h = new Headers({ origin: ORIGIN, ...headers }); if (jar[who]) h.set('cookie', `gn_s=${jar[who]}`);
    const req = new Request(ORIGIN + path, { method, headers: h, body: body ? JSON.stringify(body) : undefined });
    const res = await respond(new Api(sql, env, ORIGIN), req, `ip-${who}`);
    const c = res.headers.get('set-cookie'); if (c) { const m = c.match(/gn_s=([^;]*)/); jar[who] = m[1] || null; }
    return { status: res.status, body: res.headers.get('content-type')?.includes('json') ? await res.json() : null, headers: res.headers };
  };
  return { call, db, sql };
}

test('register, login, wrong password, recovery code, logout', async () => {
  const { call } = server();
  let r = await call('a', 'POST', '/api/auth/register', { nick: 'ab', password: 'secret123' }); assert.equal(r.body.error, 'nick');
  r = await call('a', 'POST', '/api/auth/register', { nick: 'Alice_1', password: 'short' }); assert.equal(r.body.error, 'password');
  r = await call('a', 'POST', '/api/auth/register', { nick: 'Alice_1', password: 'secret123' }); assert.equal(r.status, 200); assert.equal(r.body.codes.length, 8);
  const codes = r.body.codes;
  r = await call('b', 'POST', '/api/auth/register', { nick: 'alice_1', password: 'secret123' }); assert.equal(r.body.error, 'nick_taken');
  r = await call('a', 'GET', '/api/me'); assert.equal(r.body.nick, 'Alice_1'); assert.equal(r.body.codes, 8);
  r = await call('c', 'POST', '/api/auth/login', { nick: 'Alice_1', password: 'nope-nope' }); assert.equal(r.status, 401);
  r = await call('c', 'POST', '/api/auth/login', { nick: 'alice_1', password: 'secret123' }); assert.equal(r.status, 200);
  r = await call('c', 'GET', '/api/me'); assert.equal(r.body.nick, 'Alice_1');
  r = await call('d', 'POST', '/api/auth/recover', { nick: 'Alice_1', code: codes[0].toUpperCase(), password: 'newsecret1' }); assert.equal(r.status, 200);
  r = await call('d', 'POST', '/api/auth/recover', { nick: 'Alice_1', code: codes[0], password: 'again12345' }); assert.equal(r.status, 401, 'a code works once');
  r = await call('c', 'GET', '/api/me'); assert.equal(r.body, null, 'recovery ends other sessions');
  r = await call('e', 'POST', '/api/auth/login', { nick: 'Alice_1', password: 'newsecret1' }); assert.equal(r.status, 200);
  r = await call('e', 'POST', '/api/auth/logout'); r = await call('e', 'GET', '/api/me'); assert.equal(r.body, null);
});

test('requests from another site are refused; brute force is slowed down', async () => {
  const { call } = server();
  let r = await call('a', 'POST', '/api/auth/register', { nick: 'Bob', password: 'secret123' }, { origin: 'https://evil.example' }); assert.equal(r.status, 403);
  await call('a', 'POST', '/api/auth/register', { nick: 'Bob', password: 'secret123' });
  let last; for (let i = 0; i < 12; i++) last = await call('x', 'POST', '/api/auth/login', { nick: 'Bob', password: `wrong${i}xx` });
  assert.equal(last.status, 429);
});

// Minimal CBOR writer for the fake authenticator.
const cborEnc = (v) => { const out = []; const head = (mt, n) => { if (n < 24) out.push((mt << 5) | n); else if (n < 256) out.push((mt << 5) | 24, n); else out.push((mt << 5) | 25, n >> 8, n & 255); };
  const w = (x) => { if (typeof x === 'number') { if (x >= 0) head(0, x); else head(1, -1 - x); } else if (typeof x === 'string') { const b = new TextEncoder().encode(x); head(3, b.length); out.push(...b); } else if (x instanceof Uint8Array) { head(2, x.length); out.push(...x); } else if (x instanceof Map) { head(5, x.size); for (const [k, val] of x) { w(k); w(val); } } };
  w(v); return new Uint8Array(out); };
const b64u = (b) => Buffer.from(b).toString('base64url');
const sha = async (d) => new Uint8Array(await crypto.subtle.digest('SHA-256', typeof d === 'string' ? new TextEncoder().encode(d) : d));
const rawToDer = (raw) => { const enc = (x) => { let i = 0; while (i < x.length - 1 && x[i] === 0) i++; x = x.slice(i); if (x[0] & 0x80) x = Uint8Array.of(0, ...x); return [0x02, x.length, ...x]; }; const r = enc(raw.slice(0, 32)); const s = enc(raw.slice(32)); return Uint8Array.of(0x30, r.length + s.length, ...r, ...s); };

test('passkey: add to an account, then sign in with it alone', async () => {
  const { call } = server();
  await call('a', 'POST', '/api/auth/register', { nick: 'Kira', password: 'secret123' });
  const keys = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
  const jwk = await crypto.subtle.exportKey('jwk', keys.publicKey);
  let o = await call('a', 'POST', '/api/passkey/options', { mode: 'register' }); assert.equal(o.body.publicKey.rp.id, 'gamenexus.disserio.com');
  const credId = crypto.getRandomValues(new Uint8Array(16));
  const cose = cborEnc(new Map([[1, 2], [3, -7], [-1, 1], [-2, Buffer.from(jwk.x, 'base64url')], [-3, Buffer.from(jwk.y, 'base64url')]]));
  const rpHash = await sha('gamenexus.disserio.com');
  const authData = Uint8Array.of(...rpHash, 0x45, 0, 0, 0, 0, ...new Uint8Array(16), 0, 16, ...credId, ...cose);
  const cdj = JSON.stringify({ type: 'webauthn.create', challenge: o.body.publicKey.challenge, origin: ORIGIN });
  let r = await call('a', 'POST', '/api/passkey/register', { challengeId: o.body.id, clientDataJSON: b64u(new TextEncoder().encode(cdj)), attestationObject: b64u(cborEnc(new Map([['fmt', 'none'], ['attStmt', new Map()], ['authData', authData]]))) });
  assert.equal(r.status, 200, JSON.stringify(r.body));
  o = await call('z', 'POST', '/api/passkey/options', {});
  const ad = Uint8Array.of(...rpHash, 0x05, 0, 0, 0, 1);
  const cd = new TextEncoder().encode(JSON.stringify({ type: 'webauthn.get', challenge: o.body.publicKey.challenge, origin: ORIGIN }));
  const sig = new Uint8Array(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, keys.privateKey, Uint8Array.of(...ad, ...(await sha(cd)))));
  r = await call('z', 'POST', '/api/passkey/login', { challengeId: o.body.id, id: b64u(credId), clientDataJSON: b64u(cd), authenticatorData: b64u(ad), signature: b64u(rawToDer(sig)) });
  assert.equal(r.status, 200, JSON.stringify(r.body));
  r = await call('z', 'GET', '/api/me'); assert.equal(r.body.nick, 'Kira'); assert.equal(r.body.passkeys.length, 1);
  r = await call('y', 'POST', '/api/passkey/login', { challengeId: o.body.id, id: b64u(credId), clientDataJSON: b64u(cd), authenticatorData: b64u(ad), signature: b64u(rawToDer(sig)) });
  assert.equal(r.status, 400, 'a challenge is used once');
});

test('library sync, Tables, shared libraries, polls, threads, moderation, limits', async () => {
  const { call } = server({ ADMIN_TOKEN: 'adm-token-for-tests-only' });
  for (const n of ['Ann', 'Ben', 'Cat', 'Dan']) await call(n, 'POST', '/api/auth/register', { nick: n, password: 'secret123' });
  let r = await call('Ann', 'PUT', '/api/library', { list: { Q1: 'want', Q2: 'done', bad: 'want', Q3: 'nonsense' } }); assert.deepEqual(r.body.library, { Q1: 'want', Q2: 'done' });
  await call('Ben', 'PUT', '/api/library', { list: { Q1: 'playing' } });
  r = await call('Ann', 'POST', '/api/tables', { name: 'Пятничный стол', about: 'кооп по пятницам' }); assert.equal(r.status, 200); const { id, code } = r.body;
  r = await call('Ben', 'GET', `/api/tables/${id}`); assert.equal(r.status, 403);
  r = await call('Ben', 'POST', '/api/tables/join', { code }); assert.equal(r.body.id, id);
  await call('Cat', 'POST', '/api/tables/join', { code });
  r = await call('Ben', 'GET', `/api/tables/${id}`); assert.equal(r.body.members.length, 3); assert.equal(r.body.libraries.Ann.Q1, 'want'); assert.equal(r.body.libraries.Ben.Q1, 'playing');
  r = await call('Ben', 'POST', `/api/tables/${id}/polls`, { kind: 'game', title: 'Во что?', options: ['Q1', 'Q2', 'xx'] }); assert.equal(r.status, 200);
  r = await call('Ben', 'POST', `/api/tables/${id}/polls`, { kind: 'game', title: 'один вариант', options: ['Q1'] }); assert.equal(r.body.error, 'options');
  r = await call('Ann', 'GET', `/api/tables/${id}`); const poll = r.body.polls[0]; assert.deepEqual(poll.options, ['Q1', 'Q2']);
  await call('Ann', 'POST', `/api/polls/${poll.id}/vote`, { opt: 0 }); await call('Ann', 'POST', `/api/polls/${poll.id}/vote`, { opt: 1 });
  await call('Cat', 'POST', `/api/polls/${poll.id}/vote`, { opt: 1 });
  r = await call('Ann', 'GET', `/api/tables/${id}`); assert.equal(r.body.polls[0].votes.length, 2, 'game poll: one vote per person');
  const t1 = Date.now() + 864e5, t2 = t1 + 36e5;
  await call('Ann', 'POST', `/api/tables/${id}/polls`, { kind: 'time', title: 'Когда?', options: [t1, t2] });
  r = await call('Ann', 'GET', `/api/tables/${id}`); const tp = r.body.polls[0]; assert.equal(tp.kind, 'time');
  await call('Ben', 'POST', `/api/polls/${tp.id}/vote`, { opt: 0 }); await call('Ben', 'POST', `/api/polls/${tp.id}/vote`, { opt: 1 });
  r = await call('Ann', 'GET', `/api/tables/${id}`); assert.equal(r.body.polls[0].votes.length, 2, 'time poll: several slots per person');
  r = await call('Cat', 'POST', `/api/tables/${id}/threads`, { title: 'Тактика', game: 'Q1', text: 'Привет <b>всем</b>' }); const tid = r.body.id;
  r = await call('Ben', 'GET', `/api/threads/${tid}`); assert.equal(r.body.posts[0].text, 'Привет <b>всем</b>', 'stored as plain text, shown with textContent');
  r = await call('Dan', 'GET', `/api/threads/${tid}`); assert.equal(r.status, 403, 'outsiders cannot read');
  await new Promise((s) => setTimeout(s, 4100));
  r = await call('Ben', 'POST', `/api/threads/${tid}/posts`, { text: 'спам' }); assert.equal(r.status, 200);
  r = await call('Ben', 'POST', `/api/threads/${tid}/posts`, { text: 'ещё' }); assert.equal(r.status, 429, 'one post per few seconds');
  r = await call('Ben', 'GET', `/api/threads/${tid}`); const spam = r.body.posts.find((p) => p.text === 'спам');
  r = await call('Cat', 'POST', `/api/posts/${spam.id}/hide`); assert.equal(r.status, 403, 'only the author or the table owner hides');
  r = await call('Ann', 'POST', `/api/posts/${spam.id}/hide`); assert.equal(r.status, 200);
  r = await call('Ben', 'GET', `/api/threads/${tid}`); assert.ok(!r.body.posts.some((p) => p.text === 'спам'));
  r = await call('Cat', 'POST', '/api/report', { kind: 'thread', id: tid, reason: 'flood' }); assert.equal(r.status, 200);
  r = await call('Ben', 'POST', `/api/tables/${id}/kick`, { nick: 'Cat' }); assert.equal(r.status, 403);
  r = await call('Ann', 'POST', `/api/tables/${id}/kick`, { nick: 'Cat' }); r = await call('Cat', 'GET', `/api/tables/${id}`); assert.equal(r.status, 403);
  for (let i = 0; i < LIMITS.free.tables - 1; i++) await call('Ann', 'POST', '/api/tables', { name: `Стол ${i}` });
  r = await call('Ann', 'POST', '/api/tables', { name: 'лишний' }); assert.equal(r.status, 402, 'free limit on tables');
  r = await call('Ben', 'POST', '/api/pay/kaspi', { note: 'Бен, 1490' }); assert.equal(r.status, 200);
  r = await call('Ann', 'POST', '/api/admin/overview', {}); assert.equal(r.status, 401);
  r = await call('Ann', 'POST', '/api/admin/overview', {}, { authorization: 'Bearer adm-token-for-tests-only' }); assert.ok(r.body.claims, JSON.stringify(r.body)); assert.equal(r.body.claims.length, 1); assert.equal(r.body.reports.length, 1);
  await call('Ann', 'POST', '/api/admin/claim', { id: r.body.claims[0].id, ok: true }, { authorization: 'Bearer adm-token-for-tests-only' });
  r = await call('Ben', 'GET', '/api/me'); assert.equal(r.body.pro, true);
  r = await call('Ann', 'GET', '/api/config'); assert.equal(r.body.kaspi, 'https://pay.kaspi.kz/pay/e9ekrftl'); assert.equal(r.body.google, false); assert.equal(r.body.paddle, false);
});

test('Steam sign-in: Steam must confirm the answer; new account, then link; owner nick opens admin', async () => {
  const { call } = server(); const real = globalThis.fetch; let valid = true;
  globalThis.fetch = async (url, o) => {
    if (String(url).startsWith('https://steamcommunity.com/openid/login')) { assert.equal(new URLSearchParams(o.body).get('openid.mode'), 'check_authentication'); return new Response(`ns:http://specs.openid.net/auth/2.0\nis_valid:${valid}\n`); }
    if (String(url).includes('?xml=1')) return new Response('<profile><steamID><![CDATA[Gordon Freeman]]></steamID></profile>');
    throw new Error('unexpected ' + url);
  };
  try {
    let r = await call('s', 'GET', '/api/auth/steam?back=/ru/tables/'); assert.equal(r.status, 302);
    const loc = new URL(r.headers.get('location')); assert.equal(loc.origin, 'https://steamcommunity.com');
    const ret = loc.searchParams.get('openid.return_to'); const id = 'https://steamcommunity.com/openid/id/76561197960287930';
    const q = new URLSearchParams({ 'openid.ns': 'http://specs.openid.net/auth/2.0', 'openid.mode': 'id_res', 'openid.op_endpoint': 'https://steamcommunity.com/openid/login', 'openid.claimed_id': id, 'openid.identity': id, 'openid.return_to': ret, 'openid.response_nonce': 'n', 'openid.assoc_handle': 'h', 'openid.signed': 'x', 'openid.sig': 'y' });
    // a forged answer (Steam says not valid) goes back to the account page with a message
    valid = false; const st = new URL(ret).searchParams.get('st');
    r = await call('s', 'GET', `${new URL(ret).pathname}?st=${st}&${q}`); assert.equal(r.status, 302); assert.match(r.headers.get('location'), /account\/\?err=/);
    r = await call('s', 'GET', '/api/auth/steam?back=/ru/tables/'); const ret2 = new URL(r.headers.get('location')).searchParams.get('openid.return_to'); q.set('openid.return_to', ret2); valid = true;
    r = await call('s', 'GET', `${new URL(ret2).pathname}${new URL(ret2).search}&${q}`); assert.equal(r.status, 302); assert.equal(r.headers.get('location'), '/ru/tables/');
    r = await call('s', 'GET', '/api/me'); assert.equal(r.body.nick, 'GordonFreeman'); assert.equal(r.body.links[0].provider, 'steam'); assert.equal(r.body.admin, false);
    r = await call('s', 'POST', '/api/admin/overview', {}); assert.equal(r.status, 401);
    // the owner's nick opens the owner page without any token
    await call('o', 'POST', '/api/auth/register', { nick: 'kavvvaki', password: 'secret123' });
    r = await call('o', 'GET', '/api/me'); assert.equal(r.body.admin, true);
    r = await call('o', 'POST', '/api/admin/overview', {}); assert.equal(r.status, 200); assert.ok(r.body.users >= 2);
  } finally { globalThis.fetch = real; }
});

test('after sign-in only a page of this site can be opened', async () => {
  const { sql } = server(); const api = new Api(sql, {}, ORIGIN);
  for (const [n, back, to] of [[1, '/ru/tables/', '/ru/tables/'], [2, '//evil.example', '/'], [3, '/\\\\evil.example', '/'], [4, 'https://evil.example', '/'], [5, 'javascript:alert(1)', '/'], [6, '/en/account/?a=1', '/en/account/?a=1']]) {
    const r = await api.linked('steam', `7656119800000000${n}`, `P${n}`, null, back); assert.equal(r.redirect, to, back);
  }
});

test('price targets: synced, checked and kept to the limit of the plan', async () => {
  const { call, db } = server(); await call('W', 'POST', '/api/auth/register', { nick: 'Wendy', password: 'secret123' });
  assert.equal((await call('nobody', 'PUT', '/api/watch', { items: [] })).status, 401);
  const it = (n) => ({ st: n, id: `Q${n}`, r: 'kz', to: 1000 + n });
  let r = await call('W', 'PUT', '/api/watch', { items: [it(1), it(2), { st: 'x', id: 'Q1', r: 'kz', to: 5 }, { st: 5, id: '<b>', r: 'kz', to: 5 }, { st: 6, id: 'Q6', r: 'zzz', to: 5 }] }); assert.deepEqual(r.body.items.map((x) => x.st).sort(), [1, 2]);
  r = await call('W', 'PUT', '/api/watch', { items: [], removed: [1] }); assert.deepEqual(r.body.items, [it(2)]);
  r = await call('W', 'PUT', '/api/watch', { items: Array.from({ length: 30 }, (_, i) => it(i + 10)) }); assert.equal(r.body.items.length, LIMITS.free.watch); assert.equal(db.prepare('SELECT count(*) n FROM watch').get().n, LIMITS.free.watch);
});

test('Paddle: a signed notice opens Pro once, a forged or foreign one never, a lost buyer is reported', async () => {
  const { createHmac } = await import('node:crypto'), { PAY } = await import('../sites/gamenexus/pay/plans.mjs'), said = [], { call, db } = server({ PADDLE_SECRET: 'pd', TELL: async (t) => said.push(t) });
  await call('p', 'POST', '/api/auth/register', { nick: 'Payer', password: 'secret123' }); let r = await call('p', 'GET', '/api/config'); assert.equal(r.body.paddle, true); assert.ok(r.body.paddleClient.startsWith('live_'));
  const hook = (id, nick, { secret = 'pd', price = PAY.paddle.pro, ts = Math.floor(Date.now() / 1000), type = 'transaction.completed' } = {}) => { const b = { event_type: type, data: { id, items: [{ price: { id: price } }], custom_data: { nick }, details: { totals: { total: '299' } }, currency_code: 'USD' } }; return call('hook', 'POST', '/api/pay/paddle', b, { 'paddle-signature': `ts=${ts};h1=${createHmac('sha256', secret).update(`${ts}:${JSON.stringify(b)}`).digest('hex')}` }); };
  const pro = async () => (await call('p', 'GET', '/api/me')).body;
  assert.equal((await hook('t1', 'Payer', { secret: 'no' })).status, 401); assert.equal((await hook('t1', 'Payer', { ts: 1000 })).status, 401); await hook('t1', 'Payer', { price: 'pri_other' }); await hook('t1', 'Payer', { type: 'transaction.created' }); assert.equal((await pro()).pro, false);
  assert.equal((await hook('t1', 'Payer')).status, 200); const until = (await pro()).until; assert.equal((await pro()).pro, true); assert.equal((await hook('t1', 'Payer')).status, 200); assert.equal((await pro()).until, until, 'the same payment counts once'); assert.equal(said.length, 1); assert.match(said[0], /2\.99 USD/);
  assert.equal((await hook('t2', 'Nobody')).status, 422); assert.equal(said.length, 2); assert.equal(db.prepare('SELECT COUNT(*) n FROM payments').get().n, 1);
  await call('p', 'POST', '/api/pay/kaspi', { note: 'Имя, телефон' }); assert.equal(said.length, 3); assert.ok(!said[2].includes('телефон'), 'no personal data in the message');
});
