// Herbaria renderer: one function per page type. Runs in Node for the static R2 export and in tests.
import { adxBlock } from '../../tools/adx.mjs';
import { slugify, entitySlug, idFromSlug, shardOf } from './slug.mjs';

export const ALL_LOCALES = ['en', 'es', 'de', 'fr', 'pt', 'it', 'nl', 'pl', 'tr', 'ru', 'uk', 'kk', 'vi', 'id'];
const NATIVE = { en: 'English', es: 'Español', de: 'Deutsch', fr: 'Français', pt: 'Português', it: 'Italiano', nl: 'Nederlands', pl: 'Polski', tr: 'Türkçe', ru: 'Русский', uk: 'Українська', kk: 'Қазақша', vi: 'Tiếng Việt', id: 'Bahasa Indonesia' };
const PAGE_SLUGS = ['about', 'methodology', 'privacy', 'terms', 'contact'];
export const GROUPS = ['orchids', 'roses', 'cacti', 'succulents', 'carnivorous', 'ferns', 'conifers', 'grasses', 'legumes', 'daisies', 'mints', 'palms', 'bulbs', 'tropicals', 'edibles', 'trees', 'wildflowers', 'mosses', 'more'];
const CONTS = ['eu', 'as', 'af', 'na', 'sa', 'oc'];
const SEV = { VU: 1, EN: 2, CR: 3, EW: 4, EX: 5 };
const MAIL = 'info@soavtor.org';
export const PER = 60;

export const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const fill = (s, v) => String(s).replace(/\{(\w+)\}/g, (m, k) => (v[k] != null ? v[k] : m));
const strip = (s) => String(s).replace(/<[^>]+>/g, '');
const json = (o) => JSON.stringify(o).replace(/</g, '\\u003c');
const cap = (s, loc) => (s ? s.charAt(0).toLocaleUpperCase(loc) + s.slice(1) : s);
export const nameOf = (r, loc) => cap(r.l?.[loc], loc) || r.tn;
export const nf = (loc, v) => { try { return new Intl.NumberFormat(loc).format(v); } catch { return String(v); } };
export function fmtHeight(loc, cm) {
  const [v, unit] = cm >= 100 ? [Math.round(cm / 10) / 10, 'meter'] : [Math.round(cm), 'centimeter'];
  try { return new Intl.NumberFormat(loc, { style: 'unit', unit, maximumFractionDigits: 1 }).format(v); } catch { return `${v} ${unit === 'meter' ? 'm' : 'cm'}`; }
}
// Commons file (img + md5 prefix ih) or an external template with {s}: iNaturalist named sizes, GBIF pixel widths.
export function thumb(img, ih, w = 330) {
  if (!img) return '';
  if (/^https?:/.test(img)) return img.replace('{s}', /inaturalist/.test(img) ? (w <= 75 ? 'square' : w <= 240 ? 'small' : w <= 500 ? 'medium' : 'large') : String(w));
  if (!ih) return '';
  const e = encodeURIComponent(img).replace(/%2C/g, ',').replace(/%28/g, '(').replace(/%29/g, ')');
  const ext = img.split('.').pop().toLowerCase();
  if (ext === 'tif' || ext === 'tiff') return `https://upload.wikimedia.org/wikipedia/commons/thumb/${ih[0]}/${ih}/${e}/lossy-page1-${w}px-${e}.jpg`;
  return `https://upload.wikimedia.org/wikipedia/commons/thumb/${ih[0]}/${ih}/${e}/${w}px-${e}${ext === 'svg' ? '.png' : ''}`;
}
const filePage = (img) => `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(img)}`;
const famName = (f, loc) => f.l?.[loc] || f.tn;

// ---------- urls ----------
export const urls = {
  home: (loc) => `/${loc}/`,
  group: (loc, g, p = 1) => `/${loc}/${g}/${p > 1 ? `page/${p}/` : ''}`,
  families: (loc) => `/${loc}/families/`,
  family: (loc, f, p = 1) => `/${loc}/family/${entitySlug(f.tn, f.id)}/${p > 1 ? `page/${p}/` : ''}`,
  end: (loc, p = 1) => `/${loc}/endangered/${p > 1 ? `page/${p}/` : ''}`,
  plant: (loc, name, id) => `/${loc}/plant/${entitySlug(name, id)}/`,
  page: (loc, p) => `/${loc}/${p}/`,
};
const pUrl = (loc, r) => urls.plant(loc, r.l?.[loc] || r.tn, r.id);

// ---------- shell ----------
const MARK = '<svg viewBox="0 0 32 32" width="28" height="28" aria-hidden="true"><rect x="6" y="3" width="20" height="26" rx="1" fill="var(--sheet)"/><path d="M16 25V11M16 16c-3.4-.8-5-3.4-5-6 3.4 0 5 2.6 5 6zm0 3.6c3.4-.8 5-3.4 5-6-3.4 0-5 2.6-5 6z" fill="none" stroke="#2f5a3d" stroke-width="1.6" stroke-linecap="round"/><circle cx="22" cy="24.5" r="2.6" fill="none" stroke="var(--madder)" stroke-width="1.2"/></svg>';
const ICON_SEARCH = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="2"/><path d="m20 20-4-4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';

export function shell(ctx, { title, description, path, alts, body, ld = [], robots, image, preload, ads = true }) {
  const { loc, L, origin, assets, site } = ctx;
  const S = L.site;
  const canon = `${origin}${path}`;
  const altLinks = alts && alts.length > 1 ? alts.map(([l, p]) => `<link rel="alternate" hreflang="${l}" href="${origin}${p}">`).join('') + `<link rel="alternate" hreflang="x-default" href="${origin}${(alts.find(([l]) => l === 'en') || alts[0])[1]}">` : '';
  const langMenu = (alts && alts.length > 1 ? alts : ctx.locales.map((l) => [l, urls.home(l)])).map(([l, p]) => `<a href="${p}" hreflang="${l}" lang="${l}"${l === loc ? ' aria-current="true"' : ''}><b>${l.toUpperCase()}</b> ${NATIVE[l]}</a>`).join('');
  const sub = ['ru', 'uk', 'kk'].includes(loc) ? 'cyrillic' : loc === 'vi' ? 'vietnamese' : 'latin';
  const cfg = { loc, none: S.none, status: L.plant.s };
  return `<!doctype html>
<html lang="${loc}" data-theme="dark">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="robots" content="${robots || (site.indexable ? 'index,follow,max-image-preview:large' : 'noindex,follow')}">
<link rel="canonical" href="${canon}">${altLinks}
<meta property="og:type" content="website"><meta property="og:site_name" content="Herbaria"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${canon}"><meta property="og:locale" content="${L.meta.og}"><meta property="og:image" content="${esc(image || `${origin}/og/${loc}.png`)}"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#1d2a23">
<link rel="icon" href="/favicon.ico" sizes="48x48"><link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/apple-touch-icon.png"><link rel="manifest" href="/site.webmanifest">
<link rel="preconnect" href="https://upload.wikimedia.org" crossorigin>
<link rel="preload" href="/assets/fonts/literata-${sub}-opsz-normal.woff2" as="font" type="font/woff2" crossorigin>
${preload ? `<link rel="preload" as="image" href="${esc(preload)}" fetchpriority="high">` : ''}
<script>try{if(localStorage.getItem('hb.theme')==='light')document.documentElement.dataset.theme='light'}catch(e){}</script>
<link rel="stylesheet" href="${assets['site.css']}">
${ld.map((j) => `<script type="application/ld+json">${json(j)}</script>`).join('')}
${site.ga4 ? `<script async src="https://www.googletagmanager.com/gtag/js?id=${site.ga4}"></script><script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'granted'});gtag('js',new Date());gtag('config','${site.ga4}')</script>` : ''}
${site.adsense ? `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${site.adsense}" crossorigin="anonymous"></script>` : ''}
</head>
<body>
<a class="skip" href="#main">${esc(S.skip)}</a>
<header class="top"><div class="wrap">
<a class="logo" href="${urls.home(loc)}" aria-label="Herbaria">${MARK}<span>Herbaria</span></a>
<nav class="nav" aria-label="main"><a href="${urls.home(loc)}#cabinet">${esc(S.nav.groups)}</a><a href="${urls.families(loc)}">${esc(S.nav.families)}</a><a href="${urls.end(loc)}">${esc(S.nav.endangered)}</a></nav>
<div class="tools">
<button class="find" type="button" data-search-open aria-label="${esc(S.search)}">${ICON_SEARCH}<span>${esc(S.search)}</span><kbd>/</kbd></button>
<details class="lang"><summary aria-label="${esc(S.lang)}">${loc.toUpperCase()}</summary><div class="lang-menu">${langMenu}</div></details>
<button class="theme" type="button" data-theme-toggle aria-label="${esc(S.theme)}"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" fill="currentColor"/></svg></button>
</div></div></header>
<main id="main">${body}</main>
${ads ? adxBlock(site.adsterra, loc) : ''}
<footer class="foot"><div class="wrap">
<div class="foot-brand"><a class="logo" href="${urls.home(loc)}">${MARK}<span>Herbaria</span></a><p>${esc(S.tagline)}</p></div>
<nav class="foot-links" aria-label="footer"><ul>${GROUPS.map((g) => `<li><a href="${urls.group(loc, g)}">${esc(L.groups[g][0])}</a></li>`).join('')}</ul><ul><li><a href="${urls.families(loc)}">${esc(S.nav.families)}</a></li><li><a href="${urls.end(loc)}">${esc(S.nav.endangered)}</a></li>${PAGE_SLUGS.map((p) => `<li><a href="${urls.page(loc, p)}">${esc(S.legal[p])}</a></li>`).join('')}<li><a href="mailto:${MAIL}">${MAIL}</a></li></ul></nav>
<p class="foot-note">${esc(S.footer)}</p>
</div></footer>
<dialog class="search" id="search" aria-label="${esc(S.search)}"><form method="dialog" class="search-box">${ICON_SEARCH}<input type="search" autocomplete="off" spellcheck="false" placeholder="${esc(S.search)}" aria-label="${esc(S.search)}" aria-controls="search-res"><button value="close" aria-label="Esc">Esc</button></form><ul class="search-res" id="search-res" role="listbox"></ul></dialog>
<script type="application/json" id="hb-config">${json(cfg)}</script>
<script type="module" src="${assets['app.js']}"></script>
</body></html>`;
}

// ---------- shared pieces ----------
const crumbs = (items) => `<nav class="crumbs" aria-label="breadcrumb">${items.map(([n, h], i) => (h && i < items.length - 1 ? `<a href="${h}">${esc(n)}</a>` : `<span aria-current="page">${esc(n)}</span>`)).join('<i aria-hidden="true">›</i>')}</nav>`;
const crumbLd = (ctx, items) => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items.map(([n, h], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: `${ctx.origin}${h}` })) });
const faqLd = (qa) => ({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: qa.map(([q, a]) => ({ '@type': 'Question', name: strip(q), acceptedAnswer: { '@type': 'Answer', text: strip(a) } })) });
const stamp = (L, s, cls = '') => (SEV[s] ? `<span class="stamp s-${s} ${cls}" title="${esc(L.plant.s[s])}"><b>${s}</b><small>${esc(L.plant.s[s])}</small></span>` : '');

// A mounted specimen in a list: photo on a paper sheet with a typed label.
function mini(ctx, r, { eager = false } = {}) {
  const { loc, L } = ctx;
  const name = nameOf(r, loc); const latin = r.tn && r.tn !== name ? r.tn : '';
  return `<li class="mini${r.il ? ' is-plate' : ''}"><a href="${pUrl(loc, r)}"><figure><img src="${thumb(r.img, r.ih, 330)}" srcset="${thumb(r.img, r.ih, 330)} 330w, ${thumb(r.img, r.ih, 500)} 500w" sizes="(max-width:600px) 46vw, 240px" alt="${esc(name)}" width="330" height="440" loading="${eager ? 'eager' : 'lazy'}" decoding="async" referrerpolicy="no-referrer"></figure><span class="tag"><span class="nm">${esc(name)}</span>${latin ? `<i lang="la">${esc(latin)}</i>` : ''}${r.fa ? `<small lang="la">${esc(r.fa)}</small>` : ''}</span>${stamp(L, r.s, 'sm')}</a></li>`;
}
const rowRec = (x) => ({ id: x[0], l: {}, n: x[1], tn: x[2], s: x[3], img: x[4], ih: x[5], fa: x[6], il: x[7] });
function miniRow(ctx, x) { const r = rowRec(x); r.l[ctx.loc] = x[1] !== x[2] ? x[1] : ''; return mini(ctx, r); }
function pager(ctx, page, pages, mk) {
  if (pages <= 1) return '';
  const { L } = ctx; const nums = new Set([1, pages, page - 2, page - 1, page, page + 1, page + 2].filter((n) => n >= 1 && n <= pages));
  let prev = 0; let out = '';
  for (const n of [...nums].sort((a, b) => a - b)) { if (n - prev > 1) out += '<span class="gap">…</span>'; out += n === page ? `<span aria-current="page">${n}</span>` : `<a href="${mk(n)}">${n}</a>`; prev = n; }
  return `<nav class="pager" aria-label="${esc(fill(L.site.page, { n: page }))}">${page > 1 ? `<a rel="prev" href="${mk(page - 1)}">${esc(L.site.prev)}</a>` : ''}${out}${page < pages ? `<a rel="next" href="${mk(page + 1)}">${esc(L.site.next)}</a>` : ''}</nav>`;
}

// ---------- home ----------
function home(ctx) {
  const { loc, L, data } = ctx; const H = L.home;
  const day = data.top[0];
  const daySheet = day ? `<aside class="day" data-day aria-labelledby="day-h"><p class="day-h" id="day-h">${esc(H.day)}</p>
<a class="sheet sheet-day" data-day-link href="${pUrl(loc, day)}"><span class="tape t1"></span><span class="tape t2"></span><img data-day-img src="${thumb(day.img, day.ih, 500)}" alt="" width="500" height="620" fetchpriority="high" referrerpolicy="no-referrer"><span class="label"><span class="lab-h">Herbaria</span><b data-day-name>${esc(nameOf(day, loc))}</b><i lang="la" data-day-tn>${esc(day.tn)}</i></span></a>
<p class="day-note">${esc(H.dayNote)} <span>${esc(H.next)} <time data-countdown>--:--:--</time></span></p></aside>` : '';
  const drawers = GROUPS.map((g) => {
    const tops = data.groupTop[g] || []; const [n] = L.groups[g];
    return `<li class="drawer"><a href="${urls.group(loc, g)}"><span class="peek">${tops.slice(0, 3).map((r) => `<img src="${thumb(r.img, r.ih, 120)}" alt="" width="120" height="120" loading="lazy" referrerpolicy="no-referrer">`).join('')}</span><span class="plate"><b>${esc(n)}</b><small>${esc(fill(L.list.count, { n: nf(loc, data.counts[g] || 0) }))}</small></span><span class="pull" aria-hidden="true"></span></a></li>`;
  }).join('');
  const fams = data.families.slice(0, 24).map((f) => `<li><a href="${urls.family(loc, f)}"><i lang="la">${esc(f.tn)}</i>${f.l?.[loc] ? `<span>${esc(f.l[loc])}</span>` : ''}<b>${nf(loc, f.n)}</b></a></li>`).join('');
  const body = `<section class="hero"><div class="wrap hero-grid">
<div class="hero-copy"><h1>${esc(H.h1)}</h1><p class="lead">${esc(H.lead)}</p>
<form class="inline-search" data-search-inline role="search">${ICON_SEARCH}<input type="search" autocomplete="off" spellcheck="false" placeholder="${esc(L.site.search)}" aria-label="${esc(L.site.search)}"><ul class="search-res" role="listbox"></ul></form>
<p class="count">${esc(fill(H.stats, { n: nf(loc, data.total), f: nf(loc, data.families.length) }))}</p></div>
${daySheet}</div></section>
<section class="cabinet" id="cabinet"><div class="wrap"><h2>${esc(H.groups)}</h2><ul class="drawers">${drawers}</ul></div></section>
<section class="catalog"><div class="wrap"><h2>${esc(H.families)}</h2><ul class="index-cards">${fams}</ul><p class="more"><a href="${urls.families(loc)}">${esc(L.list.families)}</a></p></div></section>
<section class="threat"><div class="wrap"><h2>${esc(H.endangered)}</h2><p class="sub">${esc(H.endangeredNote)}</p><ul class="minis">${data.threat.map((r) => mini(ctx, { ...r, fa: '' })).join('')}</ul><p class="more"><a href="${urls.end(loc)}">${esc(fill(L.list.count, { n: nf(loc, data.endCount) }))}</a></p></div></section>`;
  const ld = [{ '@context': 'https://schema.org', '@type': 'WebSite', name: 'Herbaria', url: `${ctx.origin}${urls.home(loc)}`, inLanguage: loc }];
  return shell(ctx, { title: H.title, description: fill(H.description, { n: nf(loc, data.total) }), path: urls.home(loc), alts: ctx.locales.map((l) => [l, urls.home(l)]), body, ld, preload: day ? thumb(day.img, day.ih, 500) : '' });
}

// ---------- plant ----------
async function plantPage(ctx, slug) {
  const { loc, L, data } = ctx; const P = L.plant;
  const id = idFromSlug(slug); if (!id) return notFound(ctx);
  const r = (await ctx.load(`/d/${shardOf(id)}.json`))?.[id]; if (!r) return notFound(ctx);
  const canonical = pUrl(loc, r);
  if (`/${loc}/plant/${slug}/` !== canonical) return { redirect: canonical };
  const name = nameOf(r, loc); const tn = r.tn; const latinDiff = tn !== name;
  const fam = r.tax?.family ? data.families.find((f) => f.id === r.tax.family[0]) : null;
  const famLabel = fam ? famName(fam, loc) : r.tax?.family?.[1] || '';
  const [gName] = L.groups[r.g] || [r.g];
  const ct = (r.ct || []).filter((c) => CONTS.includes(c)); const range = ct.map((c) => P.ct[c]).join(', ');
  const h = r.h ? fmtHeight(loc, r.h) : '';
  const statusWord = P.s[r.s] || P.s.NE;
  const desc = fam ? fill(P.desc, { name, tn, family: famLabel, h: h ? fill(P.hPart, { h }) : '', range: range ? fill(P.rangePart, { range }) : '' }) : fill(P.descNoFam, { name, tn });
  const items = [[L.site.home, urls.home(loc)], [gName, urls.group(loc, r.g)], ...(fam ? [[famLabel, urls.family(loc, fam)]] : []), [name, canonical]];
  const credit = r.cr ? `${r.cr[0] ? esc(r.cr[0]) : ''}${r.cr[0] && r.cr[1] ? ', ' : ''}${r.cr[1] ? esc(r.cr[1]) : ''}` : r.src ? '' : '';
  const srcName = r.src ? (/gbif/.test(r.src) ? 'GBIF' : 'iNaturalist') : 'Wikimedia Commons';
  const facts = [
    fam && [P.family, `<a href="${urls.family(loc, fam)}"><i lang="la">${esc(fam.tn)}</i></a>${fam.l?.[loc] ? ` <span class="soft">${esc(fam.l[loc])}</span>` : ''}`],
    r.tax?.genus && [P.genus, `<i lang="la">${esc(r.tax.genus[1])}</i>${r.gn > 1 ? ` <span class="soft">${esc(fill(L.list.count, { n: nf(loc, r.gn) }))}</span>` : ''}`],
    r.tax?.order && [P.order, `<i lang="la">${esc(r.tax.order[1])}</i>`],
    [P.group, `<a href="${urls.group(loc, r.g)}">${esc(gName)}</a>`],
    h && [P.height, esc(h)],
    r.hb?.[loc] && [P.habitat, esc(r.hb[loc])],
    [P.status, `<span class="st st-${r.s}">${esc(statusWord)}</span><span class="soft st-note">${esc(P.sNote[r.s] || '')}</span>`],
  ].filter(Boolean);
  const contStrip = !ct.length ? '' : `<div class="range"><p class="range-h">${esc(P.native)}</p><ul class="conts">${CONTS.map((c) => `<li class="${ct.includes(c) ? 'on' : ''}"><span>${esc(P.ct[c])}</span></li>`).join('')}</ul></div>`;
  const others = ctx.locales.filter((l) => l !== loc && r.l?.[l]).map((l) => [l, r.l[l]]);
  const seen = new Set([name.toLocaleLowerCase(loc), tn.toLocaleLowerCase()]); const uniq = others.filter(([, v]) => { const k = v.toLocaleLowerCase(); if (seen.has(k)) return false; seen.add(k); return true; });
  const world = uniq.length ? `<section class="names"><h2>${esc(P.names)}</h2><dl class="names-list">${uniq.map(([l, v]) => `<div><dt>${NATIVE[l]}</dt><dd lang="${l}"><a href="${urls.plant(l, v, r.id)}" hreflang="${l}">${esc(cap(v, l))}</a></dd></div>`).join('')}</dl></section>` : '';
  const qa = [
    fam && [fill(P.q1, { name }), fill(P.a1, { name, tn: `<i>${esc(tn)}</i>`, family: `<a href="${urls.family(loc, fam)}">${esc(famLabel)}</a>` })],
    h && [fill(P.q2, { name }), fill(P.a2, { name, h })],
    range && [fill(P.q3, { name }), fill(P.a3, { name, range })],
    r.s !== 'NE' && [fill(P.q4, { name }), fill(P.a4, { name, status: statusWord.toLocaleLowerCase(loc) })],
  ].filter(Boolean);
  const wp = r.w?.[loc] ? `https://${loc}.wikipedia.org/wiki/${encodeURIComponent(r.w[loc].replace(/ /g, '_'))}` : '';
  const img = thumb(r.img, r.ih, 960);
  const body = `<div class="wrap">${crumbs(items)}</div>
<article class="specimen"><div class="wrap spec-grid">
<figure class="sheet sheet-big${r.il ? ' is-plate' : ''}"><span class="tape t1"></span><span class="tape t2"></span><span class="tape t3"></span>
<img src="${img}" srcset="${thumb(r.img, r.ih, 500)} 500w, ${img} 960w, ${thumb(r.img, r.ih, 1280)} 1280w" sizes="(max-width:900px) 92vw, 560px" alt="${esc(`${name} (${tn})`)}" width="960" height="1200" fetchpriority="high" referrerpolicy="no-referrer">
<figcaption class="label"><span class="lab-h">Herbaria · ${esc(P.h1note)}</span><i lang="la" class="lab-tn">${esc(tn)}</i>${latinDiff ? `<span class="lab-n">${esc(name)}</span>` : ''}${fam ? `<span class="lab-f" lang="la">${esc(fam.tn)}</span>` : ''}<span class="lab-row"><span>${esc(r.il ? L.site.illustration : L.site.photo)}: <a href="${r.src || filePage(r.img)}" rel="noopener nofollow">${credit || srcName}</a>${credit && r.src ? ` · ${srcName}` : ''}</span><span class="acc">Q${r.id}</span></span></figcaption>
${stamp(L, r.s, 'big')}</figure>
<div class="spec-text">
<p class="kicker">${esc(gName)}</p>
<h1>${esc(name)}</h1>${latinDiff ? `<p class="latin" lang="la">${esc(tn)}</p>` : ''}
${r.d?.[loc] ? `<p class="lead">${esc(cap(r.d[loc], loc))}</p>` : ''}
<dl class="facts">${facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${v}</dd></div>`).join('')}</dl>
${contStrip}
</div></div></article>
<div class="wrap spec-more">
${world}
${r.relc?.length ? `<section class="related"><h2>${esc(P.related)}</h2><ul class="minis">${r.relc.map((x) => mini(ctx, x)).join('')}</ul></section>` : ''}
${qa.length ? `<section class="faq"><h2>${esc(L.site.faq)}</h2>${qa.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${a}</p></details>`).join('')}</section>` : ''}
<p class="src"><a href="https://www.wikidata.org/wiki/Q${r.id}" rel="noopener">${esc(P.wikidata)}</a>${wp ? ` · <a href="${wp}" rel="noopener">${esc(P.wikipedia)}</a>` : ''}</p>
</div>`;
  const alts = ctx.locales.map((l) => [l, pUrl(l, r)]);
  const taxon = { '@context': 'https://schema.org', '@type': 'Taxon', name: tn, alternateName: latinDiff ? name : undefined, taxonRank: 'species', image: img, url: `${ctx.origin}${canonical}`, sameAs: [`https://www.wikidata.org/wiki/Q${r.id}`], parentTaxon: r.tax?.genus ? { '@type': 'Taxon', name: r.tax.genus[1], taxonRank: 'genus' } : undefined };
  return shell(ctx, { title: `${fill(P.title, { name })} — Herbaria`, description: desc, path: canonical, alts, body, ld: [crumbLd(ctx, items), taxon, ...(qa.length ? [faqLd(qa)] : [])], image: thumb(r.img, r.ih, 1280), preload: img });
}

// ---------- lists ----------
async function listPage(ctx, { key, total, page, title, desc, path, mk, items, alts, intro = '' }) {
  const { loc, L, data } = ctx;
  const pages = Math.max(1, Math.ceil(total / PER)); if (page < 1 || page > pages) return notFound(ctx);
  const start = (page - 1) * PER; const ci = Math.floor(start / data.chunk); const off = start - ci * data.chunk;
  const rows = ((await ctx.load(`/g/${key}.${loc}.${ci}.json`)) || []).slice(off, off + PER);
  const t = page > 1 ? `${title} — ${fill(L.site.page, { n: page })}` : title;
  const body = `<div class="wrap">${crumbs(items)}<header class="list-head"><h1>${esc(t)}</h1><p class="lead">${esc(desc)}</p>${intro}</header>${rows.length ? `<ul class="minis">${rows.map((x) => miniRow(ctx, x)).join('')}</ul>` : `<p>${esc(L.site.none)}</p>`}${pager(ctx, page, pages, mk)}</div>`;
  return shell(ctx, { title: `${t} — Herbaria`, description: desc, path, alts: page === 1 ? alts : null, body, ld: [crumbLd(ctx, items)], robots: page > 1 ? 'noindex,follow' : undefined, preload: rows[0] ? thumb(rows[0][4], rows[0][5], 330) : '' });
}

function familiesHub(ctx) {
  const { loc, L, data } = ctx;
  const items = [[L.site.home, urls.home(loc)], [L.list.families, urls.families(loc)]];
  const body = `<div class="wrap">${crumbs(items)}<header class="list-head"><h1>${esc(L.list.families)}</h1><p class="lead">${esc(L.list.familiesDesc)}</p></header><ul class="index-cards wide">${data.families.map((f) => `<li><a href="${urls.family(loc, f)}"><i lang="la">${esc(f.tn)}</i>${f.l?.[loc] ? `<span>${esc(f.l[loc])}</span>` : ''}<b>${nf(loc, f.n)}</b></a></li>`).join('')}</ul></div>`;
  return shell(ctx, { title: `${L.list.families} — Herbaria`, description: L.list.familiesDesc, path: urls.families(loc), alts: ctx.locales.map((l) => [l, urls.families(l)]), body, ld: [crumbLd(ctx, items)] });
}

function simplePage(ctx, p) {
  const { loc, L } = ctx; const P = L.pages[p];
  const items = [[L.site.home, urls.home(loc)], [P.h1, urls.page(loc, p)]];
  const form = P.form ? `<p class="contact-mail"><a href="mailto:${MAIL}">${MAIL}</a></p><form class="contact" data-ok="${esc(P.form.ok)}" data-err="${esc(P.form.err)}"><input type="hidden" name="locale" value="${loc}"><label>${esc(P.form.name)}<input name="name" maxlength="80" autocomplete="name"></label><label>${esc(P.form.email)}<input name="email" type="email" required maxlength="120" autocomplete="email"></label><label>${esc(P.form.topic)}<select name="topic">${P.form.topics.map((t) => `<option>${esc(t)}</option>`).join('')}</select></label><label>${esc(P.form.message)}<textarea name="message" required rows="6" maxlength="4000"></textarea></label><input name="website" tabindex="-1" autocomplete="off" class="hp" aria-hidden="true"><button class="btn" type="submit">${esc(P.form.send)}</button><p class="form-status" role="status"></p></form>` : '';
  const body = `<div class="wrap narrow">${crumbs(items)}<h1>${esc(P.h1)}</h1><div class="prose">${P.body}</div>${form}</div>`;
  return shell(ctx, { title: P.title, description: P.description, path: urls.page(loc, p), alts: ctx.locales.map((l) => [l, urls.page(l, p)]), body, ld: [crumbLd(ctx, items)], ads: false });
}

function notFound(ctx) {
  const { loc, L } = ctx;
  const body = `<div class="wrap narrow nf"><div class="sheet sheet-empty" aria-hidden="true"><span class="tape t1"></span><span class="tape t2"></span><span class="label"><span class="lab-h">Herbaria</span><i>species ignota</i></span></div><h1>${esc(L.site.notFound)}</h1><p>${esc(L.site.notFoundText)}</p><p><button class="btn" type="button" data-search-open>${esc(L.site.search)}</button></p></div>`;
  return { html: shell(ctx, { title: `${L.site.notFound} — Herbaria`, description: L.site.notFoundText, path: `/${loc}/404/`, body, ads: false, robots: 'noindex,follow' }), status: 404, noindex: true };
}

// ---------- router ----------
export async function route(ctx, path) {
  const { loc, L, data } = ctx;
  const parts = path.split('/').filter(Boolean).slice(1).map((s) => { try { return decodeURIComponent(s); } catch { return s; } });
  const pg = (i) => (parts[i] === 'page' && /^\d+$/.test(parts[i + 1] || '') && parts.length === i + 2 ? +parts[i + 1] : parts.length === i ? 1 : 0);
  const out = (r) => (typeof r === 'string' ? { html: r } : r);
  const home_ = [L.site.home, urls.home(loc)];
  if (!parts.length) return out(home(ctx));
  const [a, b] = parts;
  if (a === 'plant' && b && parts.length === 2) return out(await plantPage(ctx, b));
  if (GROUPS.includes(a)) {
    const p = pg(1); if (!p) return notFound(ctx); const [n, d] = L.groups[a]; const total = data.counts[a] || 0;
    return out(await listPage(ctx, { key: a, total, page: p, title: n, desc: fill(L.list.groupDesc, { n: nf(loc, total), d }), path: urls.group(loc, a, p), mk: (k) => urls.group(loc, a, k), items: [home_, [n, urls.group(loc, a)]], alts: ctx.locales.map((l) => [l, urls.group(l, a)]) }));
  }
  if (a === 'families' && parts.length === 1) return out(familiesHub(ctx));
  if (a === 'family' && b) {
    const id = idFromSlug(b); const f = data.families.find((x) => x.id === id); if (!f) return notFound(ctx);
    const p = pg(2); if (!p) return notFound(ctx);
    if (`/${loc}/family/${b}/` !== urls.family(loc, f)) return { redirect: urls.family(loc, f, p) };
    const fl = famName(f, loc); const title = fill(L.list.family, { f: fl });
    return out(await listPage(ctx, { key: `f${f.id}`, total: f.n, page: p, title, desc: fill(L.list.familyDesc, { n: nf(loc, f.n), f: fl }), path: urls.family(loc, f, p), mk: (k) => urls.family(loc, f, k), items: [home_, [L.list.families, urls.families(loc)], [fl, urls.family(loc, f)]], alts: ctx.locales.map((l) => [l, urls.family(l, f)]), intro: fl !== f.tn ? `<p class="latin" lang="la">${esc(f.tn)}</p>` : '' }));
  }
  if (a === 'endangered') {
    const p = pg(1); if (!p) return notFound(ctx);
    return out(await listPage(ctx, { key: 'endangered', total: data.endCount, page: p, title: L.list.endangered, desc: fill(L.list.endangeredDesc, { n: nf(loc, data.endCount) }), path: urls.end(loc, p), mk: (k) => urls.end(loc, k), items: [home_, [L.list.endangered, urls.end(loc)]], alts: ctx.locales.map((l) => [l, urls.end(l)]) }));
  }
  if (PAGE_SLUGS.includes(a) && parts.length === 1) return out(simplePage(ctx, a));
  return notFound(ctx);
}

// ---------- sitemaps ----------
export function sitemapIndex(origin, locales, data) {
  const core = locales.map((l) => `<sitemap><loc>${origin}/sitemaps/${l}.xml</loc></sitemap>`);
  const ent = (data?.sitemaps || []).map((f) => `<sitemap><loc>${origin}/sitemaps/${f}</loc></sitemap>`);
  return `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[...core, ...ent].join('\n')}\n</sitemapindex>`;
}
export function coreUrls(loc, data) {
  return [urls.home(loc), urls.families(loc), urls.end(loc), ...GROUPS.map((g) => urls.group(loc, g)), ...(data?.families || []).map((f) => urls.family(loc, f)), ...PAGE_SLUGS.map((p) => urls.page(loc, p))];
}
export function sitemap(origin, loc, built, data) {
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${coreUrls(loc, data).map((u) => `<url><loc>${origin}${u}</loc><lastmod>${built}</lastmod></url>`).join('\n')}\n</urlset>`;
}

// ---------- static export: every HTML path (R2 publishing) ----------
export async function staticPaths(data, locales, load) {
  const out = []; const pages = (n) => Math.max(1, Math.ceil(n / PER));
  const plants = (await load('/r.json')) || [];
  for (const loc of locales) {
    out.push(urls.home(loc), urls.families(loc), ...PAGE_SLUGS.map((p) => urls.page(loc, p)));
    for (const g of GROUPS) for (let p = 1; p <= pages(data.counts[g] || 0); p++) out.push(urls.group(loc, g, p));
    for (const f of data.families) for (let p = 1; p <= pages(f.n); p++) out.push(urls.family(loc, f, p));
    for (let p = 1; p <= pages(data.endCount); p++) out.push(urls.end(loc, p));
    for (const [id, tn, l] of plants) out.push(urls.plant(loc, l?.[loc] || tn, id));
  }
  return out;
}
export { slugify };
