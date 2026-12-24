export const fill = (s, o) => s.replace(/\{(\w+)\}/g, (m, k) => o[k] ?? m);
export const plural = (loc, o, n) => o[new Intl.PluralRules(loc).select(n)] || o.other;
