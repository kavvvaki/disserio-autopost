// PersonaScope: scoring, link packing, balanced statements, translations in step with English, every page in every
// locale, and the paid-site ad rules (no pop-up, nothing on tests, map, comparison or payment).
import test from 'node:test';
import assert from 'node:assert/strict';
import { AXES, KEYS, N, score, band, pack, unpack, compare, rosette } from '../sites/personascope/engine/axes.mjs';
import * as R from '../sites/personascope/render.mjs';
import cfg from '../sites/personascope/site.config.mjs';

test('scoring: ends, middle and incomplete answers', () => {
  for (const a of AXES) {
    const toB = KEYS[a].map((k) => (k > 0 ? 5 : 1)), toA = KEYS[a].map((k) => (k > 0 ? 1 : 5));
    assert.equal(score(a, toB), 100); assert.equal(score(a, toA), 0); assert.equal(score(a, Array(N).fill(3)), 50);
    assert.equal(score(a, Array(N - 1).fill(3)), null);
    assert.equal(KEYS[a].length, N); assert.equal(KEYS[a].filter((k) => k > 0).length, N / 2, `${a}: half the statements each way`);
  }
  assert.equal(band(39), 'a'); assert.equal(band(40), 'mid'); assert.equal(band(60), 'mid'); assert.equal(band(61), 'b');
});

test('link packing round-trips and rejects junk', () => {
  const m = { decisions: 0, conflict: 100, talk: 57, money: 33 };
  assert.deepEqual(unpack(pack(m)), m); assert.equal(pack(m).length, 16);
  assert.deepEqual(unpack('<script>'), {}); assert.deepEqual(unpack('zzzzzzzzzzzzzzzz'), {});
  const c = compare({ decisions: 10, talk: 50 }, { decisions: 80, talk: 55 });
  assert.equal(c[0].kind, 'opposite'); assert.equal(c[2].kind, 'close'); assert.equal(c[1].kind, null);
  assert.ok(rosette(m).startsWith('<svg') && !/NaN/.test(rosette(m)));
});

const shape = (o, p = '') => (Array.isArray(o) ? [`${p}[${o.length}]`, ...o.flatMap((x, i) => shape(x, `${p}.${i}`))] : o && typeof o === 'object' ? Object.entries(o).flatMap(([k, v]) => shape(v, `${p}.${k}`)) : [p]);
const holes = (s) => (String(s).match(/\{\w+\}/g) || []).sort().join();
test('every translation has the same keys and placeholders as English', async () => {
  const en = (await import('../sites/personascope/i18n/en.mjs')).default; const ek = new Set(shape(en).filter((k) => !k.startsWith('.meta')));
  const flat = (o, p = '') => (o && typeof o === 'object' ? Object.entries(o).flatMap(([k, v]) => flat(v, `${p}.${k}`)) : [[p, o]]);
  const ev = Object.fromEntries(flat(en));
  for (const l of cfg.locales) {
    const L = (await import(`../sites/personascope/i18n/${l}.mjs`)).default; const lk = new Set(shape(L).filter((k) => !k.startsWith('.meta')));
    assert.deepEqual([...ek].filter((k) => !lk.has(k)), [], `${l}: missing`); assert.deepEqual([...lk].filter((k) => !ek.has(k)), [], `${l}: extra`);
    for (const [k, v] of flat(L)) if (typeof v === 'string') assert.equal(holes(v), holes(ev[k]), `${l}${k}: placeholders`);
    for (const a of AXES) assert.equal(L.axes[a].items.length, N, `${l} ${a}: ${N} statements`);
  }
});

test('every page renders in every locale; ads follow the paid-site rules', async () => {
  const all = R.staticPaths(null, cfg.locales); assert.equal(new Set(all).size, all.length);
  for (const p of all) {
    const loc = p.split('/')[1]; const L = (await import(`../sites/personascope/i18n/${loc}.mjs`)).default;
    const r = await R.route({ locales: cfg.locales, loc, L, assets: { 'site.css': '/a.css', 'app.js': '/a.js' }, origin: 'https://personascope.disserio.com', adsterra: { native: 'n', b300: 'x', b728: 'y', b320: 'z', social: 's' } }, p);
    assert.ok(!r.status, `${p} → ${r.status}`);
    const text = r.html.replace(/<script[\s\S]*?<\/script>/g, '');
    assert.ok(!/\{[a-z]+\}|undefined|NaN|\[object/.test(text), `${p}: leftovers`);
    assert.ok(r.html.includes('rel="canonical"') && (r.html.match(/hreflang=/g) || []).length >= cfg.locales.length, `${p}: canonical and hreflang`);
    const ad = (r.html.match(/data-adx='([^']+)'/) || [])[1];
    if (/\/(test\/[a-z]+|my-map|compare|full-report)\/$/.test(p)) assert.ok(p.includes('full-report') ? !ad : !JSON.parse(ad).n, `${p}: no blocks on tests, map or comparison, nothing at all on payment`);
    if (ad) { const c = JSON.parse(ad); assert.ok(!c.b && !c.m && !c.s && c.sb === 's', `${p}: native block and the Social Bar only`); }
  }
  const nf = R.notFound({ locales: cfg.locales, loc: 'en', L: (await import('../sites/personascope/i18n/en.mjs')).default, assets: { 'site.css': '/a.css', 'app.js': '/a.js' }, origin: 'x' });
  assert.ok(nf.includes('noindex'));
});
