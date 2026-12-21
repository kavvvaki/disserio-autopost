// URL slugs: transliterated name + numeric Wikidata id, e.g. anna-2085, anna-2085 (ru: «Анна» → anna).
const CYR = { а: 'a', б: 'b', в: 'v', г: 'g', ґ: 'g', д: 'd', е: 'e', ё: 'e', є: 'ye', ж: 'zh', з: 'z', и: 'i', і: 'i', ї: 'yi', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'kh', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'shch', ъ: '', ы: 'y', ь: '', э: 'e', ю: 'yu', я: 'ya', ә: 'a', ғ: 'g', қ: 'q', ң: 'n', ө: 'o', ұ: 'u', ү: 'u', һ: 'h' };
const EXTRA = { ß: 'ss', ł: 'l', đ: 'd', ı: 'i', æ: 'ae', ø: 'o', œ: 'oe', þ: 'th', ð: 'd' };
export function slugify(s) {
  const t = String(s || '').toLowerCase().split('').map((c) => CYR[c] ?? EXTRA[c] ?? c).join('').normalize('NFKD').replace(/[\u0300-\u036f]/g, '');
  return t.replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'name';
}
export const nameSlug = (name, id) => `${slugify(name)}-${id}`;
export const idFromSlug = (s) => { const m = /-(\d{1,10})$/.exec(s || ''); return m ? +m[1] : null; };
export const SHARDS = 2048;
export const shardOf = (id) => id % SHARDS;
// Index letter of a name in a locale: first letter, accents folded for Latin scripts, kept for Cyrillic.
export function letterOf(name, loc) {
  const c = String(name || '').trim().charAt(0);
  if (!c) return '#';
  const folded = c.toLocaleLowerCase(loc).normalize('NFKD').replace(/[\u0300-\u036f]/g, '').charAt(0);
  if (/[a-z]/.test(folded)) return folded;
  const ex = EXTRA[c.toLowerCase()]; if (ex) return ex[0];
  if (CYRLOC.has(loc) && /\p{Script=Cyrillic}/u.test(c)) { const low = c.toLocaleLowerCase(loc); return low === 'ё' ? 'е' : low === 'й' ? 'и' : low; }
  return '#';
}
const CYRLOC = new Set(['ru', 'uk', 'kk']);
export const letterSlug = (l) => (l === '#' ? 'other' : /^[a-z]$/.test(l) ? l : encodeURIComponent(l));
// File-safe key for a letter (static file names must not need URL-encoding).
export const letterKey = (l) => (l === '#' ? 'other' : /^[a-z]$/.test(l) ? l : `u${l.codePointAt(0).toString(16)}`);
