// BioSphere: the kelp forest. The simulator is the first page; every number comes from sim/kelp.mjs.
import { readFileSync, readdirSync } from 'node:fs';
import { fitTitle, fitText } from '../../tools/fit.mjs';
import { adxBlock } from '../../tools/adx.mjs';
import { popOnly } from '../../tools/siteads.mjs';
import { adPrivacy } from '../../tools/adtext.mjs';
import { CONST, SOURCES, START } from './sim/kelp.mjs';
import { SCENARIOS, YEARS, outcome, checks } from './sim/scenarios.mjs';
import { SCALE, lines, area, clean } from './app/chart.js';
import EN from './i18n/en.mjs';

export const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const json = (o) => JSON.stringify(o).replace(/</g, '\\u003c'), fill = (s, o) => s.replace(/\{(\w+)\}/g, (m, k) => (k in o ? o[k] : m));
export const NATIVE = { en: 'English', ru: 'Русский', de: 'Deutsch', es: 'Español', fr: 'Français', it: 'Italiano', pt: 'Português', nl: 'Nederlands', pl: 'Polski', tr: 'Türkçe', uk: 'Українська', id: 'Bahasa Indonesia', vi: 'Tiếng Việt', kk: 'Қазақша', zh: '简体中文', ja: '日本語', ko: '한국어', ar: 'العربية', hi: 'हिन्दी', th: 'ไทย', cs: 'Čeština', sv: 'Svenska', he: 'עברית', fa: 'فارسی', ro: 'Română', hu: 'Magyar', el: 'Ελληνικά', fi: 'Suomi', da: 'Dansk', nb: 'Norsk bokmål', sk: 'Slovenčina', hr: 'Hrvatski', sr: 'Српски', bg: 'Български', ms: 'Bahasa Melayu', lt: 'Lietuvių', lv: 'Latviešu', et: 'Eesti', bn: 'বাংলা', sw: 'Kiswahili' };
const RTL = new Set(['ar', 'he', 'fa']), CYR = new Set(['ru', 'uk', 'bg', 'sr', 'kk']), OWN = new Set(['ar', 'he', 'fa', 'hi', 'bn', 'th', 'zh', 'ja', 'ko', 'el']);
export const numLoc = (l) => `${l === 'kk' ? 'ru' : l}-u-nu-latn`; // Chrome has no Kazakh number format; it is the same as the Russian one
const nf = (l, v, d = 0) => new Intl.NumberFormat(numLoc(l), { maximumFractionDigits: d }).format(v);
const TOP = ['ecosystem', 'science', 'results'], FOOT = ['about', 'privacy', 'contact'];
export const urls = { home: (l) => `/${l}/`, page: (l, p) => `/${l}/${p}/` };
const I = { // icons drawn for this site
  mark: '<svg viewBox="0 0 48 40" width="46" height="38" aria-hidden="true"><g fill="none" stroke-linecap="round" stroke-width="2.4"><path d="M4 15C12 4 21 3 28 11s11 7 16 3" stroke="#e9f5f0"/><path d="M4 22c8-9 16-9 23-2s12 6 17 3" stroke="#7de3c5"/><path d="M8 29c6-7 13-7 19-1s10 5 14 2" stroke="#24a88a"/><path d="M14 35c5-4 9-3 13 0s7 2 9 0" stroke="#1c7f6b"/></g></svg>',
  leaf: '<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M17 2C8 2 3 6 3 12c0 2 .7 3.500 1.700 4.600C6 11 9 8 13 6.500 9.500 9 7 12.500 6 17.500c6 1 11-3 11-10z" fill="#24a88a"/></svg>',
  play: '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path class="i-play" d="M3 1.500v13l11-6.500z" fill="currentColor"/><path class="i-pause" d="M3 2h3.500v12H3zM9.500 2H13v12H9.500z" fill="currentColor"/></svg>',
  set: '<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M2 5h16M2 10h16M2 15h16" stroke="currentColor" stroke-width="1.700" stroke-linecap="round"/><g fill="#0a3b3d" stroke="currentColor" stroke-width="1.700"><circle cx="7" cy="5" r="2.200"/><circle cx="13" cy="10" r="2.200"/><circle cx="6" cy="15" r="2.200"/></g></svg>',
  ret: '<svg viewBox="0 0 28 28" width="30" height="30" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"><path d="M23 12A9.500 9.500 0 0 0 6 9.500M5 16a9.500 9.500 0 0 0 17 2.500"/><path d="M5.500 4v6h6M22.500 24v-6h-6"/></g></svg>',
  globe: '<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.500"><circle cx="10" cy="10" r="7.500"/><path d="M2.500 10h15M10 2.500c5 5 5 10 0 15M10 2.500c-5 5-5 10 0 15"/></g></svg>',
};
const pic = (n, w, h, alt = '', lazy = true) => `<img src="/img/${n}.webp" width="${w}" height="${h}" alt="${esc(alt)}"${lazy ? ' loading="lazy" decoding="async"' : ''}>`;

function shell(ctx, { title: fullTitle, description: fullText, path, f, body, ld = [], page = '', robots, script, cfg, ads = false }) {
  const title = fitTitle(fullTitle, 'BioSphere'), description = fitText(fullText);
  const { loc, L, origin, assets } = ctx, N = L.nav, alts = f ? ctx.locales.map((l) => [l, f(l)]) : null;
  const link = alts ? alts.map(([l, p]) => `<link rel="alternate" hreflang="${l}" href="${origin}${p}">`).join('') + `<link rel="alternate" hreflang="x-default" href="${origin}${f('en')}">` : '';
  const langs = (alts || ctx.locales.map((l) => [l, urls.home(l)])).map(([l, p]) => `<a href="${p}" hreflang="${l}" lang="${l}"${l === loc ? ' aria-current="true"' : ''}>${NATIVE[l]}</a>`).join('');
  const a = (p) => { const u = p === 'home' ? urls.home(loc) : urls.page(loc, p); return `<a href="${u}"${path === u ? ' aria-current="page"' : ''}>${esc(N[p])}</a>`; };
  const font = OWN.has(loc) ? '' : [`geologica-${CYR.has(loc) ? 'cyrillic' : 'latin'}`, ...(loc === 'kk' ? [] : [`playfair-${CYR.has(loc) ? 'cyrillic' : 'latin'}`])].map((x) => `<link rel="preload" href="/assets/fonts/${x}.woff2" as="font" type="font/woff2" crossorigin>`).join('');
  return `<!doctype html>
<html lang="${loc}" dir="${RTL.has(loc) ? 'rtl' : 'ltr'}">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)}</title><meta name="description" content="${esc(description)}"><meta name="robots" content="${robots || 'index,follow,max-image-preview:large'}">
<link rel="canonical" href="${origin}${path}">${link}
<meta property="og:type" content="website"><meta property="og:site_name" content="BioSphere"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${origin}${path}"><meta property="og:image" content="${origin}/og.png"><meta property="og:locale" content="${loc}"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#031e23"><link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/img/icon-180.png"><link rel="manifest" href="/img/app.webmanifest">${font}
<link rel="stylesheet" href="${assets['site.css']}">
${ctx.adsense && ads ? `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ctx.adsense}" crossorigin="anonymous"></script>` : ''}
${ld.map((j) => `<script type="application/ld+json">${json(j)}</script>`).join('')}
</head>
<body class="p-${page}"><a class="skip" href="#main">${esc(N.skip)}</a>
<header class="top"><a class="logo" href="${urls.home(loc)}">${I.mark}<b>BioSphere</b></a><i class="bar"></i>
<nav class="nav">${['home', ...TOP].map(a).join('')}</nav><p class="moto">${I.leaf}<span>${esc(N.moto)}</span></p>
<details class="drop lang"><summary><span class="vh">${esc(N.lang)}: </span>${I.globe}<span>${loc.toUpperCase()}</span></summary><div class="glass" role="group" aria-label="${esc(N.lang)}">${langs}</div></details>
<details class="drop menu"><summary><span class="vh">${esc(N.menu)}</span><i></i></summary><div class="glass">${['home', ...TOP, ...FOOT].map(a).join('')}</div></details></header>
<main id="main">${body}</main>${ads ? adxBlock(ctx.adsterra, loc) : popOnly(ctx.adsterra, loc, path)}
<footer><p>${esc(N.foot)}</p><nav>${['home', ...TOP, ...FOOT].map(a).join('')}</nav></footer>
${cfg ? `<script type="application/json" id="bs-config">${json(cfg)}</script>` : ''}${script ? `<script type="module" src="${assets[script]}"></script>` : ''}
</body></html>`;
}
const crumbs = (ctx, h, path) => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [[ctx.L.nav.home, urls.home(ctx.loc)], [h, path]].map(([n, u], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: ctx.origin + u })) });
const KEYS = ['otters', 'urchins', 'kelp'], fmt = (loc, k, v) => (k === 'otters' ? nf(loc, v, 1) : k === 'urchins' ? nf(loc, v) : `${nf(loc, v * 100)}%`);

function home(ctx) {
  const { loc, L } = ctx, H = L.home, U = L.ui, S = U.set, unit = { otters: U.perKm, urchins: U.perM, kelp: U.ofFull };
  const act = (id, t, inner, x = '') => `<button type="button" class="act" id="${id}"${x}><span class="ring">${inner}</span><span>${esc(t)}</span></button>`;
  const slider = (id, t, min, max, step, v) => `<label class="sl" for="${id}"><span>${esc(t)}</span><output for="${id}" id="${id}-o"></output><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${v}"></label>`;
  const body = `<section class="lab" id="lab" aria-label="${esc(H.title)}">
<div class="sea" aria-hidden="true"><img class="bg" src="/img/forest.webp" srcset="/img/forest-m.webp 1280w, /img/forest.webp 2048w" sizes="(max-width:760px) 178vw, 100vw" width="2048" height="1152" alt="" fetchpriority="high"><canvas id="sea"></canvas></div>
<div class="hero"><div class="say"><p class="chip" id="chip" data-state="forest"><i></i><span>${esc(H.chip)}</span></p><h1>${esc(H.h1)} <em>${esc(H.h2)}</em></h1><div class="live" aria-live="polite"><p id="say">${esc(H.lead)}</p></div>
<div class="go"><button type="button" class="cta" id="play" aria-pressed="false">${I.play}<span>${esc(U.play)}</span></button><button type="button" class="ghost" id="settings" aria-haspopup="dialog">${I.set}<span>${esc(U.settings)}</span></button></div></div>
<div class="stage" id="stage" role="img" aria-label="${esc(U.scene)}"><img class="still" src="/img/otter.webp" width="980" height="570" alt=""></div>
<aside class="glass now"><h2>${esc(U.now)}</h2><ul>${KEYS.map((k) => `<li class="k-${k}">${pic(`t-${k === 'kelp' ? 'kelp' : k.slice(0, -1)}`, 74, 74, '', false)}<div><span>${esc(U[k])}</span><b id="v-${k}">${fmt(loc, k, START[k])}</b><small>${esc(unit[k])}</small></div><svg id="sp-${k}" viewBox="0 0 90 44" aria-hidden="true"></svg></li>`).join('')}</ul></aside></div>
<div class="deck"><section class="glass model"><div class="ctl"><h2>${esc(U.control)}</h2><div class="acts">
${act('gone', U.gone, `${pic('t-otter', 74, 74, '', false)}<i class="cut"></i>`)}${act('ret', U.ret, I.ret)}${act('add', U.add, pic('t-urchin', 74, 74, '', false))}${act('change', U.change, pic('t-kelp', 74, 74, '', false), ' aria-expanded="false" aria-controls="kelpbox"')}</div>
<div class="glass kelpbox" id="kelpbox" hidden>${slider('kelp', S.kelp, 0, 100, 1, 98)}<div class="chips">${[0, 25, 50, 100].map((v) => `<button type="button" data-kelp="${v}">${nf(loc, v)}%</button>`).join('')}</div></div><div class="keep"><button type="button" id="save">${esc(U.save)}</button><button type="button" id="csv">${esc(U.csv)}</button><button type="button" id="share">${esc(U.share)}</button></div></div>
<div class="graph"><div class="head"><ul class="legend">${KEYS.map((k) => `<li class="k-${k}"><i></i>${esc(U[k])}</li>`).join('')}</ul><details class="drop year"><summary><b id="year">${esc(U.year)} ${nf(loc, 0)}</b></summary><div class="glass"><span>${esc(U.ahead)}</span>${[1, 5, 10, 20].map((v) => `<button type="button" data-ahead="${v}">+${v}</button>`).join('')}<button type="button" class="w" id="reset">${esc(U.from)}</button></div></details></div>
<div class="plot" id="plotbox"><svg id="plot" tabindex="0" role="img" aria-label="${esc(U.chart)}"></svg><div class="tip glass" id="tip" hidden></div></div>
<div class="tools"><p>${esc(fill(U.scale, { o: nf(loc, SCALE.otters, 1), u: nf(loc, SCALE.urchins) }))} ${esc(U.next)}</p></div></div></section>
<a class="glass why" href="${urls.page(loc, 'ecosystem')}">${pic('why', 240, 320)}<div><h2>${esc(H.whyH)}</h2><p>${esc(H.why)}</p><span class="more">${esc(H.more)}</span></div></a></div>
<a class="down" href="#more" aria-label="${esc(H.down)}"><i></i></a><p class="toast glass" id="toast" role="status" hidden></p>
<dialog class="glass" id="box" aria-labelledby="box-h"><form method="dialog"><header><h2 id="box-h">${esc(U.settings)}</h2><button class="x" aria-label="${esc(U.close)}">×</button></header>${slider('s-ret', S.ret, 0.2, SCALE.otters, 0.1, SCALE.otters)}${slider('s-add', S.add, 50, 1000, 50, 200)}${slider('s-orca', S.orca, 0, 50, 5, 0)}${slider('s-hunt', S.hunt, 0, 50, 5, 0)}${slider('s-cull', S.cull, 0, 95, 5, 0)}${slider('s-speed', S.speed, 0.2, 3, 0.1, 0.9)}</form></dialog></section>
<div class="w" id="more"><section class="sec"><h2>${esc(H.tryH)}</h2><p class="lead">${esc(H.tryT)}</p><div class="cards">${['gone', 'few', 'cull'].map((k, i) => `<article class="glass"><h3>${esc(H.tries[i][0])}</h3><p>${esc(H.tries[i][1])}</p><a class="ghost" href="#s=${k}" data-run="${k}">${esc(H.run)}</a></article>`).join('')}</div></section>
<section class="sec duo"><div><h2>${esc(H.numsH)}</h2><dl class="big">${H.nums.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl></div><div><h2>${esc(H.howH)}</h2><ul class="dots">${H.how.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div></section></div>`;
  return shell(ctx, { title: H.title, description: H.description, path: urls.home(loc), f: urls.home, body, page: 'home', script: 'app.js', cfg: { loc: numLoc(loc), rtl: RTL.has(loc), ui: U, lead: H.lead, chip: H.chip },
    ld: [{ '@context': 'https://schema.org', '@type': 'WebApplication', name: 'BioSphere', url: `${ctx.origin}${urls.home(loc)}`, description: H.description, inLanguage: loc, applicationCategory: 'EducationalApplication', operatingSystem: 'Any', isAccessibleForFree: true, offers: { '@type': 'Offer', price: 0, priceCurrency: 'USD' } }] });
}
const hero = (h, lead, img) => `<div class="mast"><img src="/img/${img}.webp" width="2048" height="1152" alt="" fetchpriority="high"><div class="w"><h1>${esc(h)}</h1><p class="lead">${esc(lead)}</p></div></div>`;
const O = Object.fromEntries(Object.keys(SCENARIOS).map((k) => [k, outcome(k)])), CH = checks();

function ecosystem(ctx) {
  const { loc, L } = ctx, E = L.eco, path = urls.page(loc, 'ecosystem'), n = { few: nf(loc, O.few.years), back: nf(loc, O.back.years) };
  const ask = E.ask.map(([q, a]) => [q, fill(a, n)]);
  const body = `${hero(E.h, E.lead, 'forest')}<div class="w"><section class="chain">${E.who.map(([h, t], i) => `<article class="glass k-${KEYS[i]}">${pic(['t-otter', 't-urchin', 't-kelp'][i], 120, 120)}<h2>${esc(h)}</h2><p>${esc(t)}</p></article>`).join('')}</section>
<section class="sec split"><div><h2>${esc(E.orcaH)}</h2><p>${esc(E.orca)}</p></div>${pic('why-barren', 960, 540)}</section>
<section class="sec duo"><div><h2>${esc(E.twoH)}</h2>${E.two.map((x) => `<p>${esc(x)}</p>`).join('')}<a class="cta" href="${urls.home(loc)}">${esc(E.open)}</a></div><div><h2>${esc(E.factsH)}</h2><dl class="facts">${E.facts.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl></div></section>
<section class="sec txt"><h2>${esc(E.askH)}</h2>${ask.map(([q, a]) => `<details class="qa"><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</section></div>`;
  return shell(ctx, { title: E.title, description: E.description, path, f: (l) => urls.page(l, 'ecosystem'), body, page: 'eco', ads: true, ld: [crumbs(ctx, L.nav.ecosystem, path), { '@context': 'https://schema.org', '@type': 'FAQPage', inLanguage: loc, mainEntity: ask.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }] });
}
const EQ = ['dO/dt = r·O·(1 − O/K) − (orca + hunt)·O', 'dU/dt = (s + g·U·(1 − U/U<sub>max</sub>))·(e + (1 − e)·F) − eaten(O, U) − cull·U', 'dF/dt = q·(F·(1 − F) − (U/700)·((1 + h)/2)<sup>2</sup>·F/(h + F)) + p'];
function science(ctx) {
  const { loc, L } = ctx, S = L.sci, path = urls.page(loc, 'science'), sig = (v) => new Intl.NumberFormat(numLoc(loc), { maximumSignificantDigits: 3 }).format(v);
  const pub = ['6.35', '18.5', '5–7', '5–10', '7'].map((x) => x.split('–').map((v) => nf(loc, +v, 2)).join('–')), got = [CH.loss, CH.regain, CH.graze, CH.left, CH.adak].map((v) => nf(loc, v, 1));
  const body = `${hero(S.h, S.lead, 'forest')}<div class="w"><section class="sec"><h2>${esc(S.eqH)}</h2><ol class="eq">${S.eq.map((t, i) => `<li class="glass k-${KEYS[i]}"><code dir="ltr">${EQ[i]}</code><p>${esc(t)}</p></li>`).join('')}</ol><p>${esc(S.step)}</p></section>
<section class="sec"><h2>${esc(S.checkH)}</h2><div class="scroll"><table><thead><tr>${S.checkCol.map((x) => `<th scope="col">${esc(x)}</th>`).join('')}</tr></thead><tbody>${S.checks.map(([a, b], i) => `<tr${i === 4 ? ' class="off"' : ''}><th scope="row">${esc(a)}</th><td>${pub[i]}</td><td>${got[i]}</td><td>${esc(b)}</td></tr>`).join('')}</tbody></table></div><p>${esc(S.adak)}</p></section>
<section class="sec"><h2>${esc(S.constH)}</h2><div class="scroll"><table><thead><tr>${S.col.map((x) => `<th scope="col">${esc(x)}</th>`).join('')}</tr></thead><tbody>${Object.entries(CONST).map(([k, x]) => `<tr><th scope="row">${esc(S.consts[k])}</th><td>${sig(x.v)}</td><td><span class="tag ${x.status}">${esc(S.status[x.status])}</span>${x.src ? ` <a href="#${x.src}">[${Object.keys(SOURCES).indexOf(x.src) + 1}]</a>` : ''}</td></tr>`).join('')}</tbody></table></div></section>
<section class="sec duo"><div><h2>${esc(S.limH)}</h2><ul class="dots">${S.lim.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div><div><h2>${esc(S.srcH)}</h2><ol class="src">${Object.entries(SOURCES).map(([k, s]) => { const u = s.doi ? `https://doi.org/${s.doi}` : s.url; return `<li id="${k}"><span lang="en" dir="ltr">${u ? `<a href="${u}" rel="noopener">${esc(s.title)}</a>` : esc(s.title)}</span> <small>(${esc(S.read[s.read])})</small></li>`; }).join('')}</ol></div></section></div>`;
  return shell(ctx, { title: S.title, description: S.description, path, f: (l) => urls.page(l, 'science'), body, page: 'sci', ads: true, ld: [crumbs(ctx, L.nav.science, path)] });
}
const mini = (log) => `<svg viewBox="0 0 300 96" preserveAspectRatio="none" aria-hidden="true"><path class="g" d="M0 48H300M0 95.500H300"/>${KEYS.map((k) => `<path class="k-${k}" d="${lines(log.filter((_, i) => i % 6 === 0), k, (t) => (t / YEARS) * 300, (v) => 94 - v * 0.9)}"/>`).join('')}</svg>`;
function results(ctx) {
  const { loc, L } = ctx, R = L.res, U = L.ui, path = urls.page(loc, 'results');
  const card = (k) => { const o = O[k], e = o.end; return `<article class="glass run"><h3>${esc(R.names[k])}</h3>${mini(o.log)}<p class="axis" dir="ltr"><span>${nf(loc, 0)}</span><span>${nf(loc, YEARS)}</span></p><p class="hit ${o.to}">${esc(fill(o.to === 'barren' ? R.lost : R.back, { y: nf(loc, o.years, 1) }))}</p><p>${esc(fill(R.end, { o: nf(loc, e.otters, 1), u: nf(loc, e.urchins), k: nf(loc, e.kelp * 100) }))}</p><a class="ghost" href="${urls.home(loc)}#s=${k}">${esc(R.open)}</a></article>`; };
  const body = `${hero(R.h, fill(R.lead, { n: nf(loc, YEARS) }), 'barren')}<div class="w"><ul class="legend">${KEYS.map((k) => `<li class="k-${k}"><i></i>${esc(U[k])}</li>`).join('')}</ul><section class="cards runs">${Object.keys(SCENARIOS).map(card).join('')}<article class="glass sum"><h3>${esc(R.sumH)}</h3><ul class="dots">${R.sum.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></article></section>
<section class="sec" id="mine"><h2>${esc(R.mineH)}</h2><p id="none">${esc(R.none)}</p><div class="cards runs" id="runs"></div><p class="mu">${esc(R.keep)}</p></section></div>`;
  return shell(ctx, { title: R.title, description: R.description, path, f: (l) => urls.page(l, 'results'), body, page: 'res', script: 'results.js', cfg: { loc: numLoc(loc), ui: { otters: U.otters, urchins: U.urchins, kelp: U.kelp, year: U.year, perKm: U.perKm, perM: U.perM, ev: U.ev }, res: { end: R.end, del: R.del, csv: R.csv, year: R.year } }, ld: [crumbs(ctx, L.nav.results, path)] });
}
function simple(ctx, p) {
  const { loc, L } = ctx, [h, ...ps] = L.pages[p]; let html = ps.map((x) => `<p>${esc(x).replace(/[\w.]+@[\w.]+\w/, (m) => `<a href="mailto:${m}" dir="ltr">${m}</a>`)}</p>`).join(''); if (p === 'privacy') html = adPrivacy(html, loc, 'BioSphere');
  return shell(ctx, { title: `${h} | BioSphere`, description: ps.join(' '), path: urls.page(loc, p), f: (l) => urls.page(l, p), body: `<div class="w txt plain"><h1>${esc(h)}</h1>${html}</div>`, page: 'simple', ld: [crumbs(ctx, h, urls.page(loc, p)), { '@context': 'https://schema.org', '@type': { about: 'AboutPage', contact: 'ContactPage' }[p] || 'WebPage', name: h, description: fitText(ps.join(' ')), inLanguage: loc, url: `${ctx.origin}${urls.page(loc, p)}`, publisher: { '@type': 'Organization', name: 'BioSphere', url: `${ctx.origin}/`, logo: `${ctx.origin}/img/icon-512.png` } }] });
}
export function notFound(ctx) { const { loc, L } = ctx, [h, t, b] = L.nf; return shell(ctx, { title: `${h} | BioSphere`, description: t, path: `/${loc}/404/`, robots: 'noindex', page: 'nf', body: `${hero(h, t, 'barren')}<div class="w"><p><a class="cta" href="${urls.home(loc)}">${esc(b)}</a></p></div>` }); }
const PAGES = { ecosystem, science, results };
const pageUrls = (l) => [urls.home(l), ...[...TOP, ...FOOT].map((p) => urls.page(l, p))];
export async function route(ctx, path) { const rest = path.replace(`/${ctx.loc}/`, '').replace(/\/$/, ''); if (rest === '') return { html: home(ctx) }; if (Object.hasOwn(PAGES, rest)) return { html: PAGES[rest](ctx) }; if (FOOT.includes(rest)) return { html: simple(ctx, rest) }; return { status: 404, html: notFound(ctx) }; }
export const staticPaths = (_d, locales) => locales.flatMap(pageUrls);
export const searchIndex = () => [...TOP, ...FOOT].map((p) => [p]);
export function sitemapFiles(origin, locales) {
  const rows = pageUrls(locales[0]).map((u) => { const at = (l) => `${origin}${u.replace(`/${locales[0]}/`, `/${l}/`)}`; return locales.map((l) => `<url><loc>${at(l)}</loc>${locales.map((x) => `<xhtml:link rel="alternate" hreflang="${x}" href="${at(x)}"/>`).join('')}<xhtml:link rel="alternate" hreflang="x-default" href="${at('en')}"/></url>`).join('\n'); }).join('\n');
  return { 'sitemap.xml': `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${rows}\n</urlset>\n` };
}
export function extraFiles() { const D = new URL('./brand/img/', import.meta.url), o = {}; for (const f of readdirSync(D)) o[f === 'og.png' ? 'og.png' : `img/${f}`] = readFileSync(new URL(f, D)); return o; }
// A plain-text map of the site for AI assistants, with the main results in words.
export const llmsTxt = (origin, locales) => { const u = (p) => origin + urls.page('en', p), R = EN.res; return `# BioSphere

> ${EN.home.description}

The model links three quantities: sea otters per km2, sea urchins in g per m2 of reef, and kelp as a share of a full forest. ${EN.eco.two[1]}

## Pages
- [${EN.nav.home}](${origin}/en/): ${EN.home.description}
- [${EN.nav.ecosystem}](${u('ecosystem')}): ${EN.eco.description}
- [${EN.nav.science}](${u('science')}): ${EN.sci.description}
- [${EN.nav.results}](${u('results')}): ${EN.res.description}

## Results of the model (not a forecast for a particular place)
${Object.entries(O).map(([k, o]) => `- ${R.names[k]}: ${clean(fill(o.to === 'barren' ? R.lost : R.back, { y: o.years.toFixed(1) }))}`).join('\n')}

## Known mismatch
- ${EN.sci.adak}

## Sources
${Object.values(SOURCES).map((s) => `- ${s.title}${s.doi ? ` https://doi.org/${s.doi}` : s.url ? ` ${s.url}` : ''}`).join('\n')}

## Languages
${locales.map((l) => `- [${NATIVE[l]}](${origin}/${l}/)`).join('\n')}
`; };
