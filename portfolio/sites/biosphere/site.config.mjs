export default {
  id: 'biosphere',
  host: 'biosphere.disserio.com',
  yandex: '455663ab5b0a2ae9', // Yandex Webmaster ownership code, public by design; keep it, Yandex checks it again
  brand: { name: 'BioSphere' },
  locales: ['en', 'ru', 'de', 'es', 'fr', 'it', 'pt', 'nl', 'pl', 'tr', 'uk', 'vi', 'kk', 'ko', 'ar', 'hi', 'th', 'cs', 'sv', 'fa', 'ro', 'zh', 'ja', 'id', 'he', 'hu'], // the rest follow as they are translated
  defaultLocale: 'en',
  indexable: true,
  delivery: 'assets',
  css: ['brand/fonts.css', 'brand/site.css'],
  scripts: { 'app.js': 'app/app.js', 'results.js': 'app/results.js' },
  rootBg: '#031e23',
  ads: { adsense: 'ca-pub-6333627116855311', adsterra: { native: '6f658659b023c575fc1151be8396eb1f', b300: '9818b6e1d2cd775441c6ed257b1d9ab0', b728: '3c5fff8b2e211ee080519a9d35ad61d1', b320: '5312a1c3fbcf0bffeaea7b0f8c6d0a9d', social: '33df1a839c69c02333abf8a79059a8ef' } },
  indexnow: true,
};
