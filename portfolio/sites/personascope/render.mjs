// PERSONASCOPE: eight short tests about real situations, a personal map ("rosette") and comparison by link.
// Art direction "Prism" (DISSERIO/DESIGN/personascope/brief.md): cool white, ink, one colour per axis, Unbounded + Manrope.
// Pages are static; tests, map and comparison run in app/app.js. Paid site: no pop-up ads, one native block at the
// bottom of information pages only, nothing on tests, results, map, comparison or payment.
import { existsSync, readFileSync } from 'node:fs';
import { adxBlock } from '../../tools/adx.mjs';
import { popOnly } from '../../tools/siteads.mjs';
import { AXES, COLORS, BANDS, N, rosette, DEMO } from './engine/axes.mjs';
import { PAY, PLANS } from './pay/plans.mjs';

export const BASE = ['en', 'ru', 'es', 'de', 'fr', 'pt', 'it', 'nl', 'pl', 'tr', 'uk', 'kk', 'vi', 'id'];
export const MORE = ['zh', 'ja', 'ko', 'ar', 'hi', 'th', 'cs', 'sv', 'he', 'fa', 'ro', 'hu', 'el', 'fi', 'da', 'nb', 'sk', 'hr', 'sr', 'bg', 'ms', 'lt', 'lv', 'et', 'bn', 'sw'];
export const ALL_LOCALES = [...BASE, ...MORE].filter((l) => existsSync(new URL(`./i18n/${l}.mjs`, import.meta.url)));
const NATIVE = { en: 'English', es: 'Español', de: 'Deutsch', fr: 'Français', pt: 'Português', it: 'Italiano', nl: 'Nederlands', pl: 'Polski', tr: 'Türkçe', ru: 'Русский', uk: 'Українська', kk: 'Қазақша', vi: 'Tiếng Việt', id: 'Bahasa Indonesia', ja: '日本語', zh: '中文', ko: '한국어', ar: 'العربية', hi: 'हिन्दी', he: 'עברית', fa: 'فارسی', th: 'ไทย', cs: 'Čeština', sv: 'Svenska', ro: 'Română', hu: 'Magyar', el: 'Ελληνικά', fi: 'Suomi', da: 'Dansk', nb: 'Norsk', sk: 'Slovenčina', hr: 'Hrvatski', sr: 'Српски', bg: 'Български', ms: 'Bahasa Melayu', lt: 'Lietuvių', lv: 'Latviešu', et: 'Eesti', bn: 'বাংলা', sw: 'Kiswahili' };
const RTL = new Set(['ar', 'he', 'fa']);
const CYR = new Set(['ru', 'uk', 'kk', 'bg', 'sr']);
const PAGES = ['method', 'about', 'privacy', 'terms', 'contact'];
const NO_ADS = new Set(['test', 'map', 'compare', 'report']);
// English slugs for the profile pages, so URLs do not depend on the translation.
export const SLUGS = { decisions: ['intuition', 'balanced', 'analysis'], conflict: ['harmony', 'balanced', 'directness'], talk: ['listener', 'balanced', 'storyteller'], rest: ['solitude', 'balanced', 'company'], work: ['structure', 'balanced', 'flexibility'], money: ['security', 'balanced', 'experience'], create: ['refine', 'balanced', 'invent'], unknown: ['caution', 'balanced', 'adventure'] };

export const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const fill = (s, v) => String(s).replace(/\{(\w+)\}/g, (m, k) => (v[k] != null ? v[k] : m));
const json = (o) => JSON.stringify(o).replace(/</g, '\\u003c');
export const urls = {
  home: (l) => `/${l}/`, test: (l, a) => `/${l}/test/${a}/`, profile: (l, a, b) => `/${l}/test/${a}/${SLUGS[a][BANDS.indexOf(b)]}/`,
  map: (l) => `/${l}/my-map/`, compare: (l) => `/${l}/compare/`, report: (l) => `/${l}/full-report/`, page: (l, p) => `/${l}/${p}/`,
};
const price = (loc) => (['ru', 'kk', 'uk'].includes(loc) ? `${PLANS.report.kzt.toLocaleString('ru-RU')} ₸ · $${PLANS.report.usd}` : `$${PLANS.report.usd}`);
const ARROW = '<svg class="arr" viewBox="0 0 20 20" aria-hidden="true"><path d="M3 10h13M11 5l5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
// The mark: a small rosette of three petals.
const MARK = `<svg class="mark" viewBox="0 0 40 40" aria-hidden="true"><path d="M20 20Q12 10 20 3Q28 10 20 20Z" fill="${COLORS.decisions}"/><path d="M20 20Q31 17 35 27Q24 31 20 20Z" fill="${COLORS.work}"/><path d="M20 20Q16 31 6 30Q9 18 20 20Z" fill="${COLORS.create}"/><circle cx="20" cy="20" r="3.4" fill="currentColor"/></svg>`;
const petalIcon = (a) => `<svg class="pi" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21Q3 12 12 3Q21 12 12 21Z" fill="${COLORS[a]}"/></svg>`;

function shell(ctx, { title, description, path, body, page = '', robots, cfg = {}, ld = [] }) {
  const { loc, L, origin, assets } = ctx; const Nv = L.nav;
  const canon = `${origin}${path}`;
  const al = ctx.locales.map((l) => [l, path.replace(`/${loc}/`, `/${l}/`)]);
  const altLinks = al.map(([l, p]) => `<link rel="alternate" hreflang="${l}" href="${origin}${p}">`).join('') + `<link rel="alternate" hreflang="x-default" href="${origin}${path.replace(`/${loc}/`, '/en/')}">`;
  const langs = al.map(([l, p]) => `<a href="${p}" hreflang="${l}" lang="${l}"${l === loc ? ' aria-current="true"' : ''}>${NATIVE[l] || l}</a>`).join('');
  const nav = [[Nv.tests, `${urls.home(loc)}#tests`, 'tests'], [Nv.map, urls.map(loc), 'map'], [Nv.compare, urls.compare(loc), 'compare'], [Nv.method, urls.page(loc, 'method'), 'method']];
  const conf = { loc, page, c: L.common, pay: { on: PAY.on, price: price(loc) }, ...cfg };
  const ad = NO_ADS.has(page) ? popOnly(ctx.adsterra, loc, path) : adxBlock(ctx.adsterra?.native ? { native: ctx.adsterra.native, social: ctx.adsterra.social } : null, loc);
  return `<!doctype html>
<html lang="${loc}" dir="${RTL.has(loc) ? 'rtl' : 'ltr'}">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="robots" content="${robots || 'index,follow,max-image-preview:large'}">
<link rel="canonical" href="${canon}">${altLinks}
<meta property="og:type" content="website"><meta property="og:site_name" content="PersonaScope"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${canon}"><meta property="og:image" content="${origin}/og.png"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#F4F5F9">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preload" href="/assets/fonts/unbounded-${CYR.has(loc) ? 'cyrillic' : 'latin'}-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${assets['site.css']}">
${ld.map((j) => `<script type="application/ld+json">${json(j)}</script>`).join('')}
</head>
<body class="p-${page}">
<a class="skip" href="#main">${esc(L.common.skip)}</a>
<header class="top"><div class="wrap top-in">
<a class="logo" href="${urls.home(loc)}" aria-label="PersonaScope">${MARK}<span>PersonaScope</span></a>
<nav class="nav" aria-label="${esc(Nv.menu)}">${nav.map(([t, u, k]) => `<a href="${u}"${page === k ? ' aria-current="page"' : ''}>${esc(t)}</a>`).join('')}</nav>
<div class="top-act">
<details class="lang"><summary aria-label="${esc(Nv.lang)}"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.6 3.8 5.6 3.8 9s-1.2 6.4-3.8 9c-2.6-2.6-3.8-5.6-3.8-9S9.4 5.6 12 3z"/></svg><span>${loc.toUpperCase()}</span></summary><div class="lang-menu">${langs}</div></details>
<a class="pill" href="${urls.report(loc)}">${esc(Nv.report)}</a>
<details class="burger"><summary aria-label="${esc(Nv.menu)}"><i></i><i></i></summary><div class="burger-menu">${nav.map(([t, u]) => `<a href="${u}">${esc(t)}</a>`).join('')}<a href="${urls.report(loc)}">${esc(Nv.report)}</a></div></details>
</div></div></header>
<main id="main">${body}</main>
${ad}
<footer class="foot"><div class="wrap foot-in">
<div class="foot-brand"><a class="logo" href="${urls.home(loc)}">${MARK}<span>PersonaScope</span></a><p>${esc(L.footer.about)}</p></div>
<nav aria-label="${esc(L.footer.links)}"><b>${esc(L.footer.links)}</b>${AXES.map((a) => `<a href="${urls.test(loc, a)}">${esc(L.axes[a].name)}</a>`).join('')}</nav>
<nav aria-label="${esc(L.footer.legal)}"><b>${esc(L.footer.legal)}</b><a href="${urls.map(loc)}">${esc(Nv.map)}</a><a href="${urls.compare(loc)}">${esc(Nv.compare)}</a><a href="${urls.report(loc)}">${esc(Nv.report)}</a>${PAGES.map((p) => `<a href="${urls.page(loc, p)}">${esc(L.pages[p][0])}</a>`).join('')}</nav>
</div><p class="wrap foot-note">${esc(L.common.honest)} · © 2026 Disserio</p></footer>
<script>window.PS=${json(conf)}</script>
<script type="module" src="${assets['app.js']}"></script>
</body></html>`;
}

const axisCard = (ctx, a) => { const A = ctx.L.axes[a]; return `<a class="tcard" href="${urls.test(ctx.loc, a)}" style="--c:${COLORS[a]}" data-axis="${a}">${petalIcon(a)}<b>${esc(A.name)}</b><span class="tc-q">${esc(A.q)}</span><span class="tc-poles"><span>${esc(A.poles[0])}</span><i aria-hidden="true"></i><span>${esc(A.poles[1])}</span></span><span class="tc-meta">${esc(fill(ctx.L.common.statements, { n: N }))} · ${esc(fill(ctx.L.common.min, { n: 2 }))}<em class="tc-done" hidden>${esc(ctx.L.common.done)}</em></span></a>`; };

function home(ctx) {
  const { loc, L } = ctx; const H = L.home;
  const body = `<section class="hero"><div class="wrap hero-in">
<div class="hero-text"><h1>${esc(H.h1)}</h1><p class="lead">${esc(H.lead)}</p><p class="hero-act"><a class="btn ink" href="#tests">${esc(H.cta)}${ARROW}</a><span class="hint">${esc(H.ctaSub)}</span></p></div>
<figure class="hero-fig">${rosette(DEMO, { size: 420, demo: true, label: L.common.example })}<figcaption>${esc(H.demoNote)}</figcaption>
<ul class="legend">${AXES.map((a) => `<li style="--c:${COLORS[a]}"><i></i>${esc(L.axes[a].name)}</li>`).join('')}</ul></figure>
</div></section>
<section class="tests" id="tests"><div class="wrap"><h2>${esc(H.testsTitle)}</h2><p class="sec-lead">${esc(H.testsLead)}</p><div class="tgrid">${AXES.map((a) => axisCard(ctx, a)).join('')}</div></div></section>
<section class="split"><div class="wrap split-in">
<div class="panel"><h2>${esc(H.mapTitle)}</h2><p>${esc(H.mapLead)}</p><a class="btn line" href="${urls.map(loc)}">${esc(H.mapCta)}${ARROW}</a></div>
<div class="panel"><h2>${esc(H.compareTitle)}</h2><p>${esc(H.compareLead)}</p><a class="btn line" href="${urls.compare(loc)}">${esc(H.compareCta)}${ARROW}</a></div>
<div class="panel ink"><h2>${esc(H.reportTitle)}</h2><p>${esc(fill(H.reportLead, { p: price(loc) }))}</p><a class="btn light" href="${urls.report(loc)}">${esc(H.reportCta)}${ARROW}</a></div>
</div></section>
<section class="honest"><div class="wrap"><h2>${esc(H.honestTitle)}</h2><div class="hgrid">${H.honest.map(([t, d]) => `<div><b>${esc(t)}</b><p>${esc(d)}</p></div>`).join('')}</div></div></section>
<section class="faq"><div class="wrap"><h2>${esc(H.faqTitle)}</h2>${H.faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div></section>`;
  const ld = [{ '@context': 'https://schema.org', '@type': 'WebSite', name: 'PersonaScope', url: `${ctx.origin}/${loc}/`, inLanguage: loc }, { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: H.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }];
  return shell(ctx, { title: H.title, description: H.description, path: urls.home(loc), body, page: 'home', ld });
}

const profileBlock = (P) => `<div class="pgrid"><div><h3>${'{S}'}</h3><ul>${P.strengths.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div><div><h3>${'{W}'}</h3><ul>${P.watch.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div><div><h3>${'{T}'}</h3><ul>${P.tips.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div></div>`;
const profileHtml = (L, P) => profileBlock(P).replace('{S}', esc(L.test.strengths)).replace('{W}', esc(L.test.watch)).replace('{T}', esc(L.test.tips));
const crumbs = (ctx, items) => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items.map(([n, u], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: `${ctx.origin}${u}` })) });

function testPage(ctx, a) {
  const { loc, L } = ctx; const A = L.axes[a]; const T = L.test;
  const others = AXES.filter((x) => x !== a);
  const body = `<section class="tpage" style="--c:${COLORS[a]}"><div class="wrap narrow">
<p class="crumb"><a href="${urls.home(loc)}">PersonaScope</a> / ${esc(A.name)}</p>
<p class="kicker">${petalIcon(a)}${esc(A.name)}</p><h1>${esc(A.q)}</h1>
<p class="lead">${esc(A.about)}</p>
<div class="axis-line"><span>${esc(A.poles[0])}</span><i aria-hidden="true"></i><span>${esc(A.poles[1])}</span></div>
<div class="quiz" data-quiz="${a}"><p class="q-intro">${esc(T.intro)}</p><noscript><p>${esc(A.items[0])}</p></noscript></div>
<div class="result" data-result hidden></div>
<section class="profiles"><h2>${esc(L.test.profilesTitle)}</h2><div class="prow">${BANDS.map((b) => `<a class="pcard" href="${urls.profile(loc, a, b)}"><b>${esc(A.profiles[b].name)}</b><p>${esc(A.profiles[b].summary)}</p><span class="more">${esc(L.common.more)}${ARROW}</span></a>`).join('')}</div></section>
<section class="next"><h2>${esc(T.nextTest)}</h2><div class="tgrid small">${others.slice(0, 4).map((x) => axisCard(ctx, x)).join('')}</div></section>
</div></section>`;
  const cfg = { axis: a, color: COLORS[a], A: { name: A.name, poles: A.poles, items: A.items, profiles: A.profiles }, T, next: others.map((x) => [x, urls.test(loc, x)]), urls: { map: urls.map(loc), compare: urls.compare(loc) } };
  const ld = [crumbs(ctx, [['PersonaScope', urls.home(loc)], [A.name, urls.test(loc, a)]])];
  return shell(ctx, { title: `${A.name}: ${A.q} — ${A.poles[0]} / ${A.poles[1]} | PersonaScope`, description: `${A.about} ${fill(L.common.statements, { n: N })}, ${L.common.free}.`.slice(0, 300), path: urls.test(loc, a), body, page: 'test', cfg, ld });
}

function profilePage(ctx, a, b) {
  const { loc, L } = ctx; const A = L.axes[a]; const P = A.profiles[b];
  const body = `<section class="ppage" style="--c:${COLORS[a]}"><div class="wrap narrow">
<p class="crumb"><a href="${urls.home(loc)}">PersonaScope</a> / <a href="${urls.test(loc, a)}">${esc(A.name)}</a> / ${esc(P.name)}</p>
<p class="kicker">${petalIcon(a)}${esc(A.name)} · ${esc(b === 'mid' ? L.test.balanced : fill(L.test.lean, { p: A.poles[b === 'a' ? 0 : 1] }))}</p>
<h1>${esc(P.name)}</h1><p class="lead">${esc(P.summary)}</p>
${profileHtml(L, P)}
<div class="cta-box"><p>${esc(A.about)}</p><a class="btn ink" href="${urls.test(loc, a)}">${esc(L.common.start)}: ${esc(A.name)}${ARROW}</a></div>
<div class="prow">${BANDS.filter((x) => x !== b).map((x) => `<a class="pcard" href="${urls.profile(loc, a, x)}"><b>${esc(A.profiles[x].name)}</b><p>${esc(A.profiles[x].summary)}</p></a>`).join('')}</div>
</div></section>`;
  const ld = [crumbs(ctx, [['PersonaScope', urls.home(loc)], [A.name, urls.test(loc, a)], [P.name, urls.profile(loc, a, b)]])];
  return shell(ctx, { title: `${P.name} — ${A.name} | PersonaScope`, description: `${P.summary} ${P.strengths.join(', ')}.`.slice(0, 300), path: urls.profile(loc, a, b), body, page: 'profile', ld });
}

const axisCfg = (L) => Object.fromEntries(AXES.map((a) => [a, { name: L.axes[a].name, poles: L.axes[a].poles, color: COLORS[a], p: Object.fromEntries(BANDS.map((b) => [b, L.axes[a].profiles[b].name])), cmp: L.axes[a].cmp }]));

function mapPage(ctx) {
  const { loc, L } = ctx; const M = L.map;
  const body = `<section class="mpage"><div class="wrap">
<h1>${esc(M.h1)}</h1><p class="lead">${esc(M.lead)}</p>
<div class="map-in"><figure class="map-fig" data-map>${rosette({}, { size: 420, label: M.h1 })}</figure>
<div class="map-side"><p class="map-count" data-count></p><ul class="map-list" data-list>${AXES.map((a) => `<li style="--c:${COLORS[a]}"><a href="${urls.test(loc, a)}">${petalIcon(a)}<b>${esc(L.axes[a].name)}</b><span>${esc(L.common.notYet)}</span></a></li>`).join('')}</ul>
<div class="map-act"><button class="btn ink" type="button" data-share>${esc(M.share)}</button><button class="btn line" type="button" data-png>${esc(L.common.download)}</button></div><p class="hint">${esc(M.shareLead)}</p>
<button class="linkbtn" type="button" data-clear>${esc(M.clear)}</button></div></div>
</div></section>`;
  return shell(ctx, { title: M.title, description: M.description, path: urls.map(loc), body, page: 'map', cfg: { axes: axisCfg(L), M, urls: { compare: urls.compare(loc), tests: Object.fromEntries(AXES.map((a) => [a, urls.test(loc, a)])) } } });
}

function comparePage(ctx) {
  const { loc, L } = ctx; const C = L.compare;
  const body = `<section class="cpage"><div class="wrap">
<h1>${esc(C.h1)}</h1><p class="lead">${esc(C.lead)}</p>
<ol class="steps">${C.how.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>
<div class="cmp" data-compare hidden></div>
<p class="cmp-start"><a class="btn ink" href="${urls.home(loc)}#tests">${esc(C.start)}${ARROW}</a></p>
</div></section>`;
  return shell(ctx, { title: C.title, description: C.description, path: urls.compare(loc), body, page: 'compare', cfg: { axes: axisCfg(L), C, M: L.map, urls: { tests: Object.fromEntries(AXES.map((a) => [a, urls.test(loc, a)])) } } });
}

function reportPage(ctx) {
  const { loc, L } = ctx; const R = L.report;
  const body = `<section class="rpage"><div class="wrap narrow">
<h1>${esc(R.h1)}</h1><p class="lead">${esc(R.lead)}</p>
<div class="rbox"><ul class="ticks">${R.items.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
<div class="rprice"><b>${esc(fill(R.price, { p: price(loc) }))}</b><span>${esc(R.once)}</span>${PAY.on ? '' : `<p class="off">${esc(R.off)}</p>`}</div></div>
<p class="hint">${esc(R.refund)}</p>
</div></section>`;
  return shell(ctx, { title: R.title, description: R.description, path: urls.report(loc), body, page: 'report' });
}

function simplePage(ctx, p) {
  const { loc, L } = ctx; const [h, ...paras] = L.pages[p];
  return shell(ctx, { title: `${h} — PersonaScope`, description: paras[0].slice(0, 160), path: urls.page(loc, p), body: `<section class="spage"><div class="wrap narrow"><h1>${esc(h)}</h1>${paras.map((x) => `<p>${esc(x)}</p>`).join('')}</div></section>`, page: p === 'method' ? 'method' : 'simple' });
}

export function notFound(ctx) {
  const { loc, L } = ctx; const [h, t, b] = L.nf;
  return shell(ctx, { title: `${h} — PersonaScope`, description: t, path: `/${loc}/404/`, body: `<section class="spage nf"><div class="wrap narrow"><h1>${esc(h)}</h1><p class="lead">${esc(t)}</p><a class="btn ink" href="${urls.home(loc)}">${esc(b)}</a></div></section>`, robots: 'noindex', page: 'nf' });
}

const pageUrls = (l) => [urls.home(l), ...AXES.flatMap((a) => [urls.test(l, a), ...BANDS.map((b) => urls.profile(l, a, b))]), urls.map(l), urls.compare(l), urls.report(l), ...PAGES.map((p) => urls.page(l, p))];
export async function route(ctx, path) {
  const rest = path.replace(`/${ctx.loc}/`, '').replace(/\/$/, '');
  if (rest === '') return { html: home(ctx) };
  if (rest === 'my-map') return { html: mapPage(ctx) };
  if (rest === 'compare') return { html: comparePage(ctx) };
  if (rest === 'full-report') return { html: reportPage(ctx) };
  if (PAGES.includes(rest)) return { html: simplePage(ctx, rest) };
  let m = rest.match(/^test\/([a-z]+)$/); if (m && AXES.includes(m[1])) return { html: testPage(ctx, m[1]) };
  m = rest.match(/^test\/([a-z]+)\/([a-z]+)$/); if (m && AXES.includes(m[1]) && SLUGS[m[1]].includes(m[2])) return { html: profilePage(ctx, m[1], BANDS[SLUGS[m[1]].indexOf(m[2])]) };
  return { status: 404, html: notFound(ctx) };
}
export function staticPaths(_d, locales) { return locales.flatMap(pageUrls); }
export const searchIndex = () => [];
export function sitemapFiles(origin, locales) {
  const files = { 'sitemap.xml': `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${locales.map((l) => `<sitemap><loc>${origin}/sitemaps/${l}.xml</loc></sitemap>`).join('')}</sitemapindex>\n` };
  for (const l of locales) files[`sitemaps/${l}.xml`] = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pageUrls(l).filter((u) => !u.endsWith('/my-map/') && !u.endsWith('/compare/')).map((u) => `<url><loc>${origin}${u}</loc></url>`).join('\n')}\n</urlset>\n`;
  return files;
}
export function llmsTxt(origin, locales) {
  return `# PersonaScope\n\n> Eight free short personality tests about real situations (decisions, conflict, communication, rest, work style, money, creativity, uncertainty). Each gives a position on a scale between two sides, a profile with strengths, blind spots and tips, a personal map and a comparison with a friend by link. Results describe answers; no diagnosis, no percentiles. ${locales.length} languages.\n\n## Tests\n\n${AXES.map((a) => `- [${a}](${origin}/en/test/${a}/)`).join('\n')}\n\n## Method\n\n- [How it works](${origin}/en/method/)\n\n## Full list\n\n- [Sitemap](${origin}/sitemap.xml)\n`;
}
export const extraFiles = () => { try { return { 'og.png': readFileSync(new URL('./brand/og.png', import.meta.url)) }; } catch { return {}; } };
