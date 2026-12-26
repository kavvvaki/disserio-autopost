// Lines left in English and numbers written the wrong way: node tools/nadiroc/numbers.mjs [ko,th]   In Thai 12.262 is twelve metres, not twelve thousand.
import { readdirSync } from 'node:fs'; const D = new URL('../../sites/nadiroc/', import.meta.url), flat = (o, p = '') => Object.entries(o).flatMap(([k, v]) => (v && typeof v === 'object' ? flat(v, `${p}${k}.`) : [[p + k, String(v)]]));
const same = /^(under|through|depths|layers|PREM|Nadiroc|JOIDES Resolution)$/; let n = 0;
for (const pack of ['i18n', 'more/i18n', 'extra/i18n']) { const en = Object.fromEntries(flat((await import(new URL(`${pack}/en.mjs`, D))).default)); for (const f of readdirSync(new URL(`${pack}/`, D))) { const l = f.slice(0, -4); if (l === 'en' || !f.endsWith('.mjs') || (process.argv[2] && !process.argv[2].split(',').includes(l))) continue;
  const parts = new Intl.NumberFormat({ tw: 'zh-Hant', kk: 'ru', fil: 'en', ms: 'en', ur: 'en', ar: 'en', fa: 'en', bn: 'en', hi: 'en' }[l] || l, { numberingSystem: 'latn', useGrouping: 'always' }).formatToParts(12345.6), dec = parts.find((x) => x.type === 'decimal').value;
  for (const [k, v] of flat((await import(new URL(`${pack}/${f}`, D))).default)) { const e = en[k] || '', words = e.replace(/\{\w+\}/g, '').match(/[A-Za-z]{3,}/g) || []; let why = '';
    if (v === e && words.length && !same.test(e) && (words.length > 1 || !/^(de|es|fr|it|pt|nl|da|nb|sv|ro|id|ms|fil|pl|cs|sk|hr|sl|tr|hu|vi|fi)$/.test(l))) why = 'English';
    for (const m of e.matchAll(/(?<![\d.,])\d{1,3}(?:,\d{3})+(?!\d)/g)) { const q = m[0].split(','), wrong = q.join(dec); if (v.includes(wrong) && !new RegExp(`${wrong.replace(/\./g, '\\.')}\\d`).test(v)) why ||= `thousands ${wrong}`; }
    for (const m of e.matchAll(/(?<![\d.,])\d{1,2}\.\d{1,2}(?![\d.])/g)) { const [a, b] = m[0].split('.'), wrong = `${a}${dec === '.' ? ',' : '.'}${b}`; if (new RegExp(`(?<![\\d.,])${wrong.replace('.', '\\.')}(?!\\d)`).test(v) && !/4\.0|1\.0/.test(m[0])) why ||= `decimal ${wrong}`; }
    if (why) { n++; console.log(l, pack, k, '|', v.slice(0, 110), '| [', why, ']'); } } } }
console.log(n, 'to look at');
