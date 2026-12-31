import { fitTitle } from '../../tools/words.mjs';
// AMORIA v2: couple compatibility. Editorial design (owner's reference, 24.12.2026): warm milk and powder, deep wine,
// plum text, Noto Serif Display headlines with Mulish text. Pages are static; the tools run in app/app.js.
import { themeHead, themeButton } from '../../tools/theme.mjs';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { adxBlock } from '../../tools/adx.mjs';
import { popOnly } from '../../tools/siteads.mjs';
// Paid site (owner's rule): one native block at the bottom, never a pop-up or banner, and none where people take a test,
// play, see a result or pay.
const NO_ADS = new Set(['compat', 'secret', 'test', 'game', 'report']);
import { DEEP } from './i18n/deep.mjs';
import { SIGN_SLUGS, ANIMALS, signElement, zodiacPair, chinesePair, person, quick } from './engine/compat.mjs';
import { TESTS, TEST_KEYS, WISHES, FREE_WISHES } from './engine/tests.mjs';
import { SCENES, SCENE_KEYS } from './engine/game.mjs';
import { PAY, PLANS } from './pay/plans.mjs';

export const BASE = ['en', 'es', 'de', 'fr', 'pt', 'it', 'nl', 'pl', 'tr', 'ru', 'uk', 'kk', 'vi', 'id'];
export const MORE = ['zh', 'ja', 'ko', 'ar', 'hi', 'th', 'cs', 'sv', 'he', 'fa', 'ro', 'hu', 'el', 'fi', 'da', 'nb', 'sk', 'hr', 'sr', 'bg', 'ms', 'lt', 'lv', 'et', 'bn', 'sw'];
export const ALL_LOCALES = [...BASE, ...MORE].filter((l) => existsSync(new URL(`./i18n/${l}.mjs`, import.meta.url)));
const NATIVE = { en: 'English', es: 'Español', de: 'Deutsch', fr: 'Français', pt: 'Português', it: 'Italiano', nl: 'Nederlands', pl: 'Polski', tr: 'Türkçe', ru: 'Русский', uk: 'Українська', kk: 'Қазақша', vi: 'Tiếng Việt', id: 'Bahasa Indonesia', ja: '日本語', zh: '中文', ko: '한국어', ar: 'العربية', hi: 'हिन्दी', he: 'עברית', fa: 'فارسی', th: 'ไทย', bn: 'বাংলা', cs: 'Čeština', sv: 'Svenska', da: 'Dansk', nb: 'Norsk', fi: 'Suomi', hu: 'Magyar', ro: 'Română', el: 'Ελληνικά', bg: 'Български', sk: 'Slovenčina', hr: 'Hrvatski', sr: 'Српски', lt: 'Lietuvių', lv: 'Latviešu', et: 'Eesti', ms: 'Bahasa Melayu', sw: 'Kiswahili' };
const RTL = new Set(['ar', 'he', 'fa']);
const OG = { en: 'en_US', ru: 'ru_RU', uk: 'uk_UA', kk: 'kk_KZ', es: 'es_ES', de: 'de_DE', fr: 'fr_FR', pt: 'pt_BR', it: 'it_IT', nl: 'nl_NL', pl: 'pl_PL', tr: 'tr_TR', vi: 'vi_VN', id: 'id_ID' };
// Longer texts live apart from the interface: a language gets these sections as soon as its file exists.
const X = {}; for (const f of readdirSync(new URL('./extra/i18n/', import.meta.url))) if (f.endsWith('.mjs')) X[f.slice(0, -4)] = (await import(new URL(`./extra/i18n/${f}`, import.meta.url).href)).default;
const note = (loc, k) => { const x = X[loc]?.pages[k]; return x ? `<section class="wrap note-x"><h2>${esc(x[0])}</h2><div>${x[1].map((p) => `<p>${esc(p)}</p>`).join('')}</div></section>` : ''; };
const yearsOf = (i) => [0, 1, 2, 3, 4, 5].map((k) => 1960 + i + k * 12).join(', '); // 1960 was a year of the Rat
const PAGES = ['about', 'privacy', 'terms', 'contact'];
export const CATS = ['zodiac', 'names', 'love', 'values', 'money', 'home', 'closeness', 'goals', 'intimacy'];

export const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const fill = (s, v) => String(s).replace(/\{(\w+)\}/g, (m, k) => (v[k] != null ? v[k] : m));
const json = (o) => JSON.stringify(o).replace(/</g, '\\u003c');
const pairSlug = (arr, a, b) => `${arr[Math.min(a, b)]}-${arr[Math.max(a, b)]}`;

export const urls = {
  home: (l) => `/${l}/`, compat: (l) => `/${l}/compatibility/`, test: (l, k) => `/${l}/test/${k}/`, intimacy: (l) => `/${l}/intimacy/`, secret: (l) => `/${l}/secret-match/`,
  signs: (l) => `/${l}/zodiac/`, sign: (l, i) => `/${l}/zodiac/${SIGN_SLUGS[i]}/`, pair: (l, a, b) => `/${l}/zodiac/${pairSlug(SIGN_SLUGS, a, b)}/`,
  chinese: (l) => `/${l}/chinese-zodiac/`, cpair: (l, a, b) => `/${l}/chinese-zodiac/${pairSlug(ANIMALS, a, b)}/`,
  game: (l) => `/${l}/ten-years-together/`, report: (l) => `/${l}/full-report/`, page: (l, p) => `/${l}/${p}/`,
};
const catUrl = (l, k) => (k === 'zodiac' ? urls.signs(l) : k === 'names' ? urls.compat(l) : k === 'intimacy' ? urls.intimacy(l) : urls.test(l, k));
const img = (name, alt = '', cls = '', w = 896, h = 832, eager = false) => `<img class="${cls}" src="/img/v2/${name}.webp" alt="${esc(alt)}" width="${w}" height="${h}" decoding="async"${eager ? ' fetchpriority="high"' : ' loading="lazy"'}>`;
const price = (loc) => (['ru', 'kk', 'uk'].includes(loc) ? `${PLANS.report.kzt.toLocaleString('ru-RU')} ₸ · $${PLANS.report.usd}` : `$${PLANS.report.usd}`);

// The heart-and-loop mark: two lines that meet in a heart.
const MARK = '<svg class="mark" viewBox="0 0 48 40" aria-hidden="true"><path d="M24 36C10 27 4 20 4 12.5 4 7 8.3 3 13.5 3c4.3 0 7.6 2.7 10.5 7 2.9-4.3 6.2-7 10.5-7C39.7 3 44 7 44 12.5 44 20 38 27 24 36Z" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M15 30c6-2 18-9 22-19" fill="none" stroke="var(--rose)" stroke-width="2.4" stroke-linecap="round"/></svg>';
const ARROW = '<svg class="arr" viewBox="0 0 20 20" aria-hidden="true"><path d="M3 10h13M11 5l5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const HEART = '<svg class="heart" viewBox="0 0 24 22" aria-hidden="true"><path d="M12 20C5 15 2 11.4 2 7.5 2 4.5 4.4 2 7.3 2c2 0 3.6 1.1 4.7 2.9C13.1 3.1 14.7 2 16.7 2 19.6 2 22 4.5 22 7.5 22 11.4 19 15 12 20Z" fill="currentColor"/></svg>';
const GLYPH = ['♈', '♉', '♊', '♋', '♌', '♍', '♎', '♏', '♐', '♑', '♒', '♓'].map((g) => `${g}\uFE0E`);

function shell(ctx, { title, description, path, body, ld = [], page = '', robots, cfg = {}, alts }) {
  title = fitTitle(title);
  const { loc, L, origin, assets } = ctx; const N = L.nav;
  const canon = `${origin}${path}`;
  const al = alts || ctx.locales.map((l) => [l, path.replace(`/${loc}/`, `/${l}/`)]);
  const altLinks = al.map(([l, p]) => `<link rel="alternate" hreflang="${l}" href="${origin}${p}">`).join('') + `<link rel="alternate" hreflang="x-default" href="${origin}${path.replace(`/${loc}/`, '/en/')}">`;
  const langs = al.map(([l, p]) => `<a href="${p}" hreflang="${l}" lang="${l}"${l === loc ? ' aria-current="true"' : ''}>${NATIVE[l] || l}</a>`).join('');
  const nav = [[N.compat, urls.compat(loc), 'compat'], [N.secret, urls.secret(loc), 'secret'], [N.signs, urls.signs(loc), 'signs'], [N.game, urls.game(loc), 'game']];
  const conf = { loc, page, pay: { on: PAY.on, api: PAY.api, publicKey: PAY.publicKey, ways: PAY.ways, paddle: PAY.paddle, price: price(loc) }, c: L.common, ...cfg };
  return `<!doctype html>
<html lang="${loc}" dir="${RTL.has(loc) ? 'rtl' : 'ltr'}" data-theme="light">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="robots" content="${robots || 'index,follow,max-image-preview:large'}">
<link rel="canonical" href="${canon}">${altLinks}
<meta property="og:type" content="website"><meta property="og:site_name" content="Amoria"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${canon}"><meta property="og:image" content="${origin}/og.jpg"><meta property="og:locale" content="${OG[loc] || loc}"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#FAF4F0">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preload" href="/assets/fonts/noto-serif-display-${['ru', 'uk', 'kk', 'bg', 'sr'].includes(loc) ? 'cyrillic' : 'latin'}-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
${themeHead('amo.theme')}<link rel="stylesheet" href="${assets['site.css']}">
${ld.map((j) => `<script type="application/ld+json">${json(j)}</script>`).join('')}
${ctx.adsense ? `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ctx.adsense}" crossorigin="anonymous"></script>` : ''}
</head>
<body class="p-${page}">
<a class="skip" href="#main">${esc(L.common.skip)}</a>
<header class="top"><div class="wrap top-in">
<a class="logo" href="${urls.home(loc)}" aria-label="Amoria">${MARK}<span>Amoria</span></a>
<nav class="nav" aria-label="${esc(N.menu)}">${nav.map(([t, u, k]) => `<a href="${u}"${page === k ? ' aria-current="page"' : ''}>${esc(t)}</a>`).join('')}</nav>
<div class="top-act">
${themeButton(loc, 'th')}<details class="lang"><summary aria-label="${esc(N.lang)}"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.6 3.8 5.6 3.8 9s-1.2 6.4-3.8 9c-2.6-2.6-3.8-5.6-3.8-9S9.4 5.6 12 3z"/></svg><span>${loc.toUpperCase()}</span></summary><div class="lang-menu">${langs}</div></details>
<a class="pill-link" href="${urls.report(loc)}">${esc(N.report)}</a>
<details class="burger"><summary aria-label="${esc(N.menu)}"><i></i><i></i></summary><div class="burger-menu">${nav.map(([t, u]) => `<a href="${u}">${esc(t)}</a>`).join('')}<a href="${urls.report(loc)}">${esc(N.report)}</a></div></details>
</div></div></header>
<main id="main">${body}</main>
${NO_ADS.has(page) ? popOnly(ctx.adsterra, loc, path) : adxBlock(ctx.adsterra?.native ? { native: ctx.adsterra.native, social: ctx.adsterra.social } : null, loc)}
<footer class="foot"><div class="wrap foot-in">
<div class="foot-brand"><a class="logo" href="${urls.home(loc)}">${MARK}<span>Amoria</span></a><p>${esc(L.footer.about)}</p></div>
<nav aria-label="${esc(L.footer.links)}"><b>${esc(L.footer.links)}</b><a href="${urls.compat(loc)}">${esc(N.compat)}</a>${TEST_KEYS.map((k) => `<a href="${urls.test(loc, k)}">${esc(L.cats[k][0])}</a>`).join('')}<a href="${urls.intimacy(loc)}">${esc(L.cats.intimacy[0])}</a></nav>
<nav aria-label="${esc(N.signs)}"><b>${esc(N.signs)}</b><a href="${urls.signs(loc)}">${esc(L.signs.h1)}</a><a href="${urls.chinese(loc)}">${esc(L.signs.chineseTitle)}</a><a href="${urls.secret(loc)}">${esc(N.secret)}</a><a href="${urls.game(loc)}">${esc(N.game)}</a><a href="${urls.report(loc)}">${esc(N.report)}</a></nav>
<nav aria-label="${esc(L.footer.legal)}"><b>${esc(L.footer.legal)}</b>${PAGES.map((p) => `<a href="${urls.page(loc, p)}">${esc(L.pages[p][0])}</a>`).join('')}<a href="mailto:info@soavtor.org">info@soavtor.org</a></nav>
</div><p class="wrap copy">© ${new Date().getUTCFullYear()} Amoria · <a href="https://disserio.com/">Disserio</a> · ${esc(L.common.fun)}</p></footer>
<script type="application/json" id="am-config">${json(conf)}</script>
<script type="module" src="${assets['app.js']}"></script>
</body></html>`;
}

const crumbs = (items) => `<nav class="crumbs" aria-label="breadcrumb">${items.map(([n, u], i) => (i < items.length - 1 ? `<a href="${u}">${esc(n)}</a>` : `<span aria-current="page">${esc(n)}</span>`)).join('<i aria-hidden="true">/</i>')}</nav>`;
const crumbLd = (ctx, items) => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items.map(([n, u], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: `${ctx.origin}${u}` })) });
const faqLd = (faq) => ({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) });

// Two arcs that grow from each partner and meet in a heart: the score is where they meet.
function bond(score, { a = '', b = '', da = '', db = '', size = 'l' } = {}) {
  const s = Math.max(0, Math.min(100, score)); const len = 157; const part = (len * s) / 100;
  return `<figure class="bond bond-${size}" style="--s:${s}"><svg viewBox="0 0 220 130" aria-hidden="true">
<path class="bond-track" d="M10 120a100 100 0 0 1 200 0" pathLength="314"/>
<path class="bond-a" d="M10 120a100 100 0 0 1 100-100" pathLength="157" stroke-dasharray="${part.toFixed(1)} 400"/>
<path class="bond-b" d="M210 120a100 100 0 0 0-100-100" pathLength="157" stroke-dasharray="${part.toFixed(1)} 400"/></svg>
<figcaption><b>${s}<small>%</small></b>${a ? `<span class="bond-names"><span>${esc(a)}${da ? `<small>${esc(da)}</small>` : ''}</span>${HEART}<span>${esc(b)}${db ? `<small>${esc(db)}</small>` : ''}</span></span>` : ''}</figcaption></figure>`;
}
const wave = (seed) => { const p = []; for (let i = 0; i <= 8; i++) p.push(`${i * 20},${(18 + Math.sin(i * 0.9 + seed) * 7 + Math.cos(i * 1.7 + seed) * 3).toFixed(1)}`); return `<svg class="wave" viewBox="0 0 160 34" aria-hidden="true"><polyline points="${p.join(' ')}"/></svg>`; };

// Every category has its own small drawing, never a generic icon set.
const ART = {
  zodiac: '<svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="46"/><circle cx="60" cy="60" r="30" stroke-dasharray="2 5"/>' + [...Array(12)].map((_, i) => { const a = (i / 12) * Math.PI * 2; return `<circle cx="${(60 + Math.cos(a) * 46).toFixed(1)}" cy="${(60 + Math.sin(a) * 46).toFixed(1)}" r="2.6" class="f"/>`; }).join('') + '</svg>',
  names: '<svg viewBox="0 0 120 120" aria-hidden="true"><text x="18" y="78" class="t">A</text><text x="62" y="96" class="t r">T</text><path d="M30 92c18 8 40 6 58-10"/></svg>',
  love: '<svg viewBox="0 0 120 120" aria-hidden="true">' + [0, 1, 2, 3, 4].map((i) => `<circle cx="${20 + i * 20}" cy="${60 + (i % 2 ? 10 : -10)}" r="${i === 2 ? 12 : 8}" class="${i === 2 ? 'f' : ''}"/>`).join('') + '</svg>',
  values: '<svg viewBox="0 0 120 120" aria-hidden="true"><path d="M60 22v74M28 40h64"/><path d="M28 40l-12 28h24zM92 40l-12 28h24z"/><path d="M44 96h32"/></svg>',
  money: '<svg viewBox="0 0 120 120" aria-hidden="true">' + [0, 1, 2, 3].map((i) => `<rect x="${24 + i * 20}" y="${84 - i * 14}" width="14" height="${14 + i * 14}" rx="3" class="${i === 3 ? 'f' : ''}"/>`).join('') + '</svg>',
  home: '<svg viewBox="0 0 120 120" aria-hidden="true"><path d="M20 58 60 26l40 32v40H20z"/><path d="M50 98V72h20v26"/><circle cx="60" cy="50" r="5" class="f"/></svg>',
  closeness: '<svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="46" cy="60" r="28"/><circle cx="74" cy="60" r="28"/><path d="M60 36a28 28 0 0 1 0 48a28 28 0 0 1 0-48z" class="f"/></svg>',
  goals: '<svg viewBox="0 0 120 120" aria-hidden="true"><path d="M14 96c20-4 18-30 40-34s24-24 52-36"/><circle cx="106" cy="26" r="6" class="f"/><circle cx="14" cy="96" r="4"/></svg>',
  intimacy: '<svg viewBox="0 0 120 120" aria-hidden="true"><path d="M30 18v84M90 18v84"/><path d="M30 18c14 30 14 54 0 84M90 18c-14 30-14 54 0 84"/><path d="M60 72c-9-6-13-10-13-15a6 6 0 0 1 13-3 6 6 0 0 1 13 3c0 5-4 9-13 15z" class="f"/></svg>',
};

// ---------- home ----------
function home(ctx) {
  const { loc, L } = ctx; const H = L.home; const C = L.cats;
  const cyr = ['ru', 'uk', 'kk', 'bg', 'sr'].includes(loc);
  const ex = { a: cyr ? 'Алина' : 'Alina', b: cyr ? 'Тимур' : 'Timur', da: '1999-03-13', db: '1997-06-26' };
  const exScore = quick(person({ name: ex.a, date: ex.da }), person({ name: ex.b, date: ex.db })).total; // the real result for the example
  const metric = (k, v, seed) => `<a class="metric" href="${catUrl(loc, k)}"><span class="metric-art">${ART[k]}</span><b>${esc(C[k][0])}</b><strong>${v}%</strong><span>${esc(C[k][1])}</span>${wave(seed)}</a>`;
  const body = `
<section class="hero"><div class="wrap hero-grid">
  <div class="hero-text">
    <p class="kicker">${HEART}${esc(H.kicker)}</p>
    <h1>${esc(H.h1)}</h1>
    <p class="lead">${esc(H.lead)}</p>
    <a class="btn wine big" href="#check">${esc(H.cta)}${ARROW}</a>
    <p class="hero-sub">${esc(H.ctaSub)}</p>
  </div>
  <div class="hero-art" aria-hidden="true">
    <span class="blob b1"></span><span class="blob b2"></span><span class="blob b3"></span>
    ${img('hero-couple', '', 'hero-photo', 1024, 1071, true)}
    <svg class="hero-line" viewBox="0 0 600 640" preserveAspectRatio="none"><path d="M-20 600C120 520 240 560 330 470s60-170 150-190 120 60 70-30C510 130 470 40 520 -10"/><path d="M300 520c-14-10-22-18-22-27a11 11 0 0 1 22-5 11 11 0 0 1 22 5c0 9-8 17-22 27z" class="hl-heart"/></svg>
  </div>
  <aside class="hero-result" aria-label="${esc(H.example)}: ${esc(H.exampleNames)}">
    <div class="hr-head"><span>${esc(H.example)}</span><a href="${urls.compat(loc)}?a=${encodeURIComponent(ex.a)}&da=${ex.da}&b=${encodeURIComponent(ex.b)}&db=${ex.db}#result" class="chip">${esc(H.details)}</a></div>
    ${bond(exScore, { a: ex.a, b: ex.b, da: '13.03', db: '26.06' })}
    <p class="hr-cap">${esc(L.common.score)}</p>
    <div class="hr-people">${img('alina', '', 'av', 512, 520)}<span>${HEART}</span>${img('timur', '', 'av', 512, 520)}</div>
  </aside>
</div>
<p class="wrap hero-row-cap">${esc(H.example)}: ${esc(ex.a)} ${HEART} ${esc(ex.b)}</p>
<div class="wrap hero-row">
  <a class="strengths" href="${urls.compat(loc)}"><span class="spark" aria-hidden="true">✦</span><h2>${esc(H.strengths)}</h2><p>${esc(H.strengthsText)}</p>${img('flower', '', 'flower', 896, 833)}</a>
  ${metric('closeness', 95, 1)}${metric('values', 88, 2)}${metric('home', 80, 3)}
  <a class="verdict" href="${urls.compat(loc)}"><span>${esc(H.verdict)}</span><b>${esc(H.verdictName)}</b><p>${esc(H.verdictText)}</p><span class="chip light">${esc(L.common.more)}${ARROW}</span><svg class="vline" viewBox="0 0 120 120" aria-hidden="true"><path d="M120 10C70 30 90 80 50 100c-12 6-30 4-40-6"/></svg></a>
</div></section>
${checkBlock(ctx)}
<section class="cats"><div class="wrap">
  <div class="sec-head"><h2>${esc(H.catsTitle)}</h2><p>${esc(H.catsLead)}</p></div>
  <div class="cat-grid">
    ${['zodiac', 'names', 'love', 'values', 'money', 'home', 'goals', 'closeness', 'intimacy'].map((k, i) => `<a class="cat cat-${k}" href="${catUrl(loc, k)}">${['zodiac', 'love', 'closeness', 'intimacy'].includes(k) ? img(k, '', 'cat-img') : ''}<span class="cat-art">${ART[k]}</span><span class="cat-n">${String(i + 1).padStart(2, '0')}</span><b>${esc(C[k][0])}</b><span class="cat-d">${esc(C[k][1])}</span>${k === 'intimacy' ? `<span class="badge">${esc(L.common.adult)}</span>` : ''}</a>`).join('')}
  </div>
</div></section>
<section class="band band-secret"><div class="wrap band-in">
  ${img('secret', '', 'band-img')}
  <div><h2>${esc(H.secretTitle)}</h2><p>${esc(H.secretLead)}</p><ol class="steps">${L.secret.how.map((x) => `<li>${esc(x)}</li>`).join('')}</ol><a class="btn light" href="${urls.secret(loc)}">${esc(H.secretCta)}${ARROW}</a></div>
</div></section>
<section class="signs-band"><div class="wrap">
  <div class="sec-head"><h2>${esc(H.signsTitle)}</h2><p>${esc(H.signsLead)}</p></div>
  <ul class="sign-row">${L.sign.map((s, i) => `<li><a href="${urls.sign(loc, i)}" class="el-${signElement(i)}"><span class="gl" aria-hidden="true">${GLYPH[i]}</span><b>${esc(s[0])}</b><small>${esc(s[1])}</small></a></li>`).join('')}</ul>
  <p class="more-links"><a href="${urls.signs(loc)}">${esc(L.signs.h1)}${ARROW}</a><a href="${urls.chinese(loc)}">${esc(L.signs.chineseTitle)}${ARROW}</a></p>
</div></section>
<section class="duo"><div class="wrap duo-in">
  <a class="duo-game" href="${urls.game(loc)}">${img('game', '', 'duo-img')}<span><b>${esc(H.gameTitle)}</b><span>${esc(H.gameLead)}</span><span class="chip">${esc(H.gameCta)}${ARROW}</span></span></a>
  <a class="duo-report" href="${urls.report(loc)}"><span><b>${esc(H.reportTitle)}</b><span>${esc(H.reportLead)}</span><span class="price">${esc(price(loc))}</span><span class="chip light">${esc(H.reportCta)}${ARROW}</span></span>${img('report', '', 'duo-img')}</a>
</div></section>
<section class="faq wrap"><h2>${esc(H.faqTitle)}</h2>${H.faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</section>`;
  return shell(ctx, { title: H.title, description: H.description, path: urls.home(loc), body, page: 'home', ld: [{ '@context': 'https://schema.org', '@type': 'WebSite', name: 'Amoria', url: `${ctx.origin}${urls.home(loc)}`, inLanguage: loc }, faqLd(H.faq)], cfg: { t: compatStrings(L) } });
}

const compatStrings = (L) => ({ compat: L.compat, sign: L.sign.map((s) => s[0]), element: L.element, chem: L.chem, aspect: L.aspect, animal: L.animal, chineseRel: L.chineseRel, life: L.life, cats: L.cats });
function checkBlock(ctx, { heading = 'h2' } = {}) {
  const { loc, L } = ctx; const H = L.home; const c = L.common;
  const person = (p, ph) => `<fieldset class="person"><legend>${esc(p === 'a' ? c.you : c.partner)}</legend><label><span>${esc(c.name)}</span><input name="${p}" autocomplete="off" maxlength="40" placeholder="${esc(ph)}"></label><label><span>${esc(c.date)}</span><input name="d${p}" type="date" min="1920-01-01" max="2015-12-31"></label></fieldset>`;
  return `<section class="check" id="check"><div class="wrap check-in">
  <div class="check-head"><${heading}>${esc(H.formTitle)}</${heading}><p>${esc(H.formLead)}</p></div>
  <form class="check-form" data-compat action="${urls.compat(loc)}" method="get">${person('a', c.namePh)}<span class="amp" aria-hidden="true">${HEART}</span>${person('b', c.partnerPh)}<button class="btn wine" type="submit">${esc(c.go)}${ARROW}</button></form>
  <div class="check-result" id="result" aria-live="polite" hidden></div>
</div></section>`;
}

// ---------- compatibility hub ----------
function compatPage(ctx) {
  const { loc, L } = ctx; const P = L.compat;
  const items = [[L.nav.compat, urls.home(loc)], [P.h1, urls.compat(loc)]];
  const body = `<section class="page-head wrap">${crumbs([['Amoria', urls.home(loc)], [P.h1, urls.compat(loc)]])}<h1>${esc(P.h1)}</h1><p class="lead">${esc(P.lead)}</p></section>
${checkBlock(ctx)}
<section class="wrap next-tests"><div class="sec-head"><h2>${esc(P.nextTitle)}</h2><p>${esc(P.nextLead)}</p></div>${testLinks(ctx)}</section>`;
  return shell(ctx, { title: P.title, description: P.description, path: urls.compat(loc), body, page: 'compat', ld: [crumbLd(ctx, items)], cfg: { t: compatStrings(L) } });
}
const testLinks = (ctx, except) => `<ul class="test-links">${[...TEST_KEYS, 'intimacy'].filter((k) => k !== except).map((k) => `<li><a href="${catUrl(ctx.loc, k)}" class="tl tl-${k}"><span class="tl-art">${ART[k]}</span><b>${esc(ctx.L.cats[k][0])}</b><span>${esc(ctx.L.cats[k][1])}</span></a></li>`).join('')}</ul>`;

// ---------- tests ----------
function testPage(ctx, key) {
  const { loc, L } = ctx; const T = L.tests[key]; const U = L.tests.ui; const t = TESTS[key];
  const items = [['Amoria', urls.home(loc)], [L.cats[key][0], urls.test(loc, key)]];
  const qs = key === 'love' ? L.loveQ : T.q;
  const body = `<section class="page-head wrap test-head">${crumbs(items)}<div class="th-grid"><div><h1>${esc(L.cats[key][0])}</h1><p class="lead">${esc(T.lead)}</p><p class="meta">${esc(fill(L.common.questions, { n: t.q }))} · ${esc(fill(L.common.min, { n: 2 }))} · ${esc(L.common.free)}</p></div><span class="th-art">${ART[key]}</span></div></section>
<section class="wrap quiz" data-test="${key}" data-kind="${t.kind}">
  <div class="quiz-invite" hidden></div>
  <ol class="qlist">${qs.map((q, i) => key === 'love'
    ? `<li class="q" data-i="${i}"><p class="q-n">${esc(fill(L.common.step, { n: i + 1, total: t.q }))}</p><h2>${esc(U.profile)}</h2><div class="opts two">${q.map((o, j) => `<label class="opt"><input type="radio" name="q${i}" value="${j}"><span>${esc(o)}</span></label>`).join('')}</div></li>`
    : `<li class="q" data-i="${i}"><p class="q-n">${esc(fill(L.common.step, { n: i + 1, total: t.q }))}</p><h2>${esc(q[0])}</h2><div class="opts">${q[1].map((o, j) => `<label class="opt"><input type="radio" name="q${i}" value="${j}"><span>${esc(o)}</span></label>`).join('')}</div></li>`).join('')}</ol>
  <div class="quiz-bar"><div class="qb-track"><span class="qb-fill"></span></div><button class="btn ghost" type="button" data-prev>${esc(L.common.back)}</button><button class="btn wine" type="button" data-next>${esc(L.common.next)}</button></div>
  <div class="quiz-result" aria-live="polite" hidden></div>
</section>
<section class="wrap next-tests"><h2>${esc(L.compat.nextTitle)}</h2>${testLinks(ctx, key)}</section>`;
  const cfg = { t: { ui: U, test: T, cat: L.cats[key], langs: L.langs, loveQ: key === 'love' ? L.loveQ : null, report: { locked: U.locked }, compat: { levels: L.compat.levels } } };
  return shell(ctx, { title: `${L.cats[key][0]}: ${T.lead} — Amoria`, description: `${L.cats[key][1]} ${fill(L.common.questions, { n: t.q })}. ${L.home.catsLead}`.slice(0, 300), path: urls.test(loc, key), body, page: `test`, ld: [crumbLd(ctx, items)], cfg });
}

// ---------- secret match (and the 18+ intimacy deck) ----------
function secretPage(ctx, deck = 'all') {
  const { loc, L } = ctx; const S = L.secret; const adult = deck === 'intimacy';
  const h1 = adult ? L.cats.intimacy[0] : S.h1; const path = adult ? urls.intimacy(loc) : urls.secret(loc);
  const items = [['Amoria', urls.home(loc)], [h1, path]];
  const body = `<section class="page-head wrap secret-head">${crumbs(items)}<div class="sh-grid"><div><h1>${esc(h1)}${adult ? ` <span class="badge">${esc(L.common.adult)}</span>` : ''}</h1><p class="lead">${esc(adult ? L.cats.intimacy[1] : S.lead)}</p>
<ol class="steps dark">${S.how.map((x) => `<li>${esc(x)}</li>`).join('')}</ol><p class="meta">${esc(S.privacy)}</p></div>${img(adult ? 'intimacy' : 'secret', '', 'sh-img')}</div></section>
<section class="wrap secret" data-secret="${deck}"${adult ? ' data-adult' : ''}><noscript>${esc(S.error)}</noscript></section>${note(loc, adult ? 'intimacy' : 'secret')}`;
  const cfg = { t: { secret: S, wishes: L.wishes, report: { more: S.more } }, deck, free: FREE_WISHES, total: WISHES };
  return shell(ctx, { title: adult ? `${L.cats.intimacy[0]} 18+ — ${S.title}` : S.title, description: adult ? `${L.cats.intimacy[1]} ${S.description}`.slice(0, 200) : S.description, path, body, page: 'secret', ld: [crumbLd(ctx, items)], cfg });
}

// ---------- zodiac ----------
function signsHub(ctx) {
  const { loc, L } = ctx; const Z = L.signs;
  const items = [['Amoria', urls.home(loc)], [Z.h1, urls.signs(loc)]];
  const grid = `<div class="zgrid-wrap"><table class="zgrid"><thead><tr><th></th>${L.sign.map((s, i) => `<th scope="col" title="${esc(s[0])}"><span class="gl">${GLYPH[i]}</span></th>`).join('')}</tr></thead><tbody>${L.sign.map((a, i) => `<tr><th scope="row"><span class="gl">${GLYPH[i]}</span> ${esc(a[0])}</th>${L.sign.map((b, j) => { const p = zodiacPair(i, j).score; return `<td><a href="${urls.pair(loc, i, j)}" style="--v:${p}" title="${esc(a[0])} + ${esc(b[0])}: ${p}%">${p}</a></td>`; }).join('')}</tr>`).join('')}</tbody></table></div>`;
  const body = `<section class="page-head wrap">${crumbs(items)}<h1>${esc(Z.h1)}</h1><p class="lead">${esc(Z.lead)}</p></section>
<section class="wrap zpick" data-zpick><label><span>${esc(Z.yours)}</span><select name="a">${L.sign.map((s, i) => `<option value="${i}">${esc(s[0])}</option>`).join('')}</select></label><span class="amp" aria-hidden="true">${HEART}</span><label><span>${esc(Z.theirs)}</span><select name="b">${L.sign.map((s, i) => `<option value="${i}"${i === 4 ? ' selected' : ''}>${esc(s[0])}</option>`).join('')}</select></label><a class="btn wine" href="${urls.pair(loc, 0, 4)}" data-zgo>${esc(L.common.go)}${ARROW}</a></section>
<section class="wrap"><ul class="sign-row big">${L.sign.map((s, i) => `<li><a href="${urls.sign(loc, i)}" class="el-${signElement(i)}"><span class="gl" aria-hidden="true">${GLYPH[i]}</span><b>${esc(s[0])}</b><small>${esc(s[1])}</small></a></li>`).join('')}</ul></section>
<section class="wrap">${grid}</section>
<section class="wrap"><p class="more-links"><a href="${urls.chinese(loc)}">${esc(Z.chineseTitle)}${ARROW}</a></p></section>`;
  return shell(ctx, { title: Z.title, description: Z.description, path: urls.signs(loc), body, page: 'signs', ld: [crumbLd(ctx, items)], cfg: { pairs: SIGN_SLUGS, base: `/${loc}/zodiac/` } });
}
const FRIEND = { fire: 'air', air: 'fire', earth: 'water', water: 'earth' }; // the element with the highest base in CHEM
/** Texts and answers of one sign; the numbers come from zodiacPair. */
export function signDeep(ctx, i) {
  const { loc, L } = ctx, D = DEEP[loc]; if (!D) return { html: '', faq: [] };
  const all = L.sign.map((b, j) => ({ j, n: b[0], p: zodiacPair(i, j).score })), by = all.filter((x) => x.j !== i).sort((x, y) => y.p - x.p), three = (a) => `${a[0].n}, ${a[1].n} ${D.and} ${a[2].n}`, low = [...by].reverse(), e = signElement(i), v = { a: L.sign[i][0], d: L.sign[i][1], e: D.group[e], f: D.group[FRIEND[e]] };
  const faq = [['best', { ...v, x: three(by), n: by[0].p }], ['hard', { ...v, x: three(low), n: low[0].p }], ['same', { ...v, n: all[i].p }], ['edge', v]].map(([k, o]) => D.q[k].map((t) => fill(t, o)));
  return { faq, html: `<section class="wrap sg4">${D.sign[i].map((t, k) => `<div><h2>${esc(D.h[k])}</h2><p>${esc(t)}</p></div>`).join('')}</section>`, tail: `<section class="wrap note-x"><h2>${esc(D.whyH)}</h2><div><p>${esc(D.why)}</p></div></section><section class="wrap faq sgq"><h2>${esc(D.faqH)}</h2>${faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</section>` };
}
function signPage(ctx, i) {
  const X = signDeep(ctx, i);
  const { loc, L } = ctx; const Z = L.signs; const s = L.sign[i];
  const items = [['Amoria', urls.home(loc)], [Z.h1, urls.signs(loc)], [s[0], urls.sign(loc, i)]];
  const list = L.sign.map((b, j) => ({ j, b, p: zodiacPair(i, j).score })).sort((x, y) => y.p - x.p);
  const body = `<section class="page-head wrap sign-head el-${signElement(i)}">${crumbs(items)}<div class="sg"><span class="gl huge" aria-hidden="true">${GLYPH[i]}</span><div><h1>${esc(s[0])}</h1><p class="lead">${esc(fill(Z.brings, { a: s[0], x: s[2] }))}</p><p class="meta">${esc(Z.signDates)}: ${esc(s[1])} · ${esc(Z.element)}: ${esc(L.element[signElement(i)])}</p></div></div></section>
${X.html}
<section class="wrap"><h2 class="h2s">${esc(fill(Z.all, { a: s[0] }))}</h2><ul class="pair-list">${list.map(({ j, b, p }) => `<li><a href="${urls.pair(loc, i, j)}"><span class="gl" aria-hidden="true">${GLYPH[j]}</span><b>${esc(b[0])}</b><span class="bar"><i style="width:${p}%"></i></span><strong>${p}%</strong></a></li>`).join('')}</ul></section>
${X.tail || ''}
${checkBlock(ctx)}`;
  return shell(ctx, { title: `${fill(Z.all, { a: s[0] })} — Amoria`, description: `${fill(Z.brings, { a: s[0], x: s[2] })} ${Z.description}`.slice(0, 300), path: urls.sign(loc, i), body, page: 'signs', ld: [crumbLd(ctx, items), ...(X.faq.length ? [faqLd(X.faq)] : [])], cfg: { t: compatStrings(L) } });
}
function pairPage(ctx, a, b) {
  const { loc, L } = ctx; const Z = L.signs; const A = L.sign[a], B = L.sign[b]; const r = zodiacPair(a, b);
  const title = fill(Z.pairTitle, { a: A[0], b: B[0] });
  const items = [['Amoria', urls.home(loc)], [Z.h1, urls.signs(loc)], [`${A[0]} + ${B[0]}`, urls.pair(loc, a, b)]];
  const tip = L.tips[(a * 7 + b * 3) % L.tips.length];
  const others = L.sign.map((x, j) => j).filter((j) => j !== b).slice(0, 11);
  const body = `<section class="page-head wrap">${crumbs(items)}<div class="pair-hero"><div><p class="glyph-duo" aria-hidden="true"><span class="el-${signElement(a)}">${GLYPH[a]}</span>${HEART}<span class="el-${signElement(b)}">${GLYPH[b]}</span></p><h1>${esc(title)}</h1><p class="lead">${esc(L.chem[r.chem])}</p></div>${bond(r.score, { a: A[0], b: B[0], size: 'm' })}</div></section>
<section class="wrap pair-text">
  <article><h2>${esc(L.element[signElement(a)])} + ${esc(L.element[signElement(b)])}</h2><p>${esc(L.aspect[r.aspect])}</p><p>${esc(fill(Z.brings, { a: A[0], x: A[2] }))} ${esc(fill(Z.brings, { a: B[0], x: B[2] }))}</p><p>${esc(fill(Z.argues, { x: `${A[3]} / ${B[3]}` }))}</p></article>
  <aside class="tip"><b>${esc(Z.tip)}</b><p>${esc(tip)}</p><a class="btn wine" href="${urls.test(loc, 'goals')}">${esc(L.cats.goals[0])}${ARROW}</a></aside>
</section>
<section class="wrap"><h2 class="h2s">${esc(Z.other)}</h2><ul class="pair-list compact">${others.map((j) => { const p = zodiacPair(a, j).score; return `<li><a href="${urls.pair(loc, a, j)}"><span class="gl" aria-hidden="true">${GLYPH[a]}${GLYPH[j]}</span><b>${esc(A[0])} + ${esc(L.sign[j][0])}</b><strong>${p}%</strong></a></li>`; }).join('')}</ul></section>
<section class="wrap next-tests"><h2>${esc(L.compat.nextTitle)}</h2>${testLinks(ctx)}</section>`;
  return shell(ctx, { title: `${title} — Amoria`, description: fill(Z.pairDesc, { a: A[0], b: B[0], n: r.score }), path: urls.pair(loc, a, b), body, page: 'signs', ld: [crumbLd(ctx, items)] });
}
function chineseHub(ctx) {
  const { loc, L } = ctx; const Z = L.signs;
  const items = [['Amoria', urls.home(loc)], [Z.h1, urls.signs(loc)], [Z.chineseTitle, urls.chinese(loc)]];
  const body = `<section class="page-head wrap">${crumbs(items)}<h1>${esc(Z.chineseTitle)}</h1><p class="lead">${esc(Z.chineseLead)}</p></section>
<section class="wrap"><div class="animal-grid">${L.animal.map((n, i) => `<div class="animal"><b>${esc(n)}</b><ul>${L.animal.map((m, j) => j < i ? '' : `<li><a href="${urls.cpair(loc, i, j)}">${esc(m)} <span>${chinesePair(i, j).score}%</span></a></li>`).join('')}</ul></div>`).join('')}</div></section>
${checkBlock(ctx)}`;
  return shell(ctx, { title: `${Z.chineseTitle}: ${Z.chineseLead} — Amoria`, description: `${Z.chineseLead} ${Z.description}`.slice(0, 300), path: urls.chinese(loc), body, page: 'signs', ld: [crumbLd(ctx, items)], cfg: { t: compatStrings(L) } });
}
function cpairPage(ctx, a, b) {
  const { loc, L } = ctx; const Z = L.signs; const r = chinesePair(a, b); const A = L.animal[a], B = L.animal[b];
  const title = fill(Z.animalPairTitle, { a: A, b: B });
  const E = X[loc]; const who = E && [...new Set([a, b])].map((i) => { const t = E.animal[ANIMALS[i]]; return `<div class="who"><h2>${esc(L.animal[i])}</h2><p>${esc(t[0])}</p><p><b>${esc(E.inLove)}.</b> ${esc(t[1])} ${esc(t[2])}</p><p class="meta">${esc(E.years)}: ${yearsOf(i)}</p></div>`; }).join('');
  const more = E ? `<section class="wrap duo-x">${who}<div class="who"><h2>${esc(E.together)}</h2><p>${esc(E.rel[r.rel][0])}</p></div><div class="who"><h2>${esc(E.ask)}</h2><ul>${E.rel[r.rel][1].map((q) => `<li>${esc(q)}</li>`).join('')}</ul></div></section><section class="wrap note-x"><h2>${esc(E.whyT)}</h2><div><p>${esc(E.why)}</p><p>${esc(E.yearsNote)}</p></div></section>` : '';
  const items = [['Amoria', urls.home(loc)], [Z.chineseTitle, urls.chinese(loc)], [`${A} + ${B}`, urls.cpair(loc, a, b)]];
  const body = `<section class="page-head wrap">${crumbs(items)}<div class="pair-hero"><div><h1>${esc(title)}</h1><p class="lead">${esc(L.chineseRel[r.rel])}</p></div>${bond(r.score, { a: A, b: B, size: 'm' })}</div></section>
${more}<section class="wrap pair-text"><article><h2>${esc(Z.tip)}</h2><p>${esc(L.tips[(a * 5 + b) % L.tips.length])}</p></article><aside class="tip"><b>${esc(L.cats.zodiac[0])}</b><p>${esc(L.cats.zodiac[1])}</p><a class="btn wine" href="${urls.signs(loc)}">${esc(Z.h1)}${ARROW}</a></aside></section>
<section class="wrap"><h2 class="h2s">${esc(Z.other)}</h2><ul class="pair-list compact">${L.animal.map((m, j) => j === b ? '' : `<li><a href="${urls.cpair(loc, a, j)}"><b>${esc(A)} + ${esc(m)}</b><strong>${chinesePair(a, j).score}%</strong></a></li>`).join('')}</ul></section>`;
  return shell(ctx, { title: `${title} — Amoria`, description: fill(Z.animalPairDesc, { a: A, b: B, n: r.score }), path: urls.cpair(loc, a, b), body, page: 'signs', ld: [crumbLd(ctx, items)] });
}

// ---------- game, report, simple pages ----------
function gamePage(ctx) {
  const { loc, L } = ctx; const G = L.game;
  const items = [['Amoria', urls.home(loc)], [G.h1, urls.game(loc)]];
  const body = `<section class="page-head wrap game-head">${crumbs(items)}<div class="th-grid"><div><h1>${esc(G.h1)}</h1><p class="lead">${esc(G.lead)}</p></div>${img('game', '', 'gh-img')}</div></section>
<section class="wrap game" data-game><div class="g-stats">${['love', 'money', 'calm'].map((k) => `<div class="g-stat g-${k}"><span>${esc(G.stats[k])}</span><span class="g-bar"><i style="width:50%"></i></span></div>`).join('')}</div><div class="g-stage"><button class="btn wine big" type="button" data-gstart>${esc(G.start)}${ARROW}</button></div></section>${note(loc, 'game')}`;
  return shell(ctx, { title: G.title, description: G.description, path: urls.game(loc), body, page: 'game', ld: [crumbLd(ctx, items), { '@context': 'https://schema.org', '@type': 'VideoGame', name: G.h1, genre: 'Simulation', gamePlatform: 'Web browser', inLanguage: loc, isAccessibleForFree: true }], cfg: { t: { game: G }, scenes: SCENES } });
}
function reportPage(ctx) {
  const { loc, L } = ctx; const R = L.report;
  const items = [['Amoria', urls.home(loc)], [R.h1, urls.report(loc)]];
  const body = `<section class="page-head wrap report-head">${crumbs(items)}<div class="rh-grid"><div><h1>${esc(R.h1)}</h1><p class="lead">${esc(R.lead)}</p>
<div class="buy" data-buy><p class="price big">${esc(price(loc))}</p><p class="meta">${esc(R.once)}</p><div class="buy-btns" data-buy-btns></div><p class="buy-off" data-buy-off${PAY.on ? ' hidden' : ''}>${esc(R.off)}</p>
<form class="keyform" data-keyform><label><span>${esc(R.key)}</span><input name="key" placeholder="${esc(R.keyPh)}" autocomplete="off"></label><button class="btn ghost" type="submit">OK</button><p class="key-msg" aria-live="polite"></p></form></div></div>${img('report', '', 'rh-img')}</div></section>
<section class="wrap report-inside"><h2>${esc(R.inside)}</h2><ol class="inside">${R.items.map((x) => `<li>${esc(x)}</li>`).join('')}</ol></section>
<section class="wrap report-view" data-report hidden></section>
<section class="wrap report-cards"><h2>${esc(R.cards)}</h2><p class="lead">${esc(R.cardsLead)}</p><ul class="convo">${R.cardList.slice(0, 3).map((x) => `<li>${esc(x)}</li>`).join('')}<li class="locked">+ ${R.cardList.length - 3}</li></ul></section>
<section class="wrap fine"><p>${esc(R.refund)}</p></section>`;
  const cfg = { t: { report: R, cats: L.cats, tests: Object.fromEntries(TEST_KEYS.map((k) => [k, { t: L.tests[k].t, verdict: L.tests[k].verdict || null }])), ui: L.tests.ui, langs: L.langs } };
  return shell(ctx, { title: R.title, description: R.description, path: urls.report(loc), body, page: 'report', ld: [crumbLd(ctx, items), { '@context': 'https://schema.org', '@type': 'Product', name: R.h1, description: R.description, offers: { '@type': 'Offer', price: String(PLANS.report.usd), priceCurrency: 'USD', availability: PAY.on ? 'https://schema.org/InStock' : 'https://schema.org/PreOrder' } }], cfg });
}
function simplePage(ctx, p) {
  const { loc, L } = ctx; const [h, ...paras] = L.pages[p];
  const body = `<section class="page-head wrap narrow">${crumbs([['Amoria', urls.home(loc)], [h, urls.page(loc, p)]])}<h1>${esc(h)}</h1></section><section class="wrap narrow prose">${paras.map((x) => `<p>${esc(x)}</p>`).join('')}${p === 'terms' && PAY.on ? `<p>${esc(L.report.seller)}: ${esc(PAY.seller || '')}</p>` : ''}</section>`;
  return shell(ctx, { title: `${h} — Amoria`, description: paras[0].slice(0, 160), path: urls.page(loc, p), body, page: 'simple' });
}
export function notFound(ctx) {
  const { loc, L } = ctx; const [h, t, b] = L.nf;
  return shell(ctx, { title: `${h} — Amoria`, description: t, path: `/${loc}/404/`, body: `<section class="wrap nf"><p class="nf-code">404</p><h1>${esc(h)}</h1><p class="lead">${esc(t)}</p><a class="btn wine" href="${urls.home(loc)}">${esc(b)}</a></section>`, robots: 'noindex', page: 'nf' });
}

// ---------- routes ----------
const pairs = (n) => { const out = []; for (let a = 0; a < n; a++) for (let b = a; b < n; b++) out.push([a, b]); return out; };
const pageUrls = (l) => [urls.home(l), urls.compat(l), ...TEST_KEYS.map((k) => urls.test(l, k)), urls.intimacy(l), urls.secret(l), urls.signs(l), ...SIGN_SLUGS.map((_, i) => urls.sign(l, i)), ...pairs(12).map(([a, b]) => urls.pair(l, a, b)), urls.chinese(l), ...pairs(12).map(([a, b]) => urls.cpair(l, a, b)), urls.game(l), urls.report(l), ...PAGES.map((p) => urls.page(l, p))];
export async function route(ctx, path) {
  const rest = path.replace(`/${ctx.loc}/`, '').replace(/\/$/, '');
  if (rest === '') return { html: home(ctx) };
  if (rest === 'compatibility') return { html: compatPage(ctx) };
  if (rest === 'intimacy') return { html: secretPage(ctx, 'intimacy') };
  if (rest === 'secret-match') return { html: secretPage(ctx) };
  if (rest === 'zodiac') return { html: signsHub(ctx) };
  if (rest === 'chinese-zodiac') return { html: chineseHub(ctx) };
  if (rest === 'ten-years-together') return { html: gamePage(ctx) };
  if (rest === 'full-report') return { html: reportPage(ctx) };
  if (PAGES.includes(rest)) return { html: simplePage(ctx, rest) };
  let m = rest.match(/^test\/([a-z]+)$/); if (m && TESTS[m[1]]) return { html: testPage(ctx, m[1]) };
  m = rest.match(/^zodiac\/([a-z]+)-([a-z]+)$/); if (m && SIGN_SLUGS.includes(m[1]) && SIGN_SLUGS.includes(m[2])) { const a = SIGN_SLUGS.indexOf(m[1]), b = SIGN_SLUGS.indexOf(m[2]); if (a <= b) return { html: pairPage(ctx, a, b) }; }
  m = rest.match(/^zodiac\/([a-z]+)$/); if (m && SIGN_SLUGS.includes(m[1])) return { html: signPage(ctx, SIGN_SLUGS.indexOf(m[1])) };
  m = rest.match(/^chinese-zodiac\/([a-z]+)-([a-z]+)$/); if (m && ANIMALS.includes(m[1]) && ANIMALS.includes(m[2])) { const a = ANIMALS.indexOf(m[1]), b = ANIMALS.indexOf(m[2]); if (a <= b) return { html: cpairPage(ctx, a, b) }; }
  return { status: 404, html: notFound(ctx) };
}
export function staticPaths(_d, locales) { return locales.flatMap(pageUrls); }
export const searchIndex = () => [];
export function sitemapFiles(origin, locales) {
  const files = { 'sitemap.xml': `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${locales.map((l) => `<sitemap><loc>${origin}/sitemaps/${l}.xml</loc></sitemap>`).join('')}</sitemapindex>\n` };
  for (const l of locales) files[`sitemaps/${l}.xml`] = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pageUrls(l).map((u) => `<url><loc>${origin}${u}</loc></url>`).join('\n')}\n</urlset>\n`;
  return files;
}
export function llmsTxt(origin, locales) {
  return `# Amoria\n\n> Couple compatibility: zodiac, names, numerology, Chinese year, tests for two (love languages, values, money, home life, emotional closeness, goals and conflicts), an 18+ secret match and a marriage simulator game. ${locales.length} languages.\n\n## Main pages\n\n- [Home](${origin}/en/)\n- [Compatibility of two people](${origin}/en/compatibility/)\n- [Zodiac compatibility, 78 pairs](${origin}/en/zodiac/)\n- [Chinese zodiac compatibility](${origin}/en/chinese-zodiac/)\n- [Love languages test for two](${origin}/en/test/love/)\n- [Secret match](${origin}/en/secret-match/)\n- [Ten years together game](${origin}/en/ten-years-together/)\n\n## Full list\n\n- [Sitemap](${origin}/sitemap.xml)\n`;
}
const IMG = new URL('./brand/img/', import.meta.url);
export const extraFiles = () => {
  const out = {}; for (const f of ['og.jpg']) { try { out[f] = readFileSync(new URL(`./brand/${f}`, import.meta.url)); } catch { /* optional */ } }
  const walk = (u, pre) => { try { for (const f of readdirSync(u, { withFileTypes: true })) { if (f.isDirectory()) walk(new URL(`${f.name}/`, u), `${pre}${f.name}/`); else if (f.name.endsWith('.webp')) out[`img/${pre}${f.name}`] = readFileSync(new URL(f.name, u)); } } catch { /* no images yet */ } };
  walk(new URL('v2/', IMG), 'v2/'); return out;
};
