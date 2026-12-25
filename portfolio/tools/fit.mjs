// Search results show about 60 characters of a title and 160 of a description: drop the brand from a long title, end a long description at a sentence or a word.
export const fitTitle = (t, brand) => (t.length > 65 && t.endsWith(` | ${brand}`) ? t.slice(0, -brand.length - 3) : t);
export const fitText = (t, max = 165) => { if (t.length <= max) return t; const c = t.slice(0, max), end = Math.max(...['. ', '! ', '? ', '। '].map((x) => c.lastIndexOf(x))); return end >= 80 ? c.slice(0, end + 1) : `${c.slice(0, c.lastIndexOf(' ')).replace(/[\s,;:–-]+$/, '')}…`; };
