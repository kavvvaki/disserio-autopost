export default {
  id: 'mindaltis',
  host: 'mindaltis.disserio.com',
  brand: { name: 'Mindaltis' },
  locales: ['en', 'ru', 'es', 'id', 'nl', 'ar', 'it', 'pl', 'tr', 'vi', 'cs', 'th', 'hu', 'ro', 'nb', 'de', 'da', 'fi', 'bg', 'hr', 'sk', 'ms', 'et', 'kk', 'lt', 'bn', 'el', 'fa', 'fr', 'he', 'ko', 'lv', 'sr'], // the other 38 are translated and published by themselves
  defaultLocale: 'en',
  indexable: true,
  delivery: 'assets',
  css: ['brand/fonts.css', 'brand/site.css'],
  scripts: { 'home.js': 'app/home.js', 'game.js': 'app/game.js', 'course.js': 'app/course.js', 'duo.js': 'app/duo.js', 'progress.js': 'app/progress.js', 'plus.js': 'app/plus.js' },
  rootBg: '#e6e9f4',
  ads: { adsterra: { native: '5acceb1dde2cd706c24a7057c107a764', b300: '88eb6de3dae94fe63ff668d87a2a2e20', b728: '25a22b593dc9199caaa4022e831c0293', b320: '74903bb291e57401cca82344b637cc2f', social: '341cb0b3079855e5746dfa8d4312aef5' } }, // the pop-up and the usual blocks come with the site's own Adsterra keys (see tools/siteads.mjs)
  indexnow: true,
};
