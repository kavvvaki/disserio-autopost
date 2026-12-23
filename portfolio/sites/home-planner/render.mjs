// Roomtrace server-side renderer (runs in the Worker; also importable in Node for tests).
import { adxBlock } from '../../tools/adx.mjs';
import { adPrivacy } from '../../tools/adtext.mjs';
import { CATALOG } from './app/catalog.js';
import { isoSVG, tracePath } from './app/iso.js';
import { standardRoom } from './app/solver.js';
import { stats, analyze } from './app/engine.js';
import { TYPES, TYPE_SLUGS, metricSizes, imperialSizes, sizeSlug, parseSizeSlug, key, toCm, unitsFor, typeFromSlug, FT } from './rooms.mjs';

export const ALL_LOCALES = ['en', 'es', 'de', 'fr', 'pt', 'it', 'nl', 'pl', 'tr', 'ru', 'uk', 'kk', 'vi', 'id'];
const OG = { en: 'en_US', es: 'es_ES', de: 'de_DE', fr: 'fr_FR', pt: 'pt_BR', it: 'it_IT', nl: 'nl_NL', pl: 'pl_PL', tr: 'tr_TR', ru: 'ru_RU', uk: 'uk_UA', kk: 'kk_KZ', vi: 'vi_VN', id: 'id_ID' };
const NATIVE = { en: 'English', es: 'Español', de: 'Deutsch', fr: 'Français', pt: 'Português', it: 'Italiano', nl: 'Nederlands', pl: 'Polski', tr: 'Türkçe', ru: 'Русский', uk: 'Українська', kk: 'Қазақша', vi: 'Tiếng Việt', id: 'Bahasa Indonesia' };
const KEY_IDS = CATALOG.map((c) => c.id);
const GUIDE_SLUGS = { clearances: 'furniture-clearances', beds: 'bed-sizes', sofas: 'sofa-sizes', tables: 'dining-table-sizes' };
const PAGE_SLUGS = ['about', 'methodology', 'privacy', 'terms', 'contact'];

const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const fill = (s, v) => String(s).replace(/\{(\w+)\}/g, (m, k) => (v[k] != null ? v[k] : m));
const strip = (s) => String(s).replace(/<[^>]+>/g, '');
const json = (o) => JSON.stringify(o).replace(/</g, '\\u003c');
function plural(obj, n, loc) { if (typeof obj === 'string') return fill(obj, { n }); const r = new Intl.PluralRules(loc).select(n); return fill(obj[r] || obj.other, { n }); }

const num = (L, v) => { const s = String(Math.round(v * 10) / 10); const [i, d] = s.split('.'); const g = i.length > 3 ? i.replace(/\B(?=(\d{3})+(?!\d))/g, L.meta.dec === ',' ? '\u00a0' : ',') : i; return d ? `${g}${L.meta.dec}${d}` : g; };
export function fmtSize(loc, L, units, w, l) {
  if (units === 'imperial') return `${w} × ${l} ${L.meta.ft}`;
  return `${num(L, w / 100)} × ${num(L, l / 100)} ${L.meta.m}`;
}
export function fmtArea(loc, L, units, w, l) {
  return units === 'imperial' ? `${num(L, w * l)} ${L.meta.sq}` : `${num(L, (w * l) / 10000)} ${L.meta.sqm}`;
}

const urls = {
  home: (loc) => `/${loc}/`,
  rooms: (loc) => `/${loc}/rooms/`,
  type: (loc, t) => `/${loc}/${TYPE_SLUGS[loc][t]}/`,
  room: (loc, t, u, w, l) => `/${loc}/${TYPE_SLUGS[loc][t]}/${sizeSlug(u, w, l)}/`,
  guide: (loc, g) => `/${loc}/guides/${GUIDE_SLUGS[g]}/`,
  page: (loc, p) => `/${loc}/${p}/`,
};

// ---------- data access ----------
export function roomPlan(data, type, units, w, l) {
  const rec = data[key(type, units, w, l)];
  const base = standardRoom(toCm(units, w), toCm(units, l), units);
  if (!rec) return { plan: base, rec: null };
  base.items = rec.i.map(([ix, cx, cy, rot]) => ({ t: KEY_IDS[ix], cx, cy, rot }));
  return { plan: base, rec };
}

// ---------- shell ----------
function shell(ctx, { title, description, path, alts, body, ld = [], robots, config, ogImage, bodyClass = '' }) {
  const { loc, L, origin, assets, site } = ctx;
  const canon = `${origin}${path}`;
  const altLinks = alts && alts.length > 1 ? alts.map(([l, p]) => `<link rel="alternate" hreflang="${l}" href="${origin}${p}">`).join('') + `<link rel="alternate" hreflang="x-default" href="${origin}${(alts.find(([l]) => l === 'en') || alts[0])[1]}">` : '';
  const langMenu = (alts && alts.length > 1 ? alts : ctx.locales.map((l) => [l, urls.home(l)])).map(([l, p]) => `<a href="${p}" hreflang="${l}" lang="${l}"${l === loc ? ' aria-current="true"' : ''}><b>${l.toUpperCase()}</b> ${NATIVE[l]}</a>`).join('');
  const cyr = ['ru', 'uk', 'kk'].includes(loc);
  const S = L.site;
  return `<!doctype html>
<html lang="${loc}" data-theme="dark">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="robots" content="${robots || (site.indexable ? 'index,follow,max-image-preview:large' : 'noindex,follow')}">
<link rel="canonical" href="${canon}">${altLinks}
<meta property="og:type" content="website"><meta property="og:site_name" content="Roomtrace"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${canon}"><meta property="og:locale" content="${OG[loc]}"><meta property="og:image" content="${origin}${ogImage || `/og/${loc}.png`}"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#0a0e13" media="(prefers-color-scheme: dark)"><meta name="theme-color" content="#0a0e13">
<link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="manifest" href="/site.webmanifest">
<link rel="preload" href="/assets/fonts/unbounded-${cyr ? 'cyrillic' : 'latin'}-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/onest-${cyr ? 'cyrillic' : 'latin'}-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<script>try{var t=localStorage.getItem('rt.theme');if(t==='light')document.documentElement.dataset.theme='light'}catch(e){}</script>
<link rel="stylesheet" href="${assets['site.css']}">
${ld.map((j) => `<script type="application/ld+json">${json(j)}</script>`).join('')}
${site.ga4 ? `<script async src="https://www.googletagmanager.com/gtag/js?id=${site.ga4}"></script><script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'granted'});gtag('js',new Date());gtag('config','${site.ga4}')</script>` : ''}
${site.adsense ? `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${site.adsense}" crossorigin="anonymous"></script>` : ''}
</head>
<body class="${bodyClass}">
<a class="skip" href="#main">${esc(S.skip)}</a>
<div class="bg-grid" aria-hidden="true"></div>
<header class="top"><div class="wrap">
<a class="logo" href="${urls.home(loc)}" aria-label="Roomtrace">${LOGO}<span>Room<i>trace</i></span></a>
<nav class="nav" aria-label="main"><a href="${urls.home(loc)}#planner">${esc(S.nav.planner)}</a><a href="${urls.rooms(loc)}">${esc(S.nav.rooms)}</a><a href="${urls.guide(loc, 'clearances')}">${esc(S.nav.guides)}</a><a href="${urls.page(loc, 'about')}">${esc(S.nav.about)}</a></nav>
<div class="tools">
<details class="lang"><summary aria-label="${esc(S.lang)}">${GLOBE}<span>${loc.toUpperCase()}</span></summary><div class="lang-menu">${langMenu}</div></details>
<button class="theme" type="button" aria-label="${esc(S.theme)}" title="${esc(S.theme)}">${MOON}${SUN}</button>
</div>
</div></header>
<main id="main">${body}</main>
${adxBlock(ctx.site?.adsterra, ctx.loc)}
<footer class="foot"><div class="wrap">
<div class="foot-brand">${LOGO}<div><b>Roomtrace</b><p>${esc(S.footer)}</p></div></div>
<nav>${Object.entries(S.legal).map(([k, v]) => `<a href="${urls.page(loc, k)}">${esc(v)}</a>`).join('')}<a href="${urls.rooms(loc)}">${esc(S.nav.rooms)}</a><a href="mailto:info@soavtor.org">info@soavtor.org</a></nav>
<p class="copy">© ${new Date().getUTCFullYear()} <a href="https://disserio.com/">Disserio</a> · ${esc(S.tagline)}</p>
</div></footer>
${config ? `<script type="application/json" id="rt-config">${json(config)}</script><script type="module" src="${assets['app.js']}"></script>` : ''}
<script defer src="${assets['site.js']}"></script>
${site.cfBeacon ? `<script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token":"${site.cfBeacon}"}'></script>` : ''}
</body></html>`;
}

const LOGO = '<svg class="logo-mark" viewBox="0 0 40 40" aria-hidden="true"><rect x="1.5" y="1.5" width="37" height="37" rx="11" fill="none" stroke="currentColor" stroke-opacity=".35"/><path d="M10 30V10h12a6 6 0 0 1 0 12H10" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round"/><path class="logo-trace" d="M20 22l9 8" stroke="var(--trace)" stroke-width="2.6" stroke-linecap="round"/><circle cx="29.5" cy="30.5" r="2.6" fill="var(--trace)"/></svg>';
const GLOBE = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z"/></svg>';
const MOON = '<svg class="i-moon" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/></svg>';
const SUN = '<svg class="i-sun" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';

const appConfig = (ctx, extra) => ({ loc: ctx.loc, ui: ctx.L.ui, items: ctx.L.items, slots: ctx.L.slots, units: ctx.L.meta.units, ...extra });
const crumbs = (items) => `<nav class="crumbs" aria-label="breadcrumb">${items.map(([n, u]) => (u ? `<a href="${u}">${esc(n)}</a>` : `<span aria-current="page">${esc(n)}</span>`)).join('<i>/</i>')}</nav>`;
const crumbLd = (ctx, items) => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items.map(([n, u], i) => ({ '@type': 'ListItem', position: i + 1, name: n, ...(u ? { item: `${ctx.origin}${u}` } : {}) })) });
const faqBlock = (L, faq) => `<section class="faq wrap"><h2>${esc(L.site.faq)}</h2>${faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</section>`;
const faqLd = (faq) => ({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) });
const appLd = (ctx, name, url, desc) => ({ '@context': 'https://schema.org', '@type': 'WebApplication', name, url: `${ctx.origin}${url}`, applicationCategory: 'DesignApplication', operatingSystem: 'Any', inLanguage: ctx.loc, isAccessibleForFree: true, offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' }, description: desc });
const plannerSection = (attrs = '') => `<section id="planner" class="stage"><div class="wrap-wide"><div id="hp-app"${attrs}><div class="app-skeleton" aria-hidden="true"></div></div></div></section>`;

function thumbs(ctx, list) { // iso thumbnails for room-type cards
  return list.map(({ type, units, w, l, href, label, sub }) => {
    const { plan } = roomPlan(ctx.data, type, units, w, l);
    return `<a class="room-card spot" href="${href}"><div class="room-art">${isoSVG(plan, { theme: 'dark', idPrefix: `t-${type}-${w}${l}` })}</div><b>${esc(label)}</b><span>${esc(sub)}</span></a>`;
  }).join('');
}
const POPULAR = { metric: [[300, 340], [340, 400], [400, 460]], imperial: [[10, 12], [12, 14], [14, 16]] };

// ---------- pages ----------
function home(ctx) {
  const { loc, L } = ctx; const H = L.home; const u = L.meta.units;
  const [pw, pl] = POPULAR[u][1];
  const { plan } = roomPlan(ctx.data, 'living-room', u, pw, pl);
  const art = isoSVG(plan, { theme: 'dark', trace: tracePath(plan, 0), idPrefix: 'hero' });
  // before/after demo: a bedroom where the wardrobe blocks the bed
  const demo = standardRoom(320, 380, u);
  demo.items = [{ t: 'bed-eu-160', cx: 160, cy: 100, rot: 0 }, { t: 'nightstand', cx: 57, cy: 20, rot: 0 }, { t: 'nightstand', cx: 263, cy: 20, rot: 0 }, { t: 'wardrobe-150', cx: 290, cy: 165, rot: 90 }];
  const za = analyze(demo);
  const before = isoSVG(demo, { theme: 'dark', idPrefix: 'cmpA' });
  const after = isoSVG(demo, { theme: 'dark', idPrefix: 'cmpB', zones: za.zones, trace: tracePath(demo, 0) });
  const alts = ctx.locales.map((l) => [l, urls.home(l)]);
  const roomCards = thumbs(ctx, TYPES.map((t) => { const [w, l] = POPULAR[u][t === 'nursery' || t === 'kids-room' || t === 'home-office' ? 0 : 1]; return { type: t, units: u, w, l, href: urls.type(loc, t), label: L.ui.types[t], sub: fmtSize(loc, L, u, w, l) }; }));
  const sizes = u === 'imperial' ? [[10, 10], [10, 12], [11, 12], [12, 12], [12, 14], [13, 15], [14, 16], [15, 18]] : [[300, 300], [300, 340], [320, 400], [340, 400], [360, 420], [400, 400], [400, 460], [420, 500]];
  const chips = sizes.flatMap(([w, l], i) => { const t = TYPES[i % TYPES.length]; return `<a href="${urls.room(loc, t, u, w, l)}">${esc(L.ui.types[t])} <b>${esc(fmtSize(loc, L, u, w, l))}</b></a>`; }).join('');
  const span = ['wide', '', '', 'wide', '', ''];
  const body = `
<section class="hero"><div class="aurora" aria-hidden="true"><i></i><i></i><i></i></div>
<div class="hero-art build" data-tilt aria-hidden="true">${art}</div><div class="wrap hero-in">
  <p class="kicker reveal"><span class="dot"></span>${esc(H.kicker)}</p>
  <h1 class="reveal">${H.h1}</h1>
  <p class="lead reveal">${esc(H.lead)}</p>
  <div class="cta-row reveal"><a class="btn primary" href="#planner">${esc(H.cta)}<span aria-hidden="true">→</span></a><a class="btn ghost" href="${urls.rooms(loc)}">${esc(H.cta2)}</a></div>
  <div id="fit-widget" class="fit-card reveal"></div>
  <ul class="stats reveal">${H.stats.map(([n, t]) => `<li><b data-count="${esc(n)}">${esc(n)}</b><span>${esc(t)}</span></li>`).join('')}</ul>
</div></section>
<div class="marquee" aria-label="${esc(H.roomsTitle)}"><div class="marquee-track">${chips}${chips}</div></div>
${plannerSection()}
<section class="compare wrap" data-reveal><div class="sec-head"><h2>${esc(H.compare.title)}</h2><p>${esc(H.compare.lead)}</p></div>
  <div class="cmp" style="--pos:50%"><div class="cmp-pane cmp-a">${before}<span class="cmp-tag">${esc(H.compare.before)}</span></div><div class="cmp-pane cmp-b">${after}<span class="cmp-tag good">${esc(H.compare.after)}</span></div>
  <input class="cmp-range" type="range" min="0" max="100" value="50" aria-label="${esc(H.compare.before)} / ${esc(H.compare.after)}"><span class="cmp-handle" aria-hidden="true"></span></div>
</section>
<section class="bento wrap" data-reveal>${H.features.map(([t, d], i) => `<article class="tile ${span[i]} spot"><div class="tile-art">${BENTO[i]}</div><h3>${esc(t)}</h3><p>${esc(d)}</p></article>`).join('')}</section>
<section class="how wrap" data-reveal><h2>${esc(H.how.title)}</h2><ol class="steps">${H.how.steps.map(([t, d], i) => `<li><span class="n">0${i + 1}</span><h3>${esc(t)}</h3><p>${esc(d)}</p></li>`).join('')}</ol></section>
<section class="rooms-teaser wrap" data-reveal><div class="sec-head"><h2>${esc(H.roomsTitle)}</h2><p>${esc(H.roomsLead)}</p></div><div class="room-grid">${roomCards}</div></section>
<section class="guides wrap" data-reveal><h2>${esc(H.guidesTitle)}</h2><div class="grid-4">${Object.keys(GUIDE_SLUGS).map((g) => `<a class="guide-card spot" href="${urls.guide(loc, g)}"><b>${esc(L.guides[g].h1)}</b><span>${esc(L.guides[g].description)}</span><i>→</i></a>`).join('')}</div></section>
${faqBlock(L, H.faq)}
<div class="mega-word" aria-hidden="true">Room<i>trace</i></div>`;
  return shell(ctx, { title: H.title, description: H.description, path: urls.home(loc), alts, body, bodyClass: 'is-home',
    ld: [appLd(ctx, 'Roomtrace', urls.home(loc), H.description), faqLd(H.faq), { '@context': 'https://schema.org', '@type': 'WebSite', name: 'Roomtrace', url: `${ctx.origin}${urls.home(loc)}`, inLanguage: loc }],
    config: appConfig(ctx, { mode: 'home' }) });
}

// Animated mini-visuals for the bento grid (pure SVG + CSS).
const BENTO = [
  '<svg viewBox="0 0 320 150"><rect x="8" y="8" width="304" height="134" rx="8" class="b-wall"/><rect x="30" y="22" width="90" height="56" rx="4" class="b-box"/><rect x="200" y="22" width="90" height="30" rx="4" class="b-box"/><rect x="200" y="96" width="70" height="40" rx="4" class="b-box"/><path d="M160 142V100H245V60" class="b-trace"/><circle cx="245" cy="60" r="5" class="b-dot"/><path d="M160 142V100H75V84" class="b-trace d2"/><circle cx="75" cy="84" r="5" class="b-dot d2"/></svg>',
  '<svg viewBox="0 0 160 150"><rect x="40" y="16" width="80" height="54" rx="4" class="b-box"/><rect x="40" y="70" width="80" height="46" class="b-zone"/><rect x="92" y="96" width="44" height="36" rx="4" class="b-bad"/></svg>',
  '<svg viewBox="0 0 160 150"><rect x="14" y="14" width="132" height="122" rx="8" class="b-wall"/><rect class="b-box sh1" x="24" y="24" width="54" height="40" rx="4"/><rect class="b-box sh2" x="88" y="84" width="46" height="40" rx="4"/><rect class="b-box sh3" x="24" y="94" width="40" height="30" rx="4"/></svg>',
  '<div class="cube" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></div>',
  '<svg viewBox="0 0 160 150"><path d="M64 88a18 18 0 0 0 26 0l16-16a18 18 0 0 0-26-26l-6 6" class="b-link"/><path d="M96 62a18 18 0 0 0-26 0L54 78a18 18 0 0 0 26 26l6-6" class="b-link l2"/></svg>',
  '<svg viewBox="0 0 160 150"><rect x="44" y="30" width="72" height="92" rx="6" class="b-sheet s3"/><rect x="40" y="24" width="72" height="92" rx="6" class="b-sheet s2"/><rect x="36" y="18" width="72" height="92" rx="6" class="b-sheet"/><rect x="48" y="34" width="48" height="30" rx="3" class="b-box"/><path d="M48 76h44M48 86h30" class="b-line"/></svg>',
];

function roomsHub(ctx) {
  const { loc, L } = ctx; const R = L.rooms;
  const sets = unitsFor(loc);
  const cards = thumbs(ctx, TYPES.map((t) => { const [w, l] = POPULAR[sets[0]][1]; return { type: t, units: sets[0], w, l, href: urls.type(loc, t), label: L.ui.types[t], sub: `${(sets[0] === 'imperial' ? imperialSizes() : metricSizes()).length}+` }; }));
  const body = `<section class="page-hero wrap">${crumbs([['Roomtrace', urls.home(loc)], [R.hubTitle]])}<h1>${esc(R.hubTitle)}</h1><p class="lead">${esc(R.hubLead)}</p></section>
<section class="wrap"><div class="room-grid">${cards}</div></section>`;
  return shell(ctx, { title: `${R.hubTitle} — Roomtrace`, description: R.hubDescription, path: urls.rooms(loc), alts: ctx.locales.map((l) => [l, urls.rooms(l)]), body, ld: [crumbLd(ctx, [['Roomtrace', urls.home(loc)], [R.hubTitle]])] });
}

function typeHub(ctx, type) {
  const { loc, L } = ctx; const R = L.rooms; const T = L.ui.types[type];
  const blocks = unitsFor(loc).map((u) => {
    const sizes = u === 'imperial' ? imperialSizes() : metricSizes();
    const ws = [...new Set(sizes.map((s) => s[0]))];
    const rows = ws.map((w) => `<tr><th>${u === 'imperial' ? `${w} ${L.meta.ft}` : fmtSize(loc, L, u, w, w).split(' × ')[0]}</th><td>${sizes.filter((s) => s[0] === w).map(([, l]) => { const rec = ctx.data[key(type, u, w, l)]; return `<a class="sz ${rec && rec.f.length > 1 ? 'ok' : rec ? 'mid' : 'no'}" href="${urls.room(loc, type, u, w, l)}">${esc(fmtSize(loc, L, u, w, l))}</a>`; }).join('')}</td></tr>`).join('');
    return `<div class="size-matrix"><table>${rows}</table></div>`;
  }).join('');
  const title = `${T} — ${R.hubTitle}`;
  const body = `<section class="page-hero wrap">${crumbs([['Roomtrace', urls.home(loc)], [R.hubTitle, urls.rooms(loc)], [T]])}<h1>${esc(T)}</h1><p class="lead">${esc(R.hubLead)}</p><ul class="tips">${R.tips[type].map((t) => `<li>${esc(t)}</li>`).join('')}</ul></section><section class="wrap">${blocks}</section>`;
  return shell(ctx, { title: `${title} | Roomtrace`, description: `${T}: ${R.hubDescription}`, path: urls.type(loc, type), alts: ctx.locales.map((l) => [l, urls.type(l, type)]), body, ld: [crumbLd(ctx, [['Roomtrace', urls.home(loc)], [R.hubTitle, urls.rooms(loc)], [T]])] });
}

function roomPage(ctx, type, units, w, l) {
  const { loc, L } = ctx; const R = L.rooms;
  const { plan, rec } = roomPlan(ctx.data, type, units, w, l);
  const size = fmtSize(loc, L, units, w, l), area = fmtArea(loc, L, units, w, l);
  const T = L.ui.types[type], typeL = loc === 'de' ? T : T.toLocaleLowerCase(loc);
  const free = `${Math.round(stats(plan).free * 100)}%`;
  const path = L.meta.units === 'imperial' && units === 'imperial' ? '24″' : '60 cm';
  const itemName = (id) => L.items[id] || id;
  const keyItem = rec?.i?.[0] ? KEY_IDS[rec.i[0][0]] : null;
  const fitRows = (rec?.ft || []).map(([ki, st, wth]) => ({ id: KEY_IDS[ki], st, wth: (wth || []).map((s) => L.slots[s] || s) }));
  const listJoin = (arr) => { try { return new Intl.ListFormat(loc, { type: 'conjunction' }).format(arr); } catch { return arr.join(', '); } };
  const lc = (x) => (loc === 'de' ? x : x.charAt(0).toLocaleLowerCase(loc) + x.slice(1));
  const best = rec && keyItem ? listJoin([lc(itemName(keyItem)), ...rec.f.filter((s, i) => i > 0).map((s) => L.slots[s] || s)]) : '';
  const lead = rec ? fill(R.leadFits, { type: T, size, typeL, area, best, free }) : fill(R.leadNone, { type: T, size, typeL, area });
  const vars = { type: T, typeL, size, area, key: itemName(fitRows[0]?.id || keyItem || ''), free, path };
  const title = fill(R.title, vars), description = fill(R.description, vars), h1 = fill(R.h1, vars);
  const target = plan.items.findIndex((it) => !['nightstand', 'coffee-table', 'tv-stand'].includes(it.t));
  const tr = rec ? tracePath(plan, Math.max(0, target)) : null;
  const art = isoSVG(plan, { theme: 'dark', trace: tr, idPrefix: 'room' });
  // neighbours
  const step = units === 'imperial' ? 1 : 20;
  const exists = (W, Ll) => (units === 'imperial' ? imperialSizes() : metricSizes()).some(([a, b]) => a === W && b === Ll);
  const near = [[w - step, l], [w + step, l], [w, l - step], [w, l + step], [w - step, l - step], [w + step, l + step]].filter(([a, b]) => exists(a, b));
  const verdict = (r) => (r.st === 'fits' ? (r.wth.length ? fill(R.fits, { with: listJoin(r.wth) }) : R.fitsBare) : r.st === 'tight' ? R.tight : R.no);
  const fitTable = fitRows.length ? `<table class="fit-table"><thead><tr><th>${esc(R.colPiece)}</th><th>${esc(R.colVerdict)}</th></tr></thead><tbody>${fitRows.map((r) => `<tr class="st-${r.st}"><td>${esc(itemName(r.id))}</td><td><span class="pill">${esc(verdict(r))}</span></td></tr>`).join('')}</tbody></table>` : '';
  const firstFit = fitRows.find((r) => r.st !== 'no'); const top = fitRows[0];
  const faq = [];
  if (top) faq.push([fill(R.faqFit, { ...vars, key: itemName(top.id) }), top.st === 'no' ? fill(R.faqFitNo, { ...vars, key: itemName(top.id), alt: firstFit ? itemName(firstFit.id) : '—' }) : fill(R.faqFitYes, { ...vars, key: itemName(top.id), extra: top.wth.length ? fill(R.fits, { with: listJoin(top.wth) }) + '.' : '' })]);
  faq.push([fill(R.faqArea, vars), fill(R.faqAreaA, vars)]);
  const alts = units === 'imperial' ? [['en', urls.room('en', type, units, w, l)]] : ctx.locales.map((lc) => [lc, urls.room(lc, type, units, w, l)]);
  const cr = [['Roomtrace', urls.home(loc)], [T, urls.type(loc, type)], [size]];
  const body = `
<section class="room-hero"><div class="wrap room-hero-in">
  <div class="room-copy">${crumbs(cr)}<h1>${esc(h1)}</h1><p class="lead">${esc(lead)}</p>
  <ul class="chips"><li>${esc(area)}</li><li>${esc(free)} ${esc(L.ui.free)}</li><li>${esc(L.ui.path)}: ${esc(path)}</li></ul>
  <a class="btn primary" href="#planner">${esc(R.openPlanner)}</a></div>
  <div class="room-art-xl" aria-hidden="true">${art}</div>
</div></section>
<section class="wrap sec"><div class="sec-head"><h2>${esc(R.layoutTitle)}</h2><p>${esc(fill(R.layoutNote, vars))}</p></div></section>
${plannerSection(` data-room="${esc(type)}"`)}
<section class="wrap sec two-col">
  <div><h2>${esc(fill(R.fitTitle, vars))}</h2>${fitTable}</div>
  <div><h2>${esc(fill(R.tipsTitle, vars))}</h2><ul class="tips">${R.tips[type].map((t) => `<li>${esc(t)}</li>`).join('')}</ul><h3>${esc(R.checkedTitle)}</h3><p class="muted">${esc(fill(R.checked, vars))}</p></div>
</section>
<section class="wrap sec links"><h2>${esc(R.similar)}</h2><div class="chip-links">${near.map(([a, b]) => `<a href="${urls.room(loc, type, units, a, b)}">${esc(T)} ${esc(fmtSize(loc, L, units, a, b))}</a>`).join('')}</div>
<h2>${esc(fill(R.otherTypes, vars))}</h2><div class="chip-links">${TYPES.filter((t) => t !== type).map((t) => `<a href="${urls.room(loc, t, units, w, l)}">${esc(L.ui.types[t])} ${esc(size)}</a>`).join('')}</div></section>
${faqBlock(L, faq)}`;
  return shell(ctx, { title: `${title} | Roomtrace`, description, path: urls.room(loc, type, units, w, l), alts, body,
    ld: [crumbLd(ctx, cr), faqLd(faq), appLd(ctx, h1, urls.room(loc, type, units, w, l), description)],
    config: appConfig(ctx, { mode: 'room', type, plan }) });
}

function guide(ctx, g) {
  const { loc, L } = ctx; const G = L.guides[g];
  const table = `<table class="data"><thead><tr>${G.cols.map((c) => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${G.rows.map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  const cr = [['Roomtrace', urls.home(loc)], [L.site.nav.guides], [G.h1]];
  const body = `<section class="page-hero wrap">${crumbs(cr)}<h1>${esc(G.h1)}</h1><p class="lead">${esc(G.intro)}</p></section>
<article class="prose wrap">${table}${fill(G.body, { rooms: urls.rooms(loc) })}<p><a class="btn primary" href="${urls.home(loc)}#planner">${esc(L.site.open)}</a></p></article>
<section class="guides wrap"><h2>${esc(L.site.related)}</h2><div class="grid-4">${Object.keys(GUIDE_SLUGS).filter((x) => x !== g).map((x) => `<a class="guide-card" href="${urls.guide(loc, x)}"><b>${esc(L.guides[x].h1)}</b><span>${esc(L.guides[x].description)}</span><i>→</i></a>`).join('')}<a class="guide-card" href="${urls.rooms(loc)}"><b>${esc(L.rooms.hubTitle)}</b><span>${esc(L.rooms.hubDescription)}</span><i>→</i></a></div></section>`;
  return shell(ctx, { title: `${G.title} | Roomtrace`, description: G.description, path: urls.guide(loc, g), alts: ctx.locales.map((l) => [l, urls.guide(l, g)]), body,
    ld: [crumbLd(ctx, cr), { '@context': 'https://schema.org', '@type': 'Article', headline: G.h1, description: G.description, inLanguage: loc, dateModified: ctx.built, publisher: { '@type': 'Organization', name: 'Roomtrace' }, mainEntityOfPage: `${ctx.origin}${urls.guide(loc, g)}` }] });
}

function simplePage(ctx, p) {
  const { loc, L } = ctx; const P = L.pages[p];
  const form = P.form ? `<p class="contact-mail"><a href="mailto:info@soavtor.org">info@soavtor.org</a></p><form class="contact" data-ok="${esc(P.form.ok)}" data-err="${esc(P.form.err)}"><input type="hidden" name="site" value="home-planner"><input type="hidden" name="locale" value="${loc}"><label>${esc(P.form.name)}<input name="name" maxlength="80" autocomplete="name"></label><label>${esc(P.form.email)}<input name="email" type="email" required maxlength="120" autocomplete="email"></label><label>${esc(P.form.topic)}<select name="topic">${P.form.topics.map((t) => `<option>${esc(t)}</option>`).join('')}</select></label><label>${esc(P.form.message)}<textarea name="message" required rows="6" maxlength="4000"></textarea></label><input name="website" tabindex="-1" autocomplete="off" class="hp" aria-hidden="true"><button class="btn primary" type="submit">${esc(P.form.send)}</button><p class="form-status" role="status"></p></form>` : '';
  const body = `<section class="page-hero wrap">${crumbs([['Roomtrace', urls.home(loc)], [P.h1]])}<h1>${esc(P.h1)}</h1></section><article class="prose wrap">${p === 'privacy' ? adPrivacy(P.body, loc, 'Roomtrace') : P.body}${form}</article>`;
  return shell(ctx, { title: P.title, description: P.description, path: urls.page(loc, p), alts: ctx.locales.map((l) => [l, urls.page(l, p)]), body });
}

export function notFound(ctx) {
  const { loc, L } = ctx;
  const body = `<section class="page-hero wrap nf"><h1>${esc(L.site.notFound)}</h1><p class="lead">${esc(L.site.notFoundText)}</p><a class="btn primary" href="${urls.home(loc)}#planner">${esc(L.site.open)}</a></section>`;
  return shell(ctx, { title: `${L.site.notFound} — Roomtrace`, description: '', path: `/${loc}/404/`, body, robots: 'noindex,follow' });
}

// ---------- router ----------
export function route(ctx, path) {
  const seg = path.split('/').filter(Boolean);
  const [, a, b, c] = seg;
  if (seg.length === 1) return { html: home(ctx) };
  if (a === 'rooms' && seg.length === 2) return { html: roomsHub(ctx) };
  if (a === 'guides' && b && seg.length === 3) { const g = Object.keys(GUIDE_SLUGS).find((k) => GUIDE_SLUGS[k] === b); if (g) return { html: guide(ctx, g) }; }
  if (PAGE_SLUGS.includes(a) && seg.length === 2) return { html: simplePage(ctx, a) };
  const type = typeFromSlug(ctx.loc, a);
  if (type && seg.length === 2) return { html: typeHub(ctx, type) };
  if (type && seg.length === 3 && !c) {
    const s = parseSizeSlug(b);
    if (s && (s.units === 'metric' || ctx.loc === 'en') && (s.units === 'imperial' ? imperialSizes() : metricSizes()).some(([x, y]) => x === s.w && y === s.l)) return { html: roomPage(ctx, type, s.units, s.w, s.l) };
  }
  return { html: notFound(ctx), status: 404 };
}

// ---------- sitemaps ----------
export function sitemapIndex(origin, locales) {
  return `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${locales.map((l) => `<sitemap><loc>${origin}/sitemaps/${l}.xml</loc></sitemap>`).join('')}</sitemapindex>`;
}
export function localeUrls(loc) {
  const out = [urls.home(loc), urls.rooms(loc), ...Object.keys(GUIDE_SLUGS).map((g) => urls.guide(loc, g)), ...PAGE_SLUGS.map((p) => urls.page(loc, p))];
  for (const t of TYPES) {
    out.push(urls.type(loc, t));
    for (const u of unitsFor(loc)) for (const [w, l] of (u === 'imperial' ? imperialSizes() : metricSizes())) out.push(urls.room(loc, t, u, w, l));
  }
  return out;
}
export function sitemap(origin, loc, lastmod) {
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${localeUrls(loc).map((u) => `<url><loc>${origin}${u}</loc><lastmod>${lastmod}</lastmod></url>`).join('\n')}\n</urlset>`;
}
export const _test = { urls, FT };

const FEAT_ICONS = [
  '<svg viewBox="0 0 48 48"><rect x="6" y="6" width="36" height="36" rx="4" class="ln"/><rect x="10" y="10" width="14" height="10" class="bx"/><path d="M32 42V30H16" class="tr"/><circle cx="16" cy="30" r="2.5" class="dt"/></svg>',
  '<svg viewBox="0 0 48 48"><rect x="12" y="8" width="24" height="16" class="bx"/><rect x="12" y="24" width="24" height="12" class="hz"/><path d="M8 40h32" class="ln"/></svg>',
  '<svg viewBox="0 0 48 48"><rect x="6" y="8" width="16" height="14" class="bx"/><rect x="26" y="26" width="16" height="14" class="bx"/><path d="M14 26v8h8M34 22v-8h-8" class="tr"/></svg>',
  '<svg viewBox="0 0 48 48"><path d="M24 6l16 9v18l-16 9-16-9V15z" class="ln"/><path d="M24 24l16-9M24 24v18M24 24L8 15" class="ln"/><path d="M16 28l8 5 8-5" class="tr"/></svg>',
  '<svg viewBox="0 0 48 48"><path d="M20 28a7 7 0 0 0 10 0l6-6a7 7 0 0 0-10-10l-2 2" class="tr"/><path d="M28 20a7 7 0 0 0-10 0l-6 6a7 7 0 0 0 10 10l2-2" class="ln"/></svg>',
  '<svg viewBox="0 0 48 48"><rect x="10" y="6" width="28" height="36" rx="3" class="ln"/><path d="M16 16h16M16 22h10" class="ln"/><rect x="16" y="28" width="16" height="8" class="bx"/></svg>',
];
