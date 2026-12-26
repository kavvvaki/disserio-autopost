// Corporate BS: the office as a never-ending quarterly deck. Static pages; tools run in app/app.js.
import { NATIVE, ogLocale, isRtl, loadWords, fitTitle } from '../../tools/words.mjs';
import { themeHead, themeButton } from '../../tools/theme.mjs';
import { readFileSync, readdirSync } from 'node:fs';
import { adxBlock } from '../../tools/adx.mjs';
import { PHRASES, CATS } from './phrases.mjs';
import { REPLIES, TONES, BUZZ } from './tools.mjs';
import { addPack } from './words/pack.mjs';
import { PLUS } from './plus.mjs';
const PACKS = await loadWords(new URL('./words/i18n/', import.meta.url)); for (const l in PACKS) addPack(l, PACKS[l]);

export const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const fill = (s, v) => String(s).replace(/\{(\w+)\}/g, (m, k) => (v[k] != null ? v[k] : m));
const json = (o) => JSON.stringify(o).replace(/</g, '\\u003c');
const PAGES = ['about', 'privacy', 'terms', 'contact'];
const TOOLS = { translator: 'tr', 'job-ad-decoder': 'jobs', 'reply-generator': 'reply', 'meeting-bingo': 'bingo', 'meeting-cost': 'cost', 'kpi-generator': 'kpi', 'performance-review': 'review', interview: 'interview', crisis: 'crisis', 'meeting-stack': 'stack', 'post-generator': 'post' };
// The 2.0 texts (plus.mjs) join the site's own ones, so that every template below reads one object.
const ready = new WeakMap();
const withPlus = (ctx) => { if (!ready.has(ctx.L)) { const L = ctx.L, P = PLUS[ctx.loc]; ready.set(L, { ...L, plus: P, home: { ...L.home, toolsLead: P.kit }, tools: { ...L.tools, stack: [P.name, P.lead], post: [L.fx.li, L.fx.liLead] }, stack: { title: `${P.name} | Corporate BS`, description: P.lead }, post: { title: `${L.fx.li} | Corporate BS`, description: L.fx.liLead } }); } return { ...ctx, L: ready.get(ctx.L) }; };
const BY = new Map(PHRASES.map((p) => [p.slug, p]));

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
const MARK = '<svg class="mark" viewBox="0 0 40 40" width="36" height="36" aria-hidden="true"><rect x="2" y="6" width="36" height="26" rx="3" fill="#d35230"/><path d="M8 26l7-8 5 4 10-11" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M26 11h4v4" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/><rect x="17" y="32" width="6" height="5" fill="#d35230"/></svg>';
const toxClass = (t) => (t >= 75 ? 'tox-4' : t >= 55 ? 'tox-3' : t >= 35 ? 'tox-2' : t >= 15 ? 'tox-1' : 'tox-0');

function shell(ctx, { title, description, path, alts, body, ld = [], robots, page = '' }) {
  const { loc, L, origin, assets } = ctx; const S = L.site;
  title = fitTitle(title); const canon = `${origin}${path}`;
  const altLinks = alts ? alts.map(([l, p]) => `<link rel="alternate" hreflang="${l}" href="${origin}${p}">`).join('') + `<link rel="alternate" hreflang="x-default" href="${origin}${alts.find(([l]) => l === 'en')[1]}">` : '';
  const langs = (alts || ctx.locales.map((l) => [l, urls.home(l)])).map(([l, p]) => `<a href="${p}" hreflang="${l}" lang="${l}"${l === loc ? ' aria-current="true"' : ''}>${NATIVE[l]}</a>`).join('');
  const nav = [['translator', urls.tool(loc, 'translator')], ['tools', `${urls.home(loc)}#tools`], ['phrases', urls.phrases(loc)], ['crisis', urls.tool(loc, 'crisis')]];
  const { noname, and, safe, sample } = L.more;
  const cfg = { loc, page, plus: L.plus, slugs: Object.keys(TOOLS), ...(PACKS[loc] && (page === 'home' || Object.values(TOOLS).includes(page)) && { pack: PACKS[loc] }), L: { more: { noname, and, safe, sample }, tr: L.tr, jobs: L.jobs, rep: L.rep, bingo: L.bingo, cost: L.cost, kpi: L.kpi, review: L.review, interview: L.interview, crisis: L.crisis, fx: L.fx } };
  const sub = ['ru', 'uk', 'bg', 'sr', 'kk'].includes(loc) ? 'cyrillic' : 'latin';
  const tick = PHRASES.slice(0, 24).map((p, i) => { const up = (p.tox * 7 + i * 13) % 5 !== 0; return `<span>${esc(p[loc].p.replace(/[.…!?]+$/, '').toUpperCase().slice(0, 34))} <b class="${up ? 'up' : 'dn'}">${up ? '▲' : '▼'} ${((p.tox * 37 + i * 11) % 97 / 10 + 0.3).toFixed(1)}%</b></span>`; }).join('');
  return `<!doctype html>
<html lang="${loc}"${isRtl(loc) ? ' dir="rtl"' : ''} data-theme="dark">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="robots" content="${robots || 'index,follow,max-image-preview:large'}">
<link rel="canonical" href="${canon}">${altLinks}
<meta property="og:type" content="website"><meta property="og:site_name" content="Corporate BS"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${canon}"><meta property="og:locale" content="${ogLocale(loc)}"><meta property="og:image" content="${origin}/og.png"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#0b1533">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preload" href="/assets/fonts/unbounded-${sub}-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
${themeHead('cbs.theme')}<link rel="stylesheet" href="${assets['site.css']}">
${ctx.adsense ? `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ctx.adsense}" crossorigin="anonymous"></script>` : ''}
${ld.map((j) => `<script type="application/ld+json">${json(j)}</script>`).join('')}
</head>
<body>
<a class="skip" href="#main">${esc(S.skip)}</a>
<header class="top"><div class="wrap top-in">
<a class="logo" href="${urls.home(loc)}">${MARK}<span><b>Corporate BS</b><small>${esc(S.tagline)}</small></span></a>
<nav class="nav" aria-label="main">${nav.map(([k, h]) => `<a href="${h}"${path === h ? ' aria-current="page"' : ''}>${esc(S.nav[k])}</a>`).join('')}</nav>
${themeButton(loc, 'th')}<details class="lang"><summary aria-label="${esc(S.lang)}">${loc.toUpperCase()}</summary><div class="lang-menu">${langs}</div></details>
</div>
<div class="ticker" aria-label="${esc(S.ticker)}"><div class="ticker-in">${tick}${tick}</div></div></header>
<main id="main">
${body}
</main>
${adxBlock(ctx.adsterra, loc)}
<footer class="foot"><div class="wrap foot-in">
<div><a class="logo" href="${urls.home(loc)}">${MARK}<span><b>Corporate BS</b></span></a><p>${esc(S.footer)}</p></div>
<nav aria-label="tools">${Object.entries(TOOLS).map(([slug, k]) => `<a href="${urls.tool(loc, slug)}">${esc(L.tools[k][0])}</a>`).join('')}</nav>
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
const toolCard = (loc, L, slug, i) => { const k = TOOLS[slug]; return `<li><a class="tool-card c${i % 4}" href="${urls.tool(loc, slug)}">${pic(slug, 'tool-ph')}${icon(k, 30)}<b>${esc(L.tools[k][0])}</b><span>${esc(L.tools[k][1])}</span></a></li>`; };
const phraseRow = (loc, p) => `<li><a class="phrase ${toxClass(p.tox)}" href="${urls.phrase(loc, p)}"><q>${esc(p[loc].p)}</q><span>${esc(p[loc].m)}</span><i style="--t:${p.tox}%" aria-hidden="true"></i></a></li>`;
// The translator widget: on the home page and on its own page.
const translator = (L, big, loc) => { const T = L.tr, P = L.plus, ex = !big && BY.get('we-are-a-family'); const x = ex?.[loc]; return `<div class="tr-box${big ? ' big' : ''}" data-translator>
<label class="tr-in"><span>${esc(T.in)}</span><textarea rows="${big ? 5 : 4}" placeholder="${esc(T.ph)}" data-tr-text>${x ? esc(x.p) : ''}</textarea></label>
<div class="tr-row"><button class="btn primary" type="button" data-tr-go>${esc(T.go)}</button><button class="btn ghost" type="button" data-tr-example>${esc(T.examples)}</button></div>
<div class="tr-out" data-tr-out${x ? '' : ' hidden'}><p class="tr-label">${esc(T.out)}</p><p class="tr-meaning" data-tr-meaning>${x ? esc(x.m) : ''}</p>
<div class="meters"><div class="meter"><span>${esc(T.tox)}</span><b data-tr-tox>${ex ? ex.tox : 0}</b><i><em data-tr-toxbar${ex ? ` style="width:${ex.tox}%"` : ''}></em></i><small data-tr-level>${ex ? esc(T.levels[Math.min(4, Math.floor(ex.tox / 20))]) : ''}</small></div><div class="meter"><span>${esc(T.bs)}</span><b data-tr-bs>${ex ? 100 : 0}</b><i><em data-tr-bsbar${ex ? ' style="width:100%"' : ''}></em></i></div></div>
<div class="sticky"><p class="tr-label">${esc(T.reply)}</p><p data-tr-reply>${x ? esc(x.r) : ''}</p><button class="btn small" type="button" data-tr-copy>${esc(T.copy)}</button></div>
<div class="tr-row"><button class="btn ghost small" type="button" data-tr-listen hidden>${esc(P.listen)}</button><button class="btn ghost small" type="button" data-tr-link>${esc(P.link)}</button><button class="btn ghost small" type="button" data-tr-pic>${esc(P.pic)}</button></div>
<div data-tr-found></div></div></div>`; };
// A chart that only goes up: the house style of every slide here.
const upChart = () => { const pts = [8, 12, 10, 18, 16, 27, 31, 29, 44, 52, 61, 88]; const d = pts.map((v, i) => `${i ? 'L' : 'M'}${20 + i * 30},${190 - v * 1.8}`).join(' '); return `<svg class="up-chart" viewBox="0 0 380 210" aria-hidden="true"><g stroke="rgba(255,255,255,.12)">${[40, 80, 120, 160].map((y) => `<line x1="20" x2="370" y1="${y}" y2="${y}"/>`).join('')}</g>${pts.map((v, i) => `<rect x="${12 + i * 30}" y="${190 - v * 1.8}" width="16" height="${v * 1.8}" rx="2" fill="${i === pts.length - 1 ? '#21a366' : 'rgba(255,255,255,.14)'}"/>`).join('')}<path d="${d}" fill="none" stroke="#ffd84d" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" class="up-line"/><circle cx="${20 + 11 * 30}" cy="${190 - 88 * 1.8}" r="7" fill="#ffd84d" class="up-dot"/></svg>`; };

const ladder = (L) => `<div class="ladder" data-ladder><div><small>${esc(L.plus.pos)}</small><b data-rank>${esc(L.plus.ranks[0])}</b></div><ol>${L.plus.ranks.map((x, i) => `<li${i ? '' : ' class="on"'}><i></i><span>${esc(x)}</span></li>`).join('')}</ol><p>${esc(L.plus.tip)}</p></div>`;
const postForm = (L) => `<div class="li-form" data-li><input maxlength="80" placeholder="${esc(L.fx.liPh)}" aria-label="${esc(L.fx.liPh)}" data-li-in><button class="btn primary" type="button" data-li-go>${esc(L.fx.liGo)}</button></div>`;
const postCard = (L) => `<article class="li-post" data-li-post hidden><header><span class="li-ava" aria-hidden="true"></span><div><b>${esc(L.more.you)}</b><small>${esc(L.more.now)}</small></div></header><p data-li-text></p><footer><span data-li-likes>0</span> 👍 ❤️ 👏<small class="li-demo">${esc(L.fx.liDemo)}</small><button class="btn small ghost" type="button" data-li-copy>${esc(L.fx.liCopy)}</button></footer></article>`;

function home(ctx) {
  const { loc, L } = ctx; const H = L.home;
  const top = ['we-are-a-family', 'lets-circle-back', 'per-my-last-email', 'exposure', 'quick-sync', 'rockstar', 'synergy', 'pizza-party'].map((s) => phraseRow(loc, BY.get(s))).join('');
  const body = `<section class="deck"><div class="wrap deck-in">
<div class="slide hero-slide" data-deck><p class="slide-bar">${esc(H.slide)}<span><b data-deck-n>1</b> / 87</span></p><div class="deck-face" data-deck-face><figure class="stock">${pic('standup', '', 1280, 800, true)}<figcaption>${esc(L.fx.stock)}</figcaption></figure><h1>${esc(H.h1)}</h1><p class="lead">${esc(H.lead)}</p>${upChart()}<span class="note n1" aria-hidden="true">${esc(L.more.engagement)}</span><span class="note n2" aria-hidden="true">${esc(L.more.team)}</span></div><button class="btn small deck-next" type="button" data-deck-next>${esc(L.plus.next)} →</button></div>
${translator(L, false, loc)}
</div></section>
<section class="wrap band" id="tools"><h2>${esc(H.tools)}</h2><p class="sub">${esc(H.toolsLead)}</p>${ladder(L)}<ul class="tools">${Object.keys(TOOLS).filter((t) => t !== 'translator').map((t, i) => toolCard(loc, L, t, i)).join('')}</ul></section>
<section class="wrap band li-sec"><div class="li-copy"><h2>${esc(L.fx.li)}</h2><p class="sub">${esc(L.fx.liLead)}</p>${postForm(L)}</div>${postCard(L)}</section>
<section class="wrap band culture"><h2>${esc(L.fx.culture)}</h2><p class="sub">${esc(L.fx.cultureLead)}</p><ul class="culture-grid">${Object.entries(L.fx.caps).map(([k, c]) => `<li><figure>${pic(k)}<figcaption>${esc(c)}</figcaption></figure></li>`).join('')}</ul></section>
<section class="wrap band"><h2>${esc(H.popular)}</h2><ul class="phrases">${top}</ul><p><a class="btn ghost" href="${urls.phrases(loc)}">${esc(L.site.nav.phrases)} →</a></p></section>
<section class="wrap band"><div class="crisis-card" data-crisis><p class="slide-bar">${esc(H.crisis)}<span data-crisis-date></span></p><p class="crisis-text" data-crisis-text>…</p><a class="btn small" href="${urls.tool(loc, 'crisis')}">${esc(L.crisis.share)}</a></div></section>`;
  return shell(ctx, { title: H.title, description: H.description, path: urls.home(loc), alts: alt(ctx, urls.home), body, page: 'home', ld: [{ '@context': 'https://schema.org', '@type': 'WebSite', name: 'Corporate BS', url: `${ctx.origin}${urls.home(loc)}`, inLanguage: loc }] });
}

// Each tool page: header slide, the tool's own markup, then the other tools.
function toolPage(ctx, slug) {
  const { loc, L } = ctx; const k = TOOLS[slug]; const [name, blurb] = L.tools[k];
  const meta = { tr: L.tr, jobs: L.jobs, reply: L.rep, bingo: L.bingo, cost: L.cost, kpi: L.kpi, review: L.review, interview: L.interview, crisis: L.crisis, stack: L.stack, post: L.post }[k];
  const items = [['Corporate BS', urls.home(loc)], [name, urls.tool(loc, slug)]];
  const R = REPLIES[loc];
  const ui = {
    tr: translator(L, true, loc),
    jobs: `<div class="tool-ui" data-jobs><textarea rows="9" placeholder="${esc(L.jobs.ph)}" data-jobs-text></textarea><button class="btn primary" type="button" data-jobs-go>${esc(L.jobs.go)}</button><div data-jobs-out hidden><div class="meters"><div class="meter"><span>${esc(L.jobs.score)}</span><b data-jobs-tox>0</b><i><em data-jobs-bar></em></i></div><div class="meter"><span>${esc(L.jobs.jobs)}</span><b data-jobs-n>1</b></div></div><div class="marked" data-jobs-marked></div><h3>${esc(L.jobs.flags)}</h3><ul class="flags" data-jobs-flags></ul><div class="sticky"><p class="tr-label">${esc(L.jobs.advice)}</p><ul>${L.jobs.ask.map((a) => `<li>${esc(a)}</li>`).join('')}</ul></div></div></div>`,
    reply: `<div class="tool-ui" data-reply><label class="sel"><span>${esc(L.rep.situation)}</span><select data-rep-sit>${R.map((r, i) => `<option value="${i}">${esc(r.t)}</option>`).join('')}</select></label><fieldset class="seg"><legend>${esc(L.rep.tone)}</legend>${TONES[loc].map((t, i) => `<label><input type="radio" name="tone" value="${i}"${i ? '' : ' checked'}><span>${esc(t)}</span></label>`).join('')}</fieldset><div class="email" data-rep-out><p class="email-head">${esc(L.more.to)}: <b>${esc(L.more.boss)}</b></p><p data-rep-text>${esc(R[0].a[0])}</p></div><div class="tr-row"><button class="btn primary" type="button" data-rep-copy>${esc(L.rep.copy)}</button></div><p class="note-small">${esc(L.rep.warn)}</p></div>`,
    bingo: `<div class="tool-ui" data-bingo><div class="bingo" data-bingo-grid></div><div class="tr-row"><button class="btn primary" type="button" data-bingo-new>${esc(L.bingo.go)}</button><button class="btn ghost" type="button" data-bingo-link>${esc(L.plus.link)}</button><button class="btn ghost" type="button" data-bingo-print>${esc(L.plus.print)}</button></div><p class="bingo-win" data-bingo-win hidden>${esc(L.bingo.win)}</p></div>`,
    cost: `<div class="tool-ui cost" data-cost><div class="cost-grid"><label class="sel"><span>${esc(L.cost.people)}</span><input type="number" min="1" max="500" value="8" data-cost-p></label><label class="sel"><span>${esc(L.cost.salary)}</span><input type="number" min="1000" step="1000" value="${loc === 'ru' ? 1800000 : 75000}" data-cost-s></label></div><p class="cost-money" data-cost-out>0</p><p class="cost-per" data-cost-per></p><div class="tr-row"><button class="btn primary" type="button" data-cost-go>${esc(L.cost.start)}</button></div><p class="tr-label">${esc(L.cost.could)}</p><ul class="cost-things" data-cost-things></ul><p class="note-small">${esc(L.cost.note)}</p></div>`,
    kpi: `<div class="tool-ui" data-kpi><div class="tr-row"><button class="btn primary" type="button" data-kpi-go>${esc(L.kpi.go)}</button></div><div class="slide kpi-slide"><p class="slide-bar">${esc(L.kpi.quarter)}<span>Q${1 + (new Date().getMonth() / 3 | 0)}</span></p><ol class="kpis" data-kpi-list></ol></div></div>`,
    review: `<div class="tool-ui" data-review><label class="sel"><span>${esc(L.review.name)}</span><input maxlength="40" data-review-name value="${esc(L.more.name)}"></label><div class="tr-row"><button class="btn primary" type="button" data-review-go>${esc(L.review.go)}</button></div><div class="email" data-review-out hidden><p class="email-head">${esc(L.review.rating)}: <b data-review-rating></b></p><p data-review-text></p></div></div>`,
    interview: `<div class="tool-ui" data-interview><div class="iv" data-iv><button class="btn primary" type="button" data-iv-start>${esc(L.interview.start)}</button></div></div>`,
    crisis: `<div class="crisis-card big" data-crisis><p class="slide-bar">${esc(L.crisis.date)}<span data-crisis-date></span></p><p class="crisis-text" data-crisis-text>…</p><div class="tr-row"><button class="btn primary" type="button" data-crisis-share>${esc(L.crisis.share)}</button></div><p class="note-small">${esc(L.crisis.tomorrow)}</p></div>`,
    stack: `<div class="tool-ui st" data-stack><div class="st-board"><div class="st-days" data-st-days aria-hidden="true"></div><canvas data-st-c width="400" height="640" tabindex="0" role="img" aria-label="${esc(L.plus.name)}"></canvas><div class="st-over" data-st-over><p data-st-msg>${esc(L.plus.lead)}</p><button class="btn primary" type="button" data-st-go>${esc(L.cost.start)}</button></div></div><div class="st-side"><div class="st-num"><small>${esc(L.plus.won)}</small><b data-st-n aria-live="polite">0</b></div><div class="st-num"><small>${esc(L.plus.best)}</small><b data-st-best>0</b></div><p class="st-now" data-st-now></p><div class="st-pad" aria-hidden="true"><button type="button" class="btn" data-k="l" tabindex="-1">←</button><button type="button" class="btn" data-k="u" tabindex="-1">⟳</button><button type="button" class="btn" data-k="r" tabindex="-1">→</button><button type="button" class="btn" data-k="d" tabindex="-1">⤓</button></div><p class="note-small">${esc(L.plus.keys)}</p></div></div>`,
    post: `<div class="tool-ui">${postForm(L)}${postCard(L)}</div>`,
  }[k];
  const body = `<div class="wrap page-head tool-head"><div>${crumbs(items)}<h1>${esc(k === 'tr' ? L.tr.h1 : k === 'crisis' ? L.crisis.h1 : name)}</h1><p class="lead">${esc(blurb)}</p></div><figure class="stock">${pic(slug, '', 960, 800, true)}<figcaption>${esc(L.fx.stock)}</figcaption></figure></div>
<section class="wrap tool-wrap" data-tool="${k}">${ui}</section>
${L.more.how[k] ? `<section class="wrap band"><h2>${esc(L.more.howT)}</h2><ol class="how">${L.more.how[k].map((x) => `<li>${esc(x)}</li>`).join('')}</ol></section>` : ''}
<section class="wrap band"><h2>${esc(L.home.tools)}</h2><ul class="tools">${Object.keys(TOOLS).filter((t) => t !== slug).map((t, i) => toolCard(loc, L, t, i)).join('')}</ul></section>`;
  return shell(ctx, { title: meta.title, description: meta.description, path: urls.tool(loc, slug), alts: alt(ctx, (l) => urls.tool(l, slug)), body, page: k, ld: [crumbLd(ctx, items), { '@context': 'https://schema.org', '@type': 'WebApplication', name, applicationCategory: 'EntertainmentApplication', operatingSystem: 'Any', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' }, url: `${ctx.origin}${urls.tool(loc, slug)}` }] });
}

function phrasesIndex(ctx) {
  const { loc, L } = ctx; const F = L.phr;
  const body = `<div class="wrap page-head">${crumbs([['Corporate BS', urls.home(loc)], [F.h1, urls.phrases(loc)]])}<h1>${esc(F.h1)}</h1><p class="lead">${esc(fill(F.lead, { n: PHRASES.length }))}</p><nav class="cats">${Object.entries(CATS).map(([k, v]) => `<a href="#${k}">${esc(v[loc])}</a>`).join('')}</nav></div>
${Object.entries(CATS).map(([k, v]) => `<section class="wrap band" id="${k}"><h2>${esc(v[loc])}</h2><ul class="phrases">${PHRASES.filter((p) => p.cat === k).map((p) => phraseRow(loc, p)).join('')}</ul></section>`).join('')}`;
  return shell(ctx, { title: F.idx, description: F.idxD, path: urls.phrases(loc), alts: alt(ctx, urls.phrases), body });
}
function phrasePage(ctx, p) {
  const { loc, L } = ctx; const F = L.phr; const x = p[loc]; const items = [['Corporate BS', urls.home(loc)], [F.h1, urls.phrases(loc)], [x.p, urls.phrase(loc, p)]];
  const rel = PHRASES.filter((q) => q.cat === p.cat && q !== p).slice(0, 6);
  const lv = Math.min(4, Math.floor(p.tox / 20)), level = L.tr.levels[lv], M = L.more, low = x.p.toLowerCase(), bits = BUZZ[loc].filter(([w]) => low.includes(w.toLowerCase())).map(([w, n, m]) => [(low.split(/[\s.,!?…«»“”"]+/).find((q) => q.includes(w.toLowerCase())) || w), n, m]);
  const body = `<div class="wrap page-head">${crumbs(items)}</div>
<section class="wrap phrase-page"><div class="slide quote-slide"><p class="slide-bar">${esc(CATS[p.cat][loc])}<span>${esc(F.tox)}: ${p.tox}%</span></p><h1><q>${esc(x.p)}</q></h1>
<div class="meters"><div class="meter"><span>${esc(F.tox)}</span><b>${p.tox}</b><i><em style="width:${p.tox}%"></em></i><small>${esc(level)}</small></div></div></div>
<div class="phrase-body"><h2>${esc(F.means)}</h2><p class="meaning">${esc(x.m)}</p><div class="sticky"><p class="tr-label">${esc(F.reply)}</p><p>${esc(x.r)}</p></div>
<div class="tr-row" data-card data-say="${esc(x.p)}" data-mean="${esc(x.m)}" data-tox="${p.tox}"><a class="btn primary" href="${urls.tool(loc, 'translator')}">${esc(L.tools.tr[0])} →</a><button class="btn ghost" type="button" data-card-listen hidden>${esc(L.plus.listen)}</button><button class="btn ghost" type="button" data-card-pic>${esc(L.plus.pic)}</button></div></div></section>
<section class="wrap band facts"><div><h2>${esc(M.whenT)}</h2><p>${esc(M.when[p.cat])}</p></div><div><h2>${esc(M.toxT)}</h2><p><b>${p.tox}/100.</b> ${esc(M.toxD[lv])}</p></div><div><h2>${esc(M.askT)}</h2><ul>${M.ask[p.cat].map((q) => `<li>${esc(q)}</li>`).join('')}</ul></div><div><h2>${esc(M.sayT)}</h2><p>${esc(fill(M.sayText, { m: x.m }))}</p>${bits.length ? `<h3>${esc(M.piecesT)}</h3><ul>${bits.map(([w, , m]) => `<li><b>${esc(w)}</b> — ${esc(m)}</li>`).join('')}</ul>` : ''}</div></section>
<section class="wrap band"><h2>${esc(F.related)}</h2><ul class="phrases">${rel.map((q) => phraseRow(loc, q)).join('')}</ul></section>`;
  return shell(ctx, { title: fill(F.title, { p: x.p.replace(/[.…!?]+$/, '') }), description: fill(F.description, { p: x.p.replace(/[.…!?]+$/, '') }), path: urls.phrase(loc, p), alts: alt(ctx, (l) => urls.phrase(l, p)), body, ld: [crumbLd(ctx, items), { '@context': 'https://schema.org', '@type': 'DefinedTerm', name: x.p, description: x.m, inDefinedTermSet: `${ctx.origin}${urls.phrases(loc)}` }] });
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
  if (parts.length === 2) return out(a === 'phrase' && BY.has(b) && phrasePage(ctx, BY.get(b)));
  if (parts.length !== 1) return out(null);
  if (TOOLS[a]) return out(toolPage(ctx, a));
  if (a === 'phrases') return out(phrasesIndex(ctx));
  if (PAGES.includes(a)) return out(simplePage(ctx, a));
  return out(null);
}
const pageUrls = (loc) => [urls.home(loc), urls.phrases(loc), ...Object.keys(TOOLS).map((t) => urls.tool(loc, t)), ...PAGES.map((p) => urls.page(loc, p)), ...PHRASES.map((p) => urls.phrase(loc, p))];
export function staticPaths(_d, locales) { return locales.flatMap(pageUrls); }
export const searchIndex = () => PHRASES.map((p) => [p.slug, p.en.p, p.ru.p]);
export function sitemapFiles(origin, locales, built) {
  const files = {}; const list = [];
  for (const loc of locales) {
    files[`sitemaps/${loc}.xml`] = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${pageUrls(loc).map((x) => `<url><loc>${origin}${x}</loc><lastmod>${built}</lastmod>${locales.map((l) => `<xhtml:link rel="alternate" hreflang="${l}" href="${origin}${x.replace(`/${loc}/`, `/${l}/`)}"/>`).join('')}</url>`).join('\n')}\n</urlset>`;
    list.push(`sitemaps/${loc}.xml`);
  }
  files['sitemap.xml'] = `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${list.map((f) => `<sitemap><loc>${origin}/${f}</loc></sitemap>`).join('\n')}\n</sitemapindex>`;
  return files;
}
const OG = new URL('./brand/og.png', import.meta.url);

const IMG = new URL('./brand/img/', import.meta.url);
export const extraFiles = () => { const out = {}; try { out['og.png'] = readFileSync(new URL('./brand/og.png', import.meta.url)); } catch {} try { for (const f of readdirSync(IMG)) if (f.endsWith('.webp')) out[`img/${f}`] = readFileSync(new URL(f, IMG)); } catch {} return out; };
