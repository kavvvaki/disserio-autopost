// Faunary server-side renderer (Worker; importable in Node for tests). Async: entity data comes from static shards.
import { adxBlock } from '../../tools/adx.mjs';
import { QUIET } from '../../tools/siteads.mjs';
import { adPrivacy } from '../../tools/adtext.mjs';
import HERO from './i18n/hero.mjs';
import { entitySlug, idFromSlug, shardOf, RANK } from './slug.mjs';
import { profilePage } from './profile-render.mjs';
import PROFILES from './profiles/index.mjs';
import X18 from './i18n/extra.mjs';
import { EMBLEM, EMBLEMS } from './themes.mjs';

export const ALL_LOCALES = ['en', 'es', 'de', 'fr', 'pt', 'it', 'nl', 'pl', 'tr', 'ru', 'uk', 'kk', 'vi', 'id'];
const OG = { en: 'en_US', es: 'es_ES', de: 'de_DE', fr: 'fr_FR', pt: 'pt_BR', it: 'it_IT', nl: 'nl_NL', pl: 'pl_PL', tr: 'tr_TR', ru: 'ru_RU', uk: 'uk_UA', kk: 'kk_KZ', vi: 'vi_VN', id: 'id_ID' };
const NATIVE = { en: 'English', es: 'Español', de: 'Deutsch', fr: 'Français', pt: 'Português', it: 'Italiano', nl: 'Nederlands', pl: 'Polski', tr: 'Türkçe', ru: 'Русский', uk: 'Українська', kk: 'Қазақша', vi: 'Tiếng Việt', id: 'Bahasa Indonesia' };
export const SPECIES = ['mammals', 'birds', 'reptiles', 'amphibians', 'fish', 'sharks', 'arachnids', 'molluscs', 'butterflies', 'beetles', 'hymenoptera', 'dragonflies', 'insects', 'crustaceans', 'echinoderms', 'cnidarians', 'myriapods'];
export const BREEDS = ['dog', 'cat', 'horse', 'cattle', 'sheep', 'goat', 'pig', 'rabbit', 'chicken', 'pigeon', 'duck', 'goose', 'turkey', 'donkey', 'buffalo', 'canary', 'cavy'];
const GROUPS = [...SPECIES, ...BREEDS];
export const ACC = { mammals: '#e8a95b', birds: '#7cc6f5', reptiles: '#9bd06f', amphibians: '#3fdc9a', fish: '#4cc9f0', sharks: '#6c9fe0', arachnids: '#c58bff', molluscs: '#f59c8f', butterflies: '#ff8fb4', beetles: '#d9a86c', hymenoptera: '#ffcf5a', dragonflies: '#57d3e6', crustaceans: '#ff7f5c', insects: '#a8d65c', echinoderms: '#ff9a3c', cnidarians: '#ff6fd8', myriapods: '#c9a27a' };
export const accOf = (g) => ACC[g] || '#e9c46a';
const PAGE_SLUGS = ['about', 'methodology', 'privacy', 'terms', 'contact'];
const PER = 48, CHUNK = 480;

export const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const fill = (s, v) => String(s).replace(/\{(\w+)\}/g, (m, k) => (v[k] != null ? v[k] : m));
export const strip = (s) => String(s).replace(/<[^>]+>/g, '');
export const json = (o) => JSON.stringify(o).replace(/</g, '\\u003c');
export const cap = (s, loc) => (s ? s.charAt(0).toLocaleUpperCase(loc) + s.slice(1) : s);
export const nameOf = (r, loc) => cap(r.l?.[loc] || r.l?.en || r.tn || '', loc);
export const low = (L, loc, s) => (L.meta.noLower ? s : String(s).toLocaleLowerCase(loc));
const hasName = (r, loc) => !!(r.l?.[loc] || (loc === 'en' && r.tn));

// ---------- numbers & units ----------
export const nf = (loc, v, d = 1) => { try { return new Intl.NumberFormat(loc, { maximumFractionDigits: d }).format(v); } catch { return String(Math.round(v * 10 ** d) / 10 ** d); } };
const sig = (v) => (v >= 100 ? 0 : v >= 10 ? 1 : v >= 1 ? 1 : 2);
export function fmtMass(loc, L, kg) {
  if (!kg) return null; const f = L.f;
  if (L.meta.units === 'imperial') { const lb = kg / 0.4536; if (lb < 1) return `${nf(loc, lb * 16, lb * 16 < 1 ? 3 : 1)} oz`; return `${nf(loc, lb, sig(lb))} ${f.lb}`; }
  if (kg >= 1000) return `${nf(loc, kg / 1000, 1)} ${f.t}`;
  if (kg < 1) { const g = kg * 1000; return `${nf(loc, g, g < 1 ? 3 : sig(g))} ${f.g}`; }
  return `${nf(loc, kg, sig(kg))} ${f.kg}`;
}
export function fmtLen(loc, L, cm) {
  if (!cm) return null; const f = L.f;
  if (L.meta.units === 'imperial') { const inch = cm / 2.54; if (inch < 36) return `${nf(loc, inch, inch < 1 ? 2 : 1)} ${f.in}`; return `${nf(loc, inch / 12, 1)} ${f.ft}`; }
  if (cm < 1) return `${nf(loc, cm * 10, 1)} mm`;
  if (cm < 100) return `${nf(loc, cm, 1)} ${f.cm}`;
  return `${nf(loc, cm / 100, 2)} ${f.m}`;
}
export function fmtLife(loc, L, y) {
  if (!y) return null; const f = L.f;
  if (y < 1) return `${nf(loc, y * 12, 1)} ${f.mo}`;
  return `${nf(loc, y, 1)} ${f.yr}`;
}
const logv = (v, lo, hi) => (v ? Math.max(0.06, Math.min(1, (Math.log10(v) - lo) / (hi - lo))) : 0);
const statV = { m: (v) => logv(v, -5, 5), len: (v) => logv(v, -0.5, 3.5), life: (v) => logv(v, -1.2, 2.3) };

// ---------- images (Wikimedia Commons) ----------
export function thumb(img, ih, w = 330) {
  if (!img || !ih) return '';
  const e = encodeURIComponent(img).replace(/%2C/g, ',').replace(/%28/g, '(').replace(/%29/g, ')');
  const ext = img.split('.').pop().toLowerCase();
  const suf = ext === 'svg' ? '.png' : ext === 'tif' || ext === 'tiff' ? '.jpg' : '';
  return `https://upload.wikimedia.org/wikipedia/commons/thumb/${ih[0]}/${ih}/${e}/${w}px-${e}${suf}`;
}
const filePage = (img) => `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(img)}`;

// ---------- urls ----------
export const urls = {
  home: (loc) => `/${loc}/`,
  animals: (loc) => `/${loc}/animals/`,
  breeds: (loc) => `/${loc}/breeds/`,
  group: (loc, g, page = 1) => `/${loc}/${g}/${page > 1 ? `page/${page}/` : ''}`,
  end: (loc, page = 1) => `/${loc}/endangered/${page > 1 ? `page/${page}/` : ''}`,
  compare: (loc) => `/${loc}/compare/`,
  pack: (loc) => `/${loc}/pack/`,
  collection: (loc) => `/${loc}/collection/`,
  quiz: (loc) => `/${loc}/quiz/`,
  entity: (loc, g, name, id) => `/${loc}/${g}/${entitySlug(name, id)}/`,
  page: (loc, p) => `/${loc}/${p}/`,
};
// A species without a page in this language leads to its English page.
export const eUrl = (loc, r) => { const l = hasName(r, loc) ? loc : 'en'; return urls.entity(l, r.g, nameOf(r, l), r.id); };

// ---------- shell ----------
const LOGO = '<svg viewBox="0 0 32 32" width="28" height="28" aria-hidden="true"><defs><linearGradient id="lg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f7d58b"/><stop offset=".5" stop-color="#e8a95b"/><stop offset="1" stop-color="#b06ab3"/></linearGradient></defs><rect x="7" y="3" width="17" height="24" rx="3" transform="rotate(-12 16 16)" fill="none" stroke="url(#lg)" stroke-width="1.6" opacity=".55"/><rect x="8" y="4" width="17" height="24" rx="3" fill="#0f1714" stroke="url(#lg)" stroke-width="1.8"/><path d="M16.5 10.5c2.6 0 4.5 2.2 4.5 4.8 0 3.9-4.5 7.2-4.5 7.2s-4.5-3.3-4.5-7.2c0-2.6 1.9-4.8 4.5-4.8z" fill="url(#lg)"/><circle cx="16.5" cy="15.2" r="1.6" fill="#0f1714"/></svg>';

export function shell(ctx, { title, description, path, alts, body, ld = [], robots, ogImage, bodyClass = '', preloadImg, extraHead = '', extraScripts = '' }) {
  const { loc, L, origin, assets, site } = ctx;
  const S = L.site;
  const canon = `${origin}${path}`;
  const altLinks = alts && alts.length > 1 ? alts.map(([l, p]) => `<link rel="alternate" hreflang="${l}" href="${origin}${p}">`).join('') + `<link rel="alternate" hreflang="x-default" href="${origin}${(alts.find(([l]) => l === 'en') || alts[0])[1]}">` : '';
  const langMenu = (alts && alts.length > 1 ? alts : ctx.locales.map((l) => [l, urls.home(l)])).map(([l, p]) => `<a href="${p}" hreflang="${l}" lang="${l}"${l === loc ? ' aria-current="true"' : ''}><b>${l.toUpperCase()}</b> ${NATIVE[l]}</a>`).join('');
  const sub = ['ru', 'uk', 'kk'].includes(loc) ? 'cyrillic' : loc === 'vi' ? 'vietnamese' : 'latin';
  const X = X18[loc] || X18.en;
  const cfg = { loc, s: S.search, none: S.notFoundText.split('.')[0], g: Object.fromEntries(GROUPS.map((g) => [g, L.groups[g][0]])), gp: Object.fromEntries(GROUPS.map((g) => [g, L.groups[g][1]])), st: Object.fromEntries(Object.entries(L.status).map(([k, v]) => [k, v])), x: X, em: EMBLEM, f: { weight: L.f.weight, length: L.f.length, lifespan: L.f.lifespan, kg: L.f.kg, g: L.f.g, t: L.f.t, cm: L.f.cm, m: L.f.m, yr: L.f.yr, mo: L.f.mo, lb: L.f.lb, ft: L.f.ft, in: L.f.in }, units: L.meta.units, open: L.site.open };
  return `<!doctype html>
<html lang="${loc}" data-theme="dark">
<head>
<script>addEventListener('error',function(e){var i=e.target;if(!i||i.tagName!=='IMG'||!i.closest('.c-art,.ent-photo,.gallery,.hx-tile,.hx-slide,.ex-photo'))return;if(!i.dataset.retry){i.dataset.retry='1';var u=(i.currentSrc||i.src).replace(/\\/(\\d+)px-/,function(m,n){return '/'+(n==='500'?330:500)+'px-'});i.removeAttribute('srcset');setTimeout(function(){i.src=u},400);return}i.classList.add('gone');i.alt=''},true)</script>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="robots" content="${robots || (site.indexable ? 'index,follow,max-image-preview:large' : 'noindex,follow')}">
<link rel="canonical" href="${canon}">${altLinks}
<meta property="og:type" content="website"><meta property="og:site_name" content="Faunary"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${canon}"><meta property="og:locale" content="${OG[loc]}"><meta property="og:image" content="${ogImage || `${origin}/og/${loc}.png`}"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#0b100e">
<link rel="icon" href="/favicon.ico" sizes="48x48"><link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/apple-touch-icon.png"><link rel="manifest" href="/site.webmanifest">
<link rel="preconnect" href="https://upload.wikimedia.org" crossorigin>
<link rel="preload" href="/assets/fonts/cormorant-${sub}-wght-italic.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/manrope-${sub}-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
${preloadImg ? `<link rel="preload" as="image" href="${preloadImg}" fetchpriority="high">` : ''}${extraHead}
<script>try{var t=localStorage.getItem('fy.theme');if(t==='light')document.documentElement.dataset.theme='light'}catch(e){}</script>
<link rel="stylesheet" href="${assets['site.css']}">
${ld.map((j) => `<script type="application/ld+json">${json(j)}</script>`).join('')}
${site.ga4 ? `<script async src="https://www.googletagmanager.com/gtag/js?id=${site.ga4}"></script><script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'granted'});gtag('js',new Date());gtag('config','${site.ga4}')</script>` : ''}
${site.adsense ? `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${site.adsense}" crossorigin="anonymous"></script>` : ''}
</head>
<body class="${bodyClass}">
<a class="skip" href="#main">${esc(S.skip)}</a>${EMBLEMS.replace('</defs>', '<symbol id="e-globe" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M2.5 12h19M12 2.5c3 3 3 16 0 19M12 2.5c-3 3-3 16 0 19" fill="none" stroke="currentColor" stroke-width="1.5"/></symbol></defs>')}
<div class="bg-topo" aria-hidden="true"></div>
<header class="top"><div class="wrap">
<a class="logo" href="${urls.home(loc)}" aria-label="Faunary">${LOGO}<span>Faun<i>ary</i></span></a>
<nav class="nav" aria-label="main"><a href="${urls.animals(loc)}">${esc(S.nav.explore)}</a><a href="${urls.breeds(loc)}">${esc(S.nav.breeds)}</a><a href="${urls.end(loc)}">${esc(S.nav.endangered)}</a><a href="${urls.pack(loc)}">${esc(X.packTitle)}</a><a href="${urls.quiz(loc)}">${esc(X.quiz)}</a><a href="${urls.compare(loc)}">${esc(S.nav.compare)}</a></nav>
<div class="tools">
<button class="search-btn" type="button" data-search aria-label="${esc(S.searchShort)}"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="2"/><path d="m20 20-4-4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg><span>${esc(S.searchShort)}</span><kbd>/</kbd></button>
<details class="lang"><summary aria-label="${esc(S.lang)}">${loc.toUpperCase()}</summary><div class="lang-menu">${langMenu}</div></details>
<button class="theme" type="button" data-theme-toggle aria-label="${esc(S.theme)}"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" fill="currentColor"/></svg></button>
<details class="lang mnav"><summary aria-label="${esc(S.nav.explore)}"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></summary><nav class="lang-menu" aria-label="menu"><a href="${urls.animals(loc)}">${esc(S.nav.explore)}</a><a href="${urls.breeds(loc)}">${esc(S.nav.breeds)}</a><a href="${urls.end(loc)}">${esc(S.nav.endangered)}</a><a href="${urls.pack(loc)}">${esc(X.packTitle)}</a><a href="${urls.quiz(loc)}">${esc(X.quiz)}</a><a href="${urls.compare(loc)}">${esc(S.nav.compare)}</a></nav></details>
</div></div></header>
<main id="main">${body}</main>
${QUIET.test(path) ? '' : adxBlock(ctx.site?.adsterra, ctx.loc)}
<footer class="foot"><div class="wrap">
<div class="foot-brand"><a class="logo" href="${urls.home(loc)}">${LOGO}<span>Faun<i>ary</i></span></a><p>${esc(S.tagline)}</p></div>
<nav class="foot-groups">${SPECIES.filter((g) => count(ctx, g) > 0).map((g) => `<a href="${urls.group(loc, g)}" style="--acc:${accOf(g)}">${esc(L.groups[g][1])}</a>`).join('')}</nav>
<nav class="foot-legal"><a href="${urls.pack(loc)}">${esc(X.packTitle)}</a><a href="${urls.collection(loc)}">${esc(X.collection)}</a><a href="${urls.quiz(loc)}">${esc(X.quiz)}</a>${PAGE_SLUGS.map((p) => `<a href="${urls.page(loc, p)}">${esc(S.legal[p])}</a>`).join('')}<a href="mailto:info@soavtor.org">info@soavtor.org</a></nav>
<p class="foot-note">${esc(S.footer)}</p>
</div></footer>
<dialog class="search" id="search"><form method="dialog" class="search-box"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="2"/><path d="m20 20-4-4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg><input type="search" autocomplete="off" spellcheck="false" placeholder="${esc(S.search)}" aria-label="${esc(S.search)}"><button value="close" aria-label="Esc">Esc</button></form><ul class="search-res" role="listbox"></ul></dialog>
<script type="application/json" id="fy-config">${json(cfg)}</script>
<script src="${assets['site.js']}" defer></script>
<script type="module" src="${assets['app.js']}"></script>${extraScripts}
</body></html>`;
}

// ---------- components ----------
function stat(L, label, val, v) { return val ? `<div><dt>${esc(label)}</dt><dd>${esc(val)}</dd><b style="--v:${v.toFixed(2)}"></b></div>` : ''; }
export function card(ctx, r, { big = false, eager = false, href = true, flip = false } = {}) {
  const { loc, L } = ctx; const f = L.f; const X = X18[loc] || X18.en;
  const name = nameOf(r, loc); const s = r.s || (r.b ? 'BR' : 'NE');
  const rar = s === 'BR' ? L.groups[r.g][0] : L.status[s][1];
  const kind = L.groups[r.g]?.[0] || '';
  const th = r.th || (r.b ? 'breed' : 'carn');
  const w = big ? 500 : 330;
  const img = thumb(r.img, r.ih, w), img2 = thumb(r.img, r.ih, big ? 960 : 500), bg = thumb(r.img, r.ih, 60);
  const stats = [stat(L, f.weight, fmtMass(loc, L, r.m), statV.m(r.m)), stat(L, f.length, fmtLen(loc, L, r.len || r.h), statV.len(r.len || r.h)), stat(L, f.lifespan, fmtLife(loc, L, r.life), statV.life(r.life))].filter(Boolean);
  const ct = (Array.isArray(r.ct) ? r.ct : String(r.ct || '').split(',')).filter(Boolean);
  const geo = ct.length ? `<p class="c-geo"><svg aria-hidden="true"><use href="#e-globe"/></svg>${esc(ct.slice(0, 2).map((c) => X[c]).join(' · '))}${ct.length > 2 ? ` +${ct.length - 2}` : ''}</p>` : '';
  const tag = href ? 'a' : 'div';
  const front = `<div class="c-face c-front">
<div class="c-top"><svg class="c-emb" aria-hidden="true"><use href="#e-${EMBLEM[th] || 'paw'}"/></svg><span class="c-name">${esc(name)}</span><span class="c-gem" title="${esc(s === 'BR' ? kind : L.status[s][0])}">${s === 'BR' ? '★' : s}</span></div>
<div class="c-art"${bg && big ? ` style="--bg:url('${bg}')"` : ''}>${img ? `<img src="${img}" srcset="${img} ${w}w, ${img2} ${big ? 960 : 500}w" sizes="${big ? '(max-width: 600px) 86vw, 380px' : '(max-width: 600px) 46vw, 240px'}" alt="${esc(name)}" loading="${eager ? 'eager' : 'lazy'}" decoding="async"${eager ? ' fetchpriority="high"' : ''}>` : `<span class="c-noimg">${esc(name.charAt(0))}</span>`}</div>
<div class="c-type">${r.tn && !r.b ? `<i>${esc(r.tn)}</i>` : esc(kind)}</div>
${geo}${stats.length ? `<dl class="c-stats">${stats.slice(0, big ? 3 : 2).join('')}</dl>` : ''}
<div class="c-foot"><span>№ ${r.id}</span><span class="c-rar">${esc(rar)}</span></div>
<span class="c-foil" aria-hidden="true"></span><span class="c-glare" aria-hidden="true"></span></div>`;
  const back = flip ? backFace(ctx, r, X, ct) : '';
  return `<${tag} class="card th-${th} r-${s}${big ? ' big' : ''}${flip ? ' flippable' : ''}"${href ? ` href="${eUrl(loc, r)}"` : ''} data-g="${r.g}"><div class="card-in">${front}${back}</div></${tag}>`;
}
function backFace(ctx, r, X, ct) {
  const { loc, L } = ctx; const f = L.f; const T = L.t;
  const s = r.s || (r.b ? null : 'NE');
  const rows = [];
  if (s && s !== 'NE' && s !== 'DD') rows.push([f.status, `<b class="st r-${s}">${esc(L.status[s][0])}</b> <span>${esc(T.statusExpl[s])}</span>`]);
  if (ct.length) rows.push([X.where, esc(ct.map((c) => X[c]).join(', '))]);
  if (r.hb?.[loc]) rows.push([X.habitat, esc(cap(r.hb[loc], loc))]);
  if (r.fd?.[loc]) rows.push([X.diet, esc(cap(r.fd[loc], loc))]);
  const size = [fmtMass(loc, L, r.m), fmtLen(loc, L, r.len || r.h), fmtLife(loc, L, r.life)].filter(Boolean);
  if (size.length) rows.push([X.size, esc(size.join(' · '))]);
  if (r.o && (r.o[loc] || r.o.en)) rows.push([f.origin, esc(r.o[loc] || r.o.en)]);
  if (r.tax?.family) rows.push([f.family, `${r.tax.family[2]?.[loc] ? `${esc(cap(r.tax.family[2][loc], loc))} · ` : ''}<i>${esc(r.tax.family[1])}</i>`]);
  const d = cap(r.d?.[loc] || '', loc);
  return `<div class="c-face c-back"><div class="c-top"><span class="c-name">${esc(nameOf(r, loc))}</span></div>${d ? `<p class="c-desc">${esc(d)}</p>` : ''}<dl class="c-facts">${rows.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${v}</dd></div>`).join('')}</dl><div class="c-foot"><span>№ ${r.id}</span><span class="c-rar">${esc(X.tapFlip)}</span></div></div>`;
}
const fromRow = ([id, name, tn, s, img, ih, m, g2, th, ct], g) => ({ id, g: g2 || g, tn, s: s || undefined, img, ih, m, th, ct, l: { _: name }, _n: name });
function rowCard(ctx, row, g, eager) {
  const r = fromRow(row, g); r.l = { [ctx.loc]: row[1] }; r.b = BREEDS.includes(g) ? 1 : 0;
  return card(ctx, r, { eager });
}
export const deck = (cards, cls = '') => `<div class="deck ${cls}">${cards.join('')}</div>`;
function pager(ctx, n, pages, mk) {
  if (pages <= 1) return '';
  const S = ctx.L.site; const out = [];
  const show = new Set([1, pages, n - 2, n - 1, n, n + 1, n + 2].filter((x) => x >= 1 && x <= pages));
  let last = 0;
  for (const x of [...show].sort((a, b) => a - b)) { if (x - last > 1) out.push('<span class="gap">…</span>'); out.push(x === n ? `<span aria-current="page">${x}</span>` : `<a href="${mk(x)}">${x}</a>`); last = x; }
  return `<nav class="pager" aria-label="pages">${n > 1 ? `<a rel="prev" href="${mk(n - 1)}">← ${esc(S.prev)}</a>` : ''}${out.join('')}${n < pages ? `<a rel="next" href="${mk(n + 1)}">${esc(S.next)} →</a>` : ''}</nav>`;
}
export const crumbs = (ctx, items) => `<nav class="crumbs" aria-label="breadcrumb">${items.map(([n, h], i) => (h && i < items.length - 1 ? `<a href="${h}">${esc(n)}</a>` : `<span>${esc(n)}</span>`)).join('<i>/</i>')}</nav>`;
export const crumbLd = (ctx, items) => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items.map(([n, h], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: `${ctx.origin}${h}` })) });
export const faqLd = (qa) => ({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: qa.map(([q, a]) => ({ '@type': 'Question', name: strip(q), acceptedAnswer: { '@type': 'Answer', text: strip(a) } })) });
export const faqHtml = (S, qa) => `<section class="faq"><h2>${esc(S.faq)}</h2>${qa.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${a}</p></details>`).join('')}</section>`;
const altsAll = (ctx, fn) => ctx.locales.map((l) => [l, fn(l)]);
const count = (ctx, g) => ctx.data.counts?.[g]?.[ctx.loc] || 0;

// ---------- pages ----------
function dayPick(ctx) {
  const pool = ctx.dayPool; const d = Math.floor(Date.now() / 864e5);
  if (pool?.length) { const [id, name, tn, g, st, img, ih, th, desc, m, len, life, ct] = pool[d % pool.length]; return { id, g, tn, s: st || undefined, img, ih, th, m, len, life, ct: ct ? ct.split(',') : [], l: { [ctx.loc]: name }, d: { [ctx.loc]: desc } }; }
  return ctx.data.top.length ? ctx.data.top[d % ctx.data.top.length] : null;
}

// Cinematic home hero: full-height photo slides, glass fact card, category tiles (owner-approved design, 23.12.2026).
const HERO_IDS = [140, 23907, 41960, 18498, 34706, 17592];
const TILE_IDS = { mammals: 19939, birds: 25307, reptiles: 168745, fish: 123141, amphibians: 26395 };
const HERO_LOCAL = { 140: { src: '/assets/media/lion/appearance-1280.webp', author: 'Giles Laurent', lic: 'CC BY-SA 4.0', pos: '62% 50%' } };
const ARROW = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
function heroX(ctx, total) {
  const { loc, L, data } = ctx; const T = HERO[loc] || HERO.en; const X = X18[loc] || X18.en;
  const pool = [...data.top, ...Object.values(data.groupTop || {}).flat()];
  const slides = HERO_IDS.map((id) => pool.find((r) => r.id === id)).filter((r) => r && hasName(r, loc) && r.img);
  const pic = (r, i) => { const lo = HERO_LOCAL[r.id]; const src = lo ? lo.src : thumb(r.img, r.ih, 1280); const set = lo ? '' : ` srcset="${thumb(r.img, r.ih, 960)} 960w, ${src} 1280w" sizes="(max-width:700px) 100vw, 62vw"`;
    const a = i ? `data-src="${src}"${set.replace(' srcset=', ' data-srcset=')}` : `src="${src}"${set} fetchpriority="high"`;
    return `<figure class="hx-slide${i ? '' : ' on'}" data-slide="${i}"><img ${a} alt="${esc(nameOf(r, loc))}"${lo ? ` style="object-position:${lo.pos}"` : ''} decoding="async"></figure>`; };
  const credit = (r) => { const lo = HERO_LOCAL[r.id]; return lo ? `${esc(T.photo)}: ${esc(lo.author)}, ${esc(lo.lic)}` : `${esc(T.photo)}: <a href="${filePage(r.img)}" rel="noopener">Wikimedia Commons</a>`; };
  const cardOf = (r, i) => { const st = r.s && L.status[r.s]; const facts = [[L.f.weight, fmtMass(loc, L, r.m)], [X.where, (r.ct || []).map((c) => X[c]).filter(Boolean).join(', ')], [L.f.family, r.fa]].filter(([, v]) => v);
    return `<div class="hx-card-i${i ? '' : ' on'}" data-card="${i}"><h2>${esc(nameOf(r, loc))}</h2>${r.tn ? `<p class="hx-lat">${esc(r.tn)}</p>` : ''}${st ? `<span class="hx-badge r-${r.s}"><b></b>${esc(st[0])}</span>` : ''}${r.d?.[loc] ? `<p class="hx-desc">${esc(cap(r.d[loc], loc))}</p>` : ''}<dl>${facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl><a class="hx-more" href="${eUrl(loc, r)}">${esc(T.more)}</a><p class="hx-credit">${credit(r)}</p></div>`; };
  const tileG = ['mammals', 'birds', 'reptiles', 'fish', 'amphibians'].filter((g) => count(ctx, g) > 0);
  const tile = (g, r, href, label, n) => `<a class="hx-tile" href="${href}">${r ? `<img src="${thumb(r.img, r.ih, 500)}" alt="" loading="lazy" decoding="async">` : ''}<span class="hx-go" aria-hidden="true">${ARROW}</span><span class="hx-t"><small>${nf(loc, n, 0)}</small><b>${esc(label)}</b></span></a>`;
  const bt = (data.breedsTop?.dog || [])[0];
  const breedsN = BREEDS.reduce((a, g) => a + count(ctx, g), 0);
  return `<section class="hx" data-hero>
<div class="hx-slides">${slides.map(pic).join('')}</div>
<div class="hx-in">
<div class="hx-copy"><p class="hx-kick">${esc(T.k)}</p><h1>${T.h1}</h1><p class="hx-lead">${esc(fill(T.lead, { n: total }))}</p>
<div class="hx-cta"><a class="btn hx-btn" href="${urls.animals(loc)}">${esc(T.go)} ${ARROW}</a><a class="hx-quiz" href="${urls.quiz(loc)}"><i aria-hidden="true">?</i>${esc(X.quiz)}</a></div></div>
<aside class="hx-card">${slides.length > 1 ? `<div class="hx-pager"><button type="button" data-prev aria-label="${esc(T.prev)}">‹</button><span data-pos>1 / ${slides.length}</span>${slides.map((_, i) => `<i class="${i ? '' : 'on'}" data-dot="${i}"></i>`).join('')}<button type="button" data-next aria-label="${esc(T.next)}">›</button></div>` : ''}<div aria-live="polite">${slides.map(cardOf).join('')}</div></aside>
</div>
<div class="hx-tiles">${tileG.map((g) => tile(g, (data.groupTop[g] || []).find((r) => r.id === TILE_IDS[g]) || (data.groupTop[g] || []).find((r) => !HERO_IDS.includes(r.id)), urls.group(loc, g), L.groups[g][1], count(ctx, g))).join('')}${tile('breeds', bt, urls.breeds(loc), L.site.nav.breeds, breedsN)}</div>
<p class="hx-foot"><b>${esc(T.data)}:</b> Wikidata, GBIF, IUCN Red List, Wikimedia Commons</p>
</section>`;
}

function home(ctx) {
  const { loc, L, data } = ctx; const H = L.home; const S = L.site; const X = X18[loc] || X18.en;
  const top = data.top.filter((r) => hasName(r, loc));
  const ring = top.slice(0, 10);
  const day = dayPick(ctx);
  const dayName = day ? nameOf(day, loc) : '';
  const tiles = SPECIES.filter((g) => count(ctx, g) > 0).map((g) => { const t = (data.groupTop[g] || [])[0]; return `<a class="tile th-${t?.th || 'carn'}" href="${urls.group(loc, g)}" style="--acc:${accOf(g)}">${t ? `<img src="${thumb(t.img, t.ih, 500)}" alt="" loading="lazy" decoding="async">` : ''}<span class="tile-n">${nf(loc, count(ctx, g), 0)}</span><b>${esc(L.groups[g][1])}</b></a>`; }).join('');
  const btiles = BREEDS.filter((g) => count(ctx, g) > 0).map((g) => { const t = (data.breedsTop[g] || [])[0]; return `<a class="btile" href="${urls.group(loc, g)}">${t ? `<span class="btile-img" style="--bg:url('${thumb(t.img, t.ih, 60)}')"><img src="${thumb(t.img, t.ih, 330)}" alt="" loading="lazy" decoding="async"></span>` : ''}<b>${esc(L.groups[g][1])}</b><span>${nf(loc, count(ctx, g), 0)}</span></a>`; }).join('');
  const legend = ['LC', 'NT', 'VU', 'EN', 'CR', 'EW'].map((s) => `<li class="r-${s}"><span class="gem">${s}</span><b>${esc(L.status[s][1])}</b><small>${esc(L.status[s][0])}</small></li>`).join('');
  const total = nf(loc, data.total || 0, 0);
  const facts = day ? [[L.f.weight, fmtMass(loc, L, day.m)], [L.f.length, fmtLen(loc, L, day.len || day.h)], [L.f.lifespan, fmtLife(loc, L, day.life)], [X.where, (day.ct || []).map((c) => X[c]).join(', ')]].filter(([, v]) => v) : [];
  const body = `
${heroX(ctx, total)}
${day ? `<section class="wrap day2" data-day>
<div class="day2-card">${card(ctx, day, { big: true })}</div>
<div class="day2-copy"><p class="kicker"><span class="pulse"></span>${esc(X.dayTitle)} · <time data-today></time></p><h2 data-day-name>${esc(dayName)}</h2>${day.tn ? `<p class="latin"><i data-day-latin>${esc(day.tn)}</i></p>` : ''}<p class="day2-desc" data-day-desc>${esc(cap(day.d?.[loc] || '', loc))}</p>
<dl class="day2-facts" data-day-facts>${facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
<div class="day2-act"><a class="btn" href="${eUrl(loc, day)}" data-day-link>${esc(X.open)} →</a><button class="btn ghost" type="button" data-share>${esc(X.share)}</button></div>
<p class="day2-next">${esc(X.dayNext)} <b data-countdown>--:--:--</b></p></div></section>` : ''}
<section class="wrap play">
<a class="play-tile play-pack" href="${urls.pack(loc)}"><span class="play-cards" aria-hidden="true"><i></i><i></i><i></i></span><b>${esc(X.packTitle)}</b><p>${esc(X.packLead)}</p><span class="btn">${esc(X.packOpen)}</span></a>
<a class="play-tile play-quiz" href="${urls.quiz(loc)}"><span class="play-q" aria-hidden="true">?</span><b>${esc(X.quiz)}</b><p>${esc(X.quizLead)}</p><span class="btn ghost">${esc(X.play)}</span></a>
<a class="play-tile play-col" href="${urls.collection(loc)}"><span class="play-ring" aria-hidden="true"><svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="15.9" class="bg"/><circle cx="18" cy="18" r="15.9" class="fg" data-col-ring/></svg><em data-col-n>0</em></span><b>${esc(X.collection)}</b><p>${esc(X.collLead)}</p><span class="btn ghost">${esc(X.collection)} →</span></a>
</section>
<section class="wrap block"><div class="block-h"><h2>${esc(H.groupsTitle)}</h2><a href="${urls.animals(loc)}">${esc(S.more)} →</a></div><div class="tiles">${tiles}</div></section>
<section class="block legendary"><div class="wrap"><div class="block-h"><h2>${esc(H.endTitle)}</h2><a href="${urls.end(loc)}">${esc(S.more)} →</a></div><p class="sub">${esc(H.endLead)}</p></div><div class="rail">${data.cr.filter((r) => hasName(r, loc)).slice(0, 16).map((r) => card(ctx, r)).join('')}</div></section>
<section class="wrap block"><div class="block-h"><h2>${esc(H.breedsTitle)}</h2><a href="${urls.breeds(loc)}">${esc(S.more)} →</a></div><div class="btiles">${btiles}</div></section>
<section class="wrap block rarity"><div><h2>${esc(H.howTitle)}</h2><p class="sub">${esc(H.howLead)}</p></div><ol class="legend">${legend}</ol></section>
<section class="wrap block cmp-teaser"><div><h2>${esc(H.compareTitle)}</h2><p class="sub">${esc(H.compareLead)}</p><a class="btn" href="${urls.compare(loc)}">${esc(H.cta2)} →</a></div>${sizeSvg(ctx, top.find((r) => r.len || r.h) || top[0], 'teaser')}</section>
<div class="wrap">${faqHtml(S, H.faq)}</div>`;
  const ld = [{ '@context': 'https://schema.org', '@type': 'WebSite', name: 'Faunary', url: `${ctx.origin}${urls.home(loc)}`, inLanguage: loc, description: H.description, publisher: { '@type': 'Organization', name: 'Disserio', url: 'https://disserio.com' }, potentialAction: { '@type': 'SearchAction', target: `${ctx.origin}${urls.animals(loc)}?q={search_term_string}`, 'query-input': 'required name=search_term_string' } }, faqLd(H.faq)];
  return shell(ctx, { title: H.title, description: H.description, path: urls.home(loc), alts: altsAll(ctx, urls.home), body, ld, bodyClass: 'is-home', preloadImg: '/assets/media/lion/appearance-1280.webp' });
}

function playPage(ctx, kind) {
  const { loc, L } = ctx; const S = L.site; const X = X18[loc] || X18.en;
  const T = { pack: [X.packTitle, X.packLead], collection: [X.collection, X.collLead], quiz: [X.quiz, X.quizLead] }[kind];
  const items = [['Faunary', urls.home(loc)], [T[0], urls[kind](loc)]];
  const inner = kind === 'pack' ? `<div class="pack" data-pack><div class="pack-stage"><button class="pack-box" type="button" data-pack-open><span class="pack-glow"></span><span class="pack-logo">Faun<i>ary</i></span><span class="pack-cta">${esc(X.packOpen)}</span></button><div class="pack-cards" hidden></div></div><p class="pack-msg" data-pack-msg></p><p class="pack-links"><a href="${urls.collection(loc)}">${esc(X.collection)} →</a> · <a href="${urls.quiz(loc)}">${esc(X.quiz)} →</a></p></div>`
    : kind === 'collection' ? `<div class="coll" data-coll><p class="coll-sum" data-coll-sum></p><div class="coll-groups" data-coll-groups></div><div class="deck grid" data-coll-grid></div><p class="coll-empty" hidden>${esc(X.collEmpty)} <a class="btn" href="${urls.pack(loc)}">${esc(X.packOpen)}</a></p></div>`
    : `<div class="quiz" data-quiz><div class="quiz-head"><span data-quiz-step></span><span>${esc(X.quizScore)}: <b data-quiz-score>0</b></span><span>${esc(X.quizBest)}: <b data-quiz-best>0</b></span></div><div class="quiz-photo"><img alt="" data-quiz-img><div class="quiz-fb" data-quiz-fb></div></div><div class="quiz-opts" data-quiz-opts></div><div class="quiz-end" hidden><button class="btn" type="button" data-quiz-again>${esc(X.quizAgain)}</button></div><button class="btn quiz-start" type="button" data-quiz-start>${esc(X.quizStart)}</button></div>`;
  const body = `<section class="wrap page-h">${crumbs(ctx, items)}<h1>${esc(T[0])}</h1><p class="lead">${esc(T[1])}</p></section><section class="wrap play-page">${inner}</section>`;
  return shell(ctx, { title: `${T[0]} | Faunary`, description: T[1], path: urls[kind](loc), alts: altsAll(ctx, urls[kind]), body, ld: [crumbLd(ctx, items)], robots: kind === 'collection' ? 'noindex,follow' : null });
}

function hub(ctx, kind) {
  const { loc, L, data } = ctx; const S = L.site; const H = L.home;
  const list = kind === 'breeds' ? BREEDS : SPECIES;
  const title = kind === 'breeds' ? H.breedsTitle : S.nav.explore;
  const tiles = list.filter((g) => count(ctx, g) > 0).map((g) => {
    const tops = (kind === 'breeds' ? data.breedsTop[g] : data.groupTop[g]) || [];
    const t = tops[0];
    return `<a class="tile big" href="${urls.group(loc, g)}" style="--acc:${accOf(g)}">${t ? `<img src="${thumb(t.img, t.ih, 500)}" alt="" loading="lazy" decoding="async">` : ''}<span class="tile-n">${nf(loc, count(ctx, g), 0)}</span><b>${esc(L.groups[g][1])}</b><small>${tops.slice(1, 4).filter((x) => hasName(x, loc)).map((x) => esc(nameOf(x, loc))).join(' · ')}</small></a>`;
  }).join('');
  const total = list.reduce((a, g) => a + count(ctx, g), 0);
  const path = kind === 'breeds' ? urls.breeds(loc) : urls.animals(loc);
  const items = [[ 'Faunary', urls.home(loc)], [title, path]];
  const body = `<section class="wrap page-h">${crumbs(ctx, items)}<h1>${esc(title)}</h1><p class="lead">${esc(fill(S.count, { n: nf(loc, total, 0) }))}</p></section><section class="wrap"><div class="tiles hub">${tiles}</div></section>`;
  const desc = `${title}: ${fill(S.count, { n: nf(loc, total, 0) })}. ${H.description}`;
  return shell(ctx, { title: `${title} — ${fill(S.count, { n: nf(loc, total, 0) })} | Faunary`, description: desc.slice(0, 300), path, alts: altsAll(ctx, kind === 'breeds' ? urls.breeds : urls.animals), body, ld: [crumbLd(ctx, items)] });
}

async function listing(ctx, g, page) {
  const { loc, L } = ctx; const S = L.site; const T = L.t;
  const isEnd = g === 'endangered';
  const n = isEnd ? ctx.data.endCounts?.[loc] || 0 : count(ctx, g);
  const pages = Math.max(1, Math.ceil(n / PER));
  if (page > pages || (n === 0 && page > 1)) return null;
  const chunk = Math.floor(((page - 1) * PER) / CHUNK);
  const rows = (await ctx.load(`/g/${g}.${loc}.${chunk}.json`)) || [];
  const off = (page - 1) * PER - chunk * CHUNK;
  const slice = rows.slice(off, off + PER);
  const ctxCards = slice.map((row, i) => {
    const r = fromRow(row, isEnd ? 'mammals' : g); r.l = { [loc]: row[1] };
    r.b = BREEDS.includes(r.g) ? 1 : 0;
    return { r, html: card(ctx, r, { eager: i < 4 }) };
  });
  const groupL = isEnd ? S.nav.endangered : L.groups[g][1];
  const mk = (p) => (isEnd ? urls.end(loc, p) : urls.group(loc, g, p));
  const head = isEnd ? fill(T.endTitle, { n: nf(loc, n, 0) }) : fill(T.groupTitle, { group: groupL, n: nf(loc, n, 0) });
  const parent = isEnd ? null : BREEDS.includes(g) ? [L.home.breedsTitle, urls.breeds(loc)] : [S.nav.explore, urls.animals(loc)];
  const items = [['Faunary', urls.home(loc)], ...(parent ? [parent] : []), [groupL, mk(1)], ...(page > 1 ? [[fill(S.page, { n: page }), mk(page)]] : [])];
  const lead = isEnd ? T.endLead : fill(T.groupLead, { n: nf(loc, n, 0) });
  const body = `<section class="wrap page-h" style="--acc:${isEnd ? '#eb5757' : accOf(g)}">${crumbs(ctx, items)}<h1>${esc(groupL)}${page > 1 ? ` <small>${esc(fill(S.page, { n: page }))}</small>` : ''}</h1><p class="lead">${esc(lead)}</p></section>
<section class="wrap">${deck(ctxCards.map((c) => c.html), 'grid')}${pager(ctx, page, pages, mk)}</section>`;
  const desc = isEnd ? `${T.endLead}` : fill(T.groupDescription, { n: nf(loc, n, 0), groupL: low(L, loc, groupL) });
  const title = page > 1 ? `${groupL} — ${fill(S.page, { n: page })} | Faunary` : head;
  const altsFn = (l) => { const c = isEnd ? ctx.data.endCounts?.[l] || 0 : ctx.data.counts?.[g]?.[l] || 0; return c > (page - 1) * PER ? (isEnd ? urls.end(l, page) : urls.group(l, g, page)) : null; };
  const alts = ctx.locales.map((l) => [l, altsFn(l)]).filter(([, p]) => p);
  const ld = [crumbLd(ctx, items), { '@context': 'https://schema.org', '@type': 'CollectionPage', name: groupL, numberOfItems: n, inLanguage: loc }];
  return shell(ctx, { title, description: desc, path: mk(page), alts, body, ld, preloadImg: slice[0] && slice[0][4] ? thumb(slice[0][4], slice[0][5], 330) : null });
}

// size next to a person (170 cm)
export function sizeSvg(ctx, r, cls = '') {
  if (!r) return '';
  const { loc, L } = ctx; const f = L.f;
  const len = r.len || 0, hgt = r.h || (r.len ? r.len * 0.55 : 0);
  if (!len && !hgt) return '';
  const w = len || hgt * 1.4, h = r.h || hgt;
  const human = 170;
  const span = Math.max(human * 0.55 + w + 40, human * 1.15, h * 1.15);
  const W = 640, H = 300, base = 270, sc = Math.min((W - 40) / span, (H - 50) / Math.max(human, h));
  const hx = 30, hh = human * sc, aw = Math.max(w * sc, 3), ah = Math.max(h * sc, 3), ax = hx + human * 0.42 * sc + 30;
  const img = thumb(r.img, r.ih, 500);
  const tiny = w * sc < 6;
  const person = `<g transform="translate(${hx} ${base - hh}) scale(${hh / 170})" class="person"><circle cx="25" cy="12" r="11"/><path d="M12 28h26q6 0 7 7l4 52q.5 6-5 6h-3l-3 75q-.5 6-6 6h-2q-5 0-5-6l-1-50h-2l-1 50q0 6-5 6h-2q-5.5 0-6-6l-3-75h-3q-5.5 0-5-6l4-52q1-7 7-7z"/></g>`;
  const name = nameOf(r, loc);
  return `<figure class="size ${cls}"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(f.size)}: ${esc(name)}">
<defs><clipPath id="clip${r.id}"><rect x="${ax}" y="${base - ah}" width="${aw}" height="${ah}" rx="${Math.min(14, aw / 4)}"/></clipPath></defs>
<line x1="0" x2="${W}" y1="${base}" y2="${base}" class="ground"/>
${person}<text x="${hx + 25 * hh / 170}" y="${base + 22}" text-anchor="middle">${esc(f.person)} · ${esc(fmtLen(loc, L, human))}</text>
${tiny ? `<circle cx="${ax + 4}" cy="${base - 4}" r="4" class="dot"/><text x="${ax + 14}" y="${base - 10}">${esc(name)} · ${esc(fmtLen(loc, L, len || hgt))}</text>` : `${img ? `<image href="${img}" x="${ax}" y="${base - ah}" width="${aw}" height="${ah}" preserveAspectRatio="xMidYMid slice" clip-path="url(#clip${r.id})"/>` : ''}<rect x="${ax}" y="${base - ah}" width="${aw}" height="${ah}" rx="${Math.min(14, aw / 4)}" class="abox"/><text x="${ax + aw / 2}" y="${base + 22}" text-anchor="middle">${esc(name)} · ${esc(fmtLen(loc, L, len || hgt))}</text>`}
</svg></figure>`;
}

function sizeMulti(ctx, list) {
  const { loc, L } = ctx; const f = L.f;
  const xs = list.map((r) => { const len = r.len || 0; const h = r.h || (len ? len * 0.55 : 0); return { r, w: len || h * 1.4, h, len: len || h }; }).filter((x) => x.w);
  if (!xs.length) return '';
  const human = 170; const W = 760, H = 320, base = 285;
  const span = human * 0.55 + xs.reduce((a, x) => a + x.w, 0) + 60 * xs.length;
  const sc = Math.min((W - 40) / span, (H - 60) / Math.max(human, ...xs.map((x) => x.h)));
  const hh = human * sc; let x = 30 + human * 0.42 * sc + 40;
  const parts = xs.map((o) => { const aw = Math.max(o.w * sc, 3), ah = Math.max(o.h * sc, 3); const img = thumb(o.r.img, o.r.ih, 500); const nm = nameOf(o.r, loc); const g = `<defs><clipPath id="cm${o.r.id}"><rect x="${x}" y="${base - ah}" width="${aw}" height="${ah}" rx="${Math.min(14, aw / 4)}"/></clipPath></defs>${aw < 6 ? `<circle cx="${x + 4}" cy="${base - 4}" r="4" class="dot"/>` : `${img ? `<image href="${img}" x="${x}" y="${base - ah}" width="${aw}" height="${ah}" preserveAspectRatio="xMidYMid slice" clip-path="url(#cm${o.r.id})"/>` : ''}<rect x="${x}" y="${base - ah}" width="${aw}" height="${ah}" rx="${Math.min(14, aw / 4)}" class="abox" style="stroke:${accOf(o.r.g)}"/>`}<text x="${x + Math.max(aw, 8) / 2}" y="${base + 22}" text-anchor="middle">${esc(nm)} · ${esc(fmtLen(loc, L, o.len))}</text>`; x += Math.max(aw, 120) + 40; return g; }).join('');
  const person = `<g transform="translate(30 ${base - hh}) scale(${hh / 170})" class="person"><circle cx="25" cy="12" r="11"/><path d="M12 28h26q6 0 7 7l4 52q.5 6-5 6h-3l-3 75q-.5 6-6 6h-2q-5 0-5-6l-1-50h-2l-1 50q0 6-5 6h-2q-5.5 0-6-6l-3-75h-3q-5.5 0-5-6l4-52q1-7 7-7z"/></g>`;
  return `<figure class="size"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(f.size)}"><line x1="0" x2="${W}" y1="${base}" y2="${base}" class="ground"/>${person}<text x="${30 + 25 * hh / 170}" y="${base + 22}" text-anchor="middle">${esc(f.person)}</text>${parts}</svg></figure>`;
}

// "2.5 times" with the right plural word where the language needs one (ru/uk: раз/раза/разів)
function timesStr(loc, W, v) { const d = v < 10 ? 1 : 0; const n = nf(loc, v, d); if (!W) return n; const r = Number(v.toFixed(d)); return `${n} ${W[Number.isInteger(r) ? new Intl.PluralRules(loc).select(r) : 'other'] || W.other}`; }

// Runs in the browser (app/faunary.js): the server only hands out small JSON files.
export function cmpHtml(ctx, a, b) {
  const { loc, L } = ctx; const C = L.cmp;
  const na = nameOf(a, loc), nb = nameOf(b, loc);
  let verdict = '';
  if (a.m && b.m) { const hi = a.m >= b.m ? [na, nb, a.m / b.m] : [nb, na, b.m / a.m]; verdict = hi[2] < 1.15 ? C.same : fill(C.bigger, { a: hi[0], b: hi[1], x: timesStr(loc, L.t.times, hi[2]) }); }
  return `<h2 class="cmp-verdict">${esc(fill(C.h1, { a: na, b: nb }))}</h2>${verdict ? `<p class="cmp-verdict sub">${esc(verdict)}</p>` : ''}<div class="cmp-cards">${card(ctx, a)}${card(ctx, b)}</div>${sizeMulti(ctx, [a, b])}`;
}

export function iucnScale(L, s) {
  return `<ol class="iucn">${RANK.concat([]).map((k) => `<li class="r-${k}${k === s ? ' on' : ''}" title="${esc(L.status[k][0])}"><span>${k}</span></li>`).join('')}</ol>`;
}

async function entity(ctx, g, slug) {
  const { loc, L } = ctx; const S = L.site; const T = L.t; const f = L.f;
  const id = idFromSlug(slug); if (!id) return null;
  const shard = await ctx.load(`/d/${shardOf(id)}.json`);
  const r = shard && shard[id];
  if (!r || r.g !== g) return r ? { redirect: eUrl(loc, r) } : null;
  const canonical = eUrl(loc, r);
  if (canonical !== `/${loc}/${g}/${slug}/`) return { redirect: canonical };
  if (PROFILES[id] && ctx.data.profiles?.includes(id)) { const pd = await ctx.load(`/p/${id}.json`); if (pd) return profilePage(ctx, r, PROFILES[id], pd, canonical); }
  const name = nameOf(r, loc); const breed = !!r.b; const X = X18[loc] || X18.en;
  const kind = low(L, loc, L.groups[g][0]);
  const s = r.s || (breed ? null : 'NE');
  const statusName = s ? L.status[s][0] : '';
  const mass = fmtMass(loc, L, r.m), len = fmtLen(loc, L, r.len), hgt = fmtLen(loc, L, r.h), life = fmtLife(loc, L, r.life);
  const origin = r.o ? r.o[loc] || r.o.en : '';
  const famL = r.tax?.family?.[2]?.[loc]; const family = r.tax?.family ? (famL && famL.toLowerCase() !== r.tax.family[1].toLowerCase() ? `${cap(famL, loc)} (${r.tax.family[1]})` : r.tax.family[1]) : '';
  const facts = [mass && fill(T.factMass, { v: mass }), len && fill(T.factLen, { v: len }), hgt && fill(T.factHgt, { v: hgt }), life && fill(T.factLife, { v: life })].filter(Boolean);
  const descr = cap(r.d?.[loc] || '', loc);
  const lead = [breed ? fill(T.leadBreed, { name, kind }) : family ? fill(T.leadSpecies, { name, family }) : '', origin ? fill(T.leadOrigin, { origin }) : '', ...facts, s && !breed ? fill(T.statusLine, { status: low(L, loc, statusName) }) : ''].filter(Boolean).join(' ');
  const times = (v) => timesStr(loc, T.times, v);
  const ratio = r.m ? (r.m >= 70 ? fill(T.heavier, { x: times(r.m / 70) }) : fill(T.lighter, { x: times(70 / r.m) })) : '';
  const rows = [[f.latin, r.tn && !breed ? `<i>${esc(r.tn)}</i>` : ''], [f.class, `<a href="${urls.group(loc, g)}">${esc(L.groups[g][0])}</a>`], [f.order, r.tax?.order ? `<i>${esc(r.tax.order[1])}</i>` : ''], [f.family, family ? esc(family) : ''], [f.genus, r.tax?.genus ? `<i>${esc(r.tax.genus[1])}</i>` : ''], [f.origin, esc(origin)], [f.weight, esc(mass || '')], [f.length, esc(len || '')], [f.height, esc(hgt || '')], [f.lifespan, esc(life || '')], [f.status, s && !breed ? `${esc(statusName)} <span class="gem-s r-${s}">${s}</span>` : ''], [X.where, esc((r.ct || []).map((c) => X[c]).join(', '))], [X.habitat, esc(cap(r.hb?.[loc] || '', loc))], [X.diet, esc(cap(r.fd?.[loc] || '', loc))]].filter(([, v]) => v);
  const qa = [];
  if (mass) qa.push([fill(T.faqWeight, { name }), fill(T.faqWeightA, { name, v: mass })]);
  if (life) qa.push([fill(T.faqLife, { name }), fill(T.faqLifeA, { name, v: life })]);
  if (s && !breed) qa.push([fill(T.faqStatus, { name }), fill(T.faqStatusA, { name, status: statusName, expl: T.statusExpl[s] })]);
  const rel = (r.relc || []).filter((x) => hasName(x, loc) || loc === 'en');
  const relTitle = breed ? T.similarBreeds : T.related;
  const wikiT = r.w?.[loc] || r.w?.en; const wikiL = r.w?.[loc] ? loc : 'en';
  const credit = r.img ? `<figcaption class="credit">${esc(f.photo)}: <a href="${filePage(r.img)}" rel="nofollow noopener" target="_blank">${esc(r.cr?.[0] || 'Wikimedia Commons')}</a>${r.cr?.[1] ? `, ${esc(r.cr[1])}` : ''}</figcaption>` : '';
  const groupL = L.groups[g][1];
  const items = [['Faunary', urls.home(loc)], [breed ? L.home.breedsTitle : S.nav.explore, breed ? urls.breeds(loc) : urls.animals(loc)], [groupL, urls.group(loc, g)], [name, canonical]];
  const key = [[f.weight, mass], [hgt ? f.height : f.length, hgt || len], [f.lifespan, life], [X.where, (r.ct || []).map((c) => X[c]).join(', ')], [X.habitat, cap(r.hb?.[loc] || '', loc)], [X.diet, cap(r.fd?.[loc] || '', loc)]].filter(([, v]) => v);
  const body = `<article class="entity ex" style="--acc:${accOf(g)}">
<section class="ex-hero${r.img ? '' : ' no-photo'}">
${r.img ? `<figure class="ex-photo"><img src="${thumb(r.img, r.ih, 1280)}" srcset="${thumb(r.img, r.ih, 960)} 960w, ${thumb(r.img, r.ih, 1280)} 1280w" sizes="(max-width:800px) 100vw, 64vw" alt="${esc(name)}" fetchpriority="high" decoding="async"></figure>` : ''}
<div class="ex-in">${crumbs(ctx, items)}
<div class="ex-grid">
<div class="ex-copy">
<p class="ex-kick">${esc(L.groups[g][0])}</p>
<h1>${esc(name)}</h1>${r.tn && !breed && r.tn.toLowerCase() !== name.toLowerCase() ? `<p class="ex-lat"><i>${esc(r.tn)}</i></p>` : ''}
${descr ? `<p class="ex-descr">${esc(descr)}</p>` : ''}
<div class="ex-act">${wikiT ? `<a class="btn" href="https://${wikiL}.wikipedia.org/wiki/${encodeURIComponent(wikiT.replace(/ /g, '_'))}" rel="noopener" target="_blank">${esc(f.wiki)}</a>` : ''}<a class="btn ghost" href="${urls.compare(loc)}#${r.id}">${esc(f.compareWith)}</a></div>
</div>
<aside class="ex-card">${s && !breed ? `<span class="hx-badge r-${s}"><b></b>${esc(statusName)}</span>` : ''}<dl>${key.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>${credit ? credit.replace('figcaption class="credit"', 'p class="hx-credit"').replace('</figcaption>', '</p>') : ''}</aside>
</div></div></section>
<div class="wrap ex-body">
<p class="lead">${esc(lead)}</p>
<dl class="facts">${rows.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${v}</dd></div>`).join('')}</dl>
${s && !breed ? `<div class="status-box"><h2>${esc(f.status)}</h2>${iucnScale(L, s)}<p>${esc(T.statusExpl[s])}</p></div>` : ''}
${(r.len || r.h) ? `<section class="block"><h2>${esc(f.size)}</h2>${sizeSvg(ctx, r)}${ratio ? `<p class="sub">${esc(ratio)}</p>` : ''}</section>` : ratio ? `<p class="sub">${esc(ratio)}</p>` : ''}
${r.map ? `<section class="block range"><h2>${esc(f.range)}</h2><figure><img src="${thumb(r.map, mapHash(r), 960)}" alt="${esc(f.range)}: ${esc(name)}" loading="lazy" decoding="async"></figure></section>` : ''}
${rel.length ? `<section class="block"><h2>${esc(relTitle)}</h2>${deck(rel.map((x) => card(ctx, x)), 'rail-grid')}</section>` : ''}
${qa.length ? faqHtml(S, qa) : ''}
</div></article>`;
  const alts = ctx.locales.filter((l) => hasName(r, l)).map((l) => [l, eUrl(l, r)]);
  const indexable = hasName(r, loc);
  const title = fill(breed ? T.titleBreed : T.title, { name });
  const description = fill(breed ? T.descriptionBreed : T.description, { name, latin: r.tn || name, kind, facts: facts.slice(0, 2).join(' '), status: low(L, loc, statusName), origin: origin || '—' }).replace(/\s+/g, ' ').slice(0, 300);
  const ld = [crumbLd(ctx, items), { '@context': 'https://schema.org', '@type': 'WebPage', name: title, inLanguage: loc, about: { '@type': 'Thing', name, alternateName: r.tn || undefined, sameAs: [`https://www.wikidata.org/wiki/Q${r.id}`] }, primaryImageOfPage: r.img ? { '@type': 'ImageObject', contentUrl: thumb(r.img, r.ih, 960), creditText: r.cr?.[0] || 'Wikimedia Commons', license: filePage(r.img), acquireLicensePage: filePage(r.img) } : undefined }];
  if (qa.length) ld.push(faqLd(qa));
  return { html: shell(ctx, { title, description, path: canonical, alts, body, ld, robots: indexable ? null : 'noindex,follow', ogImage: r.img ? thumb(r.img, r.ih, 960) : null, preloadImg: r.img ? thumb(r.img, r.ih, 1280) : null, bodyClass: r.img ? 'is-ex' : '' }) };
}
const mapHash = (r) => r.mh;

function compare(ctx) {
  const { loc, L } = ctx; const C = L.cmp; const S = L.site;
  const items = [['Faunary', urls.home(loc)], [S.nav.compare, urls.compare(loc)]];
  const body = `<section class="wrap page-h">${crumbs(ctx, items)}<h1>${esc(L.home.compareTitle)}</h1><p class="lead">${esc(L.home.compareLead)}</p></section>
<section class="wrap cmp" data-compare><div class="cmp-pick"><label><span>A</span><input type="search" data-cmp="a" placeholder="${esc(S.search)}" autocomplete="off"></label><label><span>B</span><input type="search" data-cmp="b" placeholder="${esc(S.search)}" autocomplete="off"></label></div><ul class="search-res cmp-res"></ul><div class="cmp-out"><p class="sub">${esc(C.pick)}</p></div></section>
<script type="application/json" id="cmp-l">${json({ meta: L.meta, f: L.f, status: L.status, groups: L.groups, cmp: L.cmp, t: { times: L.t.times } })}</script>`;
  return shell(ctx, { title: `${L.home.compareTitle} | Faunary`, description: L.home.compareLead, path: urls.compare(loc), alts: altsAll(ctx, urls.compare), body, ld: [crumbLd(ctx, items)], extraScripts: `<script type="module" src="${ctx.assets['compare.js']}"></script>` });
}

function simplePage(ctx, p) {
  const { loc, L } = ctx; const P = L.pages[p];
  const items = [['Faunary', urls.home(loc)], [P.h1, urls.page(loc, p)]];
  const form = p === 'contact' ? `<p class="contact-mail"><a href="mailto:info@soavtor.org">info@soavtor.org</a></p><form class="contact" data-contact><input type="text" name="website" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true"><label>${esc(P.form.name)}<input name="name" maxlength="80"></label><label>${esc(P.form.email)}<input name="email" type="email" required maxlength="120"></label><label>${esc(P.form.topic)}<select name="topic">${P.form.topics.map((t) => `<option>${esc(t)}</option>`).join('')}</select></label><label>${esc(P.form.message)}<textarea name="message" required rows="6" maxlength="4000"></textarea></label><button class="btn" type="submit">${esc(P.form.send)}</button><p class="form-msg" data-ok="${esc(P.form.ok)}" data-err="${esc(P.form.err)}" role="status"></p></form>` : '';
  const body = `<section class="wrap page-h">${crumbs(ctx, items)}<h1>${esc(P.h1)}</h1></section><section class="wrap prose">${p === 'privacy' ? adPrivacy(P.body, loc, 'Faunary') : P.body}${form}</section>`;
  return shell(ctx, { title: P.title, description: P.description, path: urls.page(loc, p), alts: altsAll(ctx, (l) => urls.page(l, p)), body, ld: [crumbLd(ctx, items)] });
}

function notFound(ctx) {
  const { loc, L } = ctx; const S = L.site;
  const body = `<section class="wrap page-h nf"><p class="kicker">404</p><h1>${esc(S.notFound)}</h1><p class="lead">${esc(S.notFoundText)}</p><div class="tiles mini">${SPECIES.filter((g) => count(ctx, g) > 0).map((g) => `<a class="chip" href="${urls.group(loc, g)}" style="--acc:${accOf(g)}">${esc(L.groups[g][1])}</a>`).join('')}</div><p><a class="btn" href="${urls.animals(loc)}">${esc(S.open)}</a></p></section>`;
  return shell(ctx, { title: `${S.notFound} | Faunary`, description: S.notFoundText, path: `/${loc}/404/`, body, robots: 'noindex,follow' });
}

// ---------- router ----------
export async function route(ctx, path) {
  const parts = path.split('/').filter(Boolean).slice(1);
  const ok = (html) => ({ html });
  const nf404 = () => ({ html: notFound(ctx), status: 404 });
  if (!parts.length) { ctx.dayPool = await ctx.load(`/s/day-${ctx.loc}.json`); return ok(home(ctx)); }
  const [a, b, c, d] = parts;
  if (parts.length === 1) {
    if (a === 'animals') return ok(hub(ctx, 'animals'));
    if (a === 'breeds') return ok(hub(ctx, 'breeds'));
    if (a === 'compare') return ok(compare(ctx));
    if (a === 'pack' || a === 'collection' || a === 'quiz') return ok(playPage(ctx, a));
    if (PAGE_SLUGS.includes(a)) return ok(simplePage(ctx, a));
    if (a === 'endangered' || GROUPS.includes(a)) { const h = await listing(ctx, a, 1); return h ? ok(h) : nf404(); }
    return nf404();
  }
  if ((a === 'endangered' || GROUPS.includes(a)) && b === 'page' && /^\d+$/.test(c || '') && !d) {
    const n = +c; if (n < 2) return { redirect: a === 'endangered' ? urls.end(ctx.loc) : urls.group(ctx.loc, a) };
    const h = await listing(ctx, a, n); return h ? ok(h) : nf404();
  }
  if (GROUPS.includes(a) && b && parts.length === 2) { const r = await entity(ctx, a, b); return r || nf404(); }
  return nf404();
}

// ---------- sitemaps ----------
export const localeUrls = (loc, data) => coreUrls(loc, data);
export const extraPaths = (locales) => locales.map((l) => urls.collection(l)); // exist, but stay out of the sitemap (noindex)
export function sitemapIndex(origin, locales, data) {
  const core = locales.map((l) => `<sitemap><loc>${origin}/sitemaps/${l}.xml</loc></sitemap>`);
  const ent = (data?.sitemaps || []).map((f) => `<sitemap><loc>${origin}/sitemaps/${f}</loc></sitemap>`);
  return `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[...core, ...ent].join('\n')}\n</sitemapindex>`;
}
export function coreUrls(loc, data) {
  const out = [urls.home(loc), urls.animals(loc), urls.breeds(loc), urls.compare(loc), urls.pack(loc), urls.quiz(loc), ...PAGE_SLUGS.map((p) => urls.page(loc, p))];
  for (const g of GROUPS) { const n = data?.counts?.[g]?.[loc] || 0; for (let p = 1; p <= Math.ceil(n / PER); p++) out.push(urls.group(loc, g, p)); }
  const e = data?.endCounts?.[loc] || 0; for (let p = 1; p <= Math.max(1, Math.ceil(e / PER)); p++) out.push(urls.end(loc, p));
  return out;
}
let _data = null;
export const setData = (d) => { _data = d; };
export function sitemap(origin, loc, built, data = _data) {
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${coreUrls(loc, data).map((u) => `<url><loc>${origin}${u}</loc><lastmod>${built}</lastmod></url>`).join('\n')}\n</urlset>`;
}
