import { readyLocales } from '../../tools/words.mjs';
const first = ['en', 'es', 'de', 'fr', 'pt', 'it', 'nl', 'pl', 'tr', 'ru', 'uk', 'kk', 'vi', 'id'];
const locales = await readyLocales(import.meta.url, ['i18n', 'hero/i18n', 'extra/i18n'], first); // a complete translation switches itself on
export default {
  id: 'color-lab',
  host: 'tintory.disserio.com',
  brand: { name: 'Tintory' },
  locales,
  defaultLocale: 'en',
  indexable: true,
  delivery: 'assets', // exported by tools/static/export.mjs, served by an assets-only Worker (free, unlimited)
  css: ['brand/fonts.css', 'brand/site.css', 'brand/v2.css'],
  scripts: { 'app.js': 'app/app.js', 'tools.js': 'app/tools.js', 'fluid.js': 'app/fluid.js' },
  ads: { top: true, adsense: 'ca-pub-6333627116855311', adsterra: { native: '54296df0c6d7e204bcaf428bdaa4cead', b300: '4dd63a9d2a8bbf5d440be376a75270ee', b728: '62f7006387203a0efa33e09eb5a7e2f1', b320: '1a40e84002d20dd89914433c9c6997f2', social: '0f9a23272c520878403f94502d82aa11' } },
  // 1,266 files per language, 20,000 per Worker: languages after the first 14 live on their own free Workers
  shards: [14, 28].map((at, i) => ({ worker: `site-tintory-s${i + 2}`, locales: locales.slice(at, at + 14) })),
  indexnow: true, // key file from the shared INDEXNOW_KEY in wrangler.jsonc
};
