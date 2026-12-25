// Mindaltis: six thinking tests on a glowing relief. Tasks and scores come from engine/, everything personal stays in the browser.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import CFG from './site.config.mjs';
import { siteAds } from '../../tools/siteads.mjs';
import { adNote } from '../../tools/adtext.mjs';
import { matrix, rng, TESTS } from './engine/items.mjs';
import { figure } from './engine/draw.mjs';
import EN from './i18n/en.mjs';

export const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const json = (o) => JSON.stringify(o).replace(/</g, '\\u003c');
export const NATIVE = { en: 'English', ru: 'Русский', de: 'Deutsch', es: 'Español', fr: 'Français', it: 'Italiano', pt: 'Português', nl: 'Nederlands', pl: 'Polski', tr: 'Türkçe', uk: 'Українська', id: 'Bahasa Indonesia', vi: 'Tiếng Việt', kk: 'Қазақша', zh: '简体中文', ja: '日本語', ko: '한국어', ar: 'العربية', hi: 'हिन्दी', th: 'ไทย', cs: 'Čeština', sv: 'Svenska', he: 'עברית', fa: 'فارسی', ro: 'Română', hu: 'Magyar', el: 'Ελληνικά', fi: 'Suomi', da: 'Dansk', nb: 'Norsk bokmål', sk: 'Slovenčina', hr: 'Hrvatski', sr: 'Српски', bg: 'Български', ms: 'Bahasa Melayu', lt: 'Lietuvių', lv: 'Latviešu', et: 'Eesti', bn: 'বাংলা', sw: 'Kiswahili' };
const RTL = new Set(['ar', 'he', 'fa']), CYR = new Set(['ru', 'uk', 'bg', 'sr', 'kk']);
const FOOT = ['about', 'privacy', 'terms', 'contact'], SUB = [...TESTS, 'report', 'how', ...FOOT];
export const urls = { home: (l) => `/${l}/`, page: (l, p) => `/${l}/${p}/` };
export const SOURCES = [
  ['Carpenter, Just, Shell. What one intelligence test measures (1990)', '10.1037/0033-295X.97.3.404'], ['Simons et al. Do “Brain-Training” Programs Work? (2016)', '10.1177/1529100616661983'], ['Shepard, Metzler. Mental Rotation of Three-Dimensional Objects (1971)', '10.1126/science.171.3972.701'], ['Woods et al. Factors influencing the latency of simple reaction time (2015)', '10.3389/fnhum.2015.00131'], ['Kessels et al. The Corsi Block-Tapping Task: Standardization and Normative Data (2000)', '10.1207/S15324826AN0704_8']];
const src = (i) => `<a href="https://doi.org/${SOURCES[i][1]}" rel="noopener" lang="en" dir="ltr">${esc(SOURCES[i][0])}</a>`;
const MARK = '<svg viewBox="0 0 40 40" width="34" height="34" aria-hidden="true"><g fill="none" stroke="currentColor"><ellipse cx="20" cy="22" rx="17" ry="13.500" stroke-width="1.600" opacity=".4"/><ellipse cx="21" cy="21" rx="11.500" ry="9" stroke-width="2" opacity=".7"/><ellipse cx="22" cy="19.500" rx="6" ry="4.600" stroke-width="2.200"/></g><path d="M22 15l4 6.500h-8z" fill="#f0623f"/></svg>';
const ARW = '<svg class="arw" viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M3 10h13M11 5l5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.800" stroke-linecap="round" stroke-linejoin="round"/></svg>', CHK = '<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M4 10.500l4 4 8-9" fill="none" stroke="currentColor" stroke-width="1.900" stroke-linecap="round" stroke-linejoin="round"/></svg>';

function shell(ctx, { title, description, path, f, body, ld = [], page = '', script, cfg, ads = false, robots }) {
  const { loc, L, origin, assets } = ctx, N = L.nav, alts = f ? ctx.locales.map((l) => [l, f(l)]) : null;
  const link = alts ? alts.map(([l, p]) => `<link rel="alternate" hreflang="${l}" href="${origin}${p}">`).join('') + `<link rel="alternate" hreflang="x-default" href="${origin}${f('en')}">` : '';
  const langs = (alts || ctx.locales.map((l) => [l, urls.home(l)])).map(([l, p]) => `<a href="${p}" hreflang="${l}" lang="${l}"${l === loc ? ' aria-current="true"' : ''}>${NATIVE[l]}</a>`).join('');
  const a = (p, u = urls.page(loc, p)) => `<a href="${u}"${path === u || (p === 'tests' && TESTS.some((t) => path === urls.page(loc, t))) ? ' aria-current="page"' : ''}>${esc(N[p])}</a>`, main = a('tests', `${urls.home(loc)}#tests`) + a('report') + a('how');
  return `<!doctype html>
<html lang="${loc}" dir="${RTL.has(loc) ? 'rtl' : 'ltr'}">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)}</title><meta name="description" content="${esc(description)}"><meta name="robots" content="${robots || 'index,follow,max-image-preview:large'}">
<link rel="canonical" href="${origin}${path}">${link}
<meta property="og:type" content="website"><meta property="og:site_name" content="Mindaltis"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${origin}${path}"><meta property="og:image" content="${origin}/og.png"><meta property="og:locale" content="${loc}"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#e6f1ee"><link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="preload" href="/assets/fonts/onest-${CYR.has(loc) ? 'cyrillic' : 'latin'}.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${assets['site.css']}">
${ctx.adsense && ads ? `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ctx.adsense}" crossorigin="anonymous"></script>` : ''}${ld.map((j) => `<script type="application/ld+json">${json(j)}</script>`).join('')}
</head>
<body class="p-${page}"><a class="skip" href="#main">${esc(N.skip)}</a>
<header class="top"><a class="logo" href="${urls.home(loc)}">${MARK}<b>Mindaltis</b></a><nav class="nav">${main}</nav>
<details class="drop lang"><summary><span class="vh">${esc(N.lang)}: </span>${NATIVE[loc]}</summary><div class="glass" role="group" aria-label="${esc(N.lang)}">${langs}</div></details>
<details class="drop menu"><summary><span class="vh">${esc(N.menu)}</span><i></i></summary><div class="glass">${main}${FOOT.map((p) => a(p)).join('')}</div></details></header>
<main id="main">${body}</main>${siteAds(CFG, loc, path)}
<footer><p>${esc(N.foot)}</p><nav>${main}${FOOT.map((p) => a(p)).join('')}</nav></footer>
${cfg ? `<script type="application/json" id="mx-config">${json(cfg)}</script>` : ''}${script ? `<script type="module" src="${assets[script]}"></script>` : ''}
<script>addEventListener('click',function(e){document.querySelectorAll('details.drop[open]').forEach(function(d){if(!d.contains(e.target))d.open=false})})</script>
</body></html>`;
}
const tests = (ctx) => Object.fromEntries(TESTS.map((t) => { const x = ctx.L.tests[t]; return [t, { name: x.name, meta: x.meta, card: x.card, url: urls.page(ctx.loc, t) }]; }));
const crumbs = (ctx, h, path) => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [['Mindaltis', urls.home(ctx.loc)], [h, path]].map(([n, u], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: ctx.origin + u })) });
const DAY = matrix(rng(20270101), 2), grid = (it) => [...it.cells.map(figure), '<b>?</b>'].map((x) => `<div>${x}</div>`).join('');
const list = (a) => `<ul class="ticks">${a.map((x) => `<li>${CHK}${esc(x)}</li>`).join('')}</ul>`;

function home(ctx) {
  const { loc, L } = ctx, H = L.home, U = L.ui, X = L.tests, u = (p) => urls.page(loc, p);
  const body = `<section class="hero"><div class="say"><h1>${esc(H.h)}</h1><p class="lead">${esc(H.lead)}</p><p class="go"><a class="cta" href="${u('logic')}">${esc(H.start)}${ARW}</a><a class="ghost" id="mine" href="${u('report')}" hidden>${esc(H.mine)}</a></p></div>
<div class="relief"><canvas id="map" aria-hidden="true"></canvas><div class="pins" role="group" aria-label="${esc(H.pick)}">${TESTS.map((t, i) => `<button type="button" aria-pressed="${i === 0}"><i></i><span>${esc(X[t].name)}</span></button>`).join('')}</div></div>
<section class="day" id="day"><div class="day-t"><p class="tag">${esc(H.dayTag)}</p><h2>${esc(H.dayH)}</h2><p id="day-say" role="status">${esc(H.dayT)}</p></div><div class="mx glass" id="day-mx">${grid(DAY)}</div><div class="ops" id="day-op">${DAY.options.map((o, i) => `<button type="button" aria-label="${esc(U.option)} ${i + 1}">${figure(o)}</button>`).join('')}</div></section>
<aside class="glass card" id="card" aria-live="polite"><header><h2 id="c-h">${esc(X.logic.name)}</h2><span class="tag" id="c-m">${esc(X.logic.meta)}</span></header><p id="c-p">${esc(X.logic.card)}</p><a class="cta" id="c-go" href="${u('logic')}">${esc(U.go)}</a></aside></section>
<div class="w"><section class="sec" id="tests"><h2>${esc(H.listH)}</h2><p class="lead">${esc(H.listT)}</p><div class="list">${TESTS.map((t) => `<a class="glass" href="${u(t)}"><h3>${esc(X[t].name)}</h3><p>${esc(X[t].card)}</p><span>${esc(X[t].meta)}${ARW}</span></a>`).join('')}</div></section>
<section class="deep"><div><h2>${esc(H.repH)}</h2><p>${esc(H.repT)}</p>${list(H.rep)}<a class="cta" href="${u('report')}">${esc(H.repGo)}${ARW}</a><small>${esc(H.repNote)}</small></div><figure class="glass"><img src="/img/sample.webp" width="960" height="600" alt="" loading="lazy" decoding="async"><figcaption class="tag">${esc(H.ex)}</figcaption>${TESTS.map((t, i) => `<span style="left:${[18, 50, 82][i % 3]}%;top:${i < 3 ? [31, 27, 31][i] : [74, 78, 74][i - 3]}%">${esc(X[t].name)}</span>`).join('')}</figure></section>
<section class="sec"><h2>${esc(H.trustH)}</h2><dl class="trio">${H.trust.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl></section></div>`;
  return shell(ctx, { title: H.title, description: H.description, path: urls.home(loc), f: urls.home, body, page: 'home', script: 'home.js', cfg: { tests: tests(ctx), ui: { go: U.go, again: U.again, option: U.option, yes: U.yes, no: U.no, attr: U.attr, rule: U.rule } },
    ld: [{ '@context': 'https://schema.org', '@type': 'WebApplication', name: 'Mindaltis', url: `${ctx.origin}${urls.home(loc)}`, description: H.description, inLanguage: loc, applicationCategory: 'EducationalApplication', operatingSystem: 'Any', isAccessibleForFree: true }] });
}
function testPage(ctx, t) {
  const { loc, L } = ctx, X = L.tests[t], U = L.ui, path = urls.page(loc, t);
  const body = `<div class="w"><section class="intro"><div><h1>${esc(X.h)}</h1><p class="lead">${esc(X.lead)}</p><p class="go"><button type="button" class="cta" id="start">${esc(U.start)}${ARW}</button><span class="tag">${esc(X.meta)}</span></p><noscript><p>${esc(U.noscript)}</p></noscript></div><div class="glass rules"><h2>${esc(U.rulesH)}</h2><ol>${X.rules.map((x) => `<li>${esc(x)}</li>`).join('')}</ol></div></section>
<section class="deep done" id="done" hidden><div><h2 id="d-h" tabindex="-1">${esc(U.resH)}</h2><p class="huge" id="d-big"></p><p id="d-text"></p><p class="go"><a class="cta" id="d-next"></a><a class="ghost" href="${urls.page(loc, 'report')}#${t}">${esc(U.open)}</a><button type="button" class="ghost" id="d-again">${esc(U.again)}</button></p></div><figure class="glass"><canvas id="d-map" aria-hidden="true"></canvas>${TESTS.map((k, i) => `<span style="left:${[18, 50, 82][i % 3]}%;top:${i < 3 ? [31, 27, 31][i] : [74, 78, 74][i - 3]}%">${esc(L.tests[k].name)}</span>`).join('')}</figure></section>
<section class="sec duo"><div><h2>${esc(X.whatH)}</h2>${X.what.map((x) => `<p>${esc(x)}</p>`).join('')}${X.src >= 0 ? `<p class="src">${esc(U.srcH)}: ${src(X.src)}</p>` : ''}</div><div><h2>${esc(U.faqH)}</h2>${X.faq.map(([q, a]) => `<details class="qa"><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div></section>
<section class="sec"><h2>${esc(U.other)}</h2><div class="list five">${TESTS.filter((k) => k !== t).map((k) => `<a class="glass" href="${urls.page(loc, k)}"><h3>${esc(L.tests[k].name)}</h3><span>${esc(L.tests[k].meta)}</span></a>`).join('')}</div></section></div>
<div class="stage" id="stage" hidden role="region" aria-label="${esc(X.h)}"><header><button type="button" class="ghost" id="s-quit">${esc(U.exit)}</button><b id="s-step"></b><time id="s-time"></time></header><div class="line"><i id="s-bar"></i></div><div class="body" id="s-body"></div></div>`;
  return shell(ctx, { title: `${X.title} | Mindaltis`, description: X.description, path, f: (l) => urls.page(l, t), body, page: 'test', script: 'test.js', cfg: { test: t, tests: tests(ctx), ui: U }, ld: [crumbs(ctx, X.name, path), { '@context': 'https://schema.org', '@type': 'FAQPage', inLanguage: loc, mainEntity: X.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }] });
}
function report(ctx) {
  const { loc, L } = ctx, R = L.rep, path = urls.page(loc, 'report'), names = TESTS.map((t, i) => `<span style="left:${[18, 50, 82][i % 3]}%;top:${i < 3 ? [31, 27, 31][i] : [74, 78, 74][i - 3]}%">${esc(L.tests[t].name)}</span>`).join('');
  const body = `<div class="w"><section id="empty"><div class="deep"><div><h1>${esc(R.emptyH)}</h1><p>${esc(R.emptyT)}</p><a class="cta" href="${urls.page(loc, 'logic')}">${esc(R.first)}${ARW}</a></div><figure class="glass"><canvas id="e-map" aria-hidden="true"></canvas><figcaption class="tag">${esc(L.home.ex)}</figcaption>${names}</figure></div>
<section class="sec"><h2>${esc(R.insideH)}</h2><dl class="trio four">${R.inside.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl><p class="mu">${esc(R.price)}</p></section></section>
<section id="mine" hidden><div class="deep whole"><div><h2 class="h1">${esc(R.h)}</h2><p>${esc(R.lead)}</p></div><figure class="glass"><canvas id="r-map" aria-hidden="true"></canvas><img id="r-print" alt=""><div id="r-pins"></div></figure><ul class="scores" id="r-list"></ul></div>
<p class="go bar"><button type="button" class="cta" id="full">${esc(R.full)}</button><button type="button" class="cta" id="pdf" title="${esc(R.pdfT)}" hidden>${esc(R.pdf)}</button><button type="button" class="ghost" id="pic">${esc(R.pic)}</button><button type="button" class="ghost" id="wipe">${esc(R.wipe)}</button></p><p class="mu">${esc(R.price)}</p><div id="parts"></div></section></div>`;
  return shell(ctx, { title: `${R.title} | Mindaltis`, description: R.description, path, f: (l) => urls.page(l, 'report'), body, page: 'rep', script: 'report.js', cfg: { loc: `${loc}-u-nu-latn`, tests: tests(ctx), ui: L.ui, rep: R }, ld: [crumbs(ctx, L.nav.report, path)] });
}
function how(ctx) {
  const { loc, L } = ctx, W = L.how, path = urls.page(loc, 'how');
  return shell(ctx, { title: `${W.title}`, description: W.description, path, f: (l) => urls.page(l, 'how'), page: 'how', ads: true, ld: [crumbs(ctx, L.nav.how, path)], body: `<div class="w txt"><h1>${esc(W.h)}</h1><p class="lead">${esc(W.lead)}</p>${W.secs.map(([h, ps]) => `<section><h2>${esc(h)}</h2>${ps.map((x) => `<p>${esc(x)}</p>`).join('')}</section>`).join('')}<section><h2>${esc(W.srcH)}</h2><ol class="srcs">${SOURCES.map((_, i) => `<li>${src(i)}</li>`).join('')}</ol></section></div>` });
}
function simple(ctx, p) {
  const { loc, L } = ctx, [h, ...ps] = L.pages[p], html = ps.map((x) => `<p>${esc(x).replace(/[\w.]+@[\w.]+\w/, (m) => `<a href="mailto:${m}" dir="ltr">${m}</a>`)}</p>`).join('') + adNote(CFG, loc, p);
  return shell(ctx, { title: `${h} | Mindaltis`, description: ps[0].slice(0, 160), path: urls.page(loc, p), f: (l) => urls.page(l, p), body: `<div class="w txt"><h1>${esc(h)}</h1>${html}</div>`, page: 'simple' });
}
export const notFound = (ctx) => { const { loc, L } = ctx; return shell(ctx, { title: '404 | Mindaltis', description: L.home.description, path: urls.home(loc), body: `<div class="w txt"><h1>404</h1><p><a class="cta" href="${urls.home(loc)}">${esc(L.nav.tests)}</a></p></div>`, page: 'simple', robots: 'noindex' }); };
const pageUrls = (l) => [urls.home(l), ...SUB.map((p) => urls.page(l, p))];
export async function route(ctx, path) { const p = path.replace(`/${ctx.loc}/`, '').replace(/\/$/, ''); if (p === '') return { html: home(ctx) }; if (TESTS.includes(p)) return { html: testPage(ctx, p) }; if (p === 'report') return { html: report(ctx) }; if (p === 'how') return { html: how(ctx) }; if (FOOT.includes(p)) return { html: simple(ctx, p) }; return { status: 404, html: notFound(ctx) }; }
export const staticPaths = (_d, locales) => locales.flatMap(pageUrls);
export const searchIndex = () => SUB.map((p) => [p]);
export function sitemapFiles(origin, locales) {
  const rows = pageUrls(locales[0]).map((u) => { const at = (l) => `${origin}${u.replace(`/${locales[0]}/`, `/${l}/`)}`; return locales.map((l) => `<url><loc>${at(l)}</loc>${locales.map((x) => `<xhtml:link rel="alternate" hreflang="${x}" href="${at(x)}"/>`).join('')}<xhtml:link rel="alternate" hreflang="x-default" href="${at('en')}"/></url>`).join('\n'); }).join('\n');
  return { 'sitemap.xml': `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${rows}\n</urlset>\n` };
}
export function extraFiles() { const D = new URL('./brand/img/', import.meta.url), o = {}; if (existsSync(D)) for (const f of readdirSync(D)) o[f === 'og.png' ? 'og.png' : `img/${f}`] = readFileSync(new URL(f, D)); return o; }
export const llmsTxt = (origin, locales) => `# Mindaltis

> ${EN.home.description}

${EN.home.trust.map(([a, b]) => `- No ${a.replace(/^An? /, '')}: ${b}`).join('\n')}

## Tests
${TESTS.map((t) => `- [${EN.tests[t].name}](${origin}${urls.page('en', t)}): ${EN.tests[t].description} (${EN.tests[t].meta})`).join('\n')}

## How it is scored
${EN.how.secs.map(([h, ps]) => `- ${h}: ${ps.join(' ')}`).join('\n')}
- [Method](${origin}${urls.page('en', 'how')})

## Sources
${SOURCES.map(([a, d]) => `- ${a} https://doi.org/${d}`).join('\n')}

## Languages
${locales.map((l) => `- [${NATIVE[l]}](${origin}/${l}/)`).join('\n')}
`;
