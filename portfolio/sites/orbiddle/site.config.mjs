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
  ads: {}, // a free site: the usual blocks and the pop-up, once Adsterra gives the keys
  indexnow: true,
};
