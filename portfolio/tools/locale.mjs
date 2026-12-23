// Disserio locale engine, shared by static sites (root page script) and the Worker.
// Order: the visitor's saved choice (cookie "lang") → the language of the visitor's country → English.
// Where a country has several of our languages the browser chooses among them. If the country is unknown the
// browser's languages are used. Only the root address redirects, and every page keeps a language switcher.
export const COUNTRY_LANGS = {
  US: ['en', 'es'], GB: ['en'], IE: ['en', 'ga'], CA: ['en', 'fr'], AU: ['en'], NZ: ['en'], ZA: ['en', 'af', 'zu'], NG: ['en'], KE: ['en', 'sw'], GH: ['en'], IN: ['hi', 'en', 'bn', 'te', 'mr', 'ta', 'ur', 'gu', 'kn', 'ml', 'pa'], PK: ['ur', 'en'], BD: ['bn'], LK: ['si', 'ta', 'en'], NP: ['ne'],
  RU: ['ru'], BY: ['be', 'ru'], UA: ['uk', 'ru'], KZ: ['kk', 'ru'], UZ: ['uz', 'ru'], KG: ['ky', 'ru'], TJ: ['tg', 'ru'], TM: ['tk', 'ru'], AZ: ['az', 'ru'], AM: ['hy', 'ru'], GE: ['ka', 'ru'], MD: ['ro', 'ru'], MN: ['mn'],
  DE: ['de'], AT: ['de'], CH: ['de', 'fr', 'it'], LI: ['de'], LU: ['fr', 'de', 'lb'], BE: ['nl', 'fr', 'de'], NL: ['nl'], FR: ['fr'], MC: ['fr'], ES: ['es', 'ca', 'eu', 'gl'], AD: ['ca', 'es'], PT: ['pt'], IT: ['it'], SM: ['it'], VA: ['it'], MT: ['mt', 'en'],
  PL: ['pl'], CZ: ['cs'], SK: ['sk'], HU: ['hu'], RO: ['ro'], BG: ['bg'], GR: ['el'], CY: ['el', 'tr'], HR: ['hr'], SI: ['sl'], RS: ['sr'], BA: ['bs', 'hr', 'sr'], ME: ['sr'], MK: ['mk'], AL: ['sq'], XK: ['sq', 'sr'],
  SE: ['sv'], NO: ['no', 'nb'], DK: ['da'], FI: ['fi', 'sv'], IS: ['is'], EE: ['et', 'ru'], LV: ['lv', 'ru'], LT: ['lt'],
  TR: ['tr'], IL: ['he', 'ar'], IR: ['fa'], AF: ['fa', 'ps'], IQ: ['ar', 'ku'], SA: ['ar'], AE: ['ar', 'en'], QA: ['ar'], KW: ['ar'], BH: ['ar'], OM: ['ar'], YE: ['ar'], JO: ['ar'], LB: ['ar', 'fr'], SY: ['ar'], EG: ['ar'], LY: ['ar'], TN: ['ar', 'fr'], DZ: ['ar', 'fr'], MA: ['ar', 'fr'], SD: ['ar'],
  CN: ['zh'], TW: ['zh'], HK: ['zh', 'en'], MO: ['zh', 'pt'], SG: ['en', 'zh', 'ms', 'ta'], JP: ['ja'], KR: ['ko'], KP: ['ko'], VN: ['vi'], TH: ['th'], LA: ['lo'], KH: ['km'], MM: ['my'], MY: ['ms', 'en'], ID: ['id'], PH: ['tl', 'en'], BN: ['ms'],
  MX: ['es'], GT: ['es'], HN: ['es'], SV: ['es'], NI: ['es'], CR: ['es'], PA: ['es'], CU: ['es'], DO: ['es'], PR: ['es', 'en'], CO: ['es'], VE: ['es'], EC: ['es'], PE: ['es'], BO: ['es'], CL: ['es'], AR: ['es'], UY: ['es'], PY: ['es', 'gn'], BR: ['pt'],
  ET: ['am'], TZ: ['sw', 'en'], UG: ['en', 'sw'], RW: ['rw', 'fr', 'en'], SN: ['fr'], CI: ['fr'], CM: ['fr', 'en'], CD: ['fr'], ML: ['fr'], BF: ['fr'], NE: ['fr'], MG: ['mg', 'fr'], AO: ['pt'], MZ: ['pt'],
};
// Old or alternative codes browsers still send: Norwegian 'no'/'nn' → 'nb', Hebrew 'iw', Indonesian 'in'.
export const ALIASES = { no: 'nb', nn: 'nb', iw: 'he', in: 'id', ji: 'yi' };
const short = (s) => { const c = String(s || '').toLowerCase().split(/[-_]/)[0]; return ALIASES[c] || c; };
// Server side (Worker): request headers and Cloudflare's country.
export function pickLocale({ cookie = '', acceptLanguage = '', country = '' }, locales, def = 'en') {
  const saved = /(?:^|;\s*)lang=([a-z]{2,3})/.exec(cookie)?.[1];
  if (saved && locales.includes(saved)) return saved;
  const browser = acceptLanguage.toLowerCase().split(',').map((p) => short(p.trim().split(';')[0])).filter(Boolean), en = locales.includes(def) ? def : locales[0];
  if (!/^[A-Z]{2}$/.test(country) || country === 'XX') return browser.find((l) => locales.includes(l)) || en; // XX: Cloudflare does not know
  const here = countryLocales(country, locales); return browser.find((l) => here.includes(l)) || here[0] || en;
}
export const countryLocales = (country, locales) => (COUNTRY_LANGS[country] || []).map((l) => ALIASES[l] || l).filter((l) => locales.includes(l));
// Client side (static root page): the same order, as an inline script. The country comes from Cloudflare's
// /cdn-cgi/trace; if it does not answer in 1.5 s the browser's languages decide.
export function rootScript(locales, def = 'en') {
  const map = {}; for (const c of Object.keys(COUNTRY_LANGS)) { const here = countryLocales(c, locales); if (here.length) map[c] = here; }
  return `(function(){var L=${JSON.stringify(locales)},M=${JSON.stringify(map)},A=${JSON.stringify(ALIASES)},done=0,go=function(l){if(done)return;done=1;location.replace('/'+l+'/'+location.search)};
var m=/(?:^|;\\s*)lang=([a-z]{2,3})/.exec(document.cookie);if(m&&L.indexOf(m[1])>-1)return go(m[1]);
var s=navigator.languages||[navigator.language||''],pick=function(W){for(var i=0;i<s.length;i++){var c=String(s[i]).toLowerCase().split(/[-_]/)[0];c=A[c]||c;if(W.indexOf(c)>-1)return c}},own=function(){go(pick(L)||'${def}')};
setTimeout(own,1500);fetch('/cdn-cgi/trace').then(function(r){return r.text()}).then(function(x){var k=(/loc=([A-Z]{2})/.exec(x)||[])[1];if(!k||k==='XX')return own();var W=M[k]||[];go(pick(W)||W[0]||'${def}')}).catch(own)})()`;
}
// Remembers a language the visitor picks in any switcher (links carry hreflang), for a year.
export const rememberScript = `document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[hreflang]');if(a&&a.hreflang&&a.hreflang!=='x-default')document.cookie='lang='+a.hreflang.split('-')[0]+';path=/;max-age=31536000;samesite=lax'});`;
