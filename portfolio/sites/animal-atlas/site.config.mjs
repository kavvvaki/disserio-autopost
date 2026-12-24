export default {
  id: 'animal-atlas',
  host: 'faunary.disserio.com',
  brand: { name: 'Faunary' },
  locales: ['en', 'es', 'de', 'fr', 'pt', 'it', 'nl', 'pl', 'tr', 'ru', 'uk', 'kk', 'vi', 'id'],
  defaultLocale: 'en',
  indexable: true,
  // Owner's decision, 24.12.2026: this training crawler made 120k requests a day and used up the free limit. Search crawlers stay welcome.
  // The same block stands in Cloudflare (Security rules, "Faunary: block ClaudeBot"); to undo it, remove both.
  blockBots: ['ClaudeBot'],
  css: ['brand/fonts.css', 'brand/site.css', 'brand/profile.css', 'brand/v2.css'],
  app: 'app/faunary.js',
  siteJs: 'brand/site.js',
  bundles: { 'profile.js': 'app/profile.js', 'map.js': 'app/map.js' },
  data: 'data.mjs',
  analytics: { ga4: null, cfBeacon: null },
  ads: { adsense: 'ca-pub-6333627116855311', adsterra: { native: '3b460cd1140b01a6ac707891f68b2ffd', b300: '4c9d07ce1aa632ef783d8bc4c36a87c1', b728: 'b3982ccfefc7991d3105cb7bb74680ba', b320: '677526bb9676ece2538d7815796ca77e', social: '87d65012ec37e7bb375cd61bdaec892c' } },
};
