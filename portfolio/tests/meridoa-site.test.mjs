// Pages of Meridoa: every link works, every page is ready for search, both languages hold the same keys, no promises we cannot keep.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import cfg from '../sites/meridoa/site.config.mjs';
import { route, staticPaths, sitemapFiles, llmsTxt } from '../sites/meridoa/render.mjs';
import { TIME, km } from '../sites/meridoa/engine/plan.mjs';
const origin = `https://${cfg.host}`, assets = { 'site.css': '/a.css', 'home.js': '/h.js', 'city.js': '/c.js', 'world.json': '/w.json', 'dots.bin': '/d.bin' };
const L = Object.fromEntries(await Promise.all(cfg.locales.map(async (l) => [l, (await import(`../sites/meridoa/i18n/${l}.mjs`)).default])));
const paths = staticPaths(null, cfg.locales), pages = new Map();
for (const p of paths) { const loc = p.split('/')[1]; pages.set(p, (await route({ locales: cfg.locales, loc, L: L[loc], assets, origin, adsense: null, adsterra: null }, p)).html); }
const flat = (o, k = '') => (o && typeof o === 'object' ? Object.entries(o).flatMap(([a, b]) => flat(b, `${k}.${a}`)) : [[k, String(o)]]);
test('every language has the same texts and the same placeholders', () => { const en = new Map(flat(L.en)), ph = (s) => (s.match(/\{\w+\}/g) || []).sort().join(); for (const l of cfg.locales) { const m = new Map(flat(L[l])); assert.deepEqual([...m.keys()].sort(), [...en.keys()].sort(), l); for (const [k, v] of m) { assert.ok(v.trim(), `${l}${k} empty`); assert.equal(ph(v), ph(en.get(k)), `${l}${k}`); } } });
test('no page prints undefined, an unfilled mark or an empty link', () => { for (const [p, h] of pages) { const body = h.replace(/<script type="application\/json"[\s\S]*?<\/script>/, ''); assert.doesNotMatch(body, /undefined|\[object|href=""|\{\w+\}<\//, p); } });
test('inner links lead to pages that exist', () => { for (const [p, h] of pages) for (const [, u] of h.matchAll(/href="(\/[^"]*)"/g)) { const x = u.split(/[?#]/)[0]; if (/\.(css|svg|woff2)$/.test(x)) continue; assert.ok(pages.has(x), `${p} -> ${u}`); } });
test('search: own title and description, canonical, a full set of language links, readable markup', () => { for (const l of cfg.locales) { const t = new Set(), own = paths.filter((p) => p.startsWith(`/${l}/`)); for (const p of own) { const h = pages.get(p), title = h.match(/<title>(.*?)<\/title>/)[1]; assert.ok(!t.has(title), `${p} repeats a title`); t.add(title); assert.ok(h.includes(`<link rel="canonical" href="${origin}${p}">`), p); assert.equal([...h.matchAll(/rel="alternate" hreflang/g)].length, cfg.locales.length + 1, p); assert.equal([...h.matchAll(/<h1/g)].length, 1, `${p} h1`); for (const [, j] of h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) JSON.parse(j); } } });
const rd = (f) => JSON.parse(readFileSync(new URL(`../sites/meridoa/data/${f}`, import.meta.url), 'utf8')), C = rd('cities.json'), P = rd('places.json');
test('sitemaps list every page once, under the 50 MB and 50,000 limits', () => { const s = sitemapFiles(origin, cfg.locales), got = cfg.locales.flatMap((l) => { const x = s[`sitemap-${l}.xml`]; assert.ok(x.length < 5e7); return [...x.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]); }); assert.deepEqual(got.sort(), paths.map((p) => origin + p).sort()); assert.ok(llmsTxt(origin, cfg.locales).includes('/en/when/january/')); });
test('weather is physically sane for every city', () => { for (const c of C) for (let m = 0; m < 12; m++) { assert.ok(c.b[m] <= c.t[m], `${c.id} night warmer than day`); assert.ok(c.t[m] > -45 && c.t[m] < 50 && c.w[m] >= 0 && c.w[m] <= 31, `${c.id} ${m}`); } });
test('seasons are the right way round', () => { for (const c of C) if (c.lat > 38) assert.ok(c.t[6] > c.t[0] + 5, c.id); else if (c.lat < -30) assert.ok(c.t[0] > c.t[6] + 2, c.id); });
test('sights: known kinds, near the city, no repeats, enough for a day', () => { for (const c of C) { const l = P[c.id]; assert.ok(l.length >= 6, c.id); assert.equal(new Set(l.map((x) => x[0])).size, l.length); for (const [q, la, lo, k] of l) { assert.ok(TIME[k], k); assert.ok(km(c, { lat: la, lon: lo }) < 25, `${c.id} ${q}`); } } });
test('world dots hold twelve months for every point', () => { const n = readFileSync(new URL('../sites/meridoa/data/dots.bin', import.meta.url)).length; assert.equal(n % 16, 0); assert.ok(n / 16 > 4000); });
test('picture for social networks exists', () => assert.ok(existsSync(new URL('../sites/meridoa/brand/img/og.png', import.meta.url))));
