import { readyLocales } from '../../tools/words.mjs';
export default {
  id: 'nadiroc',
  host: 'nadiroc.disserio.com',
  brand: { name: 'Nadiroc' },
  locales: await readyLocales(import.meta.url, ['i18n', 'more/i18n', 'extra/i18n']), // every complete translation
  defaultLocale: 'en',
  indexable: true,
  delivery: 'assets',
  css: ['brand/fonts.css', 'brand/site.css'],
  scripts: Object.fromEntries(['home', 'under', 'through', 'depths', 'waves', 'field', 'profile', 'plates', 'cut', 'scale', 'myths', 'quiz', 'words', 'teach'].map((n) => [`${n}.js`, `app/${n}.js`])),
  rootBg: '#1d2227',
  ads: { top: true, adsterra: { native: 'c62202c2ed4aeb1ab6ce72d2fba8af1d', b300: 'b1b4a332986fccedf52590978ca7917b', b728: 'ec47800d36a35ffbfed686b1516f57a9', b320: '0700d1b8c76c145584b9f0df35e1eae1', social: '4453dd78e70242ee0eb45e4aea3aaaac' } }, // the pop-up and the usual blocks come with the site's own Adsterra keys (see tools/siteads.mjs)
  indexnow: true,
};
