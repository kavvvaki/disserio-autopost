export default {
  id: 'biosphere',
  host: 'biosphere.disserio.com',
  yandex: '455663ab5b0a2ae9', // Yandex Webmaster ownership code, public by design; keep it, Yandex checks it again
  brand: { name: 'BioSphere' },
  locales: ['en', 'ru'], // the other 38 follow as they are translated
  defaultLocale: 'en',
  indexable: true,
  delivery: 'assets',
  css: ['brand/fonts.css', 'brand/site.css'],
  scripts: { 'app.js': 'app/app.js', 'results.js': 'app/results.js' },
  rootBg: '#031e23',
  ads: { adsense: 'ca-pub-6333627116855311' }, // no Adsterra zones yet: they are created in the publisher panel
  indexnow: true,
};
