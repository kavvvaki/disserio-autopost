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
  ads: { adsterra: { native: 'ca76ad1b036736abc665c03f0f02a5c4', social: 'daa9bf33d2b53400a369b31d84a97253' } }, // the pop-up and the usual blocks come with the site's own Adsterra keys (see tools/siteads.mjs)
  indexnow: true,
};
