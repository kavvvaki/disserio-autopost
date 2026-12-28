// Mechanica workshop, worksheets and payments: files are valid solids, answers are right, nobody gets a key without a real payment.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as G from '../sites/mechanica/sim/gears.mjs';
import { TASKS, sheet } from '../sites/mechanica/sim/tasks.mjs';
import { makeKey, readKey } from '../sites/mechanica/pay/key.mjs';
import worker, { sorted } from '../sites/mechanica/pay/worker.mjs';
import { PLANS, PAY } from '../sites/mechanica/pay/plans.mjs';
import crypto from 'node:crypto';

test('gear meshes are closed, face outwards and have the right volume', () => {
  const key = (p) => p.map((x) => Math.round(x * 1e5)).join(); const al = 20 * Math.PI / 180;
  for (const [g, w, s, h] of [[G.gear(16, 2, al, 0.1), 8, 0, 5], [G.gear(8, 2, al, 0.1), 5, 1, 3], [G.gear(40, 1, al), 6, 2, 12], [G.gear(17, 3, al), 10, 0, 0], [G.gear(6, 4, 25 * Math.PI / 180), 4, 0, 4], [G.ring(60, 2, al, 0.1), 8, 0, 0], [G.ring(28, 1.5, al), 8, 0, 0]]) {
    const T = G.mesh(g, w, s, h), E = new Map(); for (const t of T) for (let i = 0; i < 3; i++) { const a = key(t[i]), b = key(t[(i + 1) % 3]); assert.notEqual(a, b, `degenerate edge z=${g.z}`); const k = `${a}|${b}`; assert.ok(!E.has(k), `edge used twice z=${g.z}`); E.set(k, 1); } for (const k of E.keys()) assert.ok(E.has(k.split('|').reverse().join('|')), `open edge z=${g.z}`);
    const want = Math.abs(G.area(G.outline(g))), hole = h ? Math.abs(G.area(G.holeLine(s, h, 3600))) : 0, flat = g.inner ? Math.PI * g.rim ** 2 - want : want - hole; const v = G.volume(T); assert.ok(Math.abs(v / (flat * w) - 1) < 0.004, `z=${g.z} volume ${v} against ${flat * w}`); assert.equal(G.stl(T).length, 84 + 50 * T.length);
  }
});
test('gears in every set touch but never cut into each other', () => {
  const inside = (P, x, y) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [a, b] = P[i], [d, e] = P[j]; if ((b > y) !== (e > y) && x < (d - a) * (y - b) / (e - b) + a) c = !c; } return c; };
  for (const q of [{ play: 0 }, { z1: 8, z2: 30, play: 0 }, { angle: 14.5, z1: 12, z2: 12, play: 0 }, { angle: 25, z1: 9, z2: 60, play: 0 }, { kind: 1, z1: 16, z2: 48, play: 0 }, { kind: 2, z1: 18, z2: 18, n: 4, play: 0 }]) { const d = G.design(q); assert.ok(!d.stop, JSON.stringify([q, d.bad])); assert.ok(d.contact > 1, `${JSON.stringify(q)} contact ${d.contact}`);
    for (const t of [0, 0.05, 0.13, 0.21, 0.3]) { const L = G.place(d, t).map(([i, x, y, r]) => [d.gears[i], G.outline(d.gears[i], r).map(([a, b]) => [a + x, b + y]), x, y]); let near = Infinity;
      for (const A of L) for (const B of L) if (A !== B && !A[0].inner) { const R = B[0].inner ? null : B[0]; for (const [x, y] of A[1]) { const ix = inside(B[1], x, y), deep = R ? ix : !ix; if (!deep) continue; const e = Math.min(...B[1].map(([a, b], i) => { const [c, f] = B[1][(i + 1) % B[1].length], l = (c - a) ** 2 + (f - b) ** 2, u = Math.max(0, Math.min(1, ((x - a) * (c - a) + (y - b) * (f - b)) / l)); return Math.hypot(a + u * (c - a) - x, b + u * (f - b) - y); })); near = Math.min(near, -e); assert.ok(e < 0.02 * d.p.m, `${JSON.stringify(q)} t=${t} overlap ${e}`); } } }
  }
  assert.ok(G.design({ kind: 2, z1: 20, z2: 18, n: 3 }).bad.includes('fit')); assert.ok(G.design({ z1: 10 }).bad.includes('thin')); assert.ok(G.design({ z1: 8, m: 1, hole: 6 }).stop); assert.ok(G.design({ kind: 1, z1: 30, z2: 36 }).bad.includes('clash'));
});
test('DXF, SVG and ZIP are well formed', async () => {
  const L = G.lines(G.gear(12, 2, 0.35), 0, 4), d = G.dxf(L); assert.equal((d.match(/\r\nPOLYLINE/g) || []).length, 2); assert.equal(d.split('\r\n').length % 2, 0, 'code and value pairs'); assert.ok(d.endsWith('EOF')); assert.match(G.svg(L), /^<svg[^>]+mm"/);
  const z = Buffer.from(G.zip([['a.txt', 'hello'], ['b.stl', new Uint8Array([1, 2, 3])]])); assert.equal(z.readUInt32LE(0), 0x04034b50); const { crc32 } = await import('node:zlib'); assert.equal(z.readUInt32LE(14), crc32('hello')); assert.equal(z.readUInt16LE(z.length - 12), 2);
});
test('worksheets: a seed repeats, variants differ, answers are finite and positive', () => {
  const m = [...new Set(Object.values(TASKS).map((t) => t[0]))]; assert.equal(m.length, 6); assert.deepEqual(sheet(7, 1, m, 6), sheet(7, 1, m, 6)); assert.notDeepEqual(sheet(7, 1, m, 6), sheet(7, 2, m, 6)); assert.deepEqual(sheet(7, 1, m, 6).map((x) => x.id), sheet(7, 2, m, 6).map((x) => x.id));
  for (let i = 0; i < 200; i++) for (const x of sheet(i, 1, m, 13)) assert.ok(Number.isFinite(x.a) && x.a > 0, x.id); const [, , f] = TASKS.swept; assert.ok(Math.abs(f({ b: 86, s: 86 }) - 499.6) < 0.1); assert.equal(TASKS.sun[2]({ s: 24, r: 84 }), 4.5); assert.equal(TASKS.hertz[2]({ m: 8, n: 3000 }), 200);
});

const pair = crypto.generateKeyPairSync('ec', { namedCurve: 'P-256' }), priv = pair.privateKey.export({ format: 'jwk' }), pub = pair.publicKey.export({ format: 'jwk' });
const O = 'a'.repeat(32), NOW = Date.UTC(2027, 0, 1), kv = () => { const m = new Map(); return { get: async (k) => m.get(k) ?? null, put: async (k, v) => { m.set(k, v); }, m }; };
const env = () => ({ ORDERS: kv(), SIGN_KEY: JSON.stringify(priv), PADDLE_SECRET: 'ps', PADDLE_PRICES: '{"year":"pri_y"}', ROBO_LOGIN: 'shop', ROBO_PASS1: 'p1', ROBO_PASS2: 'p2', NOW_API: 'na', NOW_IPN: 'ni' });
const call = (e, m, p, body, headers) => worker.fetch(new Request(`https://mechanica.disserio.com${p}`, { method: m, body, headers }), e, null, NOW); const sha = (t) => crypto.createHash('sha256').update(t).digest('hex'), mac = (h, k, t) => crypto.createHmac(h, k).update(t).digest('hex');
test('access keys: signed ones pass, edited, expired and foreign ones do not', async () => {
  const k = await makeKey({ plan: 'year', until: NOW + 1000, order: 'x' }, priv); assert.equal((await readKey(k, pub, NOW)).live, true); assert.equal((await readKey(k, pub, NOW + 2000)).live, false); const [a, d, s] = k.split('.'); const forged = Buffer.from(JSON.stringify({ p: 'year', e: 9e9, o: 'x' })).toString('base64url'); assert.equal(await readKey(`${a}.${forged}.${s}`, pub, NOW), null); assert.equal(await readKey('nonsense', pub, NOW), null); assert.equal(await readKey(k, crypto.generateKeyPairSync('ec', { namedCurve: 'P-256' }).publicKey.export({ format: 'jwk' }), NOW), null); assert.ok(d);
});
test('Paddle: only a signed, fresh, completed payment gives a key, once', async () => {
  const e = env(), b = JSON.stringify({ event_type: 'transaction.completed', data: { id: 'txn_1', currency_code: 'USD', custom_data: { order: O }, items: [{ price: { id: 'pri_y' } }], details: { totals: { total: '2900' } } } }), ts = NOW / 1000, h = { 'paddle-signature': `ts=${ts};h1=${mac('sha256', 'ps', `${ts}:${b}`)}` };
  assert.equal((await call(e, 'POST', '/pay/hook/paddle', b, { 'paddle-signature': `ts=${ts};h1=00` })).status, 401); assert.equal((await call(e, 'GET', `/pay/key?o=${O}`)).status, 202); const old = ts - 4000; assert.equal((await call(e, 'POST', '/pay/hook/paddle', b, { 'paddle-signature': `ts=${old};h1=${mac('sha256', 'ps', `${old}:${b}`)}` })).status, 401);
  assert.equal((await call(e, 'POST', '/pay/hook/paddle', b, h)).status, 200); const j = await (await call(e, 'GET', `/pay/key?o=${O}`)).json(), r = await readKey(j.key, pub, NOW); assert.equal(r.plan, 'year'); assert.equal(Math.round((r.until - NOW) / 864e5), PLANS.year.days + 3); assert.equal((await (await call(e, 'POST', '/pay/hook/paddle', b, h)).json()).repeat, true); assert.equal((await (await call(e, 'GET', `/pay/key?o=${O}`)).json()).until, j.until);
  const wrong = b.replace('pri_y', 'pri_other').replace('txn_1', 'txn_2'); assert.equal((await call(e, 'POST', '/pay/hook/paddle', wrong, { 'paddle-signature': `ts=${ts};h1=${mac('sha256', 'ps', `${ts}:${wrong}`)}` })).status, 400, 'an unknown price gives nothing');
});
test('Robokassa: redirect is signed; short sums and wrong signatures are refused', async () => {
  const e = env(), s = await call(e, 'GET', `/pay/start/kz?o=${O}&plan=month&l=kk`); assert.equal(s.status, 303); const q = new URL(s.headers.get('location')).searchParams; assert.equal(q.get('SignatureValue'), sha(`shop:${q.get('OutSum')}:${q.get('InvId')}:p1:Shp_lang=kk:Shp_order=${O}:Shp_plan=month`)); assert.ok(!s.headers.get('location').includes('p1'));
  const back = async (p) => (await call(e, 'GET', p)).headers.get('location'); assert.equal(await back(`/pay/back/kz?Shp_lang=kk&Shp_order=${O}`), `https://mechanica.disserio.com/kk/pricing/#order=${O}`); assert.equal(await back('/pay/back/kz?Shp_lang=//evil&Shp_order=x'), 'https://mechanica.disserio.com/en/pricing/'); assert.equal(await back(`/pay/fail/kz?Shp_lang=ru&Shp_order=${O}`), 'https://mechanica.disserio.com/ru/pricing/');
  const post = (sum, pass = 'p2', plan = 'month') => call(e, 'POST', '/pay/hook/kz', new URLSearchParams({ OutSum: sum, InvId: '77', Shp_lang: 'kk', Shp_order: O, Shp_plan: plan, SignatureValue: sha(`${sum}:77:${pass}:Shp_lang=kk:Shp_order=${O}:Shp_plan=${plan}`).toUpperCase() }).toString()); assert.equal((await post('2500.00', 'bad')).status, 401); assert.equal((await post('10.00')).status, 400); assert.equal((await post('2500.00', 'p2', 'year')).status, 400); assert.equal(await (await post('2500.00')).text(), 'OK77'); assert.ok(await readKey((await (await call(e, 'GET', `/pay/key?o=${O}`)).json()).key, pub, NOW));
});
test('NOWPayments: only a finished payment of the full price counts', async () => {
  const e = env(), p = (o) => { const b = { payment_id: 5, payment_status: 'finished', price_amount: 29, price_currency: 'usd', order_id: `${O}.year`, fee: { b: 1, a: 2 }, ...o }; return call(e, 'POST', '/pay/hook/crypto', JSON.stringify(b), { 'x-nowpayments-sig': mac('sha512', 'ni', JSON.stringify(sorted(b))) }); };
  assert.equal((await (await p({ payment_status: 'partially_paid' })).json()).skipped, 'partially_paid'); assert.equal((await p({ price_amount: 1 })).status, 400); assert.equal((await call(e, 'POST', '/pay/hook/crypto', '{}', { 'x-nowpayments-sig': 'x' })).status, 401); assert.equal(e.ORDERS.m.size, 0); assert.equal((await p()).status, 200); assert.equal(e.ORDERS.m.size, 2);
});
test('payments are off until the accounts exist: no provider answers without its secrets', async () => {
  const e = { ORDERS: kv() }; for (const [m, p] of [['POST', '/pay/hook/paddle'], ['POST', '/pay/hook/kz'], ['POST', '/pay/hook/crypto'], ['GET', `/pay/start/kz?o=${O}&plan=year`], ['GET', `/pay/start/crypto?o=${O}&plan=year`]]) assert.equal((await call(e, m, p, m === 'POST' ? '{}' : undefined)).status, 503, p); if (PAY.on) assert.ok(PAY.publicKey, 'switched on only with a public key'); assert.ok(!JSON.stringify(PAY).includes('"d"'));
});
test('every language has all texts and passes the translation rules', async () => {
  const { flat, build, faults, FIXED } = await import('../tools/mechanica/texts.mjs'), cfg = (await import('../sites/mechanica/site.config.mjs')).default, load = async (l) => (await import(`../sites/mechanica/i18n/${l}.mjs`)).default, en = await load('en'), E = flat(en); assert.deepEqual(build(en, E), JSON.parse(JSON.stringify(en)));
  for (const l of cfg.locales.filter((x) => x !== 'en')) { const T = flat(await load(l)); assert.deepEqual(Object.keys(T).sort(), Object.keys(E).sort(), l); if (l !== 'ru') for (const k in E) if (!(k in FIXED)) assert.deepEqual(faults(l, E[k], T[k]), [], `${l} ${k}`); for (const k in FIXED) assert.equal(T[k], FIXED[k], `${l} ${k}`); }
  assert.deepEqual(faults('de', 'Teeth: {a} of 12 gears', 'Zähne: {a} von 12 Rädern'), []); assert.ok(faults('de', 'Teeth: {a} of 12', 'Zähne: 12').includes('marks')); assert.ok(faults('de', 'costs 1,200 N', 'kostet 1.300 N').includes('numbers')); assert.ok(faults('ja', 'the piston moves down here', 'the piston moves').includes('script')); assert.deepEqual(faults('fa', 'the piston has 12 teeth', 'پیستون ۱۲ دندانه دارد'), []);
});
test('the paid plan is in the top menu and on the first page; the engine model names its papers', async () => {
  const R = await import('../sites/mechanica/render.mjs'), cfg = (await import('../sites/mechanica/site.config.mjs')).default, S = await import('../sites/mechanica/sections.mjs'), { PAY } = await import('../sites/mechanica/pay/plans.mjs');
  for (const loc of cfg.locales) { const L = (await import(`../sites/mechanica/i18n/${loc}.mjs`)).default, go = async (p, on = true) => (await R.route({ loc, L, origin: 'https://x', assets: {}, locales: cfg.locales, pay: { ...PAY, on } }, p)).html, h = await go(`/${loc}/`), m = await go(`/${loc}/how-we-calculate/`); assert.match(h.match(/<nav>.*?<\/nav>/s)[0], /pricing/, loc); assert.match(h, /class="sec offer"/); assert.doesNotMatch(h.match(/<section class="sec offer">.*?<\/section>/s)[0], /undefined|NaN/); assert.ok(S.SRC_H[loc], loc); assert.equal((m.match(/doi\.org/g) || []).length, 4, loc); assert.doesNotMatch(await go(`/${loc}/`, false), /class="sec offer"/); }
});
