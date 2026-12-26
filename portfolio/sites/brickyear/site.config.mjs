import { readyLocales } from '../../tools/words.mjs';
export default {
  id: 'brickyear',
  host: 'brickyear.disserio.com',
  brand: { name: 'Brickyear' },
  locales: await readyLocales(import.meta.url), // every complete translation
  defaultLocale: 'en',
  indexable: true,
  delivery: 'assets',
  css: ['brand/fonts.css', 'brand/site.css'],
  scripts: Object.fromEntries(['atlas', 'years', 'mesh', 'compare', 'decade', 'guess', 'poster'].map((n) => [`${n}.js`, `app/${n}.js`])),
  rootBg: '#a9cfc5',
  ads: { top: true, adsterra: { native: 'ca76ad1b036736abc665c03f0f02a5c4', b300: '23d6b0e1e8806e3711c179dd2c9d8ec5', b728: '29fe0d3dcd9543abc648481d4b89589e', b320: '40d0b8b907f439bd4136245e571d8932', social: 'daa9bf33d2b53400a369b31d84a97253' } }, // the pop-up and the usual blocks come with the site's own Adsterra keys (see tools/siteads.mjs)
  indexnow: true,
};
