// MECHANICA: working 3D mechanisms. The laboratory is the first page; every number works without 3D.
import { readFileSync, readdirSync } from 'node:fs';
import { adxBlock } from '../../tools/adx.mjs';
import { adPrivacy } from '../../tools/adtext.mjs';
import { LIMITS, DEFAULTS } from './sim/engine4.mjs';

export const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const json = (o) => JSON.stringify(o).replace(/</g, '\\u003c');
const NATIVE = { en: 'English', ru: 'Русский' };
const RTL = new Set(['ar', 'he', 'fa']);
const PAGES = ['about', 'privacy', 'terms', 'contact'];
export const PARTS = ['piston', 'rod', 'crankshaft', 'flywheel', 'camshafts', 'valves', 'timing', 'plug', 'head', 'block', 'crankcase'];
export const urls = { home: (l) => `/${l}/`, eng: (l) => `/${l}/four-stroke-engine/`, page: (l, p) => `/${l}/${p}/` };
const MARK = '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M3 20V5l9 8 9-8v15" fill="none" stroke="#ff7a1a" stroke-width="3" stroke-linejoin="round"/><circle cx="12" cy="13" r="2.6" fill="#eceff1"/></svg>';
const img = (k, w, h, alt = '', lazy = true) => `<img src="/img/${k}.webp" width="${w}" height="${h}" alt="${esc(alt)}"${lazy ? ' loading="lazy" decoding="async"' : ' fetchpriority="high"'}>`;

function shell(ctx, { title, description, path, f, body, ld = [], page = '', robots }) {
  const { loc, L, origin, assets } = ctx, S = L.site;
  const alts = f ? ctx.locales.map((l) => [l, f(l)]) : null;
  const link = alts ? alts.map(([l, p]) => `<link rel="alternate" hreflang="${l}" href="${origin}${p}">`).join('') + `<link rel="alternate" hreflang="x-default" href="${origin}${f('en')}">` : '';
  const langs = (alts || ctx.locales.map((l) => [l, urls.home(l)])).map(([l, p]) => `<a href="${p}" hreflang="${l}" lang="${l}"${l === loc ? ' aria-current="true"' : ''}>${NATIVE[l]}</a>`).join('');
  const E = L.eng; const keep = ['parts', 'strokes', 'warn', 'u', 'k', 'play', 'pause', 'only', 'all', 'hide', 'show', 'saved', 'noStore', 'copied', 'copy', 'del', 'base', 'was', 'best']; const cfg = { loc, lab: assets['lab3d.js'], L: Object.fromEntries(keep.map((k) => [k, E[k]])) }; const isLab = page === 'home';
  const sub = { ru: 'cyrillic' }[loc] || 'latin';
  return `<!doctype html>
<html lang="${loc}" dir="${RTL.has(loc) ? 'rtl' : 'ltr'}">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)}</title><meta name="description" content="${esc(description)}"><meta name="robots" content="${robots || 'index,follow,max-image-preview:large'}">
<link rel="canonical" href="${origin}${path}">${link}
<meta property="og:type" content="website"><meta property="og:site_name" content="Mechanica"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${origin}${path}"><meta property="og:image" content="${origin}/og.png"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#101214"><link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preload" href="/assets/fonts/inter-${sub}-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${assets['site.css']}">
${ctx.adsense ? `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ctx.adsense}" crossorigin="anonymous"></script>` : ''}
${ld.map((j) => `<script type="application/ld+json">${json(j)}</script>`).join('')}
</head>
<body class="p-${page}"><a class="skip" href="#main">${esc(S.skip)}</a>
<header class="top"><a class="logo" href="${urls.home(loc)}">${MARK}<b>Mechanica</b></a>
<nav><a href="${urls.home(loc)}"${isLab ? ' aria-current="page"' : ''}>${esc(S.home)}</a><a href="${urls.eng(loc)}"${path === urls.eng(loc) ? ' aria-current="page"' : ''}>${esc(E.name)}</a></nav>
<details class="lang"><summary><span class="vh">${esc(S.lang)}: </span>${NATIVE[loc]}</summary><div>${langs}</div></details></header>
<main id="main">${body}</main>${adxBlock(ctx.adsterra, loc)}
<footer><p>${esc(S.foot)}</p><nav>${PAGES.map((p) => `<a href="${urls.page(loc, p)}">${esc(S.pages[p])}</a>`).join('')}</nav></footer>
${isLab ? `<script type="application/json" id="mc-config">${json(cfg)}</script><script type="module" src="${assets['app.js']}"></script>` : ''}
</body></html>`;
}
const mark = (E, i) => `<span class="tag t${i}">${esc(E.marks[i])}</span>`;
function lab(L) {
  const E = L.eng; const bt = (act, t, x = '') => `<button type="button" class="bt" data-act="${act}"${x}>${esc(t)}</button>`; const STEP = { cr: 0.1, stroke: 0.1, timing: 1, throttle: 0.01, rpm: 50 }, KIND = { clear: 0, cc: 0 };
  const knob = (k) => { const [a, b] = LIMITS[k], at = (DEFAULTS[k] - a) / (b - a); return `<label class="sl" style="--b:${at.toFixed(4)}"><span>${esc(E.k[k])}</span><output class="m" data-out="${k}"></output><input type="range" data-k="${k}" min="${a}" max="${b}" step="${STEP[k]}" value="${DEFAULTS[k]}"></label>`; };
  return `<section class="lab" data-lab data-mode="part" data-three="off" tabindex="-1" aria-label="${esc(E.name)}">
<div class="view"><picture class="poster">${img('hero', 860, 760, E.name, false)}</picture><svg class="lines" aria-hidden="true"></svg><div class="tip" hidden></div>
<div class="gate"><button type="button" class="bt o" data-act="three"><span class="g0">${esc(E.start3d)}</span><span class="g1">${esc(E.retry)}</span></button><p class="g2" role="status">${esc(E.load3d)}</p><p class="g1">${esc(E.fail3d)}</p><p class="g3">${esc(E.noGl)}</p></div>
<div class="zoom"><button type="button" data-act="zin" aria-label="${esc(E.zin)}">+</button><button type="button" data-act="zout" aria-label="${esc(E.zout)}">−</button></div><p class="say" role="status" hidden></p></div>
<div class="bar"><div class="acts"><button type="button" class="bt o" data-act="play" aria-pressed="false">${esc(E.play)}</button>${bt('step', E.step)}<select class="bt" data-speed aria-label="${esc(E.speedL)}">${[0.05, 0.1, 0.25, 0.5, 1].map((v) => `<option value="${v}"${v === 0.25 ? ' selected' : ''}>${v}×</option>`).join('')}</select>
<div class="seg" role="group" aria-label="${esc(E.casing)}">${[['solid', E.solid], ['glass', E.glass], ['cut', E.cutaway]].map(([k, t]) => `<button type="button" data-case="${k}" aria-pressed="${k === 'glass'}">${esc(t)}</button>`).join('')}</div>
${bt('open', E.open, ' aria-pressed="false"')}<input class="spread" type="range" data-open min="0" max="1" step="0.01" value="0" aria-label="${esc(E.spread)}">${bt('names', E.names, ' aria-pressed="true"')}${bt('reset', E.reset)}<span class="gap"></span><button type="button" class="bt wide" data-mode-set="exp" aria-pressed="false">${esc(E.exp)}</button>${bt('full', E.full)}</div>
<div class="cyc"><ol>${E.strokes.map(([n], i) => `<li><button type="button" data-stroke="${i}">${esc(n)}</button></li>`).join('')}</ol><div class="ch" dir="ltr"><svg viewBox="0 0 1440 84" preserveAspectRatio="none" aria-hidden="true"><path class="ci"/><path class="ce"/><path class="cp"/></svg><i class="cur"></i><input type="range" min="0" max="719" step="1" value="398" aria-label="${esc(E.turn)}"></div><p><b class="m" data-out="deg"></b> <b class="m" data-out="pnow"></b> <b class="m" data-out="tnow"></b> <span class="now"></span></p></div></div>
<div class="tabs" role="group">${[['part', E.part], ['list', E.list], ['exp', E.exp]].map(([k, t]) => `<button type="button" data-mode-set="${k}" aria-pressed="${k === 'part'}">${esc(t)}</button>`).join('')}</div>
<div class="tree"><h1>${esc(E.name)}</h1><input type="search" placeholder="${esc(E.find)}" aria-label="${esc(E.find)}">${E.groups.map(([g, ks]) => `<section><h2>${esc(g)}</h2><ul>${ks.map((k) => `<li><button type="button" data-part="${k}" aria-pressed="false">${esc(E.parts[k][0])}</button><button type="button" class="eye" data-eye="${k}" aria-pressed="false"></button></li>`).join('')}</ul></section>`).join('')}<p class="no" hidden>${esc(E.none)}</p></div>
<aside class="card none"><p class="pick">${esc(E.pick)}</p><div class="has"><button type="button" class="x" data-act="close" aria-label="${esc(E.close)}">×</button><h2></h2><p class="d"></p><p class="f"></p><dl class="nums"><div><dt>${esc(E.bore)}</dt><dd class="m">86 ${esc(E.u.mm)}</dd></div><div><dt>${esc(E.strokeN)}</dt><dd class="m" data-out="stroke2"></dd></div><div><dt>${esc(E.pNow)} ${mark(E, 1)}</dt><dd class="m" data-out="pnow"></dd></div><div><dt>${esc(E.tPis)} ${mark(E, 1)}</dt><dd class="m" data-out="tpis"></dd></div><div><dt>${esc(E.mps)} ${mark(E, 0)}</dt><dd class="m" data-out="mps"></dd></div></dl><div class="r">${bt('only', E.only, ' aria-pressed="false"')}${bt('hide', E.hide)}</div></div></aside>
<form class="knobs" onsubmit="return false"><h2>${esc(E.exp)}</h2><p class="mu">${esc(E.tick)}</p>${['cr', 'stroke', 'timing', 'throttle', 'rpm'].map(knob).join('')}<div class="r">${bt('save', E.save)}${bt('share', E.share)}${bt('csv', E.csv)}</div><h3 class="runs-h" hidden>${esc(E.mine)}</h3><ul class="runs"></ul></form>
<div class="res"><h2>${esc(E.res)} ${mark(E, 1)}</h2><p class="warn" role="status" hidden></p>
<div class="cvs">${['power', 'torque'].map((k) => `<figure class="cv cv-${k}"><figcaption>${esc(E.r[k])}<b class="m" data-out="${k}"></b><small class="was" data-out="${k}0"></small></figcaption><div dir="ltr"><svg viewBox="0 0 100 50" preserveAspectRatio="none" aria-hidden="true"><path class="c0"/><path class="c1"/></svg><i></i></div><p dir="ltr"><span>1000</span><span>7000</span></p><small data-out="cv-${k}"></small></figure>`).join('')}</div>
<div class="share"><h3>${esc(E.shareH)}</h3><div class="sb" aria-hidden="true">${Object.keys(E.energy).map((k) => `<i class="sh-${k}"></i>`).join('')}</div><ul>${Object.entries(E.energy).map(([k, t]) => `<li class="k-${k}">${esc(t)} <b class="m" data-out="sh-${k}"></b></li>`).join('')}</ul></div>
<dl>${Object.entries(E.r).slice(2).map(([k, t]) => `<div class="r-${k}"><dt>${esc(t)}${k in KIND ? ` ${mark(E, 0)}` : ''}</dt><dd><small class="was" data-out="${k}0"></small><span class="m" data-out="${k}"></span></dd></div>`).join('')}</dl></div>
</section>`;
}
const crumbLd = (ctx, items) => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items.map(([n, h], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: `${ctx.origin}${h}` })) });
const tries = (L) => `<h2>${esc(L.eng.how)}</h2><div class="try3">${L.eng.tries.map(([h, t], i) => `<div><h3>${esc(h)}</h3><p>${esc(t)}</p>${TRY[i] ? `<a class="bt" href="${TRY[i]}">${esc(L.eng.lab)}</a>` : ''}</div>`).join('')}</div>`;
const TRY = ['#cr=13&timing=-60&deg=6', '#stroke=11&rpm=7000', '#throttle=0.35', '#cr=13&throttle=1&rpm=1500'];
function home(ctx) {
  const { loc, L } = ctx, H = L.home;
  const body = `${lab(L)}<div class="w"><section class="sec">${tries(L)}</section><section class="sec"><h2>${esc(L.eng.marksH)}</h2><table>${L.eng.marks.map((_, i) => `<tr><td>${mark(L.eng, i)}</td><td>${esc(L.eng.marksT[i])}</td></tr>`).join('')}</table><a class="bt" href="${urls.eng(loc)}">${esc(H.open)}</a></section></div>`;
  return shell(ctx, { title: H.title, description: H.description, path: urls.home(loc), f: urls.home, body, page: 'home', ld: [{ '@context': 'https://schema.org', '@type': 'WebSite', name: 'Mechanica', url: `${ctx.origin}/${loc}/`, inLanguage: loc }] });
}
function engine(ctx) {
  const { loc, L } = ctx, E = L.eng, home = urls.home(loc);
  const body = `<div class="w"><p class="cr"><a href="${home}">${esc(L.site.home)}</a></p><div class="part"><div class="stand">${img('hero', 860, 760, E.name, false)}</div><div><h1>${esc(E.name)}</h1><p class="lead">${esc(E.lead)}</p><a class="bt o" href="${home}">${esc(E.lab)}</a><table>${[[E.r.cc, '500', 0], [E.bore, `86 ${E.u.mm}`, 0], [E.k.stroke, `86 ${E.u.mm}`, 0]].map(([a, b, i]) => `<tr><th scope="row">${esc(a)}</th><td class="m">${esc(b)}</td><td>${mark(E, i)}</td></tr>`).join('')}</table></div></div>
<section class="sec"><h2>${esc(E.strokesH)}</h2><ol class="st">${E.strokes.map(([n, t], i) => `<li>${img(`stroke${i}`, 340, 460, n)}<h3>${esc(n)}</h3><p class="mu">${esc(t)}</p></li>`).join('')}</ol></section>
<section class="sec"><h2>${esc(E.partsH)}</h2><div class="pl">${PARTS.map((k) => `<div id="${k}">${img(`p-${k}`, 520, 440, E.parts[k][0])}<div><h3>${esc(E.parts[k][0])}</h3><p>${esc(E.parts[k][1])}</p><p class="mu">${esc(E.parts[k][2])}</p><a href="${home}#part=${k}">${esc(E.lab)}</a></div></div>`).join('')}</div></section>
<section class="sec txt"><h2>${esc(E.model)}</h2>${E.modelText.map((x) => `<p>${esc(x)}</p>`).join('')}</section></div>`;
  return shell(ctx, { title: E.title, description: E.description, path: urls.eng(loc), f: urls.eng, body, page: 'eng', ld: [crumbLd(ctx, [[L.site.home, urls.home(loc)], [E.name, urls.eng(loc)]]), { '@context': 'https://schema.org', '@type': 'LearningResource', name: E.title, description: E.description, inLanguage: loc, learningResourceType: 'Simulation', isAccessibleForFree: true, url: `${ctx.origin}${urls.eng(loc)}` }] });
}
function simple(ctx, p) {
  const { loc, L } = ctx, [h, ...ps] = L.pagesText[p]; let html = ps.map((x) => `<p>${esc(x)}</p>`).join('');
  if (p === 'privacy' && ctx.adsterra) html = adPrivacy(html, loc, 'Mechanica'); // names both ad networks once both are on the page
  return shell(ctx, { title: `${h} | Mechanica`, description: ps[0].slice(0, 160), path: urls.page(loc, p), f: (l) => urls.page(l, p), body: `<div class="w txt"><h1>${esc(h)}</h1>${html}</div>`, page: 'simple' });
}
export function notFound(ctx) { const { loc, L } = ctx, [h, t, b] = L.nf; return shell(ctx, { title: `${h} | Mechanica`, description: t, path: `/${loc}/404/`, body: `<div class="w nf"><div><h1>${esc(h)}</h1><p class="lead">${esc(t)}</p><a class="bt o" href="${urls.home(loc)}">${esc(b)}</a></div>${img('nopiston', 620, 700, '', false)}</div>`, robots: 'noindex' }); }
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
export function extraFiles() { const D = new URL('./brand/img/', import.meta.url), o = {}; for (const f of readdirSync(D)) o[f === 'og.png' ? 'og.png' : `img/${f}`] = readFileSync(new URL(f, D)); return o; }
