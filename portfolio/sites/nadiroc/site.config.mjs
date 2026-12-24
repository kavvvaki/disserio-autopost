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
  ads: {}, // free site with advertising; units are added when they exist in the Adsterra panel
  indexnow: true,
};
