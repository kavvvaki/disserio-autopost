// SPEND IT ALL: a department store for a virtual million. Static pages; wallet, basket and games in app/app.js.
import { NATIVE, ogLocale, isRtl, loadWords, fitTitle } from '../../tools/words.mjs';
import { themeHead, themeButton } from '../../tools/theme.mjs';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { adxBlock } from '../../tools/adx.mjs';
import { ITEMS, CATS, LIFESTYLES, addGoods } from './items.mjs';
const PACKS = await loadWords(new URL('./goods/i18n/', import.meta.url)); for (const l in PACKS) addGoods(l, PACKS[l]);

export const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const fill = (s, v) => String(s).replace(/\{(\w+)\}/g, (m, k) => (v[k] != null ? v[k] : m));
const json = (o) => JSON.stringify(o).replace(/</g, '\\u003c');
const PAGES = ['about', 'privacy', 'terms', 'contact'];
const BY = new Map(ITEMS.map((i) => [i.slug, i])); const CAT = new Map(CATS.map((c) => [c.slug, c]));
const MILLION = 1000000;
export const usd = (v, loc) => v.toLocaleString(loc, { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
const count = (p, loc) => (p ? Math.floor(MILLION / p).toLocaleString(loc) : '∞');

export const urls = { home: (l) => `/${l}/`, cat: (l, c) => `/${l}/department/${c.slug || c}/`, item: (l, i) => `/${l}/item/${i.slug || i}/`, live: (l) => `/${l}/live-on-a-million/`, speed: (l) => `/${l}/60-second-spree/`, receipt: (l) => `/${l}/receipt/`, page: (l, p) => `/${l}/${p}/` };
// Department pictograms, drawn as if engraved on a banknote.
const ICON = {
  home: '<path d="M4 11 12 4l8 7v9H4z"/><path d="M10 20v-5h4v5"/>', wheels: '<path d="M3 15l2-5c.5-1.3 1.6-2 3-2h8c1.4 0 2.5.7 3 2l2 5v3H3z"/><circle cx="7.5" cy="17.5" r="1.8"/><circle cx="16.5" cy="17.5" r="1.8"/>',
  basics: '<path d="M3 5h2l2.4 10h10.2L20 8H7"/><circle cx="9" cy="19" r="1.4"/><circle cx="17" cy="19" r="1.4"/>', health: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/><path d="M12 9v5M9.5 11.5h5"/>',
  learn: '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c3 2 9 2 12 0v-5"/>', travel: '<path d="M2 13l20-8-8 16-2-7z"/>', luxury: '<path d="M6 4h12l3 5-9 11L3 9z"/><path d="M3 9h18M9 4l3 16 3-16"/>',
  absurd: '<path d="M12 3l2.4 5 5.6.6-4.2 3.8 1.2 5.6L12 15.2 7 18l1.2-5.6L4 8.6 9.6 8z"/><path d="M12 9v3"/>', fun: '<path d="M4 7h16v3a2 2 0 0 0 0 4v3H4v-3a2 2 0 0 0 0-4z"/><path d="M14 7v10"/>', good: '<path d="M12 21c-5-3-9-6.5-9-11a5 5 0 0 1 9-3 5 5 0 0 1 9 3c0 4.5-4 8-9 11z"/>',
};
const icon = (k, s = 28) => `<svg class="ico" viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[k]}</svg>`;
const IMG_DIR = fileURLToPath(new URL('./brand/img/', import.meta.url));
// Studio shots: every item has a photo on its department's coloured backdrop; the icon stays underneath as a fallback.
const photo = (slug, cls = '', eager = false) => `<img class="ph ${cls}" src="/img/items/${slug}.webp" alt="" width="768" height="768" decoding="async"${eager ? ' fetchpriority="high"' : ' loading="lazy"'} onerror="this.classList.add('img-off')">`;
const SHELF = ['yacht', 'golden-toilet', 'right-to-sleep', 'dog-lifetime', 'penthouse-terrace', 'space-tourist-seat', 'quiet-neighbours', 'diamond-ring', 'helicopter', 'inbox-zero'];
const MARK = '<svg class="mark" viewBox="0 0 40 40" width="34" height="34" aria-hidden="true"><circle cx="20" cy="20" r="18" fill="none" stroke="#d8b25a" stroke-width="2"/><circle cx="20" cy="20" r="13" fill="none" stroke="#d8b25a" stroke-width="1" stroke-dasharray="2 2"/><path d="M24.5 14.5c-.8-1.4-2.4-2.2-4.5-2.2-2.6 0-4.4 1.4-4.4 3.3 0 4.6 9 2.4 9 7 0 2-1.9 3.3-4.6 3.3-2.1 0-3.9-.9-4.7-2.4M20 9.5v2.6M20 27.8v2.7" fill="none" stroke="#d8b25a" stroke-width="2.2" stroke-linecap="round"/></svg>';

function shell(ctx, { title, description, path, alts, body, ld = [], robots, page = '', ogImage = '/og.png' }) {
  const { loc, L, origin, assets } = ctx; const S = L.site;
  title = fitTitle(title); const canon = `${origin}${path}`;
  const altLinks = alts ? alts.map(([l, p]) => `<link rel="alternate" hreflang="${l}" href="${origin}${p}">`).join('') + `<link rel="alternate" hreflang="x-default" href="${origin}${alts.find(([l]) => l === 'en')[1]}">` : '';
  const langs = (alts || ctx.locales.map((l) => [l, urls.home(l)])).map(([l, p]) => `<a href="${p}" hreflang="${l}" lang="${l}"${l === loc ? ' aria-current="true"' : ''}>${NATIVE[l]}</a>`).join('');
  const nav = [['store', urls.home(loc)], ['live', urls.live(loc)], ['speed', urls.speed(loc)]];
  const cfg = { loc, page, ...(PACKS[loc] && { goods: PACKS[loc] }), L: { more: { fresh: L.more.fresh }, home: L.home, live: L.live, speed: L.speed, receipt: L.receipt, fx: L.fx } };
  const sub = ['ru', 'uk', 'bg', 'sr', 'kk'].includes(loc) ? 'cyrillic' : 'latin';
  return `<!doctype html>
<html lang="${loc}"${isRtl(loc) ? ' dir="rtl"' : ''} data-theme="dark">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="robots" content="${robots || 'index,follow,max-image-preview:large'}">
<link rel="canonical" href="${canon}">${altLinks}
<meta property="og:type" content="website"><meta property="og:site_name" content="Spend It All"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${canon}"><meta property="og:locale" content="${ogLocale(loc)}"><meta property="og:image" content="${origin}${ogImage}"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#0b0a0c">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preload" href="/assets/fonts/dela-gothic-one-${sub}-400-normal.woff2" as="font" type="font/woff2" crossorigin>${page === 'store' && path === urls.home(loc) ? '<link rel="preload" href="/img/items/dog-lifetime.webp" as="image">' : ''}
${themeHead('sia.theme')}<link rel="stylesheet" href="${assets['site.css']}">
${ctx.adsense ? `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ctx.adsense}" crossorigin="anonymous"></script>` : ''}
${ld.map((j) => `<script type="application/ld+json">${json(j)}</script>`).join('')}
</head>
<body>
<a class="skip" href="#main">${esc(S.skip)}</a>
<header class="top"><div class="wrap top-in">
<a class="logo" href="${urls.home(loc)}">${MARK}<span><b>Spend It All</b><small>${esc(S.tagline)}</small></span></a>
<nav class="nav" aria-label="main">${nav.map(([k, h]) => `<a href="${h}"${path === h ? ' aria-current="page"' : ''}>${esc(S.nav[k])}</a>`).join('')}</nav>
<a class="wallet" href="${urls.home(loc)}#basket" data-wallet><small>${esc(L.home.wallet)}</small><b data-balance aria-live="polite">${usd(MILLION, loc)}</b><span class="w-count" data-count hidden>0</span><i data-wallet-bar aria-hidden="true"></i></a>
${themeButton(loc, 'th')}<details class="lang"><summary aria-label="${esc(S.lang)}">${loc.toUpperCase()}</summary><div class="lang-menu">${langs}</div></details>
</div></header>
<main id="main">
${body}
</main>
${adxBlock(ctx.adsterra, loc)}
<footer class="foot"><div class="wrap foot-in">
<div><a class="logo" href="${urls.home(loc)}">${MARK}<span><b>Spend It All</b></span></a><p>${esc(S.footer)}</p></div>
<nav aria-label="departments">${CATS.map((c) => `<a href="${urls.cat(loc, c)}">${esc(c[loc])}</a>`).join('')}</nav>
<nav aria-label="footer">${PAGES.map((p) => `<a href="${urls.page(loc, p)}">${esc(S.pages[p])}</a>`).join('')}<a href="https://disserio.com/">${esc(S.more)}</a></nav>
</div></footer>
<div class="toast-zone" data-toasts aria-live="polite"></div>
<script type="application/json" id="sia-config">${json(cfg)}</script>
<script type="module" src="${assets['app.js']}"></script>
</body>
</html>`;
}
const alt = (ctx, fn) => ctx.locales.map((l) => [l, fn(l)]);
const crumbs = (items) => `<nav class="crumbs" aria-label="breadcrumbs">${items.map(([n, h], i) => (i < items.length - 1 ? `<a href="${h}">${esc(n)}</a>` : `<span aria-current="page">${esc(n)}</span>`)).join('<span aria-hidden="true">·</span>')}</nav>`;
const crumbLd = (ctx, items) => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items.map(([n, h], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: `${ctx.origin}${h}` })) });
const card = (loc, L, i) => `<li class="prod c-${i.cat}" data-cat="${i.cat}"><a class="prod-link" href="${urls.item(loc, i)}"><span class="shot">${icon(i.cat, 44)}${photo(i.slug)}</span><b>${esc(i[loc].n)}</b></a><span class="tag" title="${esc(L.site.priceNote)}">${usd(i.price, loc)}</span><button class="buy" type="button" data-buy="${i.slug}"><span>${esc(L.fx.addTo)}</span></button><span class="qty" data-qty="${i.slug}" hidden></span></li>`;
const basket = (L, loc) => `<aside class="basket" id="basket" data-basket><div class="receipt-paper"><p class="r-store">${esc(L.receipt.store)}</p><p class="r-line dashed"></p><ol class="r-items" data-r-items><li class="r-empty">${esc(L.home.empty)}</li></ol><p class="r-line dashed"></p><p class="r-total"><span>${esc(L.receipt.total)}</span><b data-r-total>${usd(0, loc)}</b></p><p class="r-total small"><span>${esc(L.receipt.change)}</span><b data-r-change>${usd(MILLION, loc)}</b></p></div><div class="basket-actions"><button class="btn hot" type="button" data-checkout>${esc(L.home.checkout)}</button><button class="btn ghost" type="button" data-reset>${esc(L.home.reset)}</button></div></aside>`;


// ---------- what a price means: time to save, small things, other baskets, change ----------
const YEARLY = 50000, COFFEE = 5, PIZZA = 20;
const unit = (loc, n, u) => n.toLocaleString(loc, { style: 'unit', unit: u, unitDisplay: 'long', maximumFractionDigits: n < 10 ? 1 : 0 });
export const span = (loc, years) => (years >= 1 ? unit(loc, years, 'year') : years * 12 >= 1 ? unit(loc, years * 12, 'month') : years * 365 >= 1 ? unit(loc, years * 365, 'day') : unit(loc, Math.max(1, years * 8760), 'hour'));
// Different things from other departments that together come close to a sum. The start depends on the item, so neighbours do not repeat each other.
export function bag(sum, skip, seed, max = 5) {
  const pool = ITEMS.filter((x) => x !== skip && x.price > 0 && x.price <= sum * 0.7).sort((a, b) => b.price - a.price); if (!pool.length) return [];
  const out = []; let left = sum; const cats = new Set(); const from = seed % Math.max(1, Math.ceil(pool.length / 3)); for (const x of [...pool.slice(from), ...pool.slice(0, from)]) if (x.price <= left && !cats.has(x.cat) && out.length < max) { out.push(x); cats.add(x.cat); left -= x.price; }
  return out;
}
const links = (loc, list) => `<ul class="bag">${list.map((x) => `<li><a class="c-${x.cat}" href="${urls.item(loc, x)}"><span class="chip-ph">${photo(x.slug)}</span><b>${esc(x[loc].n)}</b><span>${usd(x.price, loc)}</span></a></li>`).join('')}</ul>`;
const faqLd = (qa) => ({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: qa.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) });
function meaning(loc, L, i) {
  const M = L.more, p = i.price, num = (n) => Math.floor(n).toLocaleString(loc), seed = ITEMS.indexOf(i), left = MILLION - p, name = i[loc].n;
  const same = bag(p, i, seed), rest = bag(left, i, seed * 7 + 3, 4), pct = p / MILLION;
  const small = [p >= COFFEE && fill(M.coffee, { n: num(p / COFFEE), p: usd(COFFEE, loc) }), p >= PIZZA * 2 && fill(M.dinner, { n: num(p / PIZZA), p: usd(PIZZA, loc) }), p >= 7000 && fill(M.month, { n: num(p / (LIFESTYLES[0].y / 12)), p: usd(LIFESTYLES[0].y, loc) })].filter(Boolean);
  const qa = [[M.q1, p > MILLION ? M.a1one : p ? fill(M.a1, { n: num(MILLION / p), r: usd(MILLION % p, loc) }) : M.a3], [M.q2, M.a2], [M.q3, M.a3]];
  const html = `<section class="wrap band sense">
${p ? `<div><h2>${esc(M.save)}</h2><p>${esc(fill(M.saveText, { w: usd(YEARLY, loc), name, t: span(loc, p / YEARLY) }))}</p><p>${esc(left < 0 ? fill(M.over, { d: usd(-left, loc) }) : `${fill(M.share, { p: pct < 0.001 ? M.shareTiny : pct.toLocaleString(loc, { style: 'percent', maximumFractionDigits: 1 }) })}.`)}</p></div>` : ''}
${small.length ? `<div><h2>${esc(M.units)}</h2><ul class="small-things">${small.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>` : ''}
${same.length > 1 ? `<div><h2>${esc(M.same)}</h2><p>${esc(fill(M.sameText, { sum: usd(same.reduce((s, x) => s + x.price, 0), loc) }))}</p>${links(loc, same)}</div>` : ''}
${left >= 0 ? `<div><h2>${esc(M.rest)}</h2><p>${esc(rest.length ? fill(M.restText, { left: usd(left, loc) }) : M.none)}</p>${rest.length ? links(loc, rest) : ''}</div>` : ''}
</section><section class="wrap band faq"><h2>${esc(M.faq)}</h2>${qa.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</section>`;
  return { html, ld: faqLd(qa) };
}

function home(ctx) {
  const { loc, L } = ctx; const H = L.home; const X = L.fx; const shelf = SHELF.map((s) => BY.get(s));
  const digits = (v) => usd(v, loc).split('').map((ch) => (/\d/.test(ch) ? `<span class="dg"><span class="dg-in">${ch}</span></span>` : `<span class="sep">${esc(ch)}</span>`)).join('');
  const body = `<section class="stage"><div class="wrap stage-in">
<div class="stage-copy"><h1><span>${esc(X.h1a)}</span><span class="h1b">${esc(X.h1b)}</span></h1><p class="lead">${esc(X.lead)}</p>
<div class="odo" aria-hidden="true" data-odo>${digits(MILLION)}</div>
<div class="tr-row"><a class="btn hot" href="#store">${esc(X.shopNow)}</a><button class="btn ghost" type="button" data-lucky title="${esc(X.luckyHint)}">${esc(X.lucky)}</button></div></div>
<figure class="stage-art"><div class="vitrine" aria-hidden="true">${['dog-lifetime', 'luxury-watch', 'electric-car', 'designer-handbag', 'surprise-party', 'vintage-wine-case'].map((s, k) => `<span class="v v${k} c-${BY.get(s).cat}">${photo(s, '', k < 2)}</span>`).join('')}</div>
${['dog-lifetime', 'electric-car', 'designer-handbag'].map((s, k) => `<a class="float-tag f${k}" href="${urls.item(loc, s)}"><b>${esc(BY.get(s)[loc].n)}</b><span>${usd(BY.get(s).price, loc)}</span></a>`).join('')}</figure>
</div></section>
<section class="shelf-sec"><div class="wrap shelf-head"><h2>${esc(X.shelf)}</h2><a href="#store">${esc(X.shelfMore)}</a></div>
<ul class="shelf" data-shelf>${shelf.map((i) => `<li class="shelf-it c-${i.cat}"><a href="${urls.item(loc, i)}"><span class="shot">${icon(i.cat, 44)}${photo(i.slug)}</span><b>${esc(i[loc].n)}</b><span class="tag">${usd(i.price, loc)}</span></a><button class="mini-buy" type="button" data-buy="${i.slug}" aria-label="${esc(X.addTo)}: ${esc(i[loc].n)}">+</button></li>`).join('')}</ul></section>
<section class="wrap advisor" data-advisor><img src="/img/wallet-empty.webp" alt="" width="1280" height="896" loading="lazy" onerror="this.classList.add('img-off')"><div><p class="adv-who">${esc(X.advisor)}</p><p class="adv-say" data-advice aria-live="polite">${esc(X.advice[0])}</p></div></section>
<section class="wrap store" id="store"><div class="store-main"><nav class="dept-tabs" aria-label="departments"><button type="button" class="on" data-filter="all">${esc(H.all)}</button>${CATS.map((c) => { const first = ITEMS.find((i) => i.cat === c.slug); return `<button type="button" class="c-${c.slug}" data-filter="${c.slug}"><span class="chip-ph">${photo(first.slug)}</span>${esc(c[loc])}</button>`; }).join('')}</nav>
<ul class="prods">${ITEMS.map((i) => card(loc, L, i)).join('')}</ul><p class="price-note">${esc(L.site.priceNote)}.</p></div>${basket(L, loc)}</section>
<section class="wrap games"><a class="game g-live" href="${urls.live(loc)}"><img src="/img/items/world-trip-1y.webp" alt="" loading="lazy" width="768" height="768" onerror="this.classList.add('img-off')"><b>${esc(X.live)}</b><span class="btn ghost">${esc(X.liveBtn)}</span></a><a class="game g-spree" href="${urls.speed(loc)}"><img src="/img/receipt.webp" alt="" loading="lazy" width="1280" height="896" onerror="this.classList.add('img-off')"><b>${esc(X.spree)}</b><span class="btn ghost">${esc(X.spreeBtn)}</span></a></section>`;
  return shell(ctx, { title: H.title, description: H.description, path: urls.home(loc), alts: alt(ctx, urls.home), body, page: 'store', ld: [{ '@context': 'https://schema.org', '@type': 'WebApplication', name: 'Spend It All', applicationCategory: 'GameApplication', operatingSystem: 'Any', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' }, url: `${ctx.origin}${urls.home(loc)}`, inLanguage: loc, image: `${ctx.origin}/img/items/dog-lifetime.webp` }] });
}
function catPage(ctx, c) {
  const { loc, L } = ctx; const M = L.more; const list = ITEMS.filter((i) => i.cat === c.slug); const prices = list.map((i) => i.price).sort((a, b) => a - b), sum = prices.reduce((a, b) => a + b, 0); const name = c[loc]; const items = [['Spend It All', urls.home(loc)], [name, urls.cat(loc, c)]];
  const body = `<div class="wrap page-head dept-head c-${c.slug}">${crumbs(items)}<h1>${esc(name)}</h1><p class="lead">${esc(fill(M.catLead, { n: list.length, min: usd(prices[0], loc), max: usd(prices.at(-1), loc), sum: usd(sum, loc) }))} ${esc(fill(sum <= MILLION ? M.catFits : M.catOver, { r: usd(Math.abs(MILLION - sum), loc) }))}</p><div class="dept-strip" aria-hidden="true">${list.slice(0, 5).map((i) => `<span class="shot">${photo(i.slug)}</span>`).join('')}</div></div>
<section class="wrap store"><div class="store-main"><ul class="prods">${list.map((i) => card(loc, L, i)).join('')}</ul><p class="price-note">${esc(L.site.priceNote)}.</p><h2>${esc(L.cat.others)}</h2><nav class="dept-links">${CATS.filter((x) => x !== c).map((x) => `<a class="c-${x.slug}" href="${urls.cat(loc, x)}"><span class="chip-ph">${photo(ITEMS.find((i) => i.cat === x.slug).slug)}</span>${esc(x[loc])}</a>`).join('')}</nav></div>${basket(L, loc)}</section>`;
  return shell(ctx, { title: fill(L.cat.title, { name }), description: fill(L.cat.description, { name, list: list.slice(0, 3).map((i) => i[loc].n).join(', ') }), path: urls.cat(loc, c), alts: alt(ctx, (l) => urls.cat(l, c)), body, page: 'store', ld: [crumbLd(ctx, items)] });
}
function itemPage(ctx, i) {
  const { loc, L } = ctx; const more = meaning(ctx.loc, ctx.L, i); const T = L.item; const c = CAT.get(i.cat); const name = i[loc].n; const items = [['Spend It All', urls.home(loc)], [c[loc], urls.cat(loc, c)], [name, urls.item(loc, i)]];
  const body = `<div class="wrap page-head">${crumbs(items)}</div>
<section class="wrap item-page c-${i.cat}"><div class="showcase">${icon(i.cat, 120)}${photo(i.slug, 'big', true)}<span class="tag big">${usd(i.price, loc)}</span></div>
<div class="item-info"><h1>${esc(name)}</h1><dl class="stats"><div><dt>${esc(T.price)}</dt><dd>${usd(i.price, loc)}</dd></div><div><dt>${esc(T.count)}</dt><dd>${count(i.price, loc)}</dd></div><div><dt>${esc(T.left)}</dt><dd>${usd(Math.max(0, MILLION - i.price), loc)}</dd></div></dl>
<div class="receipt-paper small"><p class="r-store">${esc(T.remark)}</p><p class="r-joke">“${esc(i[loc].j)}”</p></div>
<div class="tr-row"><button class="btn hot" type="button" data-buy="${i.slug}">${esc(T.add)}</button><a class="btn ghost" href="${urls.home(loc)}#store">${esc(L.site.nav.store)}</a></div><p class="price-note">${esc(L.site.priceNote)}.</p></div></section>
${more.html}
<section class="wrap band"><h2>${esc(fill(T.related, { cat: c[loc] }))}</h2><ul class="prods">${ITEMS.filter((x) => x.cat === i.cat && x !== i).map((x) => card(loc, L, x)).join('')}</ul></section>`;
  return shell(ctx, { title: fill(T.title, { name }), description: fill(T.description, { name, price: usd(i.price, loc), n: count(i.price, loc) }), path: urls.item(loc, i), alts: alt(ctx, (l) => urls.item(l, i)), body, page: 'item', ogImage: `/img/items/${i.slug}.webp`, ld: [crumbLd(ctx, items), { '@context': 'https://schema.org', '@type': 'Product', name, image: `${ctx.origin}/img/items/${i.slug}.webp`, description: i[loc].j, category: c[loc] }, more.ld] });
}
function livePage(ctx) {
  const { loc, L } = ctx; const V = L.live;
  const body = `<div class="wrap page-head">${crumbs([['Spend It All', urls.home(loc)], [V.h1, urls.live(loc)]])}<h1>${esc(V.h1)}</h1><p class="lead">${esc(V.lead)}</p></div>
<section class="wrap live" data-live><fieldset class="styles">${LIFESTYLES.map((s, i) => `<label class="style"><input type="radio" name="style" value="${s.k}" data-y="${s.y}"${i === 1 ? ' checked' : ''}><span><b>${esc(s[loc][0])}</b><small>${esc(s[loc][1])}</small><em>${usd(s.y, loc)} ${esc(L.more.perYear)}</em></span></label>`).join('')}</fieldset>
<label class="age"><span>${esc(V.startAge)}</span><input type="range" min="18" max="70" value="30" data-age><output data-age-out>30</output></label>
<button class="btn hot" type="button" data-live-go>${esc(V.start)}</button>
<div class="life" data-life hidden><div class="life-stats"><div><small>${esc(V.year)}</small><b data-l-year>0</b></div><div><small>${esc(V.age)}</small><b data-l-age>30</b></div><div><small>${esc(V.left)}</small><b data-l-left>${usd(MILLION, loc)}</b></div></div><svg class="life-chart" viewBox="0 0 600 200" preserveAspectRatio="none" aria-hidden="true"><path data-l-path fill="none" stroke="#d8b25a" stroke-width="3"/></svg><p class="life-verdict" data-l-verdict></p></div>
<p class="price-note">${esc(V.note)}</p></section>
<section class="wrap band"><h2>${esc(L.more.liveT)}</h2><div class="tbl"><table><thead><tr>${L.more.liveCols.map((x) => `<th>${esc(x)}</th>`).join('')}</tr></thead><tbody>${LIFESTYLES.map((s) => `<tr><th>${esc(s[loc][0])}</th><td>${usd(s.y, loc)}</td><td>${span(loc, MILLION / s.y)}</td></tr>`).join('')}</tbody></table></div><p class="prose">${esc(L.more.liveText)}</p></section>`;
  return shell(ctx, { title: V.title, description: V.description, path: urls.live(loc), alts: alt(ctx, urls.live), body, page: 'live' });
}
function speedPage(ctx) {
  const { loc, L } = ctx; const V = L.speed;
  const body = `<div class="wrap page-head">${crumbs([['Spend It All', urls.home(loc)], [V.h1, urls.speed(loc)]])}<h1>${esc(V.h1)}</h1><p class="lead">${esc(V.lead)}</p></div>
<section class="wrap speed" data-speed><div class="speed-bar"><b class="clock" data-s-clock>60.0</b><b class="speed-left" data-s-left>${usd(MILLION, loc)}</b><button class="btn hot" type="button" data-s-go>${esc(V.go)}</button><small>${esc(V.best)}: <span data-s-best>—</span></small></div>
<ul class="speed-grid" data-s-grid>${ITEMS.filter((i) => i.price > 0).map((i) => `<li><button type="button" class="chip c-${i.cat}" data-s-item="${i.slug}" data-p="${i.price}" disabled><span class="chip-ph">${photo(i.slug)}</span><b>${esc(i[loc].n)}</b><span>${usd(i.price, loc)}</span></button></li>`).join('')}</ul><p class="speed-result" data-s-result aria-live="polite"></p><h2>${esc(L.more.spreeT)}</h2><ol class="prose">${L.more.spree.map((x) => `<li>${esc(x)}</li>`).join('')}</ol></section>`;
  return shell(ctx, { title: V.title, description: V.description, path: urls.speed(loc), alts: alt(ctx, urls.speed), body, page: 'speed' });
}
function receiptPage(ctx) {
  const { loc, L } = ctx; const V = L.receipt;
  const body = `<div class="wrap page-head"><h1>${esc(V.h1)}</h1></div><section class="wrap receipt-page" data-shared><div class="receipt-paper big" data-shared-paper><p>${esc(V.none)}</p></div><div class="tr-row"><button class="btn hot" type="button" data-r-dl>${esc(V.dl)}</button><button class="btn ghost" type="button" data-r-share>${esc(V.share)}</button><a class="btn ghost" href="${urls.home(loc)}">${esc(V.yours)}</a></div></section>`;
  return shell(ctx, { title: V.title, description: V.description, path: urls.receipt(loc), body, page: 'receipt', robots: 'noindex,follow' });
}
function simplePage(ctx, p) {
  const { loc, L } = ctx; const [h, t] = L.pagesText[p];
  return shell(ctx, { title: `${h} — Spend It All`, description: t.slice(0, 155), path: urls.page(loc, p), alts: alt(ctx, (l) => urls.page(l, p)), body: `<div class="wrap narrow page-head">${crumbs([['Spend It All', urls.home(loc)], [h, urls.page(loc, p)]])}<h1>${esc(h)}</h1><p class="prose">${esc(t)}</p></div>` });
}
export function notFound(ctx) {
  const { loc, L } = ctx; const N = L.nf;
  return shell(ctx, { title: N.title, description: N.body, path: `/${loc}/404/`, robots: 'noindex', body: `<div class="wrap narrow nf"><p class="nf-code">404</p><h1>${esc(N.h1)}</h1><p>${esc(N.body)}</p><p><a class="btn hot" href="${urls.home(loc)}">${esc(N.home)}</a></p></div>` });
}
export async function route(ctx, path) {
  const parts = path.split('/').filter(Boolean).slice(1); const [a, b] = parts;
  const out = (h) => (h ? { html: h } : { html: notFound(ctx), status: 404 });
  if (!parts.length) return out(home(ctx));
  if (parts.length === 2) { if (a === 'item') return out(BY.has(b) && itemPage(ctx, BY.get(b))); if (a === 'department') return out(CAT.has(b) && catPage(ctx, CAT.get(b))); return out(null); }
  if (parts.length !== 1) return out(null);
  const one = { 'live-on-a-million': livePage, '60-second-spree': speedPage, receipt: receiptPage }[a]; if (one) return out(one(ctx));
  if (PAGES.includes(a)) return out(simplePage(ctx, a));
  return out(null);
}
const pageUrls = (loc) => [urls.home(loc), urls.live(loc), urls.speed(loc), ...PAGES.map((p) => urls.page(loc, p)), ...CATS.map((c) => urls.cat(loc, c)), ...ITEMS.map((i) => urls.item(loc, i))];
export function staticPaths(_d, locales) { return locales.flatMap((l) => [...pageUrls(l), urls.receipt(l)]); }
export const searchIndex = () => ITEMS.map((i) => [i.slug, i.price, i.en.n, i.ru.n]);
export function sitemapFiles(origin, locales, built) {
  const files = {}; const list = [];
  for (const loc of locales) {
    files[`sitemaps/${loc}.xml`] = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${pageUrls(loc).map((x) => `<url><loc>${origin}${x}</loc><lastmod>${built}</lastmod>${locales.map((l) => `<xhtml:link rel="alternate" hreflang="${l}" href="${origin}${x.replace(`/${loc}/`, `/${l}/`)}"/>`).join('')}</url>`).join('\n')}\n</urlset>`;
    list.push(`sitemaps/${loc}.xml`);
  }
  files['sitemap.xml'] = `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${list.map((f) => `<sitemap><loc>${origin}/${f}</loc></sitemap>`).join('\n')}\n</sitemapindex>`;
  return files;
}
const OG = new URL('./brand/og.png', import.meta.url);
const walk = (d, pre = '') => { try { return readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f), `${pre}${f}/`) : [[`${pre}${f}`, join(d, f)]])); } catch { return []; } };
export const extraFiles = () => { const out = {}; try { out['og.png'] = readFileSync(OG); } catch {} for (const [rel, abs] of walk(IMG_DIR)) if (/\.(webp|jpg|png)$/.test(rel)) out[`img/${rel}`] = readFileSync(abs); return out; };
