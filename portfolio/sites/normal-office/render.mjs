// Normal Life Office: a satirical ministry. Static pages; the forms, queue and documents run in app/app.js.
import { fitTitle } from '../../tools/words.mjs';
import { siteAds } from '../../tools/siteads.mjs';
import { themeHead, themeButton } from '../../tools/theme.mjs';
import './lang.mjs';
import { DEPTS, APPS, CERTS, REASONS, CLAUSES, NEXT, APPEAL_LEVELS, STEPS } from './data.mjs';
import { CASES, TEST, LEVELS, MAZE } from './extra.mjs';
import XS from './i18n/x.mjs';
import { readFileSync, readdirSync } from 'node:fs';

export const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const fill = (s, v) => String(s).replace(/\{(\w+)\}/g, (m, k) => (v[k] != null ? v[k] : m));
const json = (o) => JSON.stringify(o).replace(/</g, '\\u003c');
const NATIVE = { en: 'English', es: 'Español', de: 'Deutsch', fr: 'Français', pt: 'Português', it: 'Italiano', nl: 'Nederlands', pl: 'Polski', tr: 'Türkçe', ru: 'Русский', uk: 'Українська', kk: 'Қазақша', vi: 'Tiếng Việt', id: 'Bahasa Indonesia', zh: '中文', ja: '日本語', ko: '한국어', hi: 'हिन्दी', th: 'ไทย', cs: 'Čeština', sv: 'Svenska', ar: 'العربية', he: 'עברית', fa: 'فارسی', ro: 'Română', hu: 'Magyar', el: 'Ελληνικά', fi: 'Suomi', da: 'Dansk', nb: 'Norsk bokmål', sk: 'Slovenčina', hr: 'Hrvatski', bg: 'Български', sr: 'Српски', ms: 'Bahasa Melayu', lt: 'Lietuvių', lv: 'Latviešu', et: 'Eesti', bn: 'বাংলা', sw: 'Kiswahili' };
const RTL = new Set(['ar', 'he', 'fa']); const CYR = new Set(['ru', 'uk', 'kk', 'bg', 'sr']);
const PAGES = ['about', 'privacy', 'terms', 'contact'];
const DEPT = new Map(DEPTS.map((d) => [d.slug, d]));
const APP = new Map(APPS.map((a) => [a.slug, a]));
const CERT = new Map(CERTS.map((c) => [c.slug, c]));
const tr = (o, loc) => (o && (o[loc] ?? o.en)) || '';
// The client gets only its own language: every {en, ru, …} leaf becomes {[loc]: text}.
const isLeaf = (o) => o && typeof o === 'object' && !Array.isArray(o) && 'en' in o && Object.keys(o).every((k) => /^[a-z]{2,3}$/.test(k));
const only = (o, loc) => (Array.isArray(o) ? o.map((x) => only(x, loc)) : isLeaf(o) ? { [loc]: o[loc] ?? o.en } : o && typeof o === 'object' ? Object.fromEntries(Object.entries(o).map(([k, v]) => [k, only(v, loc)])) : o);
const PACKS = {};
const pack = (loc) => (PACKS[loc] ||= {
  APPS: APPS.map((a) => ({ slug: a.slug, form: a.form, dept: a.dept, t: { [loc]: tr(a.t, loc) }, req: { [loc]: tr(a.req, loc) } })), DEPTS: DEPTS.map((d) => ({ slug: d.slug, no: d.no, room: d.room, t: { [loc]: tr(d.t, loc) } })),
  CERTS: CERTS.map((c) => ({ slug: c.slug, t: { [loc]: tr(c.t, loc) }, b: { [loc]: tr(c.b, loc) } })),
  reasons: REASONS[loc] || REASONS.en, clauses: CLAUSES[loc] || CLAUSES.en, next: NEXT[loc] || NEXT.en, appeal: APPEAL_LEVELS[loc] || APPEAL_LEVELS.en, steps: STEPS[loc] || STEPS.en,
  TEST: only(TEST, loc), LEVELS: only(LEVELS, loc), MAZE: only(MAZE, loc), x: XS[loc] || XS.en,
});

export const urls = {
  home: (l) => `/${l}/`, apply: (l) => `/${l}/apply/`, app: (l, a) => `/${l}/apply/${a.slug || a}/`, depts: (l) => `/${l}/departments/`, dept: (l, d) => `/${l}/department/${d.slug || d}/`,
  certs: (l) => `/${l}/certificates/`, cert: (l, c) => `/${l}/certificate/${c.slug || c}/`, queue: (l) => `/${l}/queue/`, test: (l) => `/${l}/test/`, appeal: (l) => `/${l}/appeal/`, archive: (l) => `/${l}/archive/`, board: (l) => `/${l}/board/`, wizard: (l) => `/${l}/wizard/`, gni: (l) => `/${l}/index/`, book: (l) => `/${l}/complaints/`, decision: (l) => `/${l}/decision/`, page: (l, p) => `/${l}/${p}/`,
};

// Line icons for the eight departments (24px grid, stroke drawn in currentColor).
const ICON = {
  housing: '<path d="M3 11 12 4l9 7M5 10v10h14V10M10 20v-6h4v6"/>', work: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5h6v2M3 13h18"/>',
  health: '<path d="M10 3h4v7h7v4h-7v7h-4v-7H3v-4h7z"/>', money: '<circle cx="12" cy="12" r="8"/><path d="M15 9c-.6-1-1.7-1.5-3-1.5-1.7 0-3 .9-3 2.2 0 3 6 1.6 6 4.6 0 1.3-1.3 2.2-3 2.2-1.4 0-2.6-.6-3.1-1.6M12 6v1.5M12 16.5V18"/>',
  tech: '<path d="M2 9a15 15 0 0 1 20 0M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0"/><circle cx="12" cy="19.5" r="1"/>', time: '<path d="M6 3h12M6 21h12M7 3c0 5 10 6 10 9s-10 4-10 9M17 3c0 5-10 6-10 9s10 4 10 9"/>',
  sleep: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>', people: '<path d="M4 5h16v10H9l-5 4z"/><path d="M8 9h8M8 12h5"/>',
};
const icon = (k, s = 28) => `<svg class="ico" viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[k]}</svg>`;
// The office seal: double ring, text on a circle, star. Used as logo, favicon and on every document.
export const seal = (text, size = 120, cls = 'seal') => { const id = `s${Math.abs([...text].reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 7))}`; return `<svg class="${cls}" viewBox="0 0 120 120" width="${size}" height="${size}" aria-hidden="true"><defs><path id="${id}" d="M60 60m-43 0a43 43 0 1 1 86 0a43 43 0 1 1-86 0"/></defs><circle cx="60" cy="60" r="56" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="60" cy="60" r="31" fill="none" stroke="currentColor" stroke-width="2"/><text font-family="Sora,Manrope,sans-serif" font-size="11.5" font-weight="600" letter-spacing="1" fill="currentColor"><textPath href="#${id}" textLength="268" lengthAdjust="spacingAndGlyphs">${esc(text)} ★ ${esc(text)} ★</textPath></text><path d="M60 41l5.6 11.4 12.6 1.8-9.1 8.9 2.1 12.5L60 69.7l-11.2 5.9 2.1-12.5-9.1-8.9 12.6-1.8z" fill="currentColor"/></svg>`; };

const pic = (name, cls = '', w = 896, h = 896, eager = false) => `<img class="${cls}" src="/img/${name}.webp" alt="" width="${w}" height="${h}" decoding="async"${eager ? ' fetchpriority="high"' : ' loading="lazy"'} onerror="this.classList.add('img-off')">`;
// "Written by the editors." only: the second sentence ("your complaints are not published anywhere") is untrue since the public book opened.
const first = (t) => /^[^.。।]+[.。।]/.exec(t)?.[0] || t.split(' ')[0];
const NO_ADS = /\/(privacy|terms|contact|404)\/$/; // no ad code at all on service pages
function shell(ctx, { title, description, path, alts, body, ld = [], robots, page = '' }) {
  const { loc, L, origin, assets } = ctx; const S = L.site;
  title = fitTitle(title); const canon = `${origin}${path}`;
  const altLinks = alts ? alts.map(([l, p]) => `<link rel="alternate" hreflang="${l}" href="${origin}${p}">`).join('') + `<link rel="alternate" hreflang="x-default" href="${origin}${alts.find(([l]) => l === 'en')[1]}">` : '';
  const langs = (alts || ctx.locales.map((l) => [l, urls.home(l)])).map(([l, p]) => `<a href="${p}" hreflang="${l}" lang="${l}"${l === loc ? ' aria-current="true"' : ''}>${NATIVE[l]}</a>`).join('');
  const X = XS[loc] || XS.en; const nav = [['apply', urls.apply(loc), S.nav.apply], ['depts', urls.depts(loc), S.nav.depts], ['test', urls.test(loc), X.nav.test], ['appeal', urls.appeal(loc), X.nav.appeal], ['archive', urls.archive(loc), X.nav.archive]];
  const cfg = { loc, page, L: { doc: L.doc, form: { copied: L.form.copied, processing: L.form.processing, needName: L.form.needName, fLeft: L.form.fLeft, download: L.form.download, share: L.form.share, appeal: L.form.appeal, again: L.form.again, ...(page === 'wizard' ? { since: L.form.since, moods: L.form.moods } : {}) }, queue: L.queue.events, music: [S.music, S.musicOff], cert: { granted: L.cert.granted, certifies: L.cert.certifies }, fx: L.fx }, D: pack(loc) };
  const sub = loc === 'ru' ? 'cyrillic' : 'latin';
  return `<!doctype html>
<html lang="${loc}" dir="${RTL.has(loc) ? 'rtl' : 'ltr'}" data-theme="dark">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="robots" content="${robots || 'index,follow,max-image-preview:large'}">
<link rel="canonical" href="${canon}">${altLinks}
<meta property="og:type" content="website"><meta property="og:site_name" content="${esc(S.name)}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${canon}"><meta property="og:locale" content="${L.meta.og}"><meta property="og:image" content="${origin}/og.png"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#0c1f19">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preload" href="/assets/fonts/${CYR.has(loc) ? 'manrope-cyrillic' : 'sora-latin'}-wght-normal.woff2" as="font" type="font/woff2" crossorigin>${page === 'home' ? '<link rel="preload" href="/img/hero.webp" as="image">' : ''}
${themeHead('nlo.theme')}<link rel="stylesheet" href="${assets['site.css']}">
${ctx.adsense && !NO_ADS.test(path) ? `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ctx.adsense}" crossorigin="anonymous"></script>` : ''}
${ld.map((j) => `<script type="application/ld+json">${json(j)}</script>`).join('')}
</head>
<body>
<a class="skip" href="#main">${esc(S.skip)}</a>
<div class="tube" aria-hidden="true"></div>
<header class="top"><div class="wrap top-in">
<a class="logo" href="${urls.home(loc)}">${seal('N·L·O', 34, 'logo-seal')}<span><b>${esc(S.name)}</b><small>${esc(S.tagline)}</small></span></a>
<nav class="nav" aria-label="main">${nav.map(([k, h, t]) => `<a href="${h}"${path === h ? ' aria-current="page"' : ''}>${esc(t)}</a>`).join('')}</nav>
<div class="top-tools">${themeButton(loc, 'music')}<button class="music" type="button" data-music aria-pressed="false" title="${esc(S.music)}"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M9 18V5l11-2v13" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="6.5" cy="18" r="2.5" fill="currentColor"/><circle cx="17.5" cy="16" r="2.5" fill="currentColor"/></svg><span class="sr">${esc(S.music)}</span></button>
<details class="lang"><summary aria-label="${esc(S.lang)}">${loc.toUpperCase()}</summary><div class="lang-menu">${langs}</div></details></div>
</div></header>
<main id="main">
${body}
</main>
${NO_ADS.test(path) ? '' : siteAds({ ads: { adsterra: ctx.adsterra } }, loc, path)}
<footer class="foot"><div class="wrap foot-in">
<div class="foot-brand">${seal(L.doc.stampText, 64, 'foot-seal')}<p>${esc(S.footer)}</p><p class="hours" data-hours><b>${esc(S.hours)}:</b> ${esc(S.hoursText)} · <span data-hours-state>${esc(S.closed)}</span></p></div>
<nav aria-label="footer"><a href="${urls.certs(loc)}">${esc(S.nav.certs)}</a><a href="${urls.queue(loc)}">${esc(S.nav.queue)}</a><a href="${urls.board(loc)}">${esc(X.nav.board)}</a><a href="${urls.wizard(loc)}">${esc(X.nav.wizard)}</a><a href="${urls.gni(loc)}">${esc(X.nav.gni)}</a><a href="${urls.book(loc)}">${esc(X.nav.book)}</a>${PAGES.map((p) => `<a href="${urls.page(loc, p)}">${esc(S.pages[p])}</a>`).join('')}<a href="https://disserio.com/">${esc(S.more)}</a></nav>
</div></footer>
<script type="application/json" id="nlo-config">${json(cfg)}</script>
<script type="module" src="${assets['app.js']}"></script>
</body>
</html>`;
}
const alt = (ctx, fn) => ctx.locales.map((l) => [l, fn(l)]);
const crumbs = (items) => `<nav class="crumbs" aria-label="breadcrumbs">${items.map(([n, h], i) => (i < items.length - 1 ? `<a href="${h}">${esc(n)}</a>` : `<span aria-current="page">${esc(n)}</span>`)).join('<span aria-hidden="true">›</span>')}</nav>`;
const crumbLd = (ctx, items) => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items.map(([n, h], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: `${ctx.origin}${h}` })) });
const appCard = (loc, a) => { const d = DEPT.get(a.dept); return `<li><a class="form-slip d-${a.dept}" href="${urls.app(loc, a)}"><span class="slip-no">${a.form}</span>${icon(a.dept, 22)}<b>${esc(tr(a.t, loc))}</b><small>${esc(tr(a.d, loc))}</small><span class="slip-dept">${esc(tr(d.t, loc))}</span></a></li>`; };
const door = (loc, d, L) => `<li><a class="door d-${d.slug}" href="${urls.dept(loc, d)}">${pic(`dept-${d.slug}`, 'door-ph')}<span class="door-plate"><span class="door-no">${d.no}</span>${icon(d.slug, 30)}</span><b>${esc(tr(d.t, loc))}</b><small>${esc(L.dept.room)} ${d.room} · ${esc(tr(d.wait, loc))}</small></a></li>`;
const certCard = (loc, c) => `<li><a class="cert-card" href="${urls.cert(loc, c)}"><span class="ribbon" aria-hidden="true"></span><b>${esc(tr(c.t, loc))}</b></a></li>`;

function home(ctx) {
  const { loc, L } = ctx; const H = L.home; const X = XS[loc] || XS.en; const XH = X.home; const XC = X.complaint;
  const popular = ['affordable-housing', 'weekend-permit', 'doctor-before-2040', 'monday-cancellation', 'livable-salary', 'stop-subscription', 'stable-internet', 'human-on-support'].map((s) => appCard(loc, APP.get(s))).join('');
  const F = L.fx; const cases = CASES.map((c) => [c.no, tr(c.t, loc), tr(c.v, loc)]); const c0 = cases[Math.floor(Date.now() / 864e5) % cases.length];
  const tiles = [['test', urls.test(loc), XH.testT, XH.testL, XH.testGo], ['maze', urls.appeal(loc), XH.mazeT, XH.mazeL, XH.mazeGo], ['arch', urls.archive(loc), XH.archT, XH.archL, XH.archGo], ['board', urls.board(loc), XH.boardT, XH.boardL, XH.boardGo], ['wiz', urls.wizard(loc), XH.wizT, XH.wizL, XH.wizGo], ['gni', urls.gni(loc), XH.gniT, XH.gniL, XH.gniGo], ['book', urls.book(loc), XH.bookT, XH.bookL, XH.bookGo]];
  const body = `<section class="hall v2"><div class="hall-clip">${pic('hero', 'hall-ph', 1280, 896, true)}</div><div class="hall-veil" aria-hidden="true"></div>
<div class="wrap hall-in">
<div class="hall-copy"><p class="kicker">${esc(H.kicker)}</p><h1>${esc(H.h1)} <span>${esc(H.h1b)}</span></h1><p class="lead">${esc(H.lead)}</p>
<div class="hall-cta"><a class="btn stamp-btn" href="${urls.apply(loc)}">${esc(H.start)}</a><a class="btn ghost" href="${urls.test(loc)}">${esc(XH.testGo)}</a></div></div>
<div class="term" data-kiosk aria-label="${esc(XH.terminal)}">
<div class="term-head"><span>${esc(XH.terminal)}</span><span class="term-led" aria-hidden="true"></span></div>
<div class="term-screen"><span class="board-label">${esc(H.serving)}</span><span class="flip" data-serving>A-0003</span><span class="board-label">${esc(H.wait)}</span><span class="board-wait" data-wait>14:03:27:51</span></div>
<button class="ticket-btn" type="button" data-take><span>${esc(H.take)}</span></button>
<p class="term-note">${esc(XH.terminalNote)}</p>
<div class="slot"><div class="ticket" data-ticket hidden><small>${esc(H.taken)}</small><b data-ticket-no>B-48291</b><i>${esc(L.site.name)}</i></div></div>
</div>
</div></section>
<section class="wrap band dossier">
<article class="case" data-cases="${esc(JSON.stringify(cases))}"><p class="case-k">${esc(XH.caseK)} · <span data-case-no>№ ${c0[0]}</span></p><h2 data-case-t>${esc(c0[1])}</h2><p class="case-v"><b>${esc(XH.caseV)}:</b> <span data-case-v>${esc(c0[2])}</span></p><a class="btn stamp-btn" href="${urls.apply(loc)}">${esc(XH.caseMore)}</a><span class="case-stamp" aria-hidden="true">${esc(L.doc.stampText.split(' ')[0])}</span></article>
<aside class="mine"><p class="mine-k">${esc(XH.mine)}</p><dl><div><dt>${esc(XH.mineFiled)}</dt><dd data-mine="filed">0</dd></div><div><dt>${esc(XH.mineDocs)}</dt><dd data-mine="docs">0</dd></div><div><dt>${esc(XH.mineTicket)}</dt><dd data-mine="ticket">${esc(XH.none)}</dd></div></dl><a href="${urls.archive(loc)}">${esc(XH.archGo)}</a></aside>
</section>
<section class="wrap band"><ul class="tiles">${tiles.map(([k, h, t, d, go]) => `<li class="tile t-${k}"><a href="${h}"><span class="tile-ico" aria-hidden="true">${TILE_ICON[k]}</span><b>${esc(t)}</b><span>${esc(d)}</span><em>${esc(go)}</em></a></li>`).join('')}</ul></section>
<section class="wrap band"><h2>${esc(H.popular)}</h2><ul class="slips">${popular}</ul></section>
<section class="corridor"><div class="wrap band"><h2>${esc(H.depts)}</h2><p class="sub">${esc(H.deptsLead)}</p><ul class="doors">${DEPTS.map((d) => door(loc, d, L)).join('')}</ul></div></section>
<section class="wrap band hall2"><figure class="window-pic">${pic('window', '', 896, 896)}<figcaption><b>${esc(F.window)}</b><span>${esc(F.windowLead)}</span></figcaption></figure>
<div class="notices"><h2>${esc(F.notices)}</h2><p class="sub">${esc(F.noticesLead)}</p><ul class="board-pins" data-notes>${F.notes.map((n, i) => `<li style="--r:${[-3, 2, -1.5, 3.5, -2.5, 1, -4, 2.5][i]}deg">${esc(n)}</li>`).join('')}</ul></div></section>
<section class="wrap band complaint v2"><div class="complaint-in"><h2>${esc(F.complaint)}</h2><p>${esc(F.complaintLead)}</p><form data-complaint><textarea name="c" rows="3" maxlength="400" placeholder="${esc(F.complaintPh)}" required></textarea><button class="btn stamp-btn" type="submit">${esc(F.complaintBtn)}</button></form><p class="filed" data-filed aria-live="polite"></p><p class="archive-n" data-archive>${esc(XC.mine0)}</p></div>
<div class="c-wall"><h3>${esc(XC.ed)}</h3><ul>${XC.items.map((t) => `<li>${esc(t)}</li>`).join('')}</ul><p class="c-note">${esc(first(XC.edNote))}</p><p class="c-book"><a href="${urls.book(loc)}">${esc(XH.bookT)} →</a></p></div></section>
<section class="wrap band"><h2>${esc(H.how)}</h2><ol class="steps">${H.steps.map(([t, d]) => `<li><b>${esc(t)}</b><p>${esc(d)}</p></li>`).join('')}</ol></section>
<section class="wrap band"><h2>${esc(H.certs)}</h2><p class="sub">${esc(H.certsLead)}</p><ul class="certs">${CERTS.slice(0, 8).map((c) => certCard(loc, c)).join('')}</ul></section>`;
  return shell(ctx, { title: H.title, description: H.description, path: urls.home(loc), alts: alt(ctx, urls.home), body, page: 'home', ld: [{ '@context': 'https://schema.org', '@type': 'WebSite', name: L.site.name, url: `${ctx.origin}${urls.home(loc)}`, inLanguage: loc }] });
}
const TILE_ICON = {
  wiz: '<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4M9 12h7M9 16h5"/><path d="M3 20l4-4"/></svg>',
  gni: '<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4 20h16M7 20v-6M12 20V8M17 20v-9"/><path d="M4 9l5-4 4 3 7-5"/></svg>',
  book: '<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h7a2 2 0 0 1 2 2v14a2 2 0 0 0-2-2H4zM20 4h-5a2 2 0 0 0-2 2v14a2 2 0 0 1 2-2h5z"/></svg>',
  test: '<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4A2 2 0 0 0 19 18l-5-9V3"/><path d="M7.5 14h9"/></svg>',
  maze: '<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 3h18v18H3zM7 3v10h4M11 7h6v4M15 11v6H7M17 17h4"/></svg>',
  arch: '<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 4h18v4H3zM5 8v12h14V8M10 12h4"/></svg>',
  board: '<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><rect x="2" y="4" width="20" height="13" rx="1"/><path d="M8 21h8M12 17v4M6 9h4M6 12h7M15 9h3"/></svg>',
};

function applyIndex(ctx) {
  const { loc, L } = ctx; const A = L.apply;
  const body = `<div class="wrap page-head">${crumbs([[L.site.name, urls.home(loc)], [A.h1, urls.apply(loc)]])}<h1>${esc(A.h1)}</h1><p class="lead">${esc(A.lead)}</p></div>
${DEPTS.map((d) => `<section class="wrap band"><h2 class="dept-h d-${d.slug}">${icon(d.slug, 26)} <a href="${urls.dept(loc, d)}">${esc(tr(d.t, loc))}</a></h2><ul class="slips">${APPS.filter((a) => a.dept === d.slug).map((a) => appCard(loc, a)).join('')}</ul></section>`).join('')}`;
  return shell(ctx, { title: A.title, description: A.description, path: urls.apply(loc), alts: alt(ctx, urls.apply), body });
}

function appPage(ctx, a) {
  const { loc, L } = ctx; const F = L.form; const d = DEPT.get(a.dept); const name = tr(a.t, loc);
  const items = [[L.site.name, urls.home(loc)], [L.apply.h1, urls.apply(loc)], [name, urls.app(loc, a)]];
  const fee = Number.isInteger(a.fee) ? a.fee.toLocaleString(loc) : a.fee.toLocaleString(loc, { minimumFractionDigits: 2 });
  const body = `<div class="wrap page-head">${crumbs(items)}</div>
<section class="wrap desk" data-app="${a.slug}" data-dept="${a.dept}" data-form="${a.form}">
<form class="paper form-paper" data-form-el novalidate>
<header class="paper-head"><div>${seal(L.doc.stampText, 70, 'paper-seal')}</div><div><p class="paper-kicker">${esc(L.site.name)} · ${esc(tr(d.t, loc))}</p><h1>${esc(name)}</h1><p class="paper-form-no">${esc(F.form)} ${a.form} · ${esc(F.fee)}: ${fee} ${esc(F.nu)}</p></div></header>
<p class="paper-desc">${esc(tr(a.d, loc))}</p>
<label class="field"><span>1. ${esc(F.fName)}</span><input name="name" autocomplete="off" maxlength="60" placeholder="${esc(F.fNamePh)}" required></label>
<label class="field"><span>2. ${esc(F.fSince)}</span><select name="since">${F.since.map((s, i) => `<option value="${i}">${esc(s)}</option>`).join('')}</select></label>
<label class="field"><span>3. ${esc(F.fWhy)}</span><textarea name="why" rows="4" maxlength="600" placeholder="${esc(F.fWhyPh)}"></textarea><small class="counter" data-counter>${esc(fill(F.fLeft, { n: 3 }))}</small></label>
<fieldset class="field"><legend>4. ${esc(F.fMood)}</legend><div class="chips">${F.moods.map((m, i) => `<label><input type="radio" name="mood" value="${i}"${i === 2 ? ' checked' : ''}><span>${esc(m)}</span></label>`).join('')}</div></fieldset>
<fieldset class="field"><legend>5. ${esc(F.fCheck)}</legend>${F.checks.map((c, i) => `<label class="tick"><input type="checkbox" name="c${i}"><span>${esc(c)}</span></label>`).join('')}</fieldset>
<fieldset class="field req"><legend>6. ${esc(F.req)}</legend>${tr(a.req, loc).map((r) => `<label class="tick"><input type="checkbox"><span>${esc(r)}</span></label>`).join('')}</fieldset>
<p class="form-err" data-err hidden>${esc(F.needName)}</p>
<button class="btn stamp-btn big" type="submit">${esc(F.submit)}</button>
</form>
<div class="result" data-result hidden aria-live="polite"></div>
<aside class="desk-side"><dl class="facts"><div><dt>${esc(F.dept)}</dt><dd><a href="${urls.dept(loc, d)}">${esc(tr(d.t, loc))}</a></dd></div><div><dt>${esc(F.wait)}</dt><dd>${esc(tr(d.wait, loc))}</dd></div><div><dt>${esc(F.fee)}</dt><dd>${fee} ${esc(F.nu)}</dd></div></dl></aside>
</section>
<section class="wrap band"><h2>${esc(F.related)}</h2><ul class="slips">${APPS.filter((x) => x.dept === a.dept && x.slug !== a.slug).map((x) => appCard(loc, x)).join('')}</ul></section>`;
  return shell(ctx, { title: fill(F.title, { name, form: a.form }), description: fill(F.description, { desc: tr(a.d, loc), form: a.form }), path: urls.app(loc, a), alts: alt(ctx, (l) => urls.app(l, a)), body, page: 'app', ld: [crumbLd(ctx, items)] });
}

function deptsIndex(ctx) {
  const { loc, L } = ctx; const D = L.depts;
  const body = `<section class="corridor"><div class="wrap page-head">${crumbs([[L.site.name, urls.home(loc)], [D.h1, urls.depts(loc)]])}<h1>${esc(D.h1)}</h1><p class="lead">${esc(D.lead)}</p></div><div class="wrap band"><ul class="doors">${DEPTS.map((d) => door(loc, d, L)).join('')}</ul></div></section>`;
  return shell(ctx, { title: D.title, description: D.description, path: urls.depts(loc), alts: alt(ctx, urls.depts), body });
}
function deptPage(ctx, d) {
  const { loc, L } = ctx; const name = tr(d.t, loc);
  const items = [[L.site.name, urls.home(loc)], [L.depts.h1, urls.depts(loc)], [name, urls.dept(loc, d)]];
  const body = `<section class="dept-hero d-${d.slug}">${pic(`dept-${d.slug}`, 'dept-ph', 896, 896, true)}<div class="wrap">${crumbs(items)}<div class="dept-hero-in"><span class="door-plate big"><span class="door-no">${d.no}</span>${icon(d.slug, 54)}</span><div><h1>${esc(name)}</h1><p class="lead">${esc(tr(d.d, loc))}</p><p class="dept-meta"><span>${esc(L.dept.room)} ${d.room}</span><span>${esc(L.dept.wait)}: <b>${esc(tr(d.wait, loc))}</b></span></p></div></div></div></section>
<section class="wrap band"><h2>${esc(L.dept.forms)}</h2><ul class="slips">${APPS.filter((a) => a.dept === d.slug).map((a) => appCard(loc, a)).join('')}</ul></section>
<section class="corridor"><div class="wrap band"><h2>${esc(L.home.depts)}</h2><ul class="doors">${DEPTS.filter((x) => x !== d).map((x) => door(loc, x, L)).join('')}</ul></div></section>`;
  return shell(ctx, { title: fill(L.dept.title, { name }), description: fill(L.dept.description, { desc: tr(d.d, loc) }), path: urls.dept(loc, d), alts: alt(ctx, (l) => urls.dept(l, d)), body, ld: [crumbLd(ctx, items)] });
}

function certsIndex(ctx) {
  const { loc, L } = ctx; const C = L.certs;
  const body = `<div class="wrap page-head">${crumbs([[L.site.name, urls.home(loc)], [C.h1, urls.certs(loc)]])}<h1>${esc(C.h1)}</h1><p class="lead">${esc(C.lead)}</p></div><section class="wrap band"><ul class="certs">${CERTS.map((c) => certCard(loc, c)).join('')}</ul></section>`;
  return shell(ctx, { title: C.title, description: C.description, path: urls.certs(loc), alts: alt(ctx, urls.certs), body });
}
function certPage(ctx, c) {
  const { loc, L } = ctx; const C = L.cert; const name = tr(c.t, loc);
  const items = [[L.site.name, urls.home(loc)], [L.certs.h1, urls.certs(loc)], [name, urls.cert(loc, c)]];
  const body = `<div class="wrap page-head">${crumbs(items)}<h1>${esc(name)}</h1></div>
<section class="wrap desk cert-desk" data-cert="${c.slug}">
<form class="cert-form" data-cert-form><label class="field"><span>${esc(C.yourName)}</span><input name="name" maxlength="50" autocomplete="off" required></label><button class="btn stamp-btn" type="submit">${esc(C.make)}</button></form>
<article class="paper certificate" data-cert-doc><div class="cert-border"><p class="cert-office">${esc(L.site.name)}</p><h2>${esc(name)}</h2><p>${esc(C.certifies)}</p><p class="cert-name" data-cert-name>—</p><p>${esc(tr(c.b, loc))}</p><div class="cert-foot"><span data-cert-ref>NLO-C-000000</span>${seal(L.doc.stampText, 96, 'cert-seal')}<span data-cert-date></span></div></div></article>
<div class="doc-actions" data-cert-actions hidden><button class="btn" type="button" data-cert-dl>${esc(L.form.download)}</button><button class="btn ghost" type="button" data-cert-share>${esc(L.form.share)}</button></div>
</section>
<section class="wrap band"><h2>${esc(C.others)}</h2><ul class="certs">${CERTS.filter((x) => x !== c).map((x) => certCard(loc, x)).join('')}</ul></section>`;
  return shell(ctx, { title: fill(C.title, { name }), description: fill(C.description, { name }), path: urls.cert(loc, c), alts: alt(ctx, (l) => urls.cert(l, c)), body, page: 'cert', ld: [crumbLd(ctx, items)] });
}

function queuePage(ctx) {
  const { loc, L } = ctx; const Q = L.queue;
  const body = `<div class="wrap page-head">${crumbs([[L.site.name, urls.home(loc)], [Q.h1, urls.queue(loc)]])}<h1>${esc(Q.h1)}</h1><p class="lead">${esc(Q.lead)}</p></div>
<section class="wrap queue" data-queue><div class="board wide"><span class="board-label">${esc(L.home.serving)}</span><span class="flip" data-serving>A-0003</span></div>
<div class="queue-me"><div class="ticket shown"><small>${esc(L.home.taken)}</small><b data-q-ticket>B-48291</b><i>${esc(L.site.name)}</i></div><dl class="facts"><div><dt>${esc(Q.ahead)}</dt><dd data-q-ahead>48 288</dd></div><div><dt>${esc(Q.est)}</dt><dd data-q-est>—</dd></div></dl><button class="btn stamp-btn" type="button" data-q-check>${esc(Q.check)}</button></div>
<div class="stages" data-stages><p class="board-label">${esc((XS[loc] || XS.en).stage.label)}</p><ol>${(XS[loc] || XS.en).stage.s.map((t, i) => `<li${i === 0 ? ' class="on"' : ''}><span>${i + 1}</span>${esc(t)}</li>`).join('')}</ol></div>
<ol class="q-log" data-q-log aria-live="polite"></ol></section>`;
  return shell(ctx, { title: Q.title, description: Q.description, path: urls.queue(loc), alts: alt(ctx, urls.queue), body, page: 'queue' });
}
function decisionPage(ctx) {
  const { loc, L } = ctx; const D = L.decision;
  const body = `<div class="wrap page-head"><h1>${esc(D.h1)}</h1></div><section class="wrap desk" data-shared><div class="result" data-result><p class="lead">${esc(D.none)}</p></div><p><a class="btn stamp-btn" href="${urls.apply(loc)}">${esc(D.yours)}</a></p></section>`;
  return shell(ctx, { title: D.title, description: D.description, path: urls.decision(loc), body, page: 'decision', robots: 'noindex,follow' });
}
function testPage(ctx) {
  const { loc, L } = ctx; const T = (XS[loc] || XS.en).test;
  const body = `<div class="wrap narrow page-head">${crumbs([[L.site.name, urls.home(loc)], [T.h1, urls.test(loc)]])}<h1>${esc(T.h1)}</h1><p class="lead">${esc(T.lead)}</p></div>
<section class="wrap narrow quiz" data-test><noscript><p><a href="${urls.apply(loc)}">${esc(L.site.nav.apply)}</a></p></noscript></section>`;
  return shell(ctx, { title: T.title, description: T.description, path: urls.test(loc), alts: alt(ctx, urls.test), body, page: 'test' });
}
function appealPage(ctx) {
  const { loc, L } = ctx; const M = (XS[loc] || XS.en).maze;
  const body = `<div class="wrap narrow page-head">${crumbs([[L.site.name, urls.home(loc)], [M.h1, urls.appeal(loc)]])}<h1>${esc(M.h1)}</h1><p class="lead">${esc(M.lead)}</p></div>
<section class="wrap narrow maze" data-maze><div class="maze-map" data-maze-map aria-hidden="true"></div><div class="maze-card" data-maze-card aria-live="polite"></div><p class="maze-meta" data-maze-meta></p></section>`;
  return shell(ctx, { title: M.title, description: M.description, path: urls.appeal(loc), alts: alt(ctx, urls.appeal), body, page: 'appeal' });
}
function archivePage(ctx) {
  const { loc, L } = ctx; const A = (XS[loc] || XS.en).archive;
  const body = `<div class="wrap page-head">${crumbs([[L.site.name, urls.home(loc)], [A.h1, urls.archive(loc)]])}<h1>${esc(A.h1)}</h1><p class="lead">${esc(A.lead)}</p></div>
<section class="wrap band archive" data-archive-list><p class="empty">${esc(A.empty)}</p></section>`;
  return shell(ctx, { title: A.title, description: A.description, path: urls.archive(loc), alts: alt(ctx, urls.archive), body, page: 'archive', robots: 'noindex,follow' });
}
function wizardPage(ctx) {
  const { loc, L } = ctx; const W = (XS[loc] || XS.en).wiz;
  const body = `<div class="wrap narrow page-head">${crumbs([[L.site.name, urls.home(loc)], [W.h1, urls.wizard(loc)]])}<h1>${esc(W.h1)}</h1><p class="lead">${esc(W.lead)}</p></div>
<section class="wrap narrow quiz wiz" data-wiz><noscript><p><a href="${urls.apply(loc)}">${esc(L.site.nav.apply)}</a></p></noscript></section>
<section class="wrap desk"><div class="result" data-result hidden></div></section>`;
  return shell(ctx, { title: W.title, description: W.description, path: urls.wizard(loc), alts: alt(ctx, urls.wizard), body, page: 'wizard' });
}
function gniPage(ctx) {
  const { loc, L } = ctx; const G = (XS[loc] || XS.en).gni;
  const bars = (key, items) => `<ul class="gni-bars" data-gni-${key}>${items.map(([k, t]) => `<li data-k="${esc(k)}"><span class="gni-t">${esc(t)}</span><span class="gni-bar"><i style="width:0"></i></span><b>—</b></li>`).join('')}</ul>`;
  const body = `<div class="wrap page-head">${crumbs([[L.site.name, urls.home(loc)], [G.h1, urls.gni(loc)]])}<h1>${esc(G.h1)}</h1><p class="lead">${esc(G.lead)}</p></div>
<section class="wrap band gni" data-gni>
<dl class="gni-stats"><div><dt>${esc(G.tests)}</dt><dd data-gni-v="tests">—</dd></div><div><dt>${esc(G.avg)}</dt><dd data-gni-v="avg">—</dd></div><div><dt>${esc(G.filings)}</dt><dd data-gni-v="filings">—</dd></div></dl>
<p class="gni-msg" data-gni-msg hidden></p>
<div class="gni-cols"><div class="paper"><h2>${esc(G.levels)}</h2>${bars('levels', LEVELS.map((l, i) => [i, tr(l.t, loc)]))}</div>
<div class="paper"><h2>${esc(G.depts)}</h2>${bars('depts', DEPTS.map((d) => [d.slug, tr(d.t, loc)]))}</div></div>
<div class="paper"><h2>${esc(G.top)}</h2><ol class="gni-top" data-gni-top></ol></div>
<p class="c-note">${esc(G.note)}</p>
<script type="application/json" id="gni-forms">${json(Object.fromEntries(APPS.map((a) => [a.slug, [tr(a.t, loc), urls.app(loc, a)]])))}</script>
</section>`;
  return shell(ctx, { title: G.title, description: G.description, path: urls.gni(loc), alts: alt(ctx, urls.gni), body, page: 'gni' });
}
function bookPage(ctx) {
  const { loc, L } = ctx; const B = (XS[loc] || XS.en).book;
  const body = `<div class="wrap page-head">${crumbs([[L.site.name, urls.home(loc)], [B.h1, urls.book(loc)]])}<h1>${esc(B.h1)}</h1><p class="lead">${esc(B.lead)}</p></div>
<section class="wrap band book">
<form class="paper book-form" data-book-form><p class="book-rules">${esc(B.rules)}</p>
<label class="book-dept">${esc(B.dept)} <select name="dept"><option value="">${esc(B.deptAny)}</option>${DEPTS.map((d) => `<option value="${d.slug}">${esc(tr(d.t, loc))}</option>`).join('')}</select></label>
<textarea name="body" rows="3" minlength="10" maxlength="280" required placeholder="${esc(B.ph)}"></textarea>
<input class="hp" name="hp" tabindex="-1" autocomplete="off" aria-hidden="true">
<div class="book-row"><span class="book-count" data-book-count>0/280</span><button class="btn stamp-btn" type="submit">${esc(B.submit)}</button></div><p class="book-msg" data-book-msg role="status" hidden></p></form>
<div class="book-filter" role="group"><button type="button" class="btn ghost on" data-book-f="mine" aria-pressed="true">${esc(B.mine)}</button><button type="button" class="btn ghost" data-book-f="all" aria-pressed="false">${esc(B.all)}</button></div>
<ul class="book-list" data-book-list aria-live="polite"></ul><p class="c-note">${esc(B.note)}</p>
<script type="application/json" id="book-depts">${json(Object.fromEntries(DEPTS.map((d) => [d.slug, tr(d.t, loc)])))}</script>
</section>`;
  return shell(ctx, { title: B.title, description: B.description, path: urls.book(loc), alts: alt(ctx, urls.book), body, page: 'book' });
}
function boardPage(ctx) {
  const { loc, L } = ctx; const B = (XS[loc] || XS.en).board;
  const body = `<div class="wrap page-head">${crumbs([[L.site.name, urls.home(loc)], [B.h1, urls.board(loc)]])}<h1>${esc(B.h1)}</h1><p class="lead">${esc(B.lead)}</p></div>
<section class="wrap band"><div class="qboard" data-board>
<div class="qb-top"><span class="qb-name">${esc(L.site.name)}</span><span class="qb-clock" data-board-clock>--:--</span></div>
<div class="qb-main"><div class="qb-now"><span class="board-label">${esc(B.now)}</span><b data-board-now>A-0003</b><span class="qb-win">${esc(B.window)} <i data-board-win>4</i></span></div>
<div class="qb-list"><span class="board-label">${esc(B.called)}</span><ol data-board-list></ol></div></div>
<div class="qb-ticker"><p data-board-ticker>${esc(B.ticker[0])}</p></div>
<div class="qb-tools"><button class="btn ghost" type="button" data-board-sound aria-pressed="false">${esc(B.soundOff)}</button><button class="btn" type="button" data-board-full>${esc(B.full)}</button></div>
</div></section>`;
  return shell(ctx, { title: B.title, description: B.description, path: urls.board(loc), alts: alt(ctx, urls.board), body, page: 'board' });
}
function simplePage(ctx, p) {
  const { loc, L } = ctx; const [h, t] = L.pagesText[p];
  const body = `<div class="wrap narrow page-head">${crumbs([[L.site.name, urls.home(loc)], [h, urls.page(loc, p)]])}<h1>${esc(h)}</h1><p class="prose">${esc(t)}</p></div>`;
  return shell(ctx, { title: `${h} — ${L.site.name}`, description: t.slice(0, 155), path: urls.page(loc, p), alts: alt(ctx, (l) => urls.page(l, p)), body });
}
export function notFound(ctx) {
  const { loc, L } = ctx; const N = L.nf;
  return shell(ctx, { title: N.title, description: N.body, path: `/${loc}/404/`, robots: 'noindex', body: `<div class="wrap narrow nf"><p class="nf-code">404</p><h1>${esc(N.h1)}</h1><p>${esc(N.body)}</p><p><a class="btn stamp-btn" href="${urls.home(loc)}">${esc(N.home)}</a></p></div>` });
}

export async function route(ctx, path) {
  const parts = path.split('/').filter(Boolean).slice(1); const [a, b] = parts;
  const out = (h) => (h ? { html: h } : { html: notFound(ctx), status: 404 });
  if (!parts.length) return out(home(ctx));
  if (parts.length === 2) {
    if (a === 'apply') return out(APP.has(b) && appPage(ctx, APP.get(b)));
    if (a === 'department') return out(DEPT.has(b) && deptPage(ctx, DEPT.get(b)));
    if (a === 'certificate') return out(CERT.has(b) && certPage(ctx, CERT.get(b)));
    return out(null);
  }
  if (parts.length !== 1) return out(null);
  const one = { apply: applyIndex, departments: deptsIndex, certificates: certsIndex, queue: queuePage, decision: decisionPage, test: testPage, appeal: appealPage, archive: archivePage, board: boardPage, wizard: wizardPage, index: gniPage, complaints: bookPage }[a];
  if (one) return out(one(ctx));
  if (PAGES.includes(a)) return out(simplePage(ctx, a));
  return out(null);
}
const pageUrls = (loc) => [urls.home(loc), urls.apply(loc), urls.depts(loc), urls.certs(loc), urls.queue(loc), urls.test(loc), urls.appeal(loc), urls.board(loc), urls.wizard(loc), urls.gni(loc), urls.book(loc), ...PAGES.map((p) => urls.page(loc, p)), ...APPS.map((x) => urls.app(loc, x)), ...DEPTS.map((x) => urls.dept(loc, x)), ...CERTS.map((x) => urls.cert(loc, x))];
export function staticPaths(_d, locales) { return locales.flatMap((loc) => [...pageUrls(loc), urls.decision(loc), urls.archive(loc)]); }
export const searchIndex = () => APPS.map((x) => [x.slug, x.form, x.t.en, x.t.ru]);
export function sitemapFiles(origin, locales, built) {
  const files = {}; const list = [];
  for (const loc of locales) {
    files[`sitemaps/${loc}.xml`] = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${pageUrls(loc).map((x) => `<url><loc>${origin}${x}</loc><lastmod>${built}</lastmod>${locales.map((l) => `<xhtml:link rel="alternate" hreflang="${l}" href="${origin}${x.replace(`/${loc}/`, `/${l}/`)}"/>`).join('')}</url>`).join('\n')}\n</urlset>`;
    list.push(`sitemaps/${loc}.xml`);
  }
  files['sitemap.xml'] = `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${list.map((f) => `<sitemap><loc>${origin}/${f}</loc></sitemap>`).join('\n')}\n</sitemapindex>`;
  return files;
}

const IMG = new URL('./brand/img/', import.meta.url);
const OGP = new URL('./brand/og.png', import.meta.url);
export const extraFiles = () => { const out = {}; try { out['og.png'] = readFileSync(OGP); } catch {} try { for (const f of readdirSync(IMG)) if (f.endsWith('.webp')) out[`img/${f}`] = readFileSync(new URL(f, IMG)); } catch {} return out; };
// llms.txt for AI assistants: what the site is, that it is satire, and a map of its real tools (llmstxt.org).
export function llmsTxt(origin, locales) {
  const u = (p) => `${origin}${p}`, L = 'en';
  const app = (a) => `- [${tr(a.t, L)} (form ${a.form})](${u(urls.app(L, a))}): ${tr(a.d, L)}`;
  return `# Normal Life Office

> A satirical "government office" where you apply for things that ought to be normal (affordable rent, a weekend, a doctor before 2040) and get an official-looking rejection with a stamp, a case number and a legal-sounding reason. Made by Disserio. Nothing here is a real agency, form or decision.

Everything runs in the visitor's browser: names and text typed into applications and certificates are not sent to a server. The exceptions: anonymous counters for the Normality Index and complaints a visitor sends to the public book. Shared decision links carry only the form type, the typed name and the case number. Available in ${locales.length} languages; each page has a language switcher and hreflang links.

## Tools

- [Applications](${u(urls.apply(L))}): 32 forms across 8 departments; each returns a stamped decision document that can be downloaded or shared.
- [Normality test](${u(urls.test(L))}): 10 questions, a verdict in 5 levels and a certificate.
- [Appeal maze](${u(urls.appeal(L))}): a short branching game about appealing a decision.
- [Queue](${u(urls.queue(L))}) and [full-screen call board](${u(urls.board(L))}): a take-a-number queue simulation.
- [Certificates](${u(urls.certs(L))}): printable certificates for small achievements (surviving Monday, answering an email the same day).
- [Application wizard](${u(urls.wizard(L))}): a branching questionnaire that writes an application and returns a decision.
- [Global Normality Index](${u(urls.gni(L))}): real anonymous aggregates of test verdicts and filed forms for the last 30 days.
- [Public complaint book](${u(urls.book(L))}): visitors' complaints, published after human moderation.
- [Departments](${u(urls.depts(L))})

## Forms

${APPS.map(app).join('\n')}

## Languages

${locales.map((l) => `- [${NATIVE[l] || l}](${u(urls.home(l))})`).join('\n')}

## Notes

- Wait times, queue positions and case numbers are generated for fun (simulation), not real data.
- [About](${u(`/${L}/about/`)}), [Privacy](${u(`/${L}/privacy/`)}), [Terms](${u(`/${L}/terms/`)}), contact: info@soavtor.org
- [Sitemap](${u('/sitemap.xml')})
`;
}
