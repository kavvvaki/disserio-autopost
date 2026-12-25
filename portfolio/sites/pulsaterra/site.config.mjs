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
  ads: { adsterra: { native: '1000425243cc37c8d66b3efb1d150c14', social: 'af1c78813f40abbb3af7f8117b5bb216' } }, // the pop-up and the usual blocks come with the site's own Adsterra keys (see tools/siteads.mjs)
  indexnow: true,
};
