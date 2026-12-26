import { readyLocales } from '../../tools/words.mjs';
const first = ['en', 'es', 'de', 'fr', 'pt', 'it', 'nl', 'pl', 'tr', 'ru', 'uk', 'kk', 'vi', 'id'];
const locales = await readyLocales(import.meta.url, ['i18n', 'v2/i18n'], first); // a complete translation switches itself on
const on = (a, b) => locales.slice(a, b).map((l) => `/${l}/`);
export default {
  id: 'home-planner',
  host: 'planner.disserio.com',
  brand: { name: 'Roomtrace' },
  locales,
  defaultLocale: 'en',
  indexable: true,
  css: ['brand/fonts.css', 'brand/site.css', 'app/planner.css', 'brand/dark.css'],
  app: 'app/planner.js',
  siteJs: 'brand/site.js',
  data: 'data.mjs',
  rootBg: '#1d2b24',
  // plain files, see export-atlas.mjs; languages after the first 14 live on Workers of their own
  shards: [{ worker: 'site-planner-s2', prefixes: ['/pl/', '/tr/', '/ru/', '/uk/', '/kk/', '/vi/', '/id/'] }, ...[14, 27].filter((at) => locales[at]).map((at, i) => ({ worker: `site-planner-s${i + 3}`, prefixes: on(at, at + 13) }))],
  analytics: { ga4: null, cfBeacon: null },
  ads: { top: true, adsense: 'ca-pub-6333627116855311', adsterra: { native: 'a1969b7c75781c1ebd47704c79e0785b', b300: '6b54e1835f0887d705464a07d76b1897', b728: 'd20d127556440b9078ed041018d2a62b', b320: '5cdefb4452cc8396f18f16c56c0900ae', social: '79e8e6ca43080f703adae500178bc688' } },
};
