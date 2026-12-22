export default {
  id: 'fungi-atlas',
  host: 'mycora.disserio.com',
  brand: { name: 'Mycora' },
  locales: ['en', 'es', 'de', 'fr', 'pt', 'it', 'nl', 'pl', 'tr', 'ru', 'uk', 'kk', 'vi', 'id'],
  defaultLocale: 'en',
  indexable: true,
  delivery: 'assets', // exported by tools/static/export.mjs, served by an assets-only Worker (free, unlimited)
  css: ['brand/fonts.css', 'brand/site.css'],
  scripts: { 'app.js': 'app/app.js' },
  rootBg: '#16110d',
  ads: { adsense: 'ca-pub-6333627116855311' },
  indexnow: true,
};
