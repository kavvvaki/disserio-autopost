// Textavera: matches with their sources, the reference list and corrections in one workspace. Pages are static; the check runs in the browser.
import { readFileSync } from 'node:fs';
import EN from './i18n/en.mjs';
import { NATIVE, isRtl, ogLocale } from '../../tools/words.mjs';
import { PAY, PLANS } from './pay/plans.mjs';
import { HINTS } from './engine/style.mjs';
export const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const json = (o) => JSON.stringify(o).replace(/</g, '\\u003c'), CYR = new Set(['ru', 'uk', 'bg', 'sr', 'kk']);
export const SLUG = { refs: 'reference-checker', style: 'clear-writing', compare: 'compare-documents', langs: 'languages', method: 'method' }, FOOT = ['about', 'privacy', 'terms', 'contact'], TOOLS = ['refs', 'style', 'compare'];
export const urls = { home: (l) => `/${l}/`, page: (l, p) => `/${l}/${SLUG[p] || p}/` };
const LOGO = '<svg viewBox="0 0 24 20" width="21" height="18" aria-hidden="true"><path d="m2 10 6 7L22 2" fill="none" stroke="currentColor" stroke-width="3.400" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const I = { new: '<path d="M14 3H6v18h12V7zM14 3v4h4M9 13h6M12 10v6"/>', docs: '<path d="M3 6h6l2 2h10v11H3z"/>', sources: '<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v12c0 4 14 4 14 0V6M5 12c0 4 14 4 14 0"/>', refs: '<path d="M12 6c-3-2-6-2-9-1v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zM12 6v14"/>', versions: '<path d="M4 12a8 8 0 1 0 3-6.200M4 4v4h4M12 8v5l3 2"/>', settings: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>', globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>', up: '<path d="M7 18a4 4 0 0 1-.500-8A6 6 0 0 1 18 9a4.500 4.500 0 0 1 0 9M12 20v-8M9 15l3-3 3 3"/>', down: '<path d="M12 4v11M7 11l5 5 5-5M4 20h16"/>', plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>', full: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>', info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.500v.1"/>', quote: '<path d="M10 7H5v6h4c0 3-2 4-4 4M20 7h-5v6h4c0 3-2 4-4 4"/>', pen: '<path d="m4 20 1-5L16 4l4 4L9 19zM14 6l4 4"/>', out: '<path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6"/>', ok: '<path d="m5 12 5 5L20 7"/>', theme: '<path d="M20 14A8 8 0 1 1 10 4a7 7 0 0 0 10 10z"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>' };
export const ico = (n) => `<svg class="i" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.800" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[n]}</svg>`;
const THEME = "try{var t=localStorage.getItem('tx-theme');if(t)document.documentElement.dataset.theme=t}catch(e){}";

function shell(ctx, { title, description, path, f, body, ld = [], page = '', script, cfg, robots }) {
  const { loc, L, origin, assets } = ctx, a = (h, t) => `<a href="${h}"${path === h ? ' aria-current="page"' : ''}>${esc(t)}</a>`, alts = f ? ctx.locales.map((l) => [l, f(l)]) : null;
  const link = alts ? `${alts.map(([l, p]) => `<link rel="alternate" hreflang="${l}" href="${origin}${p}">`).join('')}<link rel="alternate" hreflang="x-default" href="${origin}${f('en')}">` : '', main = [a(urls.home(loc), L.nav.check), ...TOOLS.map((p) => a(urls.page(loc, p), L.nav[p]))].join(''), foot = ['method', 'langs', ...FOOT].map((p) => a(urls.page(loc, p), L.nav[p])).join('');
  const langs = (alts || ctx.locales.map((l) => [l, urls.home(l)])).map(([l, p]) => `<a href="${p}" hreflang="${l}" lang="${l}"${l === loc ? ' aria-current="true"' : ''}>${NATIVE[l]}</a>`).join('');
  return `<!doctype html>
<html lang="${loc}" dir="${isRtl(loc) ? 'rtl' : 'ltr'}">
<head>
<meta charset="utf-8"><meta name="yandex-verification" content="455663ab5b0a2ae9"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)}</title><meta name="description" content="${esc(description)}"><meta name="robots" content="${robots || 'index,follow,max-image-preview:large'}">
<link rel="canonical" href="${origin}${path}">${link}
<meta property="og:type" content="website"><meta property="og:site_name" content="Textavera"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${origin}${path}"><meta property="og:image" content="${origin}/og.png"><meta property="og:locale" content="${ogLocale(loc)}"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#20262d"><link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="preload" href="/assets/fonts/golos-text-${CYR.has(loc) ? 'cyrillic' : 'latin'}-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<script>${THEME}</script><link rel="stylesheet" href="${assets['site.css']}">${ld.map((j) => `<script type="application/ld+json">${json(j)}</script>`).join('')}
</head>
<body class="p-${page}"><a class="skip" href="#main">${esc(L.ui.skip)}</a>
<header class="top"><a class="logo" href="${urls.home(loc)}">Textavera${LOGO}</a><nav class="nav">${main}</nav><div class="tr"><button type="button" class="rb" id="theme" aria-label="${esc(L.ui.theme)}">${ico('theme')}</button><details class="drop lang"><summary>${ico('globe')}<span class="vh">${esc(L.ui.lang)}: ${NATIVE[loc]}</span><b>${loc.toUpperCase()}</b></summary><div>${langs}</div></details><details class="drop menu"><summary><span class="vh">${esc(L.ui.menu)}</span><i></i></summary><div>${main}${foot}</div></details></div></header>
<main id="main">${body}</main>
<footer><p>${esc(L.ui.foot)}</p><nav>${foot}</nav></footer>
${cfg ? `<script type="application/json" id="cfg">${json(cfg)}</script>` : ''}${script ? `<script type="module" src="${assets[script]}"></script>` : ''}
<script>addEventListener('click',function(e){document.querySelectorAll('details.drop[open]').forEach(function(d){if(!d.contains(e.target))d.open=false})});document.getElementById('theme').onclick=function(){var r=document.documentElement,d=r.dataset.theme||(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light');r.dataset.theme=d==='dark'?'light':'dark';try{localStorage.setItem('tx-theme',r.dataset.theme)}catch(e){}}</script>
</body></html>`;
}
const app = (ctx, name, path, description) => ({ '@context': 'https://schema.org', '@type': 'WebApplication', name, url: ctx.origin + path, description, inLanguage: ctx.loc, applicationCategory: 'EducationalApplication', operatingSystem: 'Any' });
const crumbs = (ctx, n, u) => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [['Textavera', urls.home(ctx.loc)], [n, u]].map(([name, p], i) => ({ '@type': 'ListItem', position: i + 1, name, item: ctx.origin + p })) });
const defs = (list) => `<dl class="defs">${list.map(([t, d]) => `<div><dt>${esc(t)}</dt><dd>${esc(d)}</dd></div>`).join('')}</dl>`;

/** The example is drawn on the server too, so that the page says what it does before any script runs. */
const demoDoc = (D) => { const KIND = { w: 'taken', p: 'taken', m: 'taken', c: 'cited' }; const [first, ...rest] = D.t.map(([k, t]) => (KIND[k] ? `<mark class="${KIND[k]}">${esc(t)}</mark>` : esc(t))).join('').split('\n'); return `<p class="h">${first}</p>${rest.map((x) => `<p>${x}</p>`).join('')}`; };
function home(ctx) {
  const { L, loc } = ctx, H = L.home, A = L.app, side = ['new', 'docs', 'sources', 'refs', 'versions', 'settings'];
  const body = `<div class="studio" id="studio">
<nav class="rail" aria-label="${esc(L.nav.check)}">${side.map((k) => `<button type="button" data-do="${k}"${k === 'new' ? ' class="go"' : ''}>${ico(k)}<span>${esc(A.side[k])}</span></button>`).join('')}</nav>
<div class="desk"><div class="hero"><h1>${esc(H.h)}</h1><p>${esc(H.lead)}</p></div>
<div class="drop-in" id="drop">${ico('up')}<span>${esc(A.drop)}</span><button type="button" class="btn go" data-do="pick">${esc(A.pick)}</button><button type="button" class="btn" data-do="paste">${esc(A.paste)}</button><input type="file" id="file" accept=".docx,.pdf,.odt,.txt,.md" hidden></div>
<ol class="steps" id="steps">${A.steps.map((s, i) => `<li${i === 0 ? ' class="on"' : ''}><b>${i + 1}</b>${esc(s)}</li>`).join('')}</ol>
<div class="mob" role="tablist"><button type="button" role="tab" data-mob="doc" aria-selected="true">${esc(A.mob.doc)}</button><button type="button" role="tab" data-mob="res" aria-selected="false">${esc(A.mob.res)}</button></div>
<section class="paper"><div class="bar"><div class="nm"><b id="name">${esc(L.demo.name)}</b><small id="sub">${esc(A.demoN)}</small></div><button type="button" class="rb" data-do="minus" aria-label="${esc(A.zoom)} −">${ico('minus')}</button><button type="button" class="rb" data-do="plus" aria-label="${esc(A.zoom)} +">${ico('plus')}</button><button type="button" class="rb" data-do="full" aria-label="${esc(A.full)}">${ico('full')}</button><details class="drop exp"><summary class="btn">${ico('down')}<span>${esc(A.exp)}</span></summary><div>${[['word', A.expWord], ['clean', A.expClean], ['pdf', A.expPdf], ['txt', A.expTxt]].map(([k, t]) => `<button type="button" data-exp="${k}">${esc(t)}</button>`).join('')}</div></details></div>
<div class="view" id="view" tabindex="0"><article class="sheet" id="sheet">${demoDoc(L.demo)}</article></div>
<div class="acts" id="acts" hidden></div></section></div>
<aside class="side" id="side"><div class="tabs" role="tablist">${Object.entries(A.tabs).map(([k, t], i) => `<button type="button" role="tab" data-tab="${k}" aria-selected="${!i}">${esc(t)}</button>`).join('')}</div><div id="pane" class="pane"><p class="note">${ico('info')}<span>${esc(A.note)}</span></p></div></aside></div>
<dialog id="dlg"></dialog><div id="print"></div>
<div class="w"><section><h2>${esc(H.howH)}</h2><ol class="how">${H.how.map(([t, d]) => `<li><h3>${esc(t)}</h3><p>${esc(d)}</p></li>`).join('')}</ol></section>
<section class="two"><h2>${esc(H.knowH)}</h2><div>${H.know.map((p) => `<p>${esc(p)}</p>`).join('')}<p><a href="${urls.page(loc, 'method')}">${esc(L.nav.method)}</a></p></div></section>
<section class="more">${TOOLS.map((p) => `<a href="${urls.page(loc, p)}"><b>${esc(L[p].h)}</b><span>${esc(L[p].lead)}</span></a>`).join('')}</section>
<section class="two"><h2>${esc(H.faqH)}</h2><div>${H.faq.map(([q, t]) => `<details class="q"><summary>${esc(q)}</summary><p>${esc(t)}</p></details>`).join('')}</div></section></div>`;
  return shell(ctx, { title: `Textavera: ${H.title[0].toLowerCase()}${H.title.slice(1)}`, description: H.description, path: urls.home(loc), f: urls.home, body, page: 'home', script: 'work.js', ld: [app(ctx, 'Textavera', urls.home(loc), H.description), { '@context': 'https://schema.org', '@type': 'WebSite', name: 'Textavera', url: `${ctx.origin}${urls.home(loc)}`, inLanguage: loc }], cfg: { loc, app: A, demo: L.demo, close: L.ui.close, compare: urls.page(loc, 'compare'), pay: { on: PAY.on, kaspi: PAY.kaspi, price: PLANS.report }, ico: Object.fromEntries(['quote', 'pen', 'out', 'ok', 'info', 'x', 'down'].map((k) => [k, ico(k)])), native: Object.fromEntries(ctx.locales.map((l) => [l, NATIVE[l]])) } });
}
const area = (id, ph, rows = 9) => `<textarea id="${id}" rows="${rows}" placeholder="${esc(ph)}" aria-label="${esc(ph)}" spellcheck="false"></textarea>`;
function tool(ctx, p) {
  const { L, loc } = ctx, T = L[p], path = urls.page(loc, p); let form = '';
  if (p === 'refs') form = `<div class="tool">${area('in', T.ph, 10)}<div class="row"><button type="button" class="btn go" id="go">${esc(T.go)}</button><button type="button" class="btn" id="ex">${esc(T.ex)}</button></div><div id="out" aria-live="polite"></div></div><section class="tool"><h2>${esc(T.fmtH)}</h2><p>${esc(T.fmtP)}</p><form class="line" id="fmt"><input id="doi" placeholder="${esc(T.fmtPh)}" aria-label="${esc(T.fmtH)}" autocomplete="off"><button class="btn go">${esc(T.fmtGo)}</button></form><div id="fout" aria-live="polite"></div></section>`;
  if (p === 'style') form = `<div class="tool">${area('in', T.ph, 11)}<div class="row"><button type="button" class="btn go" id="go">${esc(T.go)}</button></div><div id="out" aria-live="polite"></div></div>`;
  if (p === 'compare') form = `<div class="tool"><div class="pair">${['a', 'b'].map((k) => `<div class="cell" data-cell="${k}"><div class="row"><b>${esc(T[k])}</b><label class="btn">${esc(L.app.pick)}<input type="file" id="f${k}" accept=".docx,.pdf,.odt,.txt,.md" class="vh"></label></div>${area(`t${k}`, T.ph, 9)}<small id="n${k}"></small></div>`).join('')}</div><div class="row"><button type="button" class="btn go" id="go">${esc(T.go)}</button></div><div id="out" aria-live="polite"></div></div>`;
  const body = `<div class="w pg"><h1>${esc(T.h)}</h1><p class="lead">${esc(T.lead)}</p>${form}${defs(T.facts)}${p === 'refs' ? `<p><a class="btn" href="${urls.home(loc)}">${esc(T.docs)}</a></p>` : ''}</div>`;
  return shell(ctx, { title: T.title, description: T.description, path, f: (l) => urls.page(l, p), body, page: 'tool', script: 'tools.js', ld: [app(ctx, T.h, path, T.description), crumbs(ctx, L.nav[p], path)], cfg: { loc, page: p, t: T, app: { err: L.app.err, st: L.app.st, why: L.app.why, refsAsk: L.app.refsAsk, refsNote: L.app.refsNote, styleP: L.app.styleP, styleNone: L.app.styleNone, mixed: L.app.mixed, hidden: L.app.hidden, clean: L.app.clean, fix: L.app.fix, stSent: L.app.stSent, stAvg: L.app.stAvg, stMark: L.app.stMark, tricksH: L.app.tricksH } } });
}
/** The forty languages the product aims at. The table is made from the code of the engine, not from a promise. */
export const FORTY = 'en ru kk uk de es fr it pt nl pl tr cs sk sl hr sr bg ro hu el da sv nb fi et lv lt id ms vi th zh ja ko ar fa he hi bn'.split(' ');
const SMALL = new Set(['kk', 'sl', 'hr', 'sr', 'bg', 'et', 'lv', 'lt', 'bn', 'hi', 'th', 'el', 'he', 'fa', 'ms', 'vi', 'sk']), SIGNS = new Set(['zh', 'ja', 'th']);
function langs(ctx) {
  const { L, loc } = ctx, T = L.langs, path = urls.page(loc, 'langs'), y = `<td class="y">${esc(T.yes)}</td>`, n = `<td class="n">${esc(T.no)}</td>`, dn = new Intl.DisplayNames([loc], { type: 'language' });
  const body = `<div class="w pg"><h1>${esc(T.h)}</h1><p class="lead">${esc(T.lead)}</p><div class="tb"><table><thead><tr>${T.col.map((c) => `<th scope="col">${esc(c)}</th>`).join('')}</tr></thead><tbody>${FORTY.map((l) => `<tr><th scope="row"><span lang="${l}">${NATIVE[l] || l}</span><small>${esc(dn.of(l) || '')}</small></th>${ctx.locales.includes(l) ? y : n}${y}${SMALL.has(l) ? `<td>${esc(T.part)}</td>` : y}<td>${esc(SIGNS.has(l) ? T.s : T.w)}</td>${HINTS.includes(l) ? y : n}</tr>`).join('')}</tbody></table></div><h2>${esc(T.notH)}</h2><ul>${T.not.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>`;
  return shell(ctx, { title: T.title, description: T.description, path, f: (l) => urls.page(l, 'langs'), body, page: 'text', ld: [crumbs(ctx, L.nav.langs, path)] });
}
function method(ctx) { const { L, loc } = ctx, T = L.method, path = urls.page(loc, 'method'); return shell(ctx, { title: T.title, description: T.description, path, f: (l) => urls.page(l, 'method'), page: 'text', ld: [crumbs(ctx, L.nav.method, path)], body: `<div class="w pg"><h1>${esc(T.h)}</h1>${T.secs.map(([h, ps]) => `<section class="two"><h2>${esc(h)}</h2><div>${ps.map((x) => `<p>${esc(x)}</p>`).join('')}</div></section>`).join('')}<p><a class="btn go" href="${urls.home(loc)}">${esc(L.ui.back)}</a></p></div>` }); }
const simple = (ctx, p) => { const { L, loc } = ctx, [h, ps] = L.pages[p]; return shell(ctx, { title: `${h} | Textavera`, description: ps[0].slice(0, 155), path: urls.page(loc, p), f: (l) => urls.page(l, p), page: 'text', body: `<div class="w pg"><h1>${esc(h)}</h1>${ps.map((x) => `<p>${esc(x).replace(/support@disserio\.com/, '<a href="mailto:support@disserio.com">$&</a>')}</p>`).join('')}</div>` }); };
export const notFound = (ctx) => shell(ctx, { title: '404 | Textavera', description: ctx.L.home.description, path: urls.home(ctx.loc), page: 'text', robots: 'noindex', body: `<div class="w pg"><h1>${esc(ctx.L.ui.nf)}</h1><p>${esc(ctx.L.ui.nfT)}</p><p><a class="btn go" href="${urls.home(ctx.loc)}">${esc(ctx.L.ui.back)}</a></p></div>` });
const pageUrls = (l) => [urls.home(l), ...Object.keys(SLUG).map((p) => urls.page(l, p)), ...FOOT.map((p) => urls.page(l, p))];
export async function route(ctx, path) { const p = path.replace(`/${ctx.loc}/`, '').replace(/\/$/, ''), g = Object.keys(SLUG).find((x) => SLUG[x] === p); if (!p) return { html: home(ctx) }; if (g) return { html: g === 'langs' ? langs(ctx) : g === 'method' ? method(ctx) : tool(ctx, g) }; if (FOOT.includes(p)) return { html: simple(ctx, p) }; return { status: 404, html: notFound(ctx) }; }
export const staticPaths = (_d, locales) => locales.flatMap(pageUrls);
export const searchIndex = () => TOOLS.map((p) => [SLUG[p], EN[p].h]);
export function sitemapFiles(origin, locales) {
  const fs = [urls.home, ...Object.keys(SLUG).map((p) => (l) => urls.page(l, p)), ...FOOT.map((p) => (l) => urls.page(l, p))], out = {}; for (const l of locales) out[`sitemap-${l}.xml`] = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">${fs.map((f) => `<url><loc>${origin}${f(l)}</loc>${locales.map((x) => `<xhtml:link rel="alternate" hreflang="${x}" href="${origin}${f(x)}"/>`).join('')}<xhtml:link rel="alternate" hreflang="x-default" href="${origin}${f('en')}"/></url>`).join('')}</urlset>`;
  out['sitemap.xml'] = `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${locales.map((l) => `<sitemap><loc>${origin}/sitemap-${l}.xml</loc></sitemap>`).join('')}</sitemapindex>`; return out;
}
const file = (p) => readFileSync(new URL(p, import.meta.url));
export const extraFiles = () => ({ 'og.png': file('./brand/og.png'), 'vendor/pdf.min.mjs': file('./vendor/pdf.min.mjs'), 'vendor/pdf.worker.min.mjs': file('./vendor/pdf.worker.min.mjs'), 'vendor/LICENSE-pdfjs.txt': file('./vendor/LICENSE') });
export const llmsTxt = (origin, locales) => `# Textavera\n\n> ${EN.home.description}\n\n${EN.home.know.map((x) => `- ${x}`).join('\n')}\n\n${EN.method.secs.map(([h, p]) => `- ${h}: ${p.join(' ')}`).join('\n')}\n\n## Pages\n${Object.keys(SLUG).map((p) => `- [${EN[p].h}](${origin}${urls.page('en', p)}): ${EN[p].description}`).join('\n')}\n\n## Languages\n${locales.map((l) => `- [${NATIVE[l]}](${origin}/${l}/)`).join('\n')}\n`;
