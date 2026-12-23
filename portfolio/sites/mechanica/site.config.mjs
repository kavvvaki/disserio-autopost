export default {
  id: 'mechanica',
  host: 'mechanica.disserio.com',
  brand: { name: 'Mechanica' },
  locales: ['en', 'ru'], // 40 languages before launch
  defaultLocale: 'en',
  indexable: true,
  delivery: 'assets',
  css: ['brand/fonts.css', 'brand/site.css'],
  scripts: { 'app.js': 'app/engine.js', 'planetary.js': 'app/planet.js', 'lab3d.js': 'app/lab3d.js' },
  rootBg: '#101214',
  ads: { adsense: 'ca-pub-6333627116855311' }, // Adsterra zones for this host are added before launch
  indexnow: true,
};
