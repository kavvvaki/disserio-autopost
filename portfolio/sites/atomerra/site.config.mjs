export default {
  id: 'atomerra',
  host: 'atomerra.disserio.com',
  brand: { name: 'Atomerra' },
  locales: ['en', 'ru'], // other languages follow after the owner accepts the design
  defaultLocale: 'en',
  indexable: true,
  delivery: 'assets',
  css: ['brand/fonts.css', 'brand/site.css'],
  scripts: { 'home.js': 'app/home.js', 'build.js': 'app/build.js', 'all.js': 'app/all.js', 'mol.js': 'app/mol.js', 'twins.js': 'app/twins.js' },
  rootBg: '#2fd0bf',
  ads: { adsterra: { native: '7a4e4f9e13b8d20c0d69017bd1012684', social: '3dfb659c610edab0a082f2e8e171bc49' } }, // the pop-up and the usual blocks come with the site's own Adsterra keys (see tools/siteads.mjs)
  indexnow: true,
};
