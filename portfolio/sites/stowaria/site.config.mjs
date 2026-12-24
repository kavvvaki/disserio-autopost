export default {
  id: 'stowaria',
  host: 'stowaria.disserio.com',
  brand: { name: 'Stowaria' },
  locales: ['en', 'ru'], // other languages follow after the owner accepts the design
  defaultLocale: 'en',
  indexable: true,
  delivery: 'assets',
  css: ['brand/fonts.css', 'brand/site.css'],
  scripts: Object.fromEntries(['home', 'day', 'straits', 'guess', 'lanes', 'find'].map((n) => [`${n}.js`, `app/${n}.js`])),
  rootBg: '#b8a6ff',
  ads: {}, // free site with advertising; units are added when they exist in the Adsterra panel
  indexnow: true,
};
