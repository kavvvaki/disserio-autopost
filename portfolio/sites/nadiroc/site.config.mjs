import { readyLocales } from '../../tools/words.mjs';
export default {
  id: 'nadiroc',
  host: 'nadiroc.disserio.com',
  brand: { name: 'Nadiroc' },
  locales: await readyLocales(import.meta.url), // every complete translation
  defaultLocale: 'en',
  still: 'core', // id of the 3D canvas: browsers without WebGL see brand/img/still.webp there
  stillAt: '72%', // the part kept on a narrow screen
  indexable: true,
  delivery: 'assets',
  css: ['brand/fonts.css', 'brand/site.css'],
  scripts: { 'home.js': 'app/home.js', 'under.js': 'app/under.js', 'through.js': 'app/through.js', 'depths.js': 'app/depths.js' },
  rootBg: '#cbe05a',
  ads: { top: true, adsterra: { native: 'c62202c2ed4aeb1ab6ce72d2fba8af1d', b300: 'b1b4a332986fccedf52590978ca7917b', b728: 'ec47800d36a35ffbfed686b1516f57a9', b320: '0700d1b8c76c145584b9f0df35e1eae1', social: '4453dd78e70242ee0eb45e4aea3aaaac' } }, // the pop-up and the usual blocks come with the site's own Adsterra keys (see tools/siteads.mjs)
  indexnow: true,
};
