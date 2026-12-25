// MECHANICA: working 3D mechanisms. The laboratory is the first page; every number works without 3D.
import { SELLER, SELLER_KZ } from './pay/plans.mjs';
import { PAY_DATA, KASPI_DATA, PADDLE_PRIVACY } from './pay/privacy.mjs';
import EN from './i18n/en.mjs';
import { numLoc } from './sim/numbers.mjs';
import { readFileSync, readdirSync } from 'node:fs';
import { adxBlock } from '../../tools/adx.mjs';
import { popOnly } from '../../tools/siteads.mjs';
import { adPrivacy } from '../../tools/adtext.mjs';
import { MECH } from './sim/index.mjs';
import { SECTIONS, TOP, FOOT } from './sections.mjs';
import { PAY } from './pay/plans.mjs';
import { paidCheck, gated, adsenseTag } from './pay/noads.mjs';

export const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const json = (o) => JSON.stringify(o).replace(/</g, '\\u003c');
const NATIVE = { en: 'English', ru: 'Русский', de: 'Deutsch', es: 'Español', fr: 'Français', it: 'Italiano', pt: 'Português', nl: 'Nederlands', pl: 'Polski', tr: 'Türkçe', uk: 'Українська', id: 'Bahasa Indonesia', vi: 'Tiếng Việt', kk: 'Қазақша', zh: '简体中文', ja: '日本語', ko: '한국어', ar: 'العربية', hi: 'हिन्दी', th: 'ไทย', cs: 'Čeština', sv: 'Svenska', he: 'עברית', fa: 'فارسی', ro: 'Română', hu: 'Magyar', el: 'Ελληνικά', fi: 'Suomi', da: 'Dansk', nb: 'Norsk bokmål', sk: 'Slovenčina', hr: 'Hrvatski', sr: 'Српски', bg: 'Български', ms: 'Bahasa Melayu', lt: 'Lietuvių', lv: 'Latviešu', et: 'Eesti', bn: 'বাংলা', sw: 'Kiswahili' };
// The Inter file worth loading first. Scripts that Inter does not cover use the fonts of the visitor's system.
const SUB = { ru: 'cyrillic', uk: 'cyrillic', bg: 'cyrillic', sr: 'cyrillic', kk: 'cyrillic', el: 'greek', ...Object.fromEntries(['ar', 'he', 'fa', 'hi', 'bn', 'th', 'zh', 'ja', 'ko'].map((l) => [l, null])) };
const RTL = new Set(['ar', 'he', 'fa']);
const PAGES = ['about', 'privacy', 'terms', 'contact'];
// The engine's laboratory is the home page; every other mechanism has the laboratory on its own page.
export const MECHS = Object.values(MECH).map((M) => ({ ...M, app: M.id === 'engine' ? 'app.js' : `${M.id}.js` }));
export const words = (L, M) => ({ ...L.ui, ...L[M.tx] }), labUrl = (M, l) => (M === MECHS[0] ? urls.home(l) : urls.mech(M, l));
export const urls = { home: (l) => `/${l}/`, mech: (M, l) => `/${l}/${M.slug}/`, page: (l, p) => `/${l}/${p}/` };
const MARK = '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M3 20V5l9 8 9-8v15" fill="none" stroke="#ff7a1a" stroke-width="3" stroke-linejoin="round"/><circle cx="12" cy="13" r="2.6" fill="#eceff1"/></svg>';
export const img = (k, w, h, alt = '', lazy = true) => `<img src="/img/${k}.webp" width="${w}" height="${h}" alt="${esc(alt)}"${lazy ? ' loading="lazy" decoding="async"' : ' fetchpriority="high"'}>`;

// Search results show about 60 characters of a title and 160 of a description: drop the brand from a long title, end a long description at a sentence or a word.
export const fitTitle = (t) => (t.length > 65 ? t.replace(/ \| Mechanica$/, '') : t);
export const fitText = (t, max = 165) => { if (t.length <= max) return t; const c = t.slice(0, max), end = Math.max(...['. ', '! ', '? ', '। '].map((x) => c.lastIndexOf(x))); return end >= 80 ? c.slice(0, end + 1) : `${c.slice(0, c.lastIndexOf(' ')).replace(/[\s,;:–-]+$/, '')}…`; };
export function shell(ctx, { title: fullTitle, description: fullText, path, f, body, ld = [], page = '', robots, mech, script, tail = '', ads = false }) {
  const title = fitTitle(fullTitle), description = fitText(fullText), { loc, L, origin, assets } = ctx, S = L.site, sells = (ctx.pay || PAY).on, slot = ads || mech ? adxBlock(ctx.adsterra, loc) : popOnly(ctx.adsterra, loc, path);
  const alts = f ? ctx.locales.map((l) => [l, f(l)]) : null;
  const link = alts ? alts.map(([l, p]) => `<link rel="alternate" hreflang="${l}" href="${origin}${p}">`).join('') + `<link rel="alternate" hreflang="x-default" href="${origin}${f('en')}">` : '';
  const langs = (alts || ctx.locales.map((l) => [l, urls.home(l)])).map(([l, p]) => `<a href="${p}" hreflang="${l}" lang="${l}"${l === loc ? ' aria-current="true"' : ''}>${NATIVE[l]}</a>`).join('');
  const keep = ['parts', 'strokes', 'warn', 'u', 'k', 'play', 'pause', 'only', 'all', 'hide', 'show', 'saved', 'noStore', 'copied', 'copy', 'del', 'base', 'was', 'best', 'locked'], E = mech && words(L, mech), cfg = mech && { loc, lab: assets['lab3d.js'], pay: ctx.pay || PAY, M: { ...L.media, need: L.pr.need }, L: Object.fromEntries(keep.filter((k) => E[k]).map((k) => [k, E[k]])) };
  const link2 = (p) => `<a href="${urls.page(loc, p)}"${path === urls.page(loc, p) ? ' aria-current="page"' : ''}>${esc(L.nav[SECTIONS[p][0]])}</a>`;
  const sub = loc in SUB ? SUB[loc] : 'latin';
  return `<!doctype html>
<html lang="${loc}" dir="${RTL.has(loc) ? 'rtl' : 'ltr'}">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)}</title><meta name="description" content="${esc(description)}"><meta name="robots" content="${robots || 'index,follow,max-image-preview:large'}">
<link rel="canonical" href="${origin}${path}">${link}
<meta property="og:type" content="website"><meta property="og:site_name" content="Mechanica"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${origin}${path}"><meta property="og:image" content="${origin}/og.png"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#101214"><link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/img/icon-180.png"><link rel="manifest" href="/img/app.webmanifest">
${sub ? `<link rel="preload" href="/assets/fonts/inter-${sub}-wght-normal.woff2" as="font" type="font/woff2" crossorigin>` : ''}
<link rel="stylesheet" href="${assets['site.css']}">
${sells ? paidCheck : ''}${ctx.adsense && ads ? adsenseTag(ctx.adsense, sells) : ''}
${ld.map((j) => `<script type="application/ld+json">${json(j)}</script>`).join('')}
</head>
<body class="p-${page}"><a class="skip" href="#main">${esc(S.skip)}</a>
<header class="top"><a class="logo" href="${urls.home(loc)}" aria-label="Mechanica">${MARK}<b>Mechanica</b></a>
<nav><a href="${urls.home(loc)}"${path === urls.home(loc) ? ' aria-current="page"' : ''}>${esc(S.home)}</a>${TOP.map((p) => link2(p)).join('')}</nav>
<details class="lang menu"><summary>${esc(L.nav.menu)}</summary><div>${[...TOP, ...FOOT].map(link2).join('')}</div></details><details class="lang"><summary><span class="vh">${esc(S.lang)}: </span>${NATIVE[loc]}</summary><div>${langs}</div></details></header>
<main id="main">${body}</main>${sells ? gated(slot) : slot}
<footer><p>${esc(S.foot)}</p><nav>${FOOT.map(link2).join('')}${PAGES.map((p) => `<a href="${urls.page(loc, p)}">${esc(S.pages[p])}</a>`).join('')}</nav></footer>
${mech ? `<script type="application/json" id="mc-config">${json(cfg)}</script><script type="module" src="${assets[mech.app]}"></script>` : ''}${tail}${script ? `<script type="module" src="${assets[script]}"></script>` : ''}
</body></html>`;
}
const mark = (E, i) => `<span class="tag t${i}">${esc(E.marks[i])}</span>`;
function lab(L, M, top) {
  const E = words(L, M); const bt = (act, t, x = '') => `<button type="button" class="bt" data-act="${act}"${x}>${esc(t)}</button>`; const X = M.curve.xs, H = top ? 'h1' : 'h2';
  const knob = (k) => { if (M.picks?.[k]) return `<div class="sl pk" role="group" aria-label="${esc(E.k[k])}"><span>${esc(E.k[k])}</span><output class="m" data-out="${k}"></output><div class="seg">${M.picks[k].map((v) => `<button type="button" class="m" data-pick="${k}" data-v="${v}" aria-pressed="${v === M.defaults[k]}">${v}</button>`).join('')}</div></div>`; const [a, b] = M.limits[k], at = (M.defaults[k] - a) / (b - a); return `<label class="sl" style="--b:${at.toFixed(4)}"><span>${esc(E.k[k])}</span><output class="m" data-out="${k}"></output><input type="range" data-k="${k}" min="${a}" max="${b}" step="${M.step[k]}" value="${M.defaults[k]}"></label>`; };
  return `<section class="lab" data-lab data-mode="part" data-three="off" data-m="${M.id}" tabindex="-1" aria-label="${esc(E.name)}">
<div class="view"><picture class="poster">${img(`${M.img}hero`, 860, 760, E.name, false)}</picture><svg class="lines" aria-hidden="true"></svg><div class="tip" hidden></div>
<div class="gate"><button type="button" class="bt o" data-act="three"><span class="g0">${esc(E.start3d)}</span><span class="g1">${esc(E.retry)}</span></button><p class="g2" role="status">${esc(E.load3d)}</p><p class="g1">${esc(E.fail3d)}</p><p class="g3">${esc(E.noGl)}</p></div>
<div class="zoom"><button type="button" data-act="zin" aria-label="${esc(E.zin)}">+</button><button type="button" data-act="zout" aria-label="${esc(E.zout)}">−</button></div><p class="say" role="status" hidden></p></div>
<div class="bar"><div class="acts"><button type="button" class="bt o" data-act="play" aria-pressed="false">${esc(E.play)}</button>${bt('step', E.step)}<select class="bt" data-speed aria-label="${esc(E.speedL)}">${[0.05, 0.1, 0.25, 0.5, 1].map((v) => `<option value="${v}"${v === 0.25 ? ' selected' : ''}>${v}×</option>`).join('')}</select>
<div class="seg" role="group" aria-label="${esc(E.casing)}">${[['solid', E.solid], ['glass', E.glass], ['cut', E.cutaway]].map(([k, t]) => `<button type="button" data-case="${k}" aria-pressed="${k === 'glass'}">${esc(t)}</button>`).join('')}</div>
${bt('open', E.open, ' aria-pressed="false"')}<input class="spread" type="range" data-open min="0" max="1" step="0.01" value="0" aria-label="${esc(E.spread)}">${bt('names', E.names, ' aria-pressed="true"')}${bt('reset', E.reset)}<span class="gap"></span><button type="button" class="bt wide" data-mode-set="exp" aria-pressed="false">${esc(E.exp)}</button>${bt('full', E.full)}</div>
<div class="cyc"><ol style="--n:${E.strokes.length}">${E.strokes.map(([n], i) => `<li><button type="button" data-stroke="${i}">${esc(n)}</button></li>`).join('')}</ol><div class="ch" dir="ltr"><svg viewBox="0 0 1440 84" preserveAspectRatio="none" aria-hidden="true"><path class="ci"/><path class="ce"/><path class="cp"/></svg><i class="cur"></i><input type="range" min="0" max="719" step="1" value="${M.start}" aria-label="${esc(E.turn)}"></div><p><b class="m" data-out="deg"></b> <b class="m" data-out="v1"></b> <b class="m" data-out="v2"></b> <span class="key">${E.lines.map((t, i) => `<i class="${M.lines[i]}">${esc(t)}</i>`).join('')}</span><span class="now"></span></p></div></div>
<div class="tabs" role="group">${[['part', E.part], ['list', E.list], ['exp', E.exp]].map(([k, t]) => `<button type="button" data-mode-set="${k}" aria-pressed="${k === 'part'}">${esc(t)}</button>`).join('')}</div>
<div class="tree"><${H}>${esc(E.name)}</${H}><input type="search" placeholder="${esc(E.find)}" aria-label="${esc(E.find)}">${E.groups.map(([g, ks]) => `<section><h2>${esc(g)}</h2><ul>${ks.map((k) => `<li><button type="button" data-part="${k}" aria-pressed="false">${esc(E.parts[k][0])}</button><button type="button" class="eye" data-eye="${k}" aria-pressed="false"></button></li>`).join('')}</ul></section>`).join('')}<p class="no" hidden>${esc(E.none)}</p></div>
<aside class="card none"><p class="pick">${esc(E.pick)}</p><div class="has"><button type="button" class="x" data-act="close" aria-label="${esc(E.close)}">×</button><h2></h2><p class="d"></p><p class="f"></p>${Object.entries(M.nums).map(([k, rows]) => `<dl class="nums" data-for="${k}" hidden>${rows.map(([t, o, i]) => `<div><dt>${esc(E[t])} ${mark(E, i)}</dt><dd class="m" data-out="${o}"></dd></div>`).join('')}</dl>`).join('')}<div class="r">${bt('only', E.only, ' aria-pressed="false"')}${bt('hide', E.hide)}</div></div></aside>
<form class="knobs" onsubmit="return false"><h2>${esc(E.exp)}</h2><p class="mu">${esc(E.tick)}</p>${M.knobs.map(knob).join('')}<div class="r">${bt('save', E.save)}${bt('share', E.share)}${bt('csv', E.csv)}${bt('pic', L.media.pic)}${bt('pic4', L.media.pic4)}${bt('vid', L.media.vid)}</div><h3 class="runs-h" hidden>${esc(E.mine)}</h3><ul class="runs"></ul></form>
<div class="res"><h2>${esc(E.res)} ${mark(E, 1)}</h2><p class="warn" role="status" hidden></p>
<div class="cvs">${M.big.map((k) => `<figure class="cv cv-${k}"><figcaption>${esc(E.r[k])}<b class="m" data-out="${k}"></b><small class="was" data-out="${k}0"></small></figcaption><div dir="ltr"><svg viewBox="0 0 100 50" preserveAspectRatio="none" aria-hidden="true"><path class="c0"/><path class="c1"/></svg><i></i></div><p dir="ltr"><span>${X[0]}</span><span>${X.at(-1)}</span></p><small data-out="cv-${k}"></small></figure>`).join('')}</div>
<div class="share"><h3>${esc(E.shareH)}</h3><div class="sb" aria-hidden="true">${Object.keys(E.energy).map((k, i) => `<i data-sh="${k}" class="b${i}"></i>`).join('')}</div><ul>${Object.entries(E.energy).map(([k, t], i) => `<li class="b${i}">${esc(t)} <b class="m" data-out="sh-${k}"></b></li>`).join('')}</ul></div>
<dl>${Object.entries(E.r).slice(2).map(([k, t]) => `<div data-r="${k}"><dt>${esc(t)}${M.exact.includes(k) ? ` ${mark(E, 0)}` : ''}</dt><dd><small class="was" data-out="${k}0"></small><span class="m" data-out="${k}"></span></dd></div>`).join('')}</dl></div>
</section>`;
}
export const crumbLd = (ctx, items) => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items.map(([n, h], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: `${ctx.origin}${h}` })) });
const tries = (L, M, l) => { const E = words(L, M), at = labUrl(M, l); return `<h2>${esc(E.how)}</h2><div class="try3">${E.tries.map(([h, t], i) => `<div><h3>${esc(h)}</h3><p>${esc(t)}</p><a class="bt" href="${at}${M.tries[i]}">${esc(E.lab)}</a></div>`).join('')}</div>`; };
const other = (ctx, M) => `<section class="sec"><h2>${esc(ctx.L.home.next)}</h2><div class="cards sm">${MECHS.filter((x) => x !== M).map((x) => `<article><a href="${labUrl(x, ctx.loc)}" tabindex="-1" aria-hidden="true">${img(`${x.img}hero`, 860, 760)}</a><h3><a href="${labUrl(x, ctx.loc)}">${esc(ctx.L[x.tx].name)}</a></h3></article>`).join('')}</div></section>`;
export const marksTable = (L) => `<section class="sec"><h2>${esc(L.ui.marksH)}</h2><table>${L.ui.marks.map((_, i) => `<tr><td>${mark(L.ui, i)}</td><td>${esc(L.ui.marksT[i])}</td></tr>`).join('')}</table>`;
const facts = (E, M, loc) => `<table class="fx">${M.table.map(([k, v, u]) => `<tr><th scope="row">${esc(k === 'cc' ? E.r.cc : k.startsWith('k.') ? E.k[k.slice(2)] : E[k])}</th><td class="m">${v.map((x) => new Intl.NumberFormat(numLoc(loc), { maximumFractionDigits: 2 }).format(x)).join('–')}${u ? ` ${esc(E.u[u])}` : ''}</td><td>${mark(E, 0)}</td></tr>`).join('')}</table>`;
const anatomy = (L, M, l) => { const E = words(L, M); return `<section class="sec"><h2>${esc(E.strokesH)}</h2><ol class="st n${M.stages.length}">${E.strokes.map(([n, t], i) => `<li>${img(M.stages[i], 340, 460, n)}<h3>${esc(n)}</h3><p class="mu">${esc(t)}</p></li>`).join('')}</ol></section>
<section class="sec"><h2>${esc(E.partsH)}</h2><div class="pl">${M.parts.map((k) => `<div id="${k}">${img(`${M.img}p-${k}`, 520, 440, E.parts[k][0])}<div><h3>${esc(E.parts[k][0])}</h3><p>${esc(E.parts[k][1])}</p><p class="mu">${esc(E.parts[k][2])}</p><a href="${labUrl(M, l)}#part=${k}">${esc(E.lab)}</a></div></div>`).join('')}</div></section>
<section class="sec txt"><h2>${esc(E.model)}</h2>${E.modelText.map((x) => `<p>${esc(x)}</p>`).join('')}</section>`; };
const learnLd = (ctx, E, path) => [crumbLd(ctx, [[ctx.L.site.home, urls.home(ctx.loc)], [E.name, path]]), { '@context': 'https://schema.org', '@type': 'LearningResource', name: E.title, description: E.description, inLanguage: ctx.loc, learningResourceType: 'Simulation', isAccessibleForFree: true, url: `${ctx.origin}${path}` }];
function home(ctx) {
  const { loc, L } = ctx, H = L.home, M = MECHS[0];
  const body = `${lab(L, M, true)}<div class="w"><section class="sec">${tries(L, M, loc)}</section>${marksTable(L)}<a class="bt" href="${urls.mech(M, loc)}">${esc(H.open)}</a></section>${other(ctx, M)}</div>`;
  return shell(ctx, { title: H.title, description: H.description, path: urls.home(loc), f: urls.home, body, page: 'home', mech: M, ld: [{ '@context': 'https://schema.org', '@type': 'WebSite', name: 'Mechanica', url: `${ctx.origin}/${loc}/`, inLanguage: loc }] });
}
function engineArticle(ctx, M) {
  const { loc, L } = ctx, E = words(L, M), home = urls.home(loc), path = urls.mech(M, loc);
  const body = `<div class="w"><p class="cr"><a href="${home}">${esc(L.site.home)}</a></p><div class="part"><div class="stand">${img('hero', 860, 760, E.name, false)}</div><div><h1>${esc(E.name)}</h1><p class="lead">${esc(E.lead)}</p><a class="bt o" href="${home}">${esc(E.lab)}</a>${facts(E, M, loc)}</div></div>${anatomy(L, M, loc)}</div>`;
  return shell(ctx, { title: E.title, description: E.description, path, f: (l) => urls.mech(M, l), body, page: 'eng', ads: true, ld: learnLd(ctx, E, path) });
}
// A mechanism's own page: the laboratory first, then the explanation.
function mechanism(ctx, M) {
  const { loc, L } = ctx, E = words(L, M), path = urls.mech(M, loc);
  const body = `${lab(L, M, true)}<div class="w"><p class="lead">${esc(E.lead)}</p>${facts(E, M, loc)}<section class="sec">${tries(L, M, loc)}</section>${anatomy(L, M, loc)}${marksTable(L)}</section>${other(ctx, M)}</div>`;
  return shell(ctx, { title: E.title, description: E.description, path, f: (l) => urls.mech(M, l), body, page: 'mech', mech: M, ld: learnLd(ctx, E, path) });
}
function simple(ctx, p) {
  const { loc, L } = ctx, [h, ...ps] = L.pagesText[p]; let html = ps.map((x) => `<p>${esc(x)}</p>`).join('');
  if (p === 'terms') html += `<h2 id="refunds">${esc(L.pr.refunds)}</h2><p>${esc(L.pr.once)} ${esc(L.pr.back)} <a href="${urls.page(loc, 'pricing')}">${esc(L.nav.pricing)}</a></p><p>${esc(L.pr.seller)}: ${SELLER_KZ[loc] ? `<span>${esc(SELLER_KZ[loc])}</span>` : `<span lang="en" dir="ltr">${esc(SELLER)}</span>`}, <a href="mailto:info@soavtor.org">info@soavtor.org</a></p>`; // the refund promise belongs to the terms as well
  if (p === 'privacy' && (ctx.pay || PAY).on) html += `<h2 id="payments">${esc(L.nav.pricing)}</h2><p>${esc(PAY_DATA[loc])} <a href="${PADDLE_PRIVACY}" rel="noopener">paddle.com</a></p>${(ctx.pay || PAY).ways.kaspi && KASPI_DATA[loc] ? `<p>${esc(KASPI_DATA[loc])}</p>` : ''}`;
  if (p === 'privacy' && ctx.adsterra) html = adPrivacy(html, loc, 'Mechanica'); // names both ad networks once both are on the page
  return shell(ctx, { title: `${h} | Mechanica`, description: ps.join(' '), path: urls.page(loc, p), f: (l) => urls.page(l, p), body: `<div class="w txt"><h1>${esc(h)}</h1>${html}</div>`, page: 'simple', ld: [crumbLd(ctx, [[L.site.home, urls.home(loc)], [h, urls.page(loc, p)]]), { '@context': 'https://schema.org', '@type': { about: 'AboutPage', contact: 'ContactPage' }[p] || 'WebPage', name: h, description: fitText(ps.join(' ')), inLanguage: loc, url: `${ctx.origin}${urls.page(loc, p)}`, publisher: { '@type': 'Organization', name: 'Mechanica', url: `${ctx.origin}/`, logo: `${ctx.origin}/img/icon-512.png`, email: 'info@soavtor.org' } }] });
}
export function notFound(ctx) { const { loc, L } = ctx, [h, t, b] = L.nf; return shell(ctx, { title: `${h} | Mechanica`, description: t, path: `/${loc}/404/`, body: `<div class="w nf"><div><h1>${esc(h)}</h1><p class="lead">${esc(t)}</p><a class="bt o" href="${urls.home(loc)}">${esc(b)}</a></div>${img('nopiston', 620, 700, '', false)}</div>`, robots: 'noindex' }); }
const pageUrls = (l) => [urls.home(l), ...MECHS.map((M) => urls.mech(M, l)), ...[...Object.keys(SECTIONS), ...PAGES].map((p) => urls.page(l, p))];
export async function route(ctx, path) {
  const rest = path.replace(`/${ctx.loc}/`, '').replace(/\/$/, '');
  if (rest === '') return { html: home(ctx) }; const M = MECHS.find((x) => x.slug === rest); if (M) return { html: M === MECHS[0] ? engineArticle(ctx, M) : mechanism(ctx, M) }; if (Object.hasOwn(SECTIONS, rest)) return { html: SECTIONS[rest][1](ctx, rest) }; if (PAGES.includes(rest)) return { html: simple(ctx, rest) };
  return { status: 404, html: notFound(ctx) };
}
export const staticPaths = (_d, locales) => locales.flatMap(pageUrls);
export const searchIndex = () => [...MECHS.map((M) => [M.slug]), ...Object.keys(SECTIONS).map((p) => [p])];
export function sitemapFiles(origin, locales) {
  const rows = pageUrls(locales[0]).filter((u) => !u.endsWith('/saved/')).map((u) => { const at = (l) => `${origin}${u.replace(`/${locales[0]}/`, `/${l}/`)}`; return locales.map((l) => `<url><loc>${at(l)}</loc>${locales.map((x) => `<xhtml:link rel="alternate" hreflang="${x}" href="${at(x)}"/>`).join('')}</url>`).join('\n'); }).join('\n');
  return { 'sitemap.xml': `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${rows}\n</urlset>\n` };
}
export function extraFiles() { const D = new URL('./brand/img/', import.meta.url), o = {}; for (const f of readdirSync(D)) o[f === 'og.png' ? 'og.png' : `img/${f}`] = readFileSync(new URL(f, D)); return o; }

// A plain-text map of the site for AI assistants.
export const llmsTxt = (origin) => { const L = EN, u = (p) => origin + p; return `# Mechanica

> ${L.site.foot} The calculations run in the browser; every number is marked as exact, simplified or illustrative.

## Mechanisms
${MECHS.map((M) => `- [${L[M.tx].name}](${u(labUrl(M, 'en'))}): ${L[M.tx].description}`).join('\n')}

## Tools and reference
${Object.entries(SECTIONS).filter(([p]) => p !== 'saved').map(([p, [k]]) => `- [${L.nav[k]}](${u(urls.page('en', p))}): ${(L[{ mechs: 'cat', practice: 'prac', workshop: 'ws', sheets: 'sh', experiments: 'exp', glossary: 'gl', method: 'meth', pricing: 'pr' }[k]]).description}`).join('\n')}

## Glossary
${L.gl.terms.map(([a, b]) => `- ${a}: ${b}`).join('\n')}
`; };
