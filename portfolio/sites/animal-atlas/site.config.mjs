export default {
  id: 'animal-atlas',
  host: 'faunary.disserio.com',
  brand: { name: 'Faunary' },
  locales: ['en', 'es', 'de', 'fr', 'pt', 'it', 'nl', 'pl', 'tr', 'ru', 'uk', 'kk', 'vi', 'id'],
  defaultLocale: 'en',
  indexable: true,
  css: ['brand/fonts.css', 'brand/site.css'],
  app: 'app/faunary.js',
  siteJs: 'brand/site.js',
  data: 'data.mjs',
  analytics: { ga4: null, cfBeacon: null },
  ads: { adsense: null },
};
