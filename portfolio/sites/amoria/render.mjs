// AMORIA: an atlas of love and breakups. Warm side (love letters) and cool side (decrees) on every page;
// the marriage simulator, love calculator and topic votes run in app/app.js.
import { readFileSync, readdirSync } from 'node:fs';
import { adxBlock } from '../../tools/adx.mjs';
import { TOPICS } from './topics.mjs';
import { SCENES, ENDINGS } from './game.mjs';
import { SIGNS, BY_SIGN, pair } from './zodiac.mjs';

export const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const fill = (s, v) => String(s).replace(/\{(\w+)\}/g, (m, k) => (v[k] != null ? v[k] : m));
const json = (o) => JSON.stringify(o).replace(/</g, '\\u003c');
const NATIVE = { en: 'English', ru: 'Русский' };
const PAGES = ['about', 'privacy', 'terms', 'contact'];
const BY_TOPIC = new Map(TOPICS.map((t) => [t.slug, t]));

export const urls = {
  home: (l) => `/${l}/`, topic: (l, t) => `/${l}/pros/${t.slug || t}/`, game: (l) => `/${l}/game/`, calc: (l) => `/${l}/love-calculator/`,
  zodiac: (l) => `/${l}/zodiac/`, sign: (l, s) => `/${l}/zodiac/${s.slug || s}/`, pair: (l, a, b) => `/${l}/zodiac/${a.slug || a}-and-${b.slug || b}/`, page: (l, p) => `/${l}/${p}/`,
};
const pic = (name, cls = '', w = 896, h = 832, eager = false) => `<img class="${cls}" src="/img/${name}.webp" alt="" width="${w}" height="${h}" decoding="async"${eager ? ' fetchpriority="high"' : ' loading="lazy"'} onerror="this.classList.add('img-off')">`;
const RINGS = '<svg class="mark" viewBox="0 0 44 32" width="40" height="30" aria-hidden="true"><circle cx="16" cy="16" r="10" fill="none" stroke="#ff6b8b" stroke-width="3"/><circle cx="28" cy="16" r="10" fill="none" stroke="#9cc4ec" stroke-width="3"/></svg>';

function shell(ctx, { title, description, path, alts, body, ld = [], page = '', ogImage = '/og.png', robots }) {
  const { loc, L, origin, assets } = ctx; const S = L.site;
  const canon = `${origin}${path}`;
  const altLinks = alts ? alts.map(([l, p]) => `<link rel="alternate" hreflang="${l}" href="${origin}${p}">`).join('') + `<link rel="alternate" hreflang="x-default" href="${origin}${alts.find(([l]) => l === 'en')[1]}">` : '';
  const langs = (alts || ctx.locales.map((l) => [l, urls.home(l)])).map(([l, p]) => `<a href="${p}" hreflang="${l}" lang="${l}"${l === loc ? ' aria-current="true"' : ''}>${NATIVE[l]}</a>`).join('');
  const nav = [['game', urls.game(loc)], ['zodiac', urls.zodiac(loc)], ['calc', urls.calc(loc)]];
  const cfg = { loc, page, L: { game: L.game, calc: L.calc, topic: L.topic }, scenes: SCENES.map((s) => ({ k: s.k, q: s[loc][0], a: s[loc].slice(1) })), endings: Object.fromEntries(Object.entries(ENDINGS).map(([k, v]) => [k, v[loc]])) };
  const sub = loc === 'ru' ? 'cyrillic' : 'latin';
  return `<!doctype html>
<html lang="${loc}" data-theme="dark">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="robots" content="${robots || 'index,follow,max-image-preview:large'}">
<link rel="canonical" href="${canon}">${altLinks}
<meta property="og:type" content="website"><meta property="og:site_name" content="Amoria"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${canon}"><meta property="og:image" content="${origin}${ogImage}"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#140d12">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preload" href="/assets/fonts/prata-${sub}-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${assets['site.css']}">
${ctx.adsense ? `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ctx.adsense}" crossorigin="anonymous"></script>` : ''}
${ld.map((j) => `<script type="application/ld+json">${json(j)}</script>`).join('')}
</head>
<body class="p-${page}">
<a class="skip" href="#main">${esc(S.skip)}</a>
<header class="top"><div class="wrap top-in">
<a class="logo" href="${urls.home(loc)}">${RINGS}<span><b>Amoria</b><small>${esc(S.tagline)}</small></span></a>
<nav class="nav" aria-label="main">${nav.map(([k, h]) => `<a href="${h}"${path === h ? ' aria-current="page"' : ''}>${esc(S.nav[k])}</a>`).join('')}</nav>
<details class="lang"><summary aria-label="language">${loc.toUpperCase()}</summary><div class="lang-menu">${langs}</div></details>
</div></header>
<main id="main">${body}</main>
${adxBlock(ctx.adsterra, loc)}
<footer class="foot"><div class="wrap foot-in"><div><a class="logo" href="${urls.home(loc)}">${RINGS}<b>Amoria</b></a><p>${esc(S.foot)}</p></div>
<nav aria-label="${esc(S.together)}"><b>${esc(S.together)}</b>${TOPICS.filter((t) => t.side === 'together').map((t) => `<a href="${urls.topic(loc, t)}">${esc(t[loc].t)}</a>`).join('')}</nav>
<nav aria-label="${esc(S.apart)}"><b>${esc(S.apart)}</b>${TOPICS.filter((t) => t.side === 'apart').map((t) => `<a href="${urls.topic(loc, t)}">${esc(t[loc].t)}</a>`).join('')}<a href="${urls.game(loc)}">${esc(S.nav.game)}</a><a href="${urls.zodiac(loc)}">${esc(S.nav.zodiac)}</a></nav>
<nav aria-label="${esc(S.more)}"><b>${esc(S.more)}</b>${PAGES.map((p) => `<a href="${urls.page(loc, p)}">${esc(S.pages[p])}</a>`).join('')}</nav></div></footer>
<script type="application/json" id="am-config">${json(cfg)}</script>
<script type="module" src="${assets['app.js']}"></script>
</body></html>`;
}
const alt = (ctx, f) => ctx.locales.map((l) => [l, f(l)]);
const crumbs = (items) => `<nav class="crumbs" aria-label="breadcrumbs">${items.map(([n, h], i) => (i < items.length - 1 ? `<a href="${h}">${esc(n)}</a><span aria-hidden="true">/</span>` : `<span aria-current="page">${esc(n)}</span>`)).join('')}</nav>`;
const crumbLd = (ctx, items) => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items.map(([n, h], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: `${ctx.origin}${h}` })) });

// The game card is the same everywhere it appears: a stage that app.js turns into the simulator.
const gameCard = (L, big = false) => `<section class="game${big ? ' big' : ''}" data-game aria-live="polite"><div class="g-intro"><div class="g-scales">${['love', 'money', 'calm'].map((k) => `<div class="g-scale s-${k}"><span>${esc(L.game.stats[k])}</span><i style="--v:60%"></i></div>`).join('')}</div><button class="btn rose big-btn" type="button" data-g-start>${esc(L.game.start)}</button></div></section>`;
const topicCard = (loc, t) => `<li><a class="topic t-${t.side}" href="${urls.topic(loc, t)}">${pic(`topics/${t.img}`, 'topic-ph')}<span class="topic-txt"><b>${esc(t[loc].t)}</b><small>${esc(t[loc].pros[0])}</small></span></a></li>`;

function home(ctx) {
  const { loc, L } = ctx; const H = L.home; const S = L.site;
  const tog = TOPICS.filter((t) => t.side === 'together'); const ap = TOPICS.filter((t) => t.side === 'apart');
  const body = `<section class="split" data-split style="--x:50%">
<div class="side side-l">${pic('hero-together', 'side-ph', 1280, 832, true)}<div class="side-in"><p class="letter">${esc(H.leftNote)}</p></div></div>
<div class="side side-r">${pic('hero-apart', 'side-ph', 1280, 832, true)}<div class="side-in"><p class="decree">${esc(H.rightNote)}</p></div></div>
<div class="split-copy wrap"><h1><span class="w-t">${esc(H.h1t)}</span> <span class="w-a">${esc(H.h1a)}</span></h1><p class="lead">${esc(H.lead)}</p></div>
<label class="seam"><span class="sr">${esc(H.seam)}</span><input type="range" min="8" max="92" value="50" data-seam aria-label="${esc(H.seam)}"><span class="seam-knob" aria-hidden="true">${RINGS}</span></label>
<p class="seam-hint" aria-hidden="true"><span>${esc(S.together)}</span><span>${esc(S.apart)}</span></p>
</section>
<section class="wrap play"><div class="play-copy"><h2>${esc(H.playH)}</h2><p>${esc(H.playLead)}</p></div>${gameCard(L)}</section>
<section class="wrap band"><h2>${esc(H.topicsH)}</h2><div class="sides"><div><h3 class="side-h t-together">${esc(S.together)}</h3><ul class="topics">${tog.map((t) => topicCard(loc, t)).join('')}</ul></div><div><h3 class="side-h t-apart">${esc(S.apart)}</h3><ul class="topics">${ap.map((t) => topicCard(loc, t)).join('')}</ul></div></div></section>
<section class="wrap band calc-band"><div><h2>${esc(H.calcH)}</h2><p class="sub">${esc(H.calcLead)}</p></div>${calcForm(L)}</section>
<section class="wrap band"><h2>${esc(H.zodiacH)}</h2><p class="sub">${esc(H.zodiacLead)}</p><ul class="signs">${SIGNS.map((s) => `<li><a class="sign el-${s.el}" href="${urls.sign(loc, s)}"><span class="glyph" aria-hidden="true">${s.glyph}</span><b>${esc(s[loc][0])}</b><small>${esc(s[loc][3])}</small></a></li>`).join('')}</ul></section>`;
  return shell(ctx, { title: H.title, description: H.description, path: urls.home(loc), alts: alt(ctx, urls.home), body, page: 'home', ld: [{ '@context': 'https://schema.org', '@type': 'WebSite', name: 'Amoria', url: `${ctx.origin}${urls.home(loc)}`, inLanguage: loc }] });
}
const calcForm = (L) => `<form class="calc" data-calc><label><span>${esc(L.calc.a)}</span><input name="a" maxlength="30" required autocomplete="off"></label><span class="calc-heart" aria-hidden="true">+</span><label><span>${esc(L.calc.b)}</span><input name="b" maxlength="30" required autocomplete="off"></label><button class="btn rose" type="submit">${esc(L.calc.go)}</button><output class="calc-out" data-calc-out></output></form>`;

function topicPage(ctx, t) {
  const { loc, L } = ctx; const T = t[loc]; const P = L.topic;
  const items = [[L.site.nav.home, urls.home(loc)], [T.t, urls.topic(loc, t)]];
  const body = `<section class="topic-hero t-${t.side}">${pic(`topics/${t.img}`, 'th-ph', 896, 832, true)}<div class="wrap th-in">${crumbs(items)}<p class="th-side">${esc(t.side === 'together' ? L.site.together : L.site.apart)}</p><h1>${esc(T.h1)}</h1><p class="lead">${esc(T.lead)}</p></div></section>
<section class="wrap band pros-wrap"><h2>${esc(P.pros)}</h2><p class="sub">${esc(P.vote)}</p><ol class="pros" data-votes="${t.slug}">${T.pros.map((p, i) => `<li><button type="button" data-vote="${i}"><span class="n">${i + 1}</span><span class="p">${esc(p)}</span><span class="v" data-v="${i}"></span></button></li>`).join('')}</ol>
<button class="btn ghost" type="button" data-share>${esc(P.share)}</button></section>
<section class="wrap band"><h2>${esc(P.cons)}</h2><ul class="cons">${T.cons.map((c) => `<li>${esc(c)}</li>`).join('')}</ul></section>
<section class="wrap band"><h2>${esc(L.home.playH)}</h2>${gameCard(L)}</section>
<section class="wrap band"><h2>${esc(P.other)}</h2><ul class="topics row">${TOPICS.filter((x) => x !== t).map((x) => topicCard(loc, x)).join('')}</ul></section>`;
  return shell(ctx, { title: `${T.h1} — Amoria`, description: `${T.lead} ${T.pros.slice(0, 2).join(' ')}`.slice(0, 300), path: urls.topic(loc, t), alts: alt(ctx, (l) => urls.topic(l, t)), body, page: 'topic', ogImage: `/img/topics/${t.img}.webp`,
    ld: [crumbLd(ctx, items), { '@context': 'https://schema.org', '@type': 'ItemList', name: T.h1, itemListElement: T.pros.map((p, i) => ({ '@type': 'ListItem', position: i + 1, name: p })) }] });
}

function gamePage(ctx) {
  const { loc, L } = ctx; const G = L.game;
  const body = `<section class="wrap page-head">${crumbs([[L.site.nav.home, urls.home(loc)], [G.h1, urls.game(loc)]])}<h1>${esc(G.h1)}</h1><p class="lead">${esc(G.lead)}</p></section><section class="wrap">${gameCard(L, true)}</section>`;
  return shell(ctx, { title: G.title, description: G.description, path: urls.game(loc), alts: alt(ctx, urls.game), body, page: 'game', ld: [{ '@context': 'https://schema.org', '@type': 'VideoGame', name: G.h1, genre: 'Simulation', gamePlatform: 'Web browser', inLanguage: loc, url: `${ctx.origin}${urls.game(loc)}` }] });
}
function calcPage(ctx) {
  const { loc, L } = ctx; const C = L.calc;
  const body = `<section class="wrap page-head">${crumbs([[L.site.nav.home, urls.home(loc)], [C.h1, urls.calc(loc)]])}<h1>${esc(C.h1)}</h1><p class="lead">${esc(C.lead)}</p></section><section class="wrap calc-page">${calcForm(L)}</section>`;
  return shell(ctx, { title: C.title, description: C.description, path: urls.calc(loc), alts: alt(ctx, urls.calc), body, page: 'calc' });
}
function zodiacIndex(ctx) {
  const { loc, L } = ctx; const Z = L.zodiac;
  const body = `<section class="wrap page-head">${crumbs([[L.site.nav.home, urls.home(loc)], [Z.h1, urls.zodiac(loc)]])}<h1>${esc(Z.h1)}</h1><p class="lead">${esc(Z.lead)}</p></section>
<section class="wrap band"><h2>${esc(Z.pick)}</h2><ul class="signs">${SIGNS.map((s) => `<li><a class="sign el-${s.el}" href="${urls.sign(loc, s)}"><span class="glyph" aria-hidden="true">${s.glyph}</span><b>${esc(s[loc][0])}</b><small>${esc(s[loc][3])}</small></a></li>`).join('')}</ul></section>
<section class="wrap band"><div class="grid-wrap"><table class="zgrid"><thead><tr><th></th>${SIGNS.map((s) => `<th scope="col" title="${esc(s[loc][0])}">${s.glyph}</th>`).join('')}</tr></thead><tbody>${SIGNS.map((a) => `<tr><th scope="row" title="${esc(a[loc][0])}">${a.glyph}</th>${SIGNS.map((b) => { const p = pair(a, b); return `<td style="--s:${p.score}"><a href="${urls.pair(loc, a, b)}" aria-label="${esc(a[loc][0])} + ${esc(b[loc][0])}: ${p.score}%">${p.score}</a></td>`; }).join('')}</tr>`).join('')}</tbody></table></div></section>`;
  return shell(ctx, { title: Z.title, description: Z.description, path: urls.zodiac(loc), alts: alt(ctx, urls.zodiac), body, page: 'zodiac' });
}
function signPage(ctx, s) {
  const { loc, L } = ctx; const Z = L.zodiac; const n = s[loc][0];
  const items = [[L.site.nav.home, urls.home(loc)], [Z.h1, urls.zodiac(loc)], [n, urls.sign(loc, s)]];
  const body = `<section class="wrap page-head sign-head el-${s.el}">${crumbs(items)}<span class="glyph big" aria-hidden="true">${s.glyph}</span><h1>${esc(n)}</h1><p class="lead">${esc(fill(Z.brings, { a: n, x: s[loc][1] }))} ${esc(Z.dates)}: ${esc(s[loc][3])}.</p></section>
<section class="wrap band"><h2>${esc(Z.partner)}</h2><ul class="pairs">${SIGNS.map((b) => { const p = pair(s, b); return `<li><a href="${urls.pair(loc, s, b)}" class="el-${b.el}"><span class="glyph" aria-hidden="true">${b.glyph}</span><b>${esc(b[loc][0])}</b><span class="meter" style="--s:${p.score}%"><i></i></span><em>${p.score}%</em></a></li>`; }).join('')}</ul></section>`;
  return shell(ctx, { title: `${fill(Z.others, { a: n })} — Amoria`, description: `${fill(Z.brings, { a: n, x: s[loc][1] })} ${Z.description}`.slice(0, 300), path: urls.sign(loc, s), alts: alt(ctx, (l) => urls.sign(l, s)), body, page: 'sign', ld: [crumbLd(ctx, items)] });
}
function pairPage(ctx, a, b) {
  const { loc, L } = ctx; const Z = L.zodiac; const A = a[loc], B = b[loc]; const p = pair(a, b);
  const items = [[L.site.nav.home, urls.home(loc)], [Z.h1, urls.zodiac(loc)], [A[0], urls.sign(loc, a)], [`${A[0]} + ${B[0]}`, urls.pair(loc, a, b)]];
  const tip = Z.tips[(SIGNS.indexOf(a) * 7 + SIGNS.indexOf(b) * 3) % Z.tips.length];
  const title = fill(Z.pairTitle, { a: A[0], b: B[0] });
  const body = `<section class="wrap page-head pair-head">${crumbs(items)}<div class="pair-glyphs" aria-hidden="true"><span class="glyph big el-${a.el}">${a.glyph}</span><span class="glyph big el-${b.el}">${b.glyph}</span></div><h1>${esc(title)}</h1></section>
<section class="wrap pair-body"><div class="pair-score" style="--s:${p.score}"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52" class="track"/><circle cx="60" cy="60" r="52" class="fill" pathLength="100"/></svg><b>${p.score}%</b><small>${esc(Z.score)}</small></div>
<div class="pair-text"><p class="verdict">${esc(p.verdict[loc])}</p><p>${esc(fill(Z.brings, { a: A[0], x: A[1] }))} ${esc(fill(Z.brings, { a: B[0], x: B[1] }))}</p><p>${esc(fill(Z.argue, { x: A[2], y: B[2] }))}</p><div class="tip"><b>${esc(Z.tip)}</b><span>${esc(tip)}</span></div></div></section>
<section class="wrap band"><h2>${esc(L.home.playH)}</h2>${gameCard(L)}</section>
<section class="wrap band"><h2>${esc(fill(Z.others, { a: A[0] }))}</h2><ul class="pairs">${SIGNS.filter((x) => x !== b).map((x) => { const q = pair(a, x); return `<li><a href="${urls.pair(loc, a, x)}" class="el-${x.el}"><span class="glyph" aria-hidden="true">${x.glyph}</span><b>${esc(x[loc][0])}</b><span class="meter" style="--s:${q.score}%"><i></i></span><em>${q.score}%</em></a></li>`; }).join('')}</ul></section>`;
  return shell(ctx, { title: `${title} — Amoria`, description: fill(Z.pairDesc, { a: A[0], b: B[0], score: p.score }), path: urls.pair(loc, a, b), alts: alt(ctx, (l) => urls.pair(l, a, b)), body, page: 'pair', ld: [crumbLd(ctx, items)] });
}
function simplePage(ctx, p) {
  const { loc, L } = ctx; const [h, ...paras] = L.pagesText[p];
  const body = `<section class="wrap narrow page-head">${crumbs([[L.site.nav.home, urls.home(loc)], [h, urls.page(loc, p)]])}<h1>${esc(h)}</h1></section><section class="wrap narrow prose">${paras.map((x) => `<p>${esc(x)}</p>`).join('')}</section>`;
  return shell(ctx, { title: `${h} — Amoria`, description: paras[0].slice(0, 160), path: urls.page(loc, p), alts: alt(ctx, (l) => urls.page(l, p)), body, page: 'simple' });
}
export function notFound(ctx) {
  const { loc, L } = ctx; const [h, t, b] = L.nf;
  return shell(ctx, { title: `${h} — Amoria`, description: t, path: `/${loc}/404/`, body: `<section class="wrap nf"><p class="nf-code">404</p><h1>${esc(h)}</h1><p>${esc(t)}</p><a class="btn rose" href="${urls.home(loc)}">${esc(b)}</a></section>`, robots: 'noindex' });
}
const pageUrls = (l) => [urls.home(l), urls.game(l), urls.calc(l), urls.zodiac(l), ...TOPICS.map((t) => urls.topic(l, t)), ...SIGNS.map((s) => urls.sign(l, s)), ...SIGNS.flatMap((a) => SIGNS.map((b) => urls.pair(l, a, b))), ...PAGES.map((p) => urls.page(l, p))];
export async function route(ctx, path) {
  const { loc } = ctx; const rest = path.replace(`/${loc}/`, '').replace(/\/$/, '');
  if (rest === '') return { html: home(ctx) };
  if (rest === 'game') return { html: gamePage(ctx) };
  if (rest === 'love-calculator') return { html: calcPage(ctx) };
  if (rest === 'zodiac') return { html: zodiacIndex(ctx) };
  let m = rest.match(/^pros\/([a-z-]+)$/); if (m && BY_TOPIC.has(m[1])) return { html: topicPage(ctx, BY_TOPIC.get(m[1])) };
  m = rest.match(/^zodiac\/([a-z]+)-and-([a-z]+)$/); if (m && BY_SIGN.has(m[1]) && BY_SIGN.has(m[2])) return { html: pairPage(ctx, BY_SIGN.get(m[1]), BY_SIGN.get(m[2])) };
  m = rest.match(/^zodiac\/([a-z]+)$/); if (m && BY_SIGN.has(m[1])) return { html: signPage(ctx, BY_SIGN.get(m[1])) };
  if (PAGES.includes(rest)) return { html: simplePage(ctx, rest) };
  return { status: 404, html: notFound(ctx) };
}
export function staticPaths(_d, locales) { return locales.flatMap(pageUrls); }
export const searchIndex = () => TOPICS.map((t) => [t.slug, t.en.t, t.ru.t]);
export function sitemapFiles(origin, locales) {
  const set = locales.length ? pageUrls(locales[0]) : [];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${set.map((u) => locales.map((l) => { const p = u.replace(`/${locales[0]}/`, `/${l}/`); return `<url><loc>${origin}${p}</loc>${locales.map((x) => `<xhtml:link rel="alternate" hreflang="${x}" href="${origin}${u.replace(`/${locales[0]}/`, `/${x}/`)}"/>`).join('')}</url>`; }).join('\n')).join('\n')}\n</urlset>\n`;
  return { 'sitemap.xml': `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><sitemap><loc>${origin}/sitemap-pages.xml</loc></sitemap></sitemapindex>\n`, 'sitemap-pages.xml': xml };
}
const IMG = new URL('./brand/img/', import.meta.url);
export const extraFiles = () => {
  const out = {}; try { out['og.png'] = readFileSync(new URL('./brand/og.png', import.meta.url)); } catch {}
  const walk = (u, pre) => { try { for (const f of readdirSync(u, { withFileTypes: true })) { if (f.isDirectory()) walk(new URL(`${f.name}/`, u), `${pre}${f.name}/`); else if (f.name.endsWith('.webp')) out[`img/${pre}${f.name}`] = readFileSync(new URL(f.name, u)); } } catch {} };
  walk(IMG, ''); return out;
};
