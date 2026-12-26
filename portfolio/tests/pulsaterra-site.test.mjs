// Pages of Pulsaterra: links work, all languages hold the same keys.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import cfg from '../sites/pulsaterra/site.config.mjs';
import { route, staticPaths, sitemapFiles, llmsTxt } from '../sites/pulsaterra/render.mjs';
const origin = `https://${cfg.host}`, assets = { 'site.css': '/a.css', 'home.js': '/h.js', 'near.js': '/n.js', 'power.js': '/p.js', 'globe.js': '/g.js', 'top.js': '/t.js', 'quake.js': '/q.js', 'land.js': '/l.js', 'safety.js': '/s.js' };
const L = Object.fromEntries(await Promise.all(cfg.locales.map(async (l) => [l, (await import(`../sites/pulsaterra/i18n/${l}.mjs`)).default])));
const O = Object.fromEntries(await Promise.all(cfg.locales.map(async (l) => [l, (await import(`../sites/pulsaterra/obs/i18n/${l}.mjs`)).default])));
const paths = staticPaths(null, cfg.locales), pages = new Map();
for (const p of paths) { const loc = p.split('/')[1]; pages.set(p, (await route({ locales: cfg.locales, loc, L: L[loc], assets, origin, adsense: null, adsterra: null }, p)).html); }
const flat = (o, k = '') => (o && typeof o === 'object' ? Object.entries(o).flatMap(([a, b]) => flat(b, `${k}.${a}`)) : [[k, String(o)]]);
test('every language has the same texts and the same placeholders', () => { for (const [X, tag] of [[L, ''], [O, 'obs ']]) { const en = new Map(flat(X.en)), ph = (s) => (s.match(/\{\w+\}/g) || []).sort().join(); for (const l of cfg.locales) { const m = new Map(flat(X[l])); assert.deepEqual([...m.keys()].sort(), [...en.keys()].sort(), l); for (const [k, v] of m) { assert.ok(v.trim(), `${l}${k} empty`); assert.equal(ph(v), ph(en.get(k)), `${tag}${l}${k}`); } } } });
test('no page prints undefined, an unfilled mark or an empty link', () => { for (const [p, h] of pages) assert.doesNotMatch(h.replace(/<script type="application\/json"[\s\S]*?<\/script>/, ''), /undefined|\[object|NaN|href=""|\{\w+\}<\//, p); });
test('inner links and pictures exist', () => { for (const [p, h] of pages) { for (const [, u] of h.matchAll(/href="(\/[^"]*)"/g)) { const x = u.split(/[?#]/)[0]; if (/\.(css|svg|woff2)$/.test(x) || /^\/\w+\/quake\/[\w]+\/$/.test(x)) continue; assert.ok(pages.has(x), `${p} -> ${u}`); } for (const [, u] of h.matchAll(/src="\/img\/([^"]+)"/g)) assert.ok(existsSync(new URL(`../sites/pulsaterra/brand/img/${u}`, import.meta.url)), u); } });
test('search: own title, canonical, language links, readable markup', () => { for (const l of cfg.locales) { const t = new Set(); for (const p of paths.filter((x) => x.startsWith(`/${l}/`))) { const h = pages.get(p), title = h.match(/<title>(.*?)<\/title>/)[1]; assert.ok(!t.has(title), `${p} repeats a title`); t.add(title); assert.ok(h.includes(`<link rel="canonical" href="${origin}${p}">`), p); assert.equal([...h.matchAll(/rel="alternate" hreflang/g)].length, cfg.locales.length + 1, p); assert.equal([...h.matchAll(/<h1/g)].length, 1, p); for (const [, j] of h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) JSON.parse(j); } } });
test('sitemaps list every page once', () => { const s = sitemapFiles(origin, cfg.locales), got = cfg.locales.flatMap((l) => [...s[`sitemap-${l}.xml`].matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1])); assert.deepEqual(got.sort(), paths.filter((p) => !p.endsWith('/quake/')).map((p) => origin + p).sort()); assert.ok(llmsTxt(origin, cfg.locales).includes('/en/near-me/')); });
test('picture for social networks exists', () => assert.ok(existsSync(new URL('../sites/pulsaterra/brand/img/og.png', import.meta.url))));
test('safety and event pages carry no advertising place', () => { for (const [p, h] of pages) if (/\/(safety|quake)\/$/.test(p)) assert.doesNotMatch(h, /class="adx|adsbygoogle|data-ad/, p); });
test('the site never promises to predict', () => { for (const [p, h] of pages) if (/^\/(en|ru)\//.test(p)) assert.doesNotMatch(h.replace(/<[^>]+>/g, ' '), /we predict|will hit|мы предсказываем|скоро тряхн/i, p); });
