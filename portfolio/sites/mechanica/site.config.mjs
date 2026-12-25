export default {
  id: 'mechanica',
  host: 'mechanica.disserio.com',
  brand: { name: 'Mechanica' },
  locales: ['en', 'ru', 'kk', 'de', 'es', 'fr', 'pt', 'tr', 'it', 'uk', 'pl', 'nl', 'hi', 'ar', 'zh', 'ko', 'ja', 'sw', 'ms', 'bg', 'id'], // the other 23 follow as they are translated
  defaultLocale: 'en',
  indexable: true,
  delivery: 'assets',
  css: ['brand/fonts.css', 'brand/site.css'],
  scripts: { 'app.js': 'app/engine.js', 'planetary.js': 'app/planet.js', 'differential.js': 'app/start-differential.js', 'brake.js': 'app/start-brake.js', 'pump.js': 'app/start-pump.js', 'motor.js': 'app/start-motor.js', 'sections.js': 'app/sections.js', 'workshop.js': 'app/workshop.js', 'sheets.js': 'app/sheets.js', 'lab3d.js': 'app/lab3d.js' },
  rootBg: '#101214',
  ads: { adsense: 'ca-pub-6333627116855311', adsterra: { native: 'da750de48737acbe8a295447ef909416', social: 'fb82769eda747d53372010b27e27ad02' } }, // one native block; the pop-up comes with the site's own Social Bar key (social)
  indexnow: true,
  yandex: '455663ab5b0a2ae9', // Yandex Webmaster ownership code, public by design; keep it, Yandex checks it again
};
