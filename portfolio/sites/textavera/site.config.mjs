import { readyLocales } from '../../tools/words.mjs';
export default {
  id: 'textavera',
  host: 'textavera.disserio.com',
  brand: { name: 'Textavera' },
  locales: await readyLocales(import.meta.url, ['i18n', 'ai/i18n'], ['en', 'ru', 'kk']), // every complete translation of both packs
  defaultLocale: 'en',
  indexable: true,
  css: ['brand/fonts.css', 'brand/site.css'],
  scripts: { 'work.js': 'app/work.js', 'tools.js': 'app/tools.js', 'ai.js': 'app/ai.js', 'detect.js': 'app/detect.js' },
  rootBg: '#20262d',
  indexnow: true,
  // The owner, 26.12.2026: no advertising on this site. There are no ad keys here and no ad code in the pages.
};
