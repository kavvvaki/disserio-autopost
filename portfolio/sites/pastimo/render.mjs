// PASTIMO: find a hobby you'll keep. Design by the owner (25.12.2026): light, violet and peach, Manrope, 3D hero art,
// category pills with 3D icons, photo cards. Static pages; the match, filters, plan progress and "my hobbies" in app/app.js.
// Data: data/hobbies.json (facts: start cost, hours, place, company, what you use, days to a first result) and
// i18n/hob/<loc>.json (names, descriptions, kits, plans). Costs are our estimates in US dollars.
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { adxBlock } from '../../tools/adx.mjs';
import { popOnly } from '../../tools/siteads.mjs';

export const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const fill = (s, v) => String(s).replace(/\{(\w+)\}/g, (m, k) => (v[k] != null ? v[k] : m));
const json = (o) => JSON.stringify(o).replace(/</g, '\\u003c');
export const HOB = JSON.parse(readFileSync(new URL('./data/hobbies.json', import.meta.url), 'utf8'));
export const CATS = ['games', 'art', 'craft', 'sport', 'music', 'learn', 'cooking', 'travel', 'nature', 'tech', 'collect'];
const BY = new Map(HOB.map((h) => [h.s, h]));
const PAGES = ['about', 'privacy', 'terms', 'contact'];
const IMG = fileURLToPath(new URL('./brand/img/', import.meta.url));
const CRED = existsSync(join(IMG, 'h/credits.json')) ? JSON.parse(readFileSync(join(IMG, 'h/credits.json'), 'utf8')) : {};
const hasPhoto = (s) => existsSync(join(IMG, `h/${s}.webp`));
// popularity: the order of the dataset (most searched first)
const POP = new Map(HOB.map((h, i) => [h.s, i]));
const RTL = new Set(['ar', 'he', 'fa']);

export const urls = {
  home: (l) => `/${l}/`, match: (l) => `/${l}/match/`, list: (l) => `/${l}/hobbies/`, cat: (l, c) => `/${l}/category/${c}/`, hobby: (l, s) => `/${l}/hobby/${s}/`,
  cheap: (l) => `/${l}/under-10/`, my: (l) => `/${l}/my/`, page: (l, p) => `/${l}/${p}/`,
};
const usd = (v, loc) => { try { return new Intl.NumberFormat(loc, { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(v); } catch { return `$${v}`; } };
const cost = (L, v, loc) => (v ? usd(v, loc) : L.card.free);
const daysTxt = (L, d) => L.days[String(d)] || L.days['30'];
const total = (h) => h.kit.reduce((a, b) => a + b, 0);

const ICO = {
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>', globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>', arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>', play: '<path d="M8 5l11 7-11 7z" fill="currentColor"/>',
  bolt: '<path d="M13 2L4 14h7l-1 8 9-12h-7z" fill="currentColor"/>', down: '<path d="M6 9l6 6 6-6"/>', heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', coin: '<circle cx="12" cy="12" r="9"/><path d="M14.5 9c-.6-.9-1.5-1.3-2.5-1.3-1.6 0-2.7.8-2.7 2s1.1 1.7 2.7 2c1.6.3 2.7.9 2.7 2.1s-1.1 2-2.7 2c-1.1 0-2-.5-2.6-1.3M12 6v1.7M12 16.3V18"/>',
  star: '<path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.5 6.7 19.4l1.2-6L3.4 9.3l6-.7z"/>', check: '<path d="M5 12l5 5 9-11"/>', menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  pin: '<path d="M12 21s-6-5.3-6-11a6 6 0 0 1 12 0c0 5.7-6 11-6 11z"/><circle cx="12" cy="10" r="2.2"/>', users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c1-3.5 3.5-5 6.5-5s5.5 1.5 6.5 5"/><circle cx="17" cy="9" r="2.8"/><path d="M16 14.5c2.6 0 4.5 1.4 5.5 4.5"/>',
  hand: '<path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V12M11 11V4.5a1.5 1.5 0 0 1 3 0V12M14 11V6a1.5 1.5 0 0 1 3 0v8c0 4-2.5 7-6.5 7-3 0-4.5-1.5-6-4l-1.8-3a1.5 1.5 0 0 1 2.5-1.6L8 15"/>',
  share: '<circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="M8.2 11l7.6-4.5M8.2 13l7.6 4.5"/>',
};
const ico = (k, s = 20) => `<svg class="i i-${k}" viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICO[k]}</svg>`;
const LOGO = '<svg class="mark" viewBox="0 0 64 64" width="44" height="44" aria-hidden="true"><defs><linearGradient id="lg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FF4FA3"/><stop offset=".5" stop-color="#7B3FF2"/><stop offset="1" stop-color="#4A3AFF"/></linearGradient></defs><path d="M14 58V14a8 8 0 0 1 8-8h14a18 18 0 0 1 0 36H28v8a8 8 0 0 1-14 8z" fill="url(#lg)"/><circle cx="35" cy="24" r="7" fill="#fff"/></svg>';
const catIcon = (c, s = 44) => `<img class="ci" src="/img/cat/${c}.webp" alt="" width="${s}" height="${s}" loading="lazy" decoding="async">`;
// A checked Commons photo when there is one; otherwise the hobby's own 3D icon on a soft gradient (Fluent Emoji, MIT).
const hasEmo = (s) => existsSync(join(IMG, `e/${s}.webp`));
const GRAD = ['#EDE7FF,#FFE4CF', '#E3F4FF,#EDE7FF', '#FFE9F2,#FFF1DC', '#E5F8EF,#E3F4FF', '#FFF1DC,#FFE1E6', '#E8E4FF,#DDF5F2'];
const photo = (h, cls = '', eager = false) => (hasPhoto(h.s) ? `<img class="ph ${cls}" src="/img/h/${h.s}.webp" alt="" width="720" height="480" decoding="async"${eager ? ' fetchpriority="high"' : ' loading="lazy"'}>` : `<span class="ph ph-ico ${cls}" style="--g:linear-gradient(135deg,${GRAD[POP.get(h.s) % GRAD.length]})"><img src="/img/${hasEmo(h.s) ? `e/${h.s}` : `cat/${h.c}`}.webp" alt="" width="256" height="256" loading="lazy" decoding="async"></span>`);
const N = (L, h) => L.hob[h.s]?.n || h.s;

// ——— page shell ———
function shell(ctx, { title, description, path, alt, body, ld = [], page = '', robots }) {
  const { loc, L, origin, assets } = ctx; const S = L.site;
  const altP = alt || ((l) => path.replace(`/${loc}/`, `/${l}/`));
  const links = ctx.locales.map((l) => `<link rel="alternate" hreflang="${l}" href="${origin}${altP(l)}">`).join('') + `<link rel="alternate" hreflang="x-default" href="${origin}${altP('en')}">`;
  const langs = ctx.locales.map((l) => `<a href="${altP(l)}" hreflang="${l}" lang="${l}"${l === loc ? ' aria-current="true"' : ''}>${esc(NAMES[l] || l)}</a>`).join('');
  const nav = [['home', urls.home(loc)], ['top', urls.list(loc)], ['match', urls.match(loc)], ['cheap', urls.cheap(loc)]];
  const conf = { loc, page, m: L.match, card: L.card, days: L.days, list: L.list, hobby: { add: L.hobby.add, added: L.hobby.added, steps: L.hobby.steps }, my: L.my, hob: page === 'match' || page === 'my' || page === 'home' ? Object.fromEntries(HOB.map((h) => [h.s, page === 'home' ? { n: N(L, h), d: L.hob[h.s]?.d || '' } : { n: N(L, h) }])) : null, url: { hobby: `/${loc}/hobby/`, match: urls.match(loc) } };
  const ad = /^(match|my|page)$/.test(page) ? popOnly(ctx.adsterra, loc, path) : adxBlock(ctx.adsterra, loc);
  return `<!doctype html>
<html lang="${loc}" dir="${RTL.has(loc) ? 'rtl' : 'ltr'}">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="yandex-verification" content="455663ab5b0a2ae9">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="robots" content="${robots || 'index,follow,max-image-preview:large'}">
<link rel="canonical" href="${origin}${path}">${links}
<meta property="og:type" content="website"><meta property="og:site_name" content="Pastimo"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${origin}${path}"><meta property="og:image" content="${origin}/img/og.jpg"><meta property="og:locale" content="${esc(L.meta.og || loc)}">
<meta name="theme-color" content="#7B3FF2"><link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preload" href="/assets/fonts/manrope-${['ru', 'uk', 'kk', 'bg', 'sr'].includes(loc) ? 'cyrillic' : 'latin'}-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${assets['site.css']}">
${ld.map((j) => `<script type="application/ld+json">${json(j)}</script>`).join('')}
</head>
<body class="p-${page}">
<a class="skip" href="#main">${esc(S.skip)}</a>
<header class="top"><div class="wrap top-in">
<a class="logo" href="${urls.home(loc)}" aria-label="Pastimo">${LOGO}<b>Pastimo</b></a>
<nav class="nav" aria-label="${esc(S.menu)}">${nav.slice(0, 1).map(([k, h]) => `<a href="${h}"${path === h ? ' aria-current="page"' : ''}>${esc(S.nav[k])}</a>`).join('')}
<details class="dd"><summary>${esc(S.nav.cats)}${ico('down', 16)}</summary><div class="dd-m">${CATS.map((c) => `<a href="${urls.cat(loc, c)}">${catIcon(c, 28)}<span>${esc(L.cats[c])}</span></a>`).join('')}</div></details>
${nav.slice(1).map(([k, h]) => `<a href="${h}"${path === h ? ' aria-current="page"' : ''}>${esc(S.nav[k])}</a>`).join('')}</nav>
<form class="search" role="search" action="${urls.list(loc)}" data-search><span>${ico('search', 18)}</span><input name="q" type="search" placeholder="${esc(S.search)}" aria-label="${esc(S.search)}" autocomplete="off" list="hob-names"><datalist id="hob-names">${HOB.map((h) => `<option value="${esc(N(L, h))}">`).join('')}</datalist><button aria-label="${esc(S.search)}">${ico('search', 18)}</button></form>
<details class="lang"><summary aria-label="${esc(S.lang)}">${ico('globe', 18)}<b>${loc.toUpperCase()}</b>${ico('down', 14)}</summary><div class="lang-m">${langs}</div></details>
<a class="me" href="${urls.my(loc)}" aria-label="${esc(S.my)}" title="${esc(S.my)}">${ico('user', 20)}<i data-mycount hidden></i></a>
</div></header>
<main id="main">${body}</main>
${ad}
<footer class="foot"><div class="wrap foot-in"><div><a class="logo" href="${urls.home(loc)}">${LOGO}<b>Pastimo</b></a><p>${esc(S.tagline)}. ${esc(S.foot.note)}</p></div>
<nav>${CATS.slice(0, 6).map((c) => `<a href="${urls.cat(loc, c)}">${esc(L.cats[c])}</a>`).join('')}</nav>
<nav>${CATS.slice(6).map((c) => `<a href="${urls.cat(loc, c)}">${esc(L.cats[c])}</a>`).join('')}<a href="${urls.cheap(loc)}">${esc(S.nav.cheap)}</a></nav>
<nav>${PAGES.map((p) => `<a href="${urls.page(loc, p)}">${esc(S.foot[p])}</a>`).join('')}<a href="https://disserio.com/">${esc(S.foot.part)}</a></nav></div></footer>
<nav class="tabbar" aria-label="${esc(S.menu)}"><a href="${urls.home(loc)}"${page === 'home' ? ' aria-current="page"' : ''}>${ico('star')}<span>${esc(S.nav.home)}</span></a><a href="${urls.list(loc)}"${page === 'list' ? ' aria-current="page"' : ''}>${ico('search')}<span>${esc(S.nav.top)}</span></a><a href="${urls.match(loc)}" class="tb-go"${page === 'match' ? ' aria-current="page"' : ''}>${ico('bolt')}<span>${esc(S.nav.match)}</span></a><a href="${urls.cheap(loc)}"${page === 'cheap' ? ' aria-current="page"' : ''}>${ico('coin')}<span>${esc(S.nav.cheap)}</span></a><a href="${urls.my(loc)}"${page === 'my' ? ' aria-current="page"' : ''}>${ico('heart')}<span>${esc(S.my)}</span></a></nav>
<script>window.PT=${json(conf)}</script><script type="module" src="${assets['app.js']}"></script>
</body></html>`;
}
const NAMES = { en: 'English', ru: 'Русский', es: 'Español', de: 'Deutsch', fr: 'Français', pt: 'Português', it: 'Italiano', nl: 'Nederlands', pl: 'Polski', tr: 'Türkçe', uk: 'Українська', kk: 'Қазақша', vi: 'Tiếng Việt', id: 'Bahasa Indonesia', zh: '中文', ja: '日本語', ko: '한국어', ar: 'العربية', hi: 'हिन्दी', th: 'ไทย', cs: 'Čeština', sv: 'Svenska', he: 'עברית', fa: 'فارسی', ro: 'Română', hu: 'Magyar', el: 'Ελληνικά', fi: 'Suomi', da: 'Dansk', nb: 'Norsk', sk: 'Slovenčina', hr: 'Hrvatski', sr: 'Српски', bg: 'Български', ms: 'Bahasa Melayu', lt: 'Lietuvių', lv: 'Latviešu', et: 'Eesti', bn: 'বাংলা', sw: 'Kiswahili' };

// ——— pieces ———
const card = (ctx, h, { top = false, big = false } = {}) => { const { loc, L } = ctx;
  return `<a class="hc${big ? ' big' : ''}" href="${urls.hobby(loc, h.s)}" data-tilt>${photo(h)}${top ? `<em class="hc-top">${ico('bolt', 14)}${esc(L.card.top)}</em>` : ''}<span class="hc-b"><b>${esc(N(L, h))}</b><small>${esc(L.hob[h.s]?.d || '')}</small></span><i class="hc-go">${ico('arrow', 18)}</i></a>`; };
const row = (ctx, h) => { const { loc, L } = ctx; const C = L.card;
  return `<li class="hr" data-s="${h.s}" data-c="${h.c}" data-min="${h.min}" data-ok="${h.ok}" data-pl="${h.pl}" data-so="${h.so}" data-mo="${h.mo}" data-days="${h.days}" data-lvl="${h.lvl}" data-pop="${POP.get(h.s)}" data-n="${esc(N(L, h).toLowerCase())}">
<a href="${urls.hobby(loc, h.s)}" class="hr-a">${photo(h)}<span class="hr-b"><small>${catIcon(h.c, 22)}${esc(L.cats[h.c])}</small><b>${esc(N(L, h))}</b><span class="hr-d">${esc(L.hob[h.s]?.d || '')}</span>
<span class="tags"><em class="t-cost">${ico('coin', 15)}${esc(h.min ? fill(C.from, { p: usd(h.min, loc) }) : C.free)}</em><em>${ico('clock', 15)}${esc(fill(C.hrs, { n: h.h }))}</em><em>${ico('star', 15)}${esc(fill(C.first, { d: daysTxt(L, h.days) }))}</em></span></span></a>
<button type="button" class="save" data-save="${h.s}" aria-pressed="false" aria-label="${esc(L.hobby.add)}" title="${esc(L.hobby.add)}">${ico('heart', 20)}</button></li>`; };
const crumbs = (ctx, items) => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items.map(([n, u], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: `${ctx.origin}${u}` })) });
const head = (ctx, h1, lead, crumb, icon = 'spark') => `<header class="phead"><div class="wrap"><p class="crumb"><a href="${urls.home(ctx.loc)}">Pastimo</a> / ${esc(crumb)}</p><div class="ph-row">${catIcon(icon, 64)}<div><h1>${esc(h1)}</h1><p class="lead">${esc(lead)}</p></div></div></div></header>`;

// ——— pages ———
function home(ctx) {
  const { loc, L } = ctx; const H = L.home;
  const pop = HOB.slice(0, 10); const cheap = HOB.filter((h) => h.min <= 10).sort((a, b) => a.min - b.min || POP.get(a.s) - POP.get(b.s)).slice(0, 8);
  const body = `<section class="hero"><div class="wrap hero-in">
<div class="hero-t"><p class="badge">${catIcon('star', 24)}${esc(H.badge)}</p><h1>${esc(H.h1a)} <span>${esc(H.h1b)}</span></h1><p class="lead">${esc(H.lead)}</p>
<div class="cta"><a class="btn pri" href="${urls.match(loc)}">${ico('play', 18)}${esc(H.go)}${ico('arrow', 18)}</a><a class="btn sec" href="#how">${ico('bolt', 18)}${esc(H.how)}</a></div>
<ul class="stats"><li>${ico('users', 26)}<span><b>${esc(fill(H.s1, { n: HOB.length }))}</b><small>${esc(H.s1s)}</small></span></li><li>${ico('star', 26)}<span><b>${esc(fill(H.s2, { n: CATS.length }))}</b><small>${esc(H.s2s)}</small></span></li><li>${ico('check', 26)}<span><b>${esc(H.s3)}</b><small>${esc(H.s3s)}</small></span></li></ul></div>
<div class="hero-art"><img src="/img/hero.webp" alt="" width="902" height="480" fetchpriority="high" decoding="async"><p class="script">${esc(H.script)}</p></div></div></section>
<section class="wrap pills-w"><div class="pills">${CATS.map((c) => `<a class="pill" href="${urls.cat(loc, c)}">${catIcon(c, 40)}<span>${esc(L.cats[c])}</span><i>${ico('arrow', 16)}</i></a>`).join('')}</div></section>
<section class="wrap sec today" data-today hidden><div class="today-in"><a class="today-ph" data-t-ph href="#"></a><div class="today-txt"><p class="today-k">${catIcon('spark', 30)}<span>${esc(H.dayT)}</span></p><h2 data-t-name></h2><p class="lead" data-t-desc></p><p class="tags" data-t-tags></p><a class="btn pri" data-t-go href="#">${esc(H.dayGo)}${ico('arrow', 18)}</a></div></div></section>
<section class="wrap sec" data-cont hidden><div class="sec-h"><h2>${catIcon('clock', 36)}${esc(H.contT)}</h2><a class="more" href="${urls.my(loc)}">${esc(L.site.my)}${ico('arrow', 16)}</a></div><ul class="rows" data-mine data-lim="3"></ul></section>
<script type="application/json" data-hobs>${json(HOB.map((h) => [h.s, h.c, h.min, h.h, hasPhoto(h.s) ? 1 : hasEmo(h.s) ? 2 : 0, (L.hob[h.s]?.plan || []).length, h.days]))}</script>
<section class="wrap sec"><div class="sec-h"><h2>${esc(H.popular)}</h2><a class="more" href="${urls.list(loc)}">${esc(H.allCats)}${ico('arrow', 16)}</a></div><div class="cards">${pop.map((h, i) => card(ctx, h, { top: i < 2 })).join('')}</div></section>
<section class="wrap sec how" id="how"><h2>${esc(H.howT)}</h2><ol class="steps">${[H.how1, H.how2, H.how3].map(([t, d], i) => `<li><span class="n">${i + 1}</span>${catIcon(['clock', 'spark', 'wallet'][i], 56)}<b>${esc(t)}</b><p>${esc(d)}</p></li>`).join('')}</ol><p class="center"><a class="btn pri" href="${urls.match(loc)}">${ico('play', 18)}${esc(H.go)}</a></p></section>
<section class="wrap sec"><div class="sec-h"><h2>${catIcon('wallet', 36)}${esc(H.cheapT)}</h2><a class="more" href="${urls.cheap(loc)}">${esc(H.cheapAll)}${ico('arrow', 16)}</a></div><ul class="rows">${cheap.map((h) => row(ctx, h)).join('')}</ul></section>
<section class="wrap sec"><h2>${esc(H.catsT)}</h2><div class="catgrid">${CATS.map((c) => { const hs = HOB.filter((h) => h.c === c); return `<a class="cg" href="${urls.cat(loc, c)}">${catIcon(c, 56)}<b>${esc(L.cats[c])}</b><small>${hs.slice(0, 4).map((h) => esc(N(L, h))).join(' · ')}</small><em>${hs.length}</em></a>`; }).join('')}</div></section>`;
  return shell(ctx, { title: H.title, description: H.description, path: urls.home(loc), body, page: 'home', ld: [{ '@context': 'https://schema.org', '@type': 'WebSite', name: 'Pastimo', url: `${ctx.origin}${urls.home(loc)}`, inLanguage: loc, potentialAction: { '@type': 'SearchAction', target: `${ctx.origin}${urls.list(loc)}?q={q}`, 'query-input': 'required name=q' } }] });
}

function matchPage(ctx) {
  const { loc, L } = ctx; const M = L.match;
  const body = `<section class="quiz-w"><div class="wrap quiz-in"><div class="quiz" data-quiz><p class="crumb"><a href="${urls.home(loc)}">Pastimo</a> / ${esc(L.site.nav.match)}</p>
<h1>${esc(M.h1)}</h1><p class="lead">${esc(fill(M.lead, { n: HOB.length }))}</p><div class="qbar" aria-hidden="true"><i data-qbar></i></div>
${M.q.map(([q, opts], i) => `<fieldset class="qq" data-q="${i}"${i ? ' hidden' : ''}><legend><small>${i + 1} / ${M.q.length}</small>${esc(q)}</legend><div class="qo">${opts.map((o, j) => `<label><input type="radio" name="q${i}" value="${j}"><span>${esc(o)}</span></label>`).join('')}</div></fieldset>`).join('')}
<div class="qnav"><button type="button" class="btn sec" data-qback hidden>${esc(M.back)}</button></div>
<div class="qres" data-qres hidden><h2>${catIcon('spark', 40)}${esc(M.result)}</h2><div class="res" data-res></div><div class="qact"><button type="button" class="btn pri" data-share>${ico('share', 18)}${esc(M.share)}</button><button type="button" class="btn sec" data-again>${esc(M.again)}</button></div></div></div>
<div class="quiz-art"><img src="/img/hero.webp" alt="" width="902" height="480" decoding="async"></div></div></section>
<script type="application/json" data-hobs>${json(HOB.map((h) => [h.s, h.c, h.min, h.ok, h.h, h.pl, h.so, h.mo, h.days, h.lvl, hasPhoto(h.s) ? 1 : hasEmo(h.s) ? 2 : 0]))}</script>`;
  return shell(ctx, { title: M.title, description: M.description, path: urls.match(loc), body, page: 'match' });
}

function listPage(ctx, { cat = null, cheap = false } = {}) {
  const { loc, L } = ctx; const F = L.list.f;
  let hs = HOB; let title = L.list.title, description = L.list.description, h1 = L.list.h1, lead = fill(L.list.lead, { n: HOB.length }), path = urls.list(loc), crumb = L.site.nav.top, icon = 'spark', page = 'list';
  if (cat) { hs = HOB.filter((h) => h.c === cat).sort((a, b) => a.min - b.min); const c = L.cats[cat]; title = fill(L.cat.title, { c }); description = fill(L.cat.description, { c, n: hs.length }); h1 = c; lead = fill(L.cat.lead, { n: hs.length }); path = urls.cat(loc, cat); crumb = c; icon = cat; page = 'cat'; }
  if (cheap) { hs = HOB.filter((h) => h.min <= 10).sort((a, b) => a.min - b.min || POP.get(a.s) - POP.get(b.s)); title = L.cheap.title; description = L.cheap.description; h1 = L.cheap.h1; lead = fill(L.cheap.lead, { n: hs.length }); path = urls.cheap(loc); crumb = L.site.nav.cheap; icon = 'wallet'; page = 'cheap'; }
  const opt = (name, items) => `<label class="sel"><span>${esc(F[name] || name)}</span><select name="${name}"><option value="">${esc(F.all)}</option>${items.map(([v, t]) => `<option value="${v}">${esc(t)}</option>`).join('')}</select></label>`;
  const filters = `<form class="fbar" data-filter onsubmit="return false"><input type="search" name="q" placeholder="${esc(L.list.search)}" aria-label="${esc(L.list.search)}">
${cat || cheap ? '' : opt('cat', CATS.map((c) => [c, L.cats[c]]))}${cheap ? '' : opt('cost', [['0', F.c0], ['30', F.c30], ['100', F.c100]])}${opt('place', Object.entries(L.card.pl))}${opt('so', [[1, L.card.so[1]], [2, L.card.so[2]]])}${opt('mode', Object.entries(L.card.mo))}
<label class="sel"><span>↕</span><select name="sort">${Object.entries(L.list.sort).map(([k, v]) => `<option value="${k}">${esc(v)}</option>`).join('')}</select></label></form>`;
  const body = `${head(ctx, h1, lead, crumb, icon)}<div class="wrap">${filters}<p class="count" data-count>${esc(fill(L.list.count, { n: hs.length }))}</p><ul class="rows" data-rows>${hs.map((h) => row(ctx, h)).join('')}</ul><p class="none" data-none hidden>${esc(L.list.none)}</p>
${cat ? `<section class="sec"><h2>${esc(L.home.catsT)}</h2><div class="pills">${CATS.filter((c) => c !== cat).map((c) => `<a class="pill" href="${urls.cat(loc, c)}">${catIcon(c, 40)}<span>${esc(L.cats[c])}</span><i>${ico('arrow', 16)}</i></a>`).join('')}</div></section>` : ''}</div>`;
  return shell(ctx, { title, description, path, body, page, ld: [crumbs(ctx, [['Pastimo', urls.home(loc)], [crumb, path]]), { '@context': 'https://schema.org', '@type': 'ItemList', itemListElement: hs.slice(0, 30).map((h, i) => ({ '@type': 'ListItem', position: i + 1, name: N(L, h), url: `${ctx.origin}${urls.hobby(loc, h.s)}` })) }] });
}

function hobbyPage(ctx, h) {
  const { loc, L } = ctx; const T = L.hobby; const C = L.card; const t = L.hob[h.s] || {}; const name = N(L, h);
  const kit = (t.kit || []).map((k, i) => [k, h.kit[i] || 0]); const sum = total(h);
  const sim = HOB.filter((x) => x.s !== h.s && (x.c === h.c || (x.mo === h.mo && x.pl === h.pl))).sort((a, b) => (b.c === h.c) - (a.c === h.c) || Math.abs(a.min - h.min) - Math.abs(b.min - h.min)).slice(0, 4);
  const cr = CRED[h.s];
  const body = `<section class="hhero"><div class="wrap hh-in"><div><p class="crumb"><a href="${urls.home(loc)}">Pastimo</a> / <a href="${urls.cat(loc, h.c)}">${esc(L.cats[h.c])}</a> / ${esc(name)}</p>
<h1>${esc(name)}</h1><p class="lead">${esc(t.d || '')}</p>
<ul class="facts"><li>${ico('coin', 22)}<span><small>${esc(T.cost)}</small><b>${esc(cost(L, h.min, loc))}${h.ok > h.min ? ` – ${esc(usd(h.ok, loc))}` : ''}</b></span></li><li>${ico('clock', 22)}<span><small>${esc(T.time)}</small><b>${esc(fill(C.hrs, { n: h.h }))}</b></span></li><li>${ico('star', 22)}<span><small>${esc(T.first)}</small><b>${esc(daysTxt(L, h.days))}</b></span></li><li>${ico('hand', 22)}<span><small>${esc(T.lvl)}</small><b>${esc(C.lvl[h.lvl - 1])}</b></span></li><li>${ico('pin', 22)}<span><small>${esc(T.where)}</small><b>${esc(C.pl[h.pl])}</b></span></li><li>${ico('users', 22)}<span><small>${esc(T.who)}</small><b>${esc(C.so[h.so])}</b></span></li></ul>
<div class="cta"><button type="button" class="btn pri" data-save="${h.s}" aria-pressed="false">${ico('heart', 18)}<span data-save-t>${esc(T.add)}</span></button><a class="btn sec" href="${urls.match(loc)}">${ico('bolt', 18)}${esc(L.site.nav.match)}</a></div></div>
<figure class="hh-ph">${photo(h, 'big', true)}${cr ? `<figcaption>${esc(T.photo)}: <a href="${esc(cr.page)}" rel="noopener" target="_blank">${esc(cr.author || 'Wikimedia Commons')}</a>, ${esc(cr.license)}</figcaption>` : ''}</figure></div></section>
<div class="wrap hgrid">
<section class="box kit"><h2>${catIcon('wallet', 40)}${esc(T.kit)}</h2><p class="muted">${esc(T.kitLead)}</p><ul>${kit.map(([k, p]) => `<li><span>${ico('check', 18)}${esc(k)}</span><b>${esc(cost(L, p, loc))}</b></li>`).join('')}</ul><p class="tot"><span>${esc(T.total)}</span><b>${esc(cost(L, sum, loc))}</b></p><p class="muted small">${esc(L.site.foot.note)}</p></section>
<section class="box plan" data-plan="${h.s}"><h2>${catIcon('clock', 40)}${esc(T.plan)}</h2><p class="muted">${esc(T.planLead)}</p><ol>${(t.plan || []).map((p, i) => `<li><label><input type="checkbox" data-step="${i}"><span><small>${esc(T.steps[i])}</small>${esc(p)}</span></label></li>`).join('')}</ol><div class="pbar"><i data-pbar></i></div></section></div>
<section class="wrap sec"><div class="sec-h"><h2>${esc(T.similar)}</h2><a class="more" href="${urls.cat(loc, h.c)}">${esc(fill(T.same, { c: L.cats[h.c] }))}${ico('arrow', 16)}</a></div><div class="cards four">${sim.map((x) => card(ctx, x)).join('')}</div></section>`;
  const ld = [crumbs(ctx, [['Pastimo', urls.home(loc)], [L.cats[h.c], urls.cat(loc, h.c)], [name, urls.hobby(loc, h.s)]]), { '@context': 'https://schema.org', '@type': 'HowTo', name: fill(T.title, { h: name }).split(' | ')[0], description: t.d, estimatedCost: { '@type': 'MonetaryAmount', currency: 'USD', value: sum }, supply: kit.map(([k]) => ({ '@type': 'HowToSupply', name: k })), step: (t.plan || []).map((p, i) => ({ '@type': 'HowToStep', position: i + 1, name: T.steps[i], text: p })), ...(hasPhoto(h.s) ? { image: `${ctx.origin}/img/h/${h.s}.webp` } : {}) }];
  return shell(ctx, { title: fill(T.title, { h: name }), description: fill(T.description, { h: name, p: cost(L, h.min || sum, loc) }), path: urls.hobby(loc, h.s), body, page: 'hobby', ld });
}

function myPage(ctx) {
  const { loc, L } = ctx; const M = L.my;
  const body = `${head(ctx, M.h1, M.lead, M.h1, 'star')}<div class="wrap"><ul class="rows" data-mine></ul><div class="empty" data-empty hidden>${catIcon('spark', 72)}<p>${esc(M.empty)}</p><a class="btn pri" href="${urls.match(loc)}">${ico('play', 18)}${esc(M.go)}</a></div></div>
<script type="application/json" data-hobs>${json(HOB.map((h) => [h.s, h.c, h.min, h.h, hasPhoto(h.s) ? 1 : hasEmo(h.s) ? 2 : 0, (L.hob[h.s]?.plan || []).length]))}</script>`;
  return shell(ctx, { title: M.title, description: M.description, path: urls.my(loc), body, page: 'my', robots: 'noindex,follow' });
}

function simplePage(ctx, p) {
  const { loc, L } = ctx; const [h1, text] = L.pages[p];
  const body = `${head(ctx, h1, '', h1, 'spark')}<div class="wrap prose"><p>${esc(text)}</p>${p === 'about' ? `<p>${esc(L.site.foot.note)}</p>` : ''}</div>`;
  return shell(ctx, { title: `${h1} | Pastimo`, description: text.slice(0, 155), path: urls.page(loc, p), body, page: 'page' });
}

export function notFound(ctx) {
  const { loc, L } = ctx; const F = L.nf;
  return shell({ ...ctx }, { title: F.title, description: F.lead, path: `/${loc}/404/`, body: `<section class="wrap nf">${catIcon('spark', 96)}<h1>${esc(F.h1)}</h1><p class="lead">${esc(F.lead)}</p><p class="cta center"><a class="btn pri" href="${urls.match(loc)}">${esc(L.site.nav.match)}</a><a class="btn sec" href="${urls.home(loc)}">${esc(F.home)}</a></p></section>`, page: 'page', robots: 'noindex' });
}

const pageUrls = (l) => [urls.home(l), urls.match(l), urls.list(l), urls.cheap(l), ...CATS.map((c) => urls.cat(l, c)), ...HOB.map((h) => urls.hobby(l, h.s)), ...PAGES.map((p) => urls.page(l, p))];
export async function route(ctx, path) {
  const rest = path.replace(`/${ctx.loc}/`, '').replace(/\/$/, '');
  if (rest === '') return { html: home(ctx) };
  if (rest === 'match') return { html: matchPage(ctx) };
  if (rest === 'hobbies') return { html: listPage(ctx) };
  if (rest === 'under-10') return { html: listPage(ctx, { cheap: true }) };
  if (rest === 'my') return { html: myPage(ctx) };
  if (PAGES.includes(rest)) return { html: simplePage(ctx, rest) };
  let m = rest.match(/^category\/([a-z]+)$/); if (m && CATS.includes(m[1])) return { html: listPage(ctx, { cat: m[1] }) };
  m = rest.match(/^hobby\/([a-z0-9-]+)$/); if (m && BY.has(m[1])) return { html: hobbyPage(ctx, BY.get(m[1])) };
  return { status: 404, html: notFound(ctx) };
}
export function staticPaths(_d, locales) { return locales.flatMap((l) => [...pageUrls(l), urls.my(l)]); }
export const searchIndex = () => HOB.map((h) => [h.s, h.c, h.min]);
export function sitemapFiles(origin, locales) {
  const files = { 'sitemap.xml': `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${locales.map((l) => `<sitemap><loc>${origin}/sitemaps/${l}.xml</loc></sitemap>`).join('')}</sitemapindex>\n` };
  for (const l of locales) files[`sitemaps/${l}.xml`] = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${pageUrls(l).map((u) => `<url><loc>${origin}${u}</loc>${locales.map((x) => `<xhtml:link rel="alternate" hreflang="${x}" href="${origin}${u.replace(`/${l}/`, `/${x}/`)}"/>`).join('')}</url>`).join('\n')}\n</urlset>\n`;
  return files;
}
export function llmsTxt(origin, locales) {
  return `# Pastimo\n\n> Find a hobby you'll keep: ${HOB.length} hobbies in ${CATS.length} categories, each with an honest cost to start (our estimate in US dollars), hours a week, days to a first result, difficulty, a starter kit and a 30-day plan. A six-question match picks three hobbies for your budget, time and space. Free, no account.\n\n## Main pages\n\n- [Home](${origin}/en/)\n- [Hobby match](${origin}/en/match/)\n- [All hobbies](${origin}/en/hobbies/)\n- [Hobbies under $10](${origin}/en/under-10/)\n${CATS.map((c) => `- [Category: ${c}](${origin}/en/category/${c}/)`).join('\n')}\n\n## Languages\n\n${locales.map((l) => `- [${l}](${origin}/${l}/)`).join('\n')}\n\n## Full list\n\n- [Sitemap](${origin}/sitemap.xml)\n`;
}
const walk = (d, base = d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p, base) : [[relative(base, p).split('\\').join('/'), p]]; });
export const extraFiles = () => { const out = {}; for (const [rel, abs] of walk(IMG)) if (/\.(webp|jpg|png)$/.test(rel)) out[`img/${rel}`] = readFileSync(abs); return out; };
