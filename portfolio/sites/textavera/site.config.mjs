import { readyLocales } from '../../tools/words.mjs';
export default {
  id: 'textavera',
  host: 'textavera.disserio.com',
  brand: { name: 'Textavera' },
  locales: await readyLocales(import.meta.url, ['i18n', 'ai/i18n', 'v2/i18n'], ['en', 'ru', 'kk']), // every complete translation of every pack
  defaultLocale: 'en',
  indexable: true,
  css: ['brand/fonts.css', 'brand/parts.css', 'brand/site.css'],
  scripts: { 'kit.js': 'app/kit.js', 'home.js': 'app/home.js', 'sci.js': 'app/sci.js', 'gram.js': 'app/gram.js', 'spell.js': 'app/spell.js', 'files.js': 'app/files.js', 'ocr.js': 'app/ocr.js', 'count.js': 'app/count.js', 'editor.js': 'app/editor.js', 'cab.js': 'app/cab.js', 'admin.js': 'app/admin.js', 'pdflib.js': 'app/pdflib.js', 'light.js': 'app/light.js', 'work.js': 'app/work.js', 'tools.js': 'app/tools.js', 'ai.js': 'app/ai.js', 'detect.js': 'app/detect.js', 'pdfed.js': 'app/pdfed.js', 'pdfwork.js': 'app/pdfwork.js' },
  rootBg: '#15171f',
  indexnow: true,
  // The owner, 26.12.2026: no advertising on this site. There are no ad keys here and no ad code in the pages.
};
