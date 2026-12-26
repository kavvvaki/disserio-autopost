import { readyLocales } from '../../tools/words.mjs';
export default {
  id: 'stowaria',
  host: 'stowaria.disserio.com',
  brand: { name: 'Stowaria' },
  locales: await readyLocales(import.meta.url, ['i18n', 'atlas/i18n']), // every complete translation of both packs
  defaultLocale: 'en',
  indexable: true,
  delivery: 'assets',
  css: ['brand/fonts.css', 'brand/site.css'],
  scripts: Object.fromEntries(['atlas', 'day', 'straits', 'guess', 'find', 'land', 'compare', 'top'].map((n) => [`${n}.js`, `app/${n}.js`])),
  rootBg: '#0a1c3f',
  ads: { top: true, adsterra: { native: 'c5a8245e8f5e08bb255e2588aac86860', b300: 'd7d683c7809866c58b862969825a2baf', b728: '7620e11ed74476bfd8324f166e3bf1c8', b320: 'b0f203cca7521819376e3646074183ff', social: 'b5bcb3184dc2361f38618f9cad8b61ee' } }, // the pop-up and the usual blocks come with the site's own Adsterra keys (see tools/siteads.mjs)
  indexnow: true,
};
