export default {
  id: 'vallisea',
  host: 'vallisea.disserio.com',
  brand: { name: 'Vallisea' },
  locales: ['en', 'ru'], // the other 38 follow after the owner accepts the design
  defaultLocale: 'en',
  indexable: true,
  delivery: 'assets',
  css: ['brand/fonts.css', 'brand/site.css'],
  scripts: { 'home.js': 'app/home.js', 'water.js': 'app/water.js', 'diary.js': 'app/diary.js', 'one.js': 'app/one.js' },
  rootBg: '#07130e',
  ads: {}, // the large pop-up window and the usual blocks come with the site's own Adsterra keys (see tools/siteads.mjs)
  indexnow: true,
};
