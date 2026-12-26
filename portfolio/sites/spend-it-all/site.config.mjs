import { readyLocales } from '../../tools/words.mjs';
export default {
  id: 'spend-it-all',
  host: 'spenditall.disserio.com',
  brand: { name: 'Spend It All' },
  locales: await readyLocales(import.meta.url, ['i18n', 'goods/i18n']), // every complete translation
  defaultLocale: 'en',
  indexable: true,
  delivery: 'assets',
  css: ['brand/fonts.css', 'brand/site.css', 'brand/light.css'],
  scripts: { 'app.js': 'app/app.js' },
  rootBg: '#08201a',
  ads: { top: true, adsense: 'ca-pub-6333627116855311', adsterra: { native: 'd0e2e9b7ab58018a2140ac0d1d216df1', b300: '46659e337d95019afa41c4cca1c19457', b728: 'e3537a30e78b7ea2ee45e78bcbea47f2', b320: '6179dfc4e87cc07292428ce5b8c53c6c', social: 'c50dddc623ae6bded3f22094a6305e08' } },
  indexnow: true,
};
