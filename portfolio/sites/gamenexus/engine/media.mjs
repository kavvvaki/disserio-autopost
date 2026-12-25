// Official store art and trailers: Steam (cover, hero, screenshots, HLS trailers), Nintendo and Xbox store art.
// Shared by the server renderer and the browser so both draw the same card.
export const CDN = 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/';
export const VID = 'https://video.akamai.steamstatic.com/store_trailers/';
// Card art: Steam library cover (2:3) > Steam header (wide) > Nintendo/Xbox box art. null → our genre illustration.
// Files copied to our own domain (/media/, see data/media_fetch.py) come first: Steam's servers are blocked in some countries.
const L = '/media/';
export function coverOf(m) {
  if (!m) return null;
  if (m.lc) return { src: `${L}c/${m.st}.webp`, kind: 'lib' };
  if (m.lw && !m.lib) return { src: `${L}w/${m.st}.webp`, kind: 'wide' };
  if (m.st && m.lib) return { src: `${CDN}${m.st}/library_600x900.jpg`, kind: 'lib' };
  if (m.st && !m.nohd) return { src: `${CDN}${m.st}/${m.hd || 'header.jpg'}`, kind: 'wide' };
  if (m.box) return { src: m.box, kind: 'box' };
  if (m.wide) return { src: m.wide, kind: 'wide' };
  return null;
}
export const headerOf = (m) => (m?.lw ? `${L}w/${m.st}.webp` : m?.st && !m.nohd ? `${CDN}${m.st}/${m.hd || 'header.jpg'}` : m?.st && m.lib ? `${CDN}${m.st}/library_600x900.jpg` : m?.wide || m?.box || null);
export const heroOf = (m) => (m?.lh ? `${L}h/${m.st}.webp` : m?.ls ? `${L}s/${m.st}-0.webp` : m?.st && m.hero ? `${CDN}${m.st}/library_hero.jpg` : m?.st && m.ss?.length ? shot(m, 0, true) : m?.wide || null);
export const shot = (m, i, big) => (m?.ls > i ? `${L}s/${m.st}-${i}.webp` : m?.st && m.ss?.[i] ? `${CDN}${m.st}/${m.ss[i]}.${big ? '1920x1080' : '600x338'}.jpg` : m?.shots?.[i] || null);
export const shotCount = (m) => (m?.st ? Math.max(m.ss?.length || 0, m.ls || 0) : m?.shots?.length || 0);
export const hlsOf = (m) => (m?.mv ? `${VID}${m.mv}` : null);
export const storeUrl = (m) => (m?.st ? `https://store.steampowered.com/app/${m.st}/` : m?.url || null);
export const storeName = (m) => (m?.st ? 'Steam' : m?.src === 'nintendo' ? 'Nintendo eShop' : m?.src === 'xbox' ? 'Microsoft Store' : null);
export const mcTone = (s) => (s >= 85 ? 'top' : s >= 75 ? 'good' : s >= 60 ? 'mid' : 'low');
export const compact = (n, loc) => { try { return new Intl.NumberFormat(loc, { notation: 'compact', maximumFractionDigits: 1 }).format(n); } catch { return String(n); } };
// Steam prices come in minor units ×100 for every currency.
export const money = (v, cur, loc) => { try { return new Intl.NumberFormat(loc, { style: 'currency', currency: cur, maximumFractionDigits: v % 100 ? 2 : 0 }).format(v / 100); } catch { return `${(v / 100).toFixed(2)} ${cur}`; } };
// Steam store region per page language, overridden by the visitor's choice.
export const REGIONS = { us: 'USD', gb: 'GBP', de: 'EUR', ru: 'RUB', kz: 'KZT', ua: 'UAH', tr: 'USD', br: 'BRL', in: 'INR', jp: 'JPY', kr: 'KRW', cn: 'CNY', pl: 'PLN', id: 'IDR', vn: 'VND', mx: 'MXN', ca: 'CAD', au: 'AUD', ar: 'USD' };
export const LOC_REGION = { en: 'us', ru: 'ru', es: 'mx', de: 'de', fr: 'de', pt: 'br', it: 'de', nl: 'de', pl: 'pl', tr: 'tr', uk: 'ua', kk: 'kz', vi: 'vn', id: 'id', zh: 'cn', ja: 'jp', ko: 'kr', ar: 'us', hi: 'in', th: 'us', cs: 'de', sv: 'de', he: 'us', fa: 'us', ro: 'de', hu: 'de', el: 'de', fi: 'de', da: 'de', nb: 'de', sk: 'de', hr: 'de', sr: 'de', bg: 'de', ms: 'us', lt: 'de', lv: 'de', et: 'de', bn: 'in', sw: 'us' };

// Partner links to key stores (public partner codes). The site earns a share of a purchase; the price for the buyer stays the same.
export const AFF = { ig: 'gamer-bd16337' };
const IG_LOC = new Set(['fr', 'de', 'es', 'it', 'pt', 'pl', 'nl']);
export function igUrl(title, loc) { return `https://www.instant-gaming.com/${IG_LOC.has(loc) ? loc : 'en'}/search/?q=${encodeURIComponent(title)}&igr=${AFF.ig}`; }
