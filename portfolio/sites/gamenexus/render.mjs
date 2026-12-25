// GAMENEXUS: what to play tonight, by time, mood and company. Video games and board games in one deck.
// Art direction "Game table" (DISSERIO/DESIGN/gamenexus/directions.md): felt green, card stock, ink, one brass accent;
// Rubik + Wix Madefor Text. Facts from Wikidata (CC0); session and overall length are our estimates per genre group.
// No cover art (publishers own it): every game gets a drawn card. Paid site (Pro): one native ad block at the bottom
// of information pages only, nothing on the deal, the list or the Pro page.
import { existsSync, readFileSync } from 'node:fs';
import { adxBlock } from '../../tools/adx.mjs';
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

export const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const fill = (s, v) => String(s).replace(/\{(\w+)\}/g, (m, k) => (v[k] != null ? v[k] : m));
const json = (o) => JSON.stringify(o).replace(/</g, '\\u003c');
export const urls = {
  home: (l) => `/${l}/`, game: (l, s) => `/${l}/game/${s}/`, tabletop: (l) => `/${l}/board-games/`, table: (l, s) => `/${l}/board-games/${s}/`,
  genre: (l, g) => `/${l}/genre/${g}/`, platform: (l, p) => `/${l}/platform/${p}/`, list: (l, k) => `/${l}/for/${k}/`,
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
const ARROW = '<svg class="arr" viewBox="0 0 20 20" aria-hidden="true"><path d="M3 10h13M11 5l5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
// The mark: three fanned cards.
const MARK = '<svg class="mark" viewBox="0 0 40 40" aria-hidden="true"><rect x="9" y="7" width="16" height="23" rx="3" transform="rotate(-16 17 18)" fill="#E8A33D"/><rect x="13" y="8" width="16" height="23" rx="3" fill="#F4EFE3" stroke="currentColor" stroke-width="2"/><rect x="17" y="9" width="16" height="23" rx="3" transform="rotate(14 25 20)" fill="#C8553D"/><circle cx="21" cy="20" r="3" fill="currentColor"/></svg>';

// A drawn card in place of cover art: the group's box colour, a pattern picked by the game's ID, the title in type.
export function cover(ctx, g, { href, size = '', tag = 'a' } = {}) {
  const { loc, L } = ctx; const table = !!g.pmin; const grp = table ? 'table' : lead(g);
  const v = hash(g.id) % 6; const y = table ? g.y : g.d?.slice(0, 4);
  const label = table ? L.nav.tabletop : L.groups[grp][0];
  const t = title(g, loc); const long = t.length > 26 ? ' long' : t.length > 16 ? ' mid' : '';
  const attrs = tag === 'a' && href ? `href="${href}"` : '';
  return `<${tag} class="cv ${size}${long}" ${attrs} style="--c:${table ? TABLE_COLORS[hash(g.id + 'c') % TABLE_COLORS.length] : COLOR[grp]}" data-p="${v}" data-id="${g.id}"><span class="cv-art" aria-hidden="true"></span><span class="cv-g">${esc(label)}</span><b class="cv-t" lang="${g.t && g.t[loc] ? loc : 'en'}">${esc(t)}</b>${y ? `<span class="cv-y">${esc(y)}</span>` : ''}</${tag}>`;
}
const gameHref = (ctx, g) => (g.pmin ? (TPAGE.has(g.s) ? urls.table(ctx.loc, g.s) : `${urls.tabletop(ctx.loc)}#${g.s}`) : (GPAGE.has(g.s) ? urls.game(ctx.loc, g.s) : `${urls.catalog(ctx.loc)}#${g.s}`));
const tile = (ctx, g) => `<li class="tile">${cover(ctx, g, { href: gameHref(ctx, g) })}<span class="tile-m">${esc(dur(ctx.L, session(g)))}${g.pmin ? ` · ${esc(players(ctx.L, g))}` : ''}</span></li>`;
const tiles = (ctx, gs, cls = '') => `<ul class="tiles ${cls}">${gs.map((g) => tile(ctx, g)).join('')}</ul>`;

function shell(ctx, { title: tt, description, path, body, page = '', robots, cfg = {}, ld = [] }) {
  const { loc, L, origin, assets } = ctx; const Nv = L.nav;
  const canon = `${origin}${path}`;
  const al = ctx.locales.map((l) => [l, path.replace(`/${loc}/`, `/${l}/`)]);
  const altLinks = al.map(([l, p]) => `<link rel="alternate" hreflang="${l}" href="${origin}${p}">`).join('') + `<link rel="alternate" hreflang="x-default" href="${origin}${path.replace(`/${loc}/`, '/en/')}">`;
  const langs = al.map(([l, p]) => `<a href="${p}" hreflang="${l}" lang="${l}"${l === loc ? ' aria-current="true"' : ''}>${NATIVE[l] || l}</a>`).join('');
  const nav = [[Nv.pick, urls.home(loc), 'home'], [Nv.tabletop, urls.tabletop(loc), 'tabletop'], [Nv.calendar, urls.calendar(loc), 'calendar'], [Nv.catalog, urls.catalog(loc), 'catalog'], [Nv.collection, urls.collection(loc), 'collection']];
  const conf = { loc, page, c: L.common, data: assets[`g-${loc}.json`], urls: { game: `/${loc}/game/`, table: `/${loc}/board-games/`, catalog: urls.catalog(loc), tabletop: urls.tabletop(loc), collection: urls.collection(loc) }, ...cfg };
  const ad = NO_ADS.has(page) ? '' : adxBlock(ctx.adsterra?.native ? { native: ctx.adsterra.native, pop: ctx.adsterra.pop, social: ctx.adsterra.social } : null, loc);
  return `<!doctype html>
<html lang="${loc}" dir="${RTL.has(loc) ? 'rtl' : 'ltr'}">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(tt)}</title>
<meta name="description" content="${esc(description)}">
<meta name="robots" content="${robots || 'index,follow,max-image-preview:large'}">
<link rel="canonical" href="${canon}">${altLinks}
<meta property="og:type" content="website"><meta property="og:site_name" content="GameNexus"><meta property="og:title" content="${esc(tt)}"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${canon}"><meta property="og:image" content="${origin}/og.png"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#17352B">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preload" href="/assets/fonts/rubik-${CYR.has(loc) ? 'cyrillic' : 'latin'}-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${assets['site.css']}">
${ld.map((j) => `<script type="application/ld+json">${json(j)}</script>`).join('')}
</head>
<body class="p-${page}">
<a class="skip" href="#main">${esc(L.common.skip)}</a>
<header class="top"><div class="wrap top-in">
<a class="logo" href="${urls.home(loc)}" aria-label="GameNexus">${MARK}<span>GameNexus</span></a>
<nav class="nav" aria-label="${esc(Nv.menu)}">${nav.map(([t, u, k]) => `<a href="${u}"${page === k ? ' aria-current="page"' : ''}>${esc(t)}${k === 'collection' ? '<i class="badge" data-count hidden></i>' : ''}</a>`).join('')}</nav>
<div class="top-act">
<details class="lang"><summary aria-label="${esc(Nv.lang)}"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.6 3.8 5.6 3.8 9s-1.2 6.4-3.8 9c-2.6-2.6-3.8-5.6-3.8-9S9.4 5.6 12 3z"/></svg><span>${loc.toUpperCase()}</span></summary><div class="lang-menu">${langs}</div></details>
<a class="pill" href="${urls.pro(loc)}">${esc(Nv.pro)}</a>
<details class="burger"><summary aria-label="${esc(Nv.menu)}"><i></i><i></i></summary><div class="burger-menu">${nav.map(([t, u]) => `<a href="${u}">${esc(t)}</a>`).join('')}<a href="${urls.pro(loc)}">${esc(Nv.pro)}</a></div></details>
</div></div></header>
<main id="main">${body}</main>
${ad}
<footer class="foot"><div class="wrap foot-in">
<div class="foot-brand"><a class="logo" href="${urls.home(loc)}">${MARK}<span>GameNexus</span></a><p>${esc(L.footer.about)}</p></div>
<nav aria-label="${esc(L.footer.links)}"><b>${esc(L.footer.links)}</b>${GROUPS.slice(0, 9).map((g) => `<a href="${urls.genre(loc, g)}">${esc(L.groups[g][0])}</a>`).join('')}</nav>
<nav aria-label="${esc(L.footer.links)}"><b>&nbsp;</b>${LISTS.map((k) => `<a href="${urls.list(loc, k)}">${esc(L.lists[k][0])}</a>`).join('')}${['pc', 'ps', 'xbox', 'switch', 'mobile'].map((p) => `<a href="${urls.platform(loc, p)}">${esc(pname(L, p))}</a>`).join('')}</nav>
<nav aria-label="${esc(L.footer.legal)}"><b>${esc(L.footer.legal)}</b><a href="${urls.pro(loc)}">${esc(Nv.pro)}</a>${PAGES.map((p) => `<a href="${urls.page(loc, p)}">${esc(L.pages[p][0])}</a>`).join('')}</nav>
</div><p class="wrap foot-note">${esc(L.common.honest)} © 2026 Disserio</p></footer>
<script>window.GN=${json(conf)}</script>
<script type="module" src="${assets['app.js']}"></script>
</body></html>`;
}

const crumbs = (ctx, items) => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items.map(([n, u], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: `${ctx.origin}${u}` })) });
const chips = (name, opts, L, sel) => `<div class="chips" role="radiogroup">${opts.map((o) => `<label class="chip"><input type="radio" name="${name}" value="${o}"${o === sel ? ' checked' : ''}><span>${esc(L[name].o[o])}</span></label>`).join('')}</div>`;
const why = (ctx, g, q) => { const L = ctx.L; return [L.why.time[q.time], L.why.mood[q.mood], q.company === 'kids' && !kidsOk(g) ? null : L.why.comp[q.company]].filter(Boolean); };

// A dealt card: the cover plus what you need to decide.
export function dealCard(ctx, g, q, i = 0) {
  const { L } = ctx; const table = !!g.pmin;
  const meta = table ? [players(L, g), dur(L, session(g))] : [dur(L, session(g)), modes(L, g).join(' · ')];
  return `<article class="dcard" style="--i:${i}" data-id="${g.id}">${cover(ctx, g, { href: gameHref(ctx, g), size: 'big' })}
<div class="dc-body"><p class="dc-meta">${meta.map(esc).join('<span aria-hidden="true"> · </span>')}</p><ul class="dc-why">${why(ctx, g, q).map((w) => `<li>${esc(w)}</li>`).join('')}</ul>
<div class="dc-act"><button type="button" class="btn sm ink" data-add="${g.id}">${esc(L.game.status.want)}</button><button type="button" class="btn sm line" data-swap="${g.id}">${esc(L.home.swap)}</button></div></div></article>`;
}

function home(ctx) {
  const { loc, L } = ctx; const H = L.home;
  const q = { time: '60', mood: 'unwind', company: 'duo' };
  const first = deal(GAMES, TABLE, q, 3, hash(`home-${loc}`));
  const up = UPCOMING.filter((u) => u.pr >= 11).slice(0, 8);
  const gcount = Object.fromEntries(GROUPS.map((g) => [g, GAMES.filter((x) => x.g.includes(g)).length]));
  const body = `<section class="felt"><div class="wrap felt-in">
<form class="picker" data-picker><h1>${esc(H.h1)}</h1><p class="lead">${esc(H.lead)}</p>
<fieldset><legend>${esc(L.time.q)}</legend>${chips('time', TIMES, L, q.time)}</fieldset>
<fieldset><legend>${esc(L.mood.q)}</legend>${chips('mood', MOODS, L, q.mood)}</fieldset>
<fieldset><legend>${esc(L.comp.q)}</legend>${chips('comp', COMPANY, L, q.company)}</fieldset>
<details class="plats"><summary>${esc(L.plat.q)} <span data-plats-sum>${esc(L.common.any)}</span></summary><div class="chips multi">${[...PLATS, 'table'].map((p) => `<label class="chip"><input type="checkbox" name="plat" value="${p}"><span>${esc(L.plat.o[p])}</span></label>`).join('')}</div><p class="hint">${esc(L.plat.note)}</p></details>
<button class="btn brass big" type="submit">${esc(H.deal)}</button></form>
<div class="deal" data-deal aria-live="polite"><h2 class="vh">${esc(H.resultTitle)}</h2><p class="deal-shared" data-shared hidden>${esc(H.shared)}</p><div class="dcards" data-cards>${first.map((g, i) => dealCard(ctx, g, q, i)).join('')}</div>
<p class="deal-act"><button type="button" class="linkbtn" data-share>${esc(H.share)}</button></p></div>
</div></section>
<section class="sheet"><div class="wrap">
<div class="sec-head"><h2>${esc(H.upTitle)}</h2><a class="more" href="${urls.calendar(loc)}">${esc(H.upAll)}${ARROW}</a></div><p class="sec-lead">${esc(H.upLead)}</p>
<ol class="ribbon">${up.map((u) => `<li><time datetime="${u.d}">${esc(fmtDate(loc, u.d))}</time><b>${esc(title(u, loc))}</b><span>${esc(u.g.map((g) => L.groups[g][0]).join(', ') || '')}</span></li>`).join('')}</ol>
</div></section>
<section class="sheet alt"><div class="wrap"><h2>${esc(H.genresTitle)}</h2>
<ul class="genres">${GROUPS.map((g) => `<li><a href="${urls.genre(loc, g)}" style="--c:${COLOR[g]}" data-p="${hash(g) % 6}"><span class="cv-art" aria-hidden="true"></span><b>${esc(L.groups[g][0])}</b><span>${esc(fill(L.genre.count, { n: gcount[g] }))}</span></a></li>`).join('')}</ul>
</div></section>
<section class="sheet"><div class="wrap split">
<div class="panel felt-panel"><h2>${esc(H.tableTitle)}</h2><p>${esc(H.tableLead)}</p>${tiles(ctx, TABLE.slice(0, 8), 'four')}<a class="btn brass" href="${urls.tabletop(loc)}">${esc(H.tableCta)}${ARROW}</a></div>
<div class="panel"><h2>${esc(H.colTitle)}</h2><p>${esc(H.colLead)}</p><ul class="lists">${LISTS.map((k) => `<li><a href="${urls.list(loc, k)}"><b>${esc(L.lists[k][0])}</b><span>${esc(L.lists[k][1])}</span></a></li>`).join('')}</ul><a class="btn ink" href="${urls.collection(loc)}">${esc(H.colCta)}${ARROW}</a></div>
</div></section>
<section class="sheet alt"><div class="wrap"><h2>${esc(H.honestTitle)}</h2><div class="hgrid">${H.honest.map(([t, d]) => `<div><b>${esc(t)}</b><p>${esc(d)}</p></div>`).join('')}</div></div></section>
<section class="sheet faq"><div class="wrap narrow"><h2>${esc(H.faqTitle)}</h2>${H.faq.map(([qq, a]) => `<details><summary>${esc(qq)}</summary><p>${esc(a)}</p></details>`).join('')}</div></section>`;
  const ld = [{ '@context': 'https://schema.org', '@type': 'WebSite', name: 'GameNexus', url: `${ctx.origin}/${loc}/`, inLanguage: loc }, { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: H.faq.map(([qq, a]) => ({ '@type': 'Question', name: qq, acceptedAnswer: { '@type': 'Answer', text: a } })) }];
  const cfg = { H, why: L.why, modes: L.modes, groups: Object.fromEntries(GROUPS.map((g) => [g, L.groups[g][0]])), tableName: L.nav.tabletop, status: L.game.status, plat: L.plat.o };
  return shell(ctx, { title: H.title, description: H.description, path: urls.home(loc), body, page: 'home', ld, cfg });
}

function statusBox(ctx, g) {
  const S = ctx.L.game.status;
  return `<div class="status" data-status="${g.id}" role="group" aria-label="${esc(ctx.L.game.statusQ)}">${Object.entries(S).map(([k, v]) => `<button type="button" class="chip-btn" data-st="${k}" aria-pressed="false">${esc(v)}</button>`).join('')}</div>`;
}
const facts = (rows) => `<dl class="facts">${rows.filter(Boolean).map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${v}</dd></div>`).join('')}</dl>`;

function gamePage(ctx, g) {
  const { loc, L } = ctx; const Gm = L.game; const t = title(g, loc);
  const gnames = g.g.map((x) => L.groups[x][0].toLowerCase());
  const s = session(g); const len = length(g);
  const about = fill(Gm.about, { name: t, genres: list(loc, gnames), date: fmtDate(loc, g.d) }).replace(/\.\./g, '.') + (g.dev ? fill(Gm.aboutDev, { dev: g.dev }) : '') + (g.ser && g.ser !== g.n ? fill(Gm.aboutSeries, { series: g.ser }) : '');
  const mlist = modes(L, g).map((x) => x.toLowerCase());
  const sim = similar(g, GAMES, 6);
  const shorter = GAMES.filter((x) => x.id !== g.id && session(x) <= 20 && x.g.some((y) => g.g.includes(y))).slice(0, 4);
  const series = g.ser ? GAMES.filter((x) => x.ser === g.ser && x.id !== g.id).sort((a, b) => (a.d < b.d ? -1 : 1)).slice(0, 8) : [];
  const links = [g.st && `<a href="https://store.steampowered.com/app/${esc(g.st)}/" rel="noopener nofollow" target="_blank">${esc(L.common.steam)}</a>`, `<a href="https://www.wikidata.org/wiki/${g.id}" rel="noopener" target="_blank">${esc(L.common.wikidata)}</a>`].filter(Boolean).join('');
  const body = `<section class="gpage"><div class="wrap">
<p class="crumb"><a href="${urls.home(loc)}">GameNexus</a> / <a href="${urls.genre(loc, lead(g))}">${esc(L.groups[lead(g)][0])}</a> / ${esc(t)}</p>
<div class="g-top">${cover(ctx, g, { tag: 'div', size: 'hero' })}
<div class="g-main"><h1>${esc(t)}</h1>${t !== g.n ? `<p class="orig" lang="en">${esc(g.n)}</p>` : ''}
<p class="lead">${esc(about)}</p>
<p>${esc(fill(Gm.sessionLine, { t: dur(L, s), len: L.len[len].toLowerCase() }))} ${esc(fill(Gm.playLine, { modes: list(loc, mlist) }))} ${esc(g.a != null ? fill(Gm.ageLine, { a: g.a }) : Gm.noAge)}</p>
${statusBox(ctx, g)}
${facts([[Gm.session, `${esc(dur(L, s))} <small>${esc(L.common.est)}</small>`], [Gm.length, `${esc(L.len[len])} <small>${esc(L.common.est)}</small>`], [Gm.modes, esc(modes(L, g).join(' · '))], [Gm.platforms, g.p.map((p) => p === 'retro' ? esc(pname(L, p)) : `<a href="${urls.platform(loc, p)}">${esc(pname(L, p))}</a>`).join(', ')], [Gm.released, esc(fmtDate(loc, g.d))], g.a != null && [Gm.age, esc(fill(L.common.age, { n: g.a }))], g.dev && [Gm.dev, esc(g.dev)], g.ser && [Gm.series, esc(g.ser)]])}
<p class="g-links">${links}</p><p class="hint">${esc(Gm.estNote)}</p></div></div>
${series.length ? `<h2>${esc(Gm.series)}: ${esc(g.ser)}</h2>${tiles(ctx, series)}` : ''}
<h2>${esc(Gm.similar)}</h2>${tiles(ctx, sim)}
${shorter.length ? `<h2>${esc(Gm.shorter)}</h2>${tiles(ctx, shorter, 'four')}` : ''}
<p><a class="more" href="${urls.genre(loc, lead(g))}">${esc(fill(Gm.more, { g: L.groups[lead(g)][0].toLowerCase() }))}${ARROW}</a></p>
</div></section>`;
  const ld = [crumbs(ctx, [['GameNexus', urls.home(loc)], [L.groups[lead(g)][0], urls.genre(loc, lead(g))], [t, urls.game(loc, g.s)]]), { '@context': 'https://schema.org', '@type': 'VideoGame', name: t, alternateName: t !== g.n ? g.n : undefined, datePublished: g.d, genre: g.g.map((x) => L.groups[x][0]), gamePlatform: g.p.map((p) => pname(L, p)), playMode: [g.m & SOLO && 'SinglePlayer', g.m & COOP && 'CoOp', g.m & MULTI && 'MultiPlayer'].filter(Boolean), author: g.dev ? { '@type': 'Organization', name: g.dev } : undefined, sameAs: `https://www.wikidata.org/wiki/${g.id}`, inLanguage: loc }];
  return shell(ctx, { title: `${fill(Gm.title, { name: t, y: g.d.slice(0, 4) })} | GameNexus`, description: fill(Gm.metaDesc, { name: t, genres: list(loc, gnames), t: dur(L, s), modes: list(loc, mlist), p: g.p.map((p) => pname(L, p)).join(', ') }).slice(0, 300), path: urls.game(loc, g.s), body, page: 'game', ld });
}

function tabletopHub(ctx) {
  const { loc, L } = ctx; const T = L.tabletop;
  const body = `<section class="felt slim"><div class="wrap"><p class="crumb"><a href="${urls.home(loc)}">GameNexus</a> / ${esc(L.nav.tabletop)}</p><h1>${esc(T.h1)}</h1><p class="lead">${esc(T.lead)}</p>
<form class="tfilter" data-tfilter><fieldset><legend>${esc(T.pq)}</legend><div class="chips">${['any', '1', '2', '3', '4', '5', '6'].map((n) => `<label class="chip"><input type="radio" name="pl" value="${n}"${n === 'any' ? ' checked' : ''}><span>${esc(n === 'any' ? T.any : n === '6' ? '6+' : n)}</span></label>`).join('')}</div></fieldset>
<fieldset><legend>${esc(T.ageQ)}</legend><div class="chips">${['any', '6', '10', '14'].map((n) => `<label class="chip"><input type="radio" name="age" value="${n}"${n === 'any' ? ' checked' : ''}><span>${esc(n === 'any' ? T.any : `≤ ${n}`)}</span></label>`).join('')}</div></fieldset></form></div></section>
<section class="sheet"><div class="wrap"><p class="count" data-tcount>${esc(fill(T.count, { n: TABLE.length }))}</p>
<ul class="tiles" data-tgrid>${TABLE.map((g) => `<li class="tile" id="${g.s}" data-pmin="${g.pmin}" data-pmax="${g.pmax || 99}" data-age="${g.a ?? ''}">${cover(ctx, g, { href: gameHref(ctx, g) })}<span class="tile-m">${esc(players(L, g))} · ${esc(g.min ? (g.max && g.max !== g.min ? `${g.min}–${dur(L, g.max)}` : dur(L, g.min)) : fill(T.noLen, { t: dur(L, session(g)) }))}${g.a ? ` · ${esc(fill(L.common.age, { n: g.a }))}` : ''}</span></li>`).join('')}</ul>
<p class="hint">${esc(T.est)}</p></div></section>`;
  return shell(ctx, { title: T.title, description: T.description, path: urls.tabletop(loc), body, page: 'tabletop', ld: [crumbs(ctx, [['GameNexus', urls.home(loc)], [L.nav.tabletop, urls.tabletop(loc)]])] });
}

function tablePage(ctx, g) {
  const { loc, L } = ctx; const T = L.tabletop; const t = title(g, loc); const tm = g.min ? (g.max && g.max !== g.min ? `${g.min}–${dur(L, g.max)}` : dur(L, g.min)) : fill(T.noLen, { t: dur(L, session(g)) });
  const near = TABLE.filter((x) => x.id !== g.id && x.pmin <= (g.pmax || g.pmin) && (x.pmax || 99) >= g.pmin).slice(0, 8);
  const links = [g.bgg && `<a href="https://boardgamegeek.com/boardgame/${esc(g.bgg)}" rel="noopener nofollow" target="_blank">${esc(L.common.bgg)}</a>`, `<a href="https://www.wikidata.org/wiki/${g.id}" rel="noopener" target="_blank">${esc(L.common.wikidata)}</a>`].filter(Boolean).join('');
  const body = `<section class="gpage"><div class="wrap">
<p class="crumb"><a href="${urls.home(loc)}">GameNexus</a> / <a href="${urls.tabletop(loc)}">${esc(L.nav.tabletop)}</a> / ${esc(t)}</p>
<div class="g-top">${cover(ctx, g, { tag: 'div', size: 'hero' })}<div class="g-main"><h1>${esc(cap(t))}</h1>${t !== g.n ? `<p class="orig" lang="en">${esc(g.n)}</p>` : ''}
<p class="lead">${esc(fill(T.about, { name: cap(t), players: players(L, g) }))} ${esc(fill(T.lenLine, { t: tm }))} ${g.a ? esc(fill(T.ageLine, { a: g.a })) : ''}</p>
${statusBox(ctx, g)}
${facts([[L.game.players, esc(players(L, g))], [T.len, esc(tm)], g.a && [T.ageQ, esc(fill(L.common.age, { n: g.a }))], g.y && [L.game.released, esc(g.y)]])}
<p class="g-links">${links}</p>${g.min ? '' : `<p class="hint">${esc(T.est)}</p>`}</div></div>
<h2>${esc(L.game.similar)}</h2>${tiles(ctx, near)}
</div></section>`;
  const ld = [crumbs(ctx, [['GameNexus', urls.home(loc)], [L.nav.tabletop, urls.tabletop(loc)], [t, urls.table(loc, g.s)]]), { '@context': 'https://schema.org', '@type': 'Game', name: cap(t), numberOfPlayers: { '@type': 'QuantitativeValue', minValue: g.pmin, maxValue: g.pmax || undefined }, typicalAgeRange: g.a ? `${g.a}-` : undefined, sameAs: `https://www.wikidata.org/wiki/${g.id}` }];
  return shell(ctx, { title: `${fill(T.title1, { name: cap(t) })} | GameNexus`, description: fill(T.metaDesc, { name: cap(t), players: players(L, g), t: tm }), path: urls.table(loc, g.s), body, page: 'table', ld });
}

function groupList(ctx, { h1, lead: ld1, path, gs, crumb, page = 'genre', titleT, desc }) {
  const { loc, L } = ctx;
  const body = `<section class="felt slim"><div class="wrap"><p class="crumb"><a href="${urls.home(loc)}">GameNexus</a> / ${esc(crumb)}</p><h1>${esc(h1)}</h1><p class="lead">${esc(ld1)}</p><p class="count">${esc(fill(L.genre.count, { n: gs.length }))}</p></div></section>
<section class="sheet"><div class="wrap"><h2>${esc(L.genre.top)}</h2>${tiles(ctx, gs.slice(0, 24))}
${gs.length > 24 ? `<h2>${esc(L.genre.recent)}</h2>${tiles(ctx, [...gs].sort((a, b) => (b.d || '').localeCompare(a.d || '')).filter((x) => !gs.slice(0, 24).includes(x)).slice(0, 12))}` : ''}
<p><a class="btn line" href="${urls.catalog(loc)}">${esc(L.nav.catalog)}${ARROW}</a></p></div></section>`;
  return shell(ctx, { title: titleT, description: desc.slice(0, 300), path, body, page, ld: [crumbs(ctx, [['GameNexus', urls.home(loc)], [crumb, path]])] });
}
function genrePage(ctx, g) {
  const { loc, L } = ctx; const [n, d] = L.groups[g]; const gs = GAMES.filter((x) => x.g.includes(g));
  return groupList(ctx, { h1: fill(L.genre.h1, { g: n }), lead: `${d} ${fill(L.genre.session, { t: dur(L, G[g].s) })}`, path: urls.genre(loc, g), gs, crumb: n, titleT: fill(L.genre.title, { g: n }), desc: `${d} ${gs.slice(0, 6).map((x) => title(x, loc)).join(', ')}.` });
}
function platformPage(ctx, p) {
  const { loc, L } = ctx; const gs = GAMES.filter((x) => x.p.includes(p)); const nm = pname(L, p);
  return groupList(ctx, { h1: fill(L.platform.h1, { p: nm }), lead: fill(L.platform.lead, { n: gs.length, p: nm }), path: urls.platform(loc, p), gs, crumb: nm, page: 'platform', titleT: fill(L.platform.title, { p: nm }), desc: `${fill(L.platform.lead, { n: gs.length, p: nm })} ${gs.slice(0, 6).map((x) => title(x, loc)).join(', ')}.` });
}
const LIST_RULE = {
  short: (g) => session(g) <= 20, coop: (g) => !!(g.m & COOP), kids: (g) => g.a != null && g.a <= 10, party: (g) => !!(g.m & MULTI) && g.g.some((x) => ['party', 'fighting', 'racing', 'sports'].includes(x)),
};
function listPage(ctx, k) {
  const { loc, L } = ctx; const [n, d] = L.lists[k]; const gs = GAMES.filter(LIST_RULE[k]);
  return groupList(ctx, { h1: n, lead: d, path: urls.list(loc, k), gs, crumb: n, page: 'list', titleT: `${n} | GameNexus`, desc: `${d} ${gs.slice(0, 6).map((x) => title(x, loc)).join(', ')}.` });
}

function calendarPage(ctx) {
  const { loc, L } = ctx; const C = L.calendar;
  const groups = []; for (const u of UPCOMING) { const key = u.pr >= 10 ? u.d.slice(0, 7) : u.d.slice(0, 4); let gp = groups.find((x) => x.key === key); if (!gp) groups.push(gp = { key, pr: u.pr >= 10 ? 10 : 9, items: [] }); gp.items.push(u); }
  groups.sort((a, b) => (a.pr === b.pr ? a.key.localeCompare(b.key) : b.pr - a.pr));
  const head = (gp) => (gp.pr === 9 ? fill(C.year, { y: gp.key }) : cap(fmtDate(loc, `${gp.key}-15`, 10)));
  const body = `<section class="felt slim"><div class="wrap"><p class="crumb"><a href="${urls.home(loc)}">GameNexus</a> / ${esc(C.h1)}</p><h1>${esc(C.h1)}</h1><p class="lead">${esc(C.lead)}</p></div></section>
<section class="sheet"><div class="wrap narrow">${groups.map((gp) => `<h2>${esc(head(gp))}</h2><ol class="cal">${gp.items.map((u) => `<li style="--c:${COLOR[u.g[0]] || COLOR.table}">${u.pr >= 11 ? `<time datetime="${u.d}">${esc(String(Number(u.d.slice(8))))}</time>` : '<time aria-hidden="true">·</time>'}<div><b>${esc(title(u, loc))}</b><span>${esc([u.g.map((g) => L.groups[g][0]).join(', '), u.p.map((p) => pname(L, p)).join(', ')].filter(Boolean).join(' · '))}</span></div><a href="https://www.wikidata.org/wiki/${u.id}" rel="noopener" target="_blank" aria-label="${esc(L.common.wikidata)}: ${esc(title(u, loc))}">↗</a></li>`).join('')}</ol>`).join('')}
<p class="hint">${esc(C.note)}</p></div></section>`;
  const ld = [{ '@context': 'https://schema.org', '@type': 'ItemList', itemListElement: UPCOMING.filter((u) => u.pr >= 11).map((u, i) => ({ '@type': 'ListItem', position: i + 1, item: { '@type': 'VideoGame', name: title(u, loc), datePublished: u.d, sameAs: `https://www.wikidata.org/wiki/${u.id}` } })) }];
  return shell(ctx, { title: C.title, description: C.description, path: urls.calendar(loc), body, page: 'calendar', ld });
}

function collectionPage(ctx) {
  const { loc, L } = ctx; const C = L.collection;
  const body = `<section class="felt slim"><div class="wrap"><h1>${esc(C.h1)}</h1><p class="lead">${esc(C.lead)}</p></div></section>
<section class="sheet"><div class="wrap"><div class="col" data-col><p class="empty">${esc(C.empty)}</p></div>
<p class="col-act"><button type="button" class="btn line sm" data-export>${esc(C.export)}</button><label class="btn line sm"><input type="file" accept="application/json" data-import hidden>${esc(C.import)}</label><button type="button" class="linkbtn" data-clear>${esc(C.clear)}</button></p></div></section>`;
  return shell(ctx, { title: C.title, description: C.description, path: urls.collection(loc), body, page: 'collection', robots: 'noindex,follow', cfg: { C, status: L.game.status, groups: Object.fromEntries(GROUPS.map((g) => [g, L.groups[g][0]])), tableName: L.nav.tabletop } });
}

function catalogPage(ctx) {
  const { loc, L } = ctx; const C = L.catalog;
  const body = `<section class="felt slim"><div class="wrap"><h1>${esc(C.h1)}</h1><p class="lead">${esc(C.lead)}</p>
<form class="cfilter" data-cfilter role="search"><input type="search" name="q" placeholder="${esc(L.common.search)}" aria-label="${esc(L.common.search)}" autocomplete="off">
<select name="g" aria-label="${esc(C.filters)}"><option value="">${esc(L.common.any)}</option>${GROUPS.map((g) => `<option value="${g}">${esc(L.groups[g][0])}</option>`).join('')}</select>
<select name="p" aria-label="${esc(L.plat.q)}"><option value="">${esc(L.common.any)}</option>${PLATS.map((p) => `<option value="${p}">${esc(pname(L, p))}</option>`).join('')}</select>
<select name="s" aria-label="sort">${Object.entries(C.sort).map(([k, v]) => `<option value="${k}">${esc(v)}</option>`).join('')}</select></form></div></section>
<section class="sheet"><div class="wrap"><p class="count" data-ccount>${esc(fill(C.count, { n: GAMES.length }))}</p>${tiles(ctx, GAMES.slice(0, 48)).replace('<ul class="tiles ', '<ul data-cgrid class="tiles ')}
<p><button type="button" class="btn line" data-cmore>${esc(C.more)}</button></p></div></section>
<dialog class="gsheet" data-gsheet aria-labelledby="gs-h"><button type="button" class="x" data-close aria-label="×">×</button><div data-gbody></div></dialog>`;
  const cfg = { C, groups: Object.fromEntries(GROUPS.map((g) => [g, L.groups[g][0]])), modes: L.modes, len: L.len, Gm: { session: L.game.session, length: L.game.length, modes: L.game.modes, platforms: L.game.platforms, released: L.game.released, age: L.game.age, estNote: L.game.estNote }, status: L.game.status, plat: Object.fromEntries(PLATS.map((p) => [p, pname(L, p)])), tableName: L.nav.tabletop };
  return shell(ctx, { title: C.title, description: C.description, path: urls.catalog(loc), body, page: 'catalog', cfg });
}

function proPage(ctx) {
  const { loc, L } = ctx; const P = L.pro;
  const body = `<section class="felt slim"><div class="wrap narrow"><h1>${esc(P.h1)}</h1><p class="lead">${esc(P.lead)}</p></div></section>
<section class="sheet"><div class="wrap narrow"><div class="rbox"><ul class="ticks">${P.items.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
<div class="rprice"><b>${esc(fill(P.price, { p: price(loc) }))}</b>${PAY.on ? '' : `<p class="off">${esc(P.off)}</p>`}</div></div><p class="hint">${esc(P.refund)}</p></div></section>`;
  return shell(ctx, { title: P.title, description: P.description, path: urls.pro(loc), body, page: 'pro' });
}

function simplePage(ctx, p) {
  const { loc, L } = ctx; const [h, ...paras] = L.pages[p];
  return shell(ctx, { title: `${h} — GameNexus`, description: paras[0].slice(0, 160), path: urls.page(loc, p), body: `<section class="sheet"><div class="wrap narrow prose"><h1>${esc(h)}</h1>${paras.map((x) => `<p>${esc(x)}</p>`).join('')}</div></section>`, page: 'simple' });
}

export function notFound(ctx) {
  ctx.L.meta.loc = ctx.loc;
  const { loc, L } = ctx; const [h, t, b] = L.nf;
  return shell(ctx, { title: `${h} — GameNexus`, description: t, path: `/${loc}/404/`, body: `<section class="felt slim nf"><div class="wrap narrow"><h1>${esc(h)}</h1><p class="lead">${esc(t)}</p><a class="btn brass" href="${urls.home(loc)}">${esc(b)}</a></div></section>`, robots: 'noindex', page: 'nf' });
}

const indexUrls = (l) => [urls.home(l), urls.tabletop(l), urls.calendar(l), urls.catalog(l), urls.pro(l), ...GROUPS.map((g) => urls.genre(l, g)), ...['pc', 'ps', 'xbox', 'switch', 'mobile'].map((p) => urls.platform(l, p)), ...LISTS.map((k) => urls.list(l, k)), ...PAGES.map((p) => urls.page(l, p)), ...GAMES.slice(0, PAGE_GAMES).map((g) => urls.game(l, g.s)), ...TABLE.slice(0, PAGE_TABLE).map((g) => urls.table(l, g.s))];
const pageUrls = (l) => [...indexUrls(l), urls.collection(l)];
export async function route(ctx, path) {
  ctx.L.meta.loc = ctx.loc;
  const rest = path.replace(`/${ctx.loc}/`, '').replace(/\/$/, '');
  if (rest === '') return { html: home(ctx) };
  if (rest === 'board-games') return { html: tabletopHub(ctx) };
  if (rest === 'coming-soon') return { html: calendarPage(ctx) };
  if (rest === 'my-games') return { html: collectionPage(ctx) };
  if (rest === 'games') return { html: catalogPage(ctx) };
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
  return `# GameNexus\n\n> What to play tonight: pick from about ${GAMES.length} well-known video games and ${TABLE.length} board games by time, mood and company. Facts from Wikidata (CC0); session and overall length are estimates per kind of game. A list of your games in the browser, upcoming first releases, board games by player count. ${locales.length} languages.\n\n## Main pages\n\n- [Deal three games](${origin}/en/)\n- [Board games](${origin}/en/board-games/)\n- [Coming soon](${origin}/en/coming-soon/)\n- [All games](${origin}/en/games/)\n\n## Kinds of game\n\n${GROUPS.map((g) => `- [${g}](${origin}/en/genre/${g}/)`).join('\n')}\n\n## Method\n\n- [How the picks work](${origin}/en/method/)\n\n## Full list\n\n- [Sitemap](${origin}/sitemap.xml)\n`;
}
// Per-locale compact data for the deal, catalog and list (titles in that language only).
export function extraFiles(locales) {
  const files = {};
  try { files['og.png'] = readFileSync(new URL('./brand/og.png', import.meta.url)); } catch { /* made later */ }
  for (const l of locales) {
    const g = GAMES.map((x) => [x.id, GPAGE.has(x.s) ? x.s : '', title(x, l), x.d, x.g, x.p, x.m, x.a ?? null, x.pop, x.s, x.dev || '', x.ser || '']);
    const t = TABLE.map((x) => [x.id, TPAGE.has(x.s) ? x.s : '', title(x, l), x.pmin, x.pmax, x.a ?? null, x.min || null, x.max || null, x.pop, x.s, x.y || '']);
    files[`data/g-${l}.json`] = JSON.stringify({ g, t });
  }
  return files;
}
