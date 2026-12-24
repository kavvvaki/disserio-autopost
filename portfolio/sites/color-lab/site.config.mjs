export default {
  id: 'color-lab',
  host: 'tintory.disserio.com',
  brand: { name: 'Tintory' },
  locales: ['en', 'es', 'de', 'fr', 'pt', 'it', 'nl', 'pl', 'tr', 'ru', 'uk', 'kk', 'vi', 'id'],
  defaultLocale: 'en',
  indexable: true,
  delivery: 'assets', // exported by tools/static/export.mjs, served by an assets-only Worker (free, unlimited)
  css: ['brand/fonts.css', 'brand/site.css', 'brand/v2.css'],
  scripts: { 'app.js': 'app/app.js', 'tools.js': 'app/tools.js', 'fluid.js': 'app/fluid.js' },
  ads: { adsense: 'ca-pub-6333627116855311', adsterra: { native: '54296df0c6d7e204bcaf428bdaa4cead', b300: '4dd63a9d2a8bbf5d440be376a75270ee', b728: '62f7006387203a0efa33e09eb5a7e2f1', b320: '1a40e84002d20dd89914433c9c6997f2', social: '0f9a23272c520878403f94502d82aa11' } },
  indexnow: true, // key file from the shared INDEXNOW_KEY in wrangler.jsonc
};
