import { readyLocales } from '../../tools/words.mjs';
export default {
  id: 'atomerra',
  host: 'atomerra.disserio.com',
  brand: { name: 'Atomerra' },
  locales: await readyLocales(import.meta.url, ['i18n', 'scent/i18n']), // every complete translation
  defaultLocale: 'en',
  indexable: true,
  delivery: 'assets',
  css: ['brand/fonts.css', 'brand/site.css'],
  scripts: { 'top.js': 'app/top.js', 'compare.js': 'app/compare.js', 'guess.js': 'app/guess.js', 'jelly.js': 'app/jelly.js', 'solid.js': 'app/solid.js', 'home.js': 'app/home.js', 'build.js': 'app/build.js', 'all.js': 'app/all.js', 'mol.js': 'app/mol.js', 'twins.js': 'app/twins.js' },
  rootBg: '#f5ecdd',
  ads: { top: true, adsterra: { native: '7a4e4f9e13b8d20c0d69017bd1012684', b300: '6f5b18816e03e3c3547d33e491905ab8', b728: 'a8927d3e17fe7bb2bbf2a9896c402436', b320: 'fd90f601253cc18230c4754b05d44453', social: '3dfb659c610edab0a082f2e8e171bc49' } }, // the pop-up and the usual blocks come with the site's own Adsterra keys (see tools/siteads.mjs)
  indexnow: true,
};
