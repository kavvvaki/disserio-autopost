// Content packs: a site's goods, phrases and other long lists live in <pack>/i18n/<language>.mjs. English and Russian are built from the
// site's own data files; every other language is a translated file that is picked up as soon as it exists.
import { readdirSync } from 'node:fs'; import { fileURLToPath } from 'node:url';
export const NATIVE = { en: 'English', ru: 'Русский', de: 'Deutsch', es: 'Español', fr: 'Français', it: 'Italiano', pt: 'Português', nl: 'Nederlands', pl: 'Polski', tr: 'Türkçe', uk: 'Українська', id: 'Bahasa Indonesia', vi: 'Tiếng Việt', kk: 'Қазақша', zh: '中文', ja: '日本語', ko: '한국어', ar: 'العربية', hi: 'हिन्दी', th: 'ไทย', cs: 'Čeština', sv: 'Svenska', he: 'עברית', fa: 'فارسی', ro: 'Română', hu: 'Magyar', el: 'Ελληνικά', fi: 'Suomi', da: 'Dansk', nb: 'Norsk', sk: 'Slovenčina', hr: 'Hrvatski', sr: 'Српски', bg: 'Български', ms: 'Bahasa Melayu', lt: 'Lietuvių', lv: 'Latviešu', et: 'Eesti', bn: 'বাংলা', sw: 'Kiswahili' };
const OG = { en: 'en_US', zh: 'zh_CN', ja: 'ja_JP', ko: 'ko_KR', ar: 'ar_AR', hi: 'hi_IN', uk: 'uk_UA', kk: 'kk_KZ', cs: 'cs_CZ', sv: 'sv_SE', he: 'he_IL', fa: 'fa_IR', el: 'el_GR', da: 'da_DK', sr: 'sr_RS', ms: 'ms_MY', et: 'et_EE', bn: 'bn_IN', sw: 'sw_KE', vi: 'vi_VN', pt: 'pt_BR' };
export const ogLocale = (l) => OG[l] || `${l}_${l.toUpperCase()}`;
export const isRtl = (l) => ['ar', 'he', 'fa'].includes(l);
export async function loadWords(url) {
  const out = {}; for (const f of readdirSync(fileURLToPath(url))) { const l = /^([a-z]{2,3})\.mjs$/.exec(f)?.[1]; if (l && l !== 'en' && l !== 'ru') out[l] = (await import(new URL(f, url).href)).default; }
  return out;
}
