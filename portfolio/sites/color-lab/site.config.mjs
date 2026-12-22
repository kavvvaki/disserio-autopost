export default {
  id: 'color-lab',
  host: 'tintory.disserio.com',
  brand: { name: 'Tintory' },
  locales: ['en', 'es', 'de', 'fr', 'pt', 'it', 'nl', 'pl', 'tr', 'ru', 'uk', 'kk', 'vi', 'id'],
  defaultLocale: 'en',
  indexable: true,
  delivery: 'assets', // exported by tools/static/export.mjs, served by an assets-only Worker (free, unlimited)
  css: ['brand/fonts.css', 'brand/site.css'],
  scripts: { 'app.js': 'app/app.js', 'tools.js': 'app/tools.js' },
  ads: { adsense: 'ca-pub-6333627116855311' },
  indexnow: true, // key file from the shared INDEXNOW_KEY in wrangler.jsonc
};
