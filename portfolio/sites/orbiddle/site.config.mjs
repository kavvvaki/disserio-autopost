export default {
  id: 'orbiddle',
  host: 'orbiddle.disserio.com',
  brand: { name: 'Orbiddle' },
  locales: ['en', 'ru', 'es', 'de', 'fr', 'it', 'pt', 'tr', 'pl', 'uk', 'kk'], // word lists are ready for all 40
  defaultLocale: 'en',
  indexable: true,
  delivery: 'assets',
  css: ['brand/fonts.css', 'brand/site.css'],
  scripts: { 'home.js': 'app/home.js', 'play.js': 'app/play.js', 'print.js': 'app/print.js' },
  rootBg: '#ffc629',
  ads: { adsterra: { native: '89f1b2ac430deb7498c685bfa186fd3e', b300: '3257ade165cbcfd3143a800d995261d2', b728: 'dbf42d8cddf859c52df22db60211b136', b320: '28cc13c41088c6cbde8043a48e8ea455', social: '5d3710fabebdd2ca60cb401265b201f4' } }, // the pop-up and the usual blocks come with the site's own Adsterra keys (see tools/siteads.mjs)
  indexnow: true,
};
