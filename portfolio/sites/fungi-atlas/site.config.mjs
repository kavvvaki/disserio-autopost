export default {
  id: 'fungi-atlas',
  host: 'mycora.disserio.com',
  brand: { name: 'Mycora' },
  locales: ['en', 'es', 'de', 'fr', 'pt', 'it', 'nl', 'pl', 'tr', 'ru', 'uk', 'kk', 'vi', 'id'],
  defaultLocale: 'en',
  indexable: true,
  delivery: 'assets', // exported by tools/static/export.mjs, served by an assets-only Worker (free, unlimited)
  css: ['brand/fonts.css', 'brand/myco.css', 'brand/home.css'],
  scripts: { 'app.js': 'app/app.js' },
  rootBg: '#f1f5ed',
  ads: { adsense: 'ca-pub-6333627116855311', adsterra: { native: 'bcf1e256fbad08007629d0ea38c0ab1d', b300: 'e7a88fc3c7a596862b36dd108a068f12', b728: '91270b2a75641e8eab38ffe8d2c5a2a6', b320: '4cab6c1df756a3f048851d5cb1ad755e' } },
  indexnow: true,
};
