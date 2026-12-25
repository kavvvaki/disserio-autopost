// A hand-made translation as plain lines, one text per line in the order of en.mjs. Texts that are the same in English and Russian stay out.
// Usage: node tools/mindaltis/lines.mjs list > en.txt      node tools/mindaltis/lines.mjs <lang> <file>   (checks marks, then writes i18n/<lang>.mjs)
import { readFileSync, writeFileSync } from 'node:fs'; import { faults, flat } from '../mechanica/texts.mjs';
const [l, f] = process.argv.slice(2), load = async (x) => (await import(`../../sites/mindaltis/i18n/${x}.mjs`)).default, EN = await load('en'), en = flat(EN), ru = flat(await load('ru')), keys = Object.keys(en).filter((k) => en[k] !== ru[k]);
if (l === 'list') console.log(keys.map((k) => en[k]).join('\n'));
else { const t = readFileSync(f, 'utf8').replace(/\r/g, '').trimEnd().split('\n'); if (t.length !== keys.length) { console.log(`${l}: ${t.length} lines, need ${keys.length}`); process.exit(1); }
  const bad = keys.filter((k, i) => faults(l, en[k], t[i].replaceAll('Mindaltis', 'Disserio')).filter((x) => x !== 'marks' || !en[k].includes('Mindaltis')).length); bad.forEach((k) => console.log(k, '|', en[k], '|', t[keys.indexOf(k)])); const m = { ...en }; keys.forEach((k, i) => { m[k] = t[i].trim(); });
  const build = (o, p = '') => { const g = (v, k) => (typeof v === 'object' ? build(v, `${p}${k}.`) : m[p + k]); return Array.isArray(o) ? o.map(g) : Object.fromEntries(Object.entries(o).map(([k, v]) => [k, g(v, k)])); };
  writeFileSync(new URL(`../../sites/mindaltis/i18n/${l}.mjs`, import.meta.url), `export default ${JSON.stringify(build(EN), null, 1)};\n`); console.log(l, keys.length, 'texts,', bad.length, 'to look at'); }
