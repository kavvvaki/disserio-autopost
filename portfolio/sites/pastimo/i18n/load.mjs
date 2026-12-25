// Pastimo strings: i18n/ui/<loc>.json (interface) + i18n/hob/<loc>.json (hobby texts); English fills any gap.
import { readFileSync, existsSync } from 'node:fs';
const read = (d, l) => { const f = new URL(`./${d}/${l}.json`, import.meta.url); return existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : {}; };
const merge = (a, b) => (Array.isArray(a) ? (b && typeof b === 'object' && !Array.isArray(b) && (b = a.map((_, i) => b[i])), Array.isArray(b) && b.length === a.length ? a.map((x, i) => merge(x, b[i])) : a) : a && typeof a === 'object' ? Object.fromEntries(Object.keys(a).map((k) => [k, merge(a[k], b?.[k])])) : typeof b === 'string' && b.trim() ? b : a);
export default (l) => ({ ...merge(read('ui', 'en'), read('ui', l)), hob: merge(read('hob', 'en'), read('hob', l)), meta: { ...read('ui', 'en').meta, ...read('ui', l).meta } });
