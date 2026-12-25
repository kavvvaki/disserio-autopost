export default {
  id: 'strutvia',
  host: 'strutvia.disserio.com',
  brand: { name: 'Strutvia' },
  locales: ['en', 'ru'], // other languages follow after the owner accepts the design
  defaultLocale: 'en',
  indexable: true,
  delivery: 'assets',
  css: ['brand/fonts.css', 'brand/site.css'],
  scripts: { 'home.js': 'app/home.js', 'build.js': 'app/build.js', 'kinds.js': 'app/kinds.js', 'why.js': 'app/why.js' },
  rootBg: '#f8bcc6',
  ads: { adsterra: { native: 'd8930f6f0065ffdc6237c41f20c85d54', social: '01b0168ad923b7c8f520079cacc098b9' } }, // the pop-up and the usual blocks come with the site's own Adsterra keys (see tools/siteads.mjs)
  indexnow: true,
};
