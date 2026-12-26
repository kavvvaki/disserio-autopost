// Corporate BS: the office as a never-ending quarterly deck. Static pages; tools run in app/app.js.
import { NATIVE, ogLocale, isRtl, loadWords, fitTitle } from '../../tools/words.mjs';
import { themeHead, themeButton } from '../../tools/theme.mjs';
import { readFileSync, readdirSync } from 'node:fs';
import { adxBlock } from '../../tools/adx.mjs';
import { PHRASES, CATS } from './phrases.mjs';
import { MORE } from './phrases-more.mjs';
import { REPLIES, TONES, BUZZ } from './tools.mjs';
import { addPack } from './words/pack.mjs';
import { PLUS } from './plus.mjs';
import uiEn from './ui/i18n/en.mjs';
import uiRu from './ui/i18n/ru.mjs';
const UI = { en: uiEn, ru: uiRu, ...(await loadWords(new URL('./ui/i18n/', import.meta.url))) };
const PACKS = await loadWords(new URL('./words/i18n/', import.meta.url)); for (const l in PACKS) addPack(l, PACKS[l]);
const EXTRA = await loadWords(new URL('./more/i18n/', import.meta.url)); for (const l in EXTRA) for (const p of MORE) if (EXTRA[l][p.slug]) p[l] = EXTRA[l][p.slug];
const ALL = [...PHRASES, ...MORE], listed = (l) => ALL.filter((p) => p[l]);

export const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const fill = (s, v) => String(s).replace(/\{(\w+)\}/g, (m, k) => (v[k] != null ? v[k] : m));
const json = (o) => JSON.stringify(o).replace(/</g, '\\u003c');
const PAGES = ['about', 'privacy', 'terms', 'contact'];
const TOOLS = { translator: 'tr', 'job-ad-decoder': 'jobs', 'reply-generator': 'reply', 'meeting-bingo': 'bingo', 'meeting-cost': 'cost', 'kpi-generator': 'kpi', 'performance-review': 'review', interview: 'interview', crisis: 'crisis', 'meeting-stack': 'stack', 'post-generator': 'post' };
// The 2.0 texts (plus.mjs) join the site's own ones, so that every template below reads one object.
const ready = new WeakMap();
const withPlus = (ctx) => { if (!ready.has(ctx.L)) { const L = ctx.L, P = PLUS[ctx.loc]; ready.set(L, { ...L, plus: P, ui: UI[ctx.loc] || uiEn, home: { ...L.home, toolsLead: P.kit }, tools: { ...L.tools, stack: [P.name, P.lead], post: [L.fx.li, L.fx.liLead] }, stack: { title: `${P.name} | Corporate BS`, description: P.lead }, post: { title: `${L.fx.li} | Corporate BS`, description: L.fx.liLead } }); } return { ...ctx, L: ready.get(ctx.L) }; };
const BY = new Map(ALL.map((p) => [p.slug, p]));

export const urls = { home: (l) => `/${l}/`, tool: (l, t) => `/${l}/${t}/`, phrases: (l) => `/${l}/phrases/`, phrase: (l, p) => `/${l}/phrase/${p.slug || p}/`, page: (l, p) => `/${l}/${p}/` };
// Little pictograms for the tools, drawn like clip-art from a 2007 deck.
const ICON = {
  tr: '<path d="M4 6h9M8.5 4v2c0 4-2 7-5 8M6 10c1.5 2 3.5 3.5 6 4"/><path d="M13 20l4-10 4 10M14.5 17h5"/>', jobs: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h4"/><circle cx="17" cy="17" r="3.5" fill="currentColor" stroke="none" opacity=".35"/>',
  reply: '<path d="M10 8 4 13l6 5v-3c5 0 8 1 10 4-1-5-4-9-10-9z"/>', bingo: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18M15 3v18M3 9h18M3 15h18"/>',
  cost: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M10 2h4"/>', kpi: '<path d="M4 20V4M4 20h16M7 16l4-5 3 3 5-7"/><path d="M16 7h3v3"/>',
  review: '<path d="M12 3l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.4 6.8 19.1l1-5.8L3.5 9.2l5.9-.9z"/>', interview: '<circle cx="8" cy="8" r="3"/><circle cx="16" cy="8" r="3"/><path d="M3 20c0-3 2.2-5 5-5s5 2 5 5M11 20c0-3 2.2-5 5-5s5 2 5 5"/>', crisis: '<path d="M12 3 2 20h20zM12 10v4M12 17v.5"/>',
  stack: '<rect x="3" y="15" width="6" height="6" rx="1"/><rect x="9" y="15" width="6" height="6" rx="1"/><rect x="9" y="9" width="6" height="6" rx="1"/><path d="M18 3v9M15 9l3 3 3-3"/>', post: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8" cy="9" r="2"/><path d="M13 8h5M6 14h12M6 17h8"/>',
};
const icon = (k, s = 26) => `<svg class="ico" viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[k]}</svg>`;
const MARK = '<svg class="mark" viewBox="0 0 46 40" width="44" height="38" aria-hidden="true"><g fill="none" stroke-linecap="round" stroke-width="7"><path d="M6 35 20 5" stroke="#ff8a2b"/><path d="M18 35 32 5" stroke="#ff6a13"/><path d="M30 35 40 14" stroke="#d64f00"/></g></svg>';
// Pictograms of the page itself, one line style.
const G = {
  bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7z" fill="currentColor"/>', play: '<path d="M7 4v16l13-8z" fill="currentColor"/>', grid: '<rect x="4" y="4" width="6.500" height="6.500" rx="1.500"/><rect x="13.500" y="4" width="6.500" height="6.500" rx="1.500"/><rect x="4" y="13.500" width="6.500" height="6.500" rx="1.500"/><rect x="13.500" y="13.500" width="6.500" height="6.500" rx="1.500"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3.500 6 3.500 9s-.5 6-3.500 9c-3-3-3.500-6-3.500-9S9 6 12 3z"/>', user: '<circle cx="12" cy="8" r="4"/><path d="M4.500 20c.8-4 4-6 7.500-6s6.700 2 7.500 6"/>', chat: '<path d="M4 5h16v11H11l-5 4v-4H4z"/><path d="M8 9h8M8 12h5"/>', swap: '<path d="M4 9h15l-4-4M20 15H5l4 4"/>',
  bulb: '<path d="M9 18h6M10 21h4M8.500 15c-1.700-1.200-2.500-3-2.500-5a6 6 0 0 1 12 0c0 2-.8 3.800-2.500 5v1h-7z"/>', heart: '<path d="M12 20S4 15 4 9.500A4.300 4.300 0 0 1 12 7a4.300 4.300 0 0 1 8 2.500C20 15 12 20 12 20z" fill="currentColor"/>', cup: '<path d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H4c0 3 1 4.500 3.500 5M17 6h3c0 3-1 4.500-3.500 5M12 14v4M8 20h8"/>', menu: '<path d="M4 7h16M4 12h16M4 17h16"/>', home: '<path d="M4 11 12 4l8 7v9h-5v-6H9v6H4z"/>',
};
const gi = (k, s = 20) => `<svg class="ico" viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${G[k]}</svg>`;
const toxClass = (t) => (t >= 75 ? 'tox-4' : t >= 55 ? 'tox-3' : t >= 35 ? 'tox-2' : t >= 15 ? 'tox-1' : 'tox-0');
const slugs = Object.keys(TOOLS), hue = (slug) => `c${slugs.indexOf(slug) % 6}`;
const toolLink = (loc, L, slug) => `<a class="${hue(slug)}" href="${urls.tool(loc, slug)}">${icon(TOOLS[slug], 22)}${esc(L.tools[TOOLS[slug]][0])}</a>`;

function shell(ctx, { title, description, path, alts, body, ld = [], robots, page = '' }) {
  const { loc, L, origin, assets } = ctx; const S = L.site, U = L.ui;
  title = fitTitle(title); const canon = `${origin}${path}`;
  const altLinks = alts ? alts.map(([l, p]) => `<link rel="alternate" hreflang="${l}" href="${origin}${p}">`).join('') + `<link rel="alternate" hreflang="x-default" href="${origin}${alts.find(([l]) => l === 'en')[1]}">` : '';
  const langs = (alts || ctx.locales.map((l) => [l, urls.home(l)])).map(([l, p]) => `<a href="${p}" hreflang="${l}" lang="${l}"${l === loc ? ' aria-current="true"' : ''}>${NATIVE[l]}</a>`).join('');
  const link = (n, h) => `<a href="${h}"${path === h ? ' aria-current="page"' : ''}>${esc(n)}</a>`;
  const { noname, and, safe, sample, when, ask } = L.more, tool = page === 'home' || page === 'tr';
  const packs = tool ? Object.fromEntries(ctx.locales.map((l) => [l, assets[`p-${l}.json`]]).filter(([, u]) => u)) : undefined;
  const cfg = { loc, page, plus: L.plus, slugs, packs, ...(PACKS[loc] && (page === 'home' || Object.values(TOOLS).includes(page)) && { pack: PACKS[loc], more: EXTRA[loc] }), L: { more: { noname, and, safe, sample, ...(tool && { when, ask, whenT: L.more.whenT }) }, tr: L.tr, jobs: L.jobs, rep: L.rep, bingo: L.bingo, cost: L.cost, kpi: L.kpi, review: L.review, interview: L.interview, crisis: L.crisis, fx: L.fx, ui: { tr: U.tr, cost: U.cost, crisis: U.crisis, book: U.book } } };
  const sub = ['ru', 'uk', 'bg', 'sr', 'kk'].includes(loc) ? 'cyrillic' : 'latin';
  const top = [link(S.nav.phrases, urls.phrases(loc)), link(S.nav.crisis, urls.tool(loc, 'crisis')), link(S.pages.about, urls.page(loc, 'about'))].join('');
  return `<!doctype html>
<html lang="${loc}"${isRtl(loc) ? ' dir="rtl"' : ''} data-theme="light">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="robots" content="${robots || 'index,follow,max-image-preview:large'}">
<link rel="canonical" href="${canon}">${altLinks}
<meta property="og:type" content="website"><meta property="og:site_name" content="Corporate BS"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${canon}"><meta property="og:locale" content="${ogLocale(loc)}"><meta property="og:image" content="${origin}/og.png"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#f4f5fb">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preload" href="/assets/fonts/onest-${sub}-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
${themeHead('cbs.theme3')}<link rel="stylesheet" href="${assets['site.css']}">
${ctx.adsense ? `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ctx.adsense}" crossorigin="anonymous"></script>` : ''}
${ld.map((j) => `<script type="application/ld+json">${json(j)}</script>`).join('')}
</head>
<body>
<a class="skip" href="#main">${esc(S.skip)}</a>
<header class="top"><div class="wrap top-in">
<a class="logo" href="${urls.home(loc)}">${MARK}<span><b>Corporate BS</b><small>${esc(S.tagline)}</small></span></a>
<nav class="nav" aria-label="main">${link(U.nav.home, urls.home(loc))}<details data-pop><summary>${esc(S.nav.tools)}</summary><div class="nav-list">${slugs.map((t) => toolLink(loc, L, t)).join('')}</div></details>${top}</nav>
<div class="tools-r"><details class="lang"><summary aria-label="${esc(S.lang)}">${gi('globe', 19)}${loc.toUpperCase()}</summary><div class="lang-menu">${langs}</div></details>${themeButton(loc, 'th')}<a class="rank" href="${urls.home(loc)}#ladder" title="${esc(L.plus.pos)}"><i>${gi('user', 18)}</i><b data-rank>${esc(L.plus.ranks[0])}</b></a><details class="menu" data-pop><summary aria-label="${esc(S.nav.tools)}">${gi('menu', 22)}</summary><div class="menu-list">${link(U.nav.home, urls.home(loc))}${top}${slugs.map((t) => toolLink(loc, L, t)).join('')}</div></details></div>
</div></header>
<main id="main">
${body}
</main>
${adxBlock(ctx.adsterra, loc)}
<footer class="foot"><div class="wrap foot-in">
<div><a class="logo" href="${urls.home(loc)}">${MARK}<span><b>Corporate BS</b></span></a><p>${esc(S.footer)}</p></div>
<nav aria-label="tools">${slugs.map((slug) => `<a href="${urls.tool(loc, slug)}">${esc(L.tools[TOOLS[slug]][0])}</a>`).join('')}</nav>
<nav aria-label="footer">${PAGES.map((p) => `<a href="${urls.page(loc, p)}">${esc(S.pages[p])}</a>`).join('')}<a href="${urls.phrases(loc)}">${esc(S.nav.phrases)}</a><a href="https://disserio.com/">${esc(S.more)}</a></nav>
</div></footer>
<script type="application/json" id="cbs-config">${json(cfg)}</script>
<script type="module" src="${assets['app.js']}"></script>
</body>
</html>`;
}
const alt = (ctx, fn) => ctx.locales.map((l) => [l, fn(l)]);
const crumbs = (items) => `<nav class="crumbs" aria-label="breadcrumbs">${items.map(([n, h], i) => (i < items.length - 1 ? `<a href="${h}">${esc(n)}</a>` : `<span aria-current="page">${esc(n)}</span>`)).join('<span aria-hidden="true">/</span>')}</nav>`;
const crumbLd = (ctx, items) => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items.map(([n, h], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: `${ctx.origin}${h}` })) });
const pic = (name, cls = '', w = 960, h = 800, eager = false) => `<img class="${cls}" src="/img/${name}.webp" alt="" width="${w}" height="${h}" decoding="async"${eager ? ' fetchpriority="high"' : ' loading="lazy"'} onerror="this.classList.add('img-off')">`;
const tile = (k) => `<span class="tile">${icon(k, 25)}</span>`;
const toolCard = (loc, L, slug) => { const k = TOOLS[slug]; return `<li><a class="tool-card ${hue(slug)}" href="${urls.tool(loc, slug)}">${pic(slug, 'tool-ph')}${tile(k)}<b>${esc(L.tools[k][0])}</b><span>${esc(L.tools[k][1])}</span></a></li>`; };
const phraseRow = (loc, p) => `<li><a class="phrase ${toxClass(p.tox)}" href="${urls.phrase(loc, p)}"><q>${esc(p[loc].p)}</q><span>${esc(p[loc].m)}</span><i style="--t:${p.tox}%" aria-hidden="true"></i></a></li>`;
// The translator: the working panel of the first screen and of its own page. Before the first run it shows a real example, never an empty box.
const translator = (ctx, big) => {
  const { loc, L } = ctx, T = L.tr, P = L.plus, U = L.ui.tr, ex = BY.get('we-are-a-family')[loc];
  const tones = [['polite', U.polite], ['firm', U.firm], ['smile', U.smile]].map(([k, n], i) => `<label><input type="radio" name="ans" value="${k}"${i === 2 ? ' checked' : ''}><span>${esc(n)}</span></label>`).join('');
  return `<div class="tr-box" data-translator>
<div class="tr-dir"><div class="dir" role="group"><button type="button" aria-pressed="true" data-dir="human">${esc(U.toHuman)}</button><button type="button" aria-pressed="false" data-dir="corp">${esc(U.toCorp)}</button></div><label class="pick" data-tr-pick><span>${esc(U.answerIn)}</span><select data-tr-lang>${ctx.locales.map((l) => `<option value="${l}"${l === loc ? ' selected' : ''}>${NATIVE[l]}</option>`).join('')}</select></label></div>
<div class="tr-in"><textarea rows="${big ? 6 : 4}" maxlength="2000" placeholder="${esc(T.ph)}" aria-label="${esc(T.in)}" data-tr-text></textarea><div class="bar"><button type="button" data-tr-example>${esc(U.example)}</button><button type="button" data-tr-paste hidden>${esc(U.paste)}</button><button type="button" data-tr-clear hidden>${esc(U.clear)}</button><b data-tr-count>${esc(fill(U.count, { n: 0, max: 2000 }))}</b></div></div>
<div class="tr-row"><p class="note-small">${esc(U.privacy)}</p><button class="btn primary grow" type="button" data-tr-go>${gi('bolt', 18)}<span data-tr-golabel>${esc(T.go)}</span></button></div>
<div class="hint" data-tr-hint><span class="bulb">${gi('bulb', 34)}</span><p>“${esc(ex.p)}”<b>${esc(ex.m)}</b></p><button class="btn small" type="button" data-tr-example>${esc(T.examples)}</button></div>
<div class="tr-out" data-tr-out hidden aria-live="polite"><div><p class="tr-label">${esc(T.out)}</p><p class="tr-meaning" data-tr-meaning></p></div>
<div class="meters"><div class="meter"><span>${esc(T.tox)}</span><b data-tr-tox>0</b><i><em data-tr-toxbar></em></i><small data-tr-level></small></div><div class="meter"><span>${esc(T.bs)}</span><b data-tr-bs>0</b><i><em data-tr-bsbar></em></i></div></div>
<div class="answer"><p class="tr-label">${esc(T.reply)}</p><fieldset class="seg">${tones}</fieldset><p data-tr-reply></p><button class="btn small" type="button" data-tr-copy>${esc(T.copy)}</button></div>
<details class="why"><summary>${esc(U.why)}</summary><div><div class="marked" data-tr-marked></div><div data-tr-found></div><label class="sel"><span>${esc(L.more.whenT)}</span><select data-tr-cat>${Object.entries(CATS).map(([k, v]) => `<option value="${k}">${esc(v[loc])}</option>`).join('')}</select></label><p data-tr-when></p><p class="tr-label">${esc(U.askThem)}</p><ul data-tr-ask></ul></div></details>
<details class="why"><summary>${esc(U.how)}</summary><div><p>${esc(U.method)}</p></div></details>
<div class="tr-row"><button class="btn small" type="button" data-tr-listen hidden>${esc(P.listen)}</button><button class="btn small" type="button" data-tr-link>${esc(P.link)}</button><button class="btn small" type="button" data-tr-pic>${esc(P.pic)}</button></div></div>
<div class="tr-out" data-tr-corp hidden aria-live="polite"><p class="tr-label">${esc(U.corpOut)}</p><ul class="found" data-tr-corplist></ul></div></div>`;
};
const panel = (ctx, big) => { const { loc, L } = ctx, tab = (s) => `<a href="${urls.tool(loc, s)}"${s === 'translator' ? ' aria-current="true"' : ''}>${icon(TOOLS[s], 20)}${esc(s === 'translator' ? L.site.nav.translator : L.tools[TOOLS[s]][0])}</a>`; return `<div class="panel" id="translate"><nav class="tabs" aria-label="${esc(L.site.nav.tools)}">${['translator', 'job-ad-decoder', 'kpi-generator'].map(tab).join('')}<a href="${big ? urls.home(loc) : ''}#tools">${gi('grid', 19)}${esc(L.ui.nav.more)}</a></nav>${translator(ctx, big)}</div>`; };

const ladder = (L) => `<div class="ladder" id="ladder" data-ladder><div><small>${esc(L.plus.pos)}</small><b data-rank>${esc(L.plus.ranks[0])}</b></div><ol>${L.plus.ranks.map((x, i) => `<li${i ? '' : ' class="on"'}><i></i><span>${esc(x)}</span></li>`).join('')}</ol><p>${esc(L.plus.tip)}</p></div>`;
const postForm = (L) => `<div class="li-form" data-li><input maxlength="80" placeholder="${esc(L.fx.liPh)}" aria-label="${esc(L.fx.liPh)}" data-li-in><button class="btn primary" type="button" data-li-go>${esc(L.fx.liGo)}</button></div>`;
const postCard = (L) => `<article class="li-post" data-li-post hidden><header><span class="li-ava" aria-hidden="true"></span><div><b>${esc(L.more.you)}</b><small>${esc(L.more.now)}</small></div></header><p data-li-text></p><footer><span data-li-likes>0</span> 👍 ❤️ 👏<small class="li-demo">${esc(L.fx.liDemo)}</small><button class="btn small" type="button" data-li-copy>${esc(L.fx.liCopy)}</button></footer></article>`;

function home(ctx) {
  const { loc, L } = ctx; const H = L.home, U = L.ui, C = U.cards;
  const top = ['we-are-a-family', 'lets-circle-back', 'per-my-last-email', 'exposure', 'quick-sync', 'rockstar', 'synergy', 'pizza-party', PHRASES.find((p) => p.cat === 'feedback').slug].filter((s) => BY.has(s)).map((s) => phraseRow(loc, BY.get(s))).join('');
  const fact = (g, n, t) => `<li>${gi(g, 26)}<span><b>${esc(n)}</b><small>${esc(t)}</small></span></li>`;
  const near = ctx.locales.filter((l) => l !== loc).slice(0, 7);
  const body = `<section class="hero"><div class="wrap hero-in">
<div class="hero-l"><p class="badge"><i>${gi('bolt', 15)}</i>${esc(U.hero.badge)}</p><h1>${esc(U.hero.h1).replace(/(^| )(\p{L}{1,2}) (?=\p{L})/gu, '$1$2\u00a0')}${/^(zh|ja)$/.test(loc) ? '' : ' '}<em>${esc(U.hero.accent)}<svg viewBox="0 0 300 14" preserveAspectRatio="none" aria-hidden="true"><path d="M4 9c60-7 130-7 170-4M120 12c60-6 120-6 172-3" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg></em></h1><p class="lead">${esc(U.hero.lead)}</p>
<div class="hero-cta"><a class="btn hot" href="#translate" data-start>${gi('play', 20)}${esc(U.hero.start)}</a><a class="btn line" href="#tools">${gi('grid')}${esc(U.hero.all)}</a></div>
<ul class="facts-row">${fact('chat', listed(loc).length, U.hero.phrases)}${fact('grid', slugs.length, U.hero.tools)}${fact('globe', ctx.locales.length, U.hero.langs)}${fact('heart', U.hero.free, U.hero.freeSub)}</ul>
<svg class="swoop" viewBox="0 0 104 60" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 52C40 52 74 38 94 10M76 12l19-4 3 20"/></svg></div>
<div style="position:relative;min-width:0"><svg class="sparks" viewBox="0 0 62 62" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" aria-hidden="true"><path d="M10 26 20 6M26 34 46 18M32 48l22-4"/></svg>${panel(ctx, false)}</div>
</div></section>
<section class="wrap quick">
<ul class="strip">${['reply-generator', 'kpi-generator', 'interview', 'meeting-bingo', 'meeting-cost', 'meeting-stack'].map((s) => `<li><a class="${hue(s)}" href="${urls.tool(loc, s)}">${tile(TOOLS[s])}${esc(L.tools[TOOLS[s]][0])}</a></li>`).join('')}</ul>
<div class="dk day" data-crisis><div><h2>${gi('bolt', 22)}${esc(L.site.nav.crisis)}</h2><p data-crisis-text>…</p><a class="btn small" href="${urls.tool(loc, 'crisis')}">${esc(C.crisisRead)} →</a></div><div class="paper" aria-hidden="true">${esc(C.sticker)}</div></div>
<div class="dk topics"><h2>${gi('cup', 24)}${esc(C.topics)}<a class="all" href="${urls.phrases(loc)}">${esc(C.topicsAll)} →</a></h2><ul class="chips">${Object.entries(CATS).map(([k, v]) => `<li><a href="${urls.phrases(loc)}#${k}">${esc(v[loc])}</a></li>`).join('')}</ul></div>
<div class="lt"><h2>${gi('globe', 26)}${esc(fill(C.langs, { n: ctx.locales.length }))}</h2><p>${esc(C.langsLead)}</p><ul class="chips">${near.map((l) => `<li><a href="${urls.home(l)}" hreflang="${l}" lang="${l}">${NATIVE[l]}</a></li>`).join('')}${ctx.locales.length > near.length + 1 ? `<li><button type="button" data-langs>+${ctx.locales.length - near.length - 1}</button></li>` : ''}</ul></div>
<div class="dk pod" data-pod><h2>${gi('chat', 24)}${esc(C.day)}</h2><q data-pod-p>${esc(BY.get('synergy')[loc].p)}</q><p data-pod-m>${esc(BY.get('synergy')[loc].m)}</p><a class="btn small" href="${urls.phrase(loc, 'synergy')}" data-pod-a>${esc(L.phr.means)} →</a></div>
</section>
<section class="wrap band" id="tools"><h2>${esc(H.tools)}</h2><p class="sub">${esc(H.toolsLead)}</p>${ladder(L)}<ul class="tools">${slugs.filter((t) => t !== 'translator').map((t) => toolCard(loc, L, t)).join('')}</ul></section>
<section class="wrap band li-sec"><div class="li-copy"><h2>${esc(L.fx.li)}</h2><p class="sub">${esc(L.fx.liLead)}</p>${postForm(L)}</div>${postCard(L)}</section>
<section class="wrap band"><h2>${esc(H.popular)}</h2><ul class="phrases">${top}</ul><p><a class="btn" href="${urls.phrases(loc)}">${esc(L.site.nav.phrases)} →</a></p></section>
<section class="wrap band culture"><h2>${esc(L.fx.culture)}</h2><p class="sub">${esc(L.fx.cultureLead)}</p><ul class="culture-grid">${Object.entries(L.fx.caps).map(([k, c]) => `<li><figure>${pic(k)}<figcaption>${esc(c)}</figcaption></figure></li>`).join('')}</ul></section>
<section class="wrap band"><h2>${esc(U.faq.title)}</h2><div class="faq">${U.faq.items.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div></section>`;
  return shell(ctx, { title: H.title, description: H.description, path: urls.home(loc), alts: alt(ctx, urls.home), body, page: 'home', ld: [{ '@context': 'https://schema.org', '@type': 'WebSite', name: 'Corporate BS', url: `${ctx.origin}${urls.home(loc)}`, inLanguage: loc }, { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: U.faq.items.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }] });
}

// Each tool page: header slide, the tool's own markup, then the other tools.
function toolPage(ctx, slug) {
  const { loc, L } = ctx; const k = TOOLS[slug]; const [name, blurb] = L.tools[k];
  const meta = { tr: L.tr, jobs: L.jobs, reply: L.rep, bingo: L.bingo, cost: L.cost, kpi: L.kpi, review: L.review, interview: L.interview, crisis: L.crisis, stack: L.stack, post: L.post }[k];
  const items = [['Corporate BS', urls.home(loc)], [name, urls.tool(loc, slug)]];
  const R = REPLIES[loc];
  const ui = {
    tr: '',
    jobs: `<div class="tool-ui" data-jobs><textarea rows="9" placeholder="${esc(L.jobs.ph)}" data-jobs-text></textarea><button class="btn primary" type="button" data-jobs-go>${esc(L.jobs.go)}</button><div data-jobs-out hidden><div class="meters"><div class="meter"><span>${esc(L.jobs.score)}</span><b data-jobs-tox>0</b><i><em data-jobs-bar></em></i></div><div class="meter"><span>${esc(L.jobs.jobs)}</span><b data-jobs-n>1</b></div></div><div class="marked" data-jobs-marked></div><h3>${esc(L.jobs.flags)}</h3><ul class="flags" data-jobs-flags></ul><p class="note-small">${esc(L.ui.jobs.note)}</p><div class="asks"><p class="tr-label">${esc(L.jobs.advice)}</p><ul>${L.jobs.ask.map((a) => `<li>${esc(a)}</li>`).join('')}</ul><button class="btn small" type="button" data-jobs-copy>${esc(L.ui.jobs.copy)}</button></div></div></div>`,
    reply: `<div class="tool-ui" data-reply><label class="sel"><span>${esc(L.rep.situation)}</span><select data-rep-sit>${R.map((r, i) => `<option value="${i}">${esc(r.t)}</option>`).join('')}</select></label><fieldset class="seg"><legend>${esc(L.rep.tone)}</legend>${TONES[loc].map((t, i) => `<label><input type="radio" name="tone" value="${i}"${i ? '' : ' checked'}><span>${esc(t)}</span></label>`).join('')}</fieldset><div class="email" data-rep-out><p class="email-head">${esc(L.more.to)}: <b>${esc(L.more.boss)}</b></p><p data-rep-text>${esc(R[0].a[0])}</p></div><div class="tr-row"><button class="btn primary" type="button" data-rep-copy>${esc(L.rep.copy)}</button></div><p class="note-small">${esc(L.rep.warn)}</p></div>`,
    bingo: `<div class="tool-ui" data-bingo><div class="bingo" data-bingo-grid></div><div class="tr-row"><button class="btn primary" type="button" data-bingo-new>${esc(L.bingo.go)}</button><button class="btn ghost" type="button" data-bingo-link>${esc(L.plus.link)}</button><button class="btn ghost" type="button" data-bingo-print>${esc(L.plus.print)}</button></div><p class="bingo-win" data-bingo-win hidden>${esc(L.bingo.win)}</p></div>`,
    cost: (() => { const C = L.cost, V = L.ui.cost; return `<div class="tool-ui cost" data-cost><div class="cost-grid"><label class="sel"><span>${esc(C.people)}</span><input type="number" min="1" max="500" value="8" inputmode="numeric" data-cost-p></label><label class="sel"><span>${esc(C.salary)}</span><input type="number" min="0" step="1000" value="75000" inputmode="numeric" data-cost-s></label><label class="sel"><span>${esc(V.currency)}</span><select data-cost-cur>${['USD', 'EUR', 'GBP', 'KZT', 'RUB', 'UAH', 'TRY', 'PLN', 'INR', 'JPY', 'CNY', 'BRL'].map((x) => `<option>${x}</option>`).join('')}</select></label><label class="sel"><span>${esc(V.minutes)}</span><input type="number" min="5" max="600" step="5" value="60" inputmode="numeric" data-cost-m></label><label class="sel"><span>${esc(V.often)}</span><select data-cost-f><option value="1">${esc(V.once)}</option><option value="50" selected>${esc(V.weekly)}</option><option value="250">${esc(V.daily)}</option></select></label></div><ul class="plan" aria-live="polite"><li><small>${esc(V.planned)}</small><b data-cost-one></b></li><li><small>${esc(V.perPerson)}</small><b data-cost-each></b></li><li><small>${esc(V.perYear)}</small><b data-cost-year></b></li></ul><p class="cost-money" data-cost-out>0</p><p class="cost-per" data-cost-per></p><div class="tr-row"><button class="btn primary" type="button" data-cost-go>${esc(C.start)}</button><button class="btn" type="button" data-cost-reset>${esc(V.reset)}</button></div><p class="tr-label">${esc(C.could)}</p><ul class="cost-things" data-cost-things></ul><p class="note-small">${esc(V.formula)} ${esc(C.note)}</p></div>`; })(),
    kpi: `<div class="tool-ui" data-kpi><div class="tr-row"><button class="btn primary" type="button" data-kpi-go>${esc(L.kpi.go)}</button></div><div class="kpi-slide"><p class="slide-bar">${esc(L.kpi.quarter)}<span>Q${1 + (new Date().getMonth() / 3 | 0)}</span></p><ol class="kpis" data-kpi-list></ol></div></div>`,
    review: `<div class="tool-ui" data-review><label class="sel"><span>${esc(L.review.name)}</span><input maxlength="40" data-review-name value="${esc(L.more.name)}"></label><div class="tr-row"><button class="btn primary" type="button" data-review-go>${esc(L.review.go)}</button></div><div class="email" data-review-out hidden><p class="email-head">${esc(L.review.rating)}: <b data-review-rating></b></p><p data-review-text></p></div></div>`,
    interview: `<div class="tool-ui" data-interview><div class="iv" data-iv><button class="btn primary" type="button" data-iv-start>${esc(L.interview.start)}</button></div></div>`,
    crisis: `<div class="crisis-card big" data-crisis><p class="slide-bar">${esc(L.crisis.date)}<span data-crisis-date></span></p><p class="crisis-text" data-crisis-text>…</p><div class="tr-row"><button class="btn primary" type="button" data-crisis-share>${esc(L.crisis.share)}</button></div><p class="note-small">${esc(L.crisis.tomorrow)} <span data-crisis-next></span></p></div><h2 style="margin-top:44px">${esc(L.ui.crisis.archive)}</h2><ul class="old" data-crisis-old></ul>`,
    stack: `<div class="tool-ui st" data-stack><div class="st-board"><div class="st-days" data-st-days aria-hidden="true"></div><canvas data-st-c width="400" height="640" tabindex="0" role="img" aria-label="${esc(L.plus.name)}"></canvas><div class="st-over" data-st-over><p data-st-msg>${esc(L.plus.lead)}</p><button class="btn primary" type="button" data-st-go>${esc(L.cost.start)}</button></div></div><div class="st-side"><div class="st-num"><small>${esc(L.plus.won)}</small><b data-st-n aria-live="polite">0</b></div><div class="st-num"><small>${esc(L.plus.best)}</small><b data-st-best>0</b></div><p class="st-now" data-st-now></p><div class="st-pad" aria-hidden="true"><button type="button" class="btn" data-k="l" tabindex="-1">←</button><button type="button" class="btn" data-k="u" tabindex="-1">⟳</button><button type="button" class="btn" data-k="r" tabindex="-1">→</button><button type="button" class="btn" data-k="d" tabindex="-1">⤓</button></div><p class="note-small">${esc(L.plus.keys)}</p></div></div>`,
    post: `<div class="tool-ui">${postForm(L)}${postCard(L)}</div>`,
  }[k];
  const body = `<div class="wrap page-head tool-head"><div>${crumbs(items)}<h1>${esc(k === 'tr' ? L.tr.h1 : k === 'crisis' ? L.crisis.h1 : name)}</h1><p class="lead">${esc(blurb)}</p></div><figure class="stock">${pic(slug, '', 960, 800, true)}<figcaption>${esc(L.fx.stock)}</figcaption></figure></div>
<section class="wrap tool-wrap" data-tool="${k}">${k === 'tr' ? panel(ctx, true) : ui}</section>
${L.more.how[k] ? `<section class="wrap band"><h2>${esc(L.more.howT)}</h2><ol class="how">${L.more.how[k].map((x) => `<li>${esc(x)}</li>`).join('')}</ol></section>` : ''}
<section class="wrap band"><h2>${esc(L.home.tools)}</h2><ul class="tools">${Object.keys(TOOLS).filter((t) => t !== slug).map((t) => toolCard(loc, L, t)).join('')}</ul></section>`;
  return shell(ctx, { title: meta.title, description: meta.description, path: urls.tool(loc, slug), alts: alt(ctx, (l) => urls.tool(l, slug)), body, page: k, ld: [crumbLd(ctx, items), { '@context': 'https://schema.org', '@type': 'WebApplication', name, applicationCategory: 'EntertainmentApplication', operatingSystem: 'Any', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' }, url: `${ctx.origin}${urls.tool(loc, slug)}` }] });
}

function phrasesIndex(ctx) {
  const { loc, L } = ctx; const F = L.phr;
  const body = `<div class="wrap page-head">${crumbs([['Corporate BS', urls.home(loc)], [F.h1, urls.phrases(loc)]])}<h1>${esc(F.h1)}</h1><p class="lead">${esc(fill(F.lead, { n: listed(loc).length }))}</p><ul class="chips cats">${Object.entries(CATS).map(([k, v]) => `<li><a href="#${k}">${esc(v[loc])}</a></li>`).join('')}</ul><label class="sel book-find"><span>${esc(L.ui.book.search)}</span><input type="search" data-book></label><p class="sub" data-book-none hidden>${esc(L.ui.book.none)}</p></div>
${Object.entries(CATS).map(([k, v]) => `<section class="wrap band" id="${k}"><h2>${esc(v[loc])}</h2><ul class="phrases">${listed(loc).filter((p) => p.cat === k).map((p) => phraseRow(loc, p)).join('')}</ul></section>`).join('')}`;
  return shell(ctx, { title: F.idx, description: F.idxD, path: urls.phrases(loc), alts: alt(ctx, urls.phrases), body });
}
function phrasePage(ctx, p) {
  const { loc, L } = ctx; const F = L.phr; const x = p[loc]; const items = [['Corporate BS', urls.home(loc)], [F.h1, urls.phrases(loc)], [x.p, urls.phrase(loc, p)]];
  const same = listed(loc).filter((q) => q.cat === p.cat), at = same.indexOf(p), rel = same.map((_, i) => same[(at + 1 + i) % same.length]).filter((q) => q !== p).slice(0, 6);
  const lv = Math.min(4, Math.floor(p.tox / 20)), level = L.tr.levels[lv], M = L.more, low = x.p.toLowerCase(), bits = BUZZ[loc].filter(([w]) => low.includes(w.toLowerCase())).map(([w, n, m]) => [(low.split(/[\s.,!?…«»“”"]+/).find((q) => q.includes(w.toLowerCase())) || w), n, m]);
  const body = `<div class="wrap page-head">${crumbs(items)}</div>
<section class="wrap phrase-page"><div class="slide quote-slide"><p class="slide-bar">${esc(CATS[p.cat][loc])}<span>${esc(F.tox)}: ${p.tox}%</span></p><h1><q>${esc(x.p)}</q></h1>
<div class="meters"><div class="meter"><span>${esc(F.tox)}</span><b>${p.tox}</b><i><em style="width:${p.tox}%"></em></i><small>${esc(level)}</small></div></div></div>
<div class="phrase-body"><h2>${esc(F.means)}</h2><p class="meaning">${esc(x.m)}</p><div class="sticky"><p class="tr-label">${esc(F.reply)}</p><p>${esc(x.r)}</p></div>
<div class="tr-row" data-card data-say="${esc(x.p)}" data-mean="${esc(x.m)}" data-tox="${p.tox}"><a class="btn primary" href="${urls.tool(loc, 'translator')}">${esc(L.tools.tr[0])} →</a><button class="btn ghost" type="button" data-card-listen hidden>${esc(L.plus.listen)}</button><button class="btn ghost" type="button" data-card-pic>${esc(L.plus.pic)}</button></div></div></section>
<section class="wrap band facts"><div><h2>${esc(M.whenT)}</h2><p>${esc(M.when[p.cat])}</p></div><div><h2>${esc(M.toxT)}</h2><p><b>${p.tox}/100.</b> ${esc(M.toxD[lv])}</p></div><div><h2>${esc(M.askT)}</h2><ul>${M.ask[p.cat].map((q) => `<li>${esc(q)}</li>`).join('')}</ul></div><div><h2>${esc(M.sayT)}</h2><p>${esc(fill(M.sayText, { m: x.m }))}</p>${bits.length ? `<h3>${esc(M.piecesT)}</h3><ul>${bits.map(([w, , m]) => `<li><b>${esc(w)}</b> — ${esc(m)}</li>`).join('')}</ul>` : ''}</div></section>
<section class="wrap band"><h2>${esc(F.related)}</h2><ul class="phrases">${rel.map((q) => phraseRow(loc, q)).join('')}</ul></section>`;
  return shell(ctx, { title: fill(F.title, { p: x.p.replace(/[.…!?]+$/, '') }), description: fill(F.description, { p: x.p.replace(/[.…!?]+$/, '') }), path: urls.phrase(loc, p), alts: alt(ctx, (l) => urls.phrase(l, p)).filter(([l]) => p[l]), body, ld: [crumbLd(ctx, items), { '@context': 'https://schema.org', '@type': 'DefinedTerm', name: x.p, description: x.m, inDefinedTermSet: `${ctx.origin}${urls.phrases(loc)}` }] });
}
function simplePage(ctx, p) {
  const { loc, L } = ctx; const [h, t] = L.pagesText[p];
  const body = `<div class="wrap narrow page-head">${crumbs([['Corporate BS', urls.home(loc)], [h, urls.page(loc, p)]])}<h1>${esc(h)}</h1><p class="prose">${esc(t)}</p></div>`;
  return shell(ctx, { title: `${h} — Corporate BS`, description: t.slice(0, 155), path: urls.page(loc, p), alts: alt(ctx, (l) => urls.page(l, p)), body });
}
export function notFound(ctx0) {
  const ctx = withPlus(ctx0);
  const { loc, L } = ctx; const N = L.nf;
  return shell(ctx, { title: N.title, description: N.body, path: `/${loc}/404/`, robots: 'noindex', body: `<div class="wrap narrow nf"><p class="nf-code">404</p><h1>${esc(N.h1)}</h1><p>${esc(N.body)}</p><p><a class="btn primary" href="${urls.home(loc)}">${esc(N.home)}</a></p></div>` });
}
export async function route(ctx0, path) {
  const ctx = withPlus(ctx0);
  const parts = path.split('/').filter(Boolean).slice(1); const [a, b] = parts;
  const out = (h) => (h ? { html: h } : { html: notFound(ctx), status: 404 });
  if (!parts.length) return out(home(ctx));
  if (parts.length === 2) return out(a === 'phrase' && BY.get(b)?.[ctx.loc] && phrasePage(ctx, BY.get(b)));
  if (parts.length !== 1) return out(null);
  if (TOOLS[a]) return out(toolPage(ctx, a));
  if (a === 'phrases') return out(phrasesIndex(ctx));
  if (PAGES.includes(a)) return out(simplePage(ctx, a));
  return out(null);
}
const pageUrls = (loc) => [urls.home(loc), urls.phrases(loc), ...Object.keys(TOOLS).map((t) => urls.tool(loc, t)), ...PAGES.map((p) => urls.page(loc, p)), ...listed(loc).map((p) => urls.phrase(loc, p))];
export function staticPaths(_d, locales) { return locales.flatMap(pageUrls); }
export const searchIndex = () => ALL.map((p) => [p.slug, p.en.p, p.ru.p]);
export function sitemapFiles(origin, locales, built) {
  const files = {}; const list = [];
  for (const loc of locales) {
    files[`sitemaps/${loc}.xml`] = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${pageUrls(loc).map((x) => `<url><loc>${origin}${x}</loc><lastmod>${built}</lastmod>${locales.filter((l) => { const s = /\/phrase\/([^/]+)/.exec(x)?.[1]; return !s || BY.get(s)[l]; }).map((l) => `<xhtml:link rel="alternate" hreflang="${l}" href="${origin}${x.replace(`/${loc}/`, `/${l}/`)}"/>`).join('')}</url>`).join('\n')}\n</urlset>`;
    list.push(`sitemaps/${loc}.xml`);
  }
  files['sitemap.xml'] = `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${list.map((f) => `<sitemap><loc>${origin}/${f}</loc></sitemap>`).join('\n')}\n</sitemapindex>`;
  return files;
}
const OG = new URL('./brand/og.png', import.meta.url);

const IMG = new URL('./brand/img/', import.meta.url);
// Phrase packs for the answer in another language, loaded only when a visitor picks it.
export const extraFiles = (locales = ['en', 'ru']) => { const out = {}; for (const l of locales) if (PHRASES[0][l]) out[`data/p-${l}.json`] = JSON.stringify(Object.fromEntries(listed(l).map((p) => [p.slug, [p[l].p, p[l].m, p[l].r]]))); try { out['og.png'] = readFileSync(new URL('./brand/og.png', import.meta.url)); } catch {} try { for (const f of readdirSync(IMG)) if (f.endsWith('.webp')) out[`img/${f}`] = readFileSync(new URL(f, IMG)); } catch {} return out; };
