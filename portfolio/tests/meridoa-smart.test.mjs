import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync, existsSync } from 'node:fs';
import { links } from '../sites/meridoa/engine/book.mjs';
import * as S from '../sites/meridoa/engine/smart.mjs';
const D = new URL('../sites/meridoa/data/', import.meta.url), J = (n) => JSON.parse(readFileSync(new URL(n, D)));
test('Paris, 10–16 May: the same rainy days as in the source', () => { const b = readFileSync(new URL('daily/paris.bin', D)), Y = S.years(S.open(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)), 4, 10, 7, 'mild'); assert.deepEqual(Y.map((y) => y.wet), [1, 4, 3, 3, 2, 2, 5, 2, 5, 4]); });
test('a New Year trip leaves out the year without data', () => { const z = new ArrayBuffer(S.N * 5); assert.equal(S.years(S.open(z), 11, 28, 7, 'mild').length, 9); });
test('sun: London at midsummer and the polar day in Tromsø', () => { const s = S.sun(51.5, -0.12, new Date(Date.UTC(2027, 5, 21))); assert.ok(Math.abs(s.up - 223) < 4 && Math.abs(s.down - 1221) < 4, JSON.stringify(s)); assert.equal(S.sun(69.65, 18.95, new Date(Date.UTC(2027, 5, 21))).polar, 'day'); });
test('time zones', () => { assert.equal(S.offset('Asia/Almaty', Date.UTC(2026, 6, 1)), 300); assert.equal(S.offset('Asia/Kolkata', Date.UTC(2026, 6, 1)), 330); assert.equal(S.offset('America/New_York', Date.UTC(2026, 0, 1)), -300); });
const p = (q, k, lat, lon, s = 50) => ({ q, k, lat, lon, s });
test('the view goes to sunset, the heat goes inside', () => { const d = [p('a', 'tower', 48.858, 2.294), p('b', 'park', 48.846, 2.337), p('c', 'museum', 48.861, 2.336), p('d', 'museum', 48.86, 2.327)], o = S.byLight(d, { down: 1200, hot: true }); assert.equal(o.at(-1).q, 'a'); assert.equal(o[0].q, 'b'); assert.equal(o.length, 4); });
test('rain: only roofs, nothing twice', () => { const all = [p('a', 'park', 1, 1), p('b', 'museum', 1.01, 1), p('c', 'gallery', 1.02, 1), p('d', 'temple', 1, 1.01), p('e', 'square', 1, 1)], r = S.rainy([all[0], all[1]], all, ['a', 'b', 'c'], 6); assert.ok(r.day.every((x) => S.INSIDE.has(x.k))); assert.ok(!r.day.some((x) => x.q === 'c')); assert.deepEqual(r.out.map((x) => x.q), ['a']); });
test('layover', () => { const x = S.layover({ land: 600, fly: 1080, road: 50 }); assert.deepEqual(x, { city: 695, back: 880, min: 185, ok: true }); assert.equal(S.layover({ land: 600, fly: 840, road: 50 }).ok, false); });
test('jet lag goes the short way round', () => { const e = S.jet(360); assert.ok(e.east && e.days === 6); assert.equal(e.out.at(-1).there, 1380); const w = S.jet(-300); assert.ok(!w.east && w.days === 4 && w.out.at(-1).there === 1380); assert.equal(S.jet(900).diff, -540); });
test('group link and honest losses', () => { const L = [{ a: 20, b: 28, dry: true, sea: false, cheap: false }, { a: -5, b: 5, dry: false, sea: true, cheap: true }]; assert.deepEqual(S.openPeople(S.packPeople(4, L)), { m: 4, L }); assert.equal(S.openPeople('99-1.2.3'), null); assert.equal(S.openPeople('x'), null); const c = { t: Array(12).fill(15), w: Array(12).fill(3), p: 0.9, s: 1 }; assert.deepEqual(S.gives(c, 0, L[1]).map((x) => x[0]), ['hot', 'sea', 'price']); });
test('breaks: holidays and weekends join, leave is counted', () => { const r = S.breaks(2027, ['01-01', '05-03'], 4); assert.ok(r.some((x) => x.from === '05-01' && x.to === '05-03' && x.off === 0) || r.some((x) => x.from <= '05-01' && x.to >= '05-03')); for (const x of r) assert.ok(x.off <= 4 && x.len > x.off); for (let i = 1; i < r.length; i++) assert.ok(r[i].from > r[i - 1].to); });
test('money', () => { assert.equal(S.money(0.5, 1, 40, 800).day, 80); assert.equal(S.money(0.5, 1, 40, 900, 100).days, 10); assert.equal(S.money(null, 1, 40, 9), null); });
test('chase: different places, plausible weather; blind is stable', { skip: !existsSync(new URL('calc.json', D)) }, () => { const K = J('calc.json'), C = J('cities.json').map((c) => ({ ...c, ...K[c.id] })), r = S.chase(C, { m: 0, stops: 6, weeks: 4 }); assert.equal(new Set(r.map((x) => x.c.id)).size, 6); assert.ok(r.every((x) => x.v > 45), r.map((x) => `${x.c.id} ${x.v}`).join()); const a = S.blind(C, { m: 4, want: 'mild', seed: 77 }); assert.equal(a.id, S.blind(C, { m: 4, want: 'mild', seed: 77 }).id); });
test('breaks: more leave gives a longer rest, never a shorter one', () => { const d = ['01-01', '05-03', '05-31', '07-05', '09-06', '11-25', '12-25'], long = (n) => Math.max(...S.breaks(2027, d, n, 'US', 12).map((x) => x.len)); assert.ok(long(0) < long(4) && long(4) < long(8), [0, 4, 8].map(long).join()); });
test('trip check: better dates are better, do not overlap and are not in the past', () => { const b = readFileSync(new URL('../sites/meridoa/data/daily/lisbon.bin', import.meta.url)), D = S.open(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)), today = Date.UTC(2027, 8, 20), W = S.windows(D, '2027-11-10', 7, 'mild', 60, today); assert.ok(W.top.length); for (const [i, x] of W.top.entries()) { assert.ok(x.v >= W.now + 5); assert.ok(Date.parse(x.day) > today); assert.ok(Math.abs(x.i) <= 60); for (const y of W.top.slice(i + 1)) assert.ok(Math.abs(x.i - y.i) >= 7); } assert.equal(S.windows(D, '2027-07-10', 7, 'mild', 60, today).top.every((x) => x.v >= S.chance(D, 6, 10, 7, 'mild') + 5), true); });
test('partner links carry the dates, the city and the partner number', () => { const L = links({ q: 'Paris', y: 'France', to: 'PAR' }, { day: '2027-01-28', n: 7, who: 2, from: 'ALA' }), u = (x) => new URL(new URL(x).searchParams.get('u')); assert.equal(u(L.fly).pathname, '/search/ALA2801PAR04022'); for (const k of ['fly', 'tickets', 'tours']) { const q = new URL(L[k]).searchParams; assert.equal(q.get('marker'), '829378'); assert.equal(q.get('trs'), '624541'); assert.ok(q.get('erid')); } const h = new URL(L.hotel).searchParams; assert.equal(h.get('ss'), 'Paris, France'); assert.equal(h.get('checkin'), '2027-01-28'); assert.equal(h.get('checkout'), '2027-02-04'); assert.equal(links({ q: 'Kyiv', to: '' }, {}).fly, null); assert.equal(u(links({ q: 'Paris', to: 'PAR' }, {}).fly).href, 'https://www.aviasales.com/'); assert.equal(u(links({ q: 'Paris', to: 'PAR' }, { day: '2027-01-28', n: 7 }).fly).search, '?params=2801PAR04022'); });

test('the trip estimate: rooms, days, people and flights add up; a country without a price level gets no figure', async () => {
  const { guess, total, pickFares, links } = await import('../sites/meridoa/engine/book.mjs');
  assert.deepEqual(guess(1), { night: 115, day: 70 }); assert.equal(guess(null), null); assert.ok(guess(0.5, 'low').night < guess(0.5).night && guess(0.5).night < guess(0.5, 'high').night);
  assert.deepEqual(total({ n: 7, who: 3, night: 100, day: 50, fly: 900 }), { rooms: 2, days: 8, hotel: 1400, food: 1200, fly: 900, all: 3500, each: 3500 / 3 });
  assert.deepEqual(pickFares([{ destination: 'MEX', price: 900.4, return_at: 'x', transfers: 1 }, { destination: 'MEX', price: 800, return_at: 'x', transfers: 2 }, { destination: 'XXX', price: 5, return_at: 'x' }, { destination: 'MEX', price: 10 }], new Set(['MEX'])), { MEX: [800, 2] });
  const p = links({ q: 'Mexico City', y: 'Mexico', to: 'MEX' }, { day: '2027-01-26', n: 7, who: 2, from: 'BKK' }).plain; assert.match(p.fly, /^https:\/\/www\.aviasales\.com\/search\/BKK2601MEX02022\?marker=829378&erid=/); assert.ok(!Object.values(p).some((u) => /tp\.media/.test(u)));
});

test('country facts after the comparison with a second source', async () => {
  const { fixFacts } = await import('../sites/meridoa/data/fix.mjs'), { plugs } = await import('../sites/meridoa/engine/gear.mjs'), { readFileSync } = await import('node:fs'), F = fixFacts(JSON.parse(readFileSync(new URL('../sites/meridoa/data/facts.json', import.meta.url)))), by = Object.fromEntries(Object.values(F.land).map((f) => [f.a2, f])), en = (a) => a.map((q) => F.words[q].n.en);
  assert.deepEqual(en(by.US.lang), ['English', 'Spanish']); assert.deepEqual(en(by.UY.lang), ['Spanish']); assert.deepEqual(en(by.OM.sos), ['9999']); assert.deepEqual(plugs(by.IL.plug), ['C', 'H']); assert.deepEqual(plugs(by.AE.plug), ['G']); assert.deepEqual(plugs(by.VN.plug), ['A', 'C', 'F']);
  for (const f of Object.values(F.land)) { assert.ok(f.lang.length, `${f.a2} language`); assert.ok(f.plug.length, `${f.a2} sockets`); assert.ok(f.sos.length && en(f.sos).every((n) => /^\d{2,5}$/.test(n)), `${f.a2} emergency`); }
});
test('Booking.com turns into a partner link as soon as the program is connected', async () => {
  const { links, tpOf } = await import('../sites/meridoa/engine/book.mjs'), c = { q: 'Lisbon', y: 'Portugal', to: 'LIS' }, w = { day: '2027-05-10', n: 7, who: 2 };
  assert.match(links(c, w).hotel, /^https:\/\/www\.booking\.com\//); const id = tpOf('https://tp.media/r?marker=829378&trs=624541&p=2076&u=x&campaign_id=84'); assert.deepEqual(id, [2076, 84]);
  const u = new URL(links(c, { ...w, on: { hotel: id } }).hotel); assert.equal(u.searchParams.get('p'), '2076'); assert.match(u.searchParams.get('u'), /booking\.com.*checkin=2027-05-10/); assert.match(links(c, { ...w, on: { hotel: id } }).plain.hotel, /^https:\/\/www\.booking\.com\//);
});

test('a transfer, a car and luggage storage are offered only while their programs are connected', async () => {
  const { links } = await import('../sites/meridoa/engine/book.mjs'), c = { q: 'Lisbon', y: 'Portugal', to: 'LIS' }; assert.equal(links(c).taxi, undefined);
  const L = links(c, { on: { kiwitaxi: [647, 1] } }), u = new URL(L.taxi); assert.equal(u.searchParams.get('p'), '647'); assert.equal(u.searchParams.get('marker'), '829378'); assert.equal(L.plain.taxi, 'https://kiwitaxi.com/'); assert.equal(L.car, undefined);
});

test('holiday names: the language of the page, the local name at home, never a wrong length', async () => {
  const { holName } = await import('../sites/meridoa/data/holnames.mjs'), x = ['05-01', 'Festa del Lavoro', "International Workers' Day"];
  assert.equal(holName('IT', x, 'ru'), 'День труда'); assert.equal(holName('IT', x, 'it'), 'Festa del Lavoro'); assert.equal(holName('IT', x, 'en'), "International Workers' Day"); assert.equal(holName('JP', ['11-23', '勤労感謝の日', 'Labour Thanksgiving Day'], 'ru'), 'Labour Thanksgiving Day');
});
test('Hong Kong and Macau have their own sockets, money and side of the road', async () => {
  const { fixFacts, OWNLAND } = await import('../sites/meridoa/data/fix.mjs'), { plugs } = await import('../sites/meridoa/engine/gear.mjs'), { readFileSync } = await import('node:fs'), F = fixFacts(JSON.parse(readFileSync(new URL('../sites/meridoa/data/facts.json', import.meta.url))));
  for (const a of ['HK', 'MO']) { const f = F.land[OWNLAND[a]]; assert.deepEqual(plugs(f.plug), ['G']); assert.equal(f.left, true); assert.ok(f.price[0] > 0); } assert.equal(F.words['M:HKD'].n.ru, 'гонконгский доллар');
});
test('the account joins two devices: nothing is lost and a removed place does not come back', async () => {
  globalThis.document ||= { querySelector: () => ({ textContent: '{"loc":"en","acct":{}}' }) }; globalThis.matchMedia ||= () => ({ matches: false }); globalThis.location ||= { hostname: 'x' };
  const { merge } = await import('../sites/meridoa/app/acct.js'), a = { been: [['rome', 5], ['paris', 9]], gone: { oslo: 7 }, trips: [{ id: 'rome', t: 'new', d: 9 }] }, b = { been: [['oslo', 3], ['lisbon', 4]], gone: { paris: 2 }, trips: [{ id: 'rome', t: 'old', d: 2 }, { id: 'lisbon', t: 'x' }] };
  const m = merge(a, b); assert.deepEqual(m.been.map((x) => x[0]), ['paris', 'rome', 'lisbon']); assert.deepEqual(m.trips.map((x) => x.t), ['new', 'x']); assert.deepEqual(merge(b, a).been, m.been); assert.deepEqual(merge(m, m), m);
});
test('hotels open at Trip.com by the number of the city and become a partner link when the program is connected', async () => {
  const { links, hotelOf } = await import('../sites/meridoa/engine/book.mjs'), c = { q: 'Bangkok', y: 'Thailand', to: 'BKK', tc: 359 }, w = { day: '2027-01-26', n: 7, who: 3 }, plain = 'https://www.trip.com/hotels/list?city=359&checkin=2027-01-26&checkout=2027-02-02&adult=3&crn=2';
  assert.equal(links(c, w).hotel, plain); assert.equal(hotelOf(c), 'Trip.com'); assert.equal(hotelOf({}), 'Booking.com'); assert.equal(links(c, { ...w, on: { hotel: [1, 2] } }).hotel, plain);
  const L = links(c, { ...w, on: { trip: [8626, 121] } }), u = new URL(L.hotel); assert.equal(u.searchParams.get('p'), '8626'); assert.equal(u.searchParams.get('marker'), '829378'); assert.equal(u.searchParams.get('u'), plain); assert.equal(L.plain.hotel, plain);
});
test('every place belongs to its own country or territory', async () => {
  const { ALL } = await import('../sites/meridoa/render.mjs'), { readFileSync } = await import('node:fs'), a = (id) => ALL.find((c) => c.id === id).a, T = JSON.parse(readFileSync(new URL('../sites/meridoa/data/trip.json', import.meta.url))).id;
  assert.equal(a('amsterdam'), 'NL'); assert.equal(a('curacao'), 'CW'); assert.equal(a('tahiti'), 'PF'); assert.equal(a('bora-bora'), 'PF'); assert.equal(a('jamaica'), 'JM'); assert.equal(a('paris'), 'FR');
  for (const [k, n] of Object.entries(T)) { assert.ok(ALL.some((c) => c.id === k), k); assert.ok(Number.isInteger(n) && n > 0, k); }
});
test('the chart for other sites: one frame page, data in every language, no tracking or ads inside', async () => {
  const { default: cfg } = await import('../sites/meridoa/site.config.mjs'), { readFileSync } = await import('node:fs'), src = readFileSync(new URL('../sites/meridoa/render.mjs', import.meta.url), 'utf8').split('const frame = ')[1].split('</html>`')[0], { staticPaths } = await import('../sites/meridoa/render.mjs'), all = staticPaths(null, cfg.locales);
  for (const l of cfg.locales) assert.ok(all.includes(`/${l}/embed/`), l); assert.ok(!/cookie|localStorage|emrldco|tp\.media|adsterra/i.test(src)); assert.match(src, /content="noindex"/);
});
test('Russian and Kazakh pages lead to Ostrovok and Tripster, the others do not', async () => {
  const { links, hotelOf } = await import('../sites/meridoa/engine/book.mjs'), on = { ostrovok: [7038, 459], tripster: [652, 11] }, c = { q: 'Bangkok', y: 'Thailand', to: 'BKK', tc: 359, os: 'thailand/bangkok', tg: 'Bangkok' }, L = links(c, { day: '2027-01-26', n: 7, who: 3, on });
  assert.equal(L.plain.hotel, 'https://ostrovok.ru/hotel/thailand/bangkok/?dates=26.01.2027-02.02.2027&guests=2-1'); assert.equal(new URL(L.hotel).searchParams.get('p'), '7038'); assert.equal(hotelOf(c), 'Ostrovok'); assert.equal(new URL(L.guide).searchParams.get('u'), 'https://experience.tripster.ru/experience/Bangkok/');
  assert.equal(links({ ...c, tg: '' }, { on }).guide, null); assert.equal(links({ q: 'Bangkok', y: 'Thailand', tc: 359 }, { on }).guide, undefined);
});
test('buttons lead through our own page, which opens only known partners', async () => {
  const { links, out, outMap, bargains } = await import('../sites/meridoa/engine/book.mjs'), L = links({ q: 'Rome', y: 'Italy', to: 'ROM', tc: 343 }, { day: '2027-01-26', n: 7, who: 2, from: 'BKK', on: { kiwitaxi: [647, 1] } }), M = outMap({ kiwitaxi: [647, 1] });
  for (const [k, u] of Object.entries(L.raw)) if (u) { assert.ok(Object.hasOwn(M, new URL(u).hostname), k); assert.ok(out(u).startsWith('/out/?u=')); assert.ok(!/tp\.media/.test(out(u))); }
  const P = [{ id: 'a', lat: 0, lon: 0 }, { id: 'near', lat: 0, lon: 1 }, { id: 'b', lat: 0, lon: 40 }, { id: 'c', lat: 0, lon: 41 }], B = bargains({ b: [300, 0], c: [200, 0], near: [10, 0] }, P, (x) => x.id, 'a'); assert.deepEqual(B.map((x) => x[0].id), ['c', 'b']);
});
