import { ALL_LOCALES } from './render.mjs';
export default {
  id: 'gamenexus',
  host: 'gamenexus.disserio.com',
  brand: { name: 'GameNexus' },
  locales: ALL_LOCALES,
  defaultLocale: 'en',
  indexable: true,
  delivery: 'assets',
  css: ['brand/fonts.css', 'brand/site.css'],
  scripts: { 'app.js': 'app/app.js' },
  rootBg: '#17352B',
  ads: { adsense: 'ca-pub-6333627116855311', adsterra: { native: 'fcfb81a3f1454cb06bec60c29e909542', social: '8dae69019849af349030d3fa27c9c2de' } },
  indexnow: true,
  // 26 more locales move to a second assets-only Worker (each Worker holds at most 20 000 files).
  shards: [{ worker: 'site-gamenexus-s2', locales: ['zh', 'ja', 'ko', 'ar', 'hi', 'th', 'cs', 'sv', 'he', 'fa', 'ro', 'hu', 'el', 'fi', 'da', 'nb', 'sk', 'hr', 'sr', 'bg', 'ms', 'lt', 'lv', 'et', 'bn', 'sw'] }],
};
