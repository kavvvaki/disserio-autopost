export default {
  id: 'space-atlas',
  host: 'stellary.disserio.com',
  brand: { name: 'Stellary' },
  locales: ['en', 'es', 'de', 'fr', 'pt', 'it', 'nl', 'pl', 'tr', 'ru', 'uk', 'kk', 'vi', 'id', 'zh', 'ja', 'ko', 'hi', 'th', 'cs', 'sv', 'ar', 'he', 'fa', 'ro', 'hu', 'el', 'fi', 'da', 'nb', 'sk', 'hr', 'bg', 'sr', 'ms', 'lt', 'lv', 'et', 'bn', 'sw'],
  defaultLocale: 'en',
  indexable: true,
  delivery: 'assets', // exported by tools/static/export.mjs, served by an assets-only Worker (free, unlimited)
  css: ['brand/fonts.css', 'brand/site.css'],
  scripts: { 'app.js': 'app/app.js', 'obs.js': 'app/observatory.js' },
  rootBg: '#02030a',
  ads: { top: true, adsense: 'ca-pub-6333627116855311', adsterra: { native: '494eeaa138f7789020868c89ce2b1a4c', b300: 'fb4fc3b7f23dc3d591dcd9c5b6d013bc', b728: '679728d904894efc4ab8cd63e28c0f5e', b320: '06be431894e4c90924abfc1424a37f6a', social: 'bb4b1924a48caa8793d35ef2ff44f8d5' } },
  indexnow: true,
};
