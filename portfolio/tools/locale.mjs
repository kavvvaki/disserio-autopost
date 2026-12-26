// Disserio locale engine, shared by static sites (root page script) and the Worker.
// Order: the visitor's saved choice (cookie "lang") → the browser's languages → the country's languages → English.
// The country is only a hint: it never overrides a language the browser asked for, and every page keeps a
// language switcher, so nobody is locked into a version.
export const COUNTRY_LANGS = {
  US: ['en', 'es'], GB: ['en'], IE: ['en', 'ga'], CA: ['en', 'fr'], AU: ['en'], NZ: ['en'], ZA: ['en', 'af', 'zu'], NG: ['en'], KE: ['en', 'sw'], GH: ['en'], IN: ['hi', 'en', 'bn', 'te', 'mr', 'ta', 'ur', 'gu', 'kn', 'ml', 'pa'], PK: ['ur', 'en'], BD: ['bn'], LK: ['si', 'ta', 'en'], NP: ['ne'],
  RU: ['ru'], BY: ['be', 'ru'], UA: ['uk', 'ru'], KZ: ['kk', 'ru'], UZ: ['uz', 'ru'], KG: ['ky', 'ru'], TJ: ['tg', 'ru'], TM: ['tk', 'ru'], AZ: ['az', 'ru'], AM: ['hy', 'ru'], GE: ['ka', 'ru'], MD: ['ro', 'ru'], MN: ['mn'],
  DE: ['de'], AT: ['de'], CH: ['de', 'fr', 'it'], LI: ['de'], LU: ['fr', 'de', 'lb'], BE: ['nl', 'fr', 'de'], NL: ['nl'], FR: ['fr'], MC: ['fr'], ES: ['es', 'ca', 'eu', 'gl'], AD: ['ca', 'es'], PT: ['pt'], IT: ['it'], SM: ['it'], VA: ['it'], MT: ['mt', 'en'],
  PL: ['pl'], CZ: ['cs'], SK: ['sk'], HU: ['hu'], RO: ['ro'], BG: ['bg'], GR: ['el'], CY: ['el', 'tr'], HR: ['hr'], SI: ['sl'], RS: ['sr'], BA: ['bs', 'hr', 'sr'], ME: ['sr'], MK: ['mk'], AL: ['sq'], XK: ['sq', 'sr'],
  SE: ['sv'], NO: ['no', 'nb'], DK: ['da'], FI: ['fi', 'sv'], IS: ['is'], EE: ['et', 'ru'], LV: ['lv', 'ru'], LT: ['lt'],
  TR: ['tr'], IL: ['he', 'ar'], IR: ['fa'], AF: ['fa', 'ps'], IQ: ['ar', 'ku'], SA: ['ar'], AE: ['ar', 'en'], QA: ['ar'], KW: ['ar'], BH: ['ar'], OM: ['ar'], YE: ['ar'], JO: ['ar'], LB: ['ar', 'fr'], SY: ['ar'], EG: ['ar'], LY: ['ar'], TN: ['ar', 'fr'], DZ: ['ar', 'fr'], MA: ['ar', 'fr'], SD: ['ar'],
  CN: ['zh'], TW: ['tw', 'zh'], HK: ['tw', 'zh', 'en'], MO: ['tw', 'zh', 'pt'], SG: ['en', 'zh', 'ms', 'ta'], JP: ['ja'], KR: ['ko'], KP: ['ko'], VN: ['vi'], TH: ['th'], LA: ['lo'], KH: ['km'], MM: ['my'], MY: ['ms', 'en'], ID: ['id'], PH: ['tl', 'en'], BN: ['ms'],
  MX: ['es'], GT: ['es'], HN: ['es'], SV: ['es'], NI: ['es'], CR: ['es'], PA: ['es'], CU: ['es'], DO: ['es'], PR: ['es', 'en'], CO: ['es'], VE: ['es'], EC: ['es'], PE: ['es'], BO: ['es'], CL: ['es'], AR: ['es'], UY: ['es'], PY: ['es', 'gn'], BR: ['pt'],
  ET: ['am'], TZ: ['sw', 'en'], UG: ['en', 'sw'], RW: ['rw', 'fr', 'en'], SN: ['fr'], CI: ['fr'], CM: ['fr', 'en'], CD: ['fr'], ML: ['fr'], BF: ['fr'], NE: ['fr'], MG: ['mg', 'fr'], AO: ['pt'], MZ: ['pt'],
};
// Old or alternative codes browsers still send: Norwegian 'no'/'nn' → 'nb', Hebrew 'iw', Indonesian 'in'.
export const ALIASES = { no: 'nb', nn: 'nb', iw: 'he', in: 'id', ji: 'yi', tl: 'fil' };
// Traditional Chinese lives at /tw/ (hreflang zh-Hant); a site without it gives these visitors the Simplified page.
const HANT = /^zh[-_](tw|hk|mo|hant)/;
const short = (s) => { const c = String(s || '').toLowerCase().split(/[-_]/)[0]; return ALIASES[c] || c; };
// Server side (Worker): request headers and Cloudflare's country.
export function pickLocale({ cookie = '', acceptLanguage = '', country = '' }, locales, def = 'en') {
  const saved = /(?:^|;\s*)lang=([a-z]{2,3})/.exec(cookie)?.[1];
  if (saved && locales.includes(saved)) return saved;
  const browser = acceptLanguage.toLowerCase().split(',').flatMap((p) => { const c = p.trim().split(';')[0]; return HANT.test(c) ? ['tw', 'zh'] : [short(c)]; }).filter(Boolean);
  const fromBrowser = browser.find((l) => locales.includes(l)); if (fromBrowser) return fromBrowser;
  const fromCountry = (COUNTRY_LANGS[country] || []).map((l) => ALIASES[l] || l).find((l) => locales.includes(l)); if (fromCountry) return fromCountry;
  return locales.includes(def) ? def : locales[0];
}
// Client side (static root page): the same order, as an inline script. Country comes from Cloudflare's
// /cdn-cgi/trace, only when the browser languages match nothing.
export function rootScript(locales, def = 'en') {
  const map = {}; for (const [c, ls] of Object.entries(COUNTRY_LANGS)) { const hit = ls.map((l) => ALIASES[l] || l).find((l) => locales.includes(l)); if (hit) map[c] = hit; }
  return `(function(){var L=${JSON.stringify(locales)},M=${JSON.stringify(map)},A=${JSON.stringify(ALIASES)},go=function(l){location.replace('/'+l+'/'+location.search)};
var m=/(?:^|;\\s*)lang=([a-z]{2,3})/.exec(document.cookie);if(m&&L.indexOf(m[1])>-1)return go(m[1]);
var s=navigator.languages||[navigator.language||''];for(var i=0;i<s.length;i++){var c=String(s[i]).toLowerCase().split(/[-_]/)[0];c=A[c]||c;if(${HANT}i.test(s[i])&&L.indexOf('tw')>-1)return go('tw');if(L.indexOf(c)>-1)return go(c)}
var t=setTimeout(function(){go('${def}')},1500);fetch('/cdn-cgi/trace').then(function(r){return r.text()}).then(function(x){var k=(/loc=([A-Z]{2})/.exec(x)||[])[1];clearTimeout(t);go(M[k]||'${def}')}).catch(function(){clearTimeout(t);go('${def}')})})()`;
}
// Remembers a language the visitor picks in any switcher (links carry hreflang), for a year. A visitor who came from a search
// to a page in another language than the phone or browser speaks is offered the same page in that language: a small button,
// never a forced move (search engines ask for that), shown until it is used or closed.
export const OFFER = { en: 'Open in English', sl: 'Odpri v slovenščini', ur: 'اردو میں کھولیں', fil: 'Buksan sa Filipino', ru: 'Открыть на русском', de: 'Auf Deutsch öffnen', es: 'Abrir en español', fr: 'Ouvrir en français', it: 'Apri in italiano', pt: 'Abrir em português', nl: 'Openen in het Nederlands', pl: 'Otwórz po polsku', tr: 'Türkçe aç', uk: 'Відкрити українською', kk: 'Қазақша ашу', vi: 'Mở bằng tiếng Việt', id: 'Buka dalam bahasa Indonesia', zh: '用中文打开', ja: '日本語で開く', ko: '한국어로 열기', ar: 'افتح بالعربية', hi: 'हिन्दी में खोलें', th: 'เปิดเป็นภาษาไทย', cs: 'Otevřít česky', sv: 'Öppna på svenska', he: 'פתיחה בעברית', fa: 'باز کردن به فارسی', ro: 'Deschide în română', hu: 'Megnyitás magyarul', el: 'Άνοιγμα στα ελληνικά', fi: 'Avaa suomeksi', da: 'Åbn på dansk', nb: 'Åpne på norsk', sk: 'Otvoriť po slovensky', hr: 'Otvori na hrvatskom', sr: 'Отвори на српском', bg: 'Отвори на български', ms: 'Buka dalam bahasa Melayu', lt: 'Atidaryti lietuviškai', lv: 'Atvērt latviski', et: 'Ava eesti keeles', bn: 'বাংলায় খুলুন', sw: 'Fungua kwa Kiswahili' };
export const rememberScript = `document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[hreflang]');if(a&&a.hreflang&&a.hreflang!=='x-default')document.cookie='lang='+(a.hreflang==='zh-Hant'?'tw':a.hreflang.split('-')[0])+';path=/;max-age=31536000;samesite=lax'});
(function(){try{if(/(?:^|; )lang=/.test(document.cookie)||localStorage.getItem('lang-offer'))return;var A=${JSON.stringify(ALIASES)},T=${JSON.stringify(OFFER)},h=document.documentElement.lang.split('-')[0],s=navigator.languages||[navigator.language||''],c=String(s[0]).toLowerCase().split(/[-_]/)[0];c=A[c]||c;if(!c||c===h||!T[c])return;for(var i=0;i<s.length;i++){var x=String(s[i]).toLowerCase().split(/[-_]/)[0];if((A[x]||x)===h&&h!=='en')return}
var l=document.querySelector('link[rel="alternate"][hreflang="'+c+'"]');if(!l)return;var u=new URL(l.href),d=document.createElement('div');d.lang=c;d.dir=/^(ar|he|fa|ur)$/.test(c)?'rtl':'ltr';d.style.cssText='position:fixed;inset:var(--offer,'+(document.documentElement.dir==='rtl'?'72px auto auto 12px':'72px 12px auto auto')+');z-index:40;display:flex;align-items:center;gap:2px;background:#16201c;color:#fff;border-radius:99px;box-shadow:0 10px 30px -8px rgba(0,0,0,.55);font:600 15px/1.2 system-ui,sans-serif;max-width:calc(100vw - 24px)';
var a=document.createElement('a');a.href=u.pathname+location.search+location.hash;a.hreflang=c;a.textContent=T[c];a.style.cssText='color:#fff;text-decoration:none;padding:13px 4px 13px 18px';var b=document.createElement('button');b.type='button';b.textContent='×';b.setAttribute('aria-label','×');b.style.cssText='all:unset;cursor:pointer;color:#fff;font-size:22px;line-height:1;padding:10px 16px';b.onclick=function(){try{localStorage.setItem('lang-offer','0')}catch(e){}d.remove()};d.append(a,b);document.body.append(d);document.addEventListener('pointerdown',function(e){if(!d.contains(e.target))d.remove()},{once:true,capture:true})}catch(e){}})();`;

// The language panel (tools/lang.js) is one file per site; the short hash makes browsers take a new version at once.
import { readFileSync } from 'node:fs'; import { createHash } from 'node:crypto';
export const langPanel = `<script src="/lang.js?${createHash('md5').update(readFileSync(new URL('./lang.js', import.meta.url))).digest('hex').slice(0, 8)}" defer></script>`;
