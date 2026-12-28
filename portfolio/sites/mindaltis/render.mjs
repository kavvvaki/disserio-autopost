// Mindaltis: fourteen short games, a check-up, a daily set and a two-player duel. Everything personal stays in the browser.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import CFG from './site.config.mjs';
import { siteAds } from '../../tools/siteads.mjs';
import { adNote } from '../../tools/adtext.mjs';
import { fitTitle, fitText } from '../../tools/fit.mjs';
import { GAMES, SKILLS, CHECKUP, skillOf } from './engine/games.mjs';
import { PICTURES, make } from './engine/items.mjs';
import { shown } from './engine/show.mjs';
import { PAY, PLUS } from './pay/plans.mjs';
import { SELLER, SELLER_KZ } from '../mechanica/pay/plans.mjs';
import { KASPI, TEXT as KTEXT } from '../mechanica/pay/kaspi.mjs';
import { TAX } from '../mechanica/pay/tax.mjs';
import { PAY_DATA, KASPI_DATA, PADDLE_PRIVACY } from '../mechanica/pay/privacy.mjs';
import { paidCheck, gated } from '../mechanica/pay/noads.mjs';
import { grow } from './next/grow.mjs';
import { NEXT, sample, LAND, wordsOf } from './engine/next.mjs';
import EN0 from './i18n/en.mjs';

export const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const json = (o) => JSON.stringify(o).replace(/</g, '\\u003c');
export const NATIVE = { en: 'English', ru: 'Русский', de: 'Deutsch', es: 'Español', fr: 'Français', it: 'Italiano', pt: 'Português', nl: 'Nederlands', pl: 'Polski', tr: 'Türkçe', uk: 'Українська', id: 'Bahasa Indonesia', vi: 'Tiếng Việt', kk: 'Қазақша', zh: '简体中文', ja: '日本語', ko: '한국어', ar: 'العربية', hi: 'हिन्दी', th: 'ไทย', cs: 'Čeština', sv: 'Svenska', he: 'עברית', fa: 'فارسی', ro: 'Română', hu: 'Magyar', el: 'Ελληνικά', fi: 'Suomi', da: 'Dansk', nb: 'Norsk bokmål', sk: 'Slovenčina', hr: 'Hrvatski', sr: 'Српски', bg: 'Български', ms: 'Bahasa Melayu', lt: 'Lietuvių', lv: 'Latviešu', et: 'Eesti', bn: 'বাংলা', sw: 'Kiswahili' };
const RTL = new Set(['ar', 'he', 'fa']), CYR = new Set(['ru', 'uk', 'bg', 'sr', 'kk']);
// The second set of tests is translated on its own: a language that has the file gets the new tests and the new first screen.
const MORE = Object.fromEntries(await Promise.all(readdirSync(new URL('./more/i18n/', import.meta.url)).filter((f) => /^[a-z]{2}\.mjs$/.test(f)).map(async (f) => [f.slice(0, 2), (await import(`./more/i18n/${f}`)).default])));
const join = (a, b) => (b === undefined ? a : a && b && typeof a === 'object' && typeof b === 'object' && !Array.isArray(b) ? Object.fromEntries([...new Set([...Object.keys(a), ...Object.keys(b)])].map((k) => [k, k in b ? join(a[k], b[k]) : a[k]])) : b);
// The third set needs the second one: its texts are short lines, the pages are built from them.
const THIRD = Object.fromEntries(await Promise.all(readdirSync(new URL('./next/i18n/', import.meta.url)).filter((f) => /^[a-z]{2}\.mjs$/.test(f) && MORE[f.slice(0, 2)]).map(async (f) => [f.slice(0, 2), grow((await import(`./next/i18n/${f}`)).default, GAMES.length, MORE[f.slice(0, 2)].home.ways.games[0])])));
const NEW = [...Object.keys(MORE.en.games), 'plus'], shows = (l, p) => (Object.hasOwn(NEXT, p) ? !!THIRD[l] : !!MORE[l] || !NEW.includes(p)), gamesOf = (l) => GAMES.filter((g) => shows(l, g)), EN = join(join(EN0, MORE.en), THIRD.en), whole = (ctx) => ({ ...ctx, L: join(join(ctx.L, MORE[ctx.loc]), THIRD[ctx.loc]) });
// The best known tests of every group open the list.
const TOP = ['iq', 'marathon', 'flags', 'times', 'pairs', 'speed', 'odd', 'dial', 'code', 'hue', 'percent', 'mirror', 'tangle', 'money', 'digits', 'gears'], ordered = (l) => (THIRD[l] ? [...TOP, ...gamesOf(l).filter((g) => !TOP.includes(g))] : gamesOf(l)), groups = (l) => Object.keys(SKILLS).filter((s) => SKILLS[s].some((g) => shows(l, g)));
const example = (g) => sample(g) || (['europe', 'asia', 'africa', 'america'].includes(g) || ['flags', 'ensign'].includes(g) ? `<div class="flags">${({ europe: LAND[150], asia: LAND[142], africa: LAND['002'], america: LAND['019'] }[g] || ['JP', 'BR', 'CA', 'KE', 'GR', 'NP']).filter((c) => !['MC', 'AF', 'BO', 'BZ'].includes(c)).filter((_, i, a) => a.length < 7 || i % Math.floor(a.length / 6) === 2 % Math.floor(a.length / 6)).slice(0, 6).map((c) => `<img src="/img/f/${c.toLowerCase()}.svg" width="320" height="240" alt="" loading="lazy">`).join('')}</div>` : '');
// Plus is sold in a language only when its visitors have a way to pay; until then everything is open to them.
const sells = (ctx) => { const P = ctx.pay || PAY; return !!(P.on && MORE[ctx.loc] && (P.ways.card || (P.ways.kaspi && KTEXT[ctx.loc]))); };
const FOOT = ['about', 'privacy', 'terms', 'contact'], SUB = (l) => [...gamesOf(l), ...(MORE[l] ? ['plus'] : []), 'checkup', 'today', 'duo', 'report', 'how', ...FOOT];
export const urls = { home: (l) => `/${l}/`, page: (l, p) => `/${l}/${p}/` };
export const SOURCES = [
  ['Carpenter, Just, Shell. What one intelligence test measures (1990)', '10.1037/0033-295X.97.3.404'], ['Simons et al. Do “Brain-Training” Programs Work? (2016)', '10.1177/1529100616661983'], ['Shepard, Metzler. Mental Rotation of Three-Dimensional Objects (1971)', '10.1126/science.171.3972.701'], ['Woods et al. Factors influencing the latency of simple reaction time (2015)', '10.3389/fnhum.2015.00131'], ['Kessels et al. The Corsi Block-Tapping Task: Standardization and Normative Data (2000)', '10.1207/S15324826AN0704_8'], ['Cowan. The magical number 4 in short-term memory (2001)', '10.1017/s0140525x01003922'], ['MacLeod. Half a century of research on the Stroop effect (1991)', '10.1037/0033-2909.109.2.163'], ['Inoue, Matsuzawa. Working memory of numerals in chimpanzees (2007)', '10.1016/j.cub.2007.10.027']];
const SRC = { logic: 0, space: 2, speed: 3, memory: 4, digits: 5, stroop: 6, order: 7 };
const src = (i) => `<a href="https://doi.org/${SOURCES[i][1]}" rel="noopener" lang="en" dir="ltr">${esc(SOURCES[i][0])}</a>`;
const MARK = '<svg viewBox="0 0 40 40" width="38" height="38" aria-hidden="true"><rect x="3" y="21" width="34" height="15" rx="6" fill="#15172e"/><path d="M8 22c0-9 5-14 12-14s12 5 12 14z" fill="#ff4a26"/><path d="M13 17c.6-2.600 2.200-4 4.200-4.600" fill="none" stroke="#fff" stroke-width="2.200" stroke-linecap="round" opacity=".85"/></svg>';
const ARW = '<svg class="arw" viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><path d="M3 10h13M11 5l5 5-5 5" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const pic = (n, w = 900, lazy = true) => `<img src="/img/${n}.webp" width="${w}" height="${w}" alt=""${lazy ? ' loading="lazy" decoding="async"' : ''}>`;
const cfgOf = (ctx) => { const { loc, L } = ctx; return { loc, nf: loc, names: Object.fromEntries(gamesOf(loc).map((g) => [g, L.games[g].name])), metas: Object.fromEntries(gamesOf(loc).map((g) => [g, L.games[g].meta])), skills: L.skills, urls: Object.fromEntries([...gamesOf(loc), 'checkup', 'today', 'duo', 'report'].map((g) => [g, urls.page(loc, g)])), home: urls.home(loc), ...(L.aw ? { aw: L.aw } : {}), play: L.play, ask: L.ask, res: L.res, ...(L.plus ? { plus: { ...(ctx.pay || PAY), on: sells(ctx), url: urls.page(loc, 'plus'), more: L.plus.more } } : {}) }; };

const page0 = (path) => path.split('/')[2];
function shell(ctx, { title: full, description: long, path, f, body, ld = [], page = '', script, cfg, robots }) {
  const { loc, L, origin, assets } = ctx, N = L.nav, title = fitTitle(full, 'Mindaltis'), description = fitText(long), alts = f ? ctx.locales.filter((l) => shows(l, page0(path))).map((l) => [l, f(l)]) : null;
  const link = alts ? alts.map(([l, p]) => `<link rel="alternate" hreflang="${l}" href="${origin}${p}">`).join('') + `<link rel="alternate" hreflang="x-default" href="${origin}${f('en')}">` : '';
  const langs = ctx.locales.map((l) => alts?.find((x) => x[0] === l) || [l, urls.home(l)]).map(([l, p]) => `<a href="${p}" hreflang="${l}" lang="${l}"${l === loc ? ' aria-current="true"' : ''}>${NATIVE[l]}</a>`).join('');
  const a = (p, u = urls.page(loc, p)) => `<a href="${u}"${path === u || (p === 'games' && path !== urls.page(loc, 'iq') && GAMES.some((t) => path === urls.page(loc, t))) ? ' aria-current="page"' : ''}>${esc(N[p])}</a>`, main = a('games', `${urls.home(loc)}#games`) + (L.iq ? a('iq') : '') + a('checkup') + a('today') + a('duo') + a('report') + (L.plus ? a('plus') : '');
  return `<!doctype html>
<html lang="${loc}" dir="${RTL.has(loc) ? 'rtl' : 'ltr'}">
<head>
<meta charset="utf-8"><meta name="yandex-verification" content="455663ab5b0a2ae9"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)}</title><meta name="description" content="${esc(description)}"><meta name="robots" content="${robots || 'index,follow,max-image-preview:large'}">
<link rel="canonical" href="${origin}${path}">${link}
<meta property="og:type" content="website"><meta property="og:site_name" content="Mindaltis"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${origin}${path}"><meta property="og:image" content="${origin}/og.png"><meta property="og:locale" content="${loc}"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#e6e9f4"><link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/img/icon-180.png"><link rel="manifest" href="/img/app.webmanifest"><link rel="preload" href="/assets/fonts/onest-${CYR.has(loc) ? 'cyrillic' : 'latin'}.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${assets['site.css']}">${L.plus ? paidCheck : ''}
${ld.map((j) => `<script type="application/ld+json">${json(j)}</script>`).join('')}
</head>
<body class="p-${page}"><a class="skip" href="#main">${esc(N.skip)}</a>
<header class="top"><a class="logo" href="${urls.home(loc)}">${MARK}<b>Mindaltis</b></a><nav class="nav">${main}</nav>
<details class="drop lang"><summary><span class="vh">${esc(N.lang)}: </span>${NATIVE[loc]}</summary><div class="pop" role="group" aria-label="${esc(N.lang)}">${langs}</div></details>
<details class="drop menu"><summary><span class="vh">${esc(N.menu)}</span><i></i></summary><div class="pop">${main}${a('how')}${FOOT.map((p) => a(p)).join('')}</div></details></header>
<main id="main">${body}</main>${page === 'plus' ? '' : L.plus ? gated(siteAds(CFG, loc, path)) : siteAds(CFG, loc, path)}
<footer><div><a class="logo" href="${urls.home(loc)}">${MARK}<b>Mindaltis</b></a><p>${esc(N.foot)}</p></div><nav>${main}</nav><nav>${a('how')}${FOOT.map((p) => a(p)).join('')}</nav></footer>
${cfg ? `<script type="application/json" id="mx-config">${json(cfg)}</script>` : ''}${script ? `<script type="module" src="${assets[script]}"></script>` : ''}
<script>(function(){var d=document,p=d.documentElement.lang,A={no:'nb',nn:'nb',iw:'he',in:'id'},c=/(?:^|; )lang=([a-z]+)/.exec(d.cookie),save=function(l){d.cookie='lang='+l+';path=/;max-age=31536000;SameSite=Lax'};d.querySelectorAll('.lang .pop a').forEach(function(a){a.addEventListener('click',function(){save(a.lang)})});if(c||navigator.webdriver)return;var w=String((navigator.languages||[navigator.language])[0]).toLowerCase().split('-')[0];w=A[w]||w;if(w===p)return;var a=d.querySelector('.lang .pop a[lang="'+w+'"]');if(!a)return;var b=d.createElement('p');b.className='hint';b.lang=w;var g=a.cloneNode(true);g.addEventListener('click',function(){save(w)});var x=d.createElement('button');x.type='button';x.textContent='✕';x.setAttribute('aria-label',p);x.onclick=function(){save(p);b.remove()};b.append(g,x);d.querySelector('.top').after(b)})();addEventListener('click',function(e){document.querySelectorAll('details.drop[open]').forEach(function(d){if(!d.contains(e.target)||e.target.closest('a'))d.open=false})})</script>
</body></html>`;
}
const crumbs = (ctx, h, path) => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [['Mindaltis', urls.home(ctx.loc)], [h, path]].map(([n, u], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: ctx.origin + u })) });
const faqLd = (loc, qa) => ({ '@context': 'https://schema.org', '@type': 'FAQPage', inLanguage: loc, mainEntity: qa.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) });
const org = (origin) => ({ '@type': 'Organization', name: 'Mindaltis', url: `${origin}/`, logo: `${origin}/img/icon-512.png`, email: 'info@soavtor.org' });
const faq = (qa) => qa.map(([q, a]) => `<details class="qa"><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('');
const tile = (ctx, g) => { const X = ctx.L.games[g]; return `<a class="tile s-${skillOf[g]}" data-s="${skillOf[g]}" data-g="${g}" href="${urls.page(ctx.loc, g)}">${pic(g)}<span class="t-m">${esc(X.meta)}</span><span class="t-b" hidden></span><h3>${esc(X.name)}</h3><p>${esc(X.card)}</p></a>`; };

function home(ctx) {
  const { loc, L } = ctx, H = L.home, u = (p) => urls.page(loc, p), way = (k, href, n) => `<a class="way w-${k}" href="${href}">${pic(n, 320, false)}<span><b>${esc(H.ways[k][0])}</b><small>${esc(H.ways[k][1])}</small></span>${ARW}</a>`;
  const body = `<section class="hero"><div class="say"><h1>${esc(H.h)}</h1><p class="lead">${esc(H.lead)}</p><nav class="ways">${L.iq ? way('iq', u('iq'), 'iq') + way('checkup', u('checkup'), 'm-rocket') : way('checkup', u('checkup'), 'm-rocket') + way('today', u('today'), 'm-star')}${way('games', '#games', 'm-gift')}</nav></div>
<div class="shotbox"><div class="scene" id="scene"><img src="/img/hero.webp" width="1920" height="1080" alt="" fetchpriority="high"><img class="lit" src="/img/hero-lit.webp" width="1920" height="1080" alt=""><button type="button" id="dome"><span class="vh">${esc(H.tryB)}</span></button><p id="tip" role="status">${esc(H.tryB)}</p></div></div></section>
<div class="w"><section class="sec" id="games"><div class="head"><div><h2>${esc(H.listH)}</h2><p class="lead">${esc(H.listT)}</p></div><div class="chips" role="group" aria-label="${esc(H.listH)}"><button type="button" aria-pressed="true" data-f="">${esc(H.all)}</button>${groups(loc).map((s) => `<button type="button" aria-pressed="false" data-f="${s}" class="s-${s}"><i></i>${esc(L.skills[s])}</button>`).join('')}</div></div>
${H.find ? `<p class="seek"><label><span class="vh">${esc(H.find)}</span><input type="search" id="q" placeholder="${esc(H.find)}" autocomplete="off"></label><button type="button" class="btn alt" id="luck">${esc(H.lucky)}</button></p><p id="none" role="status" hidden>${esc(H.none)}</p><noscript><style>.tiles-g.cut .tile{display:block!important}.seek,.more-b{display:none!important}</style></noscript>` : ''}<div class="tiles-g${H.find ? ' cut' : ''}">${ordered(loc).map((g) => tile(ctx, g)).join('')}<a class="tile plain" data-s="*" href="${u('duo')}">${pic('duo')}<h3>${esc(L.nav.duo)}</h3><p>${esc(H.duoT)}</p></a><a class="tile plain" data-s="*" href="${u('today')}">${pic('shelf')}<h3>${esc(L.nav.today)}</h3><p id="day-t">${esc(H.ways.today[1])}</p></a></div>${H.find ? `<p class="more-b"><button type="button" class="btn big" id="all">${esc(H.all2)}</button></p>` : ''}</section></div>
<section class="band ink"><div class="w split"><div><h2>${esc(H.friendH)}</h2><p>${esc(H.friendT)}</p><a class="btn" href="${u('schulte')}">${esc(H.friendGo)}${ARW}</a></div><div class="versus" aria-hidden="true"><div class="s-attention">${pic('schulte')}<b>${esc(H.friendA)}</b><strong>31,4</strong></div><i>:</i><div class="s-attention">${pic('schulte')}<b>${esc(H.friendB)}</b><strong>34,8</strong></div></div></div></section>
<div class="w"><section class="sec split shelf-s"><div class="shelf">${PICTURES.slice(0, 12).map((p, i) => `<span${i > 6 ? ' class="off"' : ''}>${pic(`m-${p}`, 320)}</span>`).join('')}</div><div><h2>${esc(H.dayH)}</h2><p>${esc(H.dayT)}</p><a class="btn" href="${u('today')}">${esc(H.dayGo)}${ARW}</a></div></section>
${L.plus ? `<section class="sec plus-b"><div><h2>Mindaltis Plus</h2><p>${esc(L.plus.lead)}</p></div><p class="cost"><b>${usd(loc, 'plus30')}</b><small>${esc(L.plus.plans.plus30)}</small></p><a class="btn" href="${u('plus')}">${esc(L.plus.get)}${ARW}</a></section>` : ''}
<section class="sec"><h2>${esc(H.trustH)}</h2><dl class="trio">${H.trust.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl></section>
<section class="sec narrow"><h2>${esc(H.faqH)}</h2>${faq(H.faq)}</section></div>`;
  return shell(ctx, { title: H.title, description: H.description, path: urls.home(loc), f: urls.home, body, page: 'home', script: 'home.js', cfg: { ...cfgOf(ctx), home: H },
    ld: [{ '@context': 'https://schema.org', '@type': 'WebApplication', name: 'Mindaltis', url: `${ctx.origin}${urls.home(loc)}`, description: H.description, inLanguage: loc, applicationCategory: 'GameApplication', operatingSystem: 'Any', isAccessibleForFree: true, image: `${ctx.origin}/og.png`, publisher: org(ctx.origin) }, { '@context': 'https://schema.org', '@type': 'ItemList', itemListElement: gamesOf(loc).map((g, i) => ({ '@type': 'ListItem', position: i + 1, name: L.games[g].name, url: ctx.origin + u(g) })) }, faqLd(loc, H.faq)] });
}
// One real task of every kind for the page of the big test.
const SAMPLES = (() => { const a = make('iq', 77), one = (k) => a.filter((q) => q.kind === k)[1]; return [['matrix', () => shown(one('matrix'))], ['over', () => shown(one('over'))], ['series', () => shown(one('series'))], ['turn', () => shown(one('turn'))], ['fold', () => shown(one('fold'))], ['cubes', () => shown(one('cubes'))], ['scales', () => shown(one('scales'))], ['gears', () => shown(one('gears'))]].map(([k, f]) => [k, f()]); })();
function gamePage(ctx, g) {
  const { loc, L } = ctx, X = L.games[g], P = L.play, R = L.res, s = skillOf[g], path = urls.page(loc, g), has = gamesOf(loc), same = SKILLS[s].filter((x) => x !== g && x !== 'iq' && has.includes(x)), at = SKILLS[s].indexOf(g), near = [...(L.iq && g !== 'iq' ? ['iq'] : []), ...same.slice(at % Math.max(1, same.length)), ...same, ...has.filter((x) => skillOf[x] !== s)].filter((x, i, a) => a.indexOf(x) === i).slice(0, 4), iq = g === 'iq';
  const body = `<section class="board s-${s}"><div class="w split"><div><p class="kind">${esc(L.skills[s])}<span>${esc(X.meta)}</span></p><h1>${esc(X.h)}</h1><p class="lead">${esc(X.lead)}</p><div id="came" hidden><b></b><p></p></div><p class="go"><button type="button" class="btn big" id="start">${esc(iq ? L.iq.full : P.start)}${ARW}</button>${iq ? `<button type="button" class="btn alt" id="short">${esc(L.iq.short)}</button>` : ''}<span id="rec"></span></p>${iq && sells(ctx) ? `<p id="need" hidden>${esc(L.plus.need)} <a href="${urls.page(loc, 'plus')}">${esc(L.plus.get)}</a></p>` : ''}<noscript><p>${esc(P.noscript)}</p></noscript></div>${pic(g, 900, false)}</div></section>
<div class="w"><section class="done" id="done" hidden aria-live="polite"></section>
${iq ? `<section class="sec"><h2>${esc(L.iq.kindsH)}</h2><ul class="kinds">${SAMPLES.map(([, h], i) => `<li>${h}<b>${esc(L.iq.kinds[i])}</b></li>`).join('')}</ul></section>` : ''}${L.example && Object.hasOwn(NEXT, g) && example(g) ? `<section class="sec"><h2>${esc(L.example)}</h2><div class="sample">${example(g)}</div></section>` : ''}<section class="sec duo2"><div><h2>${esc(P.rulesH)}</h2><ol class="rules">${X.rules.map((x) => `<li>${esc(x)}</li>`).join('')}</ol></div><div>${X.what.map((x) => `<p>${esc(x)}</p>`).join('')}${g in SRC ? `<p class="src">${src(SRC[g])}</p>` : ''}${faq(X.faq)}</div></section>
<section class="sec"><h2>${esc(L.nav.games)}</h2><div class="tiles-g">${near.map((k) => tile(ctx, k)).join('')}</div></section></div>`;
  return shell(ctx, { title: `${X.title} | Mindaltis`, description: X.description, path, f: (l) => urls.page(l, g), body, page: 'game', script: 'game.js', cfg: { ...cfgOf(ctx), game: g, ...((n) => (n ? { words: n } : {}))(NEXT[g] ? wordsOf(g, loc) : null), ...(iq ? { iq: L.iq } : {}) }, ld: [crumbs(ctx, X.name, path), { '@context': 'https://schema.org', '@type': 'Game', name: X.h, description: X.description, url: ctx.origin + path, image: `${ctx.origin}/img/${g}.webp`, inLanguage: loc, isAccessibleForFree: true, publisher: org(ctx.origin) }, faqLd(loc, X.faq)] });
}
function course(ctx, k) {
  const { loc, L } = ctx, X = L[k], path = urls.page(loc, k);
  const body = `<section class="board plain"><div class="w split"><div><h1>${esc(X.h)}</h1><p class="lead">${esc(X.lead)}</p><p class="go"><button type="button" class="btn big" id="start">${esc(X.start)}${ARW}</button><span id="rec"></span></p><p id="note" role="status"></p><noscript><p>${esc(L.play.noscript)}</p></noscript></div>${pic(k === 'today' ? 'shelf' : 'speed', 900, false)}</div></section>
<div class="w"><section class="done" id="done" hidden aria-live="polite"></section><section class="sec"><h2>${esc(X.listH)}</h2><ol class="plan" id="plan">${(k === 'checkup' ? CHECKUP : []).map((g) => `<li class="s-${skillOf[g]}">${pic(g)}<b>${esc(L.games[g].name)}</b><small>${esc(L.skills[skillOf[g]])}</small></li>`).join('')}</ol></section>
<section class="sec narrow">${k === 'checkup' ? `<ul class="tips">${X.tips.map((x) => `<li>${esc(x)}</li>`).join('')}</ul><p>${esc(X.note)}</p>` : `<h2>${esc(X.whyH)}</h2>${X.why.map((x) => `<p>${esc(x)}</p>`).join('')}`}</section></div>`;
  return shell(ctx, { title: `${X.title} | Mindaltis`, description: X.description, path, f: (l) => urls.page(l, k), body, page: 'course', script: 'course.js', cfg: { ...cfgOf(ctx), kind: k, X, C: L.checkup, toReport: L.nav.report }, ld: [crumbs(ctx, L.nav[k], path)] });
}
function duo(ctx) {
  const { loc, L } = ctx, X = L.duo, path = urls.page(loc, 'duo');
  const body = `<section class="board plain"><div class="w split"><div><h1>${esc(X.h)}</h1><p class="lead">${esc(X.lead)}</p><p class="go"><button type="button" class="btn big" id="start">${esc(X.start)}${ARW}</button></p><p>${esc(X.keys)}</p><noscript><p>${esc(L.play.noscript)}</p></noscript></div>${pic('duo', 900, false)}</div></section>
<div class="w"><section class="sec narrow"><h2>${esc(L.play.rulesH)}</h2><ol class="rules">${X.rules.map((x) => `<li>${esc(x)}</li>`).join('')}</ol></section></div>`;
  return shell(ctx, { title: `${X.title} | Mindaltis`, description: X.description, path, f: (l) => urls.page(l, 'duo'), body, page: 'duo', script: 'duo.js', cfg: { ...cfgOf(ctx), X }, ld: [crumbs(ctx, L.nav.duo, path)] });
}
function report(ctx) {
  const { loc, L } = ctx, R = L.rep, path = urls.page(loc, 'report');
  const body = `<div class="w rep"><section id="empty"><h1>${esc(R.emptyH)}</h1><p class="lead">${esc(R.emptyT)}</p><p class="go"><a class="btn big" href="${urls.page(loc, 'checkup')}">${esc(L.home.ways.checkup[0])}${ARW}</a><a class="btn alt" href="${urls.home(loc)}#games">${esc(L.home.ways.games[0])}</a></p></section><div id="mine" hidden></div>
${L.aw ? `<section class="sec"><h2>${esc(L.aw.h)}</h2><p id="aw-t"></p><ul class="medals" id="aw"></ul></section>` : ''}<section class="sec shelf-r"><h2>${esc(R.shelfH)}</h2><p id="shelf-t">${esc(R.shelfT.replace('{n}', '0'))}</p><div class="shelf all" id="shelf">${PICTURES.map((p) => `<span class="off">${pic(`m-${p}`, 320)}</span>`).join('')}</div></section>
<section class="sec narrow"><h2>${esc(R.dataH)}</h2><p>${esc(R.dataT)}</p><p class="go"><button type="button" class="btn alt" id="save">${esc(R.save)}</button><label class="btn alt">${esc(R.load)}<input type="file" id="load" accept=".json,application/json" class="vh"></label><button type="button" class="link" id="wipe">${esc(R.wipe)}</button></p><p id="note" role="status"></p></section></div>`;
  return shell(ctx, { title: `${R.title} | Mindaltis`, description: R.description, path, f: (l) => urls.page(l, 'report'), body, page: 'rep', script: 'progress.js', cfg: { ...cfgOf(ctx), rep: R, picT: L.checkup.pic, ...(L.iq ? { print: L.iq.print } : {}) }, ld: [crumbs(ctx, L.nav.report, path)] });
}
const LOC = (l) => `${l}-u-nu-latn`, usd = (l, k) => new Intl.NumberFormat(LOC(l), { style: 'currency', currency: 'USD', currencyDisplay: 'narrowSymbol' }).format(PLUS[k].usd), kzt = (l, k) => `${new Intl.NumberFormat(LOC(l)).format(PLUS[k].kzt)}\u00a0₸`;
function plus(ctx) {
  const { loc, L } = ctx, T = L.plus, P = ctx.pay || PAY, open = sells(ctx), K = open && P.ways.kaspi && KTEXT[loc], ids = Object.keys(PLUS), path = urls.page(loc, 'plus'), yes = (v) => `<td><i class="${v ? 'y' : 'n'}"></i><span class="vh">${esc(v ? T.yes : T.no)}</span></td>`;
  const card = (k) => `<b>${esc(T.plans[k])}</b><strong>${usd(loc, k)}</strong>${KTEXT[loc] ? `<span>${kzt(loc, k)}</span>` : ''}<small>${esc(T.planT[k])}</small>`;
  const kaspi = K ? `<div class="kaspi" id="kaspi" hidden><img src="/img/kaspi-qr.svg" width="200" height="200" alt="${esc(K.qr)}"><div><h2>${esc(K.h)}</h2><ol><li>${esc(K.s1)}</li><li>${esc(K.s2)} <b id="ksum"></b></li><li>${esc(K.s3)} <b id="kcode"></b> <button type="button" class="link" id="kcopy">${esc(K.copy)}</button></li><li>${esc(K.s4)}</li></ol><p class="go"><a class="btn alt" href="${KASPI}" target="_blank" rel="noopener">${esc(K.open)}</a><button type="button" class="btn" id="kpaid">${esc(K.paid)}</button></p></div></div>` : '';
  const buy = open ? `<fieldset class="plans"><legend class="vh">${esc(T.pay)}</legend>${ids.map((k, i) => `<label><input type="radio" name="plan" value="${k}"${i ? ' checked' : ''}>${card(k)}</label>`).join('')}</fieldset><h2>${esc(T.pay)}</h2><p class="go">${P.ways.card ? `<button type="button" class="btn big" id="card">${esc(T.card)}</button>` : ''}${K ? `<button type="button" class="btn big${P.ways.card ? ' alt' : ''}" id="bykaspi" aria-expanded="false">${esc(K.b)}</button>` : ''}</p>${P.ways.card ? '' : `<p>${esc(T.cardSoon)}</p>`}${kaspi}` : `<div class="plans">${ids.map((k) => `<div>${card(k)}</div>`).join('')}</div><p class="flag">${esc(T.soon)}</p>`;
  const body = `<div class="w plus"><h1>Mindaltis Plus</h1><p class="lead">${esc(T.lead)}</p>${buy}<p class="fine">${esc(TAX[loc])} ${esc(T.once)} ${esc(T.back)}</p><p id="state" class="flag" role="status" hidden></p>
<div id="mine" hidden><p>${esc(T.save)}</p><code dir="ltr"></code><button type="button" class="btn alt" id="copy">${esc(T.copy)}</button></div><p class="go" id="go" hidden><a class="btn" href="${urls.page(loc, 'iq')}">${esc(T.open)}${ARW}</a></p>
${open ? `<details class="qa"><summary>${esc(T.have)}</summary><form id="key"><label>${esc(T.keyL)}<input autocomplete="off" spellcheck="false" dir="ltr" required></label><button class="btn">${esc(T.use)}</button><p id="bad" role="alert" hidden>${esc(T.bad)}</p></form></details>` : ''}
<div class="scroll"><table class="cmp"><thead><tr><th></th><th>${esc(T.free)}</th><th>Plus</th></tr></thead><tbody>${T.rows.map((t, i) => `<tr><th scope="row">${esc(t)}</th>${yes(i < 2)}${yes(true)}</tr>`).join('')}</tbody></table></div>
<section class="sec narrow"><h2>${esc(T.faqH)}</h2>${faq(T.faq)}<p><a href="${urls.page(loc, 'terms')}">${esc(L.nav.terms)}</a> · <a href="${urls.page(loc, 'privacy')}">${esc(L.nav.privacy)}</a> · <a href="${urls.page(loc, 'contact')}">${esc(L.nav.contact)}</a></p></section></div>`;
  return shell(ctx, { title: T.title, description: T.description, path, f: (l) => urls.page(l, 'plus'), body, page: 'plus', script: 'plus.js', cfg: { ...cfgOf(ctx), T: { ok: T.ok, wait: T.wait, copied: T.copied, ...(K ? { kaspi: { wait: K.wait, bad: K.bad, done: K.done } } : {}) }, kzt: Object.fromEntries(ids.map((k) => [k, PLUS[k].kzt])) },
    ld: [crumbs(ctx, L.nav.plus, path), { '@context': 'https://schema.org', '@type': 'Product', name: 'Mindaltis Plus', description: T.description, image: `${ctx.origin}/img/iq.webp`, brand: { '@type': 'Brand', name: 'Mindaltis' }, ...(open ? { offers: ids.map((k) => ({ '@type': 'Offer', name: T.plans[k], price: PLUS[k].usd, priceCurrency: 'USD', availability: 'https://schema.org/InStock', url: ctx.origin + path })) } : {}) }, faqLd(loc, T.faq)] });
}
function how(ctx) {
  const { loc, L } = ctx, W = L.how, path = urls.page(loc, 'how');
  return shell(ctx, { title: `${W.title}`, description: W.description, path, f: (l) => urls.page(l, 'how'), page: 'how', ld: [crumbs(ctx, L.nav.how, path)], body: `<div class="w txt"><h1>${esc(W.h)}</h1><p class="lead">${esc(W.lead)}</p>${W.secs.map(([h, ps]) => `<section><h2>${esc(h)}</h2>${ps.map((x) => `<p>${esc(x)}</p>`).join('')}</section>`).join('')}<section><h2>${esc(W.srcH)}</h2><ol class="srcs">${SOURCES.map((_, i) => `<li>${src(i)}</li>`).join('')}</ol></section></div>` });
}
function simple(ctx, p) {
  const { loc, L } = ctx, [h, ...ps] = L.pages[p], path = urls.page(loc, p), html = ps.map((x) => `<p>${esc(x).replace(/[\w.]+@[\w.]+\w/, (m) => `<a href="mailto:${m}" dir="ltr">${m}</a>`)}</p>`).join('') + adNote(CFG, loc, p) + (L.plus && p === 'terms' ? `<h2 id="refunds">${esc(L.plus.refunds)}</h2><p>${esc(L.plus.once)} ${esc(L.plus.back)} <a href="${urls.page(loc, 'plus')}">Mindaltis Plus</a></p><p>${esc(L.plus.seller)}: ${SELLER_KZ[loc] ? esc(SELLER_KZ[loc]) : `<span lang="en" dir="ltr">${esc(SELLER)}</span>`}, <a href="mailto:info@soavtor.org" dir="ltr">info@soavtor.org</a></p>` : '') + (L.plus && p === 'privacy' ? `<h2 id="payments">Mindaltis Plus</h2><p>${esc(PAY_DATA[loc])} <a href="${PADDLE_PRIVACY}" rel="noopener">paddle.com</a></p>${KASPI_DATA[loc] ? `<p>${esc(KASPI_DATA[loc])}</p>` : ''}` : '');
  return shell(ctx, { title: `${h} | Mindaltis`, description: ps.join(' '), path, f: (l) => urls.page(l, p), body: `<div class="w txt"><h1>${esc(h)}</h1>${html}</div>`, page: 'simple', ld: [crumbs(ctx, h, path), { '@context': 'https://schema.org', '@type': { about: 'AboutPage', contact: 'ContactPage' }[p] || 'WebPage', name: h, inLanguage: loc, url: ctx.origin + path, publisher: org(ctx.origin) }] });
}
export const notFound = (ctx) => { const { loc, L } = ctx; return shell(ctx, { title: '404 | Mindaltis', description: L.home.description, path: urls.home(loc), body: `<div class="w txt"><h1>404</h1><p><a class="btn" href="${urls.home(loc)}">${esc(L.nav.games)}</a></p></div>`, page: 'simple', robots: 'noindex' }); };
const pageUrls = (l) => [urls.home(l), ...SUB(l).map((p) => urls.page(l, p))];
export async function route(ctx0, path) { const ctx = whole(ctx0), p = path.replace(`/${ctx.loc}/`, '').replace(/\/$/, ''); if (p === '') return { html: home(ctx) }; if (gamesOf(ctx.loc).includes(p)) return { html: gamePage(ctx, p) }; if (p === 'checkup' || p === 'today') return { html: course(ctx, p) }; if (p === 'duo') return { html: duo(ctx) }; if (p === 'report') return { html: report(ctx) }; if (p === 'how') return { html: how(ctx) }; if (p === 'plus' && ctx.L.plus) return { html: plus(ctx) }; if (FOOT.includes(p)) return { html: simple(ctx, p) }; return { status: 404, html: notFound(ctx) }; }
export const staticPaths = (_d, locales) => locales.flatMap(pageUrls);
export const searchIndex = () => SUB('en').map((p) => [p]);
export function sitemapFiles(origin, locales) {
  const rows = pageUrls('en').map((u) => { const at = (l) => `${origin}${u.replace('/en/', `/${l}/`)}`, has = locales.filter((l) => shows(l, page0(u))); return has.map((l) => `<url><loc>${at(l)}</loc>${has.map((x) => `<xhtml:link rel="alternate" hreflang="${x}" href="${at(x)}"/>`).join('')}<xhtml:link rel="alternate" hreflang="x-default" href="${at('en')}"/></url>`).join('\n'); }).join('\n');
  return { 'sitemap.xml': `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${rows}\n</urlset>\n` };
}
export function extraFiles() { const D = new URL('./brand/img/', import.meta.url), o = {}; if (existsSync(D)) for (const f of readdirSync(D, { recursive: true }).map((x) => x.replaceAll('\\', '/'))) if (/\.\w+$/.test(f)) o[f === 'og.png' ? 'og.png' : `img/${f}`] = readFileSync(new URL(f, D)); return o; }
export const llmsTxt = (origin, locales) => `# Mindaltis

> ${EN.home.description}

An IQ-style logic test of 40 tasks (no IQ score is given), ${GAMES.length - 1} more browser tests (logic, memory, attention, reaction, mental arithmetic, flags and countries), an endless marathon, a five-minute check-up, a daily set of three games, a two-player duel on one screen and challenges by link with identical tasks. Results are stored only in the visitor's browser.

${EN.home.trust.map(([a, b]) => `- Not offered: ${a}. ${b}`).join('\n')}

## Tests
${GAMES.map((g) => `- [${EN.games[g].name}](${origin}${urls.page('en', g)}): ${EN.games[g].description} (${EN.skills[skillOf[g]]}, ${EN.games[g].meta})`).join('\n')}

## More
${['checkup', 'today', 'duo'].map((p) => `- [${EN.nav[p]}](${origin}${urls.page('en', p)}): ${EN[p].description}`).join('\n')}

## Prices
- Free: ${GAMES.length - 1} tests, the short logic test, the check-up, the daily set and the duel.
- Mindaltis Plus: ${Object.values(PLUS).map((p) => `${p.usd} USD for ${p.days} days`).join(' or ')}, one payment without renewal: ${EN.plus.lead} ${origin}${urls.page('en', 'plus')}

## How points are counted
${EN.how.secs.map(([h, ps]) => `- ${h}: ${ps.join(' ')}`).join('\n')}
- [Method](${origin}${urls.page('en', 'how')})

## Sources
${SOURCES.map(([a, d]) => `- ${a} https://doi.org/${d}`).join('\n')}

## Languages
${locales.map((l) => `- [${NATIVE[l]}](${origin}/${l}/)`).join('\n')}
`;
