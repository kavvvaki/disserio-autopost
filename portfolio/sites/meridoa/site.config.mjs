export default {
  id: 'meridoa',
  host: 'meridoa.disserio.com',
  brand: { name: 'Meridoa' },
  locales: ['en', 'ru', 'es', 'de', 'fr', 'it', 'pt', 'tr', 'pl', 'uk', 'kk'], // the others follow in batches
  defaultLocale: 'en',
  indexable: true,
  delivery: 'assets',
  css: ['brand/fonts.css', 'brand/site.css'],
  scripts: { 'home.js': 'app/home.js', 'city.js': 'app/city.js', 'isle.js': 'app/isle.js', 'tools.js': 'app/tools.js', 'plus.js': 'app/plus.js', 'pages.js': 'app/pages.js' },
  rootBg: '#eef4fb',
  ads: { adsterra: { native: 'aec741c9126946c689ad73065e6642e9', b300: '2722470dea9ef3fbcbe04da3b756bd02', b728: '48d8e84fe0ae8e3bfd0b7ca1a67158e0', b320: '35da74c2a652c7a0b34246e256ed81d7', social: 'bfb263f9008e8ffdbf6312a55f443a5d' } }, // the pop-up and the usual blocks come with the site's own Adsterra keys (see tools/siteads.mjs)
  indexnow: true,
};
