// MECHANICA: working 3D mechanisms. The stage is the page: the model, its controls and its numbers come first.
import { readFileSync } from 'node:fs';
import { adxBlock } from '../../tools/adx.mjs';
import { adPrivacy } from '../../tools/adtext.mjs';

export const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const json = (o) => JSON.stringify(o).replace(/</g, '\\u003c');
const NATIVE = { en: 'English', ru: 'Русский' };
const RTL = new Set(['ar', 'he', 'fa']);
const PAGES = ['about', 'privacy', 'terms', 'contact'];
export const PARTS = ['piston', 'rod', 'crankshaft', 'flywheel', 'camshafts', 'valves', 'timing', 'plug', 'head', 'block', 'crankcase'];
export const urls = { home: (l) => `/${l}/`, eng: (l) => `/${l}/four-stroke-engine/`, page: (l, p) => `/${l}/${p}/` };
const MARK = '<svg class="mark" viewBox="0 0 32 32" width="30" height="30" aria-hidden="true"><path d="M16 1a15 15 0 0 0 0 30z" fill="#6f8f84"/><path d="M16 1a15 15 0 0 1 0 30v-8a7 7 0 0 0 0-14z" fill="#cf3a22"/><circle cx="16" cy="16" r="3.4" fill="#17211f"/></svg>';
const I = { play: '<path d="M7 4l13 8-13 8z"/>', cut: '<path d="M12 3a9 9 0 0 0 0 18z"/><path d="M12 3a9 9 0 0 1 0 18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-dasharray="3 2.6"/>', explode: '<path d="M8 10h8v4H8zM8 2h8v4H8zM8 18h8v4H8z"/>', reset: '<path d="M12 5a7 7 0 1 1-6.6 4.7M5 4v6h6" fill="none" stroke="currentColor" stroke-width="2"/>', zin: '<path d="M11 5h2v6h6v2h-6v6h-2v-6H5v-2h6z"/>', zout: '<path d="M5 11h14v2H5z"/>' };
const ic = (k) => `<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">${I[k]}</svg>`;

function shell(ctx, { title, description, path, f, body, ld = [], page = '', robots }) {
  const { loc, L, origin, assets } = ctx, S = L.site;
  const alts = f ? ctx.locales.map((l) => [l, f(l)]) : null;
  const link = alts ? alts.map(([l, p]) => `<link rel="alternate" hreflang="${l}" href="${origin}${p}">`).join('') + `<link rel="alternate" hreflang="x-default" href="${origin}${f('en')}">` : '';
  const langs = (alts || ctx.locales.map((l) => [l, urls.home(l)])).map(([l, p]) => `<a href="${p}" hreflang="${l}" lang="${l}"${l === loc ? ' aria-current="true"' : ''}>${NATIVE[l]}</a>`).join('');
  const E = L.eng; const cfg = { loc, L: { parts: E.parts, strokes: E.strokes, warn: E.warn, u: E.u, play: E.play, pause: E.pause } };
  const sub = { ru: 'cyrillic' }[loc] || 'latin';
  return `<!doctype html>
<html lang="${loc}" dir="${RTL.has(loc) ? 'rtl' : 'ltr'}">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)}</title><meta name="description" content="${esc(description)}"><meta name="robots" content="${robots || 'index,follow,max-image-preview:large'}">
<link rel="canonical" href="${origin}${path}">${link}
<meta property="og:type" content="website"><meta property="og:site_name" content="Mechanica"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${origin}${path}"><meta property="og:image" content="${origin}/og.png"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#dde4df"><link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preload" href="/assets/fonts/sofia-sans-extra-condensed-${sub}-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${assets['site.css']}">
${ctx.adsense ? `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ctx.adsense}" crossorigin="anonymous"></script>` : ''}
${ld.map((j) => `<script type="application/ld+json">${json(j)}</script>`).join('')}
</head>
<body class="p-${page}"><a class="skip" href="#main">${esc(S.skip)}</a>
<header class="top"><a class="logo" href="${urls.home(loc)}">${MARK}<b>Mechanica</b><small>${esc(S.tagline)}</small></a>
<nav><a href="${urls.eng(loc)}"${path === urls.eng(loc) ? ' aria-current="page"' : ''}>${esc(E.name)}</a></nav>
<details class="lang"><summary aria-label="${esc(S.lang)}">${loc.toUpperCase()}</summary><div>${langs}</div></details></header>
<main id="main">${body}</main>${adxBlock(ctx.adsterra, loc)}
<footer class="foot"><p>${esc(S.foot)}</p><nav>${PAGES.map((p) => `<a href="${urls.page(loc, p)}">${esc(S.pages[p])}</a>`).join('')}</nav></footer>
<script type="application/json" id="mc-config">${json(cfg)}</script><script type="module" src="${assets['app.js']}"></script>
</body></html>`;
}
const slider = (E, k, min, max, step, label) => `<label class="sl"><span>${esc(label || E.k[k])}</span><output data-out="${k}"></output><input type="range" data-k="${k}" min="${min}" max="${max}" step="${step}"></label>`;
function stage(L, h1, lead) {
  const E = L.eng; const act = (k, t, on) => `<button type="button" data-act="${k}"${on == null ? '' : ` aria-pressed="${on}"`}>${ic(k)}<span>${esc(t)}</span></button>`;
  return `<section class="stage" data-stage aria-label="${esc(E.name)}">
<div class="view"><p class="nogl">${esc(E.noGl)}</p><div class="tip" hidden></div>
<div class="intro"><h1>${esc(h1)}</h1><p>${esc(lead)}</p></div>
<aside class="card" hidden aria-live="polite"><button type="button" aria-label="${esc(E.close)}">×</button><b></b><p></p><small></small></aside>
<div class="zoom"><button type="button" data-act="zin" aria-label="${esc(E.zin)}">${ic('zin')}</button><button type="button" data-act="zout" aria-label="${esc(E.zout)}">${ic('zout')}</button></div></div>
<div class="bar"><div class="acts">${act('play', E.play, false)}${act('cut', E.cut, true)}${act('explode', E.explode, false)}${act('reset', E.reset)}</div>
<div class="cycle"><ol>${E.strokes.map(([n], i) => `<li><button type="button" data-stroke="${i}" class="s${i}">${esc(n)}</button></li>`).join('')}</ol><input type="range" data-k="turn" min="0" max="719" step="1" value="0" aria-label="${esc(E.turn)}"><p class="now"></p></div></div>
<div class="desk">
<form class="set" onsubmit="return false"><h2>${esc(E.set)}</h2>${slider(E, 'cr', 8, 13, 0.1)}${slider(E, 'stroke', 7, 11, 0.1)}${slider(E, 'timing', -60, 60, 1)}${slider(E, 'throttle', 0.1, 1, 0.01)}${slider(E, 'rpm', 800, 7000, 50)}<div class="two"><label class="sl"><span>${esc(E.explode)}</span><input type="range" data-k="explode" min="0" max="1" step="0.01" value="0"></label><label class="sl"><span>${esc(E.speed)}</span><input type="range" data-k="speed" min="0.05" max="2" step="0.05" value="0.55"></label></div></form>
<div class="res"><h2>${esc(E.res)}</h2><dl>${Object.entries(E.r).map(([k, t]) => `<div class="r-${k}"><dt>${esc(t)}</dt><dd data-out="${k}">–</dd></div>`).join('')}</dl><p class="warn" role="status" hidden></p></div>
<figure class="pv"><figcaption><h2>${esc(E.pv)}</h2><span>${esc(E.pvNow)} <b data-out="pnow"></b></span></figcaption><canvas role="img" aria-label="${esc(E.pvAxis)}"></canvas><small>${esc(E.pvAxis)}</small></figure></div>
<div class="partbar"><p><b>${esc(E.partsH)}.</b> ${esc(E.partsLead)}</p><div>${PARTS.map((k) => `<button type="button" data-part="${k}" aria-pressed="false">${esc(E.parts[k][0])}</button>`).join('')}</div></div>
</section>`;
}
const crumbLd = (ctx, items) => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items.map(([n, h], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: `${ctx.origin}${h}` })) });
function home(ctx) {
  const { loc, L } = ctx, H = L.home;
  const body = `${stage(L, H.h1, H.lead)}<section class="text tries">${tries(L)}<a class="go" href="${urls.eng(loc)}">${esc(H.open)}</a></section><section class="text next"><h2>${esc(H.next)}</h2><p>${esc(H.nextText)}</p></section>`;
  return shell(ctx, { title: H.title, description: H.description, path: urls.home(loc), f: urls.home, body, page: 'home', ld: [{ '@context': 'https://schema.org', '@type': 'WebSite', name: 'Mechanica', url: `${ctx.origin}/${loc}/`, inLanguage: loc }] });
}
const tries = (L) => `<h2>${esc(L.eng.how)}</h2><div class="try3">${L.eng.tries.map(([h, t]) => `<div><h3>${esc(h)}</h3><p>${esc(t)}</p></div>`).join('')}</div>`;
function engine(ctx) {
  const { loc, L } = ctx, E = L.eng;
  const body = `${stage(L, E.name, E.lead)}<section class="text four"><ol>${E.strokes.map(([n, t], i) => `<li class="s${i}"><h2>${esc(n)}</h2><p>${esc(t)}</p></li>`).join('')}</ol></section><section class="text tries">${tries(L)}</section>
<section class="text plist"><h2>${esc(E.partsH)}</h2><dl>${PARTS.map((k) => `<div id="${k}"><dt>${esc(E.parts[k][0])}</dt><dd>${esc(E.parts[k][1])} <span>${esc(E.parts[k][2])}</span></dd></div>`).join('')}</dl></section>
<section class="text honest"><h2>${esc(E.model)}</h2>${E.modelText.map((x) => `<p>${esc(x)}</p>`).join('')}</section>`;
  return shell(ctx, { title: E.title, description: E.description, path: urls.eng(loc), f: urls.eng, body, page: 'eng', ld: [crumbLd(ctx, [[L.site.home, urls.home(loc)], [E.name, urls.eng(loc)]]), { '@context': 'https://schema.org', '@type': 'LearningResource', name: E.title, description: E.description, inLanguage: loc, learningResourceType: 'Simulation', isAccessibleForFree: true, url: `${ctx.origin}${urls.eng(loc)}` }] });
}
function simple(ctx, p) {
  const { loc, L } = ctx, [h, ...ps] = L.pagesText[p]; let html = ps.map((x) => `<p>${esc(x)}</p>`).join('');
  if (p === 'privacy' && ctx.adsterra) html = adPrivacy(html, loc, 'Mechanica'); // names both ad networks once both are on the page
  return shell(ctx, { title: `${h} | Mechanica`, description: ps[0].slice(0, 160), path: urls.page(loc, p), f: (l) => urls.page(l, p), body: `<section class="text page"><h1>${esc(h)}</h1>${html}</section>`, page: 'simple' });
}
export function notFound(ctx) { const { loc, L } = ctx, [h, t, b] = L.nf; return shell(ctx, { title: `${h} | Mechanica`, description: t, path: `/${loc}/404/`, body: `<section class="text page"><h1>${esc(h)}</h1><p>${esc(t)}</p><a class="go" href="${urls.home(loc)}">${esc(b)}</a></section>`, robots: 'noindex' }); }
const pageUrls = (l) => [urls.home(l), urls.eng(l), ...PAGES.map((p) => urls.page(l, p))];
export async function route(ctx, path) {
  const rest = path.replace(`/${ctx.loc}/`, '').replace(/\/$/, '');
  if (rest === '') return { html: home(ctx) }; if (rest === 'four-stroke-engine') return { html: engine(ctx) }; if (PAGES.includes(rest)) return { html: simple(ctx, rest) };
  return { status: 404, html: notFound(ctx) };
}
export const staticPaths = (_d, locales) => locales.flatMap(pageUrls);
export const searchIndex = () => [['four-stroke-engine']];
export function sitemapFiles(origin, locales) {
  const rows = pageUrls(locales[0]).map((u) => { const at = (l) => `${origin}${u.replace(`/${locales[0]}/`, `/${l}/`)}`; return locales.map((l) => `<url><loc>${at(l)}</loc>${locales.map((x) => `<xhtml:link rel="alternate" hreflang="${x}" href="${at(x)}"/>`).join('')}</url>`).join('\n'); }).join('\n');
  return { 'sitemap.xml': `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${rows}\n</urlset>\n` };
}
export const extraFiles = () => { try { return { 'og.png': readFileSync(new URL('./brand/og.png', import.meta.url)) }; } catch { return {}; } };
