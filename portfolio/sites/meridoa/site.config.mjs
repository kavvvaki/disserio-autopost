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
  ads: { adsterra: { native: 'aec741c9126946c689ad73065e6642e9', social: 'bfb263f9008e8ffdbf6312a55f443a5d' } }, // the pop-up and the usual blocks come with the site's own Adsterra keys (see tools/siteads.mjs)
  indexnow: true,
};
