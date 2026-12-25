// Pastimo: data is complete in every language, every page renders without leftovers, links and hreflang are right.
import test from 'node:test';
import assert from 'node:assert/strict';
import cfg from '../sites/pastimo/site.config.mjs';
import * as R from '../sites/pastimo/render.mjs';

test('every hobby has facts, a kit with prices and a four-step plan in every language', async () => {
  assert.ok(R.HOB.length >= 80);
  for (const l of cfg.locales) { const L = (await import(`../sites/pastimo/i18n/${l}.mjs`)).default;
    for (const h of R.HOB) { const t = L.hob[h.s]; assert.ok(t && t.n && t.d, `${l} ${h.s}: name and description`); assert.equal(t.kit.length, h.kit.length, `${l} ${h.s}: kit`); assert.equal(t.plan.length, 4, `${l} ${h.s}: plan`); assert.ok(R.CATS.includes(h.c)); }
    for (const c of R.CATS) assert.ok(L.cats[c], `${l}: category ${c}`); }
});
test('every page renders in every language', async () => {
  const all = R.staticPaths(null, cfg.locales); assert.equal(new Set(all).size, all.length);
  for (const p of all) { const loc = p.split('/')[1]; const L = (await import(`../sites/pastimo/i18n/${loc}.mjs`)).default;
    const r = await R.route({ locales: cfg.locales, loc, L, assets: { 'site.css': '/a.css', 'app.js': '/a.js' }, origin: 'https://pastimo.disserio.com', adsterra: null }, p);
    assert.ok(!r.status, `${p} → ${r.status}`); const text = r.html.replace(/<script[\s\S]*?<\/script>/g, '');
    const lo = text.match(/.{0,50}(\{[a-z]+\}|undefined|NaN|\[object).{0,30}/); assert.ok(!lo, `${p}: leftovers ${lo?.[0]}`);
    assert.ok(r.html.includes('rel="canonical"') && (r.html.match(/hreflang=/g) || []).length >= cfg.locales.length, `${p}: canonical and hreflang`); }
});
