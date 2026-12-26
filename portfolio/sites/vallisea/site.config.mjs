export default {
  id: 'vallisea',
  host: 'vallisea.disserio.com',
  brand: { name: 'Vallisea' },
  locales: ['en', 'ru', 'fr', 'pt', 'es', 'it', 'pl', 'uk', 'tr', 'id', 'ar', 'ro', 'cs', 'fa', 'el', 'sk', 'hr', 'da', 'bg', 'et', 'lt', 'sw', 'kk'], // the other 38 follow after the owner accepts the design
  defaultLocale: 'en',
  indexable: true,
  delivery: 'assets',
  css: ['brand/fonts.css', 'brand/site.css'],
  scripts: { 'home.js': 'app/home.js', 'water.js': 'app/water.js', 'diary.js': 'app/diary.js', 'one.js': 'app/one.js', 'pair.js': 'app/pair.js' },
  rootBg: '#07130e',
  ads: { adsterra: { native: '04a13c52444e77d5a3ab87617afd480f', b300: '03e8be71301185ffd482c93f48813bff', b728: '8ee20a5a4d05875aaef09642ba473d9c', b320: '8f03012513e3db40b7fbff4f226072f8', social: 'de28287bc79bca17ffad089173fd3244' } }, // the pop-up and the usual blocks come with the site's own Adsterra keys (see tools/siteads.mjs)
  indexnow: true,
};
