// Tintory renderer: static pages for every color, family lists and client-side tools.
import { ogPng } from '../../tools/ogpng.mjs';
import { ogLocale, isRtl, NATIVE as NAMES, loadWords, fitTitle } from '../../tools/words.mjs';
import X_EN from './extra/i18n/en.mjs';
import X_RU from './extra/i18n/ru.mjs';
import { adxBlock } from '../../tools/adx.mjs';
import { adPrivacy } from '../../tools/adtext.mjs';
import H_EN from './hero/i18n/en.mjs';
import H_RU from './hero/i18n/ru.mjs';
import cfg from './site.config.mjs';
import COLORS from './data/colors.json' with { type: 'json' };
import { hexToRgb, rgbToHex, rgbToHsl, oklch, contrast, tints, shades, harmonies, simulate, CVD_TYPES, FAMILIES, textOn, fmt, distance, oklabToRgb } from './color.mjs';

export const ALL_LOCALES = cfg.locales;
const NATIVE = NAMES;
const HX = { en: H_EN, ru: H_RU, ...(await loadWords(new URL('./hero/i18n/', import.meta.url))) };
const EXTRA = { en: X_EN, ru: X_RU, ...(await loadWords(new URL('./extra/i18n/', import.meta.url))) };
const PAGE_SLUGS = ['about', 'privacy', 'terms', 'contact'];
export const TOOLS = { palette: 'palette-generator', contrast: 'contrast-checker', converter: 'color-converter', picker: 'image-color-picker', gradient: 'gradient-maker' };
const MAIL = 'info@soavtor.org';
export const PER = 120;

export const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const fill = (s, v) => String(s).replace(/\{(\w+)\}/g, (m, k) => (v[k] != null ? v[k] : m));
const strip = (s) => String(s).replace(/<[^>]+>/g, '');
const json = (o) => JSON.stringify(o).replace(/</g, '\\u003c');
export const slug = (s) => s.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[’']/g, '').replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// ---------- the color set ----------
const ALL = COLORS.map((c) => { const rgb = hexToRgb(c.id); const [L, C, h] = oklch(...rgb); return { ...c, rgb, L, C, h, s: `${slug(c.n)}-${c.id}` }; });
const BY_SLUG = new Map(ALL.map((c) => [c.s, c]));
const neutral = (c) => ['grey', 'white', 'black'].includes(c.f);
// Wall order: chromatic colors by hue band then lightness, neutrals last from light to dark.
export const WALL = [...ALL].sort((a, b) => (neutral(a) - neutral(b)) || (neutral(a) ? b.L - a.L : Math.floor(a.h / 15) - Math.floor(b.h / 15) || b.L - a.L));
const FAM = Object.fromEntries(FAMILIES.map((f) => [f, ALL.filter((c) => c.f === f).sort((a, b) => b.L - a.L)]));
const nearest = (rgb, n = 1, skip) => ALL.filter((c) => c !== skip).map((c) => [distance(rgb, c.rgb), c]).sort((a, b) => a[0] - b[0]).slice(0, n).map((x) => x[1]);
export const colorCount = ALL.length;

// ---------- urls ----------
export const urls = {
  home: (loc) => `/${loc}/`,
  color: (loc, c) => `/${loc}/color/${c.s}/`,
  family: (loc, f, p = 1) => `/${loc}/${f}/${p > 1 ? `page/${p}/` : ''}`,
  tool: (loc, t) => `/${loc}/${TOOLS[t]}/`,
  page: (loc, p) => `/${loc}/${p}/`,
};

// ---------- shell ----------
const MARK = '<svg viewBox="0 0 32 32" width="26" height="26" aria-hidden="true"><rect x="3" y="6" width="9" height="20" rx="2" fill="#e8553d"/><rect x="11.5" y="4" width="9" height="24" rx="2" fill="#f2c14e" transform="rotate(8 16 16)"/><rect x="20" y="6" width="9" height="20" rx="2" fill="#3a7bd5" transform="rotate(16 24 16)"/></svg>';
const ICON_SEARCH = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="2"/><path d="m20 20-4-4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
export function shell(ctx, { title, description, path, alts, body, ld = [], robots, accent, og = '/og.png', toolScript, fluid }) {
  const { loc, L, origin, assets } = ctx; const S = L.site;
  title = fitTitle(title); const canon = `${origin}${path}`;
  const altLinks = alts ? alts.map(([l, p]) => `<link rel="alternate" hreflang="${l}" href="${origin}${p}">`).join('') + `<link rel="alternate" hreflang="x-default" href="${origin}${alts.find(([l]) => l === 'en')[1]}">` : '';
  const langMenu = (alts || ctx.locales.map((l) => [l, urls.home(l)])).map(([l, p]) => `<a href="${p}" hreflang="${l}" lang="${l}"${l === loc ? ' aria-current="true"' : ''}><b>${l.toUpperCase()}</b> ${NATIVE[l]}</a>`).join('');
  const sub = ['ru', 'uk', 'kk'].includes(loc) ? 'cyrillic' : loc === 'vi' ? 'vietnamese' : 'latin';
  const cfg = { loc, none: S.none, copied: S.copied, colors: assets['colors.json'] };
  return `<!doctype html>
<html lang="${loc}"${isRtl(loc) ? ' dir="rtl"' : ''} data-theme="dark">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="robots" content="${robots || 'index,follow,max-image-preview:large'}">
<link rel="canonical" href="${canon}">${altLinks}
<meta property="og:type" content="website"><meta property="og:site_name" content="Tintory"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${canon}"><meta property="og:locale" content="${ogLocale(loc)}"><meta property="og:image" content="${origin}${og}"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="${accent || '#17181d'}">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preload" href="/assets/fonts/unbounded-${sub}-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<script>try{if(localStorage.getItem('tt.theme')==='light')document.documentElement.dataset.theme='light'}catch(e){}</script>
<link rel="stylesheet" href="${assets['site.css']}">
${ctx.adsense ? `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ctx.adsense}" crossorigin="anonymous"></script>` : ''}
${ld.map((j) => `<script type="application/ld+json">${json(j)}</script>`).join('')}
</head>
<body>
<a class="skip" href="#main">${esc(S.skip)}</a>
<header class="top"><div class="wrap">
<a class="logo" href="${urls.home(loc)}" aria-label="Tintory">${MARK}<span>Tintory</span></a><span class="logo-sub">${esc((HX[loc] || HX.en).sub)}</span>
<nav class="nav" aria-label="main"><a href="${urls.tool(loc, 'palette')}">${esc((HX[loc] || HX.en).nav[0])}</a><a href="${urls.home(loc)}#tools">${esc((HX[loc] || HX.en).nav[1])}</a><a href="${urls.home(loc)}#wall">${esc((HX[loc] || HX.en).nav[2])}</a><a href="${urls.page(loc, 'about')}">${esc((HX[loc] || HX.en).nav[3])}</a></nav>
<form class="find" role="search" data-find><label class="sr" for="q">${esc(S.search)}</label>${ICON_SEARCH}<input id="q" type="search" autocomplete="off" spellcheck="false" placeholder="${esc(S.search)}"><ul class="find-res" role="listbox"></ul></form>
<details class="lang"><summary aria-label="${esc(S.lang)}">${loc.toUpperCase()}</summary><div class="lang-menu">${langMenu}</div></details>
<button class="theme" type="button" data-theme-toggle aria-label="${esc(S.theme)}"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><circle cx="12" cy="12" r="5" fill="currentColor"/><path d="M12 1v3M12 20v3M1 12h3M20 12h3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1" stroke="currentColor" stroke-width="2"/></svg></button>
</div><div class="spectrum" aria-hidden="true"></div></header>
<main id="main">${body}</main>
${adxBlock(ctx.adsterra, ctx.loc)}
<footer class="foot"><div class="wrap">
<div><a class="logo" href="${urls.home(loc)}">${MARK}<span>Tintory</span></a><p>${esc(S.tagline)}</p></div>
<nav aria-label="footer"><ul>${FAMILIES.map((f) => `<li><a href="${urls.family(loc, f)}">${esc(L.fam[f])}</a></li>`).join('')}</ul><ul>${Object.keys(TOOLS).map((t) => `<li><a href="${urls.tool(loc, t)}">${esc(L.tools[t][0])}</a></li>`).join('')}</ul><ul>${PAGE_SLUGS.map((p) => `<li><a href="${urls.page(loc, p)}">${esc(S.legal[p])}</a></li>`).join('')}<li><a href="mailto:${MAIL}">${MAIL}</a></li></ul></nav>
<p class="foot-note">${esc(S.footer)}</p>
</div></footer>
<script type="application/json" id="tt-config">${json(cfg)}</script>
<script type="module" src="${assets['app.js']}"></script>${toolScript ? `<script type="module" src="${assets['tools.js']}"></script>` : ''}${fluid ? `<script type="module" src="${assets['fluid.js']}"></script>` : ''}
</body></html>`;
}
const crumbs = (items) => `<nav class="crumbs" aria-label="breadcrumb">${items.map(([n, h], i) => (i < items.length - 1 ? `<a href="${h}">${esc(n)}</a>` : `<span aria-current="page">${esc(n)}</span>`)).join('<i aria-hidden="true">/</i>')}</nav>`;
const crumbLd = (ctx, items) => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items.map(([n, h], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: `${ctx.origin}${h}` })) });
const sw = (ctx, rgb, { label = '', link = true, cls = '' } = {}) => {
  const hex = fmt.hex(rgb); const named = link ? nearest(rgb)[0] : null;
  return `<li class="sw ${cls}"><button type="button" class="chip" style="--c:${hex};--t:${textOn(rgb)}" data-copy="${hex}" aria-label="${esc(`${ctx.L.site.copy} ${hex}`)}"><span>${hex}</span></button>${label ? `<small>${esc(label)}</small>` : ''}${named ? `<a href="${urls.color(ctx.loc, named)}">${esc(named.n)}</a>` : ''}</li>`;
};
const tile = (ctx, c) => `<li><a href="${urls.color(ctx.loc, c)}" style="--c:#${c.id};--t:${textOn(c.rgb)}"><b>${esc(c.n)}</b><span>#${c.id.toUpperCase()}</span></a></li>`;
const alt = (ctx, fn) => ctx.locales.map((l) => [l, fn(l)]);

// ---------- home ----------
function home(ctx) {
  const { loc, L } = ctx; const H = L.home;
  // The chart: one column per 15° hue band (lightest on top), neutrals last.
  const bands = Array.from({ length: 24 }, () => []); const greys = [];
  for (const c of ALL) (neutral(c) || c.C < 0.035 ? greys : bands[Math.floor(c.h / 15) % 24]).push(c);
  const col = (list) => `<div class="col">${list.sort((a, b) => b.L - a.L).map((c) => `<a href="${urls.color(loc, c)}" style="--c:#${c.id}" title="${esc(c.n)} #${c.id.toUpperCase()}"><span class="sr">${esc(c.n)}</span></a>`).join('')}</div>`;
  const wall = bands.filter((b) => b.length).map(col).join('') + col(greys);
  const fams = FAMILIES.map((f) => { const list = FAM[f]; const pick = [0, 0.25, 0.5, 0.75, 1].map((t) => list[Math.min(list.length - 1, Math.round(t * (list.length - 1)))]); return `<li><a href="${urls.family(loc, f)}" style="--c:#${pick[2].id}"><span class="fan">${pick.map((c) => `<i style="--c:#${c.id}"></i>`).join('')}</span><b>${esc(L.fam[f])}</b><small>${list.length}</small></a></li>`; }).join('');
  const tools = Object.keys(TOOLS).map((t) => `<li><a href="${urls.tool(loc, t)}"><b>${esc(L.tools[t][0])}</b><span>${esc(L.tools[t][1])}</span></a></li>`).join('');
  const start = BY_SLUG.get('coral-ff7f50') || ALL[0];
  const X = HX[loc] || HX.en;
  const PAL = [['F97316', 'FB923C', 'F43F5E', 'E11D48', 'BE185D'], ['BAE6FD', '7DD3FC', '38BDF8', '0284C7', '1D4ED8'], ['D9F99D', 'A3E635', '4ADE80', '16A34A', '166534'], ['E9D5FF', 'C084FC', 'A855F7', '7E22CE', '581C87']];
  const day = ALL.filter((c) => c.C > 0.12 && c.L > 0.45 && c.L < 0.8); const dayList = day.filter((_, i) => i % Math.max(1, Math.floor(day.length / 120)) === 0).slice(0, 120).map((c) => [c.id, c.n, urls.color(loc, c)]);
  const d0 = dayList[0];
  const ic = { pal: '<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="13" fill="conic-gradient(red,yellow)"/><path d="M16 3a13 13 0 0 1 11.3 6.5L16 16z" fill="#ff5b5b"/><path d="M27.3 9.5A13 13 0 0 1 27.3 22.5L16 16z" fill="#ffc93c"/><path d="M27.3 22.5A13 13 0 0 1 16 29V16z" fill="#4ade80"/><path d="M16 29a13 13 0 0 1-11.3-6.5L16 16z" fill="#38bdf8"/><path d="M4.7 22.5a13 13 0 0 1 0-13L16 16z" fill="#6366f1"/><path d="M4.7 9.5A13 13 0 0 1 16 3v13z" fill="#d946ef"/><circle cx="16" cy="16" r="5.5" fill="#15161f"/></svg>', drop: '<svg viewBox="0 0 32 32" aria-hidden="true"><defs><linearGradient id="dg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7dd3fc"/><stop offset="1" stop-color="#2563eb"/></linearGradient></defs><path d="M16 3C11 11 8 15 8 20a8 8 0 0 0 16 0c0-5-3-9-8-17z" fill="url(#dg)"/></svg>', grid: '<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="4" y="4" width="11" height="11" rx="2.5" fill="#f43f5e"/><rect x="17" y="4" width="11" height="11" rx="2.5" fill="#3b82f6"/><rect x="4" y="17" width="11" height="11" rx="2.5" fill="#facc15"/><rect x="17" y="17" width="11" height="11" rx="2.5" fill="#22c55e"/></svg>' };
  const ARR = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const toolRow = (t, icon) => `<li><a href="${urls.tool(loc, t)}"><span class="tx-ic">${icon}</span><span><b>${esc(L.tools[t][0])}</b><small>${esc(L.tools[t][1])}</small></span>${ARR}</a></li>`;
  const body = `<section class="tx">
<div class="tx-glow" aria-hidden="true"></div><canvas class="tx-fluid" data-fluid aria-hidden="true"></canvas>
<div class="tx-in">
<div class="tx-copy"><p class="tx-tag"><span aria-hidden="true">✦</span>${esc(X.tag)}</p>
<h1>${esc(X.h1[0])}<em>${esc(X.h1[1])}</em></h1><p class="tx-lead">${esc(X.lead)}</p>
<div class="tx-cta"><a class="tx-btn" href="${urls.tool(loc, 'palette')}"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M12 3a9 9 0 0 0 0 18c1.1 0 1.6-.8 1.6-1.6 0-.5-.2-.8-.4-1.1-.3-.3-.4-.6-.4-1 0-.9.7-1.6 1.6-1.6H16a5 5 0 0 0 5-5C21 6.6 17 3 12 3z" fill="currentColor"/><circle cx="7.5" cy="11" r="1.4" fill="#f97316"/><circle cx="10" cy="7" r="1.4" fill="#a855f7"/><circle cx="14.5" cy="7" r="1.4" fill="#3b82f6"/></svg>${esc(X.go)} ${ARR}</a><a class="tx-more" href="#wall"><i aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18"><path d="M8 5v14l11-7z" fill="currentColor"/></svg></i>${esc(X.more)}</a></div></div>
<aside class="tx-day" data-day='${json(dayList)}'><p class="tx-day-h"><span aria-hidden="true">☀</span>${esc(X.day)}</p><b class="tx-day-hex" data-day-hex>#${d0[0].toUpperCase()}</b><span class="tx-day-n" data-day-n>${esc(d0[1])}</span><div class="tx-day-ramp" data-day-ramp style="--c:#${d0[0]}"><i></i><i></i><i></i><i></i><i></i></div><a class="tx-day-go" href="${d0[2]}" data-day-go>${esc(X.open)} ${ARR}</a></aside>
</div>
<div class="tx-row">
<a class="tx-col" href="${urls.tool(loc, 'palette')}"><img src="https://upload.wikimedia.org/wikipedia/commons/thumb/c/c5/Moraine_Lake_17092005.jpg/960px-Moraine_Lake_17092005.jpg" alt="" loading="lazy" decoding="async"><span class="tx-col-t"><svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M3 16l5-5 4 4 3-3 6 6" fill="none" stroke="currentColor" stroke-width="1.6"/></svg><span><b>${esc(X.col)}</b><small>${esc(X.colS)}</small></span></span><span class="tx-col-go">${ARR}</span></a>
<ul class="tx-tools">${toolRow('palette', ic.pal)}${toolRow('contrast', ic.drop)}${toolRow('converter', ic.grid)}</ul>
<div class="tx-pop"><div class="tx-pop-h"><b>${esc(X.pop)}</b><a href="${urls.tool(loc, 'palette')}">${esc(X.all)} ${ARR}</a></div><ul>${PAL.map((p, i) => `<li><a href="${urls.tool(loc, 'palette')}#${p.join('-')}"><span class="tx-sw">${p.map((h) => `<i style="background:#${h}"></i>`).join('')}</span><b>${esc(X.p[i])}</b><code>#${p[0]}</code></a></li>`).join('')}</ul></div>
</div>
<p class="tx-scroll"><i aria-hidden="true"></i>${esc(X.scroll)}</p>
</section>
<section class="wall-wrap" id="wall" aria-label="${esc(fill(H.map, { n: ALL.length }))}"><div class="chart">${wall}</div><p class="wrap wall-cap">${esc(fill(H.map, { n: ALL.length }))}</p></section>
<section class="wrap block"><h2>${esc(H.families)}</h2><ul class="fams">${fams}</ul></section>
<section class="wrap block" id="tools"><h2>${esc(H.tools)}</h2><ul class="tool-list">${tools}</ul></section>`;
  return shell(ctx, { title: H.title, description: fill(H.description, { n: ALL.length }), path: urls.home(loc), alts: alt(ctx, urls.home), body, fluid: true, ld: [{ '@context': 'https://schema.org', '@type': 'WebSite', name: 'Tintory', url: `${ctx.origin}${urls.home(loc)}`, inLanguage: loc }] });
}

// ---------- color ----------
// The same hue and chroma at 13 lightness steps (chroma eased back where sRGB runs out), each mapped to its nearest named color.
const okRgb = (L, C, h) => { const r = (h * Math.PI) / 180; for (let k = C; k >= 0; k -= 0.005) { const x = oklabToRgb(L, k * Math.cos(r), k * Math.sin(r)); if (x.every((v) => v >= -0.5 && v <= 255.5)) return x; } return oklabToRgb(L, 0, 0); };
function ramp(c) {
  const steps = Array.from({ length: 13 }, (_, i) => 0.96 - i * 0.06); const at = steps.reduce((b, L, i) => (Math.abs(L - c.L) < Math.abs(steps[b] - c.L) ? i : b), 0);
  return steps.map((L, i) => (i === at ? [c, true] : [nearest(okRgb(L, c.C, c.h), 1, c)[0], false]));
}
function colorPage(ctx, c) {
  const { loc, L } = ctx; const P = L.color; const rgb = c.rgb; const hex = fmt.hex(rgb); const t = textOn(rgb);
  const [, s, l] = rgbToHsl(...rgb);
  const tone = P.tones[c.L < 0.3 ? 0 : c.L < 0.47 ? 1 : c.L < 0.68 ? 2 : c.L < 0.84 ? 3 : 4]; const sat = P.sats[c.C < 0.03 ? 0 : c.C < 0.08 ? 1 : c.C < 0.15 ? 2 : 3];
  const famName = L.fam[c.f];
  const codes = ['hex', 'rgb', 'hsl', 'hsv', 'cmyk', 'lab', 'oklch'].map((k) => `<div><dt>${k.toUpperCase()}</dt><dd><code>${esc(fmt[k](rgb))}</code><button type="button" class="cp" data-copy="${esc(fmt[k](rgb))}">${esc(L.site.copy)}</button></dd></div>`).join('');
  const cw = contrast(rgb, [255, 255, 255]), cb = contrast(rgb, [0, 0, 0]);
  const mark = (ok) => `<span class="${ok ? 'ok' : 'no'}">${esc(ok ? P.pass : P.fail)}</span>`;
  const textCard = (name, fg, r) => `<figure class="txc" style="--c:${hex};--t:${fg}"><p>Aa</p><figcaption><b>${esc(name)}</b> ${esc(fill(P.ratio, { r: r.toFixed(2) }))}<ul><li>${esc(P.aa)} ${mark(r >= 4.5)}</li><li>${esc(P.aaa)} ${mark(r >= 7)}</li><li>${esc(P.large)} ${mark(r >= 3)}</li></ul></figcaption></figure>`;
  const H = harmonies(rgb);
  const harm = Object.entries(H).map(([k, list]) => `<div class="harm"><h3>${esc(P.h[k])}</h3><ul class="row">${sw(ctx, rgb, { link: false, cls: 'base' })}${list.map((x) => sw(ctx, x)).join('')}</ul></div>`).join('');
  const cvd = [...CVD_TYPES, 'achromatopsia'].map((k) => { const x = simulate(rgb, k); return `<li><span class="cvd-sw" style="--c:${fmt.hex(x)}"></span><small>${esc(P.cv[k])}</small><code>${fmt.hex(x)}</code></li>`; }).join('');
  const sim = nearest(rgb, 9, c).map((x) => tile(ctx, x)).join('');
  const comp = nearest(H.complementary[0])[0]; const ana = H.analogous.map((x) => nearest(x)[0]);
  const best = cw >= cb ? [P.textWhite, cw] : [P.textBlack, cb];
  const qa = [
    [fill(P.q1, { name: c.n }), fill(P.a1, { name: c.n, hex, rgb: fmt.rgb(rgb), hsl: fmt.hsl(rgb) })],
    [fill(P.q2, { name: c.n }), fill(P.a2, { comp: `<a href="${urls.color(loc, comp)}">${esc(comp.n)}</a> (${fmt.hex(H.complementary[0])})`, ana: ana.map((x, i) => `<a href="${urls.color(loc, x)}">${esc(x.n)}</a> (${fmt.hex(H.analogous[i])})`).join(', ') })],
    [fill(P.q3, { name: c.n }), fill(P.a3, { best: best[0], ratio: best[1].toFixed(2), verdict: best[1] >= 4.5 ? P.pass : P.fail })],
  ];
  const items = [[L.site.home, urls.home(loc)], [famName, urls.family(loc, c.f)], [c.n, urls.color(loc, c)]];
  const body = `<section class="swatch-hero" style="--c:${hex};--t:${t}"><div class="wrap">${crumbs(items)}
<h1>${esc(c.n)}</h1><p class="big-hex"><button type="button" data-copy="${hex}">${hex}</button></p>
<p class="traits"><span>${esc(P.tone)}: ${esc(tone)}</span><span>${esc(P.sat)}: ${esc(sat)}</span><span>${esc(P.family)}: <a href="${urls.family(loc, c.f)}">${esc(famName)}</a></span></p></div>
<ol class="lramp" aria-label="${esc(P.tone)}">${ramp(c).map(([x, here]) => `<li${here ? ' aria-current="true"' : ''}><a href="${urls.color(loc, x)}" style="--c:#${x.id}" title="${esc(x.n)} #${x.id.toUpperCase()}"><span class="sr">${esc(x.n)}</span></a></li>`).join('')}</ol></section>
<div class="wrap color-body">
<section class="panel codes"><h2>${esc(P.codes)}</h2><dl>${codes}</dl></section>
<section class="panel"><h2>${esc(P.text)}</h2><div class="tx-pair">${textCard(P.textWhite, '#ffffff', cw)}${textCard(P.textBlack, '#000000', cb)}</div></section>
<section class="panel wide"><h2>${esc(P.tints)} · ${esc(P.shades)}</h2><p class="note">${esc(P.tintsNote)}</p><ul class="ramp">${tints(rgb).reverse().map((x) => sw(ctx, x, { link: false })).join('')}${sw(ctx, rgb, { link: false, cls: 'base' })}${shades(rgb).map((x) => sw(ctx, x, { link: false })).join('')}</ul></section>
<section class="panel wide"><h2>${esc(P.harm)}</h2><p class="note">${esc(P.harmNote)}</p>${harm}</section>
<section class="panel wide"><h2>${esc(P.cvd)}</h2><p class="note">${esc(P.cvdNote)}</p><ul class="cvd">${cvd}</ul></section>
<section class="panel wide"><h2>${esc(P.similar)}</h2><ul class="tiles">${sim}</ul></section>
<section class="panel"><h2>${esc(P.css)}</h2><pre><code>.brand {\n  color: ${hex};\n  background: ${fmt.rgb(rgb)};\n  border-color: ${fmt.oklch(rgb)};\n}</code></pre></section>
<section class="panel faq"><h2>${esc(L.site.faq)}</h2>${qa.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${a}</p></details>`).join('')}</section>
</div>`;
  const ld = [crumbLd(ctx, items), { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: qa.map(([q, a]) => ({ '@type': 'Question', name: strip(q), acceptedAnswer: { '@type': 'Answer', text: strip(a) } })) }];
  return shell(ctx, { title: `${fill(P.title, { name: c.n, hex })} — Tintory`, description: fill(P.desc, { name: c.n, hex, rgb: fmt.rgb(rgb).slice(4, -1), hsl: fmt.hsl(rgb).slice(4, -1) }), path: urls.color(loc, c), alts: alt(ctx, (lc) => urls.color(lc, c)), body, ld, accent: hex, og: `/og/${c.id}.png` });
}

// ---------- family ----------
function familyPage(ctx, f, p) {
  const { loc, L } = ctx; const list = FAM[f]; const pages = Math.max(1, Math.ceil(list.length / PER));
  if (p < 1 || p > pages) return null;
  const items = [[L.site.home, urls.home(loc)], [L.fam[f], urls.family(loc, f)]];
  const title = p > 1 ? `${L.fam[f]} — ${fill(L.site.page, { n: p })}` : L.fam[f];
  const nav = pages > 1 ? `<nav class="pager">${Array.from({ length: pages }, (_, i) => (i + 1 === p ? `<span aria-current="page">${i + 1}</span>` : `<a href="${urls.family(loc, f, i + 1)}">${i + 1}</a>`)).join('')}</nav>` : '';
  const body = `<div class="wrap">${crumbs(items)}<header class="list-head"><h1>${esc(title)}</h1><p class="lead">${esc(fill(L.famDesc, { n: list.length, f: L.fam[f] }))}</p></header><ul class="tiles big">${list.slice((p - 1) * PER, p * PER).map((c) => tile(ctx, c)).join('')}</ul>${nav}</div>`;
  return shell(ctx, { og: `/og/${f}.png`, title: `${title} — Tintory`, description: fill(L.famDesc, { n: list.length, f: L.fam[f] }), path: urls.family(loc, f, p), alts: p === 1 ? alt(ctx, (lc) => urls.family(lc, f)) : null, body, ld: [crumbLd(ctx, items)], robots: p > 1 ? 'noindex,follow' : undefined });
}

// ---------- tools (markup only; behaviour in app/tools.js) ----------
function toolPage(ctx, t) {
  const { loc, L } = ctx; const T = L.tools; const [name, lead] = T[t]; const E = EXTRA[loc], more = E?.tools[t];
  const ui = {
    palette: `<div class="tool" data-tool="palette"><div class="tool-bar"><label>${esc(T.base)} <input type="color" value="#3a7bd5" data-base></label><label>${esc(T.mode)} <select data-mode>${Object.entries(T.modes).map(([k, v]) => `<option value="${k}">${esc(v)}</option>`).join('')}</select></label><button class="btn" type="button" data-gen>${esc(T.generate)}</button></div><ol class="palette" data-out></ol></div>`,
    contrast: `<div class="tool" data-tool="contrast"><div class="tool-bar"><label>${esc(T.text)} <input type="color" value="#1b1b1f" data-fg></label><label>${esc(T.background)} <input type="color" value="#f2c14e" data-bg></label><button class="btn ghost" type="button" data-swap>${esc(T.swap)}</button></div><div class="preview" data-prev><p class="pv-big">${esc(T.sample)}</p><p>${esc(T.sample)}</p></div><p class="ratio" data-ratio></p><ul class="checks" data-checks></ul></div>`,
    converter: `<div class="tool" data-tool="converter"><div class="tool-bar"><label class="grow">${esc(T.input)} <input type="text" value="#3A7BD5" data-in spellcheck="false"></label><span class="dot" data-dot></span></div><dl class="conv" data-out></dl></div>`,
    picker: `<div class="tool" data-tool="picker"><label class="drop" data-drop><input type="file" accept="image/*" data-file hidden><span>${esc(T.drop)}</span></label><canvas data-canvas hidden></canvas><p class="note">${esc(T.pickHint)}</p><ol class="palette" data-out></ol></div>`,
    gradient: `<div class="tool" data-tool="gradient"><div class="tool-bar"><label>${esc(T.from)} <input type="color" value="#e8553d" data-a></label><label>${esc(T.via)} <input type="color" value="#f2c14e" data-b></label><label>${esc(T.to)} <input type="color" value="#3a7bd5" data-c></label><label>${esc(T.angle)} <input type="range" min="0" max="360" value="90" data-angle></label><label>${esc(T.space)} <select data-space><option value="oklch">OKLCH</option><option value="srgb">sRGB</option></select></label></div><div class="grad" data-grad></div><pre><code data-css></code></pre><button class="btn" type="button" data-copy-css>${esc(L.site.copy)}</button></div>`,
  }[t];
  const items = [[L.site.home, urls.home(loc)], [name, urls.tool(loc, t)]];
  const body = `<div class="wrap">${crumbs(items)}<header class="list-head"><h1>${esc(name)}</h1><p class="lead">${esc(lead)}</p></header>${ui}${more ? `<section class="tool-how"><h2>${esc(E.how)}</h2>${more.p.map((x) => `<p>${esc(x)}</p>`).join('')}</section><section class="faq tool-how"><h2>${esc(E.faq)}</h2>${more.q.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</section>` : ''}</div>`;
  return shell(ctx, { title: `${name} — Tintory`, description: lead, path: urls.tool(loc, t), alts: alt(ctx, (lc) => urls.tool(lc, t)), body, ld: [crumbLd(ctx, items), { '@context': 'https://schema.org', '@type': 'WebApplication', name, applicationCategory: 'DesignApplication', operatingSystem: 'Any', offers: { '@type': 'Offer', price: '0' } }, ...(more ? [{ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: more.q.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }] : [])], toolScript: true });
}

function simplePage(ctx, p) {
  const { loc, L } = ctx; const P = L.pages[p];
  const items = [[L.site.home, urls.home(loc)], [P.h1, urls.page(loc, p)]];
  const body = `<div class="wrap narrow">${crumbs(items)}<h1>${esc(P.h1)}</h1><div class="prose">${p === 'privacy' ? adPrivacy(P.body, loc, 'Tintory') : P.body}${p === 'contact' ? `<p><a class="btn" href="mailto:${MAIL}">${MAIL}</a></p>` : ''}</div></div>`;
  return shell(ctx, { title: P.title, description: P.description, path: urls.page(loc, p), alts: alt(ctx, (lc) => urls.page(lc, p)), body, ld: [crumbLd(ctx, items)] });
}
export function notFound(ctx) {
  const { loc, L } = ctx;
  return shell(ctx, { title: `${L.site.notFound} — Tintory`, description: L.site.notFoundText, path: `/${loc}/404/`, body: `<div class="wrap narrow nf"><p class="nf-code">404</p><h1>${esc(L.site.notFound)}</h1><p>${esc(L.site.notFoundText)}</p><p><a class="btn" href="${urls.home(loc)}">Tintory</a></p></div>`, robots: 'noindex' });
}

// ---------- router ----------
export async function route(ctx, path) {
  const parts = path.split('/').filter(Boolean).slice(1);
  const out = (h) => (h ? { html: h } : { html: notFound(ctx), status: 404 });
  if (!parts.length) return out(home(ctx));
  const [a, b, c] = parts;
  if (a === 'color' && b && parts.length === 2) { const col = BY_SLUG.get(b); return out(col && colorPage(ctx, col)); }
  if (FAMILIES.includes(a)) { const p = !b ? 1 : b === 'page' && /^\d+$/.test(c || '') && parts.length === 3 ? +c : 0; return out(p && familyPage(ctx, a, p)); }
  const tool = Object.keys(TOOLS).find((k) => TOOLS[k] === a); if (tool && parts.length === 1) return out(toolPage(ctx, tool));
  if (PAGE_SLUGS.includes(a) && parts.length === 1) return out(simplePage(ctx, a));
  return out(null);
}
export function coreUrls(loc) {
  return [urls.home(loc), ...FAMILIES.map((f) => urls.family(loc, f)), ...Object.keys(TOOLS).map((t) => urls.tool(loc, t)), ...PAGE_SLUGS.map((p) => urls.page(loc, p))];
}
export function staticPaths(_data, locales) {
  const out = [];
  for (const loc of locales) {
    out.push(...coreUrls(loc));
    for (const f of FAMILIES) for (let p = 2; p <= Math.ceil(FAM[f].length / PER); p++) out.push(urls.family(loc, f, p));
    for (const c of ALL) out.push(urls.color(loc, c));
  }
  return out;
}
// Search index for the header box: [name, hex, slug].
export const searchIndex = () => ALL.map((c) => [c.n, c.id, c.s]);
export function sitemapFiles(origin, locales, built) {
  const files = {}; const list = [];
  for (const loc of locales) {
    const u = [...coreUrls(loc), ...ALL.map((c) => urls.color(loc, c))];
    files[`sitemaps/${loc}.xml`] = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${u.map((x) => `<url><loc>${origin}${x}</loc><lastmod>${built}</lastmod></url>`).join('\n')}\n</urlset>`;
    list.push(`sitemaps/${loc}.xml`);
  }
  files['sitemap.xml'] = `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${list.map((f) => `<sitemap><loc>${origin}/${f}</loc></sitemap>`).join('\n')}\n</sitemapindex>`;
  return files;
}
export { rgbToHex };

// Share pictures: the color itself with its lighter and darker steps, a family as a fan, the site as a spectrum.
const strip5 = (list, y, h) => list.map((rgb, i) => [i * (1200 / list.length), y, 1200 / list.length + 1, h, rgb]);
export const extraFiles = () => {
  const out = { 'og.png': ogPng([[0, 0, 1200, 630, [20, 21, 26]], ...strip5(WALL.filter((c) => c.C > 0.12).filter((_, i, a) => i % Math.ceil(a.length / 60) === 0).map((c) => c.rgb), 0, 630)]) };
  for (const f of FAMILIES) { const l = FAM[f]; const n = Math.min(24, l.length); out[`og/${f}.png`] = ogPng([[0, 0, 1200, 630, l[0].rgb], ...strip5(Array.from({ length: n }, (_, i) => l[Math.floor(i * l.length / n)].rgb), 0, 630)]); }
  for (const c of ALL) out[`og/${c.id}.png`] = ogPng([[0, 0, 1200, 630, c.rgb], ...strip5([...tints(c.rgb).reverse().slice(-4), c.rgb, ...shades(c.rgb).slice(0, 4)], 500, 130)]);
  return out;
};
