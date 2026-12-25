export default {
  id: 'stowaria',
  host: 'stowaria.disserio.com',
  brand: { name: 'Stowaria' },
  locales: ['en', 'ru'], // other languages follow after the owner accepts the design
  defaultLocale: 'en',
  indexable: true,
  delivery: 'assets',
  css: ['brand/fonts.css', 'brand/site.css'],
  scripts: Object.fromEntries(['home', 'day', 'straits', 'guess', 'lanes', 'find'].map((n) => [`${n}.js`, `app/${n}.js`])),
  rootBg: '#b8a6ff',
  ads: { adsterra: { native: 'c5a8245e8f5e08bb255e2588aac86860', social: 'b5bcb3184dc2361f38618f9cad8b61ee' } }, // the pop-up and the usual blocks come with the site's own Adsterra keys (see tools/siteads.mjs)
  indexnow: true,
};
