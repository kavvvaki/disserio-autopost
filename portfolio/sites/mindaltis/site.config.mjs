export default {
  id: 'mindaltis',
  host: 'mindaltis.disserio.com',
  brand: { name: 'Mindaltis' },
  locales: ['en', 'ru'], // the other 38 follow after the owner accepts the design
  defaultLocale: 'en',
  indexable: true,
  delivery: 'assets',
  css: ['brand/fonts.css', 'brand/site.css'],
  scripts: { 'home.js': 'app/home.js', 'test.js': 'app/test.js', 'report.js': 'app/report.js' },
  rootBg: '#0c3330',
  ads: {}, // a paid site: one native block on the articles later, never a pop-up
  indexnow: true,
};
