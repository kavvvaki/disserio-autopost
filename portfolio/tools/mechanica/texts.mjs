// Flat view of a language file and the rules a translated string must pass.
export const flat = (o, p = '', r = {}) => { for (const [k, v] of Object.entries(o)) if (typeof v === 'string') r[p + k] = v; else if (v && typeof v === 'object') flat(v, `${p}${k}.`, r); return r; };
import shape from '../../sites/mechanica/i18n/en.mjs';
import ru from '../../sites/mechanica/i18n/ru.mjs';
// Texts that are the same in English and Russian are names, part ids and signs: no language changes them.
export const FIXED = (() => { const e = flat(shape), r = flat(ru); return Object.fromEntries(Object.keys(e).filter((k) => e[k] === r[k]).map((k) => [k, e[k]])); })();
export const build = (_en, t, o = shape, p = '') => { const f = (v, k) => (typeof v === 'string' ? t[p + k] : v && typeof v === 'object' ? build(_en, t, v, `${p}${k}.`) : v); return Array.isArray(o) ? o.map((v, i) => f(v, i)) : Object.fromEntries(Object.entries(o).map(([k, v]) => [k, f(v, k)])); };
const SCRIPT = { uk: 'Cyrillic', kk: 'Cyrillic', sr: 'Cyrillic', bg: 'Cyrillic', zh: 'Han', ja: 'Hiragana}\\p{Script=Katakana}\\p{Script=Han', ko: 'Hangul', ar: 'Arabic', fa: 'Arabic', ur: 'Arabic', he: 'Hebrew', hi: 'Devanagari', bn: 'Bengali', th: 'Thai', el: 'Greek' };
const west = (s) => s.replace(/[٠-٩۰-۹०-९০-৯๐-๙]/g, (d) => { const c = d.codePointAt(0); return String((c - [0x660, 0x6f0, 0x966, 0x9e6, 0xe50].find((b) => c >= b && c < b + 10)) % 10); });
const nums = (s) => (west(s.replace(/\{\w+\}|https?:\S+/g, '')).replace(/(\d)[.,\s\u00a0\u202f٫٬](?=\d)/g, '$1').match(/\d+/g) || []).sort().join(), marks = (s) => (s.match(/\{\w+\}|<[^>]+>|[\w.+-]+@[\w-]+(?:\.[\w-]+)+|https?:[^\s"<]+/g) || []).sort().join('|');
export function faults(l, en, t) {
  const f = []; if (typeof t !== 'string' || (!t.trim() && en.trim())) return ['empty']; if (marks(en) !== marks(t)) f.push('marks'); if (nums(en) !== nums(t)) f.push('numbers'); if (t.length > en.length * 2.8 + 24) f.push('long'); if (en.length > 60 && t.length < en.length * (['zh', 'ja', 'ko'].includes(l) ? 0.2 : 0.4)) f.push('short');
  const words = en.replace(/<[^>]+>|\{\w+\}/g, '').match(/[a-z]{4,}/g) || [], s = SCRIPT[l]; if (s && words.length > 1 && !new RegExp(`[\\p{Script=${s}}]`, 'u').test(t)) f.push('script'); if (s !== 'Cyrillic' && /\p{Script=Cyrillic}/u.test(t)) f.push('cyrillic'); if (l !== 'zh' && l !== 'ja' && /\p{Script=Han}/u.test(t)) f.push('han'); if (t.trim().toLowerCase() === en.trim().toLowerCase() && (words.length > 3 || (s && /^[a-z]{4,}$/i.test(en.trim())))) f.push('untranslated');
  if (s && (t.replace(/<[^>]+>|\{\w+\}|https?:\S+|[\w.+-]+@[\w.-]+/g, '').match(/[a-z]{3,}/gi) || []).some((x) => x !== x.toUpperCase() && !en.toLowerCase().includes(x.toLowerCase()) && !/^(mechanica|disserio|cookies?|google|adsense|adsterra|cloudflare|paddle|robokassa|nowpayments|bar|rpm|pay|apple|paypal|svg|stl|dxf|soavtor|chrome|webm)$/i.test(x))) f.push('latin');
  if ((t.normalize().match(/\p{L}/gu) || []).some((c) => !new RegExp(`[\\p{Script=Latin}\\p{Script=Common}${s ? `\\p{Script=${s}}` : ''}ΩΔΣΦµμπρηωα-ω]`, 'u').test(c))) f.push('foreign');
  if (['uk', 'bg', 'sr'].includes(l) && /[ыэё]/i.test(t)) f.push('russian'); if (/```|^\s*[{[]"/.test(t)) f.push('junk'); return f;
}
