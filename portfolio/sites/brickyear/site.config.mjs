export default {
  id: 'brickyear',
  host: 'brickyear.disserio.com',
  brand: { name: 'Brickyear' },
  locales: ['en', 'ru'], // other languages follow after the owner accepts the design
  defaultLocale: 'en',
  indexable: true,
  delivery: 'assets',
  css: ['brand/fonts.css', 'brand/site.css'],
  scripts: Object.fromEntries(['city', 'decade', 'guess', 'poster'].map((n) => [`${n}.js`, `app/${n}.js`])),
  rootBg: '#e5472d',
  ads: {}, // paid site: no pop-up; one native block is added when its unit exists
  indexnow: true,
};
