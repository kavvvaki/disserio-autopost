// Roomtrace server-side renderer (runs in the Worker; also importable in Node for tests).
import { extra as extraWords } from './v2/extra.mjs';
import { themeHead, themeButton } from '../../tools/theme.mjs';
import { adxBlock } from '../../tools/adx.mjs';
import { QUIET } from '../../tools/siteads.mjs';
import { adPrivacy } from '../../tools/adtext.mjs';
import { CATALOG } from './app/catalog.js';
import { isoSVG, tracePath } from './app/iso.js';
import { standardRoom } from './app/solver.js';
import { stats, analyze } from './app/engine.js';
import { planSVG } from './app/mini.js';
import { unpack } from './app/variants.js';
import { layoutCardHTML } from './app/layhtml.js';
import { fitText } from './app/fittext.js';
import { throughDoor, aroundCorner, standUp, PRESETS } from './app/fitcheck.js';
import V2 from './v2/index.mjs'; import { FIT_SLUG, words as fitWords } from './v2/fitpages.mjs';
import cfg from './site.config.mjs';
import { NATIVE, ogLocale, isRtl, fitTitle } from '../../tools/words.mjs';
import { TYPES, TYPE_SLUGS, metricSizes, imperialSizes, sizeSlug, parseSizeSlug, key, toCm, unitsFor, typeFromSlug, FT } from './rooms.mjs';

export const ALL_LOCALES = cfg.locales;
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
  fitHub: (loc) => `/${loc}/will-it-fit/`,
  fit: (loc, k) => `/${loc}/will-it-fit/${FIT_SLUG[k]}/`,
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
  title = fitTitle(title);
  const { loc, L, origin, assets, site } = ctx;
  const canon = `${origin}${path}`;
  const altLinks = alts && alts.length > 1 ? alts.map(([l, p]) => `<link rel="alternate" hreflang="${l}" href="${origin}${p}">`).join('') + `<link rel="alternate" hreflang="x-default" href="${origin}${(alts.find(([l]) => l === 'en') || alts[0])[1]}">` : '';
  const langMenu = (alts && alts.length > 1 ? alts : ctx.locales.map((l) => [l, urls.home(l)])).map(([l, p]) => `<a href="${p}" hreflang="${l}" lang="${l}"${l === loc ? ' aria-current="true"' : ''}><b>${l.toUpperCase()}</b> ${NATIVE[l]}</a>`).join('');
  const cyr = ['ru', 'uk', 'kk'].includes(loc);
  const S = L.site; const N = V2[loc].nav;
  return `<!doctype html>
<html lang="${loc}"${isRtl(loc) ? ' dir="rtl"' : ''} data-theme="light">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="robots" content="${robots || (site.indexable ? 'index,follow,max-image-preview:large' : 'noindex,follow')}">
<link rel="canonical" href="${canon}">${altLinks}
<meta property="og:type" content="website"><meta property="og:site_name" content="Roomtrace"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${canon}"><meta property="og:locale" content="${ogLocale(loc)}"><meta property="og:image" content="${origin}${ogImage || `/og/${loc}.png`}"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#E9EEE7">
<link rel="icon" href="/favicon.ico" sizes="48x48"><link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/apple-touch-icon.png"><link rel="manifest" href="/site.webmanifest">
<link rel="preload" href="/assets/fonts/piazzolla-${cyr ? 'cyrillic' : 'latin'}-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/onest-${cyr ? 'cyrillic' : 'latin'}-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
${themeHead('rt.theme')}<link rel="stylesheet" href="${assets['site.css']}">
${ld.map((j) => `<script type="application/ld+json">${json(j)}</script>`).join('')}
${site.ga4 ? `<script async src="https://www.googletagmanager.com/gtag/js?id=${site.ga4}"></script><script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'granted'});gtag('js',new Date());gtag('config','${site.ga4}')</script>` : ''}
${site.adsense ? `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${site.adsense}" crossorigin="anonymous"></script>` : ''}
</head>
<body class="${bodyClass}">
<a class="skip" href="#main">${esc(S.skip)}</a>
<header class="top"><div class="wrap">
<a class="logo" href="${urls.home(loc)}" aria-label="Roomtrace">${LOGO}<span>Roomtrace</span></a>
<nav class="nav" aria-label="main"><a href="${urls.home(loc)}#layouts">${esc(N.layouts)}</a><a href="${urls.fitHub(loc)}">${esc(N.fit)}</a><a href="${urls.home(loc)}#planner">${esc(N.planner)}</a><a href="${urls.rooms(loc)}">${esc(N.rooms)}</a><a href="${urls.guide(loc, 'clearances')}">${esc(N.guides)}</a></nav>
<div class="tools">
${themeButton(loc, 'th')}
<details class="lang"><summary aria-label="${esc(S.lang)}">${GLOBE}<span>${loc.toUpperCase()}</span></summary><div class="lang-menu">${langMenu}</div></details>
</div>
</div></header>
<main id="main">${body}</main>
${QUIET.test(path) ? '' : adxBlock(ctx.site?.adsterra, ctx.loc)}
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

const LOGO = '<svg class="logo-mark" viewBox="0 0 32 32" aria-hidden="true"><rect x="3" y="3" width="26" height="26" rx="3" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M3 21h7a8 8 0 0 0-7-8" fill="none" stroke="currentColor" stroke-width="1.6"/><rect x="15" y="7" width="10" height="12" rx="1.5" fill="var(--sage)"/></svg>';
const GLOBE = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z"/></svg>';
const MOON = '<svg class="i-moon" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/></svg>';
const SUN = '<svg class="i-sun" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';

const appConfig = (ctx, extra) => ({ path: ctx.L.meta.units === 'imperial' ? '24″' : `60 ${ctx.L.meta.cm}`, loc: ctx.loc, ui: ctx.L.ui, items: { ...ctx.L.items, 'wall-part': extraWords(ctx.loc).wall }, x: extraWords(ctx.loc), slots: ctx.L.slots, units: ctx.L.meta.units, v2: { lay: V2[ctx.loc].lay, fit: V2[ctx.loc].fit, home: V2[ctx.loc].home, types: ctx.L.ui.types, meta: ctx.L.meta }, ...extra });
const crumbsBar = (items) => `<div class="wrap crumbs-bar">${crumbs(items)}</div>`;
const crumbs = (items) => `<nav class="crumbs" aria-label="breadcrumb">${items.map(([n, u]) => (u ? `<a href="${u}">${esc(n)}</a>` : `<span aria-current="page">${esc(n)}</span>`)).join('<i>/</i>')}</nav>`;
const crumbLd = (ctx, items) => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items.map(([n, u], i) => ({ '@type': 'ListItem', position: i + 1, name: n, ...(u ? { item: `${ctx.origin}${u}` } : {}) })) });
const faqBlock = (L, faq) => `<section class="faq wrap"><h2>${esc(L.site.faq)}</h2>${faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</section>`;
const faqLd = (faq) => ({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) });
const appLd = (ctx, name, url, desc) => ({ '@context': 'https://schema.org', '@type': 'WebApplication', name, url: `${ctx.origin}${url}`, applicationCategory: 'DesignApplication', operatingSystem: 'Any', inLanguage: ctx.loc, isAccessibleForFree: true, offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' }, description: desc });
const plannerSection = (attrs = '') => `<section id="planner" class="stage"><div class="wrap-wide"><div id="hp-app"${attrs}><div class="app-skeleton" aria-hidden="true"></div></div></div></section>`;

function thumbs(ctx, list) { // top-view thumbnails for room-type cards
  return list.map(({ type, units, w, l, href, label, sub }) => {
    const { plan } = roomPlan(ctx.data, type, units, w, l);
    return `<a class="room-card" href="${href}"><div class="room-art">${planSVG(plan, { names: { ...ctx.L.items, __title: `${ctx.L.ui.types[type]} ${fmtSize(ctx.loc, ctx.L, units, w, l)}` }, labels: false })}</div><b>${esc(label)}</b><span>${esc(sub)}</span></a>`;
  }).join('');
}
const POPULAR = { metric: [[300, 340], [340, 400], [400, 460]], imperial: [[10, 12], [12, 14], [14, 16]] };

// ---------- pages ----------

// Three checked layouts: cards rendered here (no layout shift), recomputed in the browser when the size changes.
function layoutsBlock(ctx, { type, units, w, l, heading, lead, hTag = 'h1' }) {
  const { loc, L } = ctx; const V = V2[loc]; const Y = V.lay;
  const rec = ctx.data[key(type, units, w, l)];
  const base = standardRoom(toCm(units, w), toCm(units, l), units);
  const list = (rec?.v || []).map((p) => unpack(p, KEY_IDS));
  const path = units === 'imperial' ? '24″' : `60 ${L.meta.cm}`;
  const cards = list.map((lay, i) => layoutCard(ctx, { ...base, items: lay.items }, lay, i, path, type)).join('');
  const types = TYPES.map((t) => `<option value="${t}"${t === type ? ' selected' : ''}>${esc(L.ui.types[t])}</option>`).join('');
  const val = (v) => (units === 'imperial' ? String(v) : num(L, v / 100));
  const unit = units === 'imperial' ? V.home.unitFt : V.home.unitM;
  const empty = list.length ? (list.length < 3 ? `<p class="lay-msg">${esc(fill(Y.fewer, { n: list.length }))}</p>` : '') : `<p class="lay-msg bad">${esc(Y.none)}</p>`;
  return `<section id="layouts" class="lay-sec"><div class="wrap">
<div class="lay-head"><${hTag}>${esc(heading)}</${hTag}><p class="lead">${esc(lead)}</p></div>
<form class="lay-form" data-lay data-units="${units}" data-type="${type}" data-w="${w}" data-l="${l}" action="${urls.home(loc)}#layouts">
<label class="f-type"><span>${esc(V.home.type)}</span><select name="type">${types}</select></label>
<label class="f-num"><span>${esc(V.home.width)}</span><span class="in-u"><input name="w" inputmode="decimal" value="${val(w)}" autocomplete="off"><i>${esc(unit)}</i></span></label>
<span class="f-x" aria-hidden="true">×</span>
<label class="f-num"><span>${esc(V.home.length)}</span><span class="in-u"><input name="l" inputmode="decimal" value="${val(l)}" autocomplete="off"><i>${esc(unit)}</i></span></label>
<button class="btn primary" type="submit">${esc(V.home.go)}</button>
</form>
<p class="lay-size" data-lay-size>${esc(L.ui.types[type])} · ${esc(fmtSize(loc, L, units, w, l))} · ${esc(fmtArea(loc, L, units, w, l))}</p>
<div class="lay-cards" data-lay-cards>${cards}</div><div data-lay-msg>${empty}</div>
<p class="lay-note">${esc(V.home.assume)}</p>
</div></section>`;
}
const layoutCard = (ctx, plan, lay, i, path, type) => layoutCardHTML(plan, lay, i, { Y: V2[ctx.loc].lay, names: ctx.L.items, path, type });

// "Will it fit?" — three checks, inputs rendered with defaults and a computed first answer.
function fitBlock(ctx, one) { // one: the piece of this page, chosen in every check
  const { loc, L } = ctx; const F = V2[loc].fit; const imp = L.meta.units === 'imperial';
  const u = imp ? 'in' : L.meta.cm; const cv = (cm) => (imp ? Math.round(cm / 2.54) : Math.round(cm));
  const field = (name, label, v) => `<label><span>${esc(label)}</span><span class="in-u"><input name="${name}" inputmode="decimal" value="${v === '' ? '' : cv(v)}" autocomplete="off"${v === '' ? ' placeholder="—"' : ''}><i>${esc(u)}</i></span></label>`;
  const dimsOf = (k) => PRESETS.find((p) => p[0] === k)[1];
  const item = (sel) => { const [w, d, h] = dimsOf(sel); return `<label class="f-item"><span>${esc(F.item)}</span><select name="preset">${PRESETS.map(([k]) => `<option value="${k}"${k === sel ? ' selected' : ''}>${esc(F.presets[k])}</option>`).join('')}<option value="custom">${esc(F.custom)}</option></select></label><div class="f-dims">${field('w', F.w, w)}${field('d', F.d, d)}${field('h', F.h, h)}</div>`; };
  const s1 = one || 'sofa3', s3 = one || 'wardrobe', sofa = dimsOf(s1), wr = dimsOf(s3);
  const r1 = fitText.door(F, throughDoor(sofa, { w: 80, h: 200 }), u, cv);
  const r2 = fitText.corner(F, aroundCorner(sofa, { a: 110, b: 100, h: 250 }), u, cv);
  const r3 = fitText.stand(F, standUp({ w: wr[0], d: wr[1], h: wr[2] }, { ceiling: 250, niche: 0 }), u, cv, 250);
  const tab = (id, on) => `<button type="button" role="tab" id="fit-t-${id}" aria-controls="fit-p-${id}" aria-selected="${on}"${on ? '' : ' tabindex="-1"'}>${FIT_ICON[id]}<span>${esc(F.tabs[id])}</span></button>`;
  const panel = (id, on, body, res) => `<form class="fit-panel" id="fit-p-${id}" role="tabpanel" aria-labelledby="fit-t-${id}" data-fit="${id}"${on ? '' : ' hidden'}>${body}<button class="btn primary" type="submit">${esc(F.check)}</button><div class="fit-res ${res.cls}" aria-live="polite">${res.html}</div></form>`;
  return `<section id="fit" class="fit-sec"><div class="wrap fit-in">
<div class="fit-head"><h2>${esc(F.title)}</h2><p class="lead">${esc(F.lead)}</p><p class="fit-note">${esc(F.note)}</p>${one ? '' : `<p><a href="${urls.fitHub(loc)}">${esc(fitWords(loc).hub)}</a></p>`}</div>
<div class="fit-box" data-units="${imp ? 'imperial' : 'metric'}"><div class="fit-tabs" role="tablist">${tab('door', true)}${tab('corner', false)}${tab('stand', false)}</div>
${panel('door', true, `${item(s1)}<div class="f-dims two">${field('dw', F.doorW, 80)}${field('dh', F.doorH, 200)}</div>`, r1)}
${panel('corner', false, `${item(s1)}<div class="f-dims">${field('a', F.a, 110)}${field('b', F.b, 100)}${field('ch', F.clear, 250)}</div>`, r2)}
${panel('stand', false, `${item(s3)}<div class="f-dims two">${field('ceil', F.ceiling, 250)}${field('niche', F.niche, '')}</div>`, r3)}
</div></div></section>`;
}
const FIT_ICON = {
  door: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 21V4h10v17M3 21h14M15 6l5 2v13"/></svg>',
  corner: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 4h18M3 4v16M9 10h12M9 10v10"/></svg>',
  stand: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 21h16M8 21V5h8v16M3 3h18"/></svg>',
};

function home(ctx) {
  const { loc, L } = ctx; const H = L.home; const V = V2[loc]; const u = L.meta.units;
  const [w, l] = u === 'imperial' ? [12, 14] : [340, 400];
  const alts = ctx.locales.map((x) => [x, urls.home(x)]);
  const roomCards = thumbs(ctx, TYPES.map((t) => { const [pw, pl] = POPULAR[u][t === 'nursery' || t === 'kids-room' || t === 'home-office' ? 0 : 1]; return { type: t, units: u, w: pw, l: pl, href: urls.type(loc, t), label: L.ui.types[t], sub: fmtSize(loc, L, u, pw, pl) }; }));
  const sizes = u === 'imperial' ? [[10, 10], [10, 12], [11, 12], [12, 12], [12, 14], [13, 15], [14, 16], [15, 18]] : [[300, 300], [300, 340], [320, 400], [340, 400], [360, 420], [400, 400], [400, 460], [420, 500]];
  const chips = TYPES.slice(0, 4).map((t) => `<div class="size-row"><b>${esc(L.ui.types[t])}</b><div>${sizes.map(([a, b]) => `<a href="${urls.room(loc, t, u, a, b)}">${esc(fmtSize(loc, L, u, a, b))}</a>`).join('')}</div></div>`).join('');
  const body = `
${layoutsBlock(ctx, { type: 'bedroom', units: u, w, l, heading: V.home.h1, lead: V.home.lead })}
${fitBlock(ctx)}
<section class="plan-sec"><div class="wrap"><div class="sec-head"><h2>${esc(V.home.plannerTitle)}</h2><p>${esc(V.home.plannerLead)}</p></div></div>${plannerSection()}</section>
<section class="rooms-sec wrap"><div class="sec-head"><h2>${esc(V.home.roomsTitle)}</h2><p>${esc(V.home.roomsLead)}</p></div><div class="room-grid">${roomCards}</div><div class="size-rows">${chips}</div></section>
<section class="guides wrap"><h2>${esc(V.home.guidesTitle)}</h2><div class="grid-4">${Object.keys(GUIDE_SLUGS).map((g) => `<a class="guide-card" href="${urls.guide(loc, g)}"><b>${esc(L.guides[g].h1)}</b><span>${esc(L.guides[g].description)}</span></a>`).join('')}</div></section>
${faqBlock(L, H.faq)}`;
  return shell(ctx, { title: V.home.title, description: V.home.description, path: urls.home(loc), alts, body, bodyClass: 'is-home',
    ld: [appLd(ctx, 'Roomtrace', urls.home(loc), V.home.description), faqLd(H.faq), { '@context': 'https://schema.org', '@type': 'WebSite', name: 'Roomtrace', url: `${ctx.origin}${urls.home(loc)}`, inLanguage: loc }],
    config: appConfig(ctx, { mode: 'home', lay: layCfg(ctx, 'bedroom', u, w, l) }) });
}
const layCfg = (ctx, type, units, w, l) => ({ type, units, w, l, v: ctx.data[key(type, units, w, l)]?.v || [] });

function sizeRange(loc, L, u) {
  const all = u === 'imperial' ? imperialSizes() : metricSizes();
  const [a, b] = all[0], [c, d] = all[all.length - 1];
  return `${fmtSize(loc, L, u, a, b)} – ${fmtSize(loc, L, u, c, d)}`;
}

function roomsHub(ctx) {
  const { loc, L } = ctx; const R = L.rooms;
  const sets = unitsFor(loc);
  const cards = thumbs(ctx, TYPES.map((t) => { const [w, l] = POPULAR[sets[0]][1]; return { type: t, units: sets[0], w, l, href: urls.type(loc, t), label: L.ui.types[t], sub: sizeRange(loc, L, sets[0]) }; }));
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
  const path = L.meta.units === 'imperial' && units === 'imperial' ? '24″' : `60 ${L.meta.cm}`;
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
  // neighbours
  const step = units === 'imperial' ? 1 : 20;
  const exists = (W, Ll) => (units === 'imperial' ? imperialSizes() : metricSizes()).some(([a, b]) => a === W && b === Ll);
  const near = [[w - step, l], [w + step, l], [w, l - step], [w, l + step], [w - step, l - step], [w + step, l + step]].filter(([a, b]) => exists(a, b));
  const verdict = (r) => (r.st === 'fits' ? (r.wth.length ? fill(R.fits, { with: listJoin(r.wth) }) : R.fitsBare) : r.st === 'tight' ? R.tight : R.no);
  const fitTable = fitRows.length ? `<table class="fit-table"><thead><tr><th>${esc(R.colPiece)}</th><th>${esc(R.colVerdict)}</th></tr></thead><tbody>${fitRows.map((r) => `<tr class="st-${r.st}"><td>${esc(itemName(r.id))}</td><td><span class="pill">${esc(verdict(r))}</span></td></tr>`).join('')}</tbody></table>` : '';
  const firstFit = fitRows.find((r) => r.st !== 'no'); const top = fitRows[0];
  const faq = [];
  if (top) faq.push([fill(R.faqFit, { ...vars, key: lc(itemName(top.id)) }), top.st === 'no' ? fill(R.faqFitNo, { ...vars, key: itemName(top.id), alt: firstFit ? itemName(firstFit.id) : '—' }) : fill(R.faqFitYes, { ...vars, key: itemName(top.id), extra: top.wth.length ? fill(R.fits, { with: listJoin(top.wth) }) + '.' : '' })]);
  faq.push([fill(R.faqArea, vars), fill(R.faqAreaA, vars)]);
  const alts = units === 'imperial' ? [['en', urls.room('en', type, units, w, l)]] : ctx.locales.map((lc) => [lc, urls.room(lc, type, units, w, l)]);
  const cr = [['Roomtrace', urls.home(loc)], [T, urls.type(loc, type)], [size]];
  const body = `
${crumbsBar(cr)}
${layoutsBlock(ctx, { type, units, w, l, heading: h1, lead })}
<section class="plan-sec"><div class="wrap"><div class="sec-head"><h2>${esc(V2[loc].home.plannerTitle)}</h2><p>${esc(fill(R.layoutNote, vars))}</p></div></div>
${plannerSection(` data-room="${esc(type)}"`)}</section>
<section class="wrap sec two-col">
  <div><h2>${esc(fill(R.fitTitle, vars))}</h2>${fitTable}</div>
  <div><h2>${esc(fill(R.tipsTitle, vars))}</h2><ul class="tips">${R.tips[type].map((t) => `<li>${esc(t)}</li>`).join('')}</ul><h3>${esc(R.checkedTitle)}</h3><p class="muted">${esc(fill(R.checked, vars))}</p></div>
</section>
<section class="wrap sec links"><h2>${esc(R.similar)}</h2><div class="chip-links">${near.map(([a, b]) => `<a href="${urls.room(loc, type, units, a, b)}">${esc(T)} ${esc(fmtSize(loc, L, units, a, b))}</a>`).join('')}</div>
<h2>${esc(fill(R.otherTypes, vars))}</h2><div class="chip-links">${TYPES.filter((t) => t !== type).map((t) => `<a href="${urls.room(loc, t, units, w, l)}">${esc(L.ui.types[t])} ${esc(size)}</a>`).join('')}</div></section>
${faqBlock(L, faq)}`;
  return shell(ctx, { title: `${title} | Roomtrace`, description, path: urls.room(loc, type, units, w, l), alts, body,
    ld: [crumbLd(ctx, cr), faqLd(faq), appLd(ctx, h1, urls.room(loc, type, units, w, l), description)],
    config: appConfig(ctx, { mode: 'room', type, plan, lay: layCfg(ctx, type, units, w, l) }) });
}

function guide(ctx, g) {
  const { loc, L } = ctx; const G = L.guides[g];
  const table = `<table class="data"><thead><tr>${G.cols.map((c) => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${G.rows.map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  const cr = [['Roomtrace', urls.home(loc)], [L.site.nav.guides], [G.h1]];
  const body = `<section class="page-hero wrap">${crumbs(cr)}<h1>${esc(G.h1)}</h1><p class="lead">${esc(G.intro)}</p></section>
<article class="prose wrap">${table}${fill(G.body, { rooms: urls.rooms(loc) })}<p><a class="btn primary" href="${urls.home(loc)}#planner">${esc(L.site.open)}</a></p></article>
<section class="guides wrap"><h2>${esc(L.site.related)}</h2><div class="grid-4">${Object.keys(GUIDE_SLUGS).filter((x) => x !== g).map((x) => `<a class="guide-card" href="${urls.guide(loc, x)}"><b>${esc(L.guides[x].h1)}</b><span>${esc(L.guides[x].description)}</span></a>`).join('')}<a class="guide-card" href="${urls.rooms(loc)}"><b>${esc(L.rooms.hubTitle)}</b><span>${esc(L.rooms.hubDescription)}</span></a></div></section>`;
  return shell(ctx, { title: `${G.title} | Roomtrace`, description: G.description, path: urls.guide(loc, g), alts: ctx.locales.map((l) => [l, urls.guide(l, g)]), body,
    ld: [crumbLd(ctx, cr), { '@context': 'https://schema.org', '@type': 'Article', headline: G.h1, description: G.description, inLanguage: loc, dateModified: ctx.built, publisher: { '@type': 'Organization', name: 'Roomtrace' }, mainEntityOfPage: `${ctx.origin}${urls.guide(loc, g)}` }] });
}

// «Will it go through the door»: a page for each piece, with tables computed by the same formulas as the check itself.
const DOORS = { metric: [60, 65, 70, 75, 80, 85, 90, 100], imperial: [24, 26, 28, 30, 32, 34, 36, 42] }, HALLS = { metric: [80, 90, 100, 110, 120, 140], imperial: [30, 36, 40, 44, 48, 54] };
export function fitFacts(k, imp) {
  const dims = PRESETS.find((p) => p[0] === k)[1], cm = (v) => (imp ? v * 2.54 : v), un = (v) => (imp ? v / 2.54 : v), H = cm(imp ? 80 : 200);
  const narrow = Math.min(...dims.flatMap((p, i) => dims.filter((_, j) => j !== i).filter((q) => q <= H - 1).map(() => p))); // the narrowest side that can face the door while another one fits its height
  const doors = DOORS[imp ? 'imperial' : 'metric'].map((w) => { const r = throughDoor(dims, { w: cm(w), h: H }); return { w, r, side: r.ok ? cm(w) - 1 - narrow : 0 }; /* spare width: a table by width must not show the spare height */ }), halls = HALLS[imp ? 'imperial' : 'metric'].map((w) => ({ w, r: aroundCorner(dims, { a: cm(w), b: cm(w), h: 250 }) }));
  let min = 20; while (min < 260 && !throughDoor(dims, { w: min, h: H }).ok) min += .5; return { dims, doors, halls, min: Math.ceil(un(min) - 1e-9) };
}
function fitShell(ctx) { const { loc, L } = ctx, W = fitWords(loc), F = V2[loc].fit, imp = L.meta.units === 'imperial', u = imp ? 'in' : L.meta.cm, r = (cm) => Math.round(imp ? cm / 2.54 : cm); return { W, F, imp, u, size: (k) => `${PRESETS.find((p) => p[0] === k)[1].map(r).join(' × ')} ${u}`, r }; }
const fitCards = (ctx, not) => { const { F, size } = fitShell(ctx); return `<div class="grid-4">${PRESETS.filter(([k]) => k !== not).map(([k]) => `<a class="guide-card" href="${urls.fit(ctx.loc, k)}"><b>${esc(F.presets[k])}</b><span>${esc(size(k))}</span></a>`).join('')}</div>`; };
const fitPlanner = (ctx) => `<section class="plan-sec"><div class="wrap"><div class="sec-head"><h2>${esc(V2[ctx.loc].home.plannerTitle)}</h2><p>${esc(V2[ctx.loc].home.plannerLead)}</p></div></div>${plannerSection()}</section>`;
function fitHub(ctx) {
  const { loc } = ctx, { W } = fitShell(ctx), cr = [['Roomtrace', urls.home(loc)], [W.hub]];
  const body = `<section class="page-hero wrap">${crumbs(cr)}<h1>${esc(W.hub)}</h1><p class="lead">${esc(W.hubD)}</p></section><section class="guides wrap">${fitCards(ctx)}</section>${fitBlock(ctx, 'sofa3')}${fitPlanner(ctx)}`;
  return shell(ctx, { title: `${W.hub} | Roomtrace`, description: W.hubD, path: urls.fitHub(loc), alts: ctx.locales.map((l) => [l, urls.fitHub(l)]), body, ld: [crumbLd(ctx, cr), appLd(ctx, W.hub, urls.fitHub(loc), W.hubD)], config: appConfig(ctx, { mode: 'home' }) });
}
function fitPage(ctx, k) {
  const { loc } = ctx, { W, F, imp, u, size, r } = fitShell(ctx), x = F.presets[k], X = fitFacts(k, imp), v = { x, u, s: size(k) }, h1 = fill(W.title, v), desc = fill(W.desc, v), cr = [['Roomtrace', urls.home(loc)], [W.hub, urls.fitHub(loc)], [x]];
  const row = (w, ok, text) => `<tr class="st-${ok ? 'fits' : 'no'}"><td>${w} ${esc(u)}</td><td><span class="pill">${esc(text)}</span></td></tr>`, table = (a, b, rows) => `<table class="fit-table"><thead><tr><th>${esc(a)}</th><th>${esc(b)}</th></tr></thead><tbody>${rows}</tbody></table>`;
  const body = `<section class="page-hero wrap">${crumbs(cr)}<h1>${esc(h1)}</h1><p class="lead">${esc(fill(W.lead, v))}</p></section>
<section class="wrap sec two-col fit-tabs2"><div><h2>${esc(W.door)}</h2>${table(W.dw, W.res, X.doors.map(({ w, r: q, side }) => row(w, q.ok, fill(q.ok ? W.yes : W.no, { n: q.ok ? Math.floor(imp ? side / 2.54 : side) : Math.max(1, Math.ceil(imp ? q.miss / 2.54 : q.miss)), u }))).join(''))}<p><b>${esc(fill(W.min, { n: X.min, u }))}</b></p></div>
<div><h2>${esc(W.turn)}</h2>${table(W.cw, W.res, X.halls.map(({ w, r: q }) => row(w, q.ok, q.ok ? W.cy : W.cn)).join(''))}<p class="muted">${esc(F.note)}</p></div></section>
${fitBlock(ctx, k)}
<section class="wrap sec"><h2>${esc(W.chk)}</h2><ul class="tips">${[W.c1, W.c2, W.c3].map((c) => `<li>${esc(c)}</li>`).join('')}</ul></section>
<section class="guides wrap"><h2>${esc(W.more)}</h2>${fitCards(ctx, k)}</section>${fitPlanner(ctx)}`;
  return shell(ctx, { title: `${h1} | Roomtrace`, description: desc, path: urls.fit(loc, k), alts: ctx.locales.map((l) => [l, urls.fit(l, k)]), body, ld: [crumbLd(ctx, cr), appLd(ctx, h1, urls.fit(loc, k), desc)], config: appConfig(ctx, { mode: 'home' }) });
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
  if (a === 'will-it-fit' && seg.length === 2) return { html: fitHub(ctx) };
  if (a === 'will-it-fit' && seg.length === 3) { const k = Object.keys(FIT_SLUG).find((x) => FIT_SLUG[x] === b); if (k) return { html: fitPage(ctx, k) }; }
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
  const out = [urls.home(loc), urls.rooms(loc), urls.fitHub(loc), ...Object.keys(FIT_SLUG).map((k) => urls.fit(loc, k)), ...Object.keys(GUIDE_SLUGS).map((g) => urls.guide(loc, g)), ...PAGE_SLUGS.map((p) => urls.page(loc, p))];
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
