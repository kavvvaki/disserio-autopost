export default {
  id: 'evolunda',
  host: 'evolunda.disserio.com',
  brand: { name: 'Evolunda' },
  locales: ['en', 'ru'], // other languages follow after the owner accepts the design
  defaultLocale: 'en',
  indexable: true,
  delivery: 'assets',
  css: ['brand/fonts.css', 'brand/site.css'],
  scripts: { 'home.js': 'app/home.js', 'line.js': 'app/line.js', 'closer.js': 'app/closer.js', 'hunt.js': 'app/hunt.js', 'life.js': 'app/life.js' },
  rootBg: '#1f3bff',
  ads: {}, // the large pop-up window and the usual blocks come with the site's own Adsterra keys (see tools/siteads.mjs)
  indexnow: true,
};
