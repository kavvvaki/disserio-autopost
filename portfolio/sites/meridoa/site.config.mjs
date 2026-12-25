export default {
  id: 'meridoa',
  host: 'meridoa.disserio.com',
  brand: { name: 'Meridoa' },
  locales: ['en', 'ru'], // the other 38 follow after the owner accepts the design
  defaultLocale: 'en',
  indexable: true,
  delivery: 'assets',
  css: ['brand/fonts.css', 'brand/site.css'],
  scripts: { 'home.js': 'app/home.js', 'city.js': 'app/city.js' },
  rootBg: '#eeedf6',
  ads: {}, // the large pop-up window and the usual blocks come with the site's own Adsterra keys (see tools/siteads.mjs)
  indexnow: true,
};
