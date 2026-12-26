import { readyLocales } from '../../tools/words.mjs';
export default {
  id: 'corporate-bs',
  host: 'corporatebs.disserio.com',
  brand: { name: 'Corporate BS' },
  locales: await readyLocales(import.meta.url, ['i18n', 'words/i18n', 'ui/i18n']), // every complete translation
  defaultLocale: 'en',
  indexable: true,
  delivery: 'assets',
  css: ['brand/fonts.css', 'brand/site.css'],
  scripts: { 'app.js': 'app/app.js' },
  rootBg: '#0b1026',
  ads: { top: true, adsense: 'ca-pub-6333627116855311', adsterra: { native: '198fa60504b184dd5b81da40212ce722', b300: 'ab6d0e55cbb10dbd6a6b28fc26245912', b728: '6e3eecc2ed09769c8cddae9c02d7ddf2', b320: '74cfff5777056e9315691ad4d1bb76b7', social: 'f433602246766a0ae0a66a56ecb9d9d2' } },
  indexnow: true,
};
