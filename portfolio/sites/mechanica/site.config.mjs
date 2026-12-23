export default {
  id: 'mechanica',
  host: 'mechanica.disserio.com',
  brand: { name: 'Mechanica' },
  locales: ['en', 'ru', 'kk', 'de', 'es', 'fr', 'pt', 'tr'], // 40 languages before launch
  defaultLocale: 'en',
  indexable: true,
  delivery: 'assets',
  css: ['brand/fonts.css', 'brand/site.css'],
  scripts: { 'app.js': 'app/engine.js', 'planetary.js': 'app/planet.js', 'differential.js': 'app/start-differential.js', 'brake.js': 'app/start-brake.js', 'pump.js': 'app/start-pump.js', 'motor.js': 'app/start-motor.js', 'sections.js': 'app/sections.js', 'workshop.js': 'app/workshop.js', 'sheets.js': 'app/sheets.js', 'lab3d.js': 'app/lab3d.js' },
  rootBg: '#101214',
  ads: { adsense: 'ca-pub-6333627116855311' }, // Adsterra zones for this host are added before launch
  indexnow: true,
};
