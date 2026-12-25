import { readyLocales } from '../../tools/words.mjs';
export default {
  id: 'strutvia',
  host: 'strutvia.disserio.com',
  brand: { name: 'Strutvia' },
  locales: await readyLocales(import.meta.url), // every complete translation
  defaultLocale: 'en',
  still: 'arch', // id of the 3D canvas: browsers without WebGL see brand/img/still.webp there
  indexable: true,
  delivery: 'assets',
  css: ['brand/fonts.css', 'brand/site.css'],
  scripts: { 'home.js': 'app/home.js', 'build.js': 'app/build.js', 'kinds.js': 'app/kinds.js', 'why.js': 'app/why.js' },
  rootBg: '#f8bcc6',
  ads: { adsterra: { native: 'd8930f6f0065ffdc6237c41f20c85d54', b300: 'a914ed9d2743f4c813c6d1442f5c411f', b728: '49473637784693b9168e6a804996d927', b320: '73d272a8f40b6818b5240940af0984ff', social: '01b0168ad923b7c8f520079cacc098b9' } }, // the pop-up and the usual blocks come with the site's own Adsterra keys (see tools/siteads.mjs)
  indexnow: true,
};
