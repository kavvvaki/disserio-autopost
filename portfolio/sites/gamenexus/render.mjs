// GAMENEXUS v3: a dark gamer platform. What to play tonight (quick play by time, mood and company), real store art,
// trailers, Steam players online, Metacritic, regional prices and deals, mini-games (guess the game, higher or lower,
// guess the year), swipe picker, roulette, tier lists, comparison, board games, coming soon and a library in the browser.
// Design: DISSERIO/DESIGN/gamenexus (v3, owner 25.12.2026): dark, violet/cyan/orange, Russo One + Nunito Sans.
// Images: official store materials (Steam, Nintendo eShop, Microsoft Store) linked to their stores; our genre art where
// a game has none. Facts from Wikidata (CC0); session and overall length are our estimates.
import { WATCH_MAX } from './engine/buy.mjs';
import { DEEP } from './i18n/deep.mjs';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { adxBlock } from '../../tools/adx.mjs';
import { GROUPS, G, COLOR, TABLE_COLORS, TIMES, MOODS, COMPANY, PLATS, SOLO, MULTI, COOP, session, length, lead, hash, deal, similar, kidsOk } from './engine/model.mjs';
import { PAY, PLANS } from './pay/plans.mjs';
import { coverOf, headerOf, heroOf, shot, shotCount, hlsOf, storeUrl, storeName, igUrl, mcTone, compact, money, REGIONS, LOC_REGION } from './engine/media.mjs';
import { popOnly } from '../../tools/siteads.mjs';

const load = (f) => JSON.parse(readFileSync(new URL(`./data/${f}`, import.meta.url), 'utf8'));
// v6 strings (owner, 25.12.2026): i18n/v6/<loc>.json, English fills any key a language still lacks.
const V6DIR = new URL('./i18n/v6/', import.meta.url);
const V6 = Object.fromEntries(readdirSync(V6DIR).filter((f) => f.endsWith('.json')).map((f) => [f.slice(0, -5), JSON.parse(readFileSync(new URL(f, V6DIR), 'utf8'))]));
const merge = (a, b) => (a && typeof a === 'object' ? Object.fromEntries(Object.keys(a).map((k) => [k, merge(a[k], b?.[k])])) : typeof b === 'string' && b.trim() ? b : a);
export const v6 = (loc) => merge(V6.en, V6[loc]);
// Smart buys: the page exists only in languages with a complete translation, so nobody meets a half-English page.
const V7DIR = new URL('./i18n/v7/', import.meta.url), KEYS = (o) => Object.keys(o).sort().join();
const V7 = Object.fromEntries(readdirSync(V7DIR).filter((f) => f.endsWith('.json')).map((f) => [f.slice(0, -5), JSON.parse(readFileSync(new URL(f, V7DIR), 'utf8'))]));
export const v7 = (loc) => (V7[loc] && KEYS(V7[loc]) === KEYS(V7.en) ? V7[loc] : null);
export const GAMES = load('games.json');
export const TABLE = load('tabletop.json');
export const UPCOMING = load('upcoming.json');
// Store descriptions per language (data/desc/<loc>.json, filled daily by data/steam_desc.py); English is the fallback.
const DESCDIR = new URL('./data/desc/', import.meta.url);
const DESC = existsSync(DESCDIR) ? Object.fromEntries(readdirSync(DESCDIR).filter((f) => f.endsWith('.json')).map((f) => [f.slice(0, -5), JSON.parse(readFileSync(new URL(f, DESCDIR), 'utf8'))])) : {};
const descOf = (m, loc) => { const k = String(m?.st || ''); const own = DESC[loc]?.[k]; return own ? [own, loc] : DESC.en?.[k] ? [DESC.en[k], 'en'] : null; };
// Steam new releases, refreshed daily in CI by data/steam_new.py (last 120 days).
export const STEAMNEW = existsSync(new URL('./data/steam_new.json', import.meta.url)) ? load('steam_new.json') : { at: null, g: [] };
export const MEDIA = existsSync(new URL('./data/media.json', import.meta.url)) ? load('media.json') : {};
const ST_SLUG = new Map(Object.entries(MEDIA).filter(([, m]) => m.st).map(([id, m]) => [m.st, id]));
// Mark which Steam art has a local copy in .media/ (built in CI by data/media_fetch.py; absent locally means CDN links).
const MD = new URL('./.media/', import.meta.url);
// photos checked by eye and left out: they show something other than the game being played
// Photos checked by eye on 25.12.2026 and left out (the card shows the meeple instead): only a logo, a portrait of a
// designer, children's faces, a painting, or players with the game itself out of sight.
const BOARD_BLOCK = new Set(['Q1328502', 'Q908381', 'Q123424021', 'Q53726996', 'Q111340775', 'Q135208431', 'Q63973259', 'Q2610927', 'Q1111617', 'Q17245', 'Q18573786', 'Q5347839', 'Q17271', 'Q2364432']);
const have = (d) => (existsSync(new URL(`${d}/`, MD)) ? new Set(readdirSync(new URL(`${d}/`, MD))) : new Set());
{ const c = have('c'), w = have('w'), h = have('h'), s = have('s');
  for (const m of Object.values(MEDIA)) { if (!m.st) continue; const k = `${m.st}.webp`; if (c.has(k)) m.lc = 1; if (w.has(k)) m.lw = 1; if (h.has(k)) m.lh = 1; let n = 0; while (s.has(`${m.st}-${n}.webp`)) n++; if (n) m.ls = n; } }
// Board game photos (Wikimedia Commons, free licences) copied by data/board_fetch.py, with author and licence.
const BCRED = existsSync(new URL('b/credits.json', MD)) ? JSON.parse(readFileSync(new URL('b/credits.json', MD), 'utf8')) : {};
for (const q of Object.keys(BCRED)) if (!existsSync(new URL(`b/${q}.webp`, MD)) || BOARD_BLOCK.has(q)) delete BCRED[q];
export const META = existsSync(new URL('./data/media_meta.json', import.meta.url)) ? load('media_meta.json') : { on: null, pr: null };
// Owner, 25.12.2026 ("too few pages"): every game with store art gets its own page, plus the 450 best known; every board game too.
const PAGE_GAMES = 450, PAGE_TABLE = Infinity;
const PAGED = GAMES.filter((g, i) => i < PAGE_GAMES || MEDIA[g.id]);
const GPAGE = new Set(PAGED.map((g) => g.s));
const TPAGE = new Set(TABLE.slice(0, PAGE_TABLE).map((g) => g.s));
const BY_SLUG = new Map(GAMES.map((g) => [g.s, g]));
const TBY_SLUG = new Map(TABLE.map((g) => [g.s, g]));

export const BASE = ['en', 'ru', 'es', 'de', 'fr', 'pt', 'it', 'nl', 'pl', 'tr', 'uk', 'kk', 'vi', 'id'];
export const MORE = ['zh', 'ja', 'ko', 'ar', 'hi', 'th', 'cs', 'sv', 'he', 'fa', 'ro', 'hu', 'el', 'fi', 'da', 'nb', 'sk', 'hr', 'sr', 'bg', 'ms', 'lt', 'lv', 'et', 'bn', 'sw'];
export const ALL_LOCALES = [...BASE, ...MORE].filter((l) => existsSync(new URL(`./i18n/${l}.mjs`, import.meta.url)));
const NATIVE = { en: 'English', es: 'Español', de: 'Deutsch', fr: 'Français', pt: 'Português', it: 'Italiano', nl: 'Nederlands', pl: 'Polski', tr: 'Türkçe', ru: 'Русский', uk: 'Українська', kk: 'Қазақша', vi: 'Tiếng Việt', id: 'Bahasa Indonesia', ja: '日本語', zh: '中文', ko: '한국어', ar: 'العربية', hi: 'हिन्दी', he: 'עברית', fa: 'فارسی', th: 'ไทย', cs: 'Čeština', sv: 'Svenska', ro: 'Română', hu: 'Magyar', el: 'Ελληνικά', fi: 'Suomi', da: 'Dansk', nb: 'Norsk', sk: 'Slovenčina', hr: 'Hrvatski', sr: 'Српски', bg: 'Български', ms: 'Bahasa Melayu', lt: 'Lietuvių', lv: 'Latviešu', et: 'Eesti', bn: 'বাংলা', sw: 'Kiswahili' };
const RTL = new Set(['ar', 'he', 'fa']);
const CYR = new Set(['ru', 'uk', 'kk', 'bg', 'sr']);
const PAGES = ['method', 'about', 'privacy', 'terms', 'contact'];
const LISTS = ['short', 'coop', 'kids', 'party'];
// Owner, 25.12.2026: ads must be visible. Banners (mid-page + above the footer) and the native block go on every page
// except Pro and the account; mini-game screens keep the play area clear (the block sits below the game).
const NO_ADS = new Set(['pro', 'account']);
const POP_ONLY = new Set(['tables', 'guess', 'hl', 'year', 'swipe', 'roulette', 'tier', 'compare']);
const PNAME = { pc: 'PC', ps: 'PlayStation', xbox: 'Xbox', switch: 'Nintendo Switch' };
const VIBES = ['action', 'rpg', 'racing', 'adventure', 'sim', 'strategy', 'sports', 'puzzle'];

export const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const fill = (s, v) => String(s).replace(/\{(\w+)\}/g, (m, k) => (v[k] != null ? v[k] : m));
const json = (o) => JSON.stringify(o).replace(/</g, '\\u003c');
export const urls = {
  home: (l) => `/${l}/`, game: (l, s) => `/${l}/game/${s}/`, tabletop: (l) => `/${l}/board-games/`, table: (l, s) => `/${l}/board-games/${s}/`,
  genre: (l, g) => `/${l}/genre/${g}/`, platform: (l, p) => `/${l}/platform/${p}/`, list: (l, k) => `/${l}/for/${k}/`, explore: (l) => `/${l}/explore/`,
  calendar: (l) => `/${l}/coming-soon/`, account: (l) => `/${l}/account/`, tables: (l) => `/${l}/tables/`, top: (l) => `/${l}/top/`, deals: (l) => `/${l}/deals/`, news: (l) => `/${l}/new/`, buy: (l) => `/${l}/smart-buys/`, play: (l) => `/${l}/play/`, guess: (l) => `/${l}/play/guess/`, hl: (l) => `/${l}/play/higher-lower/`, year: (l) => `/${l}/play/year/`, swipe: (l) => `/${l}/swipe/`, roulette: (l) => `/${l}/roulette/`, tier: (l) => `/${l}/tier-list/`, compare: (l) => `/${l}/compare/`, collection: (l) => `/${l}/my-games/`, catalog: (l) => `/${l}/games/`, pro: (l) => `/${l}/pro/`, page: (l, p) => `/${l}/${p}/`,
};
const price = (loc) => (['ru', 'kk', 'uk'].includes(loc) ? `${PLANS.pro.kzt.toLocaleString('ru-RU')} ₸ · $${PLANS.pro.usd}` : `$${PLANS.pro.usd}`);
const title = (g, loc) => { const t = (g.t && g.t[loc]) || g.n; return g.pmin ? t.charAt(0).toLocaleUpperCase(loc) + t.slice(1) : t; };
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
// lower-case a word inside a sentence, except where nouns keep their capital (German) or the script has no case
const low = (s, loc) => (['de'].includes(loc) ? s : s.toLocaleLowerCase(loc));
const pname = (L, p) => PNAME[p] || L.plat.o[p];
const dur = (L, m, loc = L.meta?.loc) => (m >= 90 ? fill(L.common.h, { n: (Math.round((m / 60) * 2) / 2).toLocaleString(loc) }) : fill(L.common.min, { n: m }));
const fmtDate = (loc, d, prec = 11) => { const dt = new Date(`${d}T12:00:00Z`); try { return new Intl.DateTimeFormat(loc, prec >= 11 ? { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' } : { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(dt); } catch { return d; } };
const list = (loc, xs) => { try { return new Intl.ListFormat(loc, { type: 'conjunction' }).format(xs); } catch { return xs.join(', '); } };
const modes = (L, g) => [g.m & SOLO && L.modes.solo, g.m & COOP && L.modes.coop, g.m & MULTI && L.modes.multi].filter(Boolean);
const players = (L, t) => (t.pmax ? (t.pmax === t.pmin ? fill(L.common.playersN, { a: t.pmin }) : fill(L.common.players, { a: t.pmin, b: t.pmax })) : fill(L.common.playersPlus, { a: t.pmin }));
const tlen = (L, t) => (t.min ? (t.max && t.max !== t.min ? `${t.min}–${dur(L, t.max)}` : dur(L, t.min)) : fill(L.tabletop.noLen, { t: dur(L, session(t)) }));

// Line icons (stroke uses currentColor).
const P = {
  home: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>', pad: '<rect x="2.5" y="7" width="19" height="11" rx="5"/><path d="M7 11v3M5.5 12.5h3M15.5 11.5h.01M18 13.5h.01"/>',
  dice: '<rect x="3.5" y="3.5" width="17" height="17" rx="4"/><path d="M8.5 8.5h.01M15.5 8.5h.01M12 12h.01M8.5 15.5h.01M15.5 15.5h.01"/>', compass: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
  wallet: '<path d="M4 7.500A2.500 2.500 0 0 1 6.500 5H18v3M4 7.500V17a2.500 2.500 0 0 0 2.500 2.500H20V8H6.500A2.500 2.500 0 0 1 4 7.500zM16.500 13.700v.1"/>', book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5zM4 5.5v16"/>', search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>', chev: '<path d="M9 6l6 6-6 6"/>',
  bolt: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>', clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
  users: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M16 4.8a3.2 3.2 0 0 1 0 6.4M21 20c0-2.7-1.6-5-4-5.8"/>', flame: '<path d="M12 21c-4 0-7-2.7-7-6.5 0-3.3 2.4-5.4 4-7.5.4 2 1.6 3 3 3.5C12 7 13 4.5 12 2c4 2 7 6.3 7 11.5 0 4.3-3 7.5-7 7.5z"/>',
  trophy: '<path d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4M10 14.5V18h4v-3.5M8 21h8"/>', crown: '<path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z"/>',
  cal: '<rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>', globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.6 3.8 5.6 3.8 9s-1.2 6.4-3.8 9c-2.6-2.6-3.8-5.6-3.8-9S9.4 5.6 12 3z"/>',
  arrow: '<path d="M4 12h15M13 6l6 6-6 6"/>', meeple: '<path d="M12 3a3 3 0 0 1 3 3c0 1.2-.7 2.2-1.6 2.7l5.6 2.3c.9.4 1.2 1.5.6 2.3l-1.6 1.9 1.9 5.8H14l-2-3.5L10 21H4.1l1.9-5.8-1.6-1.9c-.6-.8-.3-1.9.6-2.3l5.6-2.3A3 3 0 0 1 12 3z"/>',
  left: '<path d="M15 6l-6 6 6 6"/>', tag: '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.5"/>', joy: '<path d="M6 9h12a4 4 0 0 1 4 4v1a3 3 0 0 1-5.4 1.8L15 14H9l-1.6 1.8A3 3 0 0 1 2 14v-1a4 4 0 0 1 4-4z"/><path d="M7 11.5v2M6 12.5h2M16 12h.01M18 13.5h.01"/>', play: '<path d="M7 4.5v15l12-7.5z"/>', spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M6 18l2.5-2.5M15.5 8.5L18 6"/>', users2: '<circle cx="12" cy="8" r="3.5"/><path d="M5 20c0-3.9 3.1-7 7-7s7 3.1 7 7"/>', layers: '<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>', wheel: '<circle cx="12" cy="12" r="9"/><path d="M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6L5.6 18.4"/>', scale: '<path d="M12 3v18M5 7h14M5 7l-3 7a3 3 0 0 0 6 0zM19 7l-3 7a3 3 0 0 0 6 0z"/>', swipe: '<rect x="6" y="3" width="12" height="16" rx="2.5" transform="rotate(-8 12 11)"/><path d="M15 21l3-3-3-3"/>', right: '<path d="M9 6l6 6-6 6"/>',
};
const ico = (n, cls = 'ico') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true">${P[n]}</svg>`;
const ARROW = ico('arrow', 'arr');
// The mark: a rounded "G" on a violet-to-blue tile with an orange dot.
const MARK_T = '<svg class="mark" aria-hidden="true" viewBox="0 0 48 48"><rect x="2" y="2" width="44" height="44" rx="12" fill="#16182A"/><path d="M24 6.5 39.5 15.3v17.4L24 41.5 8.5 32.7V15.3Z" fill="none" stroke="#8B5CFF" stroke-width="4.2" stroke-linejoin="round"/><path d="M24 15.5V24l7.6 4.4M24 24l-7.6 4.4" fill="none" stroke="#fff" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round"/><circle cx="24" cy="15" r="4" fill="#FF7A1A"/><circle cx="32.2" cy="28.8" r="4" fill="#2BD9F5"/><circle cx="15.8" cy="28.8" r="4" fill="#3BE38B"/></svg>';
const MARK_ = () => MARK_T;
const IMG = (n) => `/img/${n}.webp`;

// Video game card: official store art when we have it (Steam cover, Nintendo/Xbox box), else our genre illustration.
const mcBadge = (m) => (m?.mc ? `<span class="mc ${mcTone(m.mc)}" title="Metacritic">${m.mc}</span>` : '');
const discBadge = (m) => (m?.usd?.[2] ? `<span class="disc" data-disc>−${m.usd[2]}%</span>` : m?.free ? '<span class="disc free">F2P</span>' : '');
export function gcard(ctx, g, { href, size = '', tag = 'a', eager } = {}) {
  const { loc, L } = ctx; const grp = lead(g); const m = MEDIA[g.id]; const cv = coverOf(m);
  const t = title(g, loc); const attrs = tag === 'a' ? `href="${href || gameHref(ctx, g)}"` : '';
  const lz = eager ? 'fetchpriority="high"' : 'loading="lazy"';
  const mv = m?.mv ? ` data-mv="${esc(hlsOf(m))}"` : '';
  if (cv) return `<${tag} class="gc real ${cv.kind} ${size}" ${attrs} style="--c:${COLOR[grp]}" data-id="${g.id}"${mv}>${cv.kind !== 'lib' ? `<img class="bg" src="${esc(cv.src)}" alt="" ${lz} decoding="async">` : ''}<img class="art" src="${esc(cv.src)}" alt="" ${lz} decoding="async" referrerpolicy="no-referrer">${mcBadge(m)}${discBadge(m)}<span class="gc-y">${esc(g.d.slice(0, 4))}</span><b class="gc-t" lang="${g.t && g.t[loc] ? loc : 'en'}">${esc(t)}</b></${tag}>`;
  const h = hash(g.id) >>> 0; const x = [30, 50, 70][h % 3], y = [28, 45, 62][(h >>> 3) % 3], s = [1.04, 1.14, 1.24][(h >>> 6) % 3];
  return `<${tag} class="gc ${size}" ${attrs} style="--c:${COLOR[grp]};--x:${x}%;--y:${y}%;--s:${s}" data-id="${g.id}"><img src="${IMG(`g-${grp}`)}" alt="" ${lz} decoding="async" width="600" height="800"><span class="gc-g">${esc(L.groups[grp][0])}</span><span class="gc-y">${esc(g.d.slice(0, 4))}</span><b class="gc-t" lang="${g.t && g.t[loc] ? loc : 'en'}">${esc(t)}</b></${tag}>`;
}
// Board game card: a drawn box lid in one of several box colours.
export function cover(ctx, g, { href, size = '', tag = 'a' } = {}) {
  const { loc } = ctx; const v = hash(g.id) % 6; const t = title(g, loc); const long = t.length > 26 ? ' long' : t.length > 16 ? ' mid' : '';
  const attrs = tag === 'a' ? `href="${href || gameHref(ctx, g)}"` : '';
  return `<${tag} class="cv ${size}${long}${BCRED[g.id] ? '' : ' ph'}" ${attrs} style="--c:${TABLE_COLORS[hash(g.id + 'c') % TABLE_COLORS.length]}" data-p="${v}" data-id="${g.id}">${BCRED[g.id] ? `<img class="cv-img" src="/media/b/${g.id}.webp" alt="" loading="lazy" decoding="async" width="360" height="480">` : `<span class="cv-art" aria-hidden="true"></span>${ico('meeple', 'ico cv-big')}`}<span class="cv-g">${ico('meeple')}</span>${g.y ? `<span class="cv-y">${esc(String(g.y).replace(/^0+(?=\d)/, ''))}</span>` : ''}<b class="cv-t">${esc(t)}</b></${tag}>`;
}
const card = (ctx, g, o) => (g.pmin ? cover(ctx, g, o) : gcard(ctx, g, o));
const gameHref = (ctx, g) => (g.pmin ? (TPAGE.has(g.s) ? urls.table(ctx.loc, g.s) : `${urls.tabletop(ctx.loc)}#${g.s}`) : (GPAGE.has(g.s) ? urls.game(ctx.loc, g.s) : `${urls.catalog(ctx.loc)}#${g.s}`));
const tile = (ctx, g, cls = '') => `<li class="tile ${cls}">${card(ctx, g)}<span class="tile-m">${g.pmin ? `${esc(players(ctx.L, g))} · ${esc(tlen(ctx.L, g))}` : `${esc(dur(ctx.L, session(g)))} · ${esc(modes(ctx.L, g).join(' · '))}`}</span></li>`;
const tiles = (ctx, gs, cls = '') => `<ul class="tiles ${cls}">${gs.map((g) => tile(ctx, g)).join('')}</ul>`;
const mosaic = (ctx, gs) => `<ul class="tiles mosaic">${gs.map((g, i) => tile(ctx, g, i === 0 ? 'big' : '')).join('')}</ul>`;

function shell(ctx, { title: tt, description, path, body, page = '', robots, cfg = {}, ld = [], preload, only }) {
  const { loc, L, origin, assets } = ctx; const V = L.v2; const Nv = L.nav;
  const canon = `${origin}${path}`;
  const al = ctx.locales.filter((l) => !only || only(l)).map((l) => [l, path.replace(`/${loc}/`, `/${l}/`)]);
  const altLinks = al.map(([l, p]) => `<link rel="alternate" hreflang="${l}" href="${origin}${p}">`).join('') + `<link rel="alternate" hreflang="x-default" href="${origin}${path.replace(`/${loc}/`, '/en/')}">`;
  const langs = ctx.locales.map((l) => [l, !only || only(l) ? path.replace(`/${loc}/`, `/${l}/`) : urls.home(l)]).map(([l, p]) => `<a href="${p}" hreflang="${l}" lang="${l}"${l === loc ? ' aria-current="true"' : ''}>${NATIVE[l] || l}</a>`).join('');
  const W = L.v3;
  const nav = [[V.nav.home, urls.home(loc), 'home', 'home'], [V.nav.games, urls.catalog(loc), 'catalog', 'pad'], [W.nav.top, urls.top(loc), 'top', 'trophy'], [W.nav.deals, urls.deals(loc), 'deals', 'tag'], ...(v7(loc) ? [[v7(loc).nav, urls.buy(loc), 'buy', 'wallet']] : []), [v6(loc).news.t, urls.news(loc), 'news', 'spark'], [W.nav.play, urls.play(loc), 'play', 'joy'], [L.v4.nav.tables, urls.tables(loc), 'tables', 'users'], [V.nav.board, urls.tabletop(loc), 'tabletop', 'dice'], [V.nav.explore, urls.explore(loc), 'explore', 'compass'], [V.nav.library, urls.collection(loc), 'collection', 'book']];
  const by = (k) => nav.find((x) => x[2] === k), tabs = ['home', 'deals', v7(loc) ? 'buy' : 'news', 'play', 'collection'].map(by); // home, deals, new releases, mini-games, library
  const cur = (k) => (page === k || (k === 'catalog' && page === 'game') || (k === 'tabletop' && page === 'table') || (k === 'explore' && ['genre', 'platform', 'list', 'calendar', 'tools', 'swipe', 'roulette', 'tier', 'compare'].includes(page)) || (k === 'play' && ['guess', 'hl', 'year'].includes(page)) ? ' aria-current="page"' : '');
  const conf = { ...(v7(loc) ? { v7: v7(loc), buyUrl: urls.buy(loc), proUrl: urls.pro(loc) } : {}), v6a: v6(loc).auth, heart: ico('heart'), want: L.game.status.want, v6d: { save: v6(loc).deals.save.replace('{s}', '%s'), buy: v6(loc).deals.buy, key: v6(loc).deals.key }, loc, page, c: L.common, data: assets[`g-${loc}.json`], urls: { game: `/${loc}/game/`, table: `/${loc}/board-games/`, catalog: urls.catalog(loc), tabletop: urls.tabletop(loc), collection: urls.collection(loc) }, groups: Object.fromEntries(GROUPS.map((g) => [g, L.groups[g][0]])), search: V.search, v3: W, v4: L.v4, v5: L.v5, libLabel: V.nav.library, x: assets['x.json'], shots: assets['shots.json'], prices: Object.fromEntries(Object.keys(REGIONS).map((r) => [r, assets[`prices/${r}.json`]])), region: LOC_REGION[loc] || 'us', regions: REGIONS, hls: '/vendor/hls.light.min.js', u3: { top: urls.top(loc), deals: urls.deals(loc), play: urls.play(loc), compare: urls.compare(loc), tier: urls.tier(loc), account: urls.account(loc), tables: urls.tables(loc), pro: urls.pro(loc) }, ...cfg };
  const ad = NO_ADS.has(page) ? popOnly(ctx.adsterra, loc, path) : adxBlock(ctx.adsterra?.native ? (POP_ONLY.has(page) ? { native: ctx.adsterra.native, b728: ctx.adsterra.b728, b300: ctx.adsterra.b300, b320: ctx.adsterra.b320, social: ctx.adsterra.social } : ctx.adsterra) : null, loc, { top: POP_ONLY.has(page) });
  const langBox = `<details class="lang"><summary aria-label="${esc(Nv.lang)}">${ico('globe')}<b>${NATIVE[loc] || loc}</b></summary><div class="lang-menu">${langs}</div></details>`;
  return `<!doctype html>
<html lang="${loc}" dir="${RTL.has(loc) ? 'rtl' : 'ltr'}">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="yandex-verification" content="455663ab5b0a2ae9">
<title>${esc(tt)}</title>
<meta name="description" content="${esc(description)}">
<meta name="robots" content="${robots || 'index,follow,max-image-preview:large'}">
<link rel="canonical" href="${canon}">${altLinks}
<meta property="og:type" content="website"><meta property="og:site_name" content="GameNexus"><meta property="og:title" content="${esc(tt)}"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${canon}"><meta property="og:image" content="${origin}/og.png"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#0B0C16">
<link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="icon" href="/favicon.ico" sizes="48x48"><link rel="apple-touch-icon" href="/apple-touch-icon.png">
<script>try{if(+localStorage.getItem('gn-pro')>Date.now()){window.ADX_OFF=1;document.documentElement.classList.add('pro')}}catch(e){}</script>
<link rel="preload" href="/assets/fonts/russo-one-${CYR.has(loc) ? 'cyrillic' : 'latin'}-400-normal.woff2" as="font" type="font/woff2" crossorigin><link rel="preconnect" href="https://shared.akamai.steamstatic.com" crossorigin>
${preload ? `<link rel="preload" href="${preload}" as="image" fetchpriority="high">` : ''}
<link rel="stylesheet" href="${assets['site.css']}">
${ld.map((j) => `<script type="application/ld+json">${json(j)}</script>`).join('')}
</head>
<body class="p-${page}">
<a class="skip" href="#main">${esc(L.common.skip)}</a>
<aside class="side" aria-label="${esc(Nv.menu)}">
<a class="brand" href="${urls.home(loc)}">${MARK_()}<b>GameNexus</b><small>${esc(V.tagline)}</small></a>
<nav class="snav">${nav.map(([t, u, k, i]) => `<a href="${u}"${cur(k)}>${ico(i)}<span>${esc(t)}</span>${k === 'collection' ? '<i class="badge" data-count hidden></i>' : k === 'buy' ? '<i class="badge hot" data-hits hidden></i>' : ''}</a>`).join('')}</nav>
<hr><a class="pro-link" href="${urls.pro(loc)}">${ico('crown')}<span><b>${esc(Nv.pro)}</b><small>${esc(L.v4.pro.banner)}</small></span></a>
<div class="side-foot">${langBox}</div>
</aside>
<div class="main">
<header class="topbar">
<a class="m-brand" href="${urls.home(loc)}" aria-label="GameNexus">${MARK_()}<span>GameNexus</span></a>
<form class="search" role="search" action="${urls.catalog(loc)}" data-search>${ico('search')}<input type="search" name="q" placeholder="${esc(V.search.ph)}" aria-label="${esc(L.common.search)}" autocomplete="off" enterkeyhint="search"><div class="sugg" data-sugg hidden role="listbox"></div></form>
<a class="lvl" href="${urls.play(loc)}" data-lvl hidden><i></i><b data-lvl-n></b></a><a class="pro-top" href="${urls.pro(loc)}">${ico('crown')}<span>Pro</span><small>${esc(L.v5.proTop)}</small></a><a class="acc-btn" href="${urls.account(loc)}" data-acc>${ico('users2')}<span data-acc-n>${esc(L.v4.nav.login)}</span></a>
${langBox}
</header>
<main id="main" class="page">${body}</main>
${ad}
<footer class="foot"><div class="foot-in">
<div><a class="brand" href="${urls.home(loc)}">${MARK_()}<b>GameNexus</b></a><p>${esc(L.footer.about)}</p></div>
<nav aria-label="${esc(V.explore.kinds)}"><b>${esc(V.explore.kinds)}</b>${GROUPS.slice(0, 8).map((g) => `<a href="${urls.genre(loc, g)}">${esc(L.groups[g][0])}</a>`).join('')}</nav>
<nav aria-label="${esc(V.explore.lists)}"><b>${esc(V.explore.lists)}</b>${LISTS.map((k) => `<a href="${urls.list(loc, k)}">${esc(L.lists[k][0])}</a>`).join('')}<a href="${urls.calendar(loc)}">${esc(Nv.calendar)}</a><a href="${urls.top(loc)}">${esc(W.nav.top)}</a><a href="${urls.deals(loc)}">${esc(W.nav.deals)}</a>${v7(loc) ? `<a href="${urls.buy(loc)}">${esc(v7(loc).t)}</a>` : ''}<a href="${urls.play(loc)}">${esc(W.nav.play)}</a><a href="${urls.swipe(loc)}">${esc(W.swipe.t)}</a><a href="${urls.roulette(loc)}">${esc(W.roulette.t)}</a><a href="${urls.tier(loc)}">${esc(W.tier.t)}</a><a href="${urls.compare(loc)}">${esc(W.cmp.t)}</a>${['pc', 'ps', 'xbox', 'switch'].map((p) => `<a href="${urls.platform(loc, p)}">${esc(pname(L, p))}</a>`).join('')}</nav>
<nav aria-label="${esc(L.footer.legal)}"><b>${esc(L.footer.legal)}</b><a href="${urls.pro(loc)}">${esc(Nv.pro)}</a>${PAGES.map((p) => `<a href="${urls.page(loc, p)}">${esc(L.pages[p][0])}</a>`).join('')}</nav>
</div><p class="foot-note">${esc(L.common.honest)} ${esc(W.img)} ${esc(V.ai)} © 2026 Disserio</p></footer>
</div>
<nav class="tabbar" aria-label="${esc(Nv.menu)}">${tabs.map(([t, u, k, i]) => `<a href="${u}"${cur(k)}>${ico(i)}<span>${esc(t)}</span>${k === 'collection' ? '<i class="badge" data-count hidden></i>' : k === 'buy' ? '<i class="badge hot" data-hits hidden></i>' : ''}</a>`).join('')}</nav>
<script>window.GN=${json(conf)}</script>
<script type="module" src="${assets['app.js']}"></script>
</body></html>`;
}

const crumbs = (ctx, items) => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items.map(([n, u], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: `${ctx.origin}${u}` })) });
const why = (ctx, g, q) => { const L = ctx.L; return [L.why.time[q.time], L.why.mood[q.mood], q.company === 'kids' && !kidsOk(g) ? null : L.why.comp[q.company]].filter(Boolean); };

export function pickCard(ctx, g, q, i = 0) {
  const { L } = ctx; const table = !!g.pmin;
  const meta = table ? [players(L, g), tlen(L, g)] : [dur(L, session(g)), modes(L, g).join(' · ')];
  return `<article class="pick" style="--i:${i}" data-id="${g.id}">${card(ctx, g)}<div class="pick-b"><h3><a href="${gameHref(ctx, g)}">${esc(title(g, ctx.loc))}</a></h3><p class="pick-m">${esc(table ? L.nav.tabletop : L.groups[lead(g)][0])} · ${meta.map(esc).join(' · ')}</p><ul>${why(ctx, g, q).map((w) => `<li>${esc(w)}</li>`).join('')}</ul>
<div class="pick-a"><button type="button" class="btn sm soft" data-add="${g.id}" aria-pressed="false">${esc(L.game.status.want)}</button><button type="button" class="btn sm ghost" data-swap="${g.id}">${esc(L.home.swap)}</button></div></div></article>`;
}

function quickQ(L, name, key, opts, sel, icon) {
  return `<div class="q" data-q="${name}"><button type="button" aria-expanded="false"><span class="qi">${ico(icon)}</span><span><b>${esc(L[key].q)}</b><small data-sel>${esc(L[key].o[sel])}</small></span>${ico('chev', 'ico chev')}</button>
<div class="opts"><div class="chips" role="radiogroup" aria-label="${esc(L[key].q)}">${opts.map((o) => `<label class="chip"><input type="radio" name="${name}" value="${o}"${o === sel ? ' checked' : ''}><span>${esc(L[key].o[o])}</span></label>`).join('')}</div></div></div>`;
}

const fmtSnap = (loc, iso) => { if (!iso) return ''; try { return new Intl.DateTimeFormat(loc, { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit', timeZone: 'UTC', timeZoneName: 'short' }).format(new Date(iso)); } catch { return iso.slice(0, 16).replace('T', ' '); } };
const onLine = (ctx, m) => (m?.on ? `<span class="onl"><i></i>${esc(fill(ctx.L.v3.hero.online, { n: compact(m.on, ctx.loc) }))}</span>` : '');
const priceLine = (ctx, m) => (m?.st && (m.usd || m.free) ? `<span class="price" data-price="${m.st}">${m.free ? esc(ctx.L.v3.hero.free) : m.usd[2] ? `<s>${esc(money(m.usd[1], 'USD', ctx.loc))}</s> <b>${esc(money(m.usd[0], 'USD', ctx.loc))}</b>` : `<b>${esc(money(m.usd[0], 'USD', ctx.loc))}</b>`}</span>` : '');
const railTile = (ctx, g, extra = '') => `<li class="tile">${gcard(ctx, g)}<span class="tile-m">${extra}</span></li>`;
const rail = (ctx, items, attrs = '') => `<div class="rail" ${attrs}><button type="button" class="rail-b prev" data-rail-prev aria-label="${esc(ctx.L.v2.prev)}">${ico('left')}</button><ul class="rail-in">${items}</ul><button type="button" class="rail-b next" data-rail-next aria-label="${esc(ctx.L.v2.next)}">${ico('right')}</button></div>`;
const withM = (pred) => GAMES.filter((g) => MEDIA[g.id] && pred(MEDIA[g.id], g));
export const byOnline = () => withM((m) => m.on > 0).sort((a, b) => MEDIA[b.id].on - MEDIA[a.id].on);
export const byMc = () => withM((m) => m.mc).sort((a, b) => MEDIA[b.id].mc - MEDIA[a.id].mc || b.pop - a.pop);
export const byRec = () => withM((m) => m.rec).sort((a, b) => MEDIA[b.id].rec - MEDIA[a.id].rec);
export const deals = () => withM((m) => m.usd?.[2] > 0).sort((a, b) => (MEDIA[b.id].on || 0) - (MEDIA[a.id].on || 0) || b.pop - a.pop);

function heroSlides(ctx) {
  const { loc, L } = ctx; const W = L.v3;
  const pool = withM((m) => m.hero && m.mv && m.on).sort((a, b) => MEDIA[b.id].on * (1 + (MEDIA[b.id].mc || 70) / 100) - MEDIA[a.id].on * (1 + (MEDIA[a.id].mc || 70) / 100));
  // the year's big releases come first, even without Steam data (GTA VI is on consoles only): popular in our base and out in the last 120 days
  const today = new Date().toISOString().slice(0, 10); const since = new Date(Date.now() - 120 * 864e5).toISOString().slice(0, 10);
  const big = GAMES.slice(0, 80).filter((g) => g.d >= since && g.d <= today && heroOf(MEDIA[g.id]));
  pool.unshift(...big);
  const picks = []; const seen = new Set(); for (const g of pool) { if (picks.length >= 5) break; const k = g.ser || g.id; if (!seen.has(k)) { seen.add(k); picks.push(g); } }
  return picks.map((g, i) => {
    const m = MEDIA[g.id]; const t = title(g, loc);
    return `<div class="slide${i === 0 ? ' on' : ''}" role="group" aria-roledescription="slide" aria-label="${esc(fill(L.v2.slide, { n: i + 1 }))}"${i ? ' aria-hidden="true"' : ''}><img src="${esc(heroOf(m))}" alt="" ${i ? 'loading="lazy"' : 'fetchpriority="high"'} referrerpolicy="no-referrer">
<div class="slide-in"><ul class="chips-s"><li>${esc(L.groups[lead(g)][0])}</li><li>${esc(g.d.slice(0, 4))}</li>${m.mc ? `<li class="mc ${mcTone(m.mc)}">${esc(fill(W.hero.mc, { n: m.mc }))}</li>` : ''}</ul>
<h2>${esc(t)}</h2>${onLine(ctx, m)}
<div class="slide-a">${m.mv ? `<button type="button" class="btn violet lg" data-trailer="${esc(hlsOf(m))}" data-title="${esc(t)}" data-poster="${esc(heroOf(m))}"${i ? ' tabindex="-1"' : ''}>${ico('play')}${esc(W.hero.trailer)}</button>` : ''}<a class="btn glass lg" href="${gameHref(ctx, g)}"${i ? ' tabindex="-1"' : ''}>${esc(W.hero.open)}${ARROW}</a></div></div></div>`;
  });
}

// "Today on GameNexus": four live facts and a game of the day (picked from the day number, so every visitor sees the same one;
// the client re-picks after midnight UTC from the same list so a cached page never shows yesterday's).
function pulse(ctx) {
  const { loc, L } = ctx; const S = v6(loc).pulse; const hot = byOnline()[0]; const dl = [...deals()].filter((g) => MEDIA[g.id].on).sort((a, b) => MEDIA[b.id].usd[2] - MEDIA[a.id].usd[2])[0];
  const pool = byOnline().filter((g) => MEDIA[g.id].hero).slice(0, 60); const day = Math.floor(Date.now() / 864e5); const gd = pool[day % Math.max(pool.length, 1)];
  const fresh = [...GAMES].filter((g) => g.d <= new Date().toISOString().slice(0, 10) && MEDIA[g.id]).sort((a, b) => (a.d < b.d ? 1 : -1))[0];
  const cell = (k, g, line) => g ? `<a class="pl-c" href="${gameHref(ctx, g)}"><img src="${esc(headerOf(MEDIA[g.id]) || coverOf(MEDIA[g.id])?.src || '')}" alt="" loading="lazy" referrerpolicy="no-referrer"><span><small>${esc(k)}</small><b>${esc(title(g, loc))}</b><em>${line}</em></span></a>` : '';
  return `<section class="sec pulse" data-pulse><div class="pl-gotd" data-tilt${gd ? ` style="--bg:url('${esc(heroOf(MEDIA[gd.id]))}')"` : ''} data-gotd='${esc(JSON.stringify(pool.map((g) => g.id)))}'>
${gd ? `<a href="${gameHref(ctx, gd)}" data-gotd-link><small>${ico('crown')}${esc(S.gotd)}</small><b data-gotd-t>${esc(title(gd, loc))}</b><span>${esc(S.gotdLead)}</span></a>` : ''}</div>
<div class="pl-row"><h2 class="pl-h">${ico('bolt')}${esc(S.t)}</h2>${cell(S.hot, hot, hot ? esc(fill(S.online, { n: compact(MEDIA[hot.id].on, loc) })) : '')}${cell(S.deal, dl, dl ? `<i class="pct">−${MEDIA[dl.id].usd[2]}%</i> ${priceLine(ctx, MEDIA[dl.id])}` : '')}${cell(S.fresh, fresh, fresh ? esc(fmtDate(loc, fresh.d)) : '')}</div></section>`;
}

function home(ctx) {
  const { loc, L } = ctx; const H = L.home; const V = L.v2; const W = L.v3;
  const q = { time: '60', mood: 'unwind', company: 'duo' };
  const first = deal(GAMES, TABLE, q, 3, hash(`home-${loc}`));
  const slides = heroSlides(ctx);
  const online = byOnline().slice(0, 14);
  const hot = deals().slice(0, 14);
  const best = byMc().filter((g) => g.d >= '2015').slice(0, 21);
  const top = GAMES.slice(0, 10);
  const up = UPCOMING.filter((u) => u.pr >= 11).slice(0, 8);
  const tools = [['swipe', W.swipe.t, W.swipe.lead, urls.swipe(loc)], ['wheel', W.roulette.t, W.roulette.lead, urls.roulette(loc)], ['layers', W.tier.t, W.tier.lead, urls.tier(loc)], ['scale', W.cmp.t, W.cmp.lead, urls.compare(loc)]];
  const playCards = [['guess', W.play.guess, urls.guess(loc)], ['hl', W.play.hl, urls.hl(loc)], ['year', W.play.year, urls.year(loc)]];
  const pg = byOnline().filter((g) => MEDIA[g.id].hero);
  const body = `<h1 class="vh">${esc(H.title)}</h1><div class="hero-row">
<section class="hero" data-hero aria-roledescription="carousel" aria-label="GameNexus">${slides.join('')}
<div class="hero-ctl"><button type="button" data-prev aria-label="${esc(V.prev)}">${ico('left')}</button><div class="dots">${slides.map((_, i) => `<button type="button" data-dot="${i}" aria-label="${esc(fill(V.slide, { n: i + 1 }))}"${i === 0 ? ' aria-current="true"' : ''}><i></i></button>`).join('')}</div><button type="button" data-next aria-label="${esc(V.next)}">${ico('right')}</button></div></section>
<form class="quick" data-picker><h2>${ico('bolt')}${esc(V.quick.t)}</h2><p class="sub">${esc(V.quick.s)}</p><div class="prog" aria-hidden="true"><i data-prog></i></div>
${quickQ(L, 'time', 'time', TIMES, q.time, 'clock')}${quickQ(L, 'mood', 'mood', MOODS, q.mood, 'heart')}${quickQ(L, 'comp', 'comp', COMPANY, q.company, 'users')}
<details class="plats"><summary>${esc(L.plat.q)} <span data-plats-sum>${esc(L.common.any)}</span></summary><div class="chips">${[...PLATS, 'table'].map((p) => `<label class="chip"><input type="checkbox" name="plat" value="${p}"><span>${esc(L.plat.o[p])}</span></label>`).join('')}</div></details>
<button class="btn orange lg glow" type="submit">${esc(V.quick.go)}${ARROW}</button></form>
</div>
<section class="sec picks" data-deal aria-live="polite"><div class="sec-head"><h2>${ico('bolt')}${esc(V.quick.result)}</h2><button type="button" class="linkbtn" data-share>${esc(H.share)}</button></div><p class="deal-shared hint" data-shared hidden>${esc(H.shared)}</p><div class="picks-grid" data-cards>${first.map((g, i) => pickCard(ctx, g, q, i)).join('')}</div></section>
<section class="sec"><div class="sec-head"><h2><i class="live"></i>${esc(W.online.t)}</h2><a class="more" href="${urls.top(loc)}">${esc(W.online.all)}${ARROW}</a></div><p class="sec-note">${esc(fill(W.online.s, { d: fmtSnap(loc, META.on) }))}</p>
${rail(ctx, online.map((g) => railTile(ctx, g, onLine(ctx, MEDIA[g.id]))).join(''))}</section>
${pulse(ctx)}
${(STEAMNEW.g || []).length ? `<section class="sec"><div class="sec-head"><h2>${ico('spark')}${esc(v6(loc).news.home)}</h2><a class="more" href="${urls.news(loc)}">${esc(v6(loc).news.t)}${ARROW}</a></div><ul class="deals rowd">${[...STEAMNEW.g].filter((x) => Date.now() - Date.parse(x.d) < 31 * 864e5).sort((a, b) => b.on - a.on).slice(0, 4).map((x) => newCard(ctx, x)).join('')}</ul></section>` : ''}
${hot.length ? `<section class="sec dealband"><div class="sec-head"><h2>${ico('tag')}${esc(v6(loc).deals.homeT)}</h2><a class="more" href="${urls.deals(loc)}">${esc(fill(v6(loc).deals.homeAll, { n: deals().length }))}${ARROW}</a></div><p class="sec-note">${esc(v6(loc).deals.homeLead)}</p><ul class="deals rowd">${[...deals()].filter((g) => MEDIA[g.id].on || MEDIA[g.id].rec).sort((a, b) => dealScore(b) - dealScore(a)).slice(0, 8).map((g) => dealCard(ctx, g)).join('')}</ul></section>` : ''}
<section class="sec"><div class="sec-head"><h2>${ico('flame')}${esc(V.vibe.t)}</h2><a class="more" href="${urls.explore(loc)}">${esc(V.vibe.all)}${ARROW}</a></div>
<div class="vibes">${VIBES.map((g) => `<a class="vibe" href="${urls.genre(loc, g)}"><img src="${IMG(`g-${g}`)}" alt="" loading="lazy" width="600" height="800"><span>${esc(L.groups[g][0])}<i>${ico('arrow')}</i></span></a>`).join('')}</div></section>
<section class="sec playband"><div class="sec-head"><h2>${ico('joy')}${esc(W.play.h1)}</h2><a class="more" href="${urls.play(loc)}">${esc(W.play.t)}${ARROW}</a></div>
<div class="pcards">${playCards.map(([k, [t, d], u], i) => { const g = pg[(i * 3 + 1) % Math.max(pg.length, 1)]; const bg = g ? heroOf(MEDIA[g.id]) : IMG('valley'); return `<a class="pcard p-${k}" href="${u}"><img src="${esc(bg)}" alt="" loading="lazy" referrerpolicy="no-referrer"><span class="pc-k">${ico(k === 'guess' ? 'search' : k === 'hl' ? 'scale' : 'cal')}</span><b>${esc(t)}</b><span>${esc(d)}</span><em class="btn sm orange">${esc(W.play.start)}</em></a>`; }).join('')}</div></section>
<div class="sec home-mid"><section><div class="sec-head"><h2>${ico('trophy')}${esc(W.top.tabs.mc)}</h2><a class="more" href="${urls.top(loc)}#mc">${esc(W.online.all)}${ARROW}</a></div>${mosaic(ctx, best)}</section>
<section class="toplist"><div class="sec-head"><h2>${ico('crown')}${esc(V.top.t)}</h2></div><p class="sec-note">${esc(V.top.note)}</p><ol>${top.map((g) => { const cv = coverOf(MEDIA[g.id]); return `<li><a href="${gameHref(ctx, g)}"><img src="${esc(cv ? cv.src : IMG(`g-${lead(g)}`))}" alt="" loading="lazy" width="42" height="56" referrerpolicy="no-referrer"><span><b>${esc(title(g, loc))}</b><small>${esc(L.groups[lead(g)][0])} · ${esc(g.d.slice(0, 4))}</small></span><i class="go">${ico('arrow')}</i></a></li>`; }).join('')}</ol></section></div>
<section class="sec"><div class="sec-head"><h2>${ico('spark')}${esc(W.tools.t)}</h2></div><div class="tools">${tools.map(([i, t, d, u]) => `<a class="tool" href="${u}"><span class="tool-i">${ico(i)}</span><b>${esc(t)}</b><span>${esc(d)}</span></a>`).join('')}</div></section>
<a class="sec proband" href="${urls.pro(loc)}">${ico('crown')}<span><b>GameNexus Pro</b><small>${esc(L.v4.pro.banner)}</small></span><em class="btn orange">${esc(L.v4.pro.bannerBtn)}${ARROW}</em></a>
<a class="sec proband tables-band" href="${urls.tables(loc)}">${ico('users')}<span><b>${esc(L.v4.tbl.h1)}</b><small>${esc(L.v4.tbl.lead)}</small></span><em class="btn violet">${esc(L.v4.tbl.create)}${ARROW}</em></a>
<div class="sec banners"><a class="banner" href="${urls.tabletop(loc)}"><img src="${IMG('board')}" alt="" loading="lazy" width="1376" height="768"><h2>${esc(V.board.t)}</h2><p>${esc(V.board.s)}</p><span class="btn white">${esc(V.board.c)}${ARROW}</span></a>
<a class="banner violet" href="${urls.pro(loc)}"><img src="${IMG('pro')}" alt="" loading="lazy" width="1376" height="768"><h2>${esc(V.pro.t)}</h2><p>${esc(V.pro.s)}</p><span class="btn orange">${esc(V.pro.c)}${ARROW}</span></a></div>
<section class="sec"><div class="sec-head"><h2>${ico('cal')}${esc(H.upTitle)}</h2><a class="more" href="${urls.calendar(loc)}">${esc(H.upAll)}${ARROW}</a></div><p class="sec-note">${esc(H.upLead)}</p>
<ol class="ribbon">${up.map((u) => `<li><time datetime="${u.d}">${esc(fmtDate(loc, u.d))}</time><b>${esc(title(u, loc))}</b><span>${esc(u.g.map((g) => L.groups[g][0]).join(', ') || '')}</span></li>`).join('')}</ol></section>
<section class="sec"><h2>${esc(H.honestTitle)}</h2><div class="hgrid">${H.honest.map(([t, d]) => `<div><b>${esc(t)}</b><p>${esc(d)}</p></div>`).join('')}</div></section>
<section class="sec faq wrapn"><h2>${esc(H.faqTitle)}</h2>${H.faq.map(([qq, a]) => `<details><summary>${esc(qq)}</summary><p>${esc(a)}</p></details>`).join('')}</section>`;
  const ld = [{ '@context': 'https://schema.org', '@type': 'WebSite', name: 'GameNexus', url: `${ctx.origin}/${loc}/`, inLanguage: loc, potentialAction: { '@type': 'SearchAction', target: `${ctx.origin}${urls.catalog(loc)}?q={q}`, 'query-input': 'required name=q' } }, { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: H.faq.map(([qq, a]) => ({ '@type': 'Question', name: qq, acceptedAnswer: { '@type': 'Answer', text: a } })) }];
  const cfg = { H, why: L.why, modes: L.modes, tableName: L.nav.tabletop, status: L.game.status, plat: L.plat.o, step: V.quick.step };
  const first0 = slides.length ? heroOf(MEDIA[heroPick0()]) : null;
  return shell(ctx, { title: H.title, description: H.description, path: urls.home(loc), body, page: 'home', ld, cfg, preload: first0 });
}
const heroPick0 = () => { const g = withM((m) => m.hero && m.mv && m.on).sort((a, b) => MEDIA[b.id].on * (1 + (MEDIA[b.id].mc || 70) / 100) - MEDIA[a.id].on * (1 + (MEDIA[a.id].mc || 70) / 100))[0]; return g?.id; };
function statusBox(ctx, g) {
  const S = ctx.L.game.status;
  return `<div class="status" data-status="${g.id}" role="group" aria-label="${esc(ctx.L.game.statusQ)}">${Object.entries(S).map(([k, v]) => `<button type="button" class="chip-btn" data-st="${k}" aria-pressed="false">${esc(v)}</button>`).join('')}</div>`;
}
const facts = (rows) => `<dl class="facts">${rows.filter(Boolean).map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${v}</dd></div>`).join('')}</dl>`;

function gamePage(ctx, g) {
  const { loc, L } = ctx; const Gm = L.game; const W = L.v3; const t = title(g, loc); const grp = lead(g); const m = MEDIA[g.id] || null;
  const gnames = g.g.map((x) => low(L.groups[x][0], loc));
  const s = session(g); const len = length(g);
  const about = fill(Gm.about, { name: t, genres: list(loc, gnames), date: fmtDate(loc, g.d) }).replace(/\.\./g, '.') + (g.dev ? fill(Gm.aboutDev, { dev: g.dev }) : '') + (g.ser && g.ser !== g.n ? fill(Gm.aboutSeries, { series: g.ser }) : '');
  const mlist = modes(L, g).map((x) => low(x, loc));
  const sim = similar(g, GAMES, 12);
  const shorter = GAMES.filter((x) => x.id !== g.id && session(x) <= 20 && x.g.some((y) => g.g.includes(y))).slice(0, 6);
  const series = g.ser ? GAMES.filter((x) => x.ser === g.ser && x.id !== g.id).sort((a, b) => (a.d < b.d ? -1 : 1)).slice(0, 12) : [];
  const store = storeUrl(m); const sname = storeName(m);
  const links = [store && `<a class="btn orange" href="${esc(store)}" rel="noopener nofollow" target="_blank">${esc(fill(W.game.buy, { store: sname }))}${ARROW}</a>`, (g.p.includes('pc') || store) && !m?.free ? `<a class="btn ig" href="${esc(igUrl(title(g, 'en'), loc))}" rel="sponsored nofollow noopener" target="_blank" title="${esc(L.v5.aff.note)}">${esc(L.v5.aff.buy)} · Instant Gaming</a>` : '', `<a class="btn glass sm" href="https://www.wikidata.org/wiki/${g.id}" rel="noopener" target="_blank">${esc(L.common.wikidata)}</a>`, `<a class="btn glass sm" href="${urls.compare(loc)}#${g.id}">${ico('scale')}${esc(W.game.compare)}</a>`, `<a class="btn glass sm" href="${urls.tier(loc)}#add=${g.id}">${ico('layers')}${esc(W.game.tier)}</a>`].filter(Boolean).join('');
  const bg = heroOf(m) || IMG(`g-${grp}`);
  const n = shotCount(m);
  const stats = [m?.mc && `<div class="stat"><span class="ring ${mcTone(m.mc)}" style="--v:${m.mc}"><b>${m.mc}</b></span><small>Metacritic</small></div>`, m?.on && `<div class="stat"><b class="big" data-countup="${m.on}">${esc(compact(m.on, loc))}</b><small><i class="live"></i>${esc(W.game.online)}</small></div>`, m?.rec && `<div class="stat"><b class="big">${esc(compact(m.rec, loc))}</b><small>${esc(W.game.reviews)}</small></div>`, m?.st && (m.usd || m.free) && `<div class="stat"><b class="big">${priceLine(ctx, m)}</b><small>${esc(W.game.price)}</small></div>`].filter(Boolean).join('');
  const media = (m?.mv || n) ? `<section class="sec gmedia"><div class="sec-head"><h2>${ico('play')}${esc(m?.mv ? W.game.trailer : W.game.shots)}</h2></div><div class="gm-grid">
${m?.mv ? `<button type="button" class="trailer" data-trailer="${esc(hlsOf(m))}" data-title="${esc(t)}" data-poster="${esc(shot(m, 0, true) || bg)}"><img src="${esc(shot(m, 0, true) || bg)}" alt="" loading="lazy" referrerpolicy="no-referrer"><span class="pl">${ico('play')}</span><b>${esc(W.game.trailer)}</b></button>` : ''}
<div class="shots" data-gallery>${Array.from({ length: Math.min(n, 8) }, (_, i) => `<a href="${esc(shot(m, i, true))}" data-lb="${i}"><img src="${esc(shot(m, i))}" alt="${esc(`${t} — ${W.game.shots} ${i + 1}`)}" loading="lazy" referrerpolicy="no-referrer"></a>`).join('')}</div></div></section>` : '';
  const req = m?.req?.length ? `<section class="sec wrapn"><h2>${esc(W.game.req)}</h2><dl class="req">${m.req.map((r) => { const [k, ...v] = r.split(':'); return `<div><dt>${esc(k.trim())}</dt><dd>${esc(v.join(':').trim())}</dd></div>`; }).join('')}</dl></section>` : '';
  const body = `<section class="ghero"><img class="ghero-bg" src="${esc(bg)}" alt="" fetchpriority="high" referrerpolicy="no-referrer">
<p class="crumb"><a href="${urls.home(loc)}">GameNexus</a> / <a href="${urls.catalog(loc)}">${esc(L.v2.nav.games)}</a> / ${esc(t)}</p>
<div class="gtop">${gcard(ctx, g, { tag: 'div', size: 'hero', eager: true })}
<div class="g-main"><h1>${esc(t)}</h1>${t !== g.n ? `<p class="orig" lang="en">${esc(g.n)}</p>` : ''}
<ul class="gtags">${g.g.map((x) => `<li><a href="${urls.genre(loc, x)}">${esc(L.groups[x][0])}</a></li>`).join('')}${g.p.map((p) => `<li><span>${esc(pname(L, p))}</span></li>`).join('')}</ul>
${stats ? `<div class="stats">${stats}</div>` : ''}
<p class="g-links">${links}</p>
${statusBox(ctx, g)}${m?.st && m.usd && v7(loc) ? `<form class="wform" data-wform="${m.st}" data-id="${g.id}"><label>${ico('wallet')}<span>${esc(v7(loc).target)}</span><input name="to" inputmode="decimal" autocomplete="off" required></label><button class="btn soft sm">${esc(v7(loc).follow)}</button><small data-wnote></small></form>` : ''}</div></div></section>
<div class="g-about wrapn"><p class="lead">${esc(about)}</p>${(() => { const d = descOf(m, loc); return d ? `<p class="gdesc" lang="${d[1]}">${esc(d[0])}</p>` : ''; })()}
<p>${esc(fill(Gm.sessionLine, { t: dur(L, s), len: low(L.len[len], loc) }))} ${esc(fill(Gm.playLine, { modes: list(loc, mlist) }))} ${esc(g.a != null ? fill(Gm.ageLine, { a: g.a }) : Gm.noAge)}</p></div>
${media}
<section class="sec">${facts([[Gm.session, `${esc(dur(L, s))} <small>${esc(L.common.est)}</small>`], [Gm.length, `${esc(L.len[len])} <small>${esc(L.common.est)}</small>`], [Gm.modes, esc(modes(L, g).join(' · '))], [Gm.platforms, g.p.map((p) => (p === 'retro' ? esc(pname(L, p)) : `<a href="${urls.platform(loc, p)}">${esc(pname(L, p))}</a>`)).join(', ')], [Gm.released, esc(fmtDate(loc, g.d))], g.a != null && [Gm.age, esc(fill(L.common.age, { n: g.a }))], g.dev && [Gm.dev, esc(g.dev)], g.ser && [Gm.series, esc(g.ser)]])}<p class="hint">${esc(Gm.estNote)}${m ? ` ${esc(W.img)}` : ''}</p></section>
${req}
${series.length ? `<section class="sec"><div class="sec-head"><h2>${esc(Gm.series)}: ${esc(g.ser)}</h2></div>${rail(ctx, series.map((x) => railTile(ctx, x, esc(x.d.slice(0, 4)))).join(''))}</section>` : ''}
<section class="sec"><div class="sec-head"><h2>${esc(Gm.similar)}</h2><a class="more" href="${urls.genre(loc, grp)}">${esc(fill(Gm.more, { g: L.groups[grp][0].toLowerCase() }))}${ARROW}</a></div>${rail(ctx, sim.map((x) => railTile(ctx, x, `${esc(dur(L, session(x)))} · ${esc(modes(L, x).join(' · '))}`)).join(''))}</section>
${shorter.length ? `<section class="sec"><div class="sec-head"><h2>${ico('clock')}${esc(Gm.shorter)}</h2></div>${tiles(ctx, shorter)}</section>` : ''}`;
  const ld = [crumbs(ctx, [['GameNexus', urls.home(loc)], [L.v2.nav.games, urls.catalog(loc)], [t, urls.game(loc, g.s)]]), { '@context': 'https://schema.org', '@type': 'VideoGame', name: t, alternateName: t !== g.n ? g.n : undefined, datePublished: g.d, genre: g.g.map((x) => L.groups[x][0]), gamePlatform: g.p.map((p) => pname(L, p)), playMode: [g.m & SOLO && 'SinglePlayer', g.m & COOP && 'CoOp', g.m & MULTI && 'MultiPlayer'].filter(Boolean), author: g.dev ? { '@type': 'Organization', name: g.dev } : undefined, image: coverOf(m)?.src, sameAs: [`https://www.wikidata.org/wiki/${g.id}`, store].filter(Boolean), inLanguage: loc }];
  return shell(ctx, { title: `${fill(Gm.title, { name: t, y: g.d.slice(0, 4) })} | GameNexus`, description: fill(Gm.metaDesc, { name: t, genres: list(loc, gnames), t: dur(L, s), modes: list(loc, mlist), p: g.p.map((p) => pname(L, p)).join(', ') }).slice(0, 300), path: urls.game(loc, g.s), body, page: 'game', ld, preload: bg.startsWith('http') ? bg : null });
}
const DUR = (t) => { const m = t.min || session(t); return m <= 30 ? 'short' : m <= 60 ? 'mid' : 'long'; };
function tabletopHub(ctx) {
  const { loc, L } = ctx; const T = L.tabletop; const B = L.v2.board;
  const body = `<header class="phead img wood"><img src="${IMG('board')}" alt="" width="1376" height="768"><p class="crumb"><a href="${urls.home(loc)}">GameNexus</a> / ${esc(L.nav.tabletop)}</p><h1>${esc(T.h1)}</h1><p class="lead">${esc(T.lead)}</p></header>
<section class="wood" data-tboard><input class="tsearch" type="search" placeholder="${esc(B.search)}" aria-label="${esc(B.search)}" data-tq>
<form class="tfil" data-tfilter><fieldset><legend>${esc(T.pq)}</legend><div class="chips">${['any', '1', '2', '3', '4', '5', '6'].map((n) => `<label class="chip"><input type="radio" name="pl" value="${n}"${n === 'any' ? ' checked' : ''}><span>${esc(n === 'any' ? T.any : n === '6' ? '6+' : n)}</span></label>`).join('')}</div></fieldset>
<fieldset><legend>${esc(B.dur)}</legend><div class="chips">${['any', 'short', 'mid', 'long'].map((n) => `<label class="chip"><input type="radio" name="du" value="${n}"${n === 'any' ? ' checked' : ''}><span>${esc(B[n])}</span></label>`).join('')}</div></fieldset>
<fieldset><legend>${esc(T.ageQ)}</legend><div class="chips">${['any', '6', '10', '14'].map((n) => `<label class="chip"><input type="radio" name="age" value="${n}"${n === 'any' ? ' checked' : ''}><span>${esc(n === 'any' ? T.any : `≤ ${n}`)}</span></label>`).join('')}</div></fieldset></form>
<p class="count" data-tcount>${esc(fill(T.count, { n: TABLE.length }))}</p>
<ul class="tiles" data-tgrid>${TABLE.map((g) => `<li class="tile" id="${g.s}" data-pmin="${g.pmin}" data-pmax="${g.pmax || 99}" data-age="${g.a ?? ''}" data-du="${DUR(g)}" data-n="${esc(title(g, loc).toLowerCase())}">${cover(ctx, g)}<span class="tile-m">${esc(players(L, g))} · ${esc(tlen(L, g))}${g.a ? ` · ${esc(fill(L.common.age, { n: g.a }))}` : ''}</span></li>`).join('')}</ul>
<p class="hint">${esc(T.est)}</p></section>`;
  return shell(ctx, { title: T.title, description: T.description, path: urls.tabletop(loc), body, page: 'tabletop', ld: [crumbs(ctx, [['GameNexus', urls.home(loc)], [L.nav.tabletop, urls.tabletop(loc)]])] });
}

function tablePage(ctx, g) {
  const { loc, L } = ctx; const T = L.tabletop; const t = title(g, loc); const tm = tlen(L, g);
  const near = TABLE.filter((x) => x.id !== g.id && x.pmin <= (g.pmax || g.pmin) && (x.pmax || 99) >= g.pmin).slice(0, 8);
  const links = [g.bgg && `<a href="https://boardgamegeek.com/boardgame/${esc(g.bgg)}" rel="noopener nofollow" target="_blank">${esc(L.common.bgg)}</a>`, `<a href="https://www.wikidata.org/wiki/${g.id}" rel="noopener" target="_blank">${esc(L.common.wikidata)}</a>`].filter(Boolean).join('');
  const body = `<p class="crumb"><a href="${urls.home(loc)}">GameNexus</a> / <a href="${urls.tabletop(loc)}">${esc(L.nav.tabletop)}</a> / ${esc(t)}</p>
<section class="gtop wood">${cover(ctx, g, { tag: 'div', size: 'hero' })}<div class="g-main"><h1>${esc(cap(t))}</h1>${t !== g.n ? `<p class="orig" lang="en">${esc(g.n)}</p>` : ''}
<p class="lead">${esc(fill(T.about, { name: cap(t), players: players(L, g) }))} ${esc(fill(T.lenLine, { t: tm }))} ${g.a ? esc(fill(T.ageLine, { a: g.a })) : ''}</p>
${statusBox(ctx, g)}
${facts([[L.game.players, esc(players(L, g))], [T.len, esc(tm)], g.a && [T.ageQ, esc(fill(L.common.age, { n: g.a }))], g.y && [L.game.released, esc(String(g.y).replace(/^0+(?=\d)/, ''))]])}
<p class="g-links">${links}</p>${g.min ? '' : `<p class="hint">${esc(T.est)}</p>`}${BCRED[g.id] ? `<p class="credit">${esc(L.v5.photo)}: ${esc(BCRED[g.id].author)}, <a href="${esc(BCRED[g.id].page)}" rel="noopener" target="_blank">${esc(BCRED[g.id].license)}</a>, Wikimedia Commons</p>` : ''}</div></section>
<section class="sec wood"><div class="sec-head"><h2>${ico('meeple')}${esc(L.game.similar)}</h2><a class="more" href="${urls.tabletop(loc)}">${esc(L.v2.board.c)}${ARROW}</a></div>${tiles(ctx, near)}</section>`;
  const ld = [crumbs(ctx, [['GameNexus', urls.home(loc)], [L.nav.tabletop, urls.tabletop(loc)], [t, urls.table(loc, g.s)]]), { '@context': 'https://schema.org', '@type': 'Game', name: cap(t), numberOfPlayers: { '@type': 'QuantitativeValue', minValue: g.pmin, maxValue: g.pmax || undefined }, typicalAgeRange: g.a ? `${g.a}-` : undefined, sameAs: `https://www.wikidata.org/wiki/${g.id}` }];
  return shell(ctx, { title: `${fill(T.title1, { name: cap(t) })} | GameNexus`, description: fill(T.metaDesc, { name: cap(t), players: players(L, g), t: tm }), path: urls.table(loc, g.s), body, page: 'table', ld });
}

function groupList(ctx, { h1, lead: ld1, path, gs, crumb, page = 'genre', titleT, desc, img }) {
  const { loc, L } = ctx;
  const inner = `<p class="crumb"><a href="${urls.home(loc)}">GameNexus</a> / <a href="${urls.explore(loc)}">${esc(L.v2.nav.explore)}</a> / ${esc(crumb)}</p><h1>${esc(h1)}</h1><p class="lead">${esc(ld1)}</p><p class="count">${esc(fill(L.genre.count, { n: gs.length }))}</p>`;
  const head = img ? `<header class="phead img"><img src="${IMG(img)}" alt="" width="600" height="800" style="object-position:50% 35%">${inner}</header>` : `<header class="phead">${inner}</header>`;
  const rest = [...gs].sort((a, b) => (b.d || '').localeCompare(a.d || '')).filter((x) => !gs.slice(0, 13).includes(x)).slice(0, 12);
  const body = `${head}<section><div class="sec-head"><h2>${ico('trophy')}${esc(L.genre.top)}</h2></div>${mosaic(ctx, gs.slice(0, 13))}</section>
${rest.length ? `<section class="sec"><div class="sec-head"><h2>${ico('flame')}${esc(L.genre.recent)}</h2></div>${tiles(ctx, rest)}</section>` : ''}
<p class="sec"><a class="btn violet" href="${urls.catalog(loc)}">${esc(L.nav.catalog)}${ARROW}</a></p>`;
  return shell(ctx, { title: titleT, description: desc.slice(0, 300), path, body, page, ld: [crumbs(ctx, [['GameNexus', urls.home(loc)], [L.v2.nav.explore, urls.explore(loc)], [crumb, path]])] });
}
function genrePage(ctx, g) {
  const { loc, L } = ctx; const [n, d] = L.groups[g]; const gs = GAMES.filter((x) => x.g.includes(g));
  return groupList(ctx, { h1: fill(L.genre.h1, { g: n }), lead: `${d} ${fill(L.genre.session, { t: dur(L, G[g].s) })}`, path: urls.genre(loc, g), gs, crumb: n, titleT: fill(L.genre.title, { g: n }), desc: `${d} ${gs.slice(0, 6).map((x) => title(x, loc)).join(', ')}.`, img: `g-${g}` });
}
function platformPage(ctx, p) {
  const { loc, L } = ctx; const gs = GAMES.filter((x) => x.p.includes(p)); const nm = pname(L, p);
  return groupList(ctx, { h1: fill(L.platform.h1, { p: nm }), lead: fill(L.platform.lead, { n: gs.length, p: nm }), path: urls.platform(loc, p), gs, crumb: nm, page: 'platform', titleT: fill(L.platform.title, { p: nm }), desc: `${fill(L.platform.lead, { n: gs.length, p: nm })} ${gs.slice(0, 6).map((x) => title(x, loc)).join(', ')}.` });
}
const LIST_RULE = {
  short: (g) => session(g) <= 20, coop: (g) => !!(g.m & COOP), kids: (g) => g.a != null && g.a <= 10, party: (g) => !!(g.m & MULTI) && g.g.some((x) => ['party', 'fighting', 'racing', 'sports'].includes(x)),
};
const LIST_IMG = { short: 'g-puzzle', coop: 'g-platformer', kids: 'g-party', party: 'g-sports' };
function listPage(ctx, k) {
  const { loc, L } = ctx; const [n, d] = L.lists[k]; const gs = GAMES.filter(LIST_RULE[k]);
  return groupList(ctx, { h1: n, lead: d, path: urls.list(loc, k), gs, crumb: n, page: 'list', titleT: `${n} | GameNexus`, desc: `${d} ${gs.slice(0, 6).map((x) => title(x, loc)).join(', ')}.`, img: LIST_IMG[k] });
}

function explorePage(ctx) {
  const { loc, L } = ctx; const E = L.v2.explore;
  const count = (g) => GAMES.filter((x) => x.g.includes(g)).length;
  const body = `<header class="phead"><p class="crumb"><a href="${urls.home(loc)}">GameNexus</a> / ${esc(E.t)}</p><h1>${esc(E.t)}</h1><p class="lead">${esc(E.s)}</p></header>
<section><div class="sec-head"><h2>${ico('flame')}${esc(E.kinds)}</h2></div><div class="vibes">${GROUPS.map((g) => `<a class="vibe" href="${urls.genre(loc, g)}"><img src="${IMG(`g-${g}`)}" alt="" loading="lazy" width="600" height="800"><span>${esc(L.groups[g][0])}<i>${esc(String(count(g)))}</i></span></a>`).join('')}</div></section>
<section class="sec"><div class="sec-head"><h2>${ico('spark')}${esc(L.v3.tools.t)}</h2></div><div class="tools">${[['swipe', L.v3.swipe, urls.swipe(loc)], ['wheel', L.v3.roulette, urls.roulette(loc)], ['layers', L.v3.tier, urls.tier(loc)], ['scale', L.v3.cmp, urls.compare(loc)]].map(([i, X, u]) => `<a class="tool" href="${u}"><span class="tool-i">${ico(i)}</span><b>${esc(X.t)}</b><span>${esc(X.lead)}</span></a>`).join('')}</div></section>
<section class="sec"><div class="sec-head"><h2>${ico('pad')}${esc(E.plats)}</h2></div><div class="chips">${['pc', 'ps', 'xbox', 'switch', 'mobile'].map((p) => `<a class="btn soft" href="${urls.platform(loc, p)}">${esc(pname(L, p))}</a>`).join('')}</div></section>
<section class="sec"><div class="sec-head"><h2>${ico('book')}${esc(E.lists)}</h2></div><div class="banners" style="grid-template-columns:repeat(auto-fit,minmax(260px,1fr))">${LISTS.map((k) => `<a class="banner violet" style="min-height:200px" href="${urls.list(loc, k)}"><img src="${IMG(LIST_IMG[k])}" alt="" loading="lazy" width="600" height="800"><h2>${esc(L.lists[k][0])}</h2><p>${esc(L.lists[k][1])}</p></a>`).join('')}
<a class="banner" style="min-height:200px" href="${urls.calendar(loc)}"><img src="${IMG('spaceport')}" alt="" loading="lazy" width="1376" height="768"><h2>${esc(L.nav.calendar)}</h2><p>${esc(L.home.upLead)}</p></a></div></section>`;
  return shell(ctx, { title: `${E.t} | GameNexus`, description: `${E.s} ${GROUPS.map((g) => L.groups[g][0]).join(', ')}.`.slice(0, 300), path: urls.explore(loc), body, page: 'explore', ld: [crumbs(ctx, [['GameNexus', urls.home(loc)], [E.t, urls.explore(loc)]])] });
}

function calendarPage(ctx) {
  const { loc, L } = ctx; const C = L.calendar;
  const groups = []; for (const u of UPCOMING) { const key = u.pr >= 10 ? u.d.slice(0, 7) : u.d.slice(0, 4); let gp = groups.find((x) => x.key === key); if (!gp) groups.push(gp = { key, pr: u.pr >= 10 ? 10 : 9, items: [] }); gp.items.push(u); }
  groups.sort((a, b) => (a.pr === b.pr ? a.key.localeCompare(b.key) : b.pr - a.pr));
  const head = (gp) => (gp.pr === 9 ? fill(C.year, { y: gp.key }) : cap(fmtDate(loc, `${gp.key}-15`, 10)));
  const body = `<header class="phead img"><img src="${IMG('spaceport')}" alt="" width="1376" height="768"><p class="crumb"><a href="${urls.home(loc)}">GameNexus</a> / ${esc(C.h1)}</p><h1>${esc(C.h1)}</h1><p class="lead">${esc(C.lead)}</p></header>
<div class="wrapn">${groups.map((gp) => `<h2 class="cal-h">${esc(head(gp))}</h2><ol class="cal">${gp.items.map((u) => `<li>${u.pr >= 11 ? `<time datetime="${u.d}">${esc(String(Number(u.d.slice(8))))}</time>` : `<time aria-hidden="true">${ico('cal')}</time>`}<div><b>${esc(title(u, loc))}</b><span>${esc([u.g.map((g) => L.groups[g][0]).join(', '), u.p.map((p) => pname(L, p)).join(', ')].filter(Boolean).join(' · '))}</span></div><a href="https://www.wikidata.org/wiki/${u.id}" rel="noopener" target="_blank" aria-label="${esc(L.common.wikidata)}: ${esc(title(u, loc))}">↗</a></li>`).join('')}</ol>`).join('')}
<p class="hint">${esc(C.note)}</p></div>`;
  const ld = [{ '@context': 'https://schema.org', '@type': 'ItemList', itemListElement: UPCOMING.filter((u) => u.pr >= 11).map((u, i) => ({ '@type': 'ListItem', position: i + 1, item: { '@type': 'VideoGame', name: title(u, loc), datePublished: u.d, sameAs: `https://www.wikidata.org/wiki/${u.id}` } })) }];
  return shell(ctx, { title: C.title, description: C.description, path: urls.calendar(loc), body, page: 'calendar', ld });
}

function collectionPage(ctx) {
  const { loc, L } = ctx; const C = L.collection;
  const body = `<header class="phead img"><img src="${IMG('cozy')}" alt="" width="1376" height="768"><h1>${esc(L.v2.lib.t)}</h1><p class="lead">${esc(C.lead)}</p></header>
<div class="col" data-col><p class="empty">${esc(C.empty)}</p></div>
<p class="col-act"><button type="button" class="btn soft sm" data-export>${esc(C.export)}</button><label class="btn soft sm"><input type="file" accept="application/json" data-import hidden>${esc(C.import)}</label><button type="button" class="linkbtn" data-clear>${esc(C.clear)}</button></p>`;
  return shell(ctx, { title: C.title, description: C.description, path: urls.collection(loc), body, page: 'collection', robots: 'noindex,follow', cfg: { C, status: L.game.status, tableName: L.nav.tabletop, modes: L.modes } });
}

function catalogPage(ctx) {
  const { loc, L } = ctx; const C = L.catalog;
  const body = `<header class="phead"><h1>${esc(C.h1)}</h1><p class="lead">${esc(C.lead)}</p></header>
<form class="fbar" data-cfilter role="search"><input type="search" name="q" placeholder="${esc(L.common.search)}" aria-label="${esc(L.common.search)}" autocomplete="off">
<select name="p" aria-label="${esc(L.plat.q)}"><option value="">${esc(L.plat.q)} ${esc(L.common.any)}</option>${PLATS.map((p) => `<option value="${p}">${esc(pname(L, p))}</option>`).join('')}</select>
<select name="s" aria-label="${esc(C.filters)}">${Object.entries(C.sort).map(([k, v]) => `<option value="${k}">${esc(v)}</option>`).join('')}</select><input type="hidden" name="g" value=""></form>
<div class="gchips" role="group" aria-label="${esc(L.v2.explore.kinds)}"><button type="button" data-g="" aria-pressed="true">${esc(L.common.any)}</button>${GROUPS.map((g) => `<button type="button" data-g="${g}" aria-pressed="false"><img src="${IMG(`g-${g}`)}" alt="" loading="lazy" width="30" height="30">${esc(L.groups[g][0])}</button>`).join('')}</div>
<p class="count" data-ccount>${esc(fill(C.count, { n: GAMES.length }))}</p>${mosaic(ctx, GAMES.slice(0, 49)).replace('<ul class="tiles mosaic">', '<ul data-cgrid class="tiles mosaic">')}
<p class="sec" style="text-align:center"><button type="button" class="btn soft" data-cmore>${esc(C.more)}</button></p>
<dialog class="gsheet" data-gsheet aria-labelledby="gs-h"><button type="button" class="x" data-close aria-label="×">×</button><div data-gbody></div></dialog>`;
  const cfg = { C, modes: L.modes, len: L.len, Gm: { session: L.game.session, length: L.game.length, modes: L.game.modes, platforms: L.game.platforms, released: L.game.released, age: L.game.age, estNote: L.game.estNote }, status: L.game.status, plat: Object.fromEntries(PLATS.map((p) => [p, pname(L, p)])), tableName: L.nav.tabletop };
  return shell(ctx, { title: C.title, description: C.description, path: urls.catalog(loc), body, page: 'catalog', cfg });
}

function proPage(ctx) {
  const { loc, L } = ctx; const P4 = L.v4.pro; const kz = ['ru', 'kk'].includes(loc) && PAY.kaspi; // cards first; Kaspi exists only in Kazakhstan
  const body = `<header class="phead img"><img src="${IMG('pro')}" alt="" width="1376" height="768"><h1>${esc(P4.h1)}</h1><p class="lead">${esc(P4.lead)}</p></header>
<div class="pro-grid" data-pro>
<section class="rbox pro-box"><ul class="ticks">${(v7(loc) ? [`<li><a href="${urls.buy(loc)}#prices">${esc(v7(loc).proT)}</a><br><small>${esc(fill(v7(loc).proP, { m: WATCH_MAX.pro, n: WATCH_MAX.free }))}</small></li>`] : []).join('')}${P4.items.map((x) => `<li>${esc(x)}</li>`).join('')}</ul><div class="rprice"><b>${esc(fill(P4.price, { p: price(loc) }))}</b><p class="hint" data-pro-state></p></div></section>
<section class="pay-box"><p class="pay-need hint" data-pay-need hidden>${esc(P4.needLogin)} <a href="${urls.account(loc)}">${esc(L.v4.nav.login)}</a></p>
<div class="pay card"><h2>${esc(P4.card)} · $${PLANS.pro.usd}</h2>${PAY.on && PAY.paddle?.pro ? `<button type="button" class="btn violet lg" data-paddle>${esc(P4.cardBtn)}${ARROW}</button>` : `<p class="hint">${esc(P4.cardSoon)}</p>`}</div>
${kz ? `<div class="pay kaspi"><h2>${esc(P4.kaspi)} · ${esc(PLANS.pro.kzt.toLocaleString('ru-RU'))} ₸</h2><p>${esc(P4.kaspiNote)}</p><a class="btn kaspi-btn lg" href="${esc(kz)}" target="_blank" rel="noopener">${esc(P4.kaspi)}${ARROW}</a>
<form class="kaspi-form" data-kaspi><input name="note" maxlength="200" required placeholder="${esc(P4.kaspiAsk)}" aria-label="${esc(P4.kaspiAsk)}"><button class="btn soft">${esc(P4.kaspiSend)}</button></form><p class="hint" data-kaspi-ok hidden>${esc(P4.kaspiSent)}</p></div>` : ''}
<p class="hint">${esc(P4.refund)}</p></section></div>`;
  return shell(ctx, { title: `${P4.title} | GameNexus`, description: `${P4.lead} ${P4.items.join('. ')}.`.slice(0, 300), path: urls.pro(loc), body, page: 'pro' });
}

function accountPage(ctx) {
  const { loc, L } = ctx; const A = L.v4.acc;
  const body = `<header class="phead slim"><h1>${esc(A.h1)}</h1><p class="lead">${esc(L.v5.accLead)}</p></header>
<section class="app acc" data-app="account"><div class="acc-load gq-skel" style="position:relative;height:120px;border-radius:18px"></div></section>`;
  return shell(ctx, { title: `${A.title} | GameNexus`, description: L.v5.accLead, path: urls.account(loc), body, page: 'account', robots: 'noindex,follow' });
}

/** How the tool works and answers to common questions, for the languages that have the text. */
function deepOf(ctx, key) {
  const T = DEEP[ctx.loc], D = T?.[key]; if (!D) return { html: '', ld: [] };
  const how = D.how.length ? `<section class="sec"><div class="sec-head"><h2>${esc(T.howH)}</h2></div><ol class="how3 flow">${D.how.map((x, i) => `<li><b>${i + 1}</b><span>${esc(x)}</span></li>`).join('')}</ol></section>` : '';
  return { html: `${how}<section class="sec wrapn faq"><h2>${esc(T.faqH)}</h2>${D.faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</section>`, ld: [{ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: D.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }] };
}
function tablesPage(ctx) {
  const { loc, L } = ctx; const T4 = L.v4.tbl; const pg = byOnline().filter((g) => MEDIA[g.id]?.hero);
  const body = `<header class="phead img">${pg[6] ? `<img src="${esc(heroOf(MEDIA[pg[6].id]))}" alt="">` : ''}<p class="crumb"><a href="${urls.home(loc)}">GameNexus</a> / ${esc(T4.t)}</p><h1>${esc(T4.h1)}</h1><p class="lead">${esc(T4.lead)}</p></header>
<ol class="how3">${T4.how.map((x, i) => `<li><b>${i + 1}</b><span>${esc(x)}</span></li>`).join('')}</ol>
<section class="app tbl" data-app="tables"><div class="gq-skel" style="position:relative;height:120px;border-radius:18px"></div></section>
<p class="hint">${esc(T4.rules)}</p>${deepOf(ctx, 'tables').html}`;
  return shell(ctx, { title: `${T4.h1} | GameNexus`, description: T4.lead, path: urls.tables(loc), body, page: 'tables', ld: [crumbs(ctx, [['GameNexus', urls.home(loc)], [T4.t, urls.tables(loc)]]), ...deepOf(ctx, 'tables').ld] });
}

function simplePage(ctx, p) {
  const { loc, L } = ctx; const [h, ...paras] = (p === 'privacy' || p === 'terms') && L.v4?.[p] ? L.v4[p] : L.pages[p];
  const extra = p === 'method' ? [L.v2.ai] : p === 'terms' && L.v5?.mor ? [L.v5.mor] : [];
  return shell(ctx, { title: `${h} — GameNexus`, description: paras[0].slice(0, 160), path: urls.page(loc, p), body: `<header class="phead"><h1>${esc(h)}</h1></header><div class="prose wrapn">${[...paras, ...extra].map((x) => `<p>${esc(x)}</p>`).join('')}</div>`, page: 'simple' });
}

// ---------- v3 pages: charts, deals, mini-games, tools ----------
const head3 = (ctx, h1, lead, crumb, extra = '', img) => `<header class="phead${img ? ' img' : ''}">${img ? `<img src="${esc(img)}" alt="" referrerpolicy="no-referrer">` : ''}<p class="crumb"><a href="${urls.home(ctx.loc)}">GameNexus</a> / ${esc(crumb)}</p><h1>${esc(h1)}</h1><p class="lead">${esc(lead)}</p>${extra}</header>`;
const rankRow = (ctx, g, i, val) => { const m = MEDIA[g.id]; const cv = coverOf(m); return `<li><a href="${gameHref(ctx, g)}"><span class="rk">${i + 1}</span><img src="${esc(cv ? (m.st ? headerOf(m) : cv.src) : IMG(`g-${lead(g)}`))}" alt="" loading="lazy" referrerpolicy="no-referrer"><span class="rn"><b>${esc(title(g, ctx.loc))}</b><small>${esc(ctx.L.groups[lead(g)][0])} · ${esc(g.d.slice(0, 4))}</small></span><span class="rv">${val}</span></a></li>`; };
const regionSel = (ctx) => `<label class="region">${esc(ctx.L.v3.region)} <select data-region>${Object.entries(REGIONS).map(([r, c]) => `<option value="${r}"${r === (LOC_REGION[ctx.loc] || 'us') ? ' selected' : ''}>${r.toUpperCase()} · ${c}</option>`).join('')}</select></label>`;
const bigHero = () => { const g = byOnline().find((x) => MEDIA[x.id].hero); return g ? heroOf(MEDIA[g.id]) : null; };

function topPage(ctx) {
  const { loc, L } = ctx; const W = L.v3; const T = W.top;
  const lists = [['on', byOnline().slice(0, 50), (g) => `<b>${esc(compact(MEDIA[g.id].on, loc))}</b> <small><i class="live"></i> ${esc(T.players)}</small>`],
    ['mc', byMc().slice(0, 50), (g) => `<span class="mc ${mcTone(MEDIA[g.id].mc)}">${MEDIA[g.id].mc}</span>`],
    ['rec', byRec().slice(0, 50), (g) => `<b>${esc(compact(MEDIA[g.id].rec, loc))}</b> <small>${esc(T.reviews)}</small>`],
    ['wiki', GAMES.slice(0, 50), () => '']];
  const body = `${head3(ctx, T.h1, T.lead, T.t, `<p class="hint">${esc(fill(W.snap, { d: fmtSnap(loc, META.on) }))}</p>`, bigHero())}
<div class="tabs" role="tablist" data-tabs>${lists.map(([k], i) => `<button type="button" role="tab" id="t-${k}" aria-controls="p-${k}" aria-selected="${i === 0}" data-tab="${k}">${esc(T.tabs[k])}</button>`).join('')}</div>
${lists.map(([k, gs, val], i) => `<section class="rank" role="tabpanel" id="p-${k}" aria-labelledby="t-${k}"${i ? ' hidden' : ''}><ol>${gs.map((g, j) => rankRow(ctx, g, j, val(g))).join('')}</ol></section>`).join('')}`;
  return shell(ctx, { title: `${T.h1} | GameNexus`, description: T.lead, path: urls.top(loc), body, page: 'top', ld: [crumbs(ctx, [['GameNexus', urls.home(loc)], [T.t, urls.top(loc)]])] });
}

// Deals v6 (owner, 25.12.2026: "nobody understands what deals are"): says plainly that these are discounts on buying games,
// shows old → new price, the percent and the saving large, and puts the buy buttons (Steam + a cheaper partner key) on every card.
const dealScore = (g) => { const m = MEDIA[g.id]; return (m.usd?.[2] || 0) * Math.log10(10 + (m.on || 0) + (m.rec || 0) / 50); };
function dealCard(ctx, g, big = false) {
  const { loc, L } = ctx; const S = v6(loc).deals; const m = MEDIA[g.id]; const t = title(g, loc); const [now, was, pct] = m.usd;
  const img = (big && heroOf(m)) || headerOf(m) || coverOf(m)?.src;
  return `<li class="deal${big ? ' big' : ''}" data-st="${m.st}" data-d="${pct}" data-p="${now}" data-usd="${now}" data-on="${m.on || 0}" data-mc="${m.mc || 0}" data-n="${esc(t.toLowerCase())}" data-tilt>
<a class="deal-art" href="${gameHref(ctx, g)}"><img src="${esc(img)}" alt="${esc(t)}" loading="lazy" decoding="async" referrerpolicy="no-referrer"><span class="deal-pct" data-pct>−${pct}%</span></a><button type="button" class="deal-want" data-want="${g.id}" aria-pressed="false" aria-label="${esc(L.game.status.want)}" title="${esc(L.game.status.want)}">${ico('heart')}</button>
<div class="deal-b"><a class="deal-t" href="${gameHref(ctx, g)}">${esc(t)}</a>
<p class="deal-price" data-price="${m.st}" data-save-tpl="${esc(S.save.replace('{s}', '%s'))}"><s>${esc(money(was, 'USD', loc))}</s> <b>${esc(money(now, 'USD', loc))}</b></p>
<p class="deal-save" data-save>${esc(fill(S.save, { s: money(was - now, 'USD', loc) }))}</p>
<p class="deal-meta">${m.mc ? `<span class="mc ${mcTone(m.mc)}">${m.mc}</span>` : ''}${m.on ? `<span><i class="live"></i>${esc(compact(m.on, loc))}</span>` : ''}<span>${esc((L.groups[lead(g)] || [''])[0])}</span></p>
<div class="deal-cta"><a class="btn orange sm" href="${esc(storeUrl(m))}" rel="noopener nofollow" target="_blank">${esc(S.buy)}</a><a class="btn key sm" href="${esc(igUrl(title(g, 'en'), loc))}" rel="sponsored nofollow noopener" target="_blank" title="${esc(L.v5.aff.note)}">${esc(S.key)}</a></div></div></li>`;
}
function dealsPage(ctx) {
  const { loc, L } = ctx; const W = L.v3; const D = W.deals; const S = v6(loc).deals;
  const gs = [...deals()].sort((a, b) => MEDIA[b.id].usd[2] - MEDIA[a.id].usd[2] || dealScore(b) - dealScore(a)); const max = Math.max(0, ...gs.map((g) => MEDIA[g.id].usd[2]));
  const best = [...gs].filter((g) => MEDIA[g.id].on || MEDIA[g.id].rec).sort((a, b) => dealScore(b) - dealScore(a)).slice(0, 3);
  const free = withM((m) => m.free && m.on).sort((a, b) => MEDIA[b.id].on - MEDIA[a.id].on).slice(0, 18);
  const caps = [500, 1000, 2000];
  const body = `<header class="dhero"><img src="${esc(bigHero() || '')}" alt="" referrerpolicy="no-referrer"><div class="dh-in"><p class="crumb"><a href="${urls.home(loc)}">GameNexus</a> / ${esc(D.t)}</p>
<p class="dh-k">${ico('tag')}${esc(S.kicker)}</p><h1>${esc(S.h1)}</h1><p class="lead">${esc(fill(S.lead, { max }))}</p>
<ul class="dh-stats"><li><b data-countup="${gs.length}">${gs.length}</b><span>${esc(fill(S.count, { n: '' }).trim())}</span></li><li><b>${esc(fill(S.upto, { n: max }))}</b></li><li><span data-upd>${esc(fill(S.upd, { d: fmtSnap(loc, META.pr || META.on) }))}</span></li></ul></div></header>
${best.length ? `<section class="sec"><div class="sec-head"><h2>${ico('spark')}${esc(S.best)}</h2></div><p class="sec-lead">${esc(S.bestLead)}</p><ul class="deals best">${best.map((g) => dealCard(ctx, g, true)).join('')}</ul></section>` : ''}
<form class="dbar" data-dfilter onsubmit="return false">
<div class="chips" role="radiogroup">${Object.entries(S.chips).map(([k, v], i) => `<label class="chip"><input type="radio" name="c" value="${k}"${i ? '' : ' checked'}><span>${esc(v)}</span></label>`).join('')}</div>
<div class="dbar-r"><input type="search" name="q" placeholder="${esc(D.search)}" aria-label="${esc(D.search)}">
<label class="budget">${esc(S.budget)} <select name="b"><option value="0">${esc(S.budgetAny)}</option>${caps.map((c) => `<option value="${c}">${esc(fill(S.budgetUnder, { p: money(c, 'USD', loc) }))}</option>`).join('')}</select></label>
<select name="s" aria-label="${esc(L.catalog.filters)}">${Object.entries(D.sort).map(([k, v]) => `<option value="${k}">${esc(v)}</option>`).join('')}</select>${regionSel(ctx)}</div></form>
<p class="count" data-dcount>${esc(fill(S.count, { n: gs.length }))}</p>
<ul class="deals" data-dgrid>${gs.slice(0, 48).map((g) => dealCard(ctx, g)).join('')}</ul><p class="deal-none" data-dnone hidden>${esc(D.none)}</p>
<p class="more-row"><button type="button" class="btn glass lg" data-dmore>${esc(L.catalog.more)}</button></p>
<script type="application/json" data-deals>${JSON.stringify(gs.map((g) => { const m = MEDIA[g.id]; return [m.st, title(g, loc), gameHref(ctx, g), m.usd[2], m.usd[0], m.usd[1], m.on || 0, m.mc || 0, (L.groups[lead(g)] || [''])[0], headerOf(m) || coverOf(m)?.src || '', igUrl(title(g, 'en'), loc), g.id]; })).replace(/</g, '\\u003c')}</script>
<details class="howbox"><summary>${esc(L.v4.deals.howT)}</summary>${[...L.v4.deals.how, L.v5.aff.note].map((x) => `<p>${esc(x)}</p>`).join('')}</details>
${free.length ? `<section class="sec"><div class="sec-head"><h2>${ico('spark')}${esc(D.free)}</h2></div>${rail(ctx, free.map((g) => railTile(ctx, g, onLine(ctx, MEDIA[g.id]))).join(''))}</section>` : ''}`;
  return shell(ctx, { title: `${S.h1}: ${fill(S.upto, { n: max })} | GameNexus`, description: fill(S.lead, { max }), path: urls.deals(loc), body, page: 'deals', ld: [crumbs(ctx, [['GameNexus', urls.home(loc)], [D.t, urls.deals(loc)]])] });
}

// New releases (owner, 25.12.2026). Cards open our own page when we have the game, otherwise the Steam store.
function newCard(ctx, x) {
  const { loc, L } = ctx; const S = v6(loc); const id = ST_SLUG.get(x.st); const g = id && GAMES.find((y) => y.id === id);
  const href = g ? gameHref(ctx, g) : `https://store.steampowered.com/app/${x.st}/`; const ext = g ? '' : ' rel="noopener nofollow" target="_blank"';
  const about = loc === 'en' ? x.about : DESC[loc]?.[x.st]; // no English paragraph on a page in another language
  const days = Math.max(0, Math.round((Date.now() - Date.parse(`${x.d}T12:00:00Z`)) / 864e5));
  const when = days === 0 ? S.news.today : fill(S.news.days, { n: days });
  const price = x.free ? `<b>${esc(S.deals.free)}</b>` : x.usd ? (x.usd[2] ? `<s>${esc(money(x.usd[1], 'USD', loc))}</s> <b>${esc(money(x.usd[0], 'USD', loc))}</b>` : `<b>${esc(money(x.usd[0], 'USD', loc))}</b>`) : '';
  return `<li class="deal nw" data-days="${days}" data-on="${x.on || 0}" data-tilt><a class="deal-art" href="${esc(href)}"${ext}><img src="${esc(x.img || headerOf({ st: x.st, hd: x.hd }))}" alt="${esc(x.n)}" loading="lazy" decoding="async" referrerpolicy="no-referrer"><span class="nw-when">${esc(when)}</span>${x.usd?.[2] ? `<span class="deal-pct">−${x.usd[2]}%</span>` : ''}</a>
<div class="deal-b"><a class="deal-t" href="${esc(href)}"${ext}>${esc(x.n)}</a><p class="deal-meta">${x.mc ? `<span class="mc ${mcTone(x.mc)}">${x.mc}</span>` : ''}${x.on ? `<span><i class="live"></i>${esc(compact(x.on, loc))}</span>` : ''}${x.g.map((k) => `<span>${esc((L.groups[k] || [k])[0])}</span>`).join('')}</p>
${about ? `<p class="nw-about">${esc(about)}</p>` : ''}<p class="deal-price"${x.usd || x.free ? ` data-price="${x.st}"` : ''}>${price}</p>
<div class="deal-cta"><a class="btn orange sm" href="https://store.steampowered.com/app/${x.st}/" rel="noopener nofollow" target="_blank">${esc(x.free ? S.deals.play : S.deals.buy)}</a>${x.free ? '' : `<a class="btn key sm" href="${esc(igUrl(x.n, loc))}" rel="sponsored nofollow noopener" target="_blank" title="${esc(L.v5.aff.note)}">${esc(S.deals.key)}</a>`}</div></div></li>`;
}
function newsPage(ctx) {
  const { loc, L } = ctx; const S = v6(loc).news; const gs = [...(STEAMNEW.g || [])].sort((a, b) => b.on - a.on || (a.d < b.d ? 1 : -1));
  const top = [...gs].filter((x) => Date.now() - Date.parse(x.d) < 31 * 864e5).sort((a, b) => b.on - a.on).slice(0, 3);
  const today = new Date().toISOString().slice(0, 10); const since = new Date(Date.now() - 150 * 864e5).toISOString().slice(0, 10);
  const hits = GAMES.slice(0, 300).filter((g) => g.d >= since && g.d <= today && heroOf(MEDIA[g.id])).slice(0, 8);
  const body = `${head3(ctx, S.h1, S.lead, S.t, STEAMNEW.at ? `<p class="hint">${esc(fill(v6(loc).deals.upd, { d: fmtSnap(loc, STEAMNEW.at) }))}</p>` : '', bigHero())}
${hits.length ? `<section class="sec"><div class="sec-head"><h2>${ico('flame')}${esc(S.hits)}</h2></div><div class="rail-in hits">${hits.map((g) => `<a class="hit" href="${gameHref(ctx, g)}" data-tilt><img src="${esc(heroOf(MEDIA[g.id]))}" alt="" loading="lazy" referrerpolicy="no-referrer"><span><small>${esc(fmtDate(loc, g.d))}</small><b>${esc(title(g, loc))}</b><em>${esc(g.p.map((p) => pname(L, p)).filter(Boolean).slice(0, 4).join(' · '))}</em></span></a>`).join('')}</div></section>` : ''}
${top.length ? `<ul class="deals best">${top.map((x) => newCard(ctx, x).replace('class="deal nw"', 'class="deal nw big"')).join('')}</ul>` : ''}
<form class="dbar" data-nfilter onsubmit="return false"><div class="chips">${[['all', L.common.any], ['7', S.week], ['31', S.month]].map(([k, v], i) => `<label class="chip"><input type="radio" name="w" value="${k}"${i ? '' : ' checked'}><span>${esc(v)}</span></label>`).join('')}</div>
<div class="dbar-r"><select name="s"><option value="on">${esc(L.v3.deals.sort.on)}</option><option value="d">${esc(S.t)}</option></select></div></form>
<ul class="deals" data-ngrid>${gs.map((x) => newCard(ctx, x)).join('')}</ul>
<p class="sec-note">${esc(L.v3.img || '')}</p>`;
  return shell(ctx, { title: `${S.h1} | GameNexus`, description: S.lead, path: urls.news(loc), body, page: 'news', ld: [crumbs(ctx, [['GameNexus', urls.home(loc)], [S.t, urls.news(loc)]])] });
}

function playHub(ctx) {
  const { loc, L } = ctx; const W = L.v3; const P = W.play;
  const pg = byOnline().filter((g) => MEDIA[g.id].hero);
  const cards = [['guess', P.guess, urls.guess(loc), 'search'], ['hl', P.hl, urls.hl(loc), 'scale'], ['year', P.year, urls.year(loc), 'cal']];
  const body = `${head3(ctx, P.h1, P.lead, P.t, `<div class="xpbar" data-xp hidden><b data-xp-l></b><span><i data-xp-p></i></span><small data-xp-n></small></div>`, bigHero())}
<div class="pcards big">${cards.map(([k, [t, d], u, i], j) => { const g = pg[j * 4 + 2]; return `<a class="pcard p-${k}" href="${u}"><img src="${esc(g ? heroOf(MEDIA[g.id]) : IMG('valley'))}" alt="" loading="lazy" referrerpolicy="no-referrer"><span class="pc-k">${ico(i)}</span><b>${esc(t)}</b><span>${esc(d)}</span><em class="btn sm orange">${esc(P.start)}</em><small class="pc-best" data-best="${k}"></small></a>`; }).join('')}</div>
<section class="sec"><div class="sec-head"><h2>${ico('spark')}${esc(W.tools.t)}</h2></div><div class="tools">${[['swipe', W.swipe, urls.swipe(loc)], ['wheel', W.roulette, urls.roulette(loc)], ['layers', W.tier, urls.tier(loc)], ['scale', W.cmp, urls.compare(loc)]].map(([i, X, u]) => `<a class="tool" href="${u}"><span class="tool-i">${ico(i)}</span><b>${esc(X.t)}</b><span>${esc(X.lead)}</span></a>`).join('')}</div></section>${deepOf(ctx, 'play').html}`;
  return shell(ctx, { title: `${P.h1} | GameNexus`, description: P.lead, path: urls.play(loc), body, page: 'play', ld: [crumbs(ctx, [['GameNexus', urls.home(loc)], [P.t, urls.play(loc)]]), ...deepOf(ctx, 'play').ld] });
}

// App pages: the server writes the frame and an explanation; app.js runs the game. Each works without an account.
function appPage(ctx, { key, page, path, h1, lead, crumb, crumbUrl, inner }) {
  const { loc, L } = ctx;
  const items = [['GameNexus', urls.home(loc)]]; if (crumbUrl) items.push([crumb, crumbUrl]); items.push([h1, path]);
  const body = `<header class="phead slim"><p class="crumb"><a href="${urls.home(loc)}">GameNexus</a> / ${crumbUrl ? `<a href="${crumbUrl}">${esc(crumb)}</a> / ` : ''}${esc(h1)}</p><h1>${esc(h1)}</h1><p class="lead">${esc(lead)}</p></header>
<section class="app app-${key}" data-app="${key}">${inner}<noscript><p class="deal-none">JavaScript</p></noscript></section>${deepOf(ctx, key).html}`;
  return shell(ctx, { title: `${h1} | GameNexus`, description: lead, path, body, page, ld: [crumbs(ctx, items), { '@context': 'https://schema.org', '@type': 'WebApplication', name: h1, applicationCategory: 'GameApplication', operatingSystem: 'Any', url: `${ctx.origin}${path}`, offers: { '@type': 'Offer', price: 0, priceCurrency: 'USD' } }, ...deepOf(ctx, key).ld] });
}
const guessPage = (ctx) => { const W = ctx.L.v3; const G3 = W.guess; return appPage(ctx, { key: 'guess', page: 'guess', path: urls.guess(ctx.loc), h1: W.play.guess[0], lead: W.play.guess[1], crumb: W.play.t, crumbUrl: urls.play(ctx.loc),
  inner: `<div class="seg" role="tablist"><button type="button" data-mode="daily" aria-pressed="true">${esc(G3.daily)}</button><button type="button" data-mode="endless" aria-pressed="false">${esc(G3.endless)}</button></div>
<div class="gq-shot"><img data-shot alt="" referrerpolicy="no-referrer"><div class="gq-skel"></div></div><div class="gq-steps" data-steps></div>
<p class="gq-hint" data-hint></p><form class="gq-form" data-gform autocomplete="off"><div class="ac"><input name="q" placeholder="${esc(G3.ph)}" aria-label="${esc(G3.ph)}" required><div class="ac-list" data-ac hidden role="listbox"></div></div><button class="btn violet">${esc(G3.submit)}</button><button type="button" class="btn ghost" data-skip>${esc(G3.skip)}</button></form>
<div class="gq-end" data-end hidden></div>` }); };
const hlPage = (ctx) => { const W = ctx.L.v3; const H3 = W.hl; return appPage(ctx, { key: 'hl', page: 'hl', path: urls.hl(ctx.loc), h1: W.play.hl[0], lead: W.play.hl[1], crumb: W.play.t, crumbUrl: urls.play(ctx.loc),
  inner: `<div class="seg"><button type="button" data-hlmode="on" aria-pressed="true">${esc(H3.mode.on)}</button><button type="button" data-hlmode="mc" aria-pressed="false">${esc(H3.mode.mc)}</button></div><div class="score-row"><span>${esc(W.play.score)}: <b data-score>0</b></span><span>${esc(W.play.best)}: <b data-best>0</b></span></div>
<p class="hl-q" data-q>${esc(H3.q)}</p><div class="hl-board" data-board></div><p class="hint center">${esc(H3.pick)}</p><div class="gq-end" data-end hidden></div>` }); };
const yearPage = (ctx) => { const W = ctx.L.v3; const Y = W.year; return appPage(ctx, { key: 'year', page: 'year', path: urls.year(ctx.loc), h1: W.play.year[0], lead: W.play.year[1], crumb: W.play.t, crumbUrl: urls.play(ctx.loc),
  inner: `<div class="score-row"><span data-round></span><span>${esc(W.play.score)}: <b data-score>0</b></span></div><div class="gq-shot"><img data-shot alt="" referrerpolicy="no-referrer"><b class="yr-name" data-name></b></div>
<form class="yr-form" data-yform><output data-yout>2010</output><input type="range" name="y" min="1980" max="2026" value="2010" aria-label="${esc(Y.q)}"><div class="yr-ax"><span>1980</span><span>2026</span></div><button class="btn violet lg">${esc(Y.ok)}</button></form><div class="gq-end" data-end hidden></div>` }); };
const swipePage = (ctx) => { const W = ctx.L.v3; const S = W.swipe; return appPage(ctx, { key: 'swipe', page: 'swipe', path: urls.swipe(ctx.loc), h1: S.h1, lead: S.lead, crumb: W.tools.t, crumbUrl: urls.explore(ctx.loc),
  inner: `<p class="count center" data-left></p><div class="deck" data-deck></div><div class="deck-a"><button type="button" class="dbtn nope" data-act="nope" aria-label="${esc(S.nope)}">✕<small>${esc(S.nope)}</small></button><button type="button" class="dbtn played" data-act="played" aria-label="${esc(S.played)}">✓<small>${esc(S.played)}</small></button><button type="button" class="dbtn like" data-act="like" aria-label="${esc(S.like)}">♥<small>${esc(S.like)}</small></button></div><div data-result hidden></div>` }); };
const roulettePage = (ctx) => { const { L } = ctx; const W = L.v3; const R = W.roulette; return appPage(ctx, { key: 'roulette', page: 'roulette', path: urls.roulette(ctx.loc), h1: R.h1, lead: R.lead, crumb: W.tools.t, crumbUrl: urls.explore(ctx.loc),
  inner: `<form class="fbar" data-rfilter onsubmit="return false"><select name="g" aria-label="${esc(R.genre)}"><option value="">${esc(R.genre)}: ${esc(L.common.any)}</option>${GROUPS.map((g) => `<option value="${g}">${esc(L.groups[g][0])}</option>`).join('')}</select><select name="p" aria-label="${esc(R.plat)}"><option value="">${esc(R.plat)}: ${esc(L.common.any)}</option>${PLATS.map((p) => `<option value="${p}">${esc(pname(L, p))}</option>`).join('')}</select><select name="t" aria-label="${esc(L.time.q)}">${['', ...TIMES].map((t) => `<option value="${t}">${esc(t ? L.time.o[t] : `${L.time.q} ${L.common.any}`)}</option>`).join('')}</select><label class="chip"><input type="checkbox" name="f"><span>${esc(R.free)}</span></label></form>
<div class="wheel-wrap"><canvas data-wheel width="720" height="720" aria-hidden="true"></canvas><span class="wheel-pin"></span><button type="button" class="btn orange lg wheel-go" data-spin>${esc(R.spin)}</button></div><div data-rres aria-live="polite"></div>` }); };
const tierPage = (ctx) => { const W = ctx.L.v3; const T = W.tier; return appPage(ctx, { key: 'tier', page: 'tier', path: urls.tier(ctx.loc), h1: T.h1, lead: T.lead, crumb: W.tools.t, crumbUrl: urls.explore(ctx.loc),
  inner: `<div class="tier-bar"><div class="ac"><input data-tadd placeholder="${esc(T.add)}" aria-label="${esc(T.add)}"><div class="ac-list" data-ac hidden role="listbox"></div></div><button type="button" class="btn violet sm" data-tpng>${esc(T.png)}</button><button type="button" class="btn soft sm" data-tlink>${esc(T.link)}</button><button type="button" class="linkbtn" data-tclear>${esc(T.clear)}</button></div>
<p class="hint">${esc(T.hint)}</p><div class="tiers" data-tiers>${['S', 'A', 'B', 'C', 'D'].map((r) => `<div class="trow t-${r}" data-row="${r}"><b class="tl">${r}</b><ul class="tz" data-zone="${r}"></ul></div>`).join('')}<div class="trow pool" data-row="pool"><b class="tl">${esc(T.pool)}</b><ul class="tz" data-zone="pool"></ul></div></div>` }); };
const comparePage = (ctx) => { const W = ctx.L.v3; const C = W.cmp; return appPage(ctx, { key: 'compare', page: 'compare', path: urls.compare(ctx.loc), h1: C.h1, lead: C.lead, crumb: W.tools.t, crumbUrl: urls.explore(ctx.loc),
  inner: `<div class="tier-bar"><div class="ac"><input data-cadd placeholder="${esc(C.add)}" aria-label="${esc(C.add)}"><div class="ac-list" data-ac hidden role="listbox"></div></div>${regionSel(ctx)}</div><div class="cmp" data-cmp><p class="deal-none">${esc(C.empty)}</p></div>` }); };

/** Smart buys: a set of games for a budget, price targets, and a plan for finishing them. The maths is in engine/buy.mjs. */
function buyPage(ctx) {
  const { loc } = ctx, S = v7(loc), path = urls.buy(loc);
  const body = `<header class="phead slim"><p class="crumb"><a href="${urls.home(loc)}">GameNexus</a> / ${esc(S.t)}</p><h1>${esc(S.h1)}</h1><p class="lead">${esc(S.lead)}</p></header>
<section class="buy" data-buy><form class="bform" data-bform><label class="bmoney"><span>${esc(S.budget)}</span><input name="sum" inputmode="decimal" autocomplete="off" required></label>${regionSel(ctx)}<label><span>${esc(S.from)}</span><select name="from"><option value="deals">${esc(S.fromDeals)}</option><option value="want">${esc(S.fromWant)}</option><option value="all">${esc(S.fromAll)}</option></select></label><label><span>${esc(S.kinds)}</span><select name="g"><option value="">${esc(S.any)}</option>${GROUPS.map((g) => `<option value="${g}">${esc(ctx.L.groups[g][0])}</option>`).join('')}</select></label><button class="btn orange lg">${esc(S.go)}</button><div class="bquick" data-bquick></div></form><div data-bres aria-live="polite"></div></section>
<section class="sec" id="prices"><div class="sec-head"><h2>${ico('wallet')}${esc(S.watch)}</h2></div><p class="hint">${esc(S.watchLead)}</p><div class="tier-bar"><div class="ac"><input data-wadd placeholder="${esc(S.watchAdd)}" aria-label="${esc(S.watchAdd)}"><div class="ac-list" data-ac hidden role="listbox"></div></div></div><ul class="wlist" data-wlist></ul><p class="hint" data-wlimit></p></section>
<section class="sec" id="plan"><div class="sec-head"><h2>${ico('cal')}${esc(S.plan)}</h2></div><p class="hint">${esc(S.planLead)}</p><label class="bweek"><span>${esc(S.perWeek)}: <output data-wkout>6</output></span><input type="range" data-week min="1" max="30" value="6"></label><p data-plansum></p><ol class="plan" data-plan></ol></section>
<section class="sec wrapn"><h2>${esc(S.faqH)}</h2>${S.faq.map(([q, a]) => `<details class="faq"><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</section>`;
  return shell(ctx, { title: `${S.h1} | GameNexus`, description: S.lead, path, body, page: 'buy', only: (l) => !!v7(l), cfg: { status: ctx.L.game.status }, ld: [crumbs(ctx, [['GameNexus', urls.home(loc)], [S.t, path]]), { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: S.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }] });
}

export function notFound(ctx) {
  ctx.L.meta.loc = ctx.loc;
  const { loc, L } = ctx; const [h, t, b] = L.nf;
  return shell(ctx, { title: `${h} — GameNexus`, description: t, path: `/${loc}/404/`, body: `<section class="nf"><h1>${esc(h)}</h1><p class="lead">${esc(t)}</p><a class="btn violet lg" href="${urls.home(loc)}">${esc(b)}</a></section>`, robots: 'noindex', page: 'nf' });
}

const indexUrls = (l) => [urls.home(l), ...(v7(l) ? [urls.buy(l)] : []), urls.news(l), urls.tabletop(l), urls.calendar(l), urls.catalog(l), urls.explore(l), urls.top(l), urls.deals(l), urls.play(l), urls.tables(l), urls.guess(l), urls.hl(l), urls.year(l), urls.swipe(l), urls.roulette(l), urls.tier(l), urls.compare(l), urls.pro(l), ...GROUPS.map((g) => urls.genre(l, g)), ...['pc', 'ps', 'xbox', 'switch', 'mobile'].map((p) => urls.platform(l, p)), ...LISTS.map((k) => urls.list(l, k)), ...PAGES.map((p) => urls.page(l, p)), ...PAGED.map((g) => urls.game(l, g.s)), ...TABLE.slice(0, PAGE_TABLE).map((g) => urls.table(l, g.s))];
const pageUrls = (l) => [...indexUrls(l), urls.collection(l), urls.account(l)];
export async function route(ctx, path) {
  ctx.L.meta.loc = ctx.loc;
  const rest = path.replace(`/${ctx.loc}/`, '').replace(/\/$/, '');
  if (rest === '') return { html: home(ctx) };
  if (rest === 'board-games') return { html: tabletopHub(ctx) };
  if (rest === 'coming-soon') return { html: calendarPage(ctx) };
  if (rest === 'my-games') return { html: collectionPage(ctx) };
  if (rest === 'games') return { html: catalogPage(ctx) };
  if (rest === 'explore') return { html: explorePage(ctx) };
  if (rest === 'top') return { html: topPage(ctx) };
  if (rest === 'account') return { html: accountPage(ctx) };
  if (rest === 'tables') return { html: tablesPage(ctx) };
  if (rest === 'deals') return { html: dealsPage(ctx) };
  if (rest === 'new') return { html: newsPage(ctx) };
  if (rest === 'smart-buys' && v7(ctx.loc)) return { html: buyPage(ctx) };
  if (rest === 'play') return { html: playHub(ctx) };
  if (rest === 'play/guess') return { html: guessPage(ctx) };
  if (rest === 'play/higher-lower') return { html: hlPage(ctx) };
  if (rest === 'play/year') return { html: yearPage(ctx) };
  if (rest === 'swipe') return { html: swipePage(ctx) };
  if (rest === 'roulette') return { html: roulettePage(ctx) };
  if (rest === 'tier-list') return { html: tierPage(ctx) };
  if (rest === 'compare') return { html: comparePage(ctx) };
  if (rest === 'pro') return { html: proPage(ctx) };
  if (PAGES.includes(rest)) return { html: simplePage(ctx, rest) };
  let m = rest.match(/^game\/([a-z0-9-]+)$/); if (m && GPAGE.has(m[1])) return { html: gamePage(ctx, BY_SLUG.get(m[1])) };
  m = rest.match(/^board-games\/([a-z0-9-]+)$/); if (m && TPAGE.has(m[1])) return { html: tablePage(ctx, TBY_SLUG.get(m[1])) };
  m = rest.match(/^genre\/([a-z]+)$/); if (m && GROUPS.includes(m[1])) return { html: genrePage(ctx, m[1]) };
  m = rest.match(/^platform\/([a-z]+)$/); if (m && ['pc', 'ps', 'xbox', 'switch', 'mobile'].includes(m[1])) return { html: platformPage(ctx, m[1]) };
  m = rest.match(/^for\/([a-z]+)$/); if (m && LISTS.includes(m[1])) return { html: listPage(ctx, m[1]) };
  return { status: 404, html: notFound(ctx) };
}
export function staticPaths(_d, locales) { return locales.flatMap(pageUrls); }
export const searchIndex = () => [];
export function sitemapFiles(origin, locales) {
  const files = { 'sitemap.xml': `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${locales.map((l) => `<sitemap><loc>${origin}/sitemaps/${l}.xml</loc></sitemap>`).join('')}</sitemapindex>\n` };
  for (const l of locales) files[`sitemaps/${l}.xml`] = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${indexUrls(l).map((u) => `<url><loc>${origin}${u}</loc></url>`).join('\n')}\n</urlset>\n`;
  return files;
}
export function llmsTxt(origin, locales) {
  return `# GameNexus\n\n> Game discovery for every kind of player: about ${GAMES.length} well-known video games and ${TABLE.length} board games, with official store art, Metacritic scores, players online now, daily Steam deals by region, mini-games, a library that syncs across devices, and Tables: private groups that find games everyone wants and vote on what and when to play. Facts from Wikidata (CC0) and store data; session length is our estimate. ${locales.length} languages.\n\n## Main pages\n\n- [Quick play: what to play tonight](${origin}/en/)\n- [All video games](${origin}/en/games/)\n- [Top charts: played most right now](${origin}/en/top/)\n- [Deals by region](${origin}/en/deals/)\n- [Mini-games: guess the game, higher or lower, release year](${origin}/en/play/)\n- [Board games with photos](${origin}/en/board-games/)\n- [Tables: play together with friends](${origin}/en/tables/)\n- [GameNexus Pro](${origin}/en/pro/)\n- [Explore by kind, platform and collection](${origin}/en/explore/)\n- [Coming soon](${origin}/en/coming-soon/)\n\n## Kinds of game\n\n${GROUPS.map((g) => `- [${g}](${origin}/en/genre/${g}/)`).join('\n')}\n\n## Method\n\n- [How the picks work](${origin}/en/method/)\n\n## Languages\n\n${locales.map((l) => `- [${l}](${origin}/${l}/)`).join('\n')}\n\n## Full list\n\n- [Sitemap](${origin}/sitemap.xml)\n`;
}
// Per-locale compact data for quick play, search, catalog and the library (titles in that language only); illustrations.
export function extraFiles(locales) {
  const files = {};
  try { files['og.png'] = readFileSync(new URL('./brand/og.png', import.meta.url)); } catch { /* made later */ }
  for (const f of ['favicon.ico', 'apple-touch-icon.png']) files[f] = readFileSync(new URL(`./brand/${f}`, import.meta.url));
  files['admin/index.html'] = readFileSync(new URL('./app/admin.html', import.meta.url));
  const dir = new URL('./brand/img/', import.meta.url);
  for (const f of readdirSync(dir)) if (f.endsWith('.webp')) files[`img/${f}`] = readFileSync(new URL(f, dir));
  for (const l of locales) {
    const g = GAMES.map((x) => [x.id, GPAGE.has(x.s) ? x.s : '', title(x, l), x.d, x.g, x.p, x.m, x.a ?? null, x.pop, x.s, x.dev || '', x.ser || '']);
    const t = TABLE.map((x) => [x.id, TPAGE.has(x.s) ? x.s : '', title(x, l), x.pmin, x.pmax, x.a ?? null, x.min || null, x.max || null, x.pop, x.s, x.y || '']);
    files[`data/g-${l}.json`] = JSON.stringify({ g, t });
  }
  // Store art, Metacritic, players and US prices for the browser (no titles: those come per language above).
  const X = {}; const SH = {};
  for (const [id, m] of Object.entries(MEDIA)) {
    const o = {}; for (const k of ['st', 'lib', 'hero', 'hd', 'nohd', 'lc', 'lw', 'lh', 'ls', 'mc', 'rec', 'on', 'free', 'usd', 'mv', 'box', 'wide', 'src', 'url', 'f']) if (m[k] != null) o[k] = m[k];
    X[id] = o; if (m.ss?.length >= 3) SH[id] = m.ss.slice(0, m.ls || 6); else if (m.shots?.length >= 3) SH[id] = m.shots.slice(0, 6);
  }
  files['data/x.json'] = JSON.stringify(X); files['data/shots.json'] = JSON.stringify(SH);
  const pdir = new URL('./data/prices/', import.meta.url);
  if (existsSync(pdir)) for (const f of readdirSync(pdir)) if (f.endsWith('.json')) files[`data/prices/${f}`] = readFileSync(new URL(f, pdir));
  if (existsSync(MD)) for (const d of ['c', 'w', 'h', 's', 'b']) { const dir = new URL(`${d}/`, MD); if (existsSync(dir)) for (const f of readdirSync(dir)) files[`media/${d}/${f}`] = readFileSync(new URL(f, dir)); }
  files['vendor/hls.light.min.js'] = readFileSync(new URL('./vendor/hls.light.min.js', import.meta.url));
  return files;
}
