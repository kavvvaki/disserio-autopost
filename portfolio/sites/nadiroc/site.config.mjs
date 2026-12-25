export default {
  id: 'nadiroc',
  host: 'nadiroc.disserio.com',
  brand: { name: 'Nadiroc' },
  locales: ['en', 'ru'], // place names are ready for all 40, texts follow after the owner accepts the design
  defaultLocale: 'en',
  indexable: true,
  delivery: 'assets',
  css: ['brand/fonts.css', 'brand/site.css'],
  scripts: { 'home.js': 'app/home.js', 'under.js': 'app/under.js', 'through.js': 'app/through.js', 'depths.js': 'app/depths.js' },
  rootBg: '#cbe05a',
  ads: { adsterra: { native: 'c62202c2ed4aeb1ab6ce72d2fba8af1d', social: '4453dd78e70242ee0eb45e4aea3aaaac' } }, // the pop-up and the usual blocks come with the site's own Adsterra keys (see tools/siteads.mjs)
  indexnow: true,
};
