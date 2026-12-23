// Mycora renderer: a field guide to 1,100 mushrooms and lichens. Static pages; photos are hotlinked from iNaturalist open data.
import { adxBlock } from '../../tools/adx.mjs';
import { adPrivacy } from '../../tools/adtext.mjs';
import DATA from './data/fungi.json' with { type: 'json' };

export const ALL_LOCALES = ['en', 'es', 'de', 'fr', 'pt', 'it', 'nl', 'pl', 'tr', 'ru', 'uk', 'kk', 'vi', 'id'];
const NATIVE = { en: 'English', es: 'Español', de: 'Deutsch', fr: 'Français', pt: 'Português', it: 'Italiano', nl: 'Nederlands', pl: 'Polski', tr: 'Türkçe', ru: 'Русский', uk: 'Українська', kk: 'Қазақша', vi: 'Tiếng Việt', id: 'Bahasa Indonesia' };
const PAGE_SLUGS = ['about', 'privacy', 'terms', 'contact'];
import XS from './i18n/x.mjs';
const LICHEN_CLS = /Lecanoro|Arthonio|Lichino/;
const MAIL = 'info@soavtor.org';
export const FACETS = ['edib', 'hym', 'cap', 'stipe', 'spore', 'eco'];
const EDIB = ['deadly', 'poisonous', 'psychoactive', 'caution', 'inedible', 'cooked', 'edible', 'choice'];
const DANGER = new Set(['deadly', 'poisonous', 'psychoactive']);
export const SPORE_HEX = { white: '#f3efe6', black: '#1b1816', yellow: '#e2bf4a', brown: '#7a5232', green: '#6f8f4c', pink: '#e2a1a0', cream: '#eadcb8', 'purple-black': '#3a2838', olive: '#7d7a3c', 'olive-brown': '#6a5a2e', ochre: '#c98a4b', 'purple-brown': '#5d3a48', bordeaux: '#6e1f2c', tan: '#c6a57c', 'blackish-brown': '#3a2a20', salmon: '#e69e86', buff: '#dac099', purple: '#6c4a88' };

export const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const fill = (s, v) => String(s).replace(/\{(\w+)\}/g, (m, k) => (v[k] != null ? v[k] : m));
const json = (o) => JSON.stringify(o).replace(/</g, '\\u003c');
const nf = (loc, v) => new Intl.NumberFormat(loc === 'kk' ? 'kk-KZ' : loc).format(v);
const slugify = (s) => s.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// ---------- data ----------
const SP = DATA.species.map((s, i) => ({ ...s, rank: i + 1, ed: s.m.edib?.[0] || null, lichen: LICHEN_CLS.test(s.cls) }));
const BY = new Map(SP.map((s) => [s.slug, s]));
const FAMS = Object.entries(SP.reduce((a, s) => (s.fam && (a[s.fam] = (a[s.fam] || 0) + 1), a), {})).filter(([, n]) => n >= 3).sort((a, b) => b[1] - a[1]).map(([f]) => f);
const FAMSET = new Set(FAMS);
const famOf = (f) => SP.filter((s) => s.fam === f);
const VALUES = Object.fromEntries(FACETS.map((f) => [f, f === 'edib' ? EDIB.filter((e) => SP.some((s) => s.ed === e)) : Object.keys(DATA.used[f] || {}).filter((v) => SP.filter((s) => s.m[f]?.includes(v)).length >= 2)]));
const withValue = (f, v) => SP.filter((s) => (f === 'edib' ? s.ed === v : s.m[f]?.includes(v)));
export const counts = { species: SP.length, families: FAMS.length };

const nameOf = (s, loc) => s.n[loc] || (loc === 'en' ? null : null) || s.lat;
const hasName = (s, loc) => !!s.n[loc];
const img = (s, size, i = 0) => s.ph[i].u.replace('{s}', size);
const LIC = { cc0: 'CC0', 'cc-by': 'CC BY', 'cc-by-sa': 'CC BY-SA' };
const topBucket = (r) => [10, 25, 50, 100, 250, 500, 1100].find((b) => r <= b);
// deterministic pseudo-random from a number
const rng = (seed) => () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);

// ---------- urls ----------
export const urls = {
  home: (l) => `/${l}/`, sp: (l, s) => `/${l}/species/${s.slug}/`, fam: (l, f) => `/${l}/family/${slugify(f)}/`, fams: (l) => `/${l}/families/`,
  facet: (l, f, v) => `/${l}/${f === 'edib' ? 'edibility' : f === 'spore' ? 'spore-print' : f === 'hym' ? 'under-cap' : f === 'cap' ? 'cap-shape' : f === 'stipe' ? 'stem' : 'ecology'}/${v.replace(/-mushroom-cap$|-stipe$/, '')}/`,
  edib: (l) => `/${l}/edibility/`, spores: (l) => `/${l}/spore-print/`, list: (l) => `/${l}/species/`, idk: (l) => `/${l}/identify/`, lichens: (l) => `/${l}/lichens/`, page: (l, p) => `/${l}/${p}/`,
};
const FACET_PATH = { edibility: 'edib', 'spore-print': 'spore', 'under-cap': 'hym', 'cap-shape': 'cap', stem: 'stipe', ecology: 'eco' };
const valFromSlug = (f, slug) => VALUES[f].find((v) => v.replace(/-mushroom-cap$|-stipe$/, '') === slug);
const alt = (ctx, f) => ctx.locales.map((l) => [l, f(l)]);
const famsOf = FAMS;

// ---------- the spore print ----------
// A generative print on a half-white, half-black card (as foragers take them), drawn from the species' real
// spore colour and the structure under its cap: gills → radial lines, pores → dots, teeth → dashes, smooth/ridges → rings.
export function sporePrint(s, size = 220) {
  const col = SPORE_HEX[s.m.spore?.[0]] || null; const c = col || '#b9a48a'; const r = rng(s.id); const hym = s.m.hym?.[0] || (s.cls && /Lecanoro|Arthonio|Lichino/.test(s.cls) ? 'lichen' : 'cloud');
  const R = 86; let marks = '';
  if (hym === 'lamella' || hym === 'ridges') {
    const n = hym === 'ridges' ? 42 : 90 + Math.floor(r() * 50);
    for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + r() * 0.02; const r0 = hym === 'ridges' ? 30 : 14 + (i % 3) * 10 + r() * 4; const bend = (r() - 0.5) * 0.06; const x0 = 100 + Math.cos(a) * r0, y0 = 100 + Math.sin(a) * r0, x1 = 100 + Math.cos(a + bend) * R, y1 = 100 + Math.sin(a + bend) * R; marks += `M${x0.toFixed(1)} ${y0.toFixed(1)}L${x1.toFixed(1)} ${y1.toFixed(1)}`; }
    marks = `<path d="${marks}" stroke="${c}" stroke-width="${hym === 'ridges' ? 1.6 : 0.9}" stroke-linecap="round" opacity=".85"/>`;
  } else if (hym === 'pores') {
    for (let y = 18; y < 182; y += 6.2) for (let x = 18 + ((y / 6.2) % 2) * 3.1; x < 182; x += 6.2) { const d = Math.hypot(x - 100, y - 100); if (d < R && d > 10) marks += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(1.1 + r() * 0.9).toFixed(2)}"/>`; }
    marks = `<g fill="${c}" opacity=".85">${marks}</g>`;
  } else if (hym === 'teeth') {
    for (let i = 0; i < 260; i++) { const a = r() * Math.PI * 2, d = 12 + Math.sqrt(r()) * (R - 14); const x = 100 + Math.cos(a) * d, y = 100 + Math.sin(a) * d; marks += `M${x.toFixed(1)} ${y.toFixed(1)}l${(Math.cos(a) * 3).toFixed(1)} ${(Math.sin(a) * 3).toFixed(1)}`; }
    marks = `<path d="${marks}" stroke="${c}" stroke-width="1.3" stroke-linecap="round" opacity=".85"/>`;
  } else if (hym === 'smooth') {
    for (let k = 1; k <= 7; k++) marks += `<circle cx="100" cy="100" r="${(k * 11.5 + r() * 3).toFixed(1)}" stroke-width="${(2.6 - k * 0.25).toFixed(2)}"/>`;
    marks = `<g fill="none" stroke="${c}" opacity=".6">${marks}</g>`;
  } else {
    for (let i = 0; i < 520; i++) { const a = r() * Math.PI * 2, d = Math.pow(r(), 0.7) * R; marks += `<circle cx="${(100 + Math.cos(a) * d).toFixed(1)}" cy="${(100 + Math.sin(a) * d).toFixed(1)}" r="${(0.5 + r() * 1.1).toFixed(2)}"/>`; }
    marks = `<g fill="${c}" opacity=".75">${marks}</g>`;
  }
  const id = `sp${s.id}`;
  return `<svg class="print" viewBox="0 0 200 200" width="${size}" height="${size}" aria-hidden="true"><defs><radialGradient id="${id}h"><stop offset="0" stop-color="${c}" stop-opacity=".35"/><stop offset=".85" stop-color="${c}" stop-opacity=".12"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient><clipPath id="${id}c"><rect width="200" height="200" rx="10"/></clipPath></defs><g clip-path="url(#${id}c)"><rect width="200" height="200" fill="#f1ebe0"/><path d="M200 0V200H0Z" fill="#191512"/><circle cx="100" cy="100" r="${R + 6}" fill="url(#${id}h)"/>${marks}<circle cx="100" cy="100" r="9" fill="#00000022"/></g></svg>`;
}

// ---------- shell ----------
const MARK = '<svg viewBox="0 0 32 32" width="28" height="28" aria-hidden="true"><path d="M4 15c0-6.5 5.4-11 12-11s12 4.5 12 11c0 1.1-.9 2-2 2H6c-1.1 0-2-.9-2-2Z" fill="#c98a4b"/><path d="M12 17h8l-1 9.5c-.1 1-1 1.5-3 1.5s-2.9-.5-3-1.5Z" fill="#efe5d3"/><circle cx="11" cy="10" r="1.6" fill="#efe5d3" opacity=".8"/><circle cx="19" cy="8" r="1.1" fill="#efe5d3" opacity=".8"/></svg>';
const ICON_SEARCH = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="2"/><path d="m20 20-4-4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
export function shell(ctx, { title, description, path, alts, body, ld = [], robots, image, live }) {
  const { loc, L, origin, assets } = ctx; const S = L.site;
  const canon = `${origin}${path}`;
  const altLinks = alts ? alts.map(([l, p]) => `<link rel="alternate" hreflang="${l}" href="${origin}${p}">`).join('') + `<link rel="alternate" hreflang="x-default" href="${origin}${alts.find(([l]) => l === 'en')[1]}">` : '';
  const langMenu = (alts || ctx.locales.map((l) => [l, urls.home(l)])).map(([l, p]) => `<a href="${p}" hreflang="${l}" lang="${l}"${l === loc ? ' aria-current="true"' : ''}><b>${l.toUpperCase()}</b> ${NATIVE[l]}</a>`).join('');
  const cfg = { loc, none: S.none, index: assets['index.json'], ...(live || {}) };
  const X = XS[loc] || XS.en; const nav = [['species', urls.list(loc), S.nav.species], ['identify', urls.idk(loc), S.nav.identify], ['edibility', urls.edib(loc), S.nav.edibility], ['spores', urls.spores(loc), S.nav.spores], ['lichens', urls.lichens(loc), X.lichens], ['families', urls.fams(loc), S.nav.families]];
  const sub = ['ru', 'uk', 'kk'].includes(loc) ? 'cyrillic' : loc === 'vi' ? 'vietnamese' : 'latin';
  return `<!doctype html>
<html lang="${loc}" data-theme="light">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="robots" content="${robots || 'index,follow,max-image-preview:large'}">
<link rel="canonical" href="${canon}">${altLinks}
<meta property="og:type" content="website"><meta property="og:site_name" content="Mycora"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${canon}"><meta property="og:locale" content="${L.meta.og}">${image ? `<meta property="og:image" content="${image}">` : ''}<meta name="twitter:card" content="${image ? 'summary_large_image' : 'summary'}">
<meta name="theme-color" content="#f1f5ed">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://inaturalist-open-data.s3.amazonaws.com">
<link rel="preload" href="/assets/fonts/${sub === 'latin' ? 'space-grotesk-latin' : `inter-${sub}`}-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<script>try{if(localStorage.getItem('my.theme2')==='dark')document.documentElement.dataset.theme='dark'}catch(e){}</script>
<link rel="stylesheet" href="${assets['site.css']}">
${ctx.adsense ? `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ctx.adsense}" crossorigin="anonymous"></script>` : ''}
${ld.map((j) => `<script type="application/ld+json">${json(j)}</script>`).join('')}
</head>
<body>
<a class="skip" href="#main">${esc(S.skip)}</a>
<header class="top"><div class="wrap top-in">
<a class="logo" href="${urls.home(loc)}">${MARK}<span>Mycora</span></a>
<nav class="nav" aria-label="main">${nav.map(([k, h, t]) => `<a href="${h}"${path === h ? ' aria-current="page"' : ''}>${esc(t)}</a>`).join('')}</nav>
<form class="find" role="search" data-find><label class="sr" for="q">${esc(S.search)}</label>${ICON_SEARCH}<input id="q" type="search" autocomplete="off" spellcheck="false" placeholder="${esc(S.search)}"><ul class="find-res" role="listbox"></ul></form>
<details class="lang"><summary aria-label="${esc(S.lang)}">${loc.toUpperCase()}</summary><div class="lang-menu">${langMenu}</div></details>
<button class="theme" type="button" data-theme-toggle aria-label="${esc(S.theme)}" title="${esc(S.theme)}"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><circle cx="12" cy="12" r="5" fill="currentColor"/><path d="M12 1v3M12 20v3M1 12h3M20 12h3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1" stroke="currentColor" stroke-width="2"/></svg></button>
</div></header>
<main id="main">
${body}
</main>
${adxBlock(ctx.adsterra, ctx.loc)}
<footer class="foot"><div class="wrap foot-in">
<div><a class="logo" href="${urls.home(loc)}">${MARK}<span>Mycora</span></a><p>${esc(S.footer)} ${esc(S.tagline)}.</p><p class="warn-line">${esc(S.warn)}</p></div>
<nav aria-label="footer">${PAGE_SLUGS.map((p) => `<a href="${urls.page(loc, p)}">${esc(S.pages[p])}</a>`).join('')}</nav>
<p class="credits">${esc(S.credits)}</p>
</div></footer>
<script type="application/json" id="my-config">${json(cfg)}</script>
<script type="module" src="${assets['app.js']}"></script>
</body>
</html>`;
}
const crumbs = (items) => `<nav class="crumbs" aria-label="breadcrumbs">${items.map(([n, h], i) => (i < items.length - 1 ? `<a href="${h}">${esc(n)}</a>` : `<span aria-current="page">${esc(n)}</span>`)).join('<span aria-hidden="true">/</span>')}</nav>`;
const crumbLd = (ctx, items) => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items.map(([n, h], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: `${ctx.origin}${h}` })) });
const edBadge = (L, e) => (e ? `<span class="ed ed-${e}">${esc(L.terms.edib[e])}</span>` : '');
const term = (L, f, v) => L.terms[f]?.[v] || v.replace(/-mushroom-cap$|-stipe$/, '').replace(/-/g, ' ');

function card(ctx, s, extra = '', noEd = false) {
  const { loc, L } = ctx; const nm = nameOf(s, loc);
  return `<li><a class="card" href="${urls.sp(loc, s)}"><span class="card-img"><img src="${img(s, 'small')}" alt="${esc(nm)}" loading="lazy" decoding="async" width="240" height="240"></span><span class="card-txt"><b>${esc(nm)}</b>${hasName(s, loc) ? `<i>${esc(s.lat)}</i>` : ''}${noEd ? '' : edBadge(L, s.ed)}${s.lichen ? `<span class="ed ed-lichen">${esc((XS[loc] || XS.en).lichens)}</span>` : ''}${extra}</span></a></li>`;
}

// ---------- species page ----------
function spPage(ctx, s) {
  const { loc, L } = ctx; const T = L.sp; const nm = nameOf(s, loc); const famLink = s.fam && FAMSET.has(s.fam) ? `<a href="${urls.fam(loc, s.fam)}">${esc(s.fam)}</a>` : esc(s.fam || '—');
  const marks = [];
  for (const [f, k] of [['cap', 'capIs'], ['hym', 'hymIs'], ['stipe', 'stipeIs'], ['spore', 'sporeIs'], ['eco', 'ecoIs']]) if (s.m[f]) marks.push(fill(T[k], { v: s.m[f].map((v) => `<a href="${urls.facet(loc, f, v)}">${esc(term(L, f, v))}</a>`).join(', ') }));
  const look = SP.filter((x) => x !== s && x.gen === s.gen).slice(0, 8);
  const sameFam = s.fam ? SP.filter((x) => x !== s && x.fam === s.fam && x.gen !== s.gen).slice(0, 8) : [];
  const ed = s.ed || 'unknown';
  const lead = [fill(T.lead, { name: esc(nm), fam: famLink, gen: `<i>${esc(s.gen)}</i>` }), fill(T.obs, { n: nf(loc, s.obs), top: nf(loc, topBucket(s.rank)) })].join(' ');
  const facts = [['lat', `<i>${esc(s.lat)}</i>`], ['gen', `<i>${esc(s.gen)}</i>`], ['fam', famLink], ['ord', s.ord && esc(s.ord)], ['cls', s.cls && esc(s.cls)], ['phy', s.phy && esc(s.phy)], ['obs', nf(loc, s.obs)]].filter(([, v]) => v).map(([k, v]) => `<div><dt>${esc(T.rows[k])}</dt><dd>${v}</dd></div>`).join('');
  const gallery = s.ph.map((p, i) => `<figure class="ph"><a href="${img(s, 'large', i)}" data-zoom><img src="${img(s, i ? 'medium' : 'medium', i)}" alt="${esc(nm)}" loading="${i ? 'lazy' : 'eager'}" decoding="async" width="500" height="500"></a><figcaption>${esc(fill(T.photoBy, { by: p.by, lic: LIC[p.lic] }))}</figcaption></figure>`).join('');
  const qa = [[fill(T.q1, { name: nm }), `${T.edibText[ed]} ${L.site.warn}`]];
  if (s.m.spore) qa.push([fill(T.q2, { name: nm }), fill(T.a2, { name: nm, v: term(L, 'spore', s.m.spore[0]) })]);
  if (look.length) qa.push([fill(T.q3, { name: nm }), fill(T.a3, { gen: s.gen, list: look.slice(0, 5).map((x) => nameOf(x, loc)).join(', ') })]);
  const items = [[L.site.nav.species, urls.list(loc)], ...(s.fam && FAMSET.has(s.fam) ? [[s.fam, urls.fam(loc, s.fam)]] : []), [nm, urls.sp(loc, s)]];
  const body = `<article class="sp">
<header class="sp-hero"><div class="wrap sp-hero-in">
<div class="sp-photo"><img src="${img(s, 'large')}" alt="${esc(nm)}" width="1024" height="1024" fetchpriority="high" decoding="async"><span class="sp-credit">${esc(fill(T.photoBy, { by: s.ph[0].by, lic: LIC[s.ph[0].lic] }))}</span></div>
<div class="sp-id">${crumbs(items)}<h1>${esc(nm)}</h1>${hasName(s, loc) ? `<p class="lat">${esc(s.lat)}</p>` : ''}<p class="sp-badges">${edBadge(L, s.ed)}${s.m.med ? `<span class="ed ed-med" title="${esc(T.medicinal)}">✚</span>` : ''}</p>
<div class="print-card">${sporePrint(s, 180)}<div><b>${esc(L.facets.spore)}</b><span>${s.m.spore ? esc(term(L, 'spore', s.m.spore[0])) : '—'}</span>${s.m.hym ? `<b>${esc(L.facets.hym)}</b><span>${esc(term(L, 'hym', s.m.hym[0]))}</span>` : ''}</div></div></div>
</div></header>
<div class="wrap sp-grid">
<div class="sp-main">
<p class="lead">${lead}</p>
<section class="edbox ed-box-${ed}"><h2>${esc(T.edibTitle)}</h2><p>${esc(T.edibText[ed])}${s.m.med ? ` ${esc(T.medicinal)}` : ''}</p><p class="warn">${esc(L.site.warn)}</p></section>
<h2>${esc(T.marks)}</h2>${marks.length ? `<ul class="marks">${marks.map((m) => `<li>${m}</li>`).join('')}</ul>` : `<p class="muted">${esc(T.noMarks)}</p>`}
<h2>${esc(T.photos)}</h2><div class="gallery">${gallery}</div>
${look.length ? `<h2>${esc(fill(T.lookalikes, { gen: s.gen }))}</h2><ul class="cards">${look.map((x) => card(ctx, x, DANGER.has(x.ed) && !DANGER.has(s.ed) ? `<em class="danger">${esc(T.danger)}</em>` : '')).join('')}</ul>` : ''}
<h2>${esc(T.faq)}</h2><div class="faq">${qa.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div>
</div>
<aside class="sp-side"><section><h2>${esc(T.taxonomy)}</h2><dl class="facts">${facts}</dl>${s.wiki ? `<p><a href="${esc(s.wiki)}" rel="noopener">${esc(T.more)}</a></p>` : ''}</section></aside>
</div>
${sameFam.length ? `<section class="wrap"><h2>${esc(fill(T.sameFam, { fam: s.fam }))}</h2><ul class="cards">${sameFam.map((x) => card(ctx, x)).join('')}</ul></section>` : ''}
</article>`;
  const edT = L.terms.edib[ed];
  return shell(ctx, { title: fill(T.title, { name: nm, lat: s.lat }), description: fill(T.description, { name: nm, lat: s.lat, fam: s.fam || '—', edib: edT.charAt(0).toUpperCase() + edT.slice(1) }), path: urls.sp(loc, s), alts: alt(ctx, (l) => urls.sp(l, s)), body, image: img(s, 'large'),
    ld: [crumbLd(ctx, items), { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: qa.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }] });
}

// ---------- lists ----------
function listPage(ctx, { title, description, path, alts, h1, lead, list, items, before = '' }) {
  const body = `<div class="wrap">${crumbs(items)}<header class="list-head"><h1>${esc(h1)}</h1>${lead ? `<p class="lead">${lead}</p>` : ''}</header>${before}<ul class="cards">${list.map((s) => card(ctx, s)).join('')}</ul></div>`;
  return shell(ctx, { title, description, path, alts, body, ld: [crumbLd(ctx, items)] });
}
function famPage(ctx, f) {
  const { loc, L } = ctx; const T = L.fam; const list = famOf(f);
  return listPage(ctx, { title: fill(T.title, { fam: f }), description: fill(T.description, { fam: f, n: list.length }), path: urls.fam(loc, f), alts: alt(ctx, (l) => urls.fam(l, f)), h1: f, lead: esc(fill(T.lead, { fam: f, n: nf(loc, list.length) })), list, items: [[T.indexH1, urls.fams(loc)], [f, urls.fam(loc, f)]] });
}
function famsIndex(ctx) {
  const { loc, L } = ctx; const T = L.fam; const items = [[T.indexH1, urls.fams(loc)]];
  const body = `<div class="wrap">${crumbs(items)}<header class="list-head"><h1>${esc(T.indexH1)}</h1><p class="lead">${esc(T.indexDesc)}</p></header><ul class="fams">${FAMS.map((f) => { const l = famOf(f); return `<li><a href="${urls.fam(loc, f)}"><span class="fam-imgs">${l.slice(0, 3).map((s) => `<img src="${img(s, 'square')}" alt="" loading="lazy" width="75" height="75">`).join('')}</span><b>${esc(f)}</b><small>${nf(loc, l.length)}</small></a></li>`; }).join('')}</ul></div>`;
  return shell(ctx, { title: T.indexTitle, description: T.indexDesc, path: urls.fams(loc), alts: alt(ctx, urls.fams), body, ld: [crumbLd(ctx, items)] });
}
function facetPage(ctx, f, v) {
  const { loc, L } = ctx; const T = L.facet; const list = withValue(f, v); const val = term(L, f, v);
  const lead = esc(fill(T.lead, { n: nf(loc, list.length) })) + (f === 'edib' ? ` <span class="warn">${esc(L.site.warn)}</span>` : '');
  const parent = f === 'edib' ? [L.edib.indexH1, urls.edib(loc)] : f === 'spore' ? [L.spores.indexH1, urls.spores(loc)] : [L.idk.h1, urls.idk(loc)];
  const swatch = f === 'spore' ? `<span class="swatch big" style="--c:${SPORE_HEX[v]}"></span>` : '';
  return listPage(ctx, { title: fill(T.title, { facet: L.facets[f], value: val }), description: fill(T.description, { facetL: L.facets[f].toLowerCase(), value: val, n: list.length }), path: urls.facet(loc, f, v), alts: alt(ctx, (l) => urls.facet(l, f, v)), h1: `${L.facets[f]}: ${val}`, lead, list, items: [parent, [val, urls.facet(loc, f, v)]], before: swatch });
}
function edibIndex(ctx) {
  const { loc, L } = ctx; const T = L.edib; const items = [[T.indexH1, urls.edib(loc)]];
  const groups = VALUES.edib.map((e) => { const l = withValue('edib', e); return `<section class="edgroup ed-box-${e}"><h2><a href="${urls.facet(loc, 'edib', e)}">${esc(L.terms.edib[e])}</a> <small>${nf(loc, l.length)}</small></h2><ul class="cards mini">${l.slice(0, 6).map((s) => card(ctx, s)).join('')}</ul></section>`; }).join('');
  const body = `<div class="wrap">${crumbs(items)}<header class="list-head"><h1>${esc(T.indexH1)}</h1><p class="lead">${esc(T.lead)}</p><p class="warn">${esc(L.site.warn)}</p></header>${groups}</div>`;
  return shell(ctx, { title: T.indexTitle, description: T.indexDesc, path: urls.edib(loc), alts: alt(ctx, urls.edib), body, ld: [crumbLd(ctx, items)] });
}
function sporesIndex(ctx) {
  const { loc, L } = ctx; const T = L.spores; const items = [[T.indexH1, urls.spores(loc)]];
  const tiles = VALUES.spore.map((v) => { const l = withValue('spore', v); const ex = l[0]; return `<li><a class="spore-tile" href="${urls.facet(loc, 'spore', v)}">${sporePrint({ ...ex, m: { ...ex.m, spore: [v] } }, 140)}<b>${esc(term(L, 'spore', v))}</b><small>${nf(loc, l.length)}</small></a></li>`; }).join('');
  const body = `<div class="wrap">${crumbs(items)}<header class="list-head"><h1>${esc(T.indexH1)}</h1></header><section class="how"><h2>${esc(T.how)}</h2><p class="lead">${esc(T.lead)}</p></section><ul class="spore-grid">${tiles}</ul></div>`;
  return shell(ctx, { title: T.indexTitle, description: T.indexDesc, path: urls.spores(loc), alts: alt(ctx, urls.spores), body, ld: [crumbLd(ctx, items)] });
}
function speciesIndex(ctx) {
  const { loc, L } = ctx; const T = L.list; const items = [[T.indexH1, urls.list(loc)]];
  const rows = SP.map((s) => `<li><a href="${urls.sp(loc, s)}"><img src="${img(s, 'square')}" alt="" loading="lazy" width="75" height="75"><span><b>${esc(nameOf(s, loc))}</b>${hasName(s, loc) ? `<i>${esc(s.lat)}</i>` : ''}</span>${edBadge(L, s.ed)}</a></li>`).join('');
  const body = `<div class="wrap">${crumbs(items)}<header class="list-head"><h1>${esc(T.indexH1)}</h1><p class="lead">${esc(T.lead)}</p></header><ul class="rows">${rows}</ul></div>`;
  return shell(ctx, { title: T.indexTitle, description: T.indexDesc, path: urls.list(loc), alts: alt(ctx, urls.list), body, ld: [crumbLd(ctx, items)] });
}
function lichensPage(ctx) {
  const { loc } = ctx; const X = XS[loc] || XS.en; const list = SP.filter((x) => x.lichen);
  return listPage(ctx, { title: `${X.lichens} — Mycora`, description: X.lichensDesc, path: urls.lichens(loc), alts: alt(ctx, urls.lichens), h1: X.lichens, lead: esc(X.lichensLead), list, items: [[X.lichens, urls.lichens(loc)]] });
}
function identify(ctx) {
  const { loc, L } = ctx; const T = L.idk; const items = [[T.h1, urls.idk(loc)]];
  const keyed = SP.filter((s) => ['cap', 'hym', 'stipe', 'spore', 'eco'].some((f) => s.m[f]));
  const groups = ['hym', 'cap', 'stipe', 'spore', 'eco'].map((f) => `<fieldset class="key-group"><legend>${esc(L.facets[f])}</legend><div class="chips">${VALUES[f].map((v) => `<label class="chip"><input type="radio" name="${f}" value="${v}"><span>${f === 'spore' ? `<i class="swatch" style="--c:${SPORE_HEX[v]}"></i>` : ''}${esc(term(L, f, v))}</span></label>`).join('')}<label class="chip"><input type="radio" name="${f}" value="" checked><span>${esc(T.any)}</span></label></div></fieldset>`).join('');
  const list = keyed.map((s) => card(ctx, s, '', true).replace('<li>', `<li data-f="${esc(['cap', 'hym', 'stipe', 'spore', 'eco'].flatMap((f) => (s.m[f] || []).map((v) => `${f}:${v}`)).join(' '))}">`)).join('');
  const body = `<div class="wrap">${crumbs(items)}<header class="list-head"><h1>${esc(T.h1)}</h1><p class="lead">${esc(T.lead)}</p><p class="warn">${esc((XS[loc] || XS.en).idkNote)} ${esc(L.site.warn)}</p></header><form class="key" data-key>${groups}<p class="key-bar"><b data-found data-tpl="${esc(T.found)}">${esc(fill(T.found, { n: nf(loc, keyed.length) }))}</b><button class="btn ghost" type="reset">${esc(T.reset)}</button></p></form><ul class="cards" data-key-list>${list}</ul></div>`;
  return shell(ctx, { title: T.title, description: T.description, path: urls.idk(loc), alts: alt(ctx, urls.idk), body, ld: [crumbLd(ctx, items)] });
}
function home(ctx) {
  const { loc, L } = ctx; const T = L.home;
  const deadly = SP.filter((s) => s.ed === 'deadly' || s.ed === 'poisonous').slice(0, 8);
  const choice = SP.filter((s) => s.ed === 'choice').slice(0, 8);
  const sporeStrip = VALUES.spore.slice(0, 10).map((v) => `<a href="${urls.facet(loc, 'spore', v)}" style="--c:${SPORE_HEX[v]}" title="${esc(term(L, 'spore', v))}"><span></span>${esc(term(L, 'spore', v))}</a>`).join('');
  const X = XS[loc] || XS.en; const F = SP.find((x) => x.slug === 'amanita-muscaria') || SP[0]; const fn = nameOf(F, loc);
  const chips = [[L.terms.edib.choice, urls.facet(loc, 'edib', 'choice')], [L.terms.edib.deadly, urls.facet(loc, 'edib', 'deadly')], [X.lichens, urls.lichens(loc)], [L.site.nav.spores, urls.spores(loc)], [L.site.nav.families, urls.fams(loc)]];
  const body = `<section class="mh"><div class="wrap mh-in">
<div class="mh-text"><h1>${esc(T.h1)}</h1><p class="lead">${esc(T.lead)}</p>
<form class="find find-big" role="search" data-find><label class="sr" for="q2">${esc(X.find)}</label>${ICON_SEARCH}<input id="q2" type="search" autocomplete="off" spellcheck="false" placeholder="${esc(X.find)}"><ul class="find-res" role="listbox"></ul></form>
<nav class="mh-chips" aria-label="${esc(L.site.nav.species)}">${chips.map(([t, h]) => `<a href="${h}">${esc(t)}</a>`).join('')}</nav>
<p class="hero-cta"><a class="btn" href="${urls.idk(loc)}">${esc(T.cta)}</a><a class="btn ghost" href="${urls.list(loc)}">${esc(T.browse)}</a></p>
<dl class="mh-stats"><div><dt>${esc(T.stats.species)}</dt><dd>${nf(loc, SP.length)}</dd></div><div><dt>${esc(T.stats.families)}</dt><dd>${nf(loc, FAMS.length)}</dd></div><div><dt>${esc(X.lichens)}</dt><dd>${nf(loc, SP.filter((x) => x.lichen).length)}</dd></div></dl></div>
<figure class="mh-spec"><a class="mh-photo" href="${urls.sp(loc, F)}"><img src="${img(F, 'large')}" alt="${esc(fn)}" width="720" height="900" fetchpriority="high" decoding="async"></a>
<div class="mh-print">${sporePrint(F, 150)}<span>${esc(X.print)} · ${esc(term(L, 'spore', F.m.spore?.[0] || 'white'))}</span></div>
<figcaption class="mh-label"><span>${esc(X.specimen)} № ${String(F.id).slice(-4)}</span><b>${esc(fn)}</b><i>${esc(F.lat)}</i><span>${esc(F.fam)} · ${esc(L.terms.edib[F.ed] || '')}</span><small>${esc(F.ph[0].by)} · ${esc(F.ph[0].lic.toUpperCase())}</small></figcaption></figure>
</div></section>
<section class="wrap band"><div class="band-head"><h2>${esc(T.popular)}</h2><a href="${urls.list(loc)}">${esc(T.all)}</a></div><ul class="cards">${SP.slice(0, 12).map((s) => card(ctx, s)).join('')}</ul></section>
<section class="wrap band danger-band"><div class="band-head"><h2>${esc(T.dangerous)}</h2><a href="${urls.facet(loc, 'edib', 'deadly')}">${esc(T.all)}</a></div><p class="warn">${esc(L.site.warn)}</p><ul class="cards">${deadly.map((s) => card(ctx, s)).join('')}</ul></section>
<section class="wrap band"><div class="band-head"><h2>${esc(T.spores)}</h2><a href="${urls.spores(loc)}">${esc(T.all)}</a></div><nav class="spore-strip">${sporeStrip}</nav></section>
<section class="wrap band"><div class="band-head"><h2>${esc(T.choice)}</h2><a href="${urls.facet(loc, 'edib', 'choice')}">${esc(T.all)}</a></div><ul class="cards">${choice.map((s) => card(ctx, s)).join('')}</ul></section>
<section class="wrap band"><div class="band-head"><h2>${esc(T.families)}</h2><a href="${urls.fams(loc)}">${esc(T.all)}</a></div><ul class="fams">${FAMS.slice(0, 12).map((f) => { const l = famOf(f); return `<li><a href="${urls.fam(loc, f)}"><span class="fam-imgs">${l.slice(0, 3).map((s) => `<img src="${img(s, 'square')}" alt="" loading="lazy" width="75" height="75">`).join('')}</span><b>${esc(f)}</b><small>${nf(loc, l.length)}</small></a></li>`; }).join('')}</ul></section>`;
  return shell(ctx, { title: T.title, description: T.description, path: urls.home(loc), alts: alt(ctx, urls.home), body, image: img(SP[1], 'large'), ld: [{ '@context': 'https://schema.org', '@type': 'WebSite', name: 'Mycora', url: `${ctx.origin}${urls.home(loc)}`, inLanguage: loc }], });
}
function simplePage(ctx, p) {
  const { loc, L } = ctx; const P = L.pages[p]; const items = [[P.h1, urls.page(loc, p)]];
  const body = `<div class="wrap narrow">${crumbs(items)}<h1>${esc(P.h1)}</h1><div class="prose">${p === 'privacy' ? adPrivacy(P.body, loc, 'Mycora') : P.body}${p === 'contact' ? `<p><a class="btn" href="mailto:${MAIL}">${MAIL}</a></p>` : ''}</div></div>`;
  return shell(ctx, { title: P.title, description: P.description, path: urls.page(loc, p), alts: alt(ctx, (l) => urls.page(l, p)), body, ld: [crumbLd(ctx, items)] });
}
export function notFound(ctx) {
  const { loc, L } = ctx;
  return shell(ctx, { title: `${L.nf.title} — Mycora`, description: L.nf.body, path: `/${loc}/404/`, body: `<div class="wrap narrow nf"><p class="nf-code">404</p><h1>${esc(L.nf.h1)}</h1><p>${esc(L.nf.body)}</p><p><a class="btn" href="${urls.home(loc)}">${esc(L.nf.home)}</a></p></div>`, robots: 'noindex' });
}

// ---------- router ----------
const FAM_SLUG = new Map(FAMS.map((f) => [slugify(f), f]));
export async function route(ctx, path) {
  const parts = path.split('/').filter(Boolean).slice(1); const [a, b] = parts;
  const out = (h) => (h ? { html: h } : { html: notFound(ctx), status: 404 });
  if (!parts.length) return out(home(ctx));
  if (parts.length === 2) {
    if (a === 'species') { const s = BY.get(b); return out(s && spPage(ctx, s)); }
    if (a === 'family') { const f = FAM_SLUG.get(b); return out(f && famPage(ctx, f)); }
    if (FACET_PATH[a]) { const f = FACET_PATH[a]; const v = valFromSlug(f, b); return out(v && facetPage(ctx, f, v)); }
    return out(null);
  }
  if (parts.length !== 1) return out(null);
  if (a === 'species') return out(speciesIndex(ctx)); if (a === 'families') return out(famsIndex(ctx)); if (a === 'edibility') return out(edibIndex(ctx)); if (a === 'spore-print') return out(sporesIndex(ctx)); if (a === 'identify') return out(identify(ctx)); if (a === 'lichens') return out(lichensPage(ctx));
  if (PAGE_SLUGS.includes(a)) return out(simplePage(ctx, a));
  return out(null);
}
const facetUrls = (loc) => FACETS.flatMap((f) => VALUES[f].map((v) => urls.facet(loc, f, v)));
export const coreUrls = (loc) => [urls.home(loc), urls.list(loc), urls.fams(loc), urls.edib(loc), urls.spores(loc), urls.idk(loc), urls.lichens(loc), ...PAGE_SLUGS.map((p) => urls.page(loc, p))];
const objectUrls = (loc) => [...SP.map((s) => urls.sp(loc, s)), ...famsOf.map((f) => urls.fam(loc, f)), ...facetUrls(loc)];
export function staticPaths(_d, locales) { return locales.flatMap((loc) => [...coreUrls(loc), ...objectUrls(loc)]); }
export const searchIndex = () => SP.map((s) => [s.slug, s.obs, img(s, 'square'), s.lat, ...new Set(Object.values(s.n))]);
export function sitemapFiles(origin, locales, built) {
  const files = {}; const list = [];
  for (const loc of locales) {
    const u = [...coreUrls(loc), ...objectUrls(loc)];
    files[`sitemaps/${loc}.xml`] = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${u.map((x) => `<url><loc>${origin}${x}</loc><lastmod>${built}</lastmod></url>`).join('\n')}\n</urlset>`;
    list.push(`sitemaps/${loc}.xml`);
  }
  files['sitemap.xml'] = `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${list.map((f) => `<sitemap><loc>${origin}/${f}</loc></sitemap>`).join('\n')}\n</sitemapindex>`;
  return files;
}
