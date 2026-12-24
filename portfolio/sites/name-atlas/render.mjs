// Onomia v2 — Global name intelligence. Static renderer for tools/static/export.mjs (assets-only Workers).
// Pages: home, name profile (documented names), client profile shell (all other names), map, sound, trends,
// network, discover, compare, saved, A–Z, gender lists, origins, info pages, 404. Data files for the browser
// (search index per locale, record shards, map geometry, discover facets) come from extraFiles().
import { adxBlock } from '../../tools/adx.mjs';
import { adPrivacy } from '../../tools/adtext.mjs';
import { ui, hasUI } from './i18n/ui.mjs';
import { RECORDS, BY, PAGES, POPMETA, GEO, popFacts, shardOf, SHARDS, syllables, fold, originCounts } from './data.mjs';

export const L40 = ['en', 'es', 'de', 'fr', 'pt', 'it', 'nl', 'pl', 'tr', 'ru', 'uk', 'kk', 'vi', 'id', 'zh', 'ja', 'ko', 'ar', 'hi', 'th', 'cs', 'sv', 'he', 'fa', 'ro', 'hu', 'el', 'fi', 'da', 'nb', 'sk', 'hr', 'sr', 'bg', 'ms', 'lt', 'lv', 'et', 'bn', 'sw'];
export const ALL_LOCALES = L40.filter(hasUI);
const RTL = new Set(['ar', 'he', 'fa']);
const _lf = new Map();
// Nouns keep their capital in German; elsewhere they sit lower-case inside a sentence.
const lcN = (s, loc) => (loc === 'de' ? s : s.toLocaleLowerCase(loc));
export const listJoin = (arr, loc) => { if (!arr.length) return ''; let f = _lf.get(loc); if (!f) { try { f = new Intl.ListFormat(loc, { style: 'long', type: 'conjunction' }); } catch { f = { format: (a) => a.join(', ') }; } _lf.set(loc, f); } return f.format(arr); };

const MAIL = 'info@soavtor.org';
const TOOLS = ['map', 'sound', 'trends', 'network', 'discover', 'compare', 'saved'];
const PAGE_SLUGS = ['about', 'methodology', 'privacy', 'terms', 'contact'];
const LETTERS = 'abcdefghijklmnopqrstuvwxyz'.split('');

export const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const fill = (s, v = {}) => String(s ?? '').replace(/\{(\w+)\}/g, (m, k) => (k in v ? v[k] : m));
const jsonAttr = (o) => esc(JSON.stringify(o));

export const urls = {
  home: (l) => `/${l}/`, name: (l, k) => `/${l}/name/${k}/`, shell: (l, k) => `/${l}/name/?n=${encodeURIComponent(k)}`,
  tool: (l, t) => `/${l}/${t}/`, letter: (l, x) => `/${l}/names/${x}/`, names: (l) => `/${l}/names/`,
  gender: (l, g) => `/${l}/${g}/`, origins: (l) => `/${l}/origins/`, origin: (l, c) => `/${l}/origin/${c}/`, page: (l, p) => `/${l}/${p}/`,
};
const nameUrl = (l, r) => (r.pg ? urls.name(l, r.k) : urls.shell(l, r.k));
export const disp = (r, l) => (r.L && r.L[l]) || r.n;

// ---------- Intl helpers (names of languages, regions, scripts in the page language) ----------
const DN = new Map();
const dn = (loc, type) => { const key = loc + type; if (!DN.has(key)) { try { DN.set(key, new Intl.DisplayNames([loc === 'nb' ? 'nb' : loc, 'en'], { type, fallback: 'code' })); } catch { DN.set(key, null); } } return DN.get(key); };
const cap = (s, l) => (s ? s.charAt(0).toLocaleUpperCase(l) + s.slice(1) : s);
export function langName(code, l) { if (!code) return ''; if (code.startsWith('~')) return code.slice(1); try { const v = dn(l, 'language')?.of(code); return v && v !== code ? cap(v, l) : code; } catch { return code; } }
export function regionName(iso, l) { try { return dn(l, 'region')?.of(iso) || iso; } catch { return iso; } }
export function scriptName(code, l) { if (!/^[A-Z][a-z]{3}$/.test(code)) return code; try { return cap(dn(l, 'script')?.of(code) || code, l); } catch { return code; } }
const NATIVE = Object.fromEntries(L40.map((l) => [l, cap(dn(l, 'language')?.of(l) || l, l)]));
const nf = (l) => new Intl.NumberFormat(l);

// Script of a string (for the stage and form ribbons).
const SCRIPTS = [['Cyrl', /\p{Script=Cyrillic}/u], ['Grek', /\p{Script=Greek}/u], ['Hebr', /\p{Script=Hebrew}/u], ['Arab', /\p{Script=Arabic}/u], ['Deva', /\p{Script=Devanagari}/u], ['Beng', /\p{Script=Bengali}/u], ['Thai', /\p{Script=Thai}/u], ['Hang', /\p{Script=Hangul}/u], ['Jpan', /[\p{Script=Hiragana}\p{Script=Katakana}]/u], ['Hani', /\p{Script=Han}/u], ['Geor', /\p{Script=Georgian}/u], ['Armn', /\p{Script=Armenian}/u], ['Latn', /\p{Script=Latin}/u]];
export const scriptOf = (s) => (SCRIPTS.find(([, re]) => re.test(s)) || ['Zyyy'])[0];
// One spelling per writing system, preferring the locale order that represents each script best.
const SCRIPT_PREF = ['en', 'ru', 'el', 'he', 'ar', 'hi', 'bn', 'th', 'ko', 'ja', 'zh', 'fa', 'uk', 'sr', 'bg', 'kk'];
export function forms(r) {
  const seen = new Map();
  const add = (v, l) => { if (!v) return; const sc = scriptOf(v); const key = `${sc}:${v}`; if ([...seen.values()].some((x) => x.v === v)) return; if (![...seen.values()].some((x) => x.sc === sc) || sc !== 'Latn') seen.set(key, { v, sc, l }); };
  add(r.n, 'en');
  for (const l of SCRIPT_PREF) add(r.L?.[l], l);
  for (const v of r.nat || []) add(v, null);
  for (const l of L40) add(r.L?.[l], l);
  // keep at most two forms per script and twelve in all
  const per = new Map(); const out = [];
  for (const f of seen.values()) { const n = per.get(f.sc) || 0; if (n < (f.sc === 'Latn' ? 3 : 2)) { per.set(f.sc, n + 1); out.push(f); } }
  return out.slice(0, 12);
}

// ---------- shared bits ----------
const icon = (n) => {
  const P = {
    search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>', play: '<path d="M8 5.5v13l10-6.5z"/>', stop: '<rect x="7" y="7" width="10" height="10" rx="1.5"/>',
    save: '<path d="M7 4h10v16l-5-3.5L7 20z"/>', compare: '<path d="M8 4v16M16 4v16M4 8h8M12 16h8"/>', share: '<circle cx="6" cy="12" r="2.2"/><circle cx="18" cy="6" r="2.2"/><circle cx="18" cy="18" r="2.2"/><path d="m8 11 8-4M8 13l8 4"/>',
    globe: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c3 3 3 14 0 17M12 3.5c-3 3-3 14 0 17"/>', plus: '<path d="M12 5v14M5 12h14"/>', x: '<path d="m6 6 12 12M18 6 6 18"/>',
    wave: '<path d="M3 12h2M7 8v8M11 5v14M15 9v6M19 11v2"/>', menu: '<path d="M4 7h16M4 12h16M4 17h16"/>', shuffle: '<path d="M4 7h3c5 0 5 10 10 10h3M4 17h3c2 0 3-1.5 4-3M14 9c1-1.3 2-2 3-2h3M17 4l3 3-3 3M17 14l3 3-3 3"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  }[n] || '';
  return `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${P}</svg>`;
};
const GL = (U, g) => U.g[g] || U.g.u;

function searchForm(U, loc, big) {
  const modes = big ? `<div class="modes" role="radiogroup" aria-label="${esc(U.search.go)}">${Object.entries(U.search.modes).map(([k, v], i) => `<label><input type="radio" name="mode" value="${k}"${i ? '' : ' checked'}><span>${esc(v)}</span></label>`).join('')}</div>` : '';
  return `<form class="sf${big ? ' big' : ''}" role="search" action="${urls.tool(loc, 'discover')}" data-search>
${modes}<div class="sbox">${icon('search')}<input name="q" type="search" autocomplete="off" spellcheck="false" placeholder="${esc(U.search.ph)}" aria-label="${esc(U.search.ph)}" aria-autocomplete="list" aria-controls="sr-${big ? 'b' : 'h'}"><button type="submit" aria-label="${esc(U.search.go)}">${big ? esc(U.search.go) : icon('arrow')}</button></div>
<div class="sres" id="sr-${big ? 'b' : 'h'}" role="listbox" hidden></div></form>`;
}

export function shell(ctx, { title, description, path, alts, body, ld = [], robots, section = '', extra = {} }) {
  const { loc, origin, assets } = ctx; const U = ui(loc);
  const canon = `${origin}${path}`;
  const alt = alts ? alts.map(([l, p]) => `<link rel="alternate" hreflang="${l}" href="${origin}${p}">`).join('') + `<link rel="alternate" hreflang="x-default" href="${origin}${(alts.find(([l]) => l === 'en') || alts[0])[1]}">` : '';
  const langMenu = (alts || ctx.locales.map((l) => [l, urls.home(l)])).map(([l, p]) => `<a href="${p}" hreflang="${l}" lang="${l}"${l === loc ? ' aria-current="true"' : ''}><b>${l.toUpperCase()}</b>${esc(NATIVE[l] || l)}</a>`).join('');
  const nav = [['discover', U.nav.discover], ['map', U.nav.map], ['trends', U.nav.trends], ['sound', U.nav.sound], ['network', U.nav.network], ['compare', U.nav.compare]];
  const cfg = { loc, sv: ctx.built, idx: assets[`idx-${loc}.json`], facets: assets['facets.json'], geo: assets['geo.json'], shard: '/data/n/', shards: SHARDS, mean: assets[`mean-${loc}.json`], pop: Object.fromEntries(Object.entries(POPMETA).map(([cc, m]) => [cc, { y0: m.y0, y1: m.y1, src: m.source, url: m.url }])), U: clientStrings(U, loc), ...extra };
  const F = U.foot;
  const col = (h, items) => `<nav aria-label="${esc(h)}"><b>${esc(h)}</b>${items.map(([t, u]) => `<a href="${u}">${esc(t)}</a>`).join('')}</nav>`;
  return `<!doctype html>
<html lang="${loc}"${RTL.has(loc) ? ' dir="rtl"' : ''}>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title>
<meta name="description" content="${esc(description)}"><link rel="canonical" href="${canon}">${alt}
${robots ? `<meta name="robots" content="${robots}">` : ''}<meta name="theme-color" content="#F4F5F9">
<meta property="og:type" content="website"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${canon}"><meta property="og:site_name" content="Onomia"><meta property="og:locale" content="${U.meta.og}"><meta name="twitter:card" content="summary">
${ctx.adsense ? `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ctx.adsense}" crossorigin="anonymous"></script>` : ''}<link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="preload" href="/assets/fonts/manrope-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${assets['site.css']}">
${ld.map((o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`).join('')}
</head>
<body class="${section ? `s-${section}` : ''}">
<a class="skip" href="#main">${esc(U.site.skip)}</a>
<header class="top"><div class="wrap topi">
<a class="logo" href="${urls.home(loc)}" aria-label="Onomia"><svg viewBox="0 0 112 28" aria-hidden="true"><text x="0" y="21">onomia</text><path d="M95 6v16M99 10v8M103 3v22M107 9v10" /></svg></a>
<nav class="nav" aria-label="${esc(U.site.menu)}">${nav.map(([t, label]) => `<a href="${urls.tool(loc, t)}"${section === t ? ' aria-current="page"' : ''}>${esc(label)}</a>`).join('')}</nav>
<div class="tsearch">${section === 'home' ? '' : searchForm(U, loc, false)}</div>
<a class="savedlink" href="${urls.tool(loc, 'saved')}" aria-label="${esc(U.nav.saved)}">${icon('save')}<span data-saved-count></span></a>
<details class="lang"><summary aria-label="${esc(U.site.lang)}">${icon('globe')}<span>${loc.toUpperCase()}</span></summary><div class="langs">${langMenu}</div></details>
<button class="burger" type="button" aria-label="${esc(U.site.menu)}" aria-expanded="false" data-burger>${icon('menu')}</button>
</div></header>
<main id="main">${body}</main>
${adxBlock(ctx.adsterra, loc)}
<footer class="foot"><div class="wrap footi">
<div class="fbrand"><b>onomia</b><p>${esc(U.site.tagline)}</p><p class="fdata">${esc(F.data)}</p></div>
${col(F.tools, [['discover', U.nav.discover], ['map', U.nav.map], ['trends', U.nav.trends], ['sound', U.nav.sound], ['network', U.nav.network], ['compare', U.nav.compare], ['saved', U.nav.saved]].map(([t, l]) => [l, urls.tool(loc, t)]))}
${col(F.browse, [[U.lists.names, urls.names(loc)], [U.lists.boys, urls.gender(loc, 'boys')], [U.lists.girls, urls.gender(loc, 'girls')], [U.lists.unisex, urls.gender(loc, 'unisex')], [U.lists.origins, urls.origins(loc)]])}
${col(F.about, PAGE_SLUGS.map((p) => [U.pages[p].t, urls.page(loc, p)]))}
</div></footer>
<script id="cfg" type="application/json">${JSON.stringify(cfg).replace(/</g, '\\u003c')}</script>
<script type="module" src="${assets['app.js']}"></script>
</body></html>`;
}

// Strings the browser needs (kept small: only what app/*.js prints).
function clientStrings(U, loc) {
  return {
    search: U.search, g: U.g, sex: U.sex, prof: { save: U.prof.save, saved: U.prof.saved, compare: U.prof.compare, share: U.prof.share, copied: U.prof.copied, peak: U.prof.peak, latest: U.prof.latest, noTime: U.prof.noTime, timeSrc: U.prof.timeSrc, forms: U.prof.forms, ipa: U.prof.ipa, noIpa: U.prof.noIpa, origin: U.prof.origin, script: U.prof.script, gender: U.prof.gender, where: U.prof.where, whereSrc: U.prof.whereSrc, time: U.prof.time, variants: U.prof.variants, confused: U.prof.confused, clientNote: U.prof.clientNote, notFound: U.prof.notFound, unknown: U.prof.unknown },
    map: U.map, trends: U.trends, network: U.network, sound: U.sound, disc: U.disc, cmp: U.cmp, savedP: U.savedP, common: U.common, home: { play: U.home.play, pause: U.home.pause, voice: U.home.voice, open: U.home.open },
  };
}

const alt = (ctx, f) => ctx.locales.map((l) => [l, f(l)]);
const crumbs = (ctx, items) => `<nav class="crumbs" aria-label="breadcrumb">${items.map(([t, u], i) => (u && i < items.length - 1 ? `<a href="${u}">${esc(t)}</a>` : `<span>${esc(t)}</span>`)).join('<i>/</i>')}</nav>`;
const crumbLd = (ctx, items) => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items.map(([t, u], i) => ({ '@type': 'ListItem', position: i + 1, name: t, ...(u ? { item: ctx.origin + u } : {}) })) });

// ---------- charts (server SVG; the browser upgrades them) ----------
const SERIES = ['#394FD6', '#8A70E8', '#FF796B', '#151B2E'];
export function lineChart(series, { w = 720, h = 260, y0, y1, loc = 'en', label = '' } = {}) {
  // series: [{ name, color, pts: [[year, value|null]] }]
  const all = series.flatMap((s) => s.pts.filter((p) => p[1] != null));
  if (!all.length) return '';
  const xa = y0 ?? Math.min(...all.map((p) => p[0])), xb = y1 ?? Math.max(...all.map((p) => p[0]));
  const vmax = Math.max(...all.map((p) => p[1])) * 1.08 || 1;
  const L = 44, R = 12, T = 14, B = 26; const W = w - L - R, H = h - T - B;
  const X = (y) => L + ((y - xa) / Math.max(1, xb - xa)) * W, Y = (v) => T + H - (v / vmax) * H;
  const ticks = []; const step = xb - xa > 90 ? 20 : xb - xa > 40 ? 10 : 5; for (let y = Math.ceil(xa / step) * step; y <= xb; y += step) ticks.push(y);
  const vt = [0, vmax / 2, vmax].map((v) => Math.round(v));
  const fmt = nf(loc);
  const path = (pts) => { let d = '', pen = false; for (const [y, v] of pts) { if (y < xa || y > xb) continue; if (v == null) { pen = false; continue; } d += `${pen ? 'L' : 'M'}${X(y).toFixed(1)},${Y(v).toFixed(1)}`; pen = true; } return d; };
  return `<svg class="chart" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)}">
${vt.map((v) => `<line class="gy" x1="${L}" x2="${w - R}" y1="${Y(v)}" y2="${Y(v)}"/><text class="ty" x="${L - 6}" y="${Y(v) + 4}">${fmt.format(v)}</text>`).join('')}
${ticks.map((y) => `<text class="tx" x="${X(y)}" y="${h - 6}">${y}</text>`).join('')}
${series.map((s) => `<path class="ln" d="${path(s.pts)}" stroke="${s.color}"/>`).join('')}
</svg>`;
}
// Series for one record and country: share per 100k for each sex present (ranges of the source).
export function popSeries(r, cc) {
  const bys = r.pop?.[cc]; if (!bys) return [];
  return Object.entries(bys).map(([sex, { s }]) => ({ sex, pts: s.slice(1).map((v, i) => [s[0] + i, v]) }));
}

// ---------- home ----------
const stagePick = (() => {
  const want = ['maria', 'alexander', 'david', 'anna', 'sofia', 'elena', 'michael', 'adam', 'yusuf', 'leila', 'daniel', 'sara'];
  return () => want.map((k) => BY.get(k)).filter((r) => r && forms(r).length >= 6).slice(0, 8);
})();
function stageItem(r, loc, U) {
  const pf = popFacts(r); const usb = pf.us?.best;
  return { k: r.k, url: nameUrl(loc, r), name: disp(r, loc), f: forms(r).map((f) => [f.v, f.sc, f.l]), ipa: r.ipa?.[0]?.[0] || '', o: listJoin((r.lng || []).filter((c) => loc === 'en' || !c.startsWith('~')).slice(0, 2).map((c) => langName(c, loc)), loc), peak: usb ? `${usb.y}` : '', b: r.b?.t || 0, g: r.g };
}
function homePage(ctx) {
  const { loc } = ctx; const U = ui(loc); const H = U.home; const fmt = nf(loc);
  const st = stagePick().map((r) => stageItem(r, loc, U)); const s0 = st[0];
  const tryNames = ['maria', 'hiroshi', 'amara', 'liam', 'nadia', 'omar'].map((k) => BY.get(k)).filter(Boolean);
  // Discovery data (server computed from official registers)
  const latest = (cc) => { const m = POPMETA[cc]; return m ? m.y1 : null; };
  const lastCount = (r, cc) => { const bys = r.pop?.[cc]; if (!bys) return 0; let n = 0; for (const { c } of Object.values(bys)) { const y = c[0] + c.length - 2; if (y === latest(cc)) n += c[c.length - 1] || 0; } return n; };
  const popular = PAGES.map((r) => [r, lastCount(r, 'us')]).sort((a, b) => b[1] - a[1]).slice(0, 6).map((x) => x[0]);
  const hist = PAGES.map((r) => [r, popFacts(r).us?.best]).filter(([, b]) => b && b.y < 1930 && b.v > 300).sort((a, b) => b[1].v - a[1].v).slice(0, 6).map((x) => x[0]);
  const rare = RECORDS.filter((r) => r.pop).map((r) => [r, Object.values(popFacts(r)).reduce((s, x) => s + x.total, 0)]).filter(([, t]) => t > 0 && t < 100).sort((a, b) => b[0].sc - a[0].sc).slice(0, 6).map((x) => x[0]);
  const chip = (r) => `<a href="${nameUrl(loc, r)}">${esc(disp(r, loc))}</a>`;
  const endings = ['a', 'el', 'ia', 'o', 'an', 'ie', 'us', 'ar'];
  const meaningWords = H.disc.words || null;
  const topC = ['US', 'FR', 'DE', 'IT', 'ES', 'GB', 'RU', 'JP', 'BR', 'IN'];
  // Trends teaser: three classic names in the U.S. register
  const tr = ['mary', 'emma', 'linda'].map((k) => BY.get(k)).filter((r) => r?.pop?.us);
  const trSeries = tr.map((r, i) => ({ name: disp(r, loc), color: SERIES[i], pts: (popSeries(r, 'us').find((s) => s.sex === 'F') || popSeries(r, 'us')[0]).pts }));
  const sam = ['alexander', 'maria', 'mohammed'].map((k) => BY.get(k)).filter(Boolean);
  const az = LETTERS.map((x) => `<a href="${urls.letter(loc, x)}">${x.toLocaleUpperCase(loc)}</a>`).join('');
  const body = `
<section class="hero"><div class="wrap heroi">
<div class="hcopy">
<h1>${esc(H.h1)}</h1><p class="lead">${esc(H.lead)}</p>
${searchForm(U, loc, true)}
<p class="try"><span>${esc(U.search.try)}:</span> ${tryNames.map(chip).join(' ')}</p>
</div>
<div class="stage" data-stage="${jsonAttr(st)}" aria-live="off">
<a class="stname" href="${s0.url}" data-st-name>${esc(s0.name)}</a>
<ul class="stforms" data-st-forms>${s0.f.map(([v, sc, l], i) => `<li${i === 0 ? ' class="on"' : ''} data-sc="${sc}"><span class="v"${l ? ` lang="${l}"` : ''}>${esc(v)}</span><small>${esc(scriptName(sc, loc))}</small></li>`).join('')}</ul>
<div class="stsound"><button type="button" class="play" data-st-play aria-label="${esc(H.play)}">${icon('play')}</button><canvas class="wave" data-st-wave width="360" height="48" aria-hidden="true"></canvas><code class="ipa" data-st-ipa>${s0.ipa ? `/${esc(s0.ipa)}/` : ''}</code><small class="gen">${esc(H.voice)}</small></div>
<dl class="stfacts" data-st-facts><div><dt>${esc(H.stageFacts.origin)}</dt><dd>${esc(s0.o || U.prof.unknown)}</dd></div><div><dt>${esc(fill(H.stageFacts.peak, { cc: regionName('US', loc) }))}</dt><dd>${esc(s0.peak || '—')}</dd></div><div><dt>${esc(H.stageFacts.bearers)}</dt><dd>${fmt.format(s0.b)}</dd></div></dl>
<p class="stnote">${esc(H.stageNote)}</p>
</div></div></section>

<section class="disc"><div class="wrap"><h2 class="vh">${esc(H.disc.h)}</h2><div class="dgrid">
<div class="d d-mean"><b>${esc(H.disc.meaning)}</b><span>${esc(H.disc.meaningS)}</span>${meaningWords ? `<em>${meaningWords.map((w) => `<a href="${urls.tool(loc, 'discover')}?mode=meaning&amp;q=${encodeURIComponent(w)}">${esc(w)}</a>`).join('')}</em>` : ''}</div>
<a class="d d-cty" href="${urls.tool(loc, 'map')}"><b>${esc(H.disc.country)}</b><span>${esc(H.disc.countryS)}</span><em>${topC.map((c) => `<i>${esc(regionName(c, loc))}</i>`).join('')}</em></a>
<div class="d d-snd"><b>${esc(H.disc.sound)}</b><span>${esc(H.disc.soundS)}</span><em dir="ltr">${endings.map((e) => `<a href="${urls.tool(loc, 'discover')}?last=${e}">-${e}</a>`).join('')}</em></div>
<div class="d d-list"><b>${esc(H.disc.popular)}</b><span>${esc(H.disc.popularS)} · ${regionName('US', loc)} ${latest('us')}</span><em>${popular.map(chip).join('')}</em></div>
<div class="d d-list"><b>${esc(H.disc.historical)}</b><span>${esc(H.disc.historicalS)}</span><em>${hist.map(chip).join('')}</em></div>
<div class="d d-list"><b>${esc(H.disc.rare)}</b><span>${esc(fill(H.disc.rareS, { n: 100 }))}</span><em>${rare.map(chip).join('')}</em></div>
</div></div></section>

<section class="band ink"><div class="wrap bandi">
<div class="bcopy"><h2>${esc(H.mapH)}</h2><p>${esc(H.mapLead)}</p><a class="btn lime" href="${urls.tool(loc, 'map')}">${esc(U.nav.map)}</a></div>
<div class="minimap" data-minimap="${esc(st[0].k)}"><noscript>${esc(U.common.jsNeeded)}</noscript></div>
</div></section>

<section class="band"><div class="wrap bandi rev">
<div class="bcopy"><h2>${esc(H.trendsH)}</h2><p>${esc(H.trendsLead)}</p><ul class="legend">${trSeries.map((s) => `<li><i style="background:${s.color}"></i>${esc(s.name)}</li>`).join('')}</ul><p class="src">${esc(POPMETA.us?.source || '')}, ${U.sex.F}</p><a class="btn" href="${urls.tool(loc, 'trends')}">${esc(U.nav.trends)}</a></div>
<figure class="chartbox">${lineChart(trSeries, { loc, label: H.trendsH })}</figure>
</div></section>

<section class="band ink"><div class="wrap bandi">
<div class="bcopy"><h2>${esc(H.netH)}</h2><p>${esc(H.netLead)}</p><a class="btn lime" href="${urls.tool(loc, 'network')}">${esc(U.nav.network)}</a></div>
<div class="minigraph" data-minigraph="${esc(BY.get('john') ? 'john' : PAGES[0].k)}"></div>
</div></section>

<section class="band"><div class="wrap">
<div class="bcopy wide"><h2>${esc(H.soundH)}</h2><p>${esc(H.soundLead)}</p></div>
<div class="sndrow">${sam.map((r) => `<div class="sndcard"><a class="sn" href="${nameUrl(loc, r)}">${esc(disp(r, loc))}</a><ul>${forms(r).slice(0, 5).map((f) => `<li><span${f.l ? ` lang="${f.l}"` : ''}>${esc(f.v)}</span>${f.l ? `<button type="button" class="say" data-say="${esc(f.v)}" data-lang="${f.l}" aria-label="${esc(U.home.play)} ${esc(f.v)}">${icon('play')}</button>` : ''}</li>`).join('')}</ul></div>`).join('')}
<a class="sndmore" href="${urls.tool(loc, 'sound')}">${esc(U.nav.sound)} ${icon('arrow')}</a></div>
</div></section>

<section class="azband"><div class="wrap"><h2>${esc(H.azH)}</h2><nav class="az">${az}</nav></div></section>`;
  return shell(ctx, { title: U.home.title, description: fill(U.home.description, { n: fmt.format(RECORDS.length) }), path: urls.home(loc), alts: alt(ctx, urls.home), body, section: 'home',
    ld: [{ '@context': 'https://schema.org', '@type': 'WebSite', name: 'Onomia', url: ctx.origin + urls.home(loc), inLanguage: loc, potentialAction: { '@type': 'SearchAction', target: `${ctx.origin}${urls.tool(loc, 'discover')}?q={q}`, 'query-input': 'required name=q' } }] });
}

// ---------- name profile ----------
function profilePage(ctx, r) {
  const { loc } = ctx; const U = ui(loc); const P = U.prof; const fmt = nf(loc);
  const name = disp(r, loc); const fs = forms(r); const pf = popFacts(r);
  const lngC = (r.lng || []).filter((c) => loc === 'en' || !c.startsWith('~')); const lng = lngC.map((c) => langName(c, loc));
  const scr = (r.scr || []).filter((c) => loc === 'en' || !c.startsWith('~')).map((c) => scriptName(c, loc));
  const wp = r.wp?.[loc] && r.wp[loc][1] ? r.wp[loc] : null;
  const popCCs = Object.keys(r.pop || {});
  const ccLabel = (cc) => regionName(cc === 'us' ? 'US' : cc === 'no' ? 'NO' : cc.toUpperCase(), loc);
  const sexL = (s) => U.sex[s];
  const charts = popCCs.map((cc) => {
    const ser = popSeries(r, cc).map((s, i) => ({ name: sexL(s.sex), color: s.sex === 'F' ? SERIES[2] : SERIES[0], pts: s.pts }));
    const m = POPMETA[cc]; const f = pf[cc];
    return `<figure class="pchart" data-cc="${cc}"><figcaption><b>${esc(ccLabel(cc))}</b>${f.best ? ` · ${esc(fill(P.peak, { y: f.best.y, v: fmt.format(f.best.v), sex: lcN(sexL(f.best.sex), loc) }))}` : ''}${f.latest ? ` · ${esc(fill(P.latest, { y: f.latest.y, n: fmt.format(f.latest.n) }))}` : ''}</figcaption>
${lineChart(ser, { loc, label: `${name} — ${ccLabel(cc)}`, y0: m.y0, y1: m.y1 })}<ul class="legend">${ser.map((s) => `<li><i style="background:${s.color}"></i>${esc(s.name)}</li>`).join('')}</ul><p class="src">${esc(fill(P.timeSrc, { src: m.source, y0: m.y0, y1: m.y1 }))} <a href="${m.url}" rel="noopener">${esc(m.licence)}</a></p></figure>`;
  }).join('');
  const bc = Object.entries(r.b?.c || {}).sort((a, b) => b[1] - a[1]);
  const bmax = bc[0]?.[1] || 1;
  const dec = Object.entries(r.b?.d || {}).map(([d, n]) => [+d, n]).filter(([d]) => d >= 1800);
  const dmax = Math.max(1, ...dec.map((x) => x[1]));
  const people = (r.p || []).map((p) => ({ l: p.l[loc] || p.l.en || Object.values(p.l)[0], d: p.d?.[loc] || '', b: p.b, x: p.x })).filter((p) => p.l);
  const vlinks = (ks) => ks.map((k) => BY.get(k)).filter(Boolean).map((v) => `<a class="chipl" href="${nameUrl(loc, v)}">${esc(disp(v, loc))}</a>`).join('');
  const best = Object.entries(pf).filter(([, f]) => f.best).sort((a, b) => b[1].total - a[1].total)[0];
  const faq = [];
  if (wp) faq.push([fill(P.faqWhat, { name }), wp[1].split(/(?<=[.!?。])\s/)[0]]);
  if (lng.length) faq.push([fill(P.faqOrigin, { name }), fill(P.aOrigin, { name, lng: listJoin(lng, loc) })]);
  if (best) { const [cc, f] = best; faq.push([fill(P.faqPop, { name }), fill(P.aPop, { cc: ccLabel(cc), name, y: f.best.y, v: fmt.format(f.best.v), sex: lcN(sexL(f.best.sex), loc), y1: f.latest?.y ?? POPMETA[cc].y1, n: fmt.format(f.latest?.n ?? 0) })]); }
  const items = [[U.common.home, urls.home(loc)], [U.lists.names, urls.names(loc)], [name, null]];
  const data = { k: r.k, n: name, g: r.g, b: r.b?.c || {}, pop: Object.keys(r.pop || {}), f: fs.map((f) => [f.v, f.sc, f.l]) };
  const body = `
<article class="prof" data-profile="${jsonAttr(data)}">
<header class="phero"><div class="wrap">${crumbs(ctx, items)}
<h1 class="pname"${scriptOf(name) !== 'Latn' ? ` lang="${loc}"` : ''}>${esc(name)}</h1>
<ul class="ribbon" aria-label="${esc(P.forms)}">${fs.map((f) => `<li data-sc="${f.sc}"><span${f.l ? ` lang="${f.l}"` : ''}>${esc(f.v)}</span><small>${esc(scriptName(f.sc, loc))}${f.l ? ` · ${esc(langName(f.l, loc))}` : ''}</small></li>`).join('')}</ul>
<div class="pfacts">
<div><span>${esc(P.gender)}</span><b>${esc(GL(U, r.g))}</b></div>
<div><span>${esc(P.origin)}</span><b>${esc(listJoin(lng, loc) || P.unknown)}</b></div>
<div><span>${esc(P.script)}</span><b>${esc(listJoin(scr, loc) || P.unknown)}</b></div>
<div class="pipa"><span>${esc(P.ipa)}</span><b>${r.ipa ? r.ipa.map(([v]) => `<code>/${esc(v)}/</code>`).join(' ') : `<em>${esc(P.unknown)}</em>`}</b><button type="button" class="play" data-say="${esc(r.n)}" data-lang="${(r.lng || [])[0] && /^[a-z]{2,3}$/.test(r.lng[0]) ? r.lng[0] : 'en'}" aria-label="${esc(U.home.play)}">${icon('play')}</button><small>${esc(U.home.voice)}</small></div>
</div>
<div class="pact"><button type="button" class="btn" data-save="${esc(r.k)}" data-label="${esc(name)}">${icon('save')}<span>${esc(P.save)}</span></button><a class="btn ghost" href="${urls.tool(loc, 'compare')}?n=${encodeURIComponent(r.k)}" data-compare="${esc(r.k)}">${icon('compare')}<span>${esc(P.compare)}</span></a><button type="button" class="btn ghost" data-share>${icon('share')}<span>${esc(P.share)}</span></button></div>
</div></header>
<div class="wrap pgrid">
<section class="pblock pmean"><h2>${esc(P.meaning)}</h2>${wp ? `<blockquote lang="${loc}">${esc(wp[1])}</blockquote><p class="src">${esc(fill(P.meaningSrc, { title: wp[0] }))} <a href="https://${loc === 'nb' ? 'no' : loc}.wikipedia.org/wiki/${encodeURIComponent(wp[0].replace(/ /g, '_'))}" rel="noopener">wikipedia.org</a></p>` : `<p class="muted">${esc(P.noMeaning)}</p>`}</section>
<section class="pblock ptime"><h2>${esc(P.time)}</h2>${charts || `<p class="muted">${esc(P.noTime)}</p>`}</section>
<section class="pblock pwhere"><h2>${esc(fill(P.where, { name }))}</h2>${bc.length ? `<div class="pmap" data-pmap></div><ol class="bars">${bc.slice(0, 10).map(([iso, n]) => `<li><span>${esc(regionName(iso, loc))}</span><i style="--w:${Math.max(2, Math.round((n / bmax) * 100))}%"></i><b>${fmt.format(n)}</b></li>`).join('')}</ol><p class="src">${esc(P.whereSrc)}</p>` : `<p class="muted">${esc(U.prof.unknown)}</p>`}</section>
${dec.length > 3 ? `<section class="pblock pdec"><h2>${esc(P.decades)}</h2><div class="dec">${dec.map(([d, n]) => `<span style="--h:${Math.max(3, Math.round((n / dmax) * 100))}%" title="${d}s: ${fmt.format(n)}"><i></i></span>`).join('')}</div><div class="decx"><span>${dec[0][0]}</span><span>${dec[dec.length - 1][0]}</span></div></section>` : ''}
${people.length ? `<section class="pblock ppeople"><h2>${esc(fill(P.people, { name }))}</h2><ul>${people.map((p) => `<li><b>${esc(p.l)}</b>${p.b ? `<code>${p.b}${p.x ? `–${p.x}` : ''}</code>` : ''}${p.d ? `<span>${esc(p.d)}</span>` : ''}</li>`).join('')}</ul></section>` : ''}
${r.var?.length || r.dif?.length ? `<section class="pblock prel">${r.var?.length ? `<h2>${esc(P.variants)}</h2><div class="chips">${vlinks(r.var)}</div>` : ''}${r.dif?.length ? `<h3>${esc(P.confused)}</h3><div class="chips">${vlinks(r.dif)}</div>` : ''}<p><a class="more" href="${urls.tool(loc, 'network')}?n=${encodeURIComponent(r.k)}">${esc(U.nav.network)} ${icon('arrow')}</a></p></section>` : ''}
${faq.length ? `<section class="pblock pfaq"><h2>FAQ</h2>${faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</section>` : ''}
<section class="pblock psrc"><h2>${esc(P.sources)}</h2><ul>${r.q.slice(0, 4).map((q) => `<li><a href="https://www.wikidata.org/wiki/${q}" rel="noopener">Wikidata ${q}</a></li>`).join('')}${wp ? `<li><a href="https://${loc === 'nb' ? 'no' : loc}.wikipedia.org/wiki/${encodeURIComponent(wp[0].replace(/ /g, '_'))}" rel="noopener">Wikipedia: ${esc(wp[0])}</a></li>` : ''}${popCCs.map((cc) => `<li><a href="${POPMETA[cc].url}" rel="noopener">${esc(POPMETA[cc].source)}</a></li>`).join('')}</ul></section>
</div></article>`;
  const description = fill(P.description, { name, gender: GL(U, r.g).toLocaleLowerCase(loc), origin: lng.length ? fill(P.descOrigin, { lng: listJoin(lng, loc) }) : '', pop: popCCs.length ? fill(P.descPop, { cc: listJoin(popCCs.map(ccLabel), loc) }) : '' });
  const ld = [crumbLd(ctx, items), { '@context': 'https://schema.org', '@type': 'DefinedTerm', name, inDefinedTermSet: 'Onomia', url: ctx.origin + urls.name(loc, r.k), sameAs: r.q.slice(0, 3).map((q) => `https://www.wikidata.org/wiki/${q}`), ...(wp ? { description: wp[1].slice(0, 300) } : {}) }];
  if (faq.length) ld.push({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) });
  return shell(ctx, { title: fill(P.title, { name }), description, path: urls.name(loc, r.k), alts: alt(ctx, (l) => urls.name(l, r.k)), body, ld, section: 'profile' });
}

// Client-rendered profile for names without a documented page (noindex).
function shellProfile(ctx) {
  const { loc } = ctx; const U = ui(loc);
  const body = `<article class="prof" data-client-profile><header class="phero"><div class="wrap"><h1 class="pname" data-cp-name>…</h1><p class="muted">${esc(U.prof.clientNote)}</p></div></header><div class="wrap pgrid" data-cp-body><p class="muted">${esc(U.common.loading)}</p></div></article>`;
  return shell(ctx, { title: 'Onomia', description: U.prof.clientNote, path: `/${loc}/name/`, body, robots: 'noindex,follow', section: 'profile' });
}

// ---------- tools ----------
function toolPage(ctx, t) {
  const { loc } = ctx; const U = ui(loc); const fmt = nf(loc);
  const T = { map: U.map, sound: U.sound, trends: U.trends, network: U.network, discover: U.disc, compare: U.cmp, saved: U.savedP }[t];
  const n = fmt.format(RECORDS.length);
  const inner = {
    map: `<div class="toolbar"><label class="pick"><span>${esc(T.pick)}</span><input data-pick type="search" autocomplete="off" placeholder="${esc(U.search.ph)}" value="${esc(disp(BY.get('maria') || PAGES[0], loc))}" data-k="${esc(BY.get('maria') ? 'maria' : PAGES[0].k)}"></label><div class="seg" role="radiogroup"><label><input type="radio" name="layer" value="b" checked><span>${esc(T.layerB)}</span></label><label><input type="radio" name="layer" value="p"><span>${esc(T.layerP)}</span></label></div></div>
<div class="mapwrap"><div class="worldmap" data-worldmap></div><aside class="mside" data-mside><h2>${esc(T.top)}</h2><ol data-mlist></ol><p class="src" data-msrc>${esc(fill(T.src, { y: '2026' }))}</p></aside></div>`,
    trends: `<div class="toolbar"><label><span>${esc(T.country)}</span><select data-cc>${Object.entries(POPMETA).map(([cc, m]) => `<option value="${cc}">${esc(regionName(cc === 'us' ? 'US' : cc.toUpperCase(), loc))} · ${m.y0}–${m.y1}</option>`).join('')}</select></label><div class="seg" role="radiogroup"><label><input type="radio" name="metric" value="s" checked><span>${esc(T.share)}</span></label><label><input type="radio" name="metric" value="c"><span>${esc(T.count)}</span></label></div><label class="pick"><span>${esc(T.add)}</span><input data-add type="search" autocomplete="off" placeholder="${esc(U.search.ph)}"></label></div>
<div class="tnames" data-tnames></div><figure class="tchart" data-tchart></figure><div class="brush" data-brush></div><p class="src" data-tsrc></p><p class="muted">${esc(T.limits)}</p>`,
    network: `<div class="toolbar"><label class="pick"><span>${esc(U.search.modes.name)}</span><input data-pick type="search" autocomplete="off" placeholder="${esc(U.search.ph)}"></label><ul class="legend"><li><i class="lv"></i>${esc(T.legendV)}</li><li><i class="ld"></i>${esc(T.legendD)}</li></ul></div><div class="graph" data-graph></div>`,
    sound: `<div class="toolbar"><label class="pick"><span>${esc(T.add)}</span><input data-add type="search" autocomplete="off" placeholder="${esc(U.search.ph)}"></label></div><div class="slab" data-slab></div>`,
    discover: `<form class="dform" data-dform>
<fieldset><legend>${esc(T.gender)}</legend><div class="seg"><label><input type="radio" name="g" value="" checked><span>${esc(T.any)}</span></label><label><input type="radio" name="g" value="m"><span>${esc(U.g.m)}</span></label><label><input type="radio" name="g" value="f"><span>${esc(U.g.f)}</span></label><label><input type="radio" name="g" value="u"><span>${esc(U.g.u)}</span></label></div></fieldset>
<label><span>${esc(T.origin)}</span><select name="o"><option value="">${esc(T.any)}</option>${originCounts().slice(0, 60).map(([c, k]) => `<option value="${esc(c)}">${esc(langName(c, loc))} (${k})</option>`).join('')}</select></label>
<label><span>${esc(T.first)}</span><input name="first" maxlength="3" autocomplete="off"></label><label><span>${esc(T.last)}</span><input name="last" maxlength="4" autocomplete="off"></label>
<label><span>${esc(T.syl)}</span><select name="syl"><option value="">${esc(T.any)}</option>${[1, 2, 3, 4, 5].map((x) => `<option>${x}</option>`).join('')}</select></label>
<label><span>${esc(T.len)}</span><select name="len"><option value="">${esc(T.any)}</option><option value="1-4">≤ 4</option><option value="5-6">5–6</option><option value="7-8">7–8</option><option value="9-30">9+</option></select></label>
<label><span>${esc(T.pop)}</span><select name="pop"><option value="">${esc(T.popAny)}</option><option value="t">${esc(T.popTop)}</option><option value="r">${esc(T.popRare)}</option><option value="h">${esc(T.popHist)}</option><option value="n">${esc(T.popNone)}</option></select></label>
<label><span>${esc(T.similar)}</span><input name="like" placeholder="${esc(T.similarPh)}" autocomplete="off"></label>
<label><span>${esc(T.sort)}</span><select name="sort"><option value="s">${esc(T.sortScore)}</option><option value="a">${esc(T.sortAz)}</option><option value="l">${esc(T.sortLen)}</option></select></label>
<div class="dact"><button type="reset" class="btn ghost">${esc(T.reset)}</button><button type="button" class="btn ghost" data-random>${icon('shuffle')}<span>${esc(T.random)}</span></button></div>
<input type="hidden" name="q"><input type="hidden" name="mode">
</form><div class="dres"><p class="dcount" data-dcount aria-live="polite"></p><ol class="dlist" data-dlist></ol><button type="button" class="btn ghost" data-dmore hidden>${esc(T.more)}</button></div>`,
    compare: `<div class="toolbar"><label class="pick"><span>${esc(T.add)}</span><input data-add type="search" autocomplete="off" placeholder="${esc(U.search.ph)}"></label><button type="button" class="btn ghost" data-clear>${esc(T.clear)}</button><button type="button" class="btn" data-sharecmp>${icon('share')}<span>${esc(T.share)}</span></button></div><div class="cmp" data-cmp><p class="muted">${esc(T.empty)}</p></div>`,
    saved: `<div class="toolbar"><button type="button" class="btn" data-newcol>${icon('plus')}<span>${esc(T.new)}</span></button></div><div class="cols" data-cols><p class="muted">${esc(T.empty)}</p></div>`,
  }[t];
  const body = `<section class="tool t-${t}"><div class="wrap"><header class="thead"><h1>${esc(T.h1)}</h1><p class="lead">${esc(fill(T.lead, { n }))}</p></header><div data-tool="${t}">${inner}</div><noscript><p class="muted">${esc(U.common.jsNeeded)}</p></noscript></div></section>`;
  return shell(ctx, { title: fill(T.title, { n }), description: fill(T.description, { n }), path: urls.tool(loc, t), alts: alt(ctx, (l) => urls.tool(l, t)), body, section: t, robots: t === 'saved' ? 'noindex,follow' : undefined });
}

// ---------- lists ----------
const letterOf = (r) => { const c = fold(r.n).charAt(0); return /[a-z]/.test(c) ? c : 'other'; };
function nameList(loc, rs, U) {
  const fmt = nf(loc);
  return `<ol class="nlist">${rs.map((r) => { const f = popFacts(r); const b = f.us?.best || f.no?.best; return `<li><a href="${nameUrl(loc, r)}"><b>${esc(disp(r, loc))}</b>${disp(r, loc) !== r.n ? `<span class="lat">${esc(r.n)}</span>` : ''}<span class="g g-${r.g}" title="${esc(GL(U, r.g))}">${esc(U.g[`${r.g}Short`])}</span><span class="o">${esc((r.lng || []).slice(0, 1).map((c) => langName(c, loc)).join(''))}</span>${b ? `<code>${b.y}</code>` : ''}</a></li>`; }).join('')}</ol>`;
}
function letterPage(ctx, x) {
  const { loc } = ctx; const U = ui(loc); const fmt = nf(loc);
  const rs = PAGES.filter((r) => letterOf(r) === x).sort((a, b) => disp(a, loc).localeCompare(disp(b, loc), loc));
  const L = x === 'other' ? U.lists.other : x.toLocaleUpperCase(loc);
  const items = [[U.common.home, urls.home(loc)], [U.lists.names, urls.names(loc)], [L, null]];
  const body = `<section class="list"><div class="wrap">${crumbs(ctx, items)}<h1>${esc(fill(U.lists.namesTitle, { l: L }))}</h1><nav class="az">${[...LETTERS, 'other'].map((y) => `<a href="${urls.letter(loc, y)}"${y === x ? ' aria-current="page"' : ''}>${y === 'other' ? esc(U.lists.other) : y.toLocaleUpperCase(loc)}</a>`).join('')}</nav><p class="muted">${esc(fill(U.lists.count, { n: fmt.format(rs.length) }))}</p>${nameList(loc, rs, U)}</div></section>`;
  return shell(ctx, { title: fill(U.lists.namesTitle, { l: L }), description: fill(U.lists.namesDesc, { n: rs.length, l: L }), path: urls.letter(loc, x), alts: alt(ctx, (l) => urls.letter(l, x)), body, ld: [crumbLd(ctx, items)], section: 'lists' });
}
function namesIndex(ctx) {
  const { loc } = ctx; const U = ui(loc);
  const items = [[U.common.home, urls.home(loc)], [U.lists.names, null]];
  const groups = [...LETTERS, 'other'].map((x) => [x, PAGES.filter((r) => letterOf(r) === x).sort((a, b) => b.sc - a.sc).slice(0, 14)]);
  const body = `<section class="list"><div class="wrap">${crumbs(ctx, items)}<h1>${esc(U.lists.names)}</h1><div class="azgrid">${groups.map(([x, rs]) => `<section><h2><a href="${urls.letter(loc, x)}">${x === 'other' ? esc(U.lists.other) : x.toLocaleUpperCase(loc)}</a></h2><p>${rs.map((r) => `<a href="${nameUrl(loc, r)}">${esc(disp(r, loc))}</a>`).join(' ')}</p></section>`).join('')}</div></div></section>`;
  return shell(ctx, { title: U.lists.names, description: fill(U.lists.namesDesc, { n: PAGES.length, l: 'A–Z' }), path: urls.names(loc), alts: alt(ctx, urls.names), body, ld: [crumbLd(ctx, items)], section: 'lists' });
}
function genderPage(ctx, gk) {
  const { loc } = ctx; const U = ui(loc); const g = { boys: 'm', girls: 'f', unisex: 'u' }[gk];
  const label = U.lists[gk]; const rs = PAGES.filter((r) => r.g === g || (g === 'u' ? r.g.length === 2 : r.g === `${g}${g === 'm' ? 'f' : 'm'}`)).sort((a, b) => b.sc - a.sc).slice(0, 400);
  const items = [[U.common.home, urls.home(loc)], [label, null]];
  const body = `<section class="list"><div class="wrap">${crumbs(ctx, items)}<h1>${esc(label)}</h1><p class="muted">${esc(fill(U.lists.count, { n: rs.length }))}</p>${nameList(loc, rs, U)}</div></section>`;
  return shell(ctx, { title: fill(U.lists.genderTitle, { g: label }), description: fill(U.lists.genderDesc, { n: rs.length, g: lcN(label, loc) }), path: urls.gender(loc, gk), alts: alt(ctx, (l) => urls.gender(l, gk)), body, ld: [crumbLd(ctx, items)], section: 'lists' });
}
function originsPage(ctx) {
  const { loc } = ctx; const U = ui(loc); const fmt = nf(loc);
  const items = [[U.common.home, urls.home(loc)], [U.lists.origins, null]];
  const oc = originCounts(); const max = oc[0]?.[1] || 1;
  const body = `<section class="list"><div class="wrap">${crumbs(ctx, items)}<h1>${esc(U.lists.originsTitle)}</h1><ol class="bars obars">${oc.map(([c, n]) => `<li><a href="${urls.origin(loc, c)}">${esc(langName(c, loc))}</a><i style="--w:${Math.max(2, Math.round((n / max) * 100))}%"></i><b>${fmt.format(n)}</b></li>`).join('')}</ol></div></section>`;
  return shell(ctx, { title: U.lists.originsTitle, description: U.lists.originsDesc, path: urls.origins(loc), alts: alt(ctx, urls.origins), body, ld: [crumbLd(ctx, items)], section: 'lists' });
}
function originPage(ctx, c) {
  const { loc } = ctx; const U = ui(loc); const lng = langName(c, loc);
  const rs = PAGES.filter((r) => (r.lng || []).includes(c)).sort((a, b) => b.sc - a.sc);
  const t = fill(U.lists.originTitle, { lng });
  const items = [[U.common.home, urls.home(loc)], [U.lists.origins, urls.origins(loc)], [lng, null]];
  const body = `<section class="list"><div class="wrap">${crumbs(ctx, items)}<h1>${esc(t)}</h1><p class="muted">${esc(fill(U.lists.count, { n: rs.length }))}</p>${nameList(loc, rs, U)}</div></section>`;
  return shell(ctx, { title: t, description: fill(U.lists.originDesc, { n: rs.length, lng }), path: urls.origin(loc, c), alts: alt(ctx, (l) => urls.origin(l, c)), body, ld: [crumbLd(ctx, items)], section: 'lists' });
}
function infoPage(ctx, p) {
  const { loc } = ctx; const U = ui(loc); const fmt = nf(loc);
  const ipaN = RECORDS.filter((r) => r.ipa).length;
  let html = fill(U.body[p], { n: fmt.format(RECORDS.length), ipa: fmt.format(ipaN) });
  if (p === 'privacy') html = adPrivacy(html, loc, 'Onomia');
  const items = [[U.common.home, urls.home(loc)], [U.pages[p].h, null]];
  const body = `<section class="info"><div class="wrap narrow">${crumbs(ctx, items)}<h1>${esc(U.pages[p].h)}</h1><div class="prose">${html}${p === 'contact' ? `<p><a class="btn" href="mailto:${MAIL}">${MAIL}</a></p>` : ''}</div></div></section>`;
  return shell(ctx, { title: `${U.pages[p].h} — Onomia`, description: U.pages[p].h, path: urls.page(loc, p), alts: alt(ctx, (l) => urls.page(l, p)), body, ld: [crumbLd(ctx, items)], section: 'info' });
}

export function notFound(ctx) {
  const U = ui(ctx.loc);
  const body = `<section class="info nf"><div class="wrap narrow"><p class="nfword" aria-hidden="true">404</p><h1>${esc(U.nf.h1)}</h1><p>${esc(U.nf.body)}</p>${searchForm(U, ctx.loc, true)}<p><a class="btn" href="${urls.home(ctx.loc)}">${esc(U.nf.home)}</a></p></div></section>`;
  return shell(ctx, { title: U.nf.title, description: U.nf.body, path: `/${ctx.loc}/404/`, body, robots: 'noindex' });
}

// ---------- routing ----------
export async function route(ctx, path) {
  const m = path.match(/^\/([a-z]{2})\/(.*)$/); if (!m) return { status: 404 };
  const rest = m[2];
  if (rest === '') return { html: homePage(ctx) };
  let mm;
  if ((mm = rest.match(/^name\/([a-z0-9-]+)\/$/))) { const r = BY.get(mm[1]); return r && r.pg ? { html: profilePage(ctx, r) } : { status: 404 }; }
  if (rest === 'name/') return { html: shellProfile(ctx) };
  if (rest === 'names/') return { html: namesIndex(ctx) };
  if ((mm = rest.match(/^names\/([a-z]|other)\/$/))) return { html: letterPage(ctx, mm[1]) };
  if ((mm = rest.match(/^(boys|girls|unisex)\/$/))) return { html: genderPage(ctx, mm[1]) };
  if (rest === 'origins/') return { html: originsPage(ctx) };
  if ((mm = rest.match(/^origin\/([a-z]{2,3})\/$/))) return { html: originPage(ctx, mm[1]) };
  if ((mm = rest.match(/^([a-z]+)\/$/)) && TOOLS.includes(mm[1])) return { html: toolPage(ctx, mm[1]) };
  if (mm && PAGE_SLUGS.includes(mm[1])) return { html: infoPage(ctx, mm[1]) };
  return { status: 404 };
}

export function staticPaths(_, locales) {
  const out = [];
  const oc = originCounts().map(([c]) => c);
  for (const l of locales) {
    out.push(`/${l}/`, `/${l}/name/`, `/${l}/names/`, `/${l}/origins/`);
    for (const x of [...LETTERS, 'other']) out.push(`/${l}/names/${x}/`);
    for (const g of ['boys', 'girls', 'unisex']) out.push(`/${l}/${g}/`);
    for (const c of oc) out.push(`/${l}/origin/${c}/`);
    for (const t of TOOLS) out.push(`/${l}/${t}/`);
    for (const p of PAGE_SLUGS) out.push(`/${l}/${p}/`);
    for (const r of PAGES) out.push(`/${l}/name/${r.k}/`);
  }
  return out;
}

// ---------- files for the browser ----------
export function searchIndex() { return []; }
function popFlag(r) {
  const f = popFacts(r); const vals = Object.values(f);
  if (!vals.length) return 'n';
  const total = vals.reduce((s, x) => s + x.total, 0);
  if (vals.some((x) => x.best && x.best.y < 1930)) return total < 100 ? 'r' : 'h';
  if (total < 100) return 'r';
  return 't';
}
export function extraFiles() {
  const files = {};
  const lastShare = (r) => { let v = 0; for (const [cc, bys] of Object.entries(r.pop || {})) for (const { s } of Object.values(bys)) { const y = s[0] + s.length - 2; if (y === POPMETA[cc].y1) v = Math.max(v, s[s.length - 1] || 0); } return v; };
  // top names in the latest year → 'popular' flag (share ≥ 100 per 100k)
  const facets = RECORDS.map((r) => { const f = fold(r.n); const pf = popFlag(r); const ls = lastShare(r); return [r.k, r.g, f.replace(/[^a-z]/g, '').length || r.n.length, syllables(r.n), f.slice(0, 3), f.slice(-4), (r.lng || []).filter((c) => !c.startsWith('~'))[0] || '', ls >= 100 ? 't' : pf === 't' ? 'p' : pf, Object.keys(r.b?.c || {})[0] || '', Math.round(r.sc * 10), r.pg ? 1 : 0]; });
  files['data/facets.json'] = JSON.stringify(facets);
  // record shards (no long texts; profiles of documented names are static pages)
  const shards = Array.from({ length: SHARDS }, () => ({}));
  for (const r of RECORDS) { const { wp, p, sc, ...rest } = r; shards[shardOf(r.k)][r.k] = rest; }
  shards.forEach((s, i) => { files[`data/n/${i}.json`] = JSON.stringify(s); });
  files['data/geo.json'] = JSON.stringify(GEO);
  for (const l of L40) {
    // [k, display, latin if different, g, pg, origin, top country]
    const idx = RECORDS.map((r) => { const d = disp(r, l); return [r.k, d, d !== r.n ? r.n : '', r.g, r.pg ? 1 : 0, (r.lng || []).filter((c) => !c.startsWith('~')).slice(0, 2).join(' '), Object.keys(r.b?.c || {}).slice(0, 2).join(' ')]; });
    files[`data/idx-${l}.json`] = JSON.stringify(idx);
    const mean = PAGES.filter((r) => r.wp?.[l]?.[1]).map((r) => [r.k, r.wp[l][1].slice(0, 420)]);
    files[`data/mean-${l}.json`] = JSON.stringify(mean);
  }
  return files;
}

export function sitemapFiles(origin, locales, built) {
  const out = {};
  const idx = [];
  for (const l of locales) {
    const paths = staticPaths(null, [l]).filter((p) => !p.endsWith('/name/') && !p.endsWith('/saved/'));
    out[`sitemaps/${l}.xml`] = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paths.map((p) => `<url><loc>${origin}${p}</loc><lastmod>${built}</lastmod></url>`).join('\n')}\n</urlset>\n`;
    idx.push(`<sitemap><loc>${origin}/sitemaps/${l}.xml</loc></sitemap>`);
  }
  out['sitemap.xml'] = `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${idx.join('\n')}\n</sitemapindex>\n`;
  return out;
}

export function llmsTxt(origin, locales) {
  return `# Onomia\n\n> Global name intelligence: ${RECORDS.length} given names with forms in every writing system, sourced meanings (Wikipedia), official births by year (U.S. SSA, Statistics Norway 1880–2017) and notable bearers by country (Wikidata).\n\n## Main pages\n\n${locales.map((l) => `- [Onomia (${l})](${origin}/${l}/)`).join('\n')}\n\n## Tools\n\n- [Name map](${origin}/en/map/)\n- [Popularity over time](${origin}/en/trends/)\n- [Name network](${origin}/en/network/)\n- [Sound lab](${origin}/en/sound/)\n- [Discover names](${origin}/en/discover/)\n\n## Method\n\n- [Sources and method](${origin}/en/methodology/)\n- [Sitemap](${origin}/sitemap.xml)\n`;
}
