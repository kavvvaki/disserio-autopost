import { ALL_LOCALES } from './render.mjs';
export default {
  id: 'personascope',
  host: 'personascope.disserio.com',
  brand: { name: 'PersonaScope' },
  locales: ALL_LOCALES,
  defaultLocale: 'en',
  indexable: true,
  delivery: 'assets',
  css: ['brand/fonts.css', 'brand/site.css'],
  scripts: { 'app.js': 'app/app.js' },
  rootBg: '#F4F5F9',
  ads: { adsense: 'ca-pub-6333627116855311', adsterra: { native: 'ad64c4df32f50f65be4de3f891a6c1f5', social: '9898e5057babee5adccac60cb7ab5fa2' } },
  indexnow: true,
};
