import { ALL_LOCALES } from './render.mjs';
// Onomia v3: static export to assets-only Workers (tools/static/export.mjs). Later locales move to shard Workers
// bound to /<locale>/* routes so every Worker stays under the 20,000-file limit.
// English has all 13,100 names; the other languages ~4,200 each (kept.mjs), so four of them fit one Worker (limit 20,000 files).
const per = 4; const main = ALL_LOCALES.slice(0, 1); const rest = ALL_LOCALES.slice(1);
const shards = []; for (let i = 0; i < rest.length; i += per) shards.push({ worker: `site-onomia-s${shards.length + 2}`, locales: rest.slice(i, i + per) });
export default {
  id: 'name-atlas',
  delivery: 'assets',
  host: 'onomia.disserio.com',
  brand: { name: 'Onomia' },
  locales: ALL_LOCALES,
  defaultLocale: 'en',
  indexable: true,
  indexnow: true,
  rootBg: '#FFFFFF',
  css: ['brand/fonts.css', 'brand/onomia.css'],
  scripts: { 'app.js': 'app/main.js' },
  analytics: { ga4: null, cfBeacon: null },
  ads: { top: true, adsense: 'ca-pub-6333627116855311', adsterra: { native: 'dc4191178e1c2c43391376ff799d52a0', b300: '745ea6a2e245de560fe28cb34108d7a2', b728: '6d3aaaa707da285c3a4b901d89f28d3a', b320: '439c8d4180167de7e14341188d39a9e6', social: 'b19c501e23bc9b9a9927931cb3b56cbe' } },
  shards,
};
