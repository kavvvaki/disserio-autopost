import { readyLocales } from '../../tools/words.mjs';
export default {
  id: 'pulsaterra',
  host: 'pulsaterra.disserio.com',
  brand: { name: 'Pulsaterra' },
  locales: await readyLocales(import.meta.url, ['i18n', 'obs/i18n']), // every complete translation
  defaultLocale: 'en',
  indexable: true,
  delivery: 'assets',
  css: ['brand/fonts.css', 'brand/site.css'],
  scripts: { 'home.js': 'app/home.js', 'near.js': 'app/near.js', 'power.js': 'app/power.js', 'top.js': 'app/top.js', 'quake.js': 'app/quake.js', 'land.js': 'app/land.js', 'safety.js': 'app/safety.js', 'globe.js': 'app/globe.js' },
  rootBg: '#0b1219',
  ads: { top: true, adsterra: { native: '1000425243cc37c8d66b3efb1d150c14', b300: '1195051f4436f7e58a3c88a43144f107', b728: '9701dd6d00aa34375dd7c066ee08038f', b320: '6dfab3f733a86f0cbbeb9487c9dad432', social: 'af1c78813f40abbb3af7f8117b5bb216' } }, // the pop-up and the usual blocks come with the site's own Adsterra keys (see tools/siteads.mjs)
  indexnow: true,
};
