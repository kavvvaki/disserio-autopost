export default {
  id: 'orbiddle',
  host: 'orbiddle.disserio.com',
  brand: { name: 'Orbiddle' },
  locales: ['en', 'ru'], // the other 38 follow after the owner accepts the design; word lists are ready for all 40
  defaultLocale: 'en',
  indexable: true,
  delivery: 'assets',
  css: ['brand/fonts.css', 'brand/site.css'],
  scripts: { 'home.js': 'app/home.js', 'play.js': 'app/play.js' },
  rootBg: '#ffc629',
  ads: {}, // the large pop-up window and the usual blocks come with the site's own Adsterra keys (see tools/siteads.mjs)
  indexnow: true,
};
