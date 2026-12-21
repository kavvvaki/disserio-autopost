// URL slugs: transliterated name + numeric Wikidata id, e.g. rosa-canina-123, shipovnik-123.
const CYR = { а: 'a', б: 'b', в: 'v', г: 'g', ґ: 'g', д: 'd', е: 'e', ё: 'e', є: 'ye', ж: 'zh', з: 'z', и: 'i', і: 'i', ї: 'yi', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'kh', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'shch', ъ: '', ы: 'y', ь: '', э: 'e', ю: 'yu', я: 'ya', ә: 'a', ғ: 'g', қ: 'q', ң: 'n', ө: 'o', ұ: 'u', ү: 'u', һ: 'h' };
const EXTRA = { ß: 'ss', ł: 'l', đ: 'd', ı: 'i', æ: 'ae', ø: 'o', œ: 'oe', þ: 'th' };
export function slugify(s) {
  const t = String(s || '').toLowerCase().split('').map((c) => CYR[c] ?? EXTRA[c] ?? c).join('').normalize('NFKD').replace(/[\u0300-\u036f]/g, '');
  return t.replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'plant';
}
export const entitySlug = (name, id) => `${slugify(name)}-${id}`;
export const idFromSlug = (s) => { const m = /-(\d{1,10})$/.exec(s || ''); return m ? +m[1] : null; };
export const SHARDS = 2048;
export const shardOf = (id) => id % SHARDS;
export const IUCN = { Q211005: 'LC', Q719675: 'NT', Q278113: 'VU', Q11394: 'EN', Q96377276: 'EN', Q219127: 'CR', Q239509: 'EW', Q237350: 'EX', Q3245245: 'DD' };
export const RANK = ['LC', 'NT', 'VU', 'EN', 'CR', 'EW', 'EX'];

// Photos only: no botanical plates, herbarium scans, drawings, maps or microscope shots.
export const BAD_IMG = /herbari|specimen|illustrat|drawing|\bplate\b|\bpl\.? ?\d|\btab\.? ?\d|tafel|icones|bluetenanalysen|orchid album|nova guinea|k[oö]h?ler|curtis|botanical.magazine|flora von|lithograph|engraving|\.svg$|\.tiff?$|\.gif$|\.pdf$|\bmap\b|distribution|\brange\b|microscop|\bsem\b|pollen|stamp|briefmarke|\(\d{4}\)\.jpe?g$/i;
