export default {
  id: 'normal-office',
  host: 'normallife.disserio.com',
  brand: { name: 'Normal Life Office' },
  locales: ['en', 'ru'],
  defaultLocale: 'en',
  indexable: true,
  delivery: 'assets', // exported by tools/static/export.mjs, served by an assets-only Worker
  css: ['brand/fonts.css', 'brand/site.css'],
  scripts: { 'app.js': 'app/app.js' },
  rootBg: '#0f1713',
  ads: { adsense: 'ca-pub-6333627116855311', adsterra: null },
  indexnow: true,
};
