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
  ads: { adsterra: { native: '5acceb1dde2cd706c24a7057c107a764', social: '341cb0b3079855e5746dfa8d4312aef5' } }, // the pop-up and the usual blocks come with the site's own Adsterra keys (see tools/siteads.mjs)
  indexnow: true,
};
