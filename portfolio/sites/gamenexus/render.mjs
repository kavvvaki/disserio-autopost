// GAMENEXUS v2: a light game platform. What to play tonight (quick play by time, mood and company), video games and
// board games, explore by kind and platform, coming soon, my library. Design: DISSERIO/DESIGN/gamenexus (v2, owner's
// reference 25.12.2026): white, lavender and light blue, violet/blue/orange accents, Rubik + Wix Madefor Text.
// Images: original AI illustrations per genre (brand/img, see assets.md), never publishers' covers. Board games keep their
// own "box lid" system on warm wood. Facts from Wikidata (CC0); session and overall length are our estimates.
// Paid site (Pro): one native ad block at the bottom of information pages only.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { adxBlock } from '../../tools/adx.mjs';
import { popOnly } from '../../tools/siteads.mjs';
import { GROUPS, G, COLOR, TABLE_COLORS, TIMES, MOODS, COMPANY, PLATS, SOLO, MULTI, COOP, session, length, lead, hash, deal, similar, kidsOk } from './engine/model.mjs';
import { PAY, PLANS } from './pay/plans.mjs';

const load = (f) => JSON.parse(readFileSync(new URL(`./data/${f}`, import.meta.url), 'utf8'));
export const GAMES = load('games.json');
export const TABLE = load('tabletop.json');
export const UPCOMING = load('upcoming.json');
const PAGE_GAMES = 450, PAGE_TABLE = 120; // the best known get their own page; the rest open in the catalog sheet
const GPAGE = new Set(GAMES.slice(0, PAGE_GAMES).map((g) => g.s));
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
const NO_ADS = new Set(['home', 'collection', 'pro', 'catalog']);
const PNAME = { pc: 'PC', ps: 'PlayStation', xbox: 'Xbox', switch: 'Nintendo Switch' };
const VIBES = ['action', 'rpg', 'racing', 'adventure', 'sim', 'strategy', 'sports', 'puzzle'];

export const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const fill = (s, v) => String(s).replace(/\{(\w+)\}/g, (m, k) => (v[k] != null ? v[k] : m));
const json = (o) => JSON.stringify(o).replace(/</g, '\\u003c');
export const urls = {
  home: (l) => `/${l}/`, game: (l, s) => `/${l}/game/${s}/`, tabletop: (l) => `/${l}/board-games/`, table: (l, s) => `/${l}/board-games/${s}/`,
  genre: (l, g) => `/${l}/genre/${g}/`, platform: (l, p) => `/${l}/platform/${p}/`, list: (l, k) => `/${l}/for/${k}/`, explore: (l) => `/${l}/explore/`,
  calendar: (l) => `/${l}/coming-soon/`, collection: (l) => `/${l}/my-games/`, catalog: (l) => `/${l}/games/`, pro: (l) => `/${l}/pro/`, page: (l, p) => `/${l}/${p}/`,
};
const price = (loc) => (['ru', 'kk', 'uk'].includes(loc) ? `${PLANS.pro.kzt.toLocaleString('ru-RU')} ₸ · $${PLANS.pro.usd}` : `$${PLANS.pro.usd}`);
const title = (g, loc) => { const t = (g.t && g.t[loc]) || g.n; return g.pmin ? t.charAt(0).toLocaleUpperCase(loc) + t.slice(1) : t; };
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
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
  book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5zM4 5.5v16"/>', search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>', chev: '<path d="M9 6l6 6-6 6"/>',
  bolt: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>', clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
  users: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M16 4.8a3.2 3.2 0 0 1 0 6.4M21 20c0-2.7-1.6-5-4-5.8"/>', flame: '<path d="M12 21c-4 0-7-2.7-7-6.5 0-3.3 2.4-5.4 4-7.5.4 2 1.6 3 3 3.5C12 7 13 4.5 12 2c4 2 7 6.3 7 11.5 0 4.3-3 7.5-7 7.5z"/>',
  trophy: '<path d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4M10 14.5V18h4v-3.5M8 21h8"/>', crown: '<path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z"/>',
  cal: '<rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>', globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.6 3.8 5.6 3.8 9s-1.2 6.4-3.8 9c-2.6-2.6-3.8-5.6-3.8-9S9.4 5.6 12 3z"/>',
  arrow: '<path d="M4 12h15M13 6l6 6-6 6"/>', meeple: '<path d="M12 3a3 3 0 0 1 3 3c0 1.2-.7 2.2-1.6 2.7l5.6 2.3c.9.4 1.2 1.5.6 2.3l-1.6 1.9 1.9 5.8H14l-2-3.5L10 21H4.1l1.9-5.8-1.6-1.9c-.6-.8-.3-1.9.6-2.3l5.6-2.3A3 3 0 0 1 12 3z"/>',
  left: '<path d="M15 6l-6 6 6 6"/>', right: '<path d="M9 6l6 6-6 6"/>',
};
const ico = (n, cls = 'ico') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true">${P[n]}</svg>`;
const ARROW = ico('arrow', 'arr');
// The mark: a rounded "G" on a violet-to-blue tile with an orange dot.
const MARK_T = '<svg class="mark" viewBox="0 0 48 48" aria-hidden="true"><defs><linearGradient id="gnm@" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8A5CFF"/><stop offset="1" stop-color="#2F7BFF"/></linearGradient></defs><rect x="2" y="2" width="44" height="44" rx="14" fill="url(#gnm@)"/><path d="M33 17.5a11 11 0 1 0 1.5 9.5H24" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="35" cy="13" r="3" fill="#FF8A2B"/></svg>';
let markN = 0; const MARK_ = () => MARK_T.replace(/gnm@/g, `gnm${++markN}`);
const IMG = (n) => `/img/${n}.webp`;

// Video game card: the game's genre illustration, cropped per game, with the real title over it.
export function gcard(ctx, g, { href, size = '', tag = 'a' } = {}) {
  const { loc, L } = ctx; const grp = lead(g); const h = hash(g.id) >>> 0;
  const x = [30, 50, 70][h % 3], y = [28, 45, 62][(h >>> 3) % 3], s = [1.04, 1.14, 1.24][(h >>> 6) % 3];
  const t = title(g, loc); const attrs = tag === 'a' ? `href="${href || gameHref(ctx, g)}"` : '';
  return `<${tag} class="gc ${size}" ${attrs} style="--c:${COLOR[grp]};--x:${x}%;--y:${y}%;--s:${s}" data-id="${g.id}"><img src="${IMG(`g-${grp}`)}" alt="" loading="lazy" decoding="async" width="600" height="800"><span class="gc-g">${esc(L.groups[grp][0])}</span><span class="gc-y">${esc(g.d.slice(0, 4))}</span><b class="gc-t" lang="${g.t && g.t[loc] ? loc : 'en'}">${esc(t)}</b></${tag}>`;
}
// Board game card: a drawn box lid in one of several box colours.
export function cover(ctx, g, { href, size = '', tag = 'a' } = {}) {
  const { loc } = ctx; const v = hash(g.id) % 6; const t = title(g, loc); const long = t.length > 26 ? ' long' : t.length > 16 ? ' mid' : '';
  const attrs = tag === 'a' ? `href="${href || gameHref(ctx, g)}"` : '';
  return `<${tag} class="cv ${size}${long}" ${attrs} style="--c:${TABLE_COLORS[hash(g.id + 'c') % TABLE_COLORS.length]}" data-p="${v}" data-id="${g.id}"><span class="cv-art" aria-hidden="true"></span><span class="cv-g">${ico('meeple')}</span>${g.y ? `<span class="cv-y">${esc(String(g.y).replace(/^0+(?=\d)/, ''))}</span>` : ''}<b class="cv-t">${esc(t)}</b></${tag}>`;
}
const card = (ctx, g, o) => (g.pmin ? cover(ctx, g, o) : gcard(ctx, g, o));
const gameHref = (ctx, g) => (g.pmin ? (TPAGE.has(g.s) ? urls.table(ctx.loc, g.s) : `${urls.tabletop(ctx.loc)}#${g.s}`) : (GPAGE.has(g.s) ? urls.game(ctx.loc, g.s) : `${urls.catalog(ctx.loc)}#${g.s}`));
const tile = (ctx, g, cls = '') => `<li class="tile ${cls}">${card(ctx, g)}<span class="tile-m">${g.pmin ? `${esc(players(ctx.L, g))} · ${esc(tlen(ctx.L, g))}` : `${esc(dur(ctx.L, session(g)))} · ${esc(modes(ctx.L, g).join(' · '))}`}</span></li>`;
const tiles = (ctx, gs, cls = '') => `<ul class="tiles ${cls}">${gs.map((g) => tile(ctx, g)).join('')}</ul>`;
const mosaic = (ctx, gs) => `<ul class="tiles mosaic">${gs.map((g, i) => tile(ctx, g, i === 0 ? 'big' : '')).join('')}</ul>`;

function shell(ctx, { title: tt, description, path, body, page = '', robots, cfg = {}, ld = [], preload }) {
  const { loc, L, origin, assets } = ctx; const V = L.v2; const Nv = L.nav;
  const canon = `${origin}${path}`;
  const al = ctx.locales.map((l) => [l, path.replace(`/${loc}/`, `/${l}/`)]);
  const altLinks = al.map(([l, p]) => `<link rel="alternate" hreflang="${l}" href="${origin}${p}">`).join('') + `<link rel="alternate" hreflang="x-default" href="${origin}${path.replace(`/${loc}/`, '/en/')}">`;
  const langs = al.map(([l, p]) => `<a href="${p}" hreflang="${l}" lang="${l}"${l === loc ? ' aria-current="true"' : ''}>${NATIVE[l] || l}</a>`).join('');
  const nav = [[V.nav.home, urls.home(loc), 'home', 'home'], [V.nav.games, urls.catalog(loc), 'catalog', 'pad'], [V.nav.board, urls.tabletop(loc), 'tabletop', 'dice'], [V.nav.explore, urls.explore(loc), 'explore', 'compass'], [V.nav.library, urls.collection(loc), 'collection', 'book']];
  const cur = (k) => (page === k || (k === 'catalog' && page === 'game') || (k === 'tabletop' && page === 'table') || (k === 'explore' && ['genre', 'platform', 'list', 'calendar'].includes(page)) ? ' aria-current="page"' : '');
  const conf = { loc, page, c: L.common, data: assets[`g-${loc}.json`], urls: { game: `/${loc}/game/`, table: `/${loc}/board-games/`, catalog: urls.catalog(loc), tabletop: urls.tabletop(loc), collection: urls.collection(loc) }, groups: Object.fromEntries(GROUPS.map((g) => [g, L.groups[g][0]])), search: V.search, ...cfg };
  const ad = NO_ADS.has(page) ? popOnly(ctx.adsterra, loc, path) : adxBlock(ctx.adsterra?.native ? { native: ctx.adsterra.native, social: ctx.adsterra.social } : null, loc);
  const langBox = `<details class="lang"><summary aria-label="${esc(Nv.lang)}">${ico('globe')}<b>${NATIVE[loc] || loc}</b></summary><div class="lang-menu">${langs}</div></details>`;
  return `<!doctype html>
<html lang="${loc}" dir="${RTL.has(loc) ? 'rtl' : 'ltr'}">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(tt)}</title>
<meta name="description" content="${esc(description)}">
<meta name="robots" content="${robots || 'index,follow,max-image-preview:large'}">
<link rel="canonical" href="${canon}">${altLinks}
<meta property="og:type" content="website"><meta property="og:site_name" content="GameNexus"><meta property="og:title" content="${esc(tt)}"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${canon}"><meta property="og:image" content="${origin}/og.png"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#F3F4FB">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preload" href="/assets/fonts/rubik-${CYR.has(loc) ? 'cyrillic' : 'latin'}-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
${preload ? `<link rel="preload" href="${preload}" as="image" fetchpriority="high">` : ''}
<link rel="stylesheet" href="${assets['site.css']}">
${ld.map((j) => `<script type="application/ld+json">${json(j)}</script>`).join('')}
</head>
<body class="p-${page}">
<a class="skip" href="#main">${esc(L.common.skip)}</a>
<aside class="side" aria-label="${esc(Nv.menu)}">
<a class="brand" href="${urls.home(loc)}">${MARK_()}<b>GameNexus</b><small>${esc(V.tagline)}</small></a>
<nav class="snav">${nav.map(([t, u, k, i]) => `<a href="${u}"${cur(k)}>${ico(i)}<span>${esc(t)}</span>${k === 'collection' ? '<i class="badge" data-count hidden></i>' : ''}</a>`).join('')}</nav>
<hr><a class="pro-link" href="${urls.pro(loc)}">${ico('crown')}<span>${esc(Nv.pro)}</span></a>
<div class="side-foot">${langBox}</div>
</aside>
<div class="main">
<header class="topbar">
<a class="m-brand" href="${urls.home(loc)}" aria-label="GameNexus">${MARK_()}<span>GameNexus</span></a>
<form class="search" role="search" action="${urls.catalog(loc)}" data-search>${ico('search')}<input type="search" name="q" placeholder="${esc(V.search.ph)}" aria-label="${esc(L.common.search)}" autocomplete="off" enterkeyhint="search"><div class="sugg" data-sugg hidden role="listbox"></div></form>
${langBox}
</header>
<main id="main" class="page">${body}</main>
${ad}
<footer class="foot"><div class="foot-in">
<div><a class="brand" href="${urls.home(loc)}">${MARK_()}<b>GameNexus</b></a><p>${esc(L.footer.about)}</p></div>
<nav aria-label="${esc(V.explore.kinds)}"><b>${esc(V.explore.kinds)}</b>${GROUPS.slice(0, 8).map((g) => `<a href="${urls.genre(loc, g)}">${esc(L.groups[g][0])}</a>`).join('')}</nav>
<nav aria-label="${esc(V.explore.lists)}"><b>${esc(V.explore.lists)}</b>${LISTS.map((k) => `<a href="${urls.list(loc, k)}">${esc(L.lists[k][0])}</a>`).join('')}<a href="${urls.calendar(loc)}">${esc(Nv.calendar)}</a>${['pc', 'ps', 'xbox', 'switch'].map((p) => `<a href="${urls.platform(loc, p)}">${esc(pname(L, p))}</a>`).join('')}</nav>
<nav aria-label="${esc(L.footer.legal)}"><b>${esc(L.footer.legal)}</b><a href="${urls.pro(loc)}">${esc(Nv.pro)}</a>${PAGES.map((p) => `<a href="${urls.page(loc, p)}">${esc(L.pages[p][0])}</a>`).join('')}</nav>
</div><p class="foot-note">${esc(L.common.honest)} ${esc(V.ai)} © 2026 Disserio</p></footer>
</div>
<nav class="tabbar" aria-label="${esc(Nv.menu)}">${nav.map(([t, u, k, i]) => `<a href="${u}"${cur(k)}>${ico(i)}<span>${esc(t)}</span>${k === 'collection' ? '<i class="badge" data-count hidden></i>' : ''}</a>`).join('')}</nav>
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

function home(ctx) {
  const { loc, L } = ctx; const H = L.home; const V = L.v2;
  const q = { time: '60', mood: 'unwind', company: 'duo' };
  const first = deal(GAMES, TABLE, q, 3, hash(`home-${loc}`));
  const slides = [['valley', urls.catalog(loc)], ['spaceport', urls.genre(loc, 'shooter')], ['cozy', urls.list(loc, 'short')]];
  const fresh = GAMES.filter((g) => g.d >= '2022' && GPAGE.has(g.s)).slice(0, 21);
  const top = GAMES.slice(0, 10);
  const up = UPCOMING.filter((u) => u.pr >= 11).slice(0, 8);
  const body = `<div class="hero-row">
<section class="hero" data-hero aria-roledescription="carousel" aria-label="GameNexus">${slides.map(([img, href], i) => { const [t, s, c] = V.hero[i]; const Hd = i === 0 ? 'h1' : 'h2'; return `<div class="slide${i === 0 ? ' on' : ''}" role="group" aria-roledescription="slide" aria-label="${esc(fill(V.slide, { n: i + 1 }))}"${i ? ' aria-hidden="true"' : ''}><img src="${IMG(img)}" alt="" width="1376" height="768"${i ? ' loading="lazy"' : ' fetchpriority="high"'}><${Hd}>${esc(t)}</${Hd}><p>${esc(s)}</p><a class="btn violet lg" href="${href}"${i ? ' tabindex="-1"' : ''}>${esc(c)}${ARROW}</a></div>`; }).join('')}
<div class="hero-ctl"><button type="button" data-prev aria-label="${esc(V.prev)}">${ico('left')}</button><div class="dots">${slides.map((_, i) => `<button type="button" data-dot="${i}" aria-label="${esc(fill(V.slide, { n: i + 1 }))}"${i === 0 ? ' aria-current="true"' : ''}></button>`).join('')}</div><button type="button" data-next aria-label="${esc(V.next)}">${ico('right')}</button></div></section>
<form class="quick" data-picker><h2>${ico('bolt')}${esc(V.quick.t)}</h2><p class="sub">${esc(V.quick.s)}</p><div class="prog" aria-hidden="true"><i data-prog></i></div>
${quickQ(L, 'time', 'time', TIMES, q.time, 'clock')}${quickQ(L, 'mood', 'mood', MOODS, q.mood, 'heart')}${quickQ(L, 'comp', 'comp', COMPANY, q.company, 'users')}
<details class="plats"><summary>${esc(L.plat.q)} <span data-plats-sum>${esc(L.common.any)}</span></summary><div class="chips">${[...PLATS, 'table'].map((p) => `<label class="chip"><input type="checkbox" name="plat" value="${p}"><span>${esc(L.plat.o[p])}</span></label>`).join('')}</div></details>
<button class="btn orange lg" type="submit">${esc(V.quick.go)}${ARROW}</button></form>
</div>
<section class="sec picks" data-deal aria-live="polite"><div class="sec-head"><h2>${ico('bolt')}${esc(V.quick.result)}</h2><button type="button" class="linkbtn" data-share>${esc(H.share)}</button></div><p class="deal-shared hint" data-shared hidden>${esc(H.shared)}</p><div class="picks-grid" data-cards>${first.map((g, i) => pickCard(ctx, g, q, i)).join('')}</div></section>
<section class="sec"><div class="sec-head"><h2>${ico('flame')}${esc(V.vibe.t)}</h2><a class="more" href="${urls.explore(loc)}">${esc(V.vibe.all)}${ARROW}</a></div>
<div class="vibes">${VIBES.map((g) => `<a class="vibe" href="${urls.genre(loc, g)}"><img src="${IMG(`g-${g}`)}" alt="" loading="lazy" width="600" height="800"><span>${esc(L.groups[g][0])}<i>${ico('arrow')}</i></span></a>`).join('')}</div></section>
<div class="sec home-mid"><section><div class="sec-head"><h2>${ico('pad')}${esc(L.genre.recent)}</h2><a class="more" href="${urls.catalog(loc)}">${esc(V.top.all)}${ARROW}</a></div>${mosaic(ctx, fresh)}</section>
<section class="toplist"><div class="sec-head"><h2>${ico('trophy')}${esc(V.top.t)}</h2></div><p class="sec-note">${esc(V.top.note)}</p><ol>${top.map((g) => `<li><a href="${gameHref(ctx, g)}"><img src="${IMG(`g-${lead(g)}`)}" alt="" loading="lazy" width="42" height="54"><span><b>${esc(title(g, loc))}</b><small>${esc(L.groups[lead(g)][0])} · ${esc(g.d.slice(0, 4))}</small></span><i class="go">${ico('arrow')}</i></a></li>`).join('')}</ol></section></div>
<div class="sec banners"><a class="banner" href="${urls.tabletop(loc)}"><img src="${IMG('board')}" alt="" loading="lazy" width="1376" height="768"><h2>${esc(V.board.t)}</h2><p>${esc(V.board.s)}</p><span class="btn white">${esc(V.board.c)}${ARROW}</span></a>
<a class="banner violet" href="${urls.pro(loc)}"><img src="${IMG('pro')}" alt="" loading="lazy" width="1376" height="768"><h2>${esc(V.pro.t)}</h2><p>${esc(V.pro.s)}</p><span class="btn orange">${esc(V.pro.c)}${ARROW}</span></a></div>
<section class="sec"><div class="sec-head"><h2>${ico('cal')}${esc(H.upTitle)}</h2><a class="more" href="${urls.calendar(loc)}">${esc(H.upAll)}${ARROW}</a></div><p class="sec-note">${esc(H.upLead)}</p>
<ol class="ribbon">${up.map((u) => `<li><time datetime="${u.d}">${esc(fmtDate(loc, u.d))}</time><b>${esc(title(u, loc))}</b><span>${esc(u.g.map((g) => L.groups[g][0]).join(', ') || '')}</span></li>`).join('')}</ol></section>
<section class="sec"><h2>${esc(H.honestTitle)}</h2><div class="hgrid">${H.honest.map(([t, d]) => `<div><b>${esc(t)}</b><p>${esc(d)}</p></div>`).join('')}</div></section>
<section class="sec faq wrapn"><h2>${esc(H.faqTitle)}</h2>${H.faq.map(([qq, a]) => `<details><summary>${esc(qq)}</summary><p>${esc(a)}</p></details>`).join('')}</section>`;
  const ld = [{ '@context': 'https://schema.org', '@type': 'WebSite', name: 'GameNexus', url: `${ctx.origin}/${loc}/`, inLanguage: loc, potentialAction: { '@type': 'SearchAction', target: `${ctx.origin}${urls.catalog(loc)}?q={q}`, 'query-input': 'required name=q' } }, { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: H.faq.map(([qq, a]) => ({ '@type': 'Question', name: qq, acceptedAnswer: { '@type': 'Answer', text: a } })) }];
  const cfg = { H, why: L.why, modes: L.modes, tableName: L.nav.tabletop, status: L.game.status, plat: L.plat.o, step: V.quick.step };
  return shell(ctx, { title: H.title, description: H.description, path: urls.home(loc), body, page: 'home', ld, cfg, preload: IMG('valley') });
}

function statusBox(ctx, g) {
  const S = ctx.L.game.status;
  return `<div class="status" data-status="${g.id}" role="group" aria-label="${esc(ctx.L.game.statusQ)}">${Object.entries(S).map(([k, v]) => `<button type="button" class="chip-btn" data-st="${k}" aria-pressed="false">${esc(v)}</button>`).join('')}</div>`;
}
const facts = (rows) => `<dl class="facts">${rows.filter(Boolean).map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${v}</dd></div>`).join('')}</dl>`;

function gamePage(ctx, g) {
  const { loc, L } = ctx; const Gm = L.game; const t = title(g, loc); const grp = lead(g);
  const gnames = g.g.map((x) => L.groups[x][0].toLowerCase());
  const s = session(g); const len = length(g);
  const about = fill(Gm.about, { name: t, genres: list(loc, gnames), date: fmtDate(loc, g.d) }).replace(/\.\./g, '.') + (g.dev ? fill(Gm.aboutDev, { dev: g.dev }) : '') + (g.ser && g.ser !== g.n ? fill(Gm.aboutSeries, { series: g.ser }) : '');
  const mlist = modes(L, g).map((x) => x.toLowerCase());
  const sim = similar(g, GAMES, 6);
  const shorter = GAMES.filter((x) => x.id !== g.id && session(x) <= 20 && x.g.some((y) => g.g.includes(y))).slice(0, 4);
  const series = g.ser ? GAMES.filter((x) => x.ser === g.ser && x.id !== g.id).sort((a, b) => (a.d < b.d ? -1 : 1)).slice(0, 8) : [];
  const links = [g.st && `<a href="https://store.steampowered.com/app/${esc(g.st)}/" rel="noopener nofollow" target="_blank">${esc(L.common.steam)}</a>`, `<a href="https://www.wikidata.org/wiki/${g.id}" rel="noopener" target="_blank">${esc(L.common.wikidata)}</a>`].filter(Boolean).join('');
  const body = `<p class="crumb"><a href="${urls.home(loc)}">GameNexus</a> / <a href="${urls.catalog(loc)}">${esc(L.v2.nav.games)}</a> / ${esc(t)}</p>
<section class="gtop">${gcard(ctx, g, { tag: 'div', size: 'hero' })}
<div class="g-main"><h1>${esc(t)}</h1>${t !== g.n ? `<p class="orig" lang="en">${esc(g.n)}</p>` : ''}
<ul class="gtags">${g.g.map((x) => `<li><a href="${urls.genre(loc, x)}">${esc(L.groups[x][0])}</a></li>`).join('')}</ul>
<p class="lead">${esc(about)}</p>
<p>${esc(fill(Gm.sessionLine, { t: dur(L, s), len: L.len[len].toLowerCase() }))} ${esc(fill(Gm.playLine, { modes: list(loc, mlist) }))} ${esc(g.a != null ? fill(Gm.ageLine, { a: g.a }) : Gm.noAge)}</p>
${statusBox(ctx, g)}
${facts([[Gm.session, `${esc(dur(L, s))} <small>${esc(L.common.est)}</small>`], [Gm.length, `${esc(L.len[len])} <small>${esc(L.common.est)}</small>`], [Gm.modes, esc(modes(L, g).join(' · '))], [Gm.platforms, g.p.map((p) => (p === 'retro' ? esc(pname(L, p)) : `<a href="${urls.platform(loc, p)}">${esc(pname(L, p))}</a>`)).join(', ')], [Gm.released, esc(fmtDate(loc, g.d))], g.a != null && [Gm.age, esc(fill(L.common.age, { n: g.a }))], g.dev && [Gm.dev, esc(g.dev)], g.ser && [Gm.series, esc(g.ser)]])}
<p class="g-links">${links}</p><p class="hint">${esc(Gm.estNote)}</p></div></section>
${series.length ? `<section class="sec"><div class="sec-head"><h2>${esc(Gm.series)}: ${esc(g.ser)}</h2></div>${tiles(ctx, series)}</section>` : ''}
<section class="sec"><div class="sec-head"><h2>${esc(Gm.similar)}</h2><a class="more" href="${urls.genre(loc, grp)}">${esc(fill(Gm.more, { g: L.groups[grp][0].toLowerCase() }))}${ARROW}</a></div>${tiles(ctx, sim)}</section>
${shorter.length ? `<section class="sec"><div class="sec-head"><h2>${ico('clock')}${esc(Gm.shorter)}</h2></div>${tiles(ctx, shorter, 'four')}</section>` : ''}`;
  const ld = [crumbs(ctx, [['GameNexus', urls.home(loc)], [L.v2.nav.games, urls.catalog(loc)], [t, urls.game(loc, g.s)]]), { '@context': 'https://schema.org', '@type': 'VideoGame', name: t, alternateName: t !== g.n ? g.n : undefined, datePublished: g.d, genre: g.g.map((x) => L.groups[x][0]), gamePlatform: g.p.map((p) => pname(L, p)), playMode: [g.m & SOLO && 'SinglePlayer', g.m & COOP && 'CoOp', g.m & MULTI && 'MultiPlayer'].filter(Boolean), author: g.dev ? { '@type': 'Organization', name: g.dev } : undefined, sameAs: `https://www.wikidata.org/wiki/${g.id}`, inLanguage: loc }];
  return shell(ctx, { title: `${fill(Gm.title, { name: t, y: g.d.slice(0, 4) })} | GameNexus`, description: fill(Gm.metaDesc, { name: t, genres: list(loc, gnames), t: dur(L, s), modes: list(loc, mlist), p: g.p.map((p) => pname(L, p)).join(', ') }).slice(0, 300), path: urls.game(loc, g.s), body, page: 'game', ld });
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
<p class="g-links">${links}</p>${g.min ? '' : `<p class="hint">${esc(T.est)}</p>`}</div></section>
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
  const { loc, L } = ctx; const P2 = L.pro;
  const body = `<header class="phead img"><img src="${IMG('pro')}" alt="" width="1376" height="768"><h1>${esc(P2.h1)}</h1><p class="lead">${esc(P2.lead)}</p></header>
<div class="wrapn"><div class="rbox"><ul class="ticks">${P2.items.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
<div class="rprice"><b>${esc(fill(P2.price, { p: price(loc) }))}</b>${PAY.on ? '' : `<p class="off">${esc(P2.off)}</p>`}</div></div><p class="hint" style="margin-top:14px">${esc(P2.refund)}</p></div>`;
  return shell(ctx, { title: P2.title, description: P2.description, path: urls.pro(loc), body, page: 'pro' });
}

function simplePage(ctx, p) {
  const { loc, L } = ctx; const [h, ...paras] = L.pages[p];
  const extra = p === 'method' ? [L.v2.ai] : [];
  return shell(ctx, { title: `${h} — GameNexus`, description: paras[0].slice(0, 160), path: urls.page(loc, p), body: `<header class="phead"><h1>${esc(h)}</h1></header><div class="prose wrapn">${[...paras, ...extra].map((x) => `<p>${esc(x)}</p>`).join('')}</div>`, page: 'simple' });
}

export function notFound(ctx) {
  ctx.L.meta.loc = ctx.loc;
  const { loc, L } = ctx; const [h, t, b] = L.nf;
  return shell(ctx, { title: `${h} — GameNexus`, description: t, path: `/${loc}/404/`, body: `<section class="nf"><h1>${esc(h)}</h1><p class="lead">${esc(t)}</p><a class="btn violet lg" href="${urls.home(loc)}">${esc(b)}</a></section>`, robots: 'noindex', page: 'nf' });
}

const indexUrls = (l) => [urls.home(l), urls.tabletop(l), urls.calendar(l), urls.catalog(l), urls.explore(l), urls.pro(l), ...GROUPS.map((g) => urls.genre(l, g)), ...['pc', 'ps', 'xbox', 'switch', 'mobile'].map((p) => urls.platform(l, p)), ...LISTS.map((k) => urls.list(l, k)), ...PAGES.map((p) => urls.page(l, p)), ...GAMES.slice(0, PAGE_GAMES).map((g) => urls.game(l, g.s)), ...TABLE.slice(0, PAGE_TABLE).map((g) => urls.table(l, g.s))];
const pageUrls = (l) => [...indexUrls(l), urls.collection(l)];
export async function route(ctx, path) {
  ctx.L.meta.loc = ctx.loc;
  const rest = path.replace(`/${ctx.loc}/`, '').replace(/\/$/, '');
  if (rest === '') return { html: home(ctx) };
  if (rest === 'board-games') return { html: tabletopHub(ctx) };
  if (rest === 'coming-soon') return { html: calendarPage(ctx) };
  if (rest === 'my-games') return { html: collectionPage(ctx) };
  if (rest === 'games') return { html: catalogPage(ctx) };
  if (rest === 'explore') return { html: explorePage(ctx) };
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
  return `# GameNexus\n\n> What to play tonight: quick play from about ${GAMES.length} well-known video games and ${TABLE.length} board games by time, mood and company. Facts from Wikidata (CC0); session and overall length are estimates per kind of game. Explore by kind, platform and collection; upcoming first releases; a library of your games in the browser. Illustrations are original, made with AI. ${locales.length} languages.\n\n## Main pages\n\n- [Quick play](${origin}/en/)\n- [All video games](${origin}/en/games/)\n- [Board games](${origin}/en/board-games/)\n- [Explore](${origin}/en/explore/)\n- [Coming soon](${origin}/en/coming-soon/)\n\n## Kinds of game\n\n${GROUPS.map((g) => `- [${g}](${origin}/en/genre/${g}/)`).join('\n')}\n\n## Method\n\n- [How the picks work](${origin}/en/method/)\n\n## Full list\n\n- [Sitemap](${origin}/sitemap.xml)\n`;
}
// Per-locale compact data for quick play, search, catalog and the library (titles in that language only); illustrations.
export function extraFiles(locales) {
  const files = {};
  try { files['og.png'] = readFileSync(new URL('./brand/og.png', import.meta.url)); } catch { /* made later */ }
  const dir = new URL('./brand/img/', import.meta.url);
  for (const f of readdirSync(dir)) if (f.endsWith('.webp')) files[`img/${f}`] = readFileSync(new URL(f, dir));
  for (const l of locales) {
    const g = GAMES.map((x) => [x.id, GPAGE.has(x.s) ? x.s : '', title(x, l), x.d, x.g, x.p, x.m, x.a ?? null, x.pop, x.s, x.dev || '', x.ser || '']);
    const t = TABLE.map((x) => [x.id, TPAGE.has(x.s) ? x.s : '', title(x, l), x.pmin, x.pmax, x.a ?? null, x.min || null, x.max || null, x.pop, x.s, x.y || '']);
    files[`data/g-${l}.json`] = JSON.stringify({ g, t });
  }
  return files;
}
