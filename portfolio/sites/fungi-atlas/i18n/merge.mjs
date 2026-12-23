// Deep merge used by locales that ship only the strings the site shows (i18n/ext/<loc>.json).
export const deep = (b, o) => { const r = Array.isArray(b) ? [...b] : { ...b }; for (const k in o || {}) r[k] = o[k] && typeof o[k] === 'object' && !Array.isArray(o[k]) ? deep(b?.[k] || {}, o[k]) : o[k]; return r; };
