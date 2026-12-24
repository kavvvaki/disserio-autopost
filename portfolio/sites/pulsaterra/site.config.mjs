export default {
  id: 'pulsaterra',
  host: 'pulsaterra.disserio.com',
  brand: { name: 'Pulsaterra' },
  locales: ['en', 'ru'], // place names are ready for all 40, texts follow after the owner accepts the design
  defaultLocale: 'en',
  indexable: true,
  delivery: 'assets',
  css: ['brand/fonts.css', 'brand/site.css'],
  scripts: { 'home.js': 'app/home.js', 'near.js': 'app/near.js', 'power.js': 'app/power.js' },
  rootBg: '#d9e0e3',
  ads: {}, // no advertising beside warnings; paid alerts come later
  indexnow: true,
};
