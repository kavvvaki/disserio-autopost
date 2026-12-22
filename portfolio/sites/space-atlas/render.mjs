// Stellary renderer: static pages for stars, constellations, Messier objects, planets and tools.
// Charts are language-neutral SVG files (one per constellation) shared by every page; markers and labels are HTML on top.
import { adxBlock } from '../../tools/adx.mjs';
import SKY from './data/sky.json' with { type: 'json' };
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import CHART from './data/chart.json' with { type: 'json' };
import { project, visibility, midnightDay, tempFromBV, starColor, separation, PLANETS } from './sky.mjs';

export const ALL_LOCALES = ['en', 'es', 'de', 'fr', 'pt', 'it', 'nl', 'pl', 'tr', 'ru', 'uk', 'kk', 'vi', 'id'];
const NATIVE = { en: 'English', es: 'Español', de: 'Deutsch', fr: 'Français', pt: 'Português', it: 'Italiano', nl: 'Nederlands', pl: 'Polski', tr: 'Türkçe', ru: 'Русский', uk: 'Українська', kk: 'Қазақша', vi: 'Tiếng Việt', id: 'Bahasa Indonesia' };
const PAGE_SLUGS = ['about', 'privacy', 'terms', 'contact'];
export const TOOLS = { sky: 'sky-map', moon: 'moon-calendar', planets: 'planets-tonight' };
const BODIES = ['sun', 'mercury', 'venus', 'earth', 'moon', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune'];
const PDIR = new URL('./brand/planets/', import.meta.url);
const PHOTO = new Set(existsSync(PDIR) ? readdirSync(PDIR).filter((f) => f.endsWith('-200.webp')).map((f) => f.split('-')[0]) : []);
// A body as a photo (NASA, public domain) on black, or the drawn disc where no photo is kept.
const orb = (b, size = 200, cls = '') => (PHOTO.has(b) ? `<img class="orb-img ${cls}" src="/img/planets/${b}-${size}.webp" width="${size}" height="${size}" alt="" loading="${size > 200 ? 'eager' : 'lazy'}" decoding="async">` : `<span class="planet p-${b} ${cls}" aria-hidden="true"></span>`);
const MAIL = 'info@soavtor.org';
const W = 1000, H = 680;

export const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const fill = (s, v) => String(s).replace(/\{(\w+)\}/g, (m, k) => (v[k] != null ? v[k] : m));
const json = (o) => JSON.stringify(o).replace(/</g, '\\u003c');

// ---------- data ----------
const CONS = SKY.cons; const CON = Object.fromEntries(CONS.map((c) => [c.ab, c]));
const STARS = SKY.stars.map((s, i) => ({ ...s, rank: i + 1 }));
const STAR = new Map(STARS.map((s) => [s.slug, s]));
const MES = SKY.messier; const MESS = new Map(MES.map((m) => [m.slug, m]));
const CON_SLUG = new Map(CONS.map((c) => [c.slug, c]));
const byCon = (ab) => STARS.filter((s) => s.con === ab);
const mesCon = (ab) => MES.filter((m) => m.con === ab);
export const counts = { stars: STARS.length, cons: CONS.length, messier: MES.length };

// Physical facts of solar-system bodies (rounded, stable values)
const BODY = {
  sun: { kind: 'star', diam: 1392700, au: null, year: null, day: 609.1 },
  moon: { kind: 'moon', diam: 3474.8, au: null, year: 27.32, day: 655.7 },
  mercury: { kind: 'rocky', diam: 4879, au: 0.387, year: 88, day: 1407.6 },
  venus: { kind: 'rocky', diam: 12104, au: 0.723, year: 224.7, day: 5832.5 },
  earth: { kind: 'rocky', diam: 12742, au: 1, year: 365.26, day: 23.93 },
  mars: { kind: 'rocky', diam: 6779, au: 1.524, year: 687, day: 24.6 },
  jupiter: { kind: 'gas', diam: 139820, au: 5.203, year: 4333, day: 9.9 },
  saturn: { kind: 'gas', diam: 116460, au: 9.537, year: 10759, day: 10.7 },
  uranus: { kind: 'ice', diam: 50724, au: 19.19, year: 30687, day: 17.2 },
  neptune: { kind: 'ice', diam: 49244, au: 30.07, year: 60190, day: 16.1 },
};

// ---------- formatting ----------
const nf = (loc, v, d = 0) => new Intl.NumberFormat(loc === 'kk' ? 'kk-KZ' : loc, { maximumFractionDigits: d, minimumFractionDigits: 0 }).format(v);
const sig = (loc, v) => (v >= 1000 ? nf(loc, Number(v.toPrecision(3))) : nf(loc, v, v < 1 ? 3 : v < 10 ? 2 : v < 100 ? 1 : 0));
const month = (loc, m, cap) => { const s = new Intl.DateTimeFormat(loc === 'kk' ? 'kk-KZ' : loc, { month: 'long' }).format(new Date(Date.UTC(2026, m, 15))); return cap ? s.charAt(0).toUpperCase() + s.slice(1) : ['vi', 'kk'].includes(loc) ? s.charAt(0).toLowerCase() + s.slice(1) : s; };
const bestMonth = (loc, raH, cap) => month(loc, Math.min(11, Math.floor((midnightDay(raH) - 1) / 30.44)), cap);
const lat = (L, v) => `${nf('en', Math.abs(Math.round(v)))}° ${v >= 0 ? L.units.N : L.units.S}`;
const raStr = (h) => { const hh = Math.floor(h), mm = (h - hh) * 60; return `${hh}h ${mm.toFixed(1)}m`; };
const decStr = (d) => { const a = Math.abs(d), dd = Math.floor(a), mm = Math.round((a - dd) * 60); return `${d < 0 ? '−' : '+'}${dd}° ${String(mm).padStart(2, '0')}′`; };
const lyOf = (s) => (s.dist ? s.dist * 3.26156 : null);
const nameOf = (o, loc) => o.n?.[loc] || o.n?.en || o.en || o.proper || o.desig;
const conName = (ab, loc) => CON[ab]?.n[loc] || CON[ab]?.la || ab;
const mesName = (m, loc, L) => { const n = m.n[loc] || m.n.en; return n ? `${m.m} — ${n}` : `${m.m} (${L.messier.types[m.type]})`; };
const GREEK = { Alp: 'α', Bet: 'β', Gam: 'γ', Del: 'δ', Eps: 'ε', Zet: 'ζ', Eta: 'η', The: 'θ', Iot: 'ι', Kap: 'κ', Lam: 'λ', Mu: 'μ', Nu: 'ν', Xi: 'ξ', Omi: 'ο', Pi: 'π', Rho: 'ρ', Sig: 'σ', Tau: 'τ', Ups: 'υ', Phi: 'φ', Chi: 'χ', Psi: 'ψ', Ome: 'ω' };
const varName = (s) => (s.v ? `${GREEK[s.v.replace(/\d+$/, '')] ? GREEK[s.v.replace(/\d+$/, '')] + (s.v.match(/\d+$/)?.[0] || '') : s.v} ${s.con}` : null);
const topBucket = (r) => [10, 25, 50, 100, 200, 300, 500, 750, 1050].find((b) => r <= b);
function spec(s) {
  const m = (s.sp || '').match(/^(?:sd)?([OBAFGKM])[0-9.]*\s*(Ia|Ib|I|II|III|IV|V)?/) || (s.sp || '').match(/^(D)/);
  return { cls: m?.[1] || null, lum: m?.[2] ? m[2].replace(/a|b/, '') : null };
}
const tempOf = (s) => (s.ci != null ? tempFromBV(s.ci) : null);
const radiusOf = (s) => { const t = tempOf(s); return s.lum && t ? Math.sqrt(s.lum) * (5772 / t) ** 2 : null; };

// ---------- urls ----------
export const urls = {
  home: (loc) => `/${loc}/`,
  star: (loc, s) => `/${loc}/star/${s.slug}/`,
  con: (loc, c) => `/${loc}/constellation/${c.slug}/`,
  mes: (loc, m) => `/${loc}/messier/${m.slug}/`,
  body: (loc, b) => `/${loc}/planets/${b}/`,
  stars: (loc) => `/${loc}/stars/`, cons: (loc) => `/${loc}/constellations/`, messier: (loc) => `/${loc}/messier/`, planets: (loc) => `/${loc}/planets/`,
  tool: (loc, t) => `/${loc}/${TOOLS[t]}/`,
  page: (loc, p) => `/${loc}/${p}/`,
};
const alt = (ctx, f) => ctx.locales.map((l) => [l, f(l)]);

// ---------- charts ----------
// One stereographic chart per constellation, scaled so its figure fills ~80% of the plate.
const GEOM = {};
for (const c of CONS) {
  const pts = [...c.lines.flat().map(([a, d]) => [((a + 360) % 360) / 15, d]), ...byCon(c.ab).slice(0, 12).map((s) => [s.ra, s.dec])];
  let ext = 4; for (const [r, d] of pts) { const p = project(r, d, c.ra, c.dec); if (p) ext = Math.max(ext, Math.abs(p[0]) / (W / H), Math.abs(p[1])); }
  GEOM[c.ab] = { ra: c.ra, dec: c.dec, k: (H * 0.4) / ext };
}
const xy = (ab, raH, dec) => { const g = GEOM[ab]; const p = project(raH, dec, g.ra, g.dec); return p ? [W / 2 + p[0] * g.k, H / 2 + p[1] * g.k] : null; };
const inPlate = (p, m = 0) => p && p[0] > -m && p[0] < W + m && p[1] > -m && p[1] < H + m;
const r1 = (v) => Math.round(v * 10) / 10;
function chartSvg(ab) {
  const P = (raH, dec) => xy(ab, raH, dec);
  const path = (line, close) => { let d = '', pen = false; for (const [a, dec] of line) { const p = P(((a + 360) % 360) / 15, dec); if (!inPlate(p, 400)) { pen = false; continue; } d += `${pen ? 'L' : 'M'}${r1(p[0])} ${r1(p[1])}`; pen = true; } return d && close ? d + 'Z' : d; };
  const mw = CHART.mw.map((lvl, i) => `<path d="${lvl.p.map((r) => path(r, true)).join('')}" fill="#9fb3ff" fill-opacity="${[0.05, 0.05, 0.06][i]}"/>`).join('');
  const grid = [];
  for (let d = -75; d <= 75; d += 15) { const line = []; for (let a = 0; a <= 360; a += 3) line.push([a, d]); grid.push(path(line)); }
  for (let h = 0; h < 24; h++) { const line = []; for (let d = -88; d <= 88; d += 4) line.push([h * 15, d]); grid.push(path(line)); }
  const borders = CHART.borders.map((l) => path(l)).join('');
  const other = CONS.filter((c) => c.ab !== ab).map((c) => c.lines.map((l) => path(l)).join('')).join('');
  const own = CON[ab].lines.map((l) => path(l)).join('');
  const stars = CHART.field.map(([ra, dec, mag, ci]) => { const p = P(ra, dec); if (!inPlate(p, 10)) return ''; const r = Math.max(0.9, 6.2 - mag * 0.95); return `<circle cx="${r1(p[0])}" cy="${r1(p[1])}" r="${r1(r)}" fill="${starColor(tempFromBV(ci))}"/>`; }).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="#0b1024"/>${mw}<path d="${grid.join('')}" fill="none" stroke="#5c6c9c" stroke-opacity=".22" stroke-width="1"/><path d="${borders}" fill="none" stroke="#7f8fc4" stroke-opacity=".45" stroke-width="1.2" stroke-dasharray="5 5"/><path d="${other}" fill="none" stroke="#8a96c2" stroke-opacity=".35" stroke-width="1.3"/><path d="${own}" fill="none" stroke="#d9a76a" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>${stars}</svg>`;
}
// Small stick figure for tiles (inline)
function figure(c) {
  const pts = c.lines.flat(); const pr = pts.map(([a, d]) => project(((a + 360) % 360) / 15, d, c.ra, c.dec)).filter(Boolean);
  const xs = pr.map((p) => p[0]), ys = pr.map((p) => p[1]); const minx = Math.min(...xs), maxx = Math.max(...xs), miny = Math.min(...ys), maxy = Math.max(...ys);
  const s = Math.min(88 / (maxx - minx || 1), 58 / (maxy - miny || 1)); const ox = 50 - ((minx + maxx) / 2) * s, oy = 35 - ((miny + maxy) / 2) * s;
  const d = c.lines.map((l) => l.map(([a, dd], i) => { const p = project(((a + 360) % 360) / 15, dd, c.ra, c.dec); return p ? `${i ? 'L' : 'M'}${r1(ox + p[0] * s)} ${r1(oy + p[1] * s)}` : ''; }).join('')).join('');
  const dots = [...new Set(pts.map((p) => p.join(',')))].map((k) => { const [a, dd] = k.split(',').map(Number); const p = project(((a + 360) % 360) / 15, dd, c.ra, c.dec); return p ? `<circle cx="${r1(ox + p[0] * s)}" cy="${r1(oy + p[1] * s)}" r="1.6"/>` : ''; }).join('');
  return `<svg viewBox="0 0 100 70" aria-hidden="true"><path d="${d}"/>${dots}</svg>`;
}
function chartBlock(ctx, ab, { marker, labels = [], caption }) {
  const pct = (p) => `left:${r1((p[0] / W) * 100)}%;top:${r1((p[1] / H) * 100)}%`;
  const lab = labels.map(([o, href, name]) => { const p = xy(ab, o.ra, o.dec); return inPlate(p, -20) ? `<a class="lbl" style="${pct(p)}" href="${href}">${esc(name)}</a>` : ''; }).join('');
  const mk = marker ? (() => { const p = xy(ab, marker.ra, marker.dec); return p ? `<span class="mark" style="${pct(p)}" aria-hidden="true"></span>` : ''; })() : '';
  return `<figure class="plate"><div class="plate-in"><img src="/charts/${ab}.svg" width="${W}" height="${H}" alt="${esc(caption)}" loading="lazy" decoding="async">${lab}${mk}</div><figcaption>${esc(caption)}</figcaption></figure>`;
}

// ---------- shell ----------
const MARK = '<svg viewBox="0 0 32 32" width="28" height="28" aria-hidden="true"><circle cx="16" cy="16" r="14.5" fill="none" stroke="currentColor" stroke-opacity=".45"/><path d="M16 4.5 18.2 13.8 27.5 16 18.2 18.2 16 27.5 13.8 18.2 4.5 16 13.8 13.8Z" fill="#d9a76a"/><circle cx="24" cy="8.5" r="1.3" fill="currentColor"/><circle cx="8" cy="23" r="1" fill="currentColor"/></svg>';
const ICON_SEARCH = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="2"/><path d="m20 20-4-4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
export function shell(ctx, { title, description, path, alts, body, ld = [], robots, live }) {
  const { loc, L, origin, assets } = ctx; const S = L.site;
  const canon = `${origin}${path}`;
  const altLinks = alts ? alts.map(([l, p]) => `<link rel="alternate" hreflang="${l}" href="${origin}${p}">`).join('') + `<link rel="alternate" hreflang="x-default" href="${origin}${alts.find(([l]) => l === 'en')[1]}">` : '';
  const langMenu = (alts || ctx.locales.map((l) => [l, urls.home(l)])).map(([l, p]) => `<a href="${p}" hreflang="${l}" lang="${l}"${l === loc ? ' aria-current="true"' : ''}><b>${l.toUpperCase()}</b> ${NATIVE[l]}</a>`).join('');
  const cfg = { loc, none: S.none, tl: { s: L.stars.name, c: L.site.nav.cons, m: L.site.nav.messier }, index: assets['index.json'], sky: assets['sky.json'], L: { live: L.live, units: L.units, home: { default: L.home.default, located: L.home.located }, planets: { names: L.planets.names, ph: L.planets.ph, morning: L.planets.morning, evening: L.planets.evening, allNight: L.planets.allNight, lost: L.planets.lost, inCon: L.planets.inCon, elong: L.planets.elong } }, cons: Object.fromEntries(CONS.map((c) => [c.ab, [c.n[loc], c.slug]])), ...(live || {}) };
  const nav = [['sky', urls.tool(loc, 'sky')], ['stars', urls.stars(loc)], ['cons', urls.cons(loc)], ['messier', urls.messier(loc)], ['planets', urls.planets(loc)], ['moon', urls.body(loc, 'moon')]];
  return `<!doctype html>
<html lang="${loc}" data-theme="dark">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="robots" content="${robots || 'index,follow,max-image-preview:large'}">
<link rel="canonical" href="${canon}">${altLinks}
<meta property="og:type" content="website"><meta property="og:site_name" content="Stellary"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${canon}"><meta property="og:locale" content="${L.meta.og}"><meta name="twitter:card" content="summary">
<meta name="theme-color" content="#0b1024">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preload" href="/assets/fonts/literata-${['ru', 'uk', 'kk'].includes(loc) ? 'cyrillic' : loc === 'vi' ? 'vietnamese' : 'latin'}-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<script>try{var t=localStorage.getItem('st.theme');if(t)document.documentElement.dataset.theme=t}catch(e){}</script>
<link rel="stylesheet" href="${assets['site.css']}">
${ctx.adsense ? `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ctx.adsense}" crossorigin="anonymous"></script>` : ''}
${ld.map((j) => `<script type="application/ld+json">${json(j)}</script>`).join('')}
</head>
<body>
<a class="skip" href="#main">${esc(S.skip)}</a>
<header class="top"><div class="wrap top-in">
<a class="logo" href="${urls.home(loc)}">${MARK}<span>Stellary</span></a>
<nav class="nav" aria-label="main">${nav.map(([k, h]) => `<a href="${h}"${path === h ? ' aria-current="page"' : ''}>${esc(S.nav[k])}</a>`).join('')}</nav>
<form class="find" role="search" data-find><label class="sr" for="q">${esc(S.search)}</label>${ICON_SEARCH}<input id="q" type="search" autocomplete="off" spellcheck="false" placeholder="${esc(S.search)}"><ul class="find-res" role="listbox"></ul></form>
<details class="lang"><summary aria-label="${esc(S.lang)}">${loc.toUpperCase()}</summary><div class="lang-menu">${langMenu}</div></details>
<button class="theme" type="button" data-theme-toggle aria-label="${esc(S.theme)}" title="${esc(S.theme)}"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" fill="currentColor"/></svg></button>
</div></header>
<main id="main">
${body}
</main>
${adxBlock(ctx.adsterra, ctx.loc)}
<footer class="foot"><div class="wrap foot-in">
<div><a class="logo" href="${urls.home(loc)}">${MARK}<span>Stellary</span></a><p>${esc(S.footer)} ${esc(S.tagline)}.</p></div>
<nav aria-label="footer">${PAGE_SLUGS.map((p) => `<a href="${urls.page(loc, p)}">${esc(S.pages[p])}</a>`).join('')}${Object.keys(TOOLS).map((t) => `<a href="${urls.tool(loc, t)}">${esc(L.tools[t].h1)}</a>`).join('')}</nav>
<p class="credits">${esc(S.credits)} Planet photos: NASA/JPL, NASA/SDO, NASA/GSFC (public domain); Mars: ESA &amp; MPS for OSIRIS Team, CC BY-SA 3.0 IGO.</p>
</div></footer>
<script type="application/json" id="st-config">${json(cfg)}</script>
<script type="module" src="${assets['app.js']}"></script>
</body>
</html>`;
}
const crumbs = (items) => `<nav class="crumbs" aria-label="breadcrumbs">${items.map(([n, h], i) => (i < items.length - 1 ? `<a href="${h}">${esc(n)}</a>` : `<span aria-current="page">${esc(n)}</span>`)).join('<span aria-hidden="true">/</span>')}</nav>`;
const crumbLd = (ctx, items) => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items.map(([n, h], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: `${ctx.origin}${h}` })) });
const faqLd = (qa) => ({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: qa.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) });
const rows = (list) => `<dl class="facts">${list.filter(([, v]) => v != null && v !== '').map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${v}</dd></div>`).join('')}</dl>`;
const liveBox = (L, ra, dec) => `<section class="live" data-live data-ra="${ra}" data-dec="${dec}"><h2>${esc(L.live.title)}</h2><p class="live-where" data-where></p><dl class="live-grid"><div><dt>${esc(L.live.rise)}</dt><dd data-rise>—</dd></div><div><dt>${esc(L.live.transit)}</dt><dd data-transit>—</dd></div><div><dt>${esc(L.live.set)}</dt><dd data-set>—</dd></div><div><dt>${esc(L.live.alt)}</dt><dd data-alt>—</dd></div></dl><p class="live-note" data-note>${esc(L.live.today)}</p><button class="btn ghost" type="button" data-locate>${esc(L.home.locate)}</button></section>`;

// ---------- star page ----------
function starPage(ctx, s) {
  const { loc, L } = ctx; const T = L.star; const c = CON[s.con]; const name = nameOf(s, loc); const cn = conName(s.con, loc);
  const ly = lyOf(s); const { cls, lum: lc } = spec(s); const temp = tempOf(s); const rad = radiusOf(s); const vis = visibility(s.dec);
  const lyTxt = ly ? sig(loc, ly) : '—';
  const sentences = [fill(T.lead, { name: esc(name), mag: nf(loc, s.mag, 2), top: nf(loc, topBucket(s.rank)), ly: lyTxt, con: `<a href="${urls.con(loc, c)}">${esc(cn)}</a>` })];
  if (ly) sentences.push(ly < 2500 ? fill(T.light, { year: Math.round(2026 - ly) }) : fill(T.lightOld, { n: nf(loc, Math.floor(ly / 100) * 100) }));
  if (s.lum) sentences.push(s.lum >= 1 ? fill(T.lumMore, { lum: sig(loc, s.lum) }) : fill(T.lumLess, { lum: `${nf(loc, s.lum * 100, 0)}%` }));
  if (temp) sentences.push(fill(temp > 5772 ? T.hotter : T.cooler, { temp: nf(loc, Math.round(temp / 10) * 10) }));
  const vis2 = [fill(T.visible, { from: lat(L, vis.from), to: lat(L, vis.to) })];
  if (vis.circumpolarN != null) vis2.push(fill(T.cpN, { lat: lat(L, vis.circumpolarN) })); if (vis.circumpolarS != null) vis2.push(fill(T.cpS, { lat: lat(L, vis.circumpolarS) }));
  vis2.push(fill(T.best, { month: bestMonth(loc, s.ra) }));
  const color = cls ? T.colors[cls] : null; const kind = lc ? T.classes[lc] : cls === 'D' ? T.classes.D : null;
  const cats = [s.hr && `HR ${s.hr}`, s.hd && `HD ${s.hd}`, s.hip && `HIP ${s.hip}`].filter(Boolean).join(', ');
  const facts = rows([
    [T.rows.desig, esc(s.desig)], [T.rows.con, `<a href="${urls.con(loc, c)}">${esc(cn)}</a>`], [T.rows.mag, nf(loc, s.mag, 2)], [T.rows.rank, `${nf(loc, s.rank)} / ${nf(loc, STARS.length)}`], [T.rows.abs, s.abs != null ? nf(loc, s.abs, 2) : null],
    [T.rows.dist, ly ? `${sig(loc, ly)} ${esc(L.units.ly)} · ${sig(loc, s.dist)} ${esc(L.units.pc)}` : null], [T.rows.sp, s.sp ? esc(s.sp) : null], [T.rows.color, color && `<span class="swatch" style="background:${starColor(temp || 6000)}"></span>${esc(color)}`], [T.rows.cls, kind && esc(kind)],
    [T.rows.temp, temp && `${nf(loc, Math.round(temp / 10) * 10)} ${L.units.K}`], [T.rows.lum, s.lum && sig(loc, s.lum)], [T.rows.radius, rad && rad < 2000 ? sig(loc, rad) : null], [T.rows.ra, raStr(s.ra)], [T.rows.dec, decStr(s.dec)], [T.rows.var, varName(s) && esc(varName(s))], [T.rows.cat, cats],
  ]);
  const near = byCon(s.con).filter((x) => x !== s).slice(0, 8);
  const labels = byCon(s.con).slice(0, 7).filter((x) => x !== s).map((x) => [x, urls.star(loc, x), nameOf(x, loc)]);
  const qa = [[fill(T.q1, { name }), ly ? fill(T.a1, { ly: lyTxt, pc: sig(loc, s.dist) }) : null], [fill(T.q2, { name }), fill(T.a2, { mag: nf(loc, s.mag, 2) })], [fill(T.q3, { name }), color && temp ? fill(T.a3, { color, temp: nf(loc, Math.round(temp / 10) * 10) }) : null]].filter(([, a]) => a);
  const glow = starColor(temp || 6000);
  const items = [[L.site.nav.stars, urls.stars(loc)], [cn, urls.con(loc, c)], [name, urls.star(loc, s)]];
  const body = `<article class="obj">
<header class="obj-head wrap" style="--glow:${glow}">${crumbs(items)}<div class="obj-title"><span class="orb" aria-hidden="true"></span><div><h1>${esc(name)}</h1><p class="sub">${esc(s.desig !== name ? s.desig : cats.split(',')[0])}${kind ? ` · ${esc(kind)}` : ''}</p></div></div></header>
<div class="wrap obj-grid">
<div class="obj-main"><div class="prose"><p class="lead">${sentences.join(' ')}</p><p>${vis2.join(' ').replace(/\.\./g, '.')}</p></div>
<h2>${esc(T.chart)}</h2>${chartBlock(ctx, s.con, { marker: s, labels, caption: fill(L.cons.chart, { name: cn }) })}
<h2>${esc(T.faq)}</h2><div class="faq">${qa.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div></div>
<aside class="obj-side">${liveBox(L, s.ra, s.dec)}<section><h2>${esc(T.facts)}</h2>${facts}</section></aside>
</div>
${near.length ? `<section class="wrap"><h2>${esc(fill(T.near, { con: cn }))}</h2><ul class="cards">${near.map((x) => starCard(ctx, x)).join('')}</ul></section>` : ''}
</article>`;
  const title = fill(T.title, { name });
  return shell(ctx, { title, description: fill(T.description, { name, desig: s.desig, con: cn, ly: lyTxt, mag: nf(loc, s.mag, 2) }), path: urls.star(loc, s), alts: alt(ctx, (l) => urls.star(l, s)), body, ld: [crumbLd(ctx, items), faqLd(qa)] });
}
function starCard(ctx, s) {
  const { loc, L } = ctx; const ly = lyOf(s); const t = tempOf(s);
  return `<li><a class="card" href="${urls.star(loc, s)}"><span class="dot" style="--c:${starColor(t || 6000)};--s:${Math.max(6, 18 - s.mag * 2.6)}px"></span><b>${esc(nameOf(s, loc))}</b><small>${nf(loc, s.mag, 2)}${ly ? ` · ${sig(loc, ly)} ${esc(L.units.ly)}` : ''}</small></a></li>`;
}

// ---------- constellation page ----------
function conPage(ctx, c) {
  const { loc, L } = ctx; const T = L.cons; const name = c.n[loc]; const st = byCon(c.ab); const ms = mesCon(c.ab); const top = st[0];
  const vis = visibility(c.dec); const bm = bestMonth(loc, c.ra);
  const p = [fill(T.lead, { name: esc(name), n: nf(loc, c.nStars) })];
  if (top) p.push(fill(T.brightest, { star: `<a href="${urls.star(loc, top)}">${esc(nameOf(top, loc))}</a>`, mag: nf(loc, top.mag, 2) }));
  p.push(fill(T.best, { month: bm }));
  const visTxt = fill(T.visible, { from: lat(L, Math.max(-90, c.dec - 90 + 20)), to: lat(L, Math.min(90, c.dec + 90 - 20)) });
  const facts = rows([[T.rows.la, `<i>${esc(c.la)}</i>`], [T.rows.gen, `<i>${esc(c.gen)}</i>`], [T.rows.abbr, c.ab], [T.rows.n, nf(loc, c.nStars)], [T.rows.best, bestMonth(loc, c.ra, true)], [T.rows.lat, `${lat(L, Math.max(-90, c.dec - 70))} … ${lat(L, Math.min(90, c.dec + 70))}`]]);
  const labels = st.slice(0, 8).map((x) => [x, urls.star(loc, x), nameOf(x, loc)]).concat(ms.map((m) => [m, urls.mes(loc, m), m.m]));
  const neighbors = CONS.filter((o) => o !== c).map((o) => [separation(c.ra, c.dec, o.ra, o.dec), o]).sort((a, b) => a[0] - b[0]).slice(0, 6).map((x) => x[1]);
  const items = [[L.site.nav.cons, urls.cons(loc)], [name, urls.con(loc, c)]];
  const body = `<article class="obj">
<header class="obj-head wrap con-head">${crumbs(items)}<div class="obj-title"><span class="fig-big" aria-hidden="true">${figure(c)}</span><div><h1>${esc(name)}</h1><p class="sub"><i>${esc(c.la)}</i> · ${c.ab}</p></div></div></header>
<div class="wrap">${chartBlock(ctx, c.ab, { labels, caption: fill(T.chart, { name }) })}</div>
<div class="wrap obj-grid">
<div class="obj-main"><div class="prose"><p class="lead">${p.join(' ')}</p><p>${visTxt.replace(/\.\./g, '.')}</p></div>
${st.length ? `<h2>${esc(fill(T.stars, { name }))}</h2><ul class="cards">${st.slice(0, 24).map((x) => starCard(ctx, x)).join('')}</ul>` : ''}
${ms.length ? `<h2>${esc(fill(T.messier, { name }))}</h2><ul class="cards">${ms.map((m) => mesCard(ctx, m)).join('')}</ul>` : ''}
<h2>${esc(T.neighbors)}</h2><ul class="tiles">${neighbors.map((o) => conTile(ctx, o)).join('')}</ul></div>
<aside class="obj-side">${liveBox(L, c.ra, c.dec)}<section>${facts}</section></aside>
</div></article>`;
  return shell(ctx, { title: fill(T.title, { name }), description: fill(T.description, { name, la: c.la, n: nf(loc, c.nStars), star: top ? nameOf(top, loc) : '—', month: bm }), path: urls.con(loc, c), alts: alt(ctx, (l) => urls.con(l, c)), body, ld: [crumbLd(ctx, items)] });
}
const conTile = (ctx, c) => `<li><a class="tile" href="${urls.con(ctx.loc, c)}">${figure(c)}<b>${esc(c.n[ctx.loc])}</b><small><i>${esc(c.la)}</i></small></a></li>`;

// ---------- Messier page ----------
function mesPage(ctx, m) {
  const { loc, L } = ctx; const T = L.messier; const name = mesName(m, loc, L); const cn = conName(m.con, loc); const c = CON[m.con];
  const p = [fill(T.lead, { name: esc(m.n[loc] || m.n.en || m.m), type: esc(T.types[m.type]), con: `<a href="${urls.con(loc, c)}">${esc(cn)}</a>` })];
  if (m.ly) p.push(fill(T.dist, { ly: sig(loc, m.ly) }));
  if (m.mag != null) p.push(fill(m.mag < 5 ? T.eye : m.mag < 8 ? T.bino : T.scope, { mag: nf(loc, m.mag, 1) }));
  const [a, b] = (m.dim || '').split('x');
  const facts = rows([[T.rows.m, m.m], [T.rows.ngc, m.ngc && esc(m.ngc)], [T.rows.type, esc(T.types[m.type])], [T.rows.con, `<a href="${urls.con(loc, c)}">${esc(cn)}</a>`], [T.rows.mag, m.mag != null ? nf(loc, m.mag, 1) : null], [T.rows.size, a ? fill(T.sizeVal, { a: nf(loc, +a, 1), b: nf(loc, +(b || a), 1) }) : null], [T.rows.dist, m.ly ? `${sig(loc, m.ly)} ${esc(L.units.ly)}` : null], [T.rows.ra, raStr(m.ra)], [T.rows.dec, decStr(m.dec)], [T.rows.best, bestMonth(loc, m.ra, true)]]);
  const others = mesCon(m.con).filter((x) => x !== m).concat(MES.filter((x) => x.type === m.type && x.con !== m.con).slice(0, 6)).slice(0, 8);
  const labels = byCon(m.con).slice(0, 6).map((x) => [x, urls.star(loc, x), nameOf(x, loc)]);
  const items = [[L.site.nav.messier, urls.messier(loc)], [m.m, urls.mes(loc, m)]];
  const body = `<article class="obj">
<header class="obj-head wrap dso-head">${crumbs(items)}<div class="obj-title"><span class="dso dso-${m.type}" aria-hidden="true"></span><div><h1>${esc(name)}</h1><p class="sub">${esc(T.types[m.type])}${m.ngc ? ` · ${esc(m.ngc)}` : ''}</p></div></div></header>
<div class="wrap obj-grid">
<div class="obj-main"><div class="prose"><p class="lead">${p.join(' ')}</p><p>${esc(T.about[m.type])}</p></div>
<h2>${esc(L.star.chart)}</h2>${chartBlock(ctx, m.con, { marker: m, labels, caption: fill(L.cons.chart, { name: cn }) })}</div>
<aside class="obj-side">${liveBox(L, m.ra, m.dec)}<section>${facts}</section></aside>
</div>
<section class="wrap"><ul class="cards">${others.map((x) => mesCard(ctx, x)).join('')}</ul></section></article>`;
  return shell(ctx, { title: fill(T.title, { name }), description: fill(T.description, { name, con: cn, mag: m.mag != null ? nf(loc, m.mag, 1) : '—', ly: m.ly ? sig(loc, m.ly) : '—' }), path: urls.mes(loc, m), alts: alt(ctx, (l) => urls.mes(l, m)), body, ld: [crumbLd(ctx, items)] });
}
const mesCard = (ctx, m) => `<li><a class="card" href="${urls.mes(ctx.loc, m)}"><span class="dso dso-${m.type} sm" aria-hidden="true"></span><b>${esc(m.m)}${m.n[ctx.loc] || m.n.en ? ` <span>${esc(m.n[ctx.loc] || m.n.en)}</span>` : ''}</b><small>${esc(ctx.L.messier.types[m.type])}</small></a></li>`;

// ---------- planets ----------
// Constellation along the ecliptic for each degree of longitude (nearest bright star), used by the live planet box.
const ECL = (() => { const out = []; const e = 23.4393 * Math.PI / 180; for (let l = 0; l < 360; l++) { const lr = l * Math.PI / 180; const ra = ((Math.atan2(Math.sin(lr) * Math.cos(e), Math.cos(lr)) * 12 / Math.PI) + 24) % 24; const dec = Math.asin(Math.sin(e) * Math.sin(lr)) * 180 / Math.PI; let best = null, bd = 1e9; for (const s of STARS) { const d = separation(ra, dec, s.ra, s.dec); if (d < bd) { bd = d; best = s.con; } } out.push(best); } return out; })();
function bodyPage(ctx, b) {
  const { loc, L } = ctx; const T = L.planets; const name = T.names[b]; const F = BODY[b]; const Y = T.sys;
  const facts = rows([[T.rows.type, esc(T.kinds[F.kind])], [T.rows.diam, `${nf(loc, F.diam)} ${L.units.km}`], [T.rows.sunDist, F.au ? `${nf(loc, F.au, 3)} ${L.units.au}` : null], [T.rows.year, F.year ? `${nf(loc, F.year, F.year < 1000 ? 1 : 0)} ${L.units.d}` : null], [T.rows.day, `${nf(loc, F.day, 1)} ${L.units.h}`]]);
  const moonExtra = b === 'moon' ? `<section class="phases" data-phases><h2>${esc(T.nextPhases)}</h2><ol class="phase-list" data-phase-list></ol></section>` : '';
  const others = BODIES.filter((x) => x !== b);
  const items = [[L.site.nav.planets, urls.planets(loc)], [name, urls.body(loc, b)]];
  const now = b === 'earth' ? `<section class="now here-now" data-earth data-tpl="${esc(Y.sunDist.replace('{d}', '%d'))}"><h2>${esc(Y.here)}</h2><p class="big-stat" data-earth-dist>—</p></section>`
    : `<section class="now" data-body="${b}"><h2>${esc(T.now)}</h2><p data-body-text>—</p><dl class="live-grid"><div><dt>${esc(L.live.rise)}</dt><dd data-rise>—</dd></div><div><dt>${esc(L.live.transit)}</dt><dd data-transit>—</dd></div><div><dt>${esc(L.live.set)}</dt><dd data-set>—</dd></div><div><dt>${esc(L.live.alt)}</dt><dd data-alt>—</dd></div></dl>${b === 'moon' ? `<div class="moon-now"><canvas width="160" height="160" data-moon-disc aria-hidden="true"></canvas><dl class="facts"><div><dt>${esc(T.phase)}</dt><dd data-phase>—</dd></div><div><dt>${esc(T.age)}</dt><dd data-age>—</dd></div></dl></div>` : ''}<p class="live-where" data-where></p><button class="btn ghost" type="button" data-locate>${esc(L.home.locate)}</button></section>`;
  const body = `<article class="obj body-obj">
<header class="body-hero body-${b}"><div class="wrap body-hero-in"><div class="body-copy">${crumbs(items)}<p class="eyebrow">${esc(T.kinds[F.kind])}</p><h1>${esc(name)}</h1><p class="lead">${esc(T.about[b])}</p></div><div class="body-photo">${orb(b, 480, 'xl')}</div></div></header>
<div class="wrap obj-grid">
<div class="obj-main">${now}
${moonExtra}${PLANET_SET.has(b) || b === 'earth' ? orrery(ctx, b) : ''}</div>
<aside class="obj-side"><section class="glass"><h2>${esc(T.facts)}</h2>${facts}</section></aside>
</div>
<section class="wrap band"><h2>${esc(Y.grid)}</h2><ul class="bodies">${others.map((x) => bodyTile(ctx, x)).join('')}</ul></section></article>`;
  return shell(ctx, { title: fill(T.title, { name }), description: fill(T.description, { name }), path: urls.body(loc, b), alts: alt(ctx, (l) => urls.body(l, b)), body, ld: [crumbLd(ctx, items)], live: { ecl: ECL } });
}
const PLANET_SET = new Set(PLANETS);
const bodyTile = (ctx, b) => { const F = BODY[b]; return `<li><a class="body-tile${b === 'earth' ? ' home' : ''}" href="${urls.body(ctx.loc, b)}">${orb(b, 200, 'sm')}<b>${esc(ctx.L.planets.names[b])}</b><small>${nf(ctx.loc, F.diam)} ${esc(ctx.L.units.km)}</small></a></li>`; };
// The Solar System seen from above: every planet at its true heliocentric longitude for the chosen day (drawn by app.js).
const orrery = (ctx, focus = '') => { const Y = ctx.L.planets.sys; return `<section class="orrery" data-orrery data-focus="${focus}" data-photos="${[...PHOTO].join(' ')}" data-here="${esc(Y.here)}"><div class="orrery-head"><h2>${esc(Y.orbit)}</h2><p>${esc(Y.olead)}</p></div><canvas data-orrery-canvas aria-label="${esc(Y.orbit)}"></canvas><div class="orrery-ui"><button class="btn ghost" type="button" data-orrery-play aria-pressed="false" data-play="${esc(Y.play)}" data-pause="${esc(Y.pause)}">${esc(Y.play)}</button><label><span>${esc(Y.days)}</span><input type="range" min="-730" max="730" step="1" value="0" data-orrery-days></label><output data-orrery-date></output><button class="btn ghost" type="button" data-orrery-today>${esc(Y.today)}</button></div><p class="note">${esc(Y.scale)}</p></section>`; };

// ---------- indexes ----------
function starsIndex(ctx) {
  const { loc, L } = ctx; const T = L.stars;
  const items = [[T.indexH1, urls.stars(loc)]];
  const rowsHtml = STARS.map((s) => { const ly = lyOf(s); return `<tr><td class="num">${s.rank}</td><td><span class="dot" style="--c:${starColor(tempOf(s) || 6000)}"></span><a href="${urls.star(loc, s)}">${esc(nameOf(s, loc))}</a></td><td class="num">${nf(loc, s.mag, 2)}</td><td class="num">${ly ? sig(loc, ly) : '—'}</td><td><a href="${urls.con(loc, CON[s.con])}">${esc(conName(s.con, loc))}</a></td></tr>`; }).join('');
  const body = `<div class="wrap">${crumbs(items)}<header class="list-head"><h1>${esc(T.indexH1)}</h1><p class="lead">${esc(T.indexLead)}</p></header><div class="table-wrap"><table class="list"><thead><tr><th>#</th><th>${esc(T.name)}</th><th>${esc(T.mag)}</th><th>${esc(T.dist)}</th><th>${esc(T.con)}</th></tr></thead><tbody>${rowsHtml}</tbody></table></div></div>`;
  return shell(ctx, { title: T.indexTitle, description: T.indexDesc, path: urls.stars(loc), alts: alt(ctx, urls.stars), body, ld: [crumbLd(ctx, items)] });
}
function consIndex(ctx) {
  const { loc, L } = ctx; const T = L.cons; const items = [[T.indexH1, urls.cons(loc)]];
  const sorted = [...CONS].sort((a, b) => a.n[loc].localeCompare(b.n[loc], loc));
  const body = `<div class="wrap">${crumbs(items)}<header class="list-head"><h1>${esc(T.indexH1)}</h1><p class="lead">${esc(T.indexDesc)}</p></header><ul class="tiles big">${sorted.map((c) => conTile(ctx, c)).join('')}</ul></div>`;
  return shell(ctx, { title: T.indexTitle, description: T.indexDesc, path: urls.cons(loc), alts: alt(ctx, urls.cons), body, ld: [crumbLd(ctx, items)] });
}
function mesIndex(ctx) {
  const { loc, L } = ctx; const T = L.messier; const items = [[T.indexH1, urls.messier(loc)]];
  const body = `<div class="wrap">${crumbs(items)}<header class="list-head"><h1>${esc(T.indexH1)}</h1><p class="lead">${esc(T.indexLead)}</p></header><ul class="cards">${MES.map((m) => mesCard(ctx, m)).join('')}</ul></div>`;
  return shell(ctx, { title: T.indexTitle, description: T.indexDesc, path: urls.messier(loc), alts: alt(ctx, urls.messier), body, ld: [crumbLd(ctx, items)] });
}
function planetsIndex(ctx) {
  const { loc, L } = ctx; const T = L.planets; const items = [[T.indexH1, urls.planets(loc)]];
  const body = `<div class="wrap">${crumbs(items)}<header class="list-head"><h1>${esc(T.indexH1)}</h1><p class="lead">${esc(T.indexDesc)}</p></header><ul class="bodies big">${BODIES.map((b) => bodyTile(ctx, b)).join('')}</ul>${orrery(ctx)}<div class="tool" data-tool="planets"><table class="list" data-planet-table></table></div></div>`;
  return shell(ctx, { title: T.indexTitle, description: T.indexDesc, path: urls.planets(loc), alts: alt(ctx, urls.planets), body, ld: [crumbLd(ctx, items)], live: { ecl: ECL } });
}

// ---------- home and tools ----------
const skyNames = (loc) => Object.fromEntries(STARS.slice(0, 120).map((s) => [s.hr, nameOf(s, loc)]));
const skyBox = (ctx, big) => { const { L } = ctx; return `<div class="skybox${big ? ' big' : ''}" data-sky><canvas data-sky-canvas aria-label="${esc(L.tools.sky.h1)}"></canvas><div class="sky-ui"><p class="sky-where" data-where></p><label class="sky-time"><span>${esc(L.home.time)}</span><input type="range" min="-720" max="720" step="5" value="0" data-sky-time><output data-sky-clock></output></label><div class="sky-btns"><button class="btn ghost" type="button" data-sky-now>${esc(L.home.now)}</button><button class="btn" type="button" data-locate>${esc(L.home.locate)}</button></div><p class="sky-hint">${esc(L.home.hint)}</p></div></div>`; };
function home(ctx) {
  const { loc, L } = ctx; const T = L.home;
  const highlights = MES.filter((m) => m.n.en && m.mag != null && m.mag < 7).slice(0, 12);
  const body = `<section class="hero"><div class="nebula" aria-hidden="true"></div><div class="wrap hero-in"><div class="hero-text"><h1>${esc(T.h1)}</h1><p class="lead">${esc(T.lead)}</p><div class="tonight glass" data-tonight><h2>${esc(T.tonight)}</h2><div class="tn-moon"><canvas width="72" height="72" data-moon-disc aria-hidden="true"></canvas><div><b><a href="${urls.body(loc, 'moon')}">${esc(T.moon)}</a></b><p data-moon-text>—</p></div></div><h3>${esc(T.planetsUp)}</h3><ul class="tn-planets" data-tn-planets data-empty="${esc(T.noPlanets)}"></ul></div></div>${skyBox(ctx)}</div></section>
<section class="wrap band">${orrery(ctx)}</section>
<section class="wrap band"><div class="band-head"><h2>${esc(T.planets)}</h2><a href="${urls.planets(loc)}">${esc(T.all)}</a></div><ul class="bodies rail">${BODIES.map((b) => bodyTile(ctx, b)).join('')}</ul></section>
<section class="wrap band"><div class="band-head"><h2>${esc(T.brightest)}</h2><a href="${urls.stars(loc)}">${esc(T.all)}</a></div><ul class="cards">${STARS.slice(0, 16).map((s) => starCard(ctx, s)).join('')}</ul></section>
<section class="wrap band"><div class="band-head"><h2>${esc(T.cons)}</h2><a href="${urls.cons(loc)}">${esc(T.all)}</a></div><ul class="tiles">${[...CONS].sort((a, b) => a.n[loc].localeCompare(b.n[loc], loc)).map((c) => conTile(ctx, c)).join('')}</ul></section>
<section class="wrap band"><div class="band-head"><h2>${esc(T.messier)}</h2><a href="${urls.messier(loc)}">${esc(T.all)}</a></div><ul class="cards">${highlights.map((m) => mesCard(ctx, m)).join('')}</ul></section>
<section class="wrap band"><h2>${esc(T.tools)}</h2><ul class="tools-list">${Object.keys(TOOLS).map((t) => `<li><a href="${urls.tool(loc, t)}"><b>${esc(L.tools[t].h1)}</b><span>${esc(L.tools[t].lead)}</span></a></li>`).join('')}</ul></section>`;
  return shell(ctx, { title: T.title, description: T.description, path: urls.home(loc), alts: alt(ctx, urls.home), body, ld: [{ '@context': 'https://schema.org', '@type': 'WebSite', name: 'Stellary', url: `${ctx.origin}${urls.home(loc)}`, inLanguage: loc }], live: { names: skyNames(loc), ecl: ECL } });
}
function toolPage(ctx, t) {
  const { loc, L } = ctx; const T = L.tools[t]; const items = [[T.h1, urls.tool(loc, t)]];
  const ui = {
    sky: skyBox(ctx, true),
    moon: `<div class="tool" data-tool="moon"><div class="tool-bar"><button class="btn ghost" type="button" data-prev aria-label="${esc(T.prev)}">‹</button><b data-month></b><button class="btn ghost" type="button" data-next aria-label="${esc(T.next)}">›</button></div><ol class="moon-cal" data-cal></ol></div>`,
    planets: `<div class="tool" data-tool="planets"><p class="live-where" data-where></p><table class="list" data-planet-table></table><button class="btn ghost" type="button" data-locate>${esc(L.home.locate)}</button></div>`,
  }[t];
  const body = `<div class="wrap">${crumbs(items)}<header class="list-head"><h1>${esc(T.h1)}</h1><p class="lead">${esc(T.lead)}</p></header>${ui}</div>`;
  return shell(ctx, { title: `${T.title} — Stellary`, description: T.description, path: urls.tool(loc, t), alts: alt(ctx, (l) => urls.tool(l, t)), body, ld: [crumbLd(ctx, items), { '@context': 'https://schema.org', '@type': 'WebApplication', name: T.h1, applicationCategory: 'EducationalApplication', operatingSystem: 'Any', offers: { '@type': 'Offer', price: '0' } }], live: { names: skyNames(loc), ecl: ECL } });
}
function simplePage(ctx, p) {
  const { loc, L } = ctx; const P = L.pages[p]; const items = [[P.h1, urls.page(loc, p)]];
  const body = `<div class="wrap narrow">${crumbs(items)}<h1>${esc(P.h1)}</h1><div class="prose">${P.body}${p === 'contact' ? `<p><a class="btn" href="mailto:${MAIL}">${MAIL}</a></p>` : ''}</div></div>`;
  return shell(ctx, { title: P.title, description: P.description, path: urls.page(loc, p), alts: alt(ctx, (l) => urls.page(l, p)), body, ld: [crumbLd(ctx, items)] });
}
export function notFound(ctx) {
  const { loc, L } = ctx;
  return shell(ctx, { title: `${L.nf.title} — Stellary`, description: L.nf.body, path: `/${loc}/404/`, body: `<div class="wrap narrow nf"><p class="nf-code">404</p><h1>${esc(L.nf.h1)}</h1><p>${esc(L.nf.body)}</p><p><a class="btn" href="${urls.home(loc)}">${esc(L.nf.home)}</a></p></div>`, robots: 'noindex' });
}

// ---------- router ----------
export async function route(ctx, path) {
  const parts = path.split('/').filter(Boolean).slice(1); const [a, b] = parts;
  const out = (h) => (h ? { html: h } : { html: notFound(ctx), status: 404 });
  if (!parts.length) return out(home(ctx));
  if (parts.length === 2) {
    if (a === 'star') { const s = STAR.get(b); return out(s && starPage(ctx, s)); }
    if (a === 'constellation') { const c = CON_SLUG.get(b); return out(c && conPage(ctx, c)); }
    if (a === 'messier') { const m = MESS.get(b); return out(m && mesPage(ctx, m)); }
    if (a === 'planets' && BODIES.includes(b)) return out(bodyPage(ctx, b));
    return out(null);
  }
  if (parts.length !== 1) return out(null);
  if (a === 'stars') return out(starsIndex(ctx)); if (a === 'constellations') return out(consIndex(ctx)); if (a === 'messier') return out(mesIndex(ctx)); if (a === 'planets') return out(planetsIndex(ctx));
  const tool = Object.keys(TOOLS).find((k) => TOOLS[k] === a); if (tool) return out(toolPage(ctx, tool));
  if (PAGE_SLUGS.includes(a)) return out(simplePage(ctx, a));
  return out(null);
}
export const coreUrls = (loc) => [urls.home(loc), urls.stars(loc), urls.cons(loc), urls.messier(loc), urls.planets(loc), ...Object.keys(TOOLS).map((t) => urls.tool(loc, t)), ...PAGE_SLUGS.map((p) => urls.page(loc, p))];
const objectUrls = (loc) => [...STARS.map((s) => urls.star(loc, s)), ...CONS.map((c) => urls.con(loc, c)), ...MES.map((m) => urls.mes(loc, m)), ...BODIES.map((b) => urls.body(loc, b))];
export function staticPaths(_d, locales) { return locales.flatMap((loc) => [...coreUrls(loc), ...objectUrls(loc)]); }
// Search: [type, slug, names…] — names in every language so a visitor can type in any of them.
export const searchIndex = () => [
  ...STARS.map((s) => ['s', s.slug, s.mag, ...new Set([s.en, s.desig, ...Object.values(s.n)])]),
  ...CONS.map((c) => ['c', c.slug, 0, ...new Set([c.la, ...Object.values(c.n)])]),
  ...MES.map((m) => ['m', m.slug, m.mag ?? 9, m.m, ...(m.ngc ? [m.ngc] : []), ...new Set(Object.values(m.n))]),
];
// Language-neutral files: charts and the sky-map dataset.
export function extraFiles() {
  const files = {}; for (const c of CONS) files[`charts/${c.ab}.svg`] = chartSvg(c.ab);
  if (existsSync(PDIR)) for (const f of readdirSync(PDIR)) if (f.endsWith('.webp')) files[`img/planets/${f}`] = readFileSync(new URL(f, PDIR));
  const slugs = Object.fromEntries(STARS.map((s) => [s.hr, s.slug]));
  files['data/sky.json'] = JSON.stringify({
    stars: CHART.field.filter((f) => f[2] <= 5.6), lines: Object.fromEntries(CONS.map((c) => [c.ab, c.lines])), centers: Object.fromEntries(CONS.map((c) => [c.ab, [c.ra, c.dec]])),
    named: STARS.slice(0, 400).map((s) => [s.hr, s.ra, s.dec, s.mag, slugs[s.hr]]),
  });
  return files;
}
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
