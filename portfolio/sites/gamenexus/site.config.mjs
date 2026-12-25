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
  ads: { adsense: 'ca-pub-6333627116855311', adsterra: { native: 'fcfb81a3f1454cb06bec60c29e909542', b300: 'f383fc13f19f46d2a6192cab057307ae', b728: '5bdd0524fa5948f820d94a926bd40bfa', b320: 'de7b14d506fae62e7e6e2eace2d9f12d', social: '8dae69019849af349030d3fa27c9c2de' } },
  indexnow: true,
  yandexVerification: '455663ab5b0a2ae9', // Yandex Webmaster ownership (optional field, read by tools/static/export.mjs for the root page)
  // Each assets-only Worker holds at most 20 000 files, so with ~2 100 pages per language the main Worker keeps six
  // languages (plus the shared media) and the rest go to language shards of eight (owner, 25.12.2026: more pages).
  shards: [
    { worker: 'site-gamenexus-s2', locales: ['it', 'nl', 'pl', 'tr', 'uk', 'kk', 'vi', 'id'] },
    { worker: 'site-gamenexus-s3', locales: ['zh', 'ja', 'ko', 'ar', 'hi', 'th', 'cs', 'sv'] },
    { worker: 'site-gamenexus-s4', locales: ['he', 'fa', 'ro', 'hu', 'el', 'fi', 'da', 'nb'] },
    { worker: 'site-gamenexus-s5', locales: ['sk', 'hr', 'sr', 'bg', 'ms', 'lt', 'lv', 'et'] },
    { worker: 'site-gamenexus-s6', locales: ['bn', 'sw'] },
  ],
};
