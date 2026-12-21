// Onomia server-side renderer (Worker; importable in Node for tests). Name records come from static shards.
import { nameSlug, idFromSlug, shardOf, letterOf, letterSlug, letterKey } from './slug.mjs';

export const ALL_LOCALES = ['en', 'es', 'de', 'fr', 'pt', 'it', 'nl', 'pl', 'tr', 'ru', 'uk', 'kk', 'vi', 'id'];
const NATIVE = { en: 'English', es: 'Español', de: 'Deutsch', fr: 'Français', pt: 'Português', it: 'Italiano', nl: 'Nederlands', pl: 'Polski', tr: 'Türkçe', ru: 'Русский', uk: 'Українська', kk: 'Қазақша', vi: 'Tiếng Việt', id: 'Bahasa Indonesia' };
const PAGE_SLUGS = ['about', 'methodology', 'privacy', 'terms', 'contact'];
const MAIL = 'info@soavtor.org';
const PER = 120;
const GKEY = { boys: 'm', girls: 'f', unisex: 'u' };
const GPATH = { m: 'boys', f: 'girls', u: 'unisex' };
const GMARK = { m: '♂', f: '♀', u: '⚥' };

export const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const fill = (s, v) => String(s).replace(/\{(\w+)\}/g, (m, k) => (v[k] != null ? v[k] : m));
const strip = (s) => String(s).replace(/<[^>]+>/g, '');
const json = (o) => JSON.stringify(o).replace(/</g, '\\u003c');
export const labelOf = (l, loc) => (l?.[loc] || l?.en || Object.values(l || {})[0] || '');
export const nf = (loc, v) => { try { return new Intl.NumberFormat(loc).format(v); } catch { return String(v); } };
const flag = (iso) => (iso && /^[A-Z]{2}$/.test(iso) ? String.fromCodePoint(...[...iso].map((c) => 0x1f1a5 + c.charCodeAt(0))) : '');

// ---------- urls ----------
export const urls = {
  home: (loc) => `/${loc}/`,
  all: (loc, p = 1) => `/${loc}/names/${p > 1 ? `page/${p}/` : ''}`,
  gender: (loc, g, p = 1) => `/${loc}/${GPATH[g]}/${p > 1 ? `page/${p}/` : ''}`,
  origins: (loc) => `/${loc}/origins/`,
  origin: (loc, name, id, p = 1) => `/${loc}/origin/${nameSlug(name, id)}/${p > 1 ? `page/${p}/` : ''}`,
  letter: (loc, l, p = 1) => `/${loc}/letter/${letterSlug(l)}/${p > 1 ? `page/${p}/` : ''}`,
  name: (loc, label, id) => `/${loc}/name/${nameSlug(label, id)}/`,
  page: (loc, p) => `/${loc}/${p}/`,
};
const nUrl = (loc, l, id) => urls.name(loc, labelOf(l, loc), id);

// ---------- shell ----------
const MARK = '<svg viewBox="0 0 40 40" width="30" height="30" aria-hidden="true"><circle cx="20" cy="20" r="17" fill="none" stroke="currentColor" stroke-width="1.4" opacity=".45"/><path d="M8 26c4-9 8-13 12-13s5 6 9 6 3-3 3-3" fill="none" stroke="var(--brass)" stroke-width="2.2" stroke-linecap="round"/><circle cx="20" cy="13" r="2.2" fill="var(--brass)"/></svg>';

export function shell(ctx, { title, description, path, alts, body, ld = [], robots, extraScripts = '' }) {
  const { loc, L, origin, assets, site } = ctx;
  const S = L.site;
  const canon = `${origin}${path}`;
  const altLinks = alts && alts.length > 1 ? alts.map(([l, p]) => `<link rel="alternate" hreflang="${l}" href="${origin}${p}">`).join('') + `<link rel="alternate" hreflang="x-default" href="${origin}${(alts.find(([l]) => l === 'en') || alts[0])[1]}">` : '';
  const langMenu = (alts && alts.length > 1 ? alts : ctx.locales.map((l) => [l, urls.home(l)])).map(([l, p]) => `<a href="${p}" hreflang="${l}" lang="${l}"${l === loc ? ' aria-current="true"' : ''}><b>${l.toUpperCase()}</b> ${NATIVE[l]}</a>`).join('');
  const sub = ['ru', 'uk', 'kk'].includes(loc) ? 'cyrillic' : loc === 'vi' ? 'vietnamese' : 'latin';
  const cfg = { loc, none: S.none, day: L.home.day, g: L.name.gs };
  return `<!doctype html>
<html lang="${loc}" data-theme="dark">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="robots" content="${robots || (site.indexable ? 'index,follow' : 'noindex,follow')}">
<link rel="canonical" href="${canon}">${altLinks}
<meta property="og:type" content="website"><meta property="og:site_name" content="Onomia"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${canon}"><meta property="og:locale" content="${L.meta.og}"><meta property="og:image" content="${origin}/og/${loc}.png"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#1b1c3a">
<link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="manifest" href="/site.webmanifest">
<link rel="preload" href="/assets/fonts/alegreya-${sub}-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/alegreya-sans-${sub}-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<script>try{var t=localStorage.getItem('on.theme');if(t==='light')document.documentElement.dataset.theme='light'}catch(e){}</script>
<link rel="stylesheet" href="${assets['site.css']}">
${ld.map((j) => `<script type="application/ld+json">${json(j)}</script>`).join('')}
${site.ga4 ? `<script async src="https://www.googletagmanager.com/gtag/js?id=${site.ga4}"></script><script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'granted'});gtag('js',new Date());gtag('config','${site.ga4}')</script>` : ''}
${site.adsense ? `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${site.adsense}" crossorigin="anonymous"></script>` : ''}
</head>
<body>
<a class="skip" href="#main">${esc(S.skip)}</a>
<header class="top"><div class="wrap">
<a class="logo" href="${urls.home(loc)}" aria-label="Onomia">${MARK}<span>Onomia</span></a>
<nav class="nav" aria-label="main"><a href="${urls.gender(loc, 'm')}">${esc(S.nav.boys)}</a><a href="${urls.gender(loc, 'f')}">${esc(S.nav.girls)}</a><a href="${urls.gender(loc, 'u')}">${esc(S.nav.unisex)}</a><a href="${urls.origins(loc)}">${esc(S.nav.origins)}</a><a href="${urls.all(loc)}">${esc(S.nav.names)}</a></nav>
<div class="tools">
<button class="find" type="button" data-search-open aria-label="${esc(S.search)}"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="2"/><path d="m20 20-4-4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg><span>${esc(S.search)}</span></button>
<details class="lang"><summary aria-label="${esc(S.lang)}">${loc.toUpperCase()}</summary><div class="lang-menu">${langMenu}</div></details>
<button class="theme" type="button" data-theme-toggle aria-label="${esc(S.theme)}"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" fill="currentColor"/></svg></button>
</div></div></header>
<main id="main">${body}</main>
<footer class="foot"><div class="wrap">
<div class="foot-brand"><a class="logo" href="${urls.home(loc)}">${MARK}<span>Onomia</span></a><p>${esc(S.tagline)}</p></div>
<nav class="foot-links"><a href="${urls.gender(loc, 'm')}">${esc(L.list.m)}</a><a href="${urls.gender(loc, 'f')}">${esc(L.list.f)}</a><a href="${urls.gender(loc, 'u')}">${esc(L.list.u)}</a><a href="${urls.origins(loc)}">${esc(L.list.origins)}</a>${PAGE_SLUGS.map((p) => `<a href="${urls.page(loc, p)}">${esc(S.legal[p])}</a>`).join('')}<a href="mailto:${MAIL}">${MAIL}</a></nav>
<p class="foot-note">${esc(S.footer)}</p>
</div></footer>
<dialog class="search" id="search"><form method="dialog" class="search-box"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="2"/><path d="m20 20-4-4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg><input type="search" autocomplete="off" spellcheck="false" placeholder="${esc(S.search)}" aria-label="${esc(S.search)}"><button value="close" aria-label="Esc">Esc</button></form><ul class="search-res" role="listbox"></ul></dialog>
<script type="application/json" id="on-config">${json(cfg)}</script>
<script type="module" src="${assets['app.js']}"></script>${extraScripts}
</body>
</html>`;
}

const crumbs = (items) => `<nav class="crumbs" aria-label="breadcrumb">${items.map(([n, h], i) => (h && i < items.length - 1 ? `<a href="${h}">${esc(n)}</a>` : `<span aria-current="page">${esc(n)}</span>`)).join('<i aria-hidden="true">/</i>')}</nav>`;
const crumbLd = (ctx, items) => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items.map(([n, h], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: `${ctx.origin}${h}` })) });
const faqLd = (qa) => ({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: qa.map(([q, a]) => ({ '@type': 'Question', name: strip(q), acceptedAnswer: { '@type': 'Answer', text: strip(a) } })) });
const faqHtml = (S, qa) => `<section class="faq" aria-labelledby="faq-h"><h2 id="faq-h">${esc(S.faq)}</h2>${qa.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</section>`;

// A ruled list of names: name, gender mark, namesakes count.
function roll(ctx, rows, { rank = 0, max } = {}) {
  const { loc, L } = ctx;
  const top = max || Math.max(1, ...rows.map((r) => r[2]));
  return `<ol class="roll"${rank ? ` start="${rank}"` : ' data-plain'}>${rows.map(([id, g, u, l], i) => `<li><a href="${nUrl(loc, l, id)}">${rank ? `<span class="rk">${rank + i}</span>` : ''}<span class="nm">${esc(labelOf(l, loc))}</span><span class="g g-${g}" title="${esc(L.name.gs[g])}">${GMARK[g]}</span><span class="ct">${u ? nf(loc, u) : ''}</span><i class="bar" style="--w:${u ? Math.max(0.02, Math.log10(u + 1) / Math.log10(top + 1)).toFixed(3) : 0}"></i></a></li>`).join('')}</ol>`;
}

function pager(ctx, page, pages, mk) {
  if (pages < 1 || page > pages) return '';
  const S = ctx.L.site; const out = [];
  if (page > 1) out.push(`<a rel="prev" href="${mk(page - 1)}">${esc(S.prev)}</a>`);
  const nums = new Set([1, pages, page - 1, page, page + 1].filter((n) => n >= 1 && n <= pages));
  let last = 0; for (const n of [...nums].sort((a, b) => a - b)) { if (n - last > 1) out.push('<span class="gap">…</span>'); out.push(n === page ? `<span aria-current="page">${n}</span>` : `<a href="${mk(n)}">${n}</a>`); last = n; }
  if (page < pages) out.push(`<a rel="next" href="${mk(page + 1)}">${esc(S.next)}</a>`);
  return pages > 1 ? `<nav class="pager" aria-label="${esc(fill(S.page, { n: page }))}">${out.join('')}</nav>` : '';
}

// ---------- home ----------
function dayFallback(ctx) {
  const t = ctx.data.top; const d = Math.floor(Date.parse(ctx.built || '2026-01-01') / 864e5);
  return t[d % Math.min(t.length, 40)];
}
function home(ctx) {
  const { loc, L, data } = ctx; const H = L.home;
  const day = dayFallback(ctx);
  const letters = Object.entries(data.letters[loc] || {});
  const origins = data.origins.slice(0, 30);
  const body = `
<section class="hero"><div class="wrap hero-grid">
<div class="hero-copy">
<h1>${esc(H.h1)}</h1>
<p class="lead">${esc(H.lead)}</p>
<form class="big-find" role="search" data-search-inline action="${urls.all(loc)}"><label class="sr" for="q">${esc(L.site.search)}</label><input id="q" name="q" type="search" autocomplete="off" spellcheck="false" placeholder="${esc(L.site.search)}"><ul class="search-res" role="listbox"></ul></form>
<p class="stats">${esc(fill(H.stats, { n: nf(loc, data.n), p: nf(loc, data.people) }))}</p>
</div>
<aside class="day" aria-labelledby="day-h" data-day>
<h2 id="day-h">${esc(H.day)}</h2>
<a class="day-name" href="${nUrl(loc, day[3], day[0])}" data-day-link><span data-day-name>${esc(labelOf(day[3], loc))}</span></a>
<p class="day-meta"><span data-day-g>${esc(L.name.gs[day[1]])}</span><span data-day-u>${day[2] ? esc(fill(L.list.people, { n: nf(loc, day[2]) })) : ''}</span></p>
<p class="day-note">${esc(H.dayNote)} <span class="cd">${esc(H.next)} <time data-countdown>--:--:--</time></span></p>
</aside>
</div></section>
<section class="band"><div class="wrap">
<div class="sec-head"><h2>${esc(H.top)}</h2><p>${esc(H.topNote)}</p></div>
${roll(ctx, data.top.slice(0, 40), { rank: 1 })}
<p class="more"><a href="${urls.all(loc)}">${esc(L.list.all)}</a></p>
</div></section>
<section class="band"><div class="wrap split">
<div><h2>${esc(H.letters)}</h2><nav class="alpha">${letters.map(([l, n]) => `<a href="${urls.letter(loc, l)}" title="${esc(fill(L.list.count, { n: nf(loc, n) }))}">${l === '#' ? '…' : esc(l.toLocaleUpperCase(loc))}</a>`).join('')}</nav></div>
<div><h2>${esc(H.genders)}</h2><ul class="genders">${['m', 'f', 'u'].map((g) => `<li><a href="${urls.gender(loc, g)}"><span class="g g-${g}">${GMARK[g]}</span>${esc(L.list[g])}<b>${nf(loc, data.lists[g])}</b></a></li>`).join('')}</ul></div>
</div></section>
<section class="band"><div class="wrap">
<div class="sec-head"><h2>${esc(H.origins)}</h2></div>
<ul class="origins">${origins.map(([id, n, l]) => `<li><a href="${urls.origin(loc, labelOf(l, loc), id)}">${esc(labelOf(l, loc))}<b>${nf(loc, n)}</b></a></li>`).join('')}</ul>
<p class="more"><a href="${urls.origins(loc)}">${esc(L.list.origins)}</a></p>
</div></section>`;
  const ld = [{ '@context': 'https://schema.org', '@type': 'WebSite', name: 'Onomia', url: `${ctx.origin}${urls.home(loc)}`, inLanguage: loc, potentialAction: { '@type': 'SearchAction', target: `${ctx.origin}${urls.all(loc)}?q={q}`, 'query-input': 'required name=q' } }];
  return shell(ctx, { title: H.title, description: fill(H.description, { n: nf(loc, data.n) }), path: urls.home(loc), alts: ctx.locales.map((l) => [l, urls.home(l)]), body, ld, extraScripts: `<script type="application/json" id="on-day">${json({ url: `/s/day-${loc}.json` })}</script>` });
}

// ---------- name page ----------
function dedupe(list = [], loc, self) { const seen = new Set([self]); return list.filter(([, l, s]) => { const k = labelOf(l, loc); if (seen.has(k)) return false; seen.add(k); return true; }); }
function lifeline(ctx, rec, name) {
  const { loc, L } = ctx; const N = L.name;
  const dec = rec.dec || []; const total = dec.reduce((s, d) => s + d[1], 0);
  if (dec.length < 4 || total < 8) return `<section class="life" aria-labelledby="life-h"><h2 id="life-h">${esc(N.life)}</h2><p class="muted">${esc(N.noLife)}</p></section>`;
  const max = Math.max(...dec.map((d) => d[1]));
  let start = dec.find((d) => d[1] >= max * 0.02)?.[0] || dec[0][0]; start = Math.min(start, 1900); start = Math.max(start, 1500);
  const end = 2020; const span = (end - start) / 10;
  const m = Object.fromEntries(dec); const pts = []; for (let d = start; d <= end; d += 10) pts.push([d, m[d] || 0]);
  const W = 760, Hh = 200, P = 24; const x = (d) => P + ((d - start) / (end - start)) * (W - 2 * P); const y = (v) => Hh - 28 - (v / max) * (Hh - 52);
  const line = pts.map(([d, v], i) => `${i ? 'L' : 'M'}${x(d).toFixed(1)} ${y(v).toFixed(1)}`).join(' ');
  const area = `${line} L${x(end).toFixed(1)} ${Hh - 28} L${x(start).toFixed(1)} ${Hh - 28} Z`;
  const peak = pts.reduce((a, b) => (b[1] > a[1] ? b : a));
  const step = span > 30 ? 100 : span > 14 ? 50 : 20; const ticks = []; for (let d = Math.ceil(start / step) * step; d <= end; d += step) ticks.push(d);
  const label = `${N.life}: ${fill(N.peak, { d: peak[0] })}`;
  const pct = (d) => ((x(d) / W) * 100).toFixed(2);
  return `<section class="life" aria-labelledby="life-h"><h2 id="life-h">${esc(N.life)}</h2><p class="muted">${esc(fill(N.lifeNote, { name }))}</p>
<figure><div class="life-plot"><svg class="lifeline" viewBox="0 0 ${W} ${Hh}" role="img" aria-label="${esc(label)}" data-life='${json(pts)}' preserveAspectRatio="none">
<defs><linearGradient id="lf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--brass)" stop-opacity=".55"/><stop offset="1" stop-color="var(--brass)" stop-opacity="0"/></linearGradient></defs>
${ticks.map((t) => `<line x1="${x(t).toFixed(1)}" x2="${x(t).toFixed(1)}" y1="14" y2="${Hh - 28}" class="tick"/>`).join('')}
<path d="${area}" fill="url(#lf)"/><path d="${line}" class="ln"/>
<circle cx="${x(peak[0]).toFixed(1)}" cy="${y(peak[1]).toFixed(1)}" r="4.5" class="pk"/>
</svg><span class="pl" style="left:${pct(peak[0])}%;top:${((y(peak[1]) / Hh) * 100).toFixed(2)}%">${esc(fill(N.peak, { d: peak[0] }))}</span>
<div class="axis" aria-hidden="true">${ticks.map((t) => `<span style="left:${pct(t)}%">${t}</span>`).join('')}</div></div><output class="life-tip" aria-live="polite"></output></figure></section>`;
}

function whereFrom(ctx, rec, refs, name) {
  const { loc, L } = ctx; const N = L.name;
  const c = (rec.cty || []).filter(([q]) => refs[q]).slice(0, 8); if (c.length < 2) return '';
  const max = c[0][1];
  return `<section class="where" aria-labelledby="where-h"><h2 id="where-h">${esc(N.where)}</h2><p class="muted">${esc(fill(N.whereNote, { name }))}</p>
<ul class="bars">${c.map(([q, n]) => `<li><span class="fl" aria-hidden="true">${flag(refs[q].iso)}</span><span class="cn">${esc(labelOf(refs[q].l, loc))}</span><i style="--w:${(n / max).toFixed(3)}"></i><b>${nf(loc, n)}</b></li>`).join('')}</ul></section>`;
}

async function namePage(ctx, slug) {
  const { loc, L } = ctx; const N = L.name;
  const id = idFromSlug(slug); if (!id) return notFound(ctx);
  const shard = await ctx.load(`/d/${shardOf(id)}.json`); const rec = shard?.[id]; if (!rec) return notFound(ctx);
  const refs = (await ctx.load('/r.json')) || {};
  const name = labelOf(rec.l, loc);
  const canonical = urls.name(loc, name, id);
  if (`/${loc}/name/${slug}/` !== canonical) return { redirect: canonical };
  const lang = rec.lng.map((q) => refs[q] && labelOf(refs[q].l, loc)).filter(Boolean);
  const scr = rec.scr.map((q) => refs[q] && labelOf(refs[q].l, loc)).filter(Boolean);
  const gtxt = N.g[rec.g];
  const langTxt = lang.length ? fill(N.fromLang, { lang: lang[0] }) : '';
  const peak = (rec.dec || []).reduce((a, b) => (b[1] > a[1] ? b : a), [0, 0]);
  const desc = fill(rec.u ? N.desc : N.descShort, { name, g: gtxt, lang: langTxt, p: nf(loc, rec.u) });
  const forms = [...new Set([...(rec.nat || []), ...Object.values(rec.l || {})])].filter((f) => f && f !== name).slice(0, 10);
  const origins = (rec.o || []).map((o) => ctx.data.origins.find((x) => x[0] === o)).filter(Boolean);
  const ex = rec.ex?.[loc] || (loc === 'en' ? null : null); const wt = rec.wt?.[loc];
  const letter = letterOf(name, loc);
  const items = [[L.site.home, urls.home(loc)], [L.site.nav.names, urls.all(loc)], [letter === '#' ? '…' : letter.toLocaleUpperCase(loc), urls.letter(loc, letter)], [name, canonical]];
  const qa = [[fill(N.q1, { name }), fill(N.a1, { name, g: gtxt })]];
  if (lang.length) qa.push([fill(N.q2, { name }), fill(N.a2, { name, lang: lang.join(', ') })]);
  if (rec.u) qa.push([fill(N.q3, { name }), fill(N.a3, { name, p: nf(loc, rec.u) })]);
  if (peak[1] >= 5) qa.push([fill(N.q4, { name }), fill(N.a4, { name, d: peak[0] })]);
  const body = `
<div class="wrap">${crumbs(items)}</div>
<article class="sheet"><div class="wrap">
<header class="spec">
<p class="kind">${esc(N.h1note)}</p>
<h1 class="specimen" lang="${loc}">${esc(name)}</h1>
${forms.length ? `<p class="forms" aria-label="${esc(N.forms)}">${forms.map((f) => `<span>${esc(f)}</span>`).join('')}</p>` : ''}
<dl class="facts">
<div><dt>${esc(N.gender)}</dt><dd><span class="g g-${rec.g}">${GMARK[rec.g]}</span> ${esc(N.gs[rec.g])}</dd></div>
${lang.length ? `<div><dt>${esc(N.lang)}</dt><dd>${origins.length ? origins.map(([oid, , ol]) => `<a href="${urls.origin(loc, labelOf(ol, loc), oid)}">${esc(labelOf(ol, loc))}</a>`).join(', ') + (lang.length > origins.length ? `, ${esc(lang.filter((x) => !origins.some(([, , ol]) => labelOf(ol, loc) === x)).join(', '))}` : '') : esc(lang.join(', '))}</dd></div>` : ''}
${scr.length ? `<div><dt>${esc(N.script)}</dt><dd>${esc(scr.join(', '))}</dd></div>` : ''}
${rec.u ? `<div><dt>${esc(N.carried)}</dt><dd>${nf(loc, rec.u)}</dd></div>` : ''}
</dl>
</header>
${ex ? `<section class="about" aria-labelledby="about-h"><h2 id="about-h">${esc(N.about)}</h2><blockquote cite="https://${loc}.wikipedia.org/wiki/${encodeURIComponent(wt || '')}"><p>${esc(ex)}</p></blockquote><p class="src">${esc(N.source)}. <a href="https://${loc}.wikipedia.org/wiki/${encodeURIComponent((wt || '').replace(/ /g, '_'))}" rel="noopener">${esc(N.readMore)}</a></p></section>` : ''}
${lifeline(ctx, rec, name)}
${(rec.var = dedupe(rec.var, loc, name)).length ? `<section class="variants" aria-labelledby="var-h"><h2 id="var-h">${esc(N.variants)}</h2><ul class="cloud">${rec.var.map(([vid, vl, s]) => (s ? `<li><a href="${nUrl(loc, vl, vid)}">${esc(labelOf(vl, loc))}</a></li>` : `<li><span>${esc(labelOf(vl, loc))}</span></li>`)).join('')}</ul></section>` : ''}
${whereFrom(ctx, rec, refs, name)}
${rec.ppl?.length ? `<section class="people" aria-labelledby="ppl-h"><h2 id="ppl-h">${esc(fill(N.people, { name }))}</h2><ul class="ppl">${rec.ppl.map(([pid, pl, pd, b, x]) => `<li><a href="https://www.wikidata.org/wiki/Q${pid}" rel="noopener nofollow"><b>${esc(labelOf(pl, loc))}</b></a><span class="yr">${b ? `${b}${x ? `–${x}` : ''}` : ''}</span>${labelOf(pd, loc) ? `<span class="pd">${esc(labelOf(pd, loc))}</span>` : ''}</li>`).join('')}</ul></section>` : ''}
${rec.dif?.length ? `<section class="confuse"><h2>${esc(N.confuse)}</h2><ul class="cloud">${rec.dif.map(([did, dl]) => `<li><a href="${nUrl(loc, dl, did)}">${esc(labelOf(dl, loc))}</a></li>`).join('')}</ul></section>` : ''}
${faqHtml(L.site, qa)}
<p class="src"><a href="https://www.wikidata.org/wiki/Q${id}" rel="noopener">${esc(N.wikidata)}</a></p>
</div></article>`;
  const alts = ctx.locales.map((l) => [l, urls.name(l, labelOf(rec.l, l), id)]);
  const ld = [crumbLd(ctx, items), faqLd(qa), { '@context': 'https://schema.org', '@type': 'DefinedTerm', name, description: desc, inDefinedTermSet: `${ctx.origin}${urls.all(loc)}`, sameAs: [`https://www.wikidata.org/wiki/Q${id}`] }];
  return shell(ctx, { title: `${fill(N.title, { name })} — Onomia`, description: desc, path: canonical, alts, body, ld });
}

// ---------- lists ----------
async function listPage(ctx, { key, total, page, title, desc, path, mk, items, alts, intro = '' }) {
  const { loc, L } = ctx;
  const pages = Math.max(1, Math.ceil(total / PER)); if (page < 1 || page > pages) return notFound(ctx);
  const start = (page - 1) * PER; const ci = Math.floor(start / ctx.data.chunk); const off = start - ci * ctx.data.chunk;
  let rows = (await ctx.load(`/g/${key}.${ci}.json`)) || [];
  if (off + PER > ctx.data.chunk) rows = rows.concat((await ctx.load(`/g/${key}.${ci + 1}.json`)) || []);
  rows = rows.slice(off, off + PER);
  const max = key.length > 3 ? Math.max(1, ...rows.map((r) => r[2])) : undefined;
  const t = page > 1 ? `${title} — ${fill(L.site.page, { n: page })}` : title;
  const body = `<div class="wrap">${crumbs(items)}<header class="list-head"><h1>${esc(t)}</h1><p class="lead">${esc(desc)}</p>${intro}</header>${roll(ctx, rows, { rank: /^(all|m|f|u|o\d+)$/.test(key) ? start + 1 : 0, max })}${pager(ctx, page, pages, mk)}</div>`;
  return shell(ctx, { title: `${t} — Onomia`, description: desc, path, alts: page === 1 ? alts : null, body, ld: [crumbLd(ctx, items)], robots: page > 1 ? 'noindex,follow' : undefined });
}

function originsHub(ctx) {
  const { loc, L, data } = ctx;
  const items = [[L.site.home, urls.home(loc)], [L.list.origins, urls.origins(loc)]];
  const sorted = [...data.origins].sort((a, b) => labelOf(a[2], loc).localeCompare(labelOf(b[2], loc), loc));
  const body = `<div class="wrap">${crumbs(items)}<header class="list-head"><h1>${esc(L.list.origins)}</h1><p class="lead">${esc(L.list.originsDesc)}</p></header><ul class="origins wide">${sorted.map(([id, n, l]) => `<li><a href="${urls.origin(loc, labelOf(l, loc), id)}">${esc(labelOf(l, loc))}<b>${nf(loc, n)}</b></a></li>`).join('')}</ul></div>`;
  return shell(ctx, { title: `${L.list.origins} — Onomia`, description: L.list.originsDesc, path: urls.origins(loc), alts: ctx.locales.map((l) => [l, urls.origins(l)]), body, ld: [crumbLd(ctx, items)] });
}

function simplePage(ctx, p) {
  const { loc, L } = ctx; const P = L.pages[p];
  const items = [[L.site.home, urls.home(loc)], [P.h1, urls.page(loc, p)]];
  const form = P.form ? `<p class="contact-mail"><a href="mailto:${MAIL}">${MAIL}</a></p><form class="contact" data-ok="${esc(P.form.ok)}" data-err="${esc(P.form.err)}"><input type="hidden" name="locale" value="${loc}"><label>${esc(P.form.name)}<input name="name" maxlength="80" autocomplete="name"></label><label>${esc(P.form.email)}<input name="email" type="email" required maxlength="120" autocomplete="email"></label><label>${esc(P.form.topic)}<select name="topic">${P.form.topics.map((t) => `<option>${esc(t)}</option>`).join('')}</select></label><label>${esc(P.form.message)}<textarea name="message" required rows="6" maxlength="4000"></textarea></label><input name="website" tabindex="-1" autocomplete="off" class="hp" aria-hidden="true"><button class="btn" type="submit">${esc(P.form.send)}</button><p class="form-status" role="status"></p></form>` : '';
  const body = `<div class="wrap narrow">${crumbs(items)}<h1>${esc(P.h1)}</h1><div class="prose">${P.body}</div>${form}</div>`;
  return shell(ctx, { title: P.title, description: P.description, path: urls.page(loc, p), alts: ctx.locales.map((l) => [l, urls.page(l, p)]), body, ld: [crumbLd(ctx, items)] });
}

function notFound(ctx) {
  const { loc, L } = ctx;
  const body = `<div class="wrap narrow nf"><p class="specimen" aria-hidden="true">?</p><h1>${esc(L.site.notFound)}</h1><p>${esc(L.site.notFoundText)}</p><p><a class="btn" href="${urls.home(loc)}">Onomia</a></p></div>`;
  return { html: shell(ctx, { title: `${L.site.notFound} — Onomia`, description: L.site.notFoundText, path: `/${loc}/404/`, body, robots: 'noindex,follow' }), status: 404, noindex: true };
}

// ---------- router ----------
export async function route(ctx, path) {
  const { loc, L, data } = ctx;
  const parts = path.split('/').filter(Boolean).slice(1).map((s) => { try { return decodeURIComponent(s); } catch { return s; } });
  const pg = (i) => (parts[i] === 'page' && /^\d+$/.test(parts[i + 1] || '') && parts.length === i + 2 ? +parts[i + 1] : parts.length === i ? 1 : 0);
  const out = (r) => (typeof r === 'string' ? { html: r } : r);
  if (!parts.length) return out(home(ctx));
  const [a, b] = parts;
  if (a === 'name' && b && parts.length === 2) return out(await namePage(ctx, b));
  if (a === 'names') { const p = pg(1); if (!p) return notFound(ctx); return out(await listPage(ctx, { key: 'all', total: data.lists.all, page: p, title: L.list.all, desc: fill(L.list.allDesc, { n: nf(loc, data.lists.all) }), path: urls.all(loc, p), mk: (n) => urls.all(loc, n), items: [[L.site.home, urls.home(loc)], [L.list.all, urls.all(loc)]], alts: ctx.locales.map((l) => [l, urls.all(l)]) })); }
  if (GKEY[a]) { const g = GKEY[a]; const p = pg(1); if (!p) return notFound(ctx); return out(await listPage(ctx, { key: g, total: data.lists[g], page: p, title: L.list[g], desc: fill(L.list[`${g}Desc`], { n: nf(loc, data.lists[g]) }), path: urls.gender(loc, g, p), mk: (n) => urls.gender(loc, g, n), items: [[L.site.home, urls.home(loc)], [L.list[g], urls.gender(loc, g)]], alts: ctx.locales.map((l) => [l, urls.gender(l, g)]) })); }
  if (a === 'origins' && parts.length === 1) return out(originsHub(ctx));
  if (a === 'origin' && b) {
    const id = idFromSlug(b); const o = data.origins.find((x) => x[0] === id); if (!o) return notFound(ctx);
    const lname = labelOf(o[2], loc); const canon = urls.origin(loc, lname, id); const p = pg(2); if (!p) return notFound(ctx);
    if (`/${loc}/origin/${b}/` !== canon) return { redirect: urls.origin(loc, lname, id, p) };
    return out(await listPage(ctx, { key: `o${id}`, total: o[1], page: p, title: fill(L.list.origin, { lang: lname }), desc: fill(L.list.originDesc, { n: nf(loc, o[1]), lang: lname }), path: urls.origin(loc, lname, id, p), mk: (n) => urls.origin(loc, lname, id, n), items: [[L.site.home, urls.home(loc)], [L.list.origins, urls.origins(loc)], [lname, canon]], alts: ctx.locales.map((l) => [l, urls.origin(l, labelOf(o[2], l), id)]) }));
  }
  if (a === 'letter' && b) {
    const letter = b === 'other' ? '#' : b; const total = data.letters[loc]?.[letter]; if (!total) return notFound(ctx);
    const p = pg(2); if (!p) return notFound(ctx); const shown = letter === '#' ? '…' : letter.toLocaleUpperCase(loc);
    return out(await listPage(ctx, { key: `${loc}-${letterKey(letter)}`, total, page: p, title: fill(L.list.letter, { l: shown }), desc: fill(L.list.letterDesc, { n: nf(loc, total), l: shown }), path: urls.letter(loc, letter, p), mk: (n) => urls.letter(loc, letter, n), items: [[L.site.home, urls.home(loc)], [L.list.all, urls.all(loc)], [shown, urls.letter(loc, letter)]], alts: null }));
  }
  if (PAGE_SLUGS.includes(a) && parts.length === 1) return out(simplePage(ctx, a));
  return notFound(ctx);
}

// ---------- sitemaps ----------
export function sitemapIndex(origin, locales, data) {
  const core = locales.map((l) => `<sitemap><loc>${origin}/sitemaps/${l}.xml</loc></sitemap>`);
  const ent = (data?.sitemaps || []).map((f) => `<sitemap><loc>${origin}/sitemaps/${f}</loc></sitemap>`);
  return `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[...core, ...ent].join('\n')}\n</sitemapindex>`;
}
export function coreUrls(loc, data) {
  const u = [urls.home(loc), urls.all(loc), urls.origins(loc), ...['m', 'f', 'u'].map((g) => urls.gender(loc, g)), ...PAGE_SLUGS.map((p) => urls.page(loc, p))];
  for (const l of Object.keys(data?.letters?.[loc] || {})) u.push(urls.letter(loc, l));
  for (const [id, , ol] of data?.origins || []) u.push(urls.origin(loc, labelOf(ol, loc), id));
  return u;
}
export function sitemap(origin, loc, built, data) {
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${coreUrls(loc, data).map((u) => `<url><loc>${origin}${u}</loc><lastmod>${built}</lastmod></url>`).join('\n')}\n</urlset>`;
}

// ---------- static export: every HTML path the site serves (for R2 publishing) ----------
export async function staticPaths(data, locales, load) {
  const out = [];
  const pages = (n) => Math.max(1, Math.ceil(n / PER));
  const names = [];
  for (let i = 0; i * data.chunk < data.lists.all; i++) for (const r of (await load(`/g/all.${i}.json`)) || []) names.push(r);
  for (const loc of locales) {
    out.push(urls.home(loc), urls.origins(loc), ...PAGE_SLUGS.map((p) => urls.page(loc, p)));
    for (let p = 1; p <= pages(data.lists.all); p++) out.push(urls.all(loc, p));
    for (const g of ['m', 'f', 'u']) for (let p = 1; p <= pages(data.lists[g]); p++) out.push(urls.gender(loc, g, p));
    for (const [id, n, ol] of data.origins) for (let p = 1; p <= pages(n); p++) out.push(urls.origin(loc, labelOf(ol, loc), id, p));
    for (const [l, n] of Object.entries(data.letters[loc] || {})) for (let p = 1; p <= pages(n); p++) out.push(urls.letter(loc, l, p));
    for (const [id, , , l] of names) out.push(urls.name(loc, labelOf(l, loc), id));
  }
  return out;
}
