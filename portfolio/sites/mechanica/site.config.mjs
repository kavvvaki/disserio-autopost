export default {
  id: 'mechanica',
  host: 'mechanica.disserio.com',
  brand: { name: 'Mechanica' },
  locales: ['en', 'ru'], // 40 languages before launch
  defaultLocale: 'en',
  indexable: true,
  delivery: 'assets',
  css: ['brand/fonts.css', 'brand/site.css'],
  scripts: { 'app.js': 'app/app.js' },
  rootBg: '#dde4df',
  ads: { adsense: 'ca-pub-6333627116855311' }, // Adsterra zones for this host are added before launch
  indexnow: true,
};
