import { ALL_LOCALES } from './render.mjs';
// Onomia v2: static export to assets-only Workers (tools/static/export.mjs). Later locales move to shard Workers
// bound to /<locale>/* routes so every Worker stays under the 20,000-file limit.
const per = 6; const main = ALL_LOCALES.slice(0, 4); const rest = ALL_LOCALES.slice(4);
const shards = []; for (let i = 0; i < rest.length; i += per) shards.push({ worker: `site-onomia-s${shards.length + 2}`, locales: rest.slice(i, i + per) });
export default {
  id: 'name-atlas',
  delivery: 'assets',
  host: 'onomia.disserio.com',
  brand: { name: 'Onomia' },
  locales: ALL_LOCALES,
  defaultLocale: 'en',
  indexable: true,
  rootBg: '#F4F5F9',
  css: ['brand/fonts.css', 'brand/onomia.css'],
  scripts: { 'app.js': 'app/main.js' },
  analytics: { ga4: null, cfBeacon: null },
  ads: { adsense: null, adsterra: null },
  shards,
};
