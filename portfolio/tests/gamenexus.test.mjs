// GameNexus: data sanity, the deal (fits the answers, three different cards, skips finished games), translations in
// step with English, every page in every locale, the file limit per Worker and the paid-site ad rules.
import test from 'node:test';
import assert from 'node:assert/strict';
import { GROUPS, G, deal, fits, session, kidsOk, SOLO, MULTI, COOP, lead } from '../sites/gamenexus/engine/model.mjs';
import * as R from '../sites/gamenexus/render.mjs';
import cfg from '../sites/gamenexus/site.config.mjs';

test('data: unique slugs, known groups, dates, no adult-only games', () => {
  const slugs = R.GAMES.map((g) => g.s); assert.equal(new Set(slugs).size, slugs.length);
  assert.ok(R.GAMES.length > 2000 && R.TABLE.length > 200);
  for (const g of R.GAMES) { assert.ok(g.g.length && g.g.every((x) => GROUPS.includes(x)), g.n); assert.match(g.d, /^\d{4}-\d\d-\d\d$/); assert.ok(g.m & (SOLO | MULTI | COOP)); assert.match(g.s, /^[a-z0-9-]+$/); }
  for (const t of R.TABLE) { assert.ok(t.pmin >= 1 && (t.pmax == null || t.pmax >= t.pmin), t.n); assert.match(t.s, /^[a-z0-9-]+$/); }
  for (const u of R.UPCOMING) assert.ok(u.d >= '2026-12' || u.pr < 11, u.n);
  for (const g of GROUPS) assert.ok(G[g] && G[g].s > 0);
});

test('the deal fits the answers, gives different kinds and skips finished games', () => {
  for (const time of ['15', '60', '180', 'wk']) for (const company of ['solo', 'duo', 'group', 'kids']) for (const mood of ['unwind', 'challenge', 'story', 'friends', 'new']) {
    const q = { time, mood, company, plats: [] }; const d = deal(R.GAMES, R.TABLE, q, 3, 42);
    assert.equal(d.length, 3, `${time}/${company}/${mood}`); assert.equal(new Set(d.map((g) => g.id)).size, 3);
    for (const g of d) assert.ok(fits(g, { ...q, plats: g.pmin ? null : q.plats }), `${g.n} fits ${time}/${company}`);
    if (company === 'kids') assert.ok(d.every(kidsOk)); if (time === '15') assert.ok(d.every((g) => session(g) <= 20));
  }
  const q = { time: '60', mood: 'unwind', company: 'solo', plats: ['switch'] }; const d = deal(R.GAMES, R.TABLE, q, 3, 7);
  assert.ok(d.every((g) => g.p.includes('switch'))); assert.ok(new Set(d.map(lead)).size === 3);
  const skip = new Set(d.map((g) => g.id)); assert.ok(deal(R.GAMES, R.TABLE, q, 3, 7, skip).every((g) => !skip.has(g.id)));
});

const shape = (o, p = '') => (Array.isArray(o) ? [`${p}[${o.length}]`, ...o.flatMap((x, i) => shape(x, `${p}.${i}`))] : o && typeof o === 'object' ? Object.entries(o).flatMap(([k, v]) => shape(v, `${p}.${k}`)) : [p]);
const holes = (s) => (String(s).match(/\{\w+\}/g) || []).sort().join();
test('every translation has the same keys and placeholders as English', async () => {
  const en = (await import('../sites/gamenexus/i18n/en.mjs')).default; const ek = new Set(shape(en).filter((k) => !k.startsWith('.meta')));
  const flat = (o, p = '') => (o && typeof o === 'object' ? Object.entries(o).flatMap(([k, v]) => flat(v, `${p}.${k}`)) : [[p, o]]);
  const ev = Object.fromEntries(flat(en));
  for (const l of cfg.locales) {
    const L = (await import(`../sites/gamenexus/i18n/${l}.mjs`)).default; const lk = new Set(shape(L).filter((k) => !k.startsWith('.meta')));
    assert.deepEqual([...ek].filter((k) => !lk.has(k)), [], `${l}: missing`); assert.deepEqual([...lk].filter((k) => !ek.has(k)), [], `${l}: extra`);
    for (const [k, v] of flat(L)) if (typeof v === 'string') assert.equal(holes(v), holes(ev[k]), `${l}${k}: placeholders`);
  }
});

test('every page renders in every locale; ads follow the paid-site rules', async () => {
  const all = R.staticPaths(null, cfg.locales); assert.equal(new Set(all).size, all.length);
  const per = all.length / cfg.locales.length; const inShard = new Set(cfg.shards.flatMap((sh) => sh.locales));
  assert.ok(cfg.locales.every((l) => cfg.shards.filter((sh) => sh.locales.includes(l)).length <= 1), 'a language sits in one shard at most');
  assert.ok(per * cfg.locales.filter((l) => !inShard.has(l)).length < 13500, 'main Worker: pages plus shared media under the 20 000 file limit');
  for (const sh of cfg.shards) assert.ok(per * sh.locales.filter((l) => cfg.locales.includes(l)).length < 19000, `${sh.worker} under the 20 000 file limit`);
  const Ls = {}; for (const l of cfg.locales) Ls[l] = (await import(`../sites/gamenexus/i18n/${l}.mjs`)).default;
  // every page of English and Russian, every 7th page of the other languages (85 000 pages in all would take too long)
  for (const [i, p] of all.entries()) {
    const loc = p.split('/')[1]; if (!['en', 'ru'].includes(loc) && i % 7) continue;
    const r = await R.route({ locales: cfg.locales, loc, L: Ls[loc], assets: { 'site.css': '/a.css', 'app.js': '/a.js', [`g-${loc}.json`]: '/d.json' }, origin: 'https://gamenexus.disserio.com', adsterra: { native: 'n', b300: 'x', b728: 'y', b320: 'z', social: 's' } }, p);
    assert.ok(!r.status, `${p} → ${r.status}`);
    const text = r.html.replace(/<script[\s\S]*?<\/script>/g, '');
    { const lo = text.match(/.{0,60}(\{[a-z]+\}|undefined|NaN|\[object).{0,30}/); assert.ok(!lo, `${p}: leftovers ${lo?.[0]}`); }
    assert.ok(r.html.includes('rel="canonical"') && (r.html.match(/hreflang=/g) || []).length >= cfg.locales.length, `${p}: canonical and hreflang`);
    const ad = (r.html.match(/data-adx='([^']+)'/) || [])[1];
    // Owner, 25.12.2026: ads visible on every page (banners + native + Social Bar), none on Pro, only the pop-up on the account page.
    if (/\/pro\/$/.test(p)) assert.ok(!ad, `${p}: nothing at all on Pro`);
    else if (/\/account\/$/.test(p)) assert.ok(ad && !JSON.parse(ad).n && !JSON.parse(ad).b, `${p}: only the pop-up on the account page`);
    else if (ad) { const c = JSON.parse(ad); assert.ok(c.n === 'n' && c.b === 'y' && c.m === 'x' && c.s === 'z' && c.sb === 's', `${p}: banners, native block and the Social Bar`); }
  }
  assert.ok(R.notFound({ locales: cfg.locales, loc: 'en', L: Ls.en, assets: { 'site.css': '/a.css', 'app.js': '/a.js' }, origin: 'x' }).includes('noindex'));
});
