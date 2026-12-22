export default {
  id: 'home-planner',
  host: 'planner.disserio.com',
  brand: { name: 'Roomtrace' },
  locales: ['en', 'es', 'de', 'fr', 'pt', 'it', 'nl', 'pl', 'tr', 'ru', 'uk', 'kk', 'vi', 'id'],
  defaultLocale: 'en',
  indexable: true,
  css: ['brand/fonts.css', 'brand/site.css', 'app/planner.css'],
  app: 'app/planner.js',
  siteJs: 'brand/site.js',
  data: 'data.mjs',
  analytics: { ga4: null, cfBeacon: null },
  ads: { adsense: 'ca-pub-6333627116855311' },
};
