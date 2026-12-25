export default {
  id: 'home-planner',
  host: 'planner.disserio.com',
  brand: { name: 'Roomtrace' },
  locales: ['en', 'es', 'de', 'fr', 'pt', 'it', 'nl', 'pl', 'tr', 'ru', 'uk', 'kk', 'vi', 'id'],
  defaultLocale: 'en',
  indexable: true,
  css: ['brand/fonts.css', 'brand/site.css', 'app/planner.css', 'brand/dark.css'],
  app: 'app/planner.js',
  siteJs: 'brand/site.js',
  data: 'data.mjs',
  rootBg: '#1d2b24',
  shards: [{ worker: 'site-planner-s2', prefixes: ['/pl/', '/tr/', '/ru/', '/uk/', '/kk/', '/vi/', '/id/'] }], // plain files, see export-atlas.mjs
  analytics: { ga4: null, cfBeacon: null },
  ads: { adsense: 'ca-pub-6333627116855311', adsterra: { native: 'a1969b7c75781c1ebd47704c79e0785b', b300: '6b54e1835f0887d705464a07d76b1897', b728: 'd20d127556440b9078ed041018d2a62b', b320: '5cdefb4452cc8396f18f16c56c0900ae', social: '79e8e6ca43080f703adae500178bc688' } },
};
