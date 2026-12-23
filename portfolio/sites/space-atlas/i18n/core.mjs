// Builds a core-only language dictionary: English as the base, the translated core strings on top.
import EN from './en.mjs';
import MORE from './more.mjs';
const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);
const deep = (a, b) => { const o = { ...a }; for (const [k, v] of Object.entries(b || {})) o[k] = isObj(v) && isObj(a[k]) ? deep(a[k], v) : v; return o; };
export default (l) => deep(EN, { ...MORE[l].c, meta: { og: MORE[l].og, name: MORE[l].native } });
