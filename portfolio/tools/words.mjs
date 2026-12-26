// Content packs: a site's goods, phrases and other long lists live in <pack>/i18n/<language>.mjs. English and Russian are built from the
// site's own data files; every other language is a translated file that is picked up as soon as it exists.
import { readdirSync } from 'node:fs'; import { fileURLToPath } from 'node:url';
export const NATIVE = { en: 'English', ru: 'Русский', de: 'Deutsch', es: 'Español', fr: 'Français', it: 'Italiano', pt: 'Português', nl: 'Nederlands', pl: 'Polski', tr: 'Türkçe', uk: 'Українська', id: 'Bahasa Indonesia', vi: 'Tiếng Việt', kk: 'Қазақша', zh: '中文', tw: '繁體中文', ja: '日本語', ko: '한국어', ar: 'العربية', hi: 'हिन्दी', th: 'ไทย', cs: 'Čeština', sv: 'Svenska', he: 'עברית', fa: 'فارسی', ur: 'اردو', ro: 'Română', hu: 'Magyar', el: 'Ελληνικά', fi: 'Suomi', da: 'Dansk', nb: 'Norsk', sk: 'Slovenčina', sl: 'Slovenščina', hr: 'Hrvatski', sr: 'Српски', bg: 'Български', ms: 'Bahasa Melayu', fil: 'Filipino', lt: 'Lietuvių', lv: 'Latviešu', et: 'Eesti', bn: 'বাংলা', sw: 'Kiswahili' };
const OG = { en: 'en_US', zh: 'zh_CN', tw: 'zh_TW', ur: 'ur_PK', sl: 'sl_SI', fil: 'fil_PH', ja: 'ja_JP', ko: 'ko_KR', ar: 'ar_AR', hi: 'hi_IN', uk: 'uk_UA', kk: 'kk_KZ', cs: 'cs_CZ', sv: 'sv_SE', he: 'he_IL', fa: 'fa_IR', el: 'el_GR', da: 'da_DK', sr: 'sr_RS', ms: 'ms_MY', et: 'et_EE', bn: 'bn_IN', sw: 'sw_KE', vi: 'vi_VN', pt: 'pt_BR' };
export const ogLocale = (l) => OG[l] || `${l}_${l.toUpperCase()}`;
export const isRtl = (l) => ['ar', 'he', 'fa', 'ur'].includes(l);
export async function loadWords(url) {
  const out = {}; for (const f of readdirSync(fileURLToPath(url))) { const l = /^([a-z]{2,3})\.mjs$/.exec(f)?.[1]; if (l && l !== 'en' && l !== 'ru') out[l] = (await import(new URL(f, url).href)).default; }
  return out;
}
// Languages of a site: English, Russian and every language whose files are all in place and have the same shape as the English ones.
// A new translation goes live by adding its files; a half-translated or outdated one stays out of the build by itself.
const keysOf = (o, p = '') => Object.entries(o).flatMap(([k, v]) => (v && typeof v === 'object' ? keysOf(v, `${p}${k}.`) : [`${p}${k}`]));
export async function readyLocales(base, folders = ['i18n'], first = ['en', 'ru']) {
  const order = Object.keys(NATIVE), out = [...first]; const packs = await Promise.all(folders.map(async (f) => { const dir = new URL(`./${f}/`, base), en = keysOf((await import(new URL('en.mjs', dir).href)).default); return { dir, en, have: new Set(readdirSync(fileURLToPath(dir))) }; }));
  for (const l of order) { if (out.includes(l) || !packs.every((p) => p.have.has(`${l}.mjs`))) continue; let ok = true; for (const p of packs) { const t = new Set(keysOf((await import(new URL(`${l}.mjs`, p.dir).href)).default)); if (p.en.some((k) => !t.has(k))) { ok = false; break; } } if (ok) out.push(l); }
  return out;
}
// Search results cut titles near 60 characters: drop the brand at the end, then the last items of the list after the colon, never the name itself.
const wide = (s) => [...s].reduce((n, c) => n + (/[\u1100-\u11ff\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]/.test(c) ? 2 : 1), 0);
export function fitTitle(title, max = 62) {
  let t = String(title).replace(/^(.+?) \(\1\)/, '$1'); if (wide(t) <= max) return t;
  t = t.replace(/\s+[|—–-]\s+[^|—–]{2,24}$/, (m) => (/[?:»”"]/.test(m) ? m : '')); if (wide(t) <= max) return t;
  const at = t.search(/[:：]\s?/); if (at < 0) return t; const colon = /[:：]\s?/.exec(t)[0], head = t.slice(0, at), items = t.slice(at + colon.length).split(/(?<=[،、，])\s?|(?<=,)\s+/);
  while (items.length > 1 && wide(head + colon + items.join(' ')) > max) items.pop();
  const rest = items.join(/[、，]/.test(t) ? '' : ' ').replace(/[,،、，]\s*$/, ''); return wide(head + colon + rest) > max + 8 && wide(head) > 18 ? head : head + colon + rest;
}
