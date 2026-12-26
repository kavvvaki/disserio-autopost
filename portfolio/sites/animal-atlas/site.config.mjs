import { readyLocales } from '../../tools/words.mjs';
const first = ['en', 'es', 'de', 'fr', 'pt', 'it', 'nl', 'pl', 'tr', 'ru', 'uk', 'kk', 'vi', 'id'];
const locales = await readyLocales(import.meta.url, ['i18n', 'more/i18n'], first); // a complete translation switches itself on
const on = (a, b) => locales.slice(a, b).map((l) => `/${l}/`);
export default {
  id: 'animal-atlas',
  host: 'faunary.disserio.com',
  brand: { name: 'Faunary' },
  locales,
  defaultLocale: 'en',
  indexable: true,
  // Owner's decision, 24.12.2026: this training crawler made 120k requests a day and used up the free limit. Search crawlers stay welcome.
  // The same block stands in Cloudflare (Security rules, "Faunary: block ClaudeBot"); to undo it, remove both.
  blockBots: ['ClaudeBot'],
  css: ['brand/fonts.css', 'brand/site.css', 'brand/profile.css', 'brand/v2.css', 'brand/light.css'],
  app: 'app/faunary.js',
  siteJs: 'brand/site.js',
  bundles: { 'profile.js': 'app/profile.js', 'map.js': 'app/map.js', 'compare.js': 'app/compare.js' },
  data: 'data.mjs',
  // Plain files on assets-only Workers (tools/static/export-atlas.mjs), up to 20,000 files each. What is not listed here stays in
  // the main Worker site-faunary. Before adding languages: node tools/static/export-atlas.mjs animal-atlas --sizes
  shards: [
    { worker: 'site-faunary-s2', prefixes: ['/en/birds/', '/en/butterflies/'] },
    { worker: 'site-faunary-s3', prefixes: ['/en/fish/', '/en/reptiles/'] },
    { worker: 'site-faunary-s4', prefixes: ['/en/insects/', '/en/arachnids/', '/en/amphibians/', '/en/mammals/', '/nl/mammals/'] },
    { worker: 'site-faunary-s5', prefixes: ['/de/'] },
    { worker: 'site-faunary-s6', prefixes: ['/fr/'] },
    { worker: 'site-faunary-s7', prefixes: ['/nl/'] },
    { worker: 'site-faunary-s8', prefixes: ['/pl/'] },
    { worker: 'site-faunary-s9', prefixes: ['/ru/', '/tr/'] },
    { worker: 'site-faunary-s10', prefixes: ['/vi/', '/uk/birds/'] },
    { worker: 'site-faunary-s11', prefixes: ['/pt/', '/uk/'] },
    { worker: 'site-faunary-s12', prefixes: ['/es/', '/id/'] },
    { worker: 'site-faunary-s13', prefixes: ['/it/'] },
    // Languages after the first 14: about 1,300 pages each, the best-known animals only (data/build.mjs, MORE_PER_LANGUAGE).
    ...[14, 27].filter((at) => locales[at]).map((at, i) => ({ worker: `site-faunary-s${i + 14}`, prefixes: on(at, at + 13) })),
  ],
  analytics: { ga4: null, cfBeacon: null },
  ads: { top: true, adsense: 'ca-pub-6333627116855311', adsterra: { native: '3b460cd1140b01a6ac707891f68b2ffd', b300: '4c9d07ce1aa632ef783d8bc4c36a87c1', b728: 'b3982ccfefc7991d3105cb7bb74680ba', b320: '677526bb9676ece2538d7815796ca77e', social: '87d65012ec37e7bb375cd61bdaec892c' } },
};
