export default {
  id: 'normal-office',
  host: 'normallife.disserio.com',
  brand: { name: 'Normal Life Office' },
  locales: ['en', 'ru', 'de', 'es', 'fr', 'it', 'pt', 'nl', 'pl', 'tr', 'uk', 'id', 'vi', 'kk', 'zh', 'ja', 'ko', 'ar', 'hi', 'th', 'cs', 'sv', 'he', 'fa', 'ro', 'hu', 'el', 'fi', 'da', 'nb', 'sk', 'hr', 'sr', 'bg', 'ms', 'lt', 'lv', 'et', 'bn', 'sw'],
  defaultLocale: 'en',
  indexable: true,
  delivery: 'assets', // exported by tools/static/export.mjs, served by an assets-only Worker
  css: ['brand/fonts.css', 'brand/site.css', 'brand/v2.css'],
  scripts: { 'app.js': 'app/app.js' },
  rootBg: '#0c1f19',
  ads: { top: true, adsense: 'ca-pub-6333627116855311', adsterra: { native: '4390b55c621e51223ee6ed34f8b0292b', b300: '1101f44222905ecc9fc4db39aa15e4f4', b728: 'f0087718ead9ea5f252e8430a1dcf479', b320: '2a30239d7fb9f4b9d7494e2551cd763b', social: '5287d213e34372a25504b200b75e0829' } },
  indexnow: true,
};
