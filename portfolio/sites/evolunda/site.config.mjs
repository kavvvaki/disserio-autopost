import { readyLocales } from '../../tools/words.mjs';
export default {
  id: 'evolunda',
  host: 'evolunda.disserio.com',
  brand: { name: 'Evolunda' },
  locales: await readyLocales(import.meta.url, ['i18n', 'tree/i18n']), // every complete translation
  defaultLocale: 'en',
  indexable: true,
  delivery: 'assets',
  css: ['brand/fonts.css', 'brand/site.css'],
  scripts: { 'top.js': 'app/top.js', 'home.js': 'app/home.js', 'line.js': 'app/line.js', 'closer.js': 'app/closer.js', 'hunt.js': 'app/hunt.js', 'life.js': 'app/life.js' },
  rootBg: '#6b00c9',
  ads: { top: true, adsterra: { native: 'ae7bdd44c3c4a9bc1df7bf79beb65e0b', b300: 'c54e8f66b792153c83e30a431080a204', b728: 'c05296f05f59e16398984226479a70f3', b320: '267d6574fb0285468ad255b4f9c058f8', social: 'ff726dab009d55552c61e471cd070919' } }, // the pop-up and the usual blocks come with the site's own Adsterra keys (see tools/siteads.mjs)
  indexnow: true,
};
