// Mechanica's language order: the visitor's saved choice (cookie "lang") → the language of the visitor's country → English.
// Where a country has several of our languages the browser chooses among them. If the country is unknown the browser's
// languages are used. Kept apart from tools/locale.mjs so that the other sites do not change with this one.
import { COUNTRY_LANGS, ALIASES } from '../locale.mjs';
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
// readerFirst (Mindaltis): a browser set to a language other than English shows what its owner reads, so it beats the country;
// an English browser says little and the country decides. A Russian reader abroad or behind a VPN then gets Russian.
export function rootScript(locales, def = 'en', readerFirst = false) {
  const map = {}; for (const c of Object.keys(COUNTRY_LANGS)) { const here = countryLocales(c, locales); if (here.length) map[c] = here; }
  return `(function(){var L=${JSON.stringify(locales)},M=${JSON.stringify(map)},A=${JSON.stringify(ALIASES)},done=0,go=function(l){if(done)return;done=1;location.replace('/'+l+'/'+location.search)};
var m=/(?:^|;\\s*)lang=([a-z]{2,3})/.exec(document.cookie);if(m&&L.indexOf(m[1])>-1)return go(m[1]);
var s=navigator.languages||[navigator.language||''],pick=function(W){for(var i=0;i<s.length;i++){var c=String(s[i]).toLowerCase().split(/[-_]/)[0];c=A[c]||c;if(W.indexOf(c)>-1)return c}},own=function(){go(pick(L)||'${def}')};
${readerFirst ? `var f=String(s[0]).toLowerCase().split(/[-_]/)[0];f=A[f]||f;if(f!=='en'&&L.indexOf(f)>-1)return go(f);\n` : ''}setTimeout(own,1500);fetch('/cdn-cgi/trace').then(function(r){return r.text()}).then(function(x){var k=(/loc=([A-Z]{2})/.exec(x)||[])[1];if(!k||k==='XX')return own();var W=M[k]||[];go(pick(W)||W[0]||${readerFirst ? 'pick(L)||' : ''}'${def}')}).catch(own)})()`;
}
