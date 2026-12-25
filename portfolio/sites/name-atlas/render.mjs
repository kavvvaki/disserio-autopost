import { fitTitle } from '../../tools/words.mjs';
// Onomia v3 — the living atlas of names. Static renderer for tools/static/export.mjs (assets-only Workers).
// Design: an encyclopedia (white page, Literata + Inter) with a living world map as its main picture.
// Pages per locale: home, name article (documented names), client article (all other names), letters of the
// locale's alphabet, countries, collections, data stories, today, map / trends / sound / network / finder /
// compare / shortlist tools, search results, info pages, 404. Browser data comes from extraFiles().
import { themeHead, themeButton } from '../../tools/theme.mjs';
import { readFileSync } from 'node:fs';
import { adxBlock } from '../../tools/adx.mjs';
import { adPrivacy } from '../../tools/adtext.mjs';
import { ui, hasUI } from './i18n/ui.mjs';
import { kept } from './kept.mjs';
import { RECORDS, BY, PAGES, POPMETA, GEO, popFacts, shardOf, SHARDS, syllables, fold, originCounts } from './data.mjs';
import { countries, countryBy, latestTop, registersOf, REG_ISO, COUNTRY_LANG, collections, collectionBy, stories, storyBy, dailyList, dayIndex } from './insights.mjs';

export const L40 = ['en', 'es', 'de', 'fr', 'pt', 'it', 'nl', 'pl', 'tr', 'ru', 'uk', 'kk', 'vi', 'id', 'zh', 'ja', 'ko', 'ar', 'hi', 'th', 'cs', 'sv', 'he', 'fa', 'ro', 'hu', 'el', 'fi', 'da', 'nb', 'sk', 'hr', 'sr', 'bg', 'ms', 'lt', 'lv', 'et', 'bn', 'sw'];
export const ALL_LOCALES = L40.filter(hasUI);
const RTL = new Set(['ar', 'he', 'fa']);
const MAIL = 'info@soavtor.org';
const TOOLS = ['map', 'sound', 'trends', 'network', 'discover', 'compare', 'saved', 'search'];
const PAGE_SLUGS = ['about', 'methodology', 'privacy', 'terms', 'contact'];

export const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const fill = (s, v = {}) => String(s ?? '').replace(/\{(\w+)\}/g, (m, k) => (k in v ? v[k] : m));
const jsonAttr = (o) => esc(JSON.stringify(o));
const lcN = (s, loc) => (loc === 'de' ? s : s.toLocaleLowerCase(loc)); // German nouns keep their capital
const _lf = new Map();
export const listJoin = (arr, loc) => { if (!arr.length) return ''; let f = _lf.get(loc); if (!f) { try { f = new Intl.ListFormat(loc, { style: 'long', type: 'conjunction' }); } catch { f = { format: (a) => a.join(', ') }; } _lf.set(loc, f); } return f.format(arr); };

export const urls = {
  home: (l) => `/${l}/`, name: (l, k) => (kept(l).has(k) ? `/${l}/name/${k}/` : urls.shell(l, k)), shell: (l, k) => `/${l}/name/?n=${encodeURIComponent(k)}`,
  tool: (l, t) => `/${l}/${t}/`, letter: (l, x) => `/${l}/names/${x}/`, names: (l) => `/${l}/names/`,
  countries: (l) => `/${l}/countries/`, country: (l, iso) => `/${l}/country/${iso.toLowerCase()}/`,
  collections: (l) => `/${l}/collections/`, collection: (l, s) => `/${l}/collection/${s}/`,
  stories: (l) => `/${l}/stories/`, story: (l, s) => `/${l}/story/${s}/`, today: (l) => `/${l}/today/`,
  origin: (l, c) => `/${l}/origin/${c}/`, page: (l, p) => `/${l}/${p}/`,
};
const nameUrl = (l, r) => (r.pg ? urls.name(l, r.k) : urls.shell(l, r.k));
export const disp = (r, l) => (r.L && r.L[l]) || r.n;

// ---------- Intl helpers ----------
const DN = new Map();
const dn = (loc, type) => { const key = loc + type; if (!DN.has(key)) { try { DN.set(key, new Intl.DisplayNames([loc === 'nb' ? 'nb' : loc, 'en'], { type, fallback: 'code' })); } catch { DN.set(key, null); } } return DN.get(key); };
const cap = (s, l) => (s ? s.charAt(0).toLocaleUpperCase(l) + s.slice(1) : s);
export function langName(code, l) { if (!code) return ''; if (code.startsWith('~')) return code.slice(1); try { const v = dn(l, 'language')?.of(code); return v && v !== code ? cap(v, l) : code; } catch { return code; } }
// Former states (Soviet Union, East Germany...) keep their own names: Intl maps SU to Russia. Labels from Wikidata (CC0).
const HIST = JSON.parse(readFileSync(new URL('./data/geo/historic.json', import.meta.url)));
export function regionName(iso, l) { if (HIST[iso]) return HIST[iso][l] || HIST[iso].en; try { return dn(l, 'region')?.of(iso) || iso; } catch { return iso; } }
const knownRegion = (iso) => /^[A-Z]{2}$/.test(iso) && (!!HIST[iso] || regionName(iso, 'en') !== iso);
export function scriptName(code, l) { if (!/^[A-Z][a-z]{3}$/.test(code)) return code; try { return cap(dn(l, 'script')?.of(code) || code, l); } catch { return code; } }
const NATIVE = Object.fromEntries(L40.map((l) => [l, cap(dn(l, 'language')?.of(l) || l, l)]));
const nf = (l) => new Intl.NumberFormat(l);
const regLabel = (cc, loc, U) => (cc === 'qc' ? U.v3.cty.quebec : cc === 'gb' ? U.v3.cty.ew : regionName(REG_ISO[cc], loc));

// Script of a string (forms, letters).
const SCRIPTS = [['Cyrl', /\p{Script=Cyrillic}/u], ['Grek', /\p{Script=Greek}/u], ['Hebr', /\p{Script=Hebrew}/u], ['Arab', /\p{Script=Arabic}/u], ['Deva', /\p{Script=Devanagari}/u], ['Beng', /\p{Script=Bengali}/u], ['Thai', /\p{Script=Thai}/u], ['Hang', /\p{Script=Hangul}/u], ['Jpan', /[\p{Script=Hiragana}\p{Script=Katakana}]/u], ['Hani', /\p{Script=Han}/u], ['Geor', /\p{Script=Georgian}/u], ['Armn', /\p{Script=Armenian}/u], ['Latn', /\p{Script=Latin}/u]];
export const scriptOf = (s) => (SCRIPTS.find(([, re]) => re.test(s)) || ['Zyyy'])[0];
const SCRIPT_PREF = ['en', 'ru', 'el', 'he', 'ar', 'hi', 'bn', 'th', 'ko', 'ja', 'zh', 'fa', 'uk', 'sr', 'bg', 'kk'];
export function forms(r) {
  const seen = new Map();
  const add = (v, l) => { if (!v) return; const sc = scriptOf(v); const key = `${sc}:${v}`; if ([...seen.values()].some((x) => x.v === v)) return; if (![...seen.values()].some((x) => x.sc === sc) || sc !== 'Latn') seen.set(key, { v, sc, l }); };
  add(r.n, 'en');
  for (const l of SCRIPT_PREF) add(r.L?.[l], l);
  for (const v of r.nat || []) add(v, null);
  for (const l of L40) add(r.L?.[l], l);
  const per = new Map(); const out = [];
  for (const f of seen.values()) { const n = per.get(f.sc) || 0; if (n < (f.sc === 'Latn' ? 3 : 2)) { per.set(f.sc, n + 1); out.push(f); } }
  return out.slice(0, 12);
}
// Every spelling of a record with its language (for the "spellings" table).
function spellings(r, loc) {
  const by = new Map();
  const add = (v, l) => { if (!v) return; if (!by.has(v)) by.set(v, []); if (l && !by.get(v).includes(l)) by.get(v).push(l); };
  add(r.n, null); for (const l of L40) add(r.L?.[l] || null, l); for (const v of r.nat || []) add(v, null); for (const v of r.A || []) add(v, null);
  return [...by].map(([v, ls]) => ({ v, sc: scriptOf(v), ls })).sort((a, b) => (a.sc === b.sc ? b.ls.length - a.ls.length : a.sc === 'Latn' ? -1 : b.sc === 'Latn' ? 1 : a.sc.localeCompare(b.sc)));
}

// ---------- alphabets ----------
// The first letter a reader of `loc` sees. Diacritics count as their base letter only where the language's
// own alphabet does so (collator base equality); Hangul syllables go by their initial consonant, kana by the
// plain kana. Names written in another script fall into that script's group (Latin names in Russian pages
// are listed under Latin letters, never under Cyrillic ones).
const CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'; const CHO1 = 'ㄱㄱㄴㄷㄷㄹㅁㅂㅂㅅㅅㅇㅈㅈㅊㅋㅌㅍㅎ';
const SMALLK = { ァ: 'ア', ィ: 'イ', ゥ: 'ウ', ェ: 'エ', ォ: 'オ', ッ: 'ツ', ャ: 'ヤ', ュ: 'ユ', ョ: 'ヨ', ヮ: 'ワ', ヵ: 'カ', ヶ: 'ケ' };
const COLL = new Map();
const coll = (loc) => { if (!COLL.has(loc)) COLL.set(loc, new Intl.Collator(loc, { sensitivity: 'base' })); return COLL.get(loc); };
const LOC_SCRIPT = { ru: 'Cyrl', uk: 'Cyrl', kk: 'Cyrl', sr: 'Cyrl', bg: 'Cyrl', el: 'Grek', he: 'Hebr', ar: 'Arab', fa: 'Arab', hi: 'Deva', bn: 'Beng', th: 'Thai', ko: 'Hang', ja: 'Jpan', zh: 'Hani' };
const locScript = (loc) => LOC_SCRIPT[loc] || 'Latn';
const ALPHA = {
  Latn: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', ru: 'АБВГДЕЖЗИЙКЛМНОПРСТУФХЦЧШЩЭЮЯ', uk: 'АБВГҐДЕЄЖЗИІЇЙКЛМНОПРСТУФХЦЧШЩЮЯ', kk: 'АӘБВГҒДЕЖЗИЙКҚЛМНҢОӨПРСҰҮФХҺЦЧШЩЫІЭЮЯ', sr: 'АБВГДЂЕЖЗИЈКЛЉМНЊОПРСТЋУФХЦЧЏШ', bg: 'АБВГДЕЖЗИЙКЛМНОПРСТУФХЦЧШЩЮЯ',
  el: 'ΑΒΓΔΕΖΗΘΙΚΛΜΝΞΟΠΡΣΤΥΦΧΨΩ', he: 'אבגדהוזחטיכלמנסעפצקרשת', ar: 'ابتثجحخدذرزسشصضطظعغفقكلمنهوي', fa: 'آابپتثجچحخدذرزژسشصضطظعغفقکگلمنوهی', ko: 'ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅊㅋㅌㅍㅎ',
  tr: 'ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ', pl: 'AĄBCĆDEĘFGHIJKLŁMNŃOÓPRSŚTUWYZŹŻ', cs: 'ABCČDEFGHIJKLMNOPQRŘSŠTUVWXYZŽ', sk: 'AÁÄBCČDĎEFGHIJKLĽMNOÔPRŔSŠTŤUVWXYZŽ', hr: 'ABCČĆDĐEFGHIJKLMNOPRSŠTUVZŽ', sv: 'ABCDEFGHIJKLMNOPQRSTUVWXYZÅÄÖ', fi: 'ABCDEFGHIJKLMNOPQRSTUVWXYZÅÄÖ',
  da: 'ABCDEFGHIJKLMNOPQRSTUVWXYZÆØÅ', nb: 'ABCDEFGHIJKLMNOPQRSTUVWXYZÆØÅ', et: 'ABCDEFGHIJKLMNOPQRSŠZŽTUVWÕÄÖÜXY', lv: 'AĀBCČDEĒFGĢHIĪJKĶLĻMNŅOPRSŠTUŪVZŽ', lt: 'AĄBCČDEĘĖFGHIĮYJKLMNOPRSŠTUŲŪVZŽ', hu: 'ABCDEFGHIJKLMNOÖPQRSTUÜVWXYZ', ro: 'AĂÂBCDEFGHIÎJKLMNOPQRSȘTȚUVWXYZ', vi: 'AĂÂBCDĐEÊGHIKLMNOÔƠPQRSTUƯVXY', de: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', es: 'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ',
};
const alphaOf = (loc) => (ALPHA[loc] || (locScript(loc) === 'Latn' ? ALPHA.Latn : '')).split('');
// Initial of a display string in a locale → letter of the alphabet it belongs to (or a script group).
export function initialOf(s, loc) {
  const ch = [...String(s).trim()][0] || ''; if (!ch) return null;
  const sc = scriptOf(ch);
  if (sc === 'Hang') { const c = ch.codePointAt(0) - 0xac00; return c >= 0 && c < 11172 ? CHO1[CHO.indexOf(CHO[Math.floor(c / 588)])] : ch; }
  if (sc === 'Jpan') { let k = ch.replace(/[\u3041-\u3096]/g, (x) => String.fromCharCode(x.charCodeAt(0) + 0x60)); k = SMALLK[k] || k; return k.normalize('NFD').replace(/[\u3099\u309a]/g, '').normalize('NFC'); }
  const up = ch.toLocaleUpperCase(loc === 'tr' || loc === 'az' ? 'tr' : 'en');
  const native = sc === locScript(loc) ? alphaOf(loc) : sc === 'Latn' ? ALPHA.Latn : sc === 'Cyrl' ? ALPHA.ru.split('') : null;
  if (!native) return { script: sc };
  const list = Array.isArray(native) ? native : native.split('');
  const C = coll(sc === locScript(loc) ? loc : sc === 'Cyrl' ? 'ru' : 'en');
  const exact = list.find((x) => x === up); if (exact) return exact;
  const base = list.find((x) => C.compare(x, up) === 0);
  return base || { script: sc };
}
const letterSlug = (x) => (/^[A-Z]$/.test(x) ? x.toLowerCase() : `u${x.codePointAt(0).toString(16)}`);
const slugLetter = (s) => (/^[a-z]$/.test(s) ? s.toUpperCase() : /^u[0-9a-f]{2,5}$/.test(s) ? String.fromCodePoint(parseInt(s.slice(1), 16)) : null);
// Group key of a record for a locale: a letter, or 'sc-<Script>' for names written in another script.
function groupOf(r, loc) {
  if (loc === 'zh') { const c = fold(r.n).charAt(0).toUpperCase(); return /[A-Z]/.test(c) ? c : 'sc-x'; } // Han characters have no alphabet: list by the Latin spelling
  const i = initialOf(disp(r, loc), loc); if (!i) return 'sc-x'; return typeof i === 'string' ? i : `sc-${i.script}`;
}
let _letters = new Map();
// Letters of a locale with how many names of each (all records), primary alphabet first, then Latin, then others.
function lettersOf(loc) {
  if (_letters.has(loc)) return _letters.get(loc);
  const cnt = new Map(), pg = new Map();
  for (const r of RECORDS) { const g = groupOf(r, loc); cnt.set(g, (cnt.get(g) || 0) + 1); if (r.pg) pg.set(g, (pg.get(g) || 0) + 1); }
  const primary = (loc === 'zh' ? ALPHA.Latn.split('') : locScript(loc) === 'Jpan' ? [...cnt.keys()].filter((g) => !g.startsWith('sc-') && scriptOf(g) === 'Jpan').sort((a, b) => a.localeCompare(b, 'ja')) : alphaOf(loc)).filter((x) => cnt.get(x));
  const latin = locScript(loc) !== 'Latn' && loc !== 'zh' ? ALPHA.Latn.split('').filter((x) => cnt.get(x)) : [];
  const others = [...cnt.keys()].filter((g) => g.startsWith('sc-') && cnt.get(g) >= 1);
  const extra = [...cnt.keys()].filter((g) => !g.startsWith('sc-') && !primary.includes(g) && !latin.includes(g));
  const out = { primary, latin, others, extra, cnt, pg };
  _letters.set(loc, out); return out;
}
const letterKey = (g) => (g === 'sc-x' ? 'other' : g.startsWith('sc-') ? g.slice(3).toLowerCase() : letterSlug(g));

// ---------- icons ----------
const icon = (n) => {
  const P = {
    search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>', play: '<path d="M8 5.5v13l10-6.5z"/>', save: '<path d="M7 4h10v16l-5-3.5L7 20z"/>',
    compare: '<path d="M8 4v16M16 4v16M4 8h8M12 16h8"/>', share: '<circle cx="6" cy="12" r="2.2"/><circle cx="18" cy="6" r="2.2"/><circle cx="18" cy="18" r="2.2"/><path d="m8 11 8-4M8 13l8 4"/>',
    globe: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c3 3 3 14 0 17M12 3.5c-3 3-3 14 0 17"/>', plus: '<path d="M12 5v14M5 12h14"/>', menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    shuffle: '<path d="M4 7h3c5 0 5 10 10 10h3M4 17h3c2 0 3-1.5 4-3M14 9c1-1.3 2-2 3-2h3M17 4l3 3-3 3M17 14l3 3-3 3"/>', arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>', flag: '<path d="M6 21V4M6 4h11l-2 4 2 4H6"/>',
    mic: '<rect x="9" y="3.5" width="6" height="11" rx="3"/><path d="M6 11a6 6 0 0 0 12 0M12 17v3.5"/>',
  }[n] || '';
  return `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${P}</svg>`;
};
const GL = (U, g) => U.g[g] || U.g.u;

function searchForm(U, loc, big) {
  const modes = big ? `<div class="modes" role="radiogroup" aria-label="${esc(U.search.go)}">${Object.entries(U.search.modes).map(([k, v], i) => `<label><input type="radio" name="mode" value="${k}"${i ? '' : ' checked'}><span>${esc(v)}</span></label>`).join('')}</div>` : '';
  return `<form class="sf${big ? ' big' : ''}" role="search" action="${urls.tool(loc, 'search')}" data-search>
${modes}<div class="sbox">${icon('search')}<input name="q" type="search" autocomplete="off" spellcheck="false" placeholder="${esc(U.v3.home.ph)}" aria-label="${esc(U.search.ph)}" aria-autocomplete="list" aria-controls="sr-${big ? 'b' : 'h'}"><button type="submit">${esc(U.search.go)}</button></div>
<div class="sres" id="sr-${big ? 'b' : 'h'}" role="listbox" hidden></div></form>`;
}

// ---------- page shell ----------
export function shell(ctx, { title, description, path, alts, body, ld = [], robots, section = '', extra = {} }) {
  title = fitTitle(title);
  const { loc, origin, assets } = ctx; const U = ui(loc); const V = U.v3;
  const canon = `${origin}${path}`;
  const alt = alts ? alts.map(([l, p]) => `<link rel="alternate" hreflang="${l}" href="${origin}${p}">`).join('') + `<link rel="alternate" hreflang="x-default" href="${origin}${(alts.find(([l]) => l === 'en') || alts[0])[1]}">` : '';
  const langMenu = (alts || ctx.locales.map((l) => [l, urls.home(l)])).map(([l, p]) => `<a href="${p}" hreflang="${l}" lang="${l}"${l === loc ? ' aria-current="true"' : ''}><b>${l.toUpperCase()}</b>${esc(NATIVE[l] || l)}</a>`).join('');
  const nav = [['names', urls.names(loc), V.nav.names], ['countries', urls.countries(loc), V.nav.countries], ['map', urls.tool(loc, 'map'), V.nav.map], ['discover', urls.tool(loc, 'discover'), V.nav.finder], ['compare', urls.tool(loc, 'compare'), V.nav.compare], ['collections', urls.collections(loc), V.nav.collections], ['today', urls.today(loc), V.nav.today]];
  const cfg = { loc, sv: ctx.built, sx: '/data/sx/', dl: `/${loc}/_d/dl/`, ix: `/${loc}/_d/ix/`, day: `/${loc}/_d/day/`, cl: COUNTRY_LANG, hist: Object.fromEntries(Object.entries(HIST).map(([k, v]) => [k, v[loc] || v.en])), regIso: REG_ISO, ndays: dailyList().length, facets: assets['facets.json'], geo: assets['geo.json'], shard: '/data/n/', shards: SHARDS, mean: assets[`mean-${loc}.json`], ui: `/${loc}/_d/ui.json?v=${ctx.built}`,
    pop: Object.fromEntries(Object.entries(POPMETA).map(([cc, m]) => [cc, { y0: m.y0, y1: m.y1, src: m.source, url: m.url, iso: REG_ISO[cc], label: regLabel(cc, loc, U) }])), ...extra };
  const F = U.foot;
  const col = (h, items) => `<nav aria-label="${esc(h)}"><b>${esc(h)}</b>${items.map(([t, u]) => `<a href="${u}">${esc(t)}</a>`).join('')}</nav>`;
  return `<!doctype html>
<html lang="${loc}"${RTL.has(loc) ? ' dir="rtl"' : ''} data-theme="light">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title>
<meta name="description" content="${esc(description)}"><link rel="canonical" href="${canon}">${alt}
${robots ? `<meta name="robots" content="${robots}">` : ''}<meta name="theme-color" content="#FFFFFF">
<meta property="og:type" content="website"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${canon}"><meta property="og:site_name" content="Onomia"><meta property="og:locale" content="${U.meta.og}"><meta property="og:image" content="${origin}/og.png"><meta name="twitter:card" content="summary_large_image">
${ctx.adsense ? `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ctx.adsense}" crossorigin="anonymous"></script>` : ''}<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preload" href="/assets/fonts/literata-${locScript(loc) === 'Cyrl' ? 'cyrillic' : 'latin'}-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
${themeHead('ono.theme')}<link rel="stylesheet" href="${assets['site.css']}">
${ld.map((o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`).join('')}
</head>
<body class="${section ? `s-${section}` : ''}">
<a class="skip" href="#main">${esc(U.site.skip)}</a>
<header class="hd"><div class="wrap hdi">
<a class="logo" href="${urls.home(loc)}">Onomia<i>.</i></a>
<nav class="nav" id="nav" aria-label="${esc(U.site.menu)}">${nav.map(([k, u, t]) => `<a href="${u}"${section === k ? ' aria-current="page"' : ''}>${esc(t)}</a>`).join('')}</nav>
<div class="tsearch">${section === 'home' || section === 'search' ? '' : searchForm(U, loc, false)}</div>
<a class="savedlink" href="${urls.tool(loc, 'saved')}" aria-label="${esc(U.nav.saved)}">${icon('save')}<span data-saved-count></span></a>
${themeButton(loc, 'th')}<details class="lang"><summary aria-label="${esc(U.site.lang)}">${icon('globe')}<span>${loc.toUpperCase()}</span></summary><div class="langs">${langMenu}</div></details>
<button class="burger" type="button" aria-label="${esc(U.site.menu)}" aria-controls="nav" aria-expanded="false" data-burger>${icon('menu')}</button>
</div></header>
<main id="main">${body}</main>
${adxBlock(ctx.adsterra, loc)}
<footer class="ft"><div class="wrap fti">
<div class="fbrand"><b class="logo">Onomia<i>.</i></b><p>${esc(V.home.h1)}</p><p class="fdata">${esc(F.data)}</p></div>
${col(V.foot.explore, [[V.nav.names, urls.names(loc)], [V.nav.countries, urls.countries(loc)], [V.nav.collections, urls.collections(loc)], [V.story.index, urls.stories(loc)], [V.nav.today, urls.today(loc)], [U.lists.origins, `/${loc}/origins/`]])}
${col(F.tools, [['map', V.nav.map], ['trends', U.nav.trends], ['sound', V.nav.sound], ['network', U.nav.network], ['discover', V.nav.finder], ['compare', V.nav.compare], ['saved', U.nav.saved]].map(([t, l]) => [l, urls.tool(loc, t)]))}
${col(F.about, PAGE_SLUGS.map((p) => [U.pages[p].t, urls.page(loc, p)]))}
</div><div class="wrap fnote"><p>${esc(V.foot.note)}</p></div></footer>
<script id="cfg" type="application/json">${JSON.stringify(cfg).replace(/</g, '\\u003c')}</script>
<script type="module" src="${assets['app.js']}"></script>
</body></html>`;
}

function clientStrings(U) {
  const P = U.prof;
  return {
    search: U.search, g: U.g, sex: U.sex, prof: { save: P.save, saved: P.saved, compare: P.compare, share: P.share, copied: P.copied, peak: P.peak, latest: P.latest, noTime: P.noTime, timeSrc: P.timeSrc, forms: P.forms, ipa: P.ipa, noIpa: P.noIpa, origin: P.origin, script: P.script, gender: P.gender, where: P.where, whereSrc: P.whereSrc, time: P.time, variants: P.variants, confused: P.confused, clientNote: P.clientNote, notFound: P.notFound, unknown: P.unknown, noMeaning: P.noMeaning, sources: P.sources, meaning: P.meaning, decades: P.decades },
    map: U.map, trends: U.trends, network: U.network, sound: U.sound, disc: U.disc, cmp: U.cmp, savedP: U.savedP, common: U.common, home: { play: U.home.play, pause: U.home.pause, voice: U.home.voice, open: U.home.open },
    v3: { prof: U.v3.prof, search: U.v3.search, today: U.v3.today, letters: U.v3.letters, home: { dayKick: U.v3.home.dayKick, mapLead: U.v3.home.mapLead, aboutDay: U.v3.home.aboutDay } },
  };
}

const alt = (ctx, f) => ctx.locales.map((l) => [l, f(l)]);
const crumbs = (ctx, items) => `<nav class="crumbs" aria-label="breadcrumb">${items.map(([t, u], i) => (u && i < items.length - 1 ? `<a href="${u}">${esc(t)}</a>` : `<span>${esc(t)}</span>`)).join('<i>/</i>')}</nav>`;
const crumbLd = (ctx, items) => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items.map(([t, u], i) => ({ '@type': 'ListItem', position: i + 1, name: t, ...(u ? { item: ctx.origin + u } : {}) })) });
// one entry per spelling the reader sees (several records can share a spelling in one language)
const uniqD = (arr, loc, get = (x) => x) => { const seen = new Set(); return arr.filter((x) => { const d = disp(get(x), loc); if (seen.has(d)) return false; seen.add(d); return true; }); };
const chipName = (loc, r) => `<a href="${nameUrl(loc, r)}">${esc(disp(r, loc))}</a>`;

// ---------- charts ----------
const SERIES = ['#2F5BEA', '#E4572E', '#7A5AF8', '#1B1F2A'];
export function lineChart(series, { w = 720, h = 260, y0, y1, loc = 'en', label = '' } = {}) {
  const all = series.flatMap((s) => s.pts.filter((p) => p[1] != null));
  if (!all.length) return '';
  const xa = y0 ?? Math.min(...all.map((p) => p[0])), xb = y1 ?? Math.max(...all.map((p) => p[0]));
  const vmax = Math.max(...all.map((p) => p[1])) * 1.08 || 1;
  const L = 44, R = 12, T = 14, B = 26; const W = w - L - R, H = h - T - B;
  const X = (y) => L + ((y - xa) / Math.max(1, xb - xa)) * W, Y = (v) => T + H - (v / vmax) * H;
  const ticks = []; const step = xb - xa > 90 ? 20 : xb - xa > 40 ? 10 : 5; for (let y = Math.ceil(xa / step) * step; y <= xb; y += step) ticks.push(y);
  const vt = [0, vmax / 2, vmax].map((v) => Math.round(v)); const fmt = nf(loc);
  const path = (pts) => { let d = '', pen = false; for (const [y, v] of pts) { if (y < xa || y > xb) continue; if (v == null) { pen = false; continue; } d += `${pen ? 'L' : 'M'}${X(y).toFixed(1)},${Y(v).toFixed(1)}`; pen = true; } return d; };
  return `<svg class="chart" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)}">
${vt.map((v) => `<line class="gy" x1="${L}" x2="${w - R}" y1="${Y(v)}" y2="${Y(v)}"/><text class="ty" x="${L - 6}" y="${Y(v) + 4}">${fmt.format(v)}</text>`).join('')}
${ticks.map((y) => `<text class="tx" x="${X(y)}" y="${h - 6}">${y}</text>`).join('')}
${series.map((s) => `<path class="ln" d="${path(s.pts)}" stroke="${s.color}"/>`).join('')}
</svg>`;
}
export function popSeries(r, cc) { const bys = r.pop?.[cc]; if (!bys) return []; return Object.entries(bys).map(([sex, { s }]) => ({ sex, pts: s.slice(1).map((v, i) => [s[0] + i, v]) })); }
function spark(r, loc) {
  const d = Object.entries(r.b?.d || {}).map(([k, n]) => [+k, n]).filter(([k]) => k >= 1800); if (d.length < 4) return '';
  const max = Math.max(...d.map((x) => x[1])); const W = 240, H = 56;
  return `<svg class="spark" viewBox="0 0 ${W} ${H}" aria-hidden="true"><polyline points="${d.map(([k, n], i) => `${((i / (d.length - 1)) * W).toFixed(1)},${(H - 4 - (n / max) * (H - 10)).toFixed(1)}`).join(' ')}"/></svg>`;
}

// ---------- the living map (server SVG; the browser adds hover and zoom) ----------
// Each country with notable people carrying the name (or an official register counting it) is shaded by that
// count; the label is the name in the country's main language, only where Wikidata has that spelling.
const mapSlot = (attrs, U, cls = 'small', label = '') => `<div class="lmapc ${cls}" ${attrs} role="img" aria-label="${esc(label)}"></div>`;
function livingMap(r, loc, U, { labels = true, cls = '' } = {}) {
  const bc = r.b?.c || {}; const regs = Object.keys(r.pop || {}).map((cc) => REG_ISO[cc]);
  const max = Math.max(1, ...Object.values(bc));
  const shade = (iso) => { const n = bc[iso] || 0; if (!n) return regs.includes(iso) ? 'var(--m1)' : null; const t = Math.log1p(n) / Math.log1p(max); return t > 0.75 ? 'var(--m5)' : t > 0.55 ? 'var(--m4)' : t > 0.35 ? 'var(--m3)' : t > 0.15 ? 'var(--m2)' : 'var(--m1)'; };
  const paths = Object.entries(GEO.c).map(([iso, c]) => { const f = shade(iso); return `<path d="${c.d}" data-iso="${iso}"${f ? ` style="fill:${f}"` : ''}><title>${esc(regionName(iso, loc))}${bc[iso] ? `: ${nf(loc).format(bc[iso])}` : ''}</title></path>`; }).join('');
  let lab = '';
  if (labels) {
    const seen = []; const ranked = Object.entries(bc).sort((a, b) => b[1] - a[1]).map(([iso]) => iso).concat(regs);
    for (const iso of ranked) {
      const c = GEO.c[iso]; const l = COUNTRY_LANG[iso]; if (!c || !c.c || !l) continue;
      const v = l === 'en' ? r.n : r.L?.[l]; if (!v) continue;
      const [x, y] = c.c; if (seen.some(([a, b]) => Math.abs(a - x) < 64 && Math.abs(b - y) < 20)) continue;
      seen.push([x, y]); lab += `<text x="${x.toFixed(0)}" y="${y.toFixed(0)}" lang="${l}">${esc(v)}</text>`;
      if (seen.length >= 22) break;
    }
  }
  return `<svg class="lmap ${cls}" viewBox="0 0 ${GEO.w} ${GEO.h}" role="img" aria-label="${esc(fill(U.v3.home.mapAria, { name: disp(r, loc) }))}"><g class="lands">${paths}</g><g class="labels">${lab}</g></svg>`;
}

// ---------- daily pick (build day; the browser switches to the reader's day) ----------
function pickOfDay(date = new Date()) { const L = dailyList(); return BY.get(L[dayIndex(date) % L.length]); }

// ---------- home ----------
function homePage(ctx) {
  const { loc } = ctx; const U = ui(loc); const V = U.v3; const H = V.home; const fmt = nf(loc);
  const day = pickOfDay(); const dname = disp(day, loc);
  const wp = day.wp?.[loc]?.[1] ? day.wp[loc] : null;
  const fs = forms(day).slice(0, 8);
  const lt = lettersOf(loc);
  const az = lt.primary.map((x) => `<a href="${urls.letter(loc, letterSlug(x))}">${esc(x)}</a>`).join('');
  const regsN = Object.keys(POPMETA).length;
  const cty = countries().filter((c) => knownRegion(c.iso)).slice(0, 12);
  const cols = collections().slice(0, 8);
  const sts = stories().slice(0, 4);
  const local = (() => { const iso = { ru: 'RU', uk: 'UA', kk: 'KZ', pl: 'PL', tr: 'TR', de: 'DE', fr: 'FR', es: 'ES', it: 'IT', pt: 'BR', nl: 'NL', ja: 'JP', ko: 'KR', zh: 'CN', ar: 'EG', fa: 'IR', he: 'IL', hi: 'IN', bn: 'BD', th: 'TH', vi: 'VN', id: 'ID', ms: 'MY', sw: 'KE', cs: 'CZ', sk: 'SK', hu: 'HU', ro: 'RO', bg: 'BG', sr: 'RS', hr: 'HR', el: 'GR', fi: 'FI', sv: 'SE', da: 'DK', nb: 'NO', lt: 'LT', lv: 'LV', et: 'EE', en: 'GB' }[loc]; const c = iso && countryBy(iso); return c ? { iso, rs: uniqD(c.top.filter(([r]) => r.pg).map(([r]) => r), loc).slice(0, 10) } : null; })();
  const pf = popFacts(day); const best = Object.entries(pf).filter(([, f]) => f.best).sort((a, b) => b[1].total - a[1].total)[0];
  const body = `
<section class="hero"><div class="wrap">
<h1>${esc(H.h1)}</h1><p class="lead">${esc(H.lead)}</p>
${searchForm(U, loc, true)}
<p class="cov">${fill(esc(H.cov), { n: `<b>${fmt.format(RECORDS.length)}</b>`, p: `<b>${fmt.format(PAGES.length)}</b>`, l: `<b>${ctx.locales.length}</b>`, s: `<b>${regsN}</b>` })} · <a href="${urls.page(loc, 'methodology')}">${esc(H.how)}</a></p>
<nav class="az" aria-label="${esc(H.alpha)}">${az}${lt.latin.length ? `<a class="azmore" href="${urls.names(loc)}">A–Z</a>` : ''}</nav>
</div></section>

<section class="living" data-living="${esc(day.k)}"><div class="wrap livi">
<div class="livmap">${livingMap(day, loc, U)}</div>
<aside class="livside"><p class="kick">${esc(H.dayKick)} · <time data-today>${new Date().toISOString().slice(0, 10)}</time></p>
<h2><a href="${nameUrl(loc, day)}" data-day-name>${esc(dname)}</a></h2>
<p class="livlead" data-day-lead>${esc(fill(H.mapLead, { name: dname }))}</p>
<ul class="forms" data-day-forms>${fs.map((f) => `<li><b${f.l ? ` lang="${f.l}"` : ''}>${esc(f.v)}</b><span>${esc(f.l ? langName(f.l, loc) : scriptName(f.sc, loc))}</span></li>`).join('')}</ul>
<div class="legend"><span>${esc(H.legend)}</span><i class="ramp"></i><span class="lo">${esc(H.less)}</span><span class="hi">${esc(H.more)}</span></div>
<a class="btn" href="${urls.tool(loc, 'map')}?n=${encodeURIComponent(day.k)}" data-day-map>${esc(H.mapOpen)} ${icon('arrow')}</a>
</aside></div></section>

<section class="ed"><div class="wrap edi">
<article class="day"><h2 class="dhead">${esc(fill(H.aboutDay, { name: dname }))}</h2>
<dl class="facts"><div><dt>${esc(U.prof.gender)}</dt><dd>${esc(GL(U, day.g))}</dd></div>${day.b?.t ? `<div><dt>${esc(H.bearers)}</dt><dd>${fmt.format(day.b.t)}</dd></div>` : ''}${best ? `<div><dt>${esc(fill(H.peakIn, { cc: regLabel(best[0], loc, U) }))}</dt><dd>${best[1].best.y}</dd></div>` : ''}<div><dt>${esc(U.prof.forms)}</dt><dd>${fmt.format(Object.keys(day.L || {}).length + 1)}</dd></div></dl>
${wp ? `<p class="txt" lang="${loc}">${esc(wp[1].split(/(?<=[.!?。])\s/).slice(0, 2).join(' '))}</p><p class="src">${esc(fill(U.prof.meaningSrc, { title: wp[0] }))}</p>` : `<p class="txt muted">${esc(U.prof.noMeaning)}</p>`}
<p><a class="more" href="${nameUrl(loc, day)}">${esc(H.readArticle)} ${icon('arrow')}</a></p>${spark(day, loc) ? `<section class="dspark"><h3>${esc(H.bearersDec)}</h3>${spark(day, loc)}<p class="src">${esc(H.bearersDecSrc)}</p></section>` : ''}</article>
<aside class="edside">
${local && local.rs.length ? `<section><h3><a href="${urls.country(loc, local.iso)}">${esc(fill(H.localH, { cc: regionName(local.iso, loc) }))}</a></h3><div class="rows">${local.rs.map((r) => `<a href="${nameUrl(loc, r)}"><b>${esc(disp(r, loc))}</b>${icon('arrow')}</a>`).join('')}</div></section>` : ''}
</aside></div></section>

<section class="cards"><div class="wrap"><header class="sh"><h2>${esc(H.colH)}</h2><a href="${urls.collections(loc)}">${esc(H.colAll)} ${icon('arrow')}</a></header>
<div class="cgrid">${cols.map((c) => `<a class="card" href="${urls.collection(loc, c.slug)}"><b>${esc(V.col.items[c.slug]?.t || c.slug)}</b><span>${uniqD(c.items, loc, (x) => x.r).slice(0, 4).map((x) => esc(disp(x.r, loc))).join(', ')}</span></a>`).join('')}</div></div></section>

<section class="cards alt"><div class="wrap"><header class="sh"><h2>${esc(H.ctyH)}</h2><a href="${urls.countries(loc)}">${esc(H.ctyAll)} ${icon('arrow')}</a></header>
<div class="ctygrid">${cty.map((c) => `<a href="${urls.country(loc, c.iso)}"><b>${esc(regionName(c.iso, loc))}</b><span>${uniqD(c.top.filter(([r]) => r.pg).map(([r]) => r), loc).slice(0, 4).map((r) => esc(disp(r, loc))).join(', ')}</span></a>`).join('')}</div></div></section>

<section class="cards"><div class="wrap"><header class="sh"><h2>${esc(H.storyH)}</h2><a href="${urls.stories(loc)}">${esc(H.storyAll)} ${icon('arrow')}</a></header>
<div class="sgrid">${sts.map((s) => `<a class="story" href="${urls.story(loc, s.slug)}"><b>${esc(V.story.items[s.slug]?.t || s.slug)}</b><span>${esc(V.story.items[s.slug]?.lead || '')}</span></a>`).join('')}</div></div></section>`;
  return shell(ctx, { title: H.title, description: fill(H.description, { n: fmt.format(RECORDS.length) }), path: urls.home(loc), alts: alt(ctx, urls.home), body, section: 'home',
    ld: [{ '@context': 'https://schema.org', '@type': 'WebSite', name: 'Onomia', url: ctx.origin + urls.home(loc), inLanguage: loc, potentialAction: { '@type': 'SearchAction', target: `${ctx.origin}${urls.tool(loc, 'search')}?q={q}`, 'query-input': 'required name=q' } }] });
}

// ---------- name article ----------
function completeness(r, loc) {
  const parts = { meaning: !!(r.wp && Object.values(r.wp).some((x) => x[1])), forms: Object.keys(r.L || {}).length >= 5, sound: !!(r.ipa || r.au), pop: !!r.pop, bearers: (r.b?.t || 0) >= 5, variants: !!(r.var?.length) };
  return parts;
}
function profilePage(ctx, r) {
  const { loc } = ctx; const U = ui(loc); const P = U.prof; const V = U.v3; const fmt = nf(loc);
  const name = disp(r, loc); const fs = forms(r); const pf = popFacts(r);
  const lngC = (r.lng || []).filter((c) => loc === 'en' || !c.startsWith('~')); const lng = lngC.map((c) => langName(c, loc));
  const scr = (r.scr || []).filter((c) => /^[A-Z][a-z]{3}$/.test(c)).map((c) => scriptName(c, loc));
  const wpLoc = r.wp?.[loc]?.[1] ? [loc, r.wp[loc]] : null;
  const wpEn = !wpLoc && r.wp?.en?.[1] ? ['en', r.wp.en] : null;
  const wp = wpLoc || wpEn;
  const wpUrl = (l, t) => `https://${l === 'nb' ? 'no' : l}.wikipedia.org/wiki/${encodeURIComponent(t.replace(/ /g, '_'))}`;
  const popCCs = Object.keys(r.pop || {});
  const sexL = (s) => U.sex[s];
  const charts = popCCs.map((cc) => {
    const ser = popSeries(r, cc).map((s) => ({ name: sexL(s.sex), color: s.sex === 'F' ? SERIES[1] : SERIES[0], pts: s.pts }));
    const m = POPMETA[cc]; const f = pf[cc];
    return `<figure class="pchart" data-cc="${cc}"><figcaption><b>${esc(regLabel(cc, loc, U))}</b>${f.best ? ` · ${esc(fill(P.peak, { y: f.best.y, v: fmt.format(f.best.v), sex: lcN(sexL(f.best.sex), loc) }))}` : ''}${f.latest ? ` · ${esc(fill(P.latest, { y: f.latest.y, n: fmt.format(f.latest.n) }))}` : ''}</figcaption>
${lineChart(ser, { loc, label: `${name} — ${regLabel(cc, loc, U)}`, y0: m.y0, y1: m.y1 })}<ul class="legend">${ser.map((s) => `<li><i style="background:${s.color}"></i>${esc(s.name)}</li>`).join('')}</ul><p class="src">${esc(fill(P.timeSrc, { src: m.source, y0: m.y0, y1: m.y1 }))} <a href="${m.url}" rel="noopener">${esc(m.licence)}</a></p></figure>`;
  }).join('');
  const bc = Object.entries(r.b?.c || {}).filter(([iso]) => knownRegion(iso)).sort((a, b) => b[1] - a[1]); const bmax = bc[0]?.[1] || 1;
  const dec = Object.entries(r.b?.d || {}).map(([d, n]) => [+d, n]).filter(([d]) => d >= 1800); const dmax = Math.max(1, ...dec.map((x) => x[1]));
  const people = (r.p || []).map((p) => ({ l: p.l[loc] || p.l.en || Object.values(p.l)[0], d: p.d?.[loc] || '', b: p.b, x: p.x })).filter((p) => p.l);
  const vlinks = (ks) => ks.map((k) => BY.get(k)).filter(Boolean).map((v) => `<a class="chipl" href="${nameUrl(loc, v)}">${esc(disp(v, loc))}</a>`).join('');
  const best = Object.entries(pf).filter(([, f]) => f.best).sort((a, b) => b[1].total - a[1].total)[0];
  const sp = spellings(r, loc);
  const cp = completeness(r, loc); const cpN = Object.values(cp).filter(Boolean).length;
  const derived = (r.Ld || []).includes(loc);
  const faq = [];
  if (wpLoc) faq.push([fill(P.faqWhat, { name }), wpLoc[1][1].split(/(?<=[.!?。])\s/)[0]]);
  if (lng.length) faq.push([fill(P.faqOrigin, { name }), fill(P.aOrigin, { name, lng: listJoin(lng, loc) })]);
  if (best) { const [cc, f] = best; faq.push([fill(P.faqPop, { name }), fill(P.aPop, { cc: regLabel(cc, loc, U), name, y: f.best.y, v: fmt.format(f.best.v), sex: lcN(sexL(f.best.sex), loc), y1: f.latest?.y ?? POPMETA[cc].y1, n: fmt.format(f.latest?.n ?? 0) })]); }
  const items = [[U.common.home, urls.home(loc)], [V.nav.names, urls.names(loc)], [name, null]];
  const data = { k: r.k, n: name, g: r.g, b: r.b?.c || {}, pop: popCCs, f: fs.map((f) => [f.v, f.sc, f.l]) };
  const audio = (r.au || []).map(([f, l]) => `<li><button type="button" class="play" data-audio="https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(f)}" aria-label="${esc(V.prof.audio)} ${esc(l ? langName(l, loc) : f)}">${icon('play')}</button><span>${esc(l ? langName(l, loc) : V.prof.audioAny)}</span><a href="https://commons.wikimedia.org/wiki/File:${encodeURIComponent(f.replace(/ /g, '_'))}" rel="noopener">${esc(V.prof.audioSrc)}</a></li>`).join('');
  const after = (r.af || []).map(([q, lb]) => `<a href="https://www.wikidata.org/wiki/${q}" rel="noopener">${esc(lb[loc] || lb.en || Object.values(lb)[0])}</a>`);
  const body = `
<article class="prof" data-profile="${jsonAttr(data)}">
<header class="phero"><div class="wrap">${crumbs(ctx, items)}
<div class="phead"><div>
<h1 class="pname"${scriptOf(name) !== 'Latn' ? ` lang="${loc}"` : ''}>${esc(name)}</h1>
${name !== r.n ? `<p class="plat">${esc(r.n)}</p>` : ''}
${derived ? `<p class="note">${esc(V.prof.derived)}</p>` : ''}
</div>
<div class="pact"><button type="button" class="btn" data-save="${esc(r.k)}" data-label="${esc(name)}">${icon('save')}<span>${esc(P.save)}</span></button><a class="btn ghost" href="${urls.tool(loc, 'compare')}?n=${encodeURIComponent(r.k)}" data-compare="${esc(r.k)}">${icon('compare')}<span>${esc(P.compare)}</span></a><button type="button" class="btn ghost" data-share>${icon('share')}<span>${esc(P.share)}</span></button></div></div>
<dl class="pfacts">
<div><dt>${esc(P.gender)}</dt><dd>${esc(GL(U, r.g))}</dd></div>
<div><dt>${esc(P.origin)}</dt><dd>${esc(listJoin(lng.slice(0, 4), loc) || P.unknown)}</dd></div>
<div><dt>${esc(P.script)}</dt><dd>${esc(listJoin(scr, loc) || P.unknown)}</dd></div>
<div class="pipa"><dt>${esc(P.ipa)}</dt><dd>${r.ipa ? r.ipa.slice(0, 2).map(([v]) => `<code>/${esc(v)}/</code>`).join(' ') : `<em>${esc(P.unknown)}</em>`}<button type="button" class="play" ${r.au?.length ? `data-audio="https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(r.au[0][0])}"` : `data-say="${esc(r.n)}" data-lang="${(r.lng || [])[0] && /^[a-z]{2,3}$/.test(r.lng[0]) ? r.lng[0] : 'en'}"`} aria-label="${esc(U.home.play)}">${icon('play')}</button><small>${esc(r.au?.length ? V.prof.recorded : U.home.voice)}</small></dd></div>
</dl>
</div></header>
<div class="wrap pgrid">
<div class="pmain">
<section class="pblock pmean" id="meaning"><h2>${esc(P.meaning)}</h2>${wp ? `<blockquote lang="${wp[0]}">${esc(wp[1][1])}</blockquote><p class="src">${esc(fill(P.meaningSrc, { title: wp[1][0] }))} <a href="${wpUrl(wp[0], wp[1][0])}" rel="noopener">${wp[0]}.wikipedia.org</a>${wpEn ? ` · ${esc(V.prof.inEnglish)}` : ''}</p>` : `<p class="muted">${esc(P.noMeaning)}</p>`}</section>
<section class="pblock pdna" id="dna"><h2>${esc(V.prof.dna)}</h2><dl class="dna">
<div><dt>${esc(P.origin)}</dt><dd>${lngC.length ? lngC.slice(0, 10).map((c) => (/^[a-z]{2,3}$/.test(c) && originCounts().some(([x]) => x === c) ? `<a href="${urls.origin(loc, c)}">${esc(langName(c, loc))}</a>` : esc(langName(c, loc)))).join(', ') : esc(P.unknown)}</dd></div>
${after.length ? `<div><dt>${esc(V.prof.after)}</dt><dd>${after.join(', ')}</dd></div>` : ''}
${r.var?.length ? `<div><dt>${esc(P.variants)}</dt><dd class="chips">${vlinks(r.var.slice(0, 16))}</dd></div>` : ''}
${r.dif?.length ? `<div><dt>${esc(P.confused)}</dt><dd class="chips">${vlinks(r.dif)}</dd></div>` : ''}
</dl>${r.var?.length || r.dif?.length ? `<p><a class="more" href="${urls.tool(loc, 'network')}?n=${encodeURIComponent(r.k)}">${esc(U.nav.network)} ${icon('arrow')}</a></p>` : ''}</section>
<section class="pblock pspell" id="spellings"><h2>${esc(V.prof.spellings)}</h2><table class="spt"><tbody>${sp.slice(0, 24).map((s) => `<tr><th${s.ls[0] ? ` lang="${s.ls[0]}"` : ''}>${esc(s.v)}</th><td>${esc(scriptName(s.sc, loc))}</td><td>${esc(s.ls.slice(0, 6).map((l) => langName(l, loc)).join(', ') || '—')}</td></tr>`).join('')}</tbody></table>${audio ? `<h3>${esc(V.prof.audio)}</h3><ul class="audios">${audio}</ul>` : ''}<p><a class="more" href="${urls.tool(loc, 'sound')}?n=${encodeURIComponent(r.k)}">${esc(V.nav.sound)} ${icon('arrow')}</a></p></section>
<section class="pblock ptime" id="popularity"><h2>${esc(P.time)}</h2>${charts || `<p class="muted">${esc(V.prof.noTime)}</p>`}</section>
<section class="pblock pwhere" id="map"><h2>${esc(fill(P.where, { name }))}</h2>${bc.length ? `${mapSlot(`data-lmap="${esc(r.k)}"`, U, 'small', fill(U.v3.home.mapAria, { name }))}<ol class="bars">${bc.slice(0, 10).map(([iso, n]) => `<li><a href="${countryBy(iso) ? urls.country(loc, iso) : '#'}">${esc(regionName(iso, loc))}</a><i style="--w:${Math.max(2, Math.round((n / bmax) * 100))}%"></i><b>${fmt.format(n)}</b></li>`).join('')}</ol><p class="src">${esc(P.whereSrc)}</p>` : `<p class="muted">${esc(P.unknown)}</p>`}</section>
${dec.length > 3 ? `<section class="pblock pdec"><h2>${esc(P.decades)}</h2><div class="dec">${dec.map(([d, n]) => `<span style="--h:${Math.max(3, Math.round((n / dmax) * 100))}%" title="${d}: ${fmt.format(n)}"><i></i></span>`).join('')}</div><div class="decx"><span>${dec[0][0]}</span><span>${dec[dec.length - 1][0]}</span></div></section>` : ''}
${people.length ? `<section class="pblock ppeople"><h2>${esc(fill(P.people, { name }))}</h2><ul>${people.map((p) => `<li><b>${esc(p.l)}</b>${p.b ? `<code>${p.b}${p.x ? `–${p.x}` : ''}</code>` : ''}${p.d ? `<span>${esc(p.d)}</span>` : ''}</li>`).join('')}</ul></section>` : ''}
${faq.length ? `<section class="pblock pfaq"><h2>${esc(V.prof.faq)}</h2>${faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</section>` : ''}
</div>
<aside class="pside">
<nav class="toc" aria-label="${esc(V.prof.toc)}"><b>${esc(V.prof.toc)}</b><a href="#meaning">${esc(P.meaning)}</a><a href="#dna">${esc(V.prof.dna)}</a><a href="#spellings">${esc(V.prof.spellings)}</a><a href="#popularity">${esc(P.time)}</a><a href="#map">${esc(V.prof.geo)}</a></nav>
<section class="cpl"><b>${esc(V.prof.complete)}</b><p class="cpn">${cpN} / 6</p><ul>${Object.entries(cp).map(([k, v]) => `<li class="${v ? 'y' : 'n'}">${esc(V.prof.parts[k])}</li>`).join('')}</ul><p class="src">${esc(fill(V.prof.checked, { d: ctx.built }))}</p></section>
<section class="psrc"><b>${esc(P.sources)}</b><ul>${r.q.slice(0, 4).map((q) => `<li><a href="https://www.wikidata.org/wiki/${q}" rel="noopener">Wikidata ${q}</a></li>`).join('')}${wp ? `<li><a href="${wpUrl(wp[0], wp[1][0])}" rel="noopener">Wikipedia: ${esc(wp[1][0])}</a></li>` : ''}${popCCs.map((cc) => `<li><a href="${POPMETA[cc].url}" rel="noopener">${esc(POPMETA[cc].source)}</a></li>`).join('')}</ul>
<a class="report" href="mailto:${MAIL}?subject=${encodeURIComponent(`Onomia: ${r.n} (${r.k})`)}">${icon('flag')}${esc(V.prof.report)}</a></section>
</aside></div></article>`;
  const description = fill(P.description, { name, gender: GL(U, r.g).toLocaleLowerCase(loc), origin: lng.length ? fill(P.descOrigin, { lng: listJoin(lng.slice(0, 3), loc) }) : '', pop: popCCs.length ? fill(P.descPop, { cc: listJoin(popCCs.map((cc) => regLabel(cc, loc, U)), loc) }) : '' });
  const ld = [crumbLd(ctx, items), { '@context': 'https://schema.org', '@type': 'DefinedTerm', name, inDefinedTermSet: 'Onomia', url: ctx.origin + urls.name(loc, r.k), sameAs: r.q.slice(0, 3).map((q) => `https://www.wikidata.org/wiki/${q}`), ...(wpLoc ? { description: wpLoc[1][1].slice(0, 300) } : {}) }];
  if (faq.length) ld.push({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) });
  return shell(ctx, { title: fill(P.title, { name }), description, path: urls.name(loc, r.k), alts: ctx.locales.filter((l) => kept(l).has(r.k)).map((l) => [l, urls.name(l, r.k)]), body, ld, section: 'profile' });
}
function shellProfile(ctx) {
  const { loc } = ctx; const U = ui(loc);
  const body = `<article class="prof" data-client-profile><header class="phero"><div class="wrap"><h1 class="pname" data-cp-name>…</h1><p class="muted" data-cp-note>${esc(U.prof.clientNote)}</p></div></header><div class="wrap pgrid one" data-cp-body><p class="muted">${esc(U.common.loading)}</p></div></article>`;
  return shell(ctx, { title: 'Onomia', description: U.prof.clientNote, path: `/${loc}/name/`, body, robots: 'noindex,follow', section: 'profile' });
}

// ---------- tools ----------
function toolPage(ctx, t) {
  const { loc } = ctx; const U = ui(loc); const V = U.v3; const fmt = nf(loc);
  if (t === 'search') {
    const body = `<section class="tool t-search"><div class="wrap"><header class="thead"><h1 data-sq-title>${esc(V.search.h1)}</h1></header>${searchForm(U, loc, true)}<div data-tool="search"><p class="muted" data-sq-count></p><ol class="slist" data-sq-list></ol></div><noscript><p class="muted">${esc(U.common.jsNeeded)}</p></noscript></div></section>`;
    return shell(ctx, { title: `${V.search.h1} — Onomia`, description: V.search.h1, path: urls.tool(loc, t), body, section: 'search', robots: 'noindex,follow' });
  }
  const T = { map: U.map, sound: U.sound, trends: U.trends, network: U.network, discover: U.disc, compare: U.cmp, saved: U.savedP }[t];
  const n = fmt.format(RECORDS.length);
  const start = BY.get('maria') || PAGES[0];
  const inner = {
    map: `<div class="toolbar"><label class="pick"><span>${esc(T.pick)}</span><input data-pick type="search" autocomplete="off" placeholder="${esc(U.search.ph)}" value="${esc(disp(start, loc))}" data-k="${esc(start.k)}"></label><div class="seg" role="radiogroup"><label><input type="radio" name="layer" value="b" checked><span>${esc(T.layerB)}</span></label><label><input type="radio" name="layer" value="p"><span>${esc(T.layerP)}</span></label></div></div>
<div class="mapwrap"><div class="worldmap" data-worldmap></div><aside class="mside" data-mside><h2>${esc(T.top)}</h2><ol data-mlist></ol><p class="src" data-msrc>${esc(fill(T.src, { y: ctx.built.slice(0, 4) }))}</p></aside></div>`,
    trends: `<div class="toolbar"><label><span>${esc(T.country)}</span><select data-cc>${Object.entries(POPMETA).map(([cc, m]) => `<option value="${cc}">${esc(regLabel(cc, loc, U))} · ${m.y0}–${m.y1}</option>`).join('')}</select></label><div class="seg" role="radiogroup"><label><input type="radio" name="metric" value="s" checked><span>${esc(T.share)}</span></label><label><input type="radio" name="metric" value="c"><span>${esc(T.count)}</span></label></div><label class="pick"><span>${esc(T.add)}</span><input data-add type="search" autocomplete="off" placeholder="${esc(U.search.ph)}"></label></div>
<div class="tnames" data-tnames></div><figure class="tchart" data-tchart></figure><div class="brush" data-brush></div><p class="src" data-tsrc></p><p class="muted">${esc(V.trendsLimits)}</p>`,
    network: `<div class="toolbar"><label class="pick"><span>${esc(U.search.modes.name)}</span><input data-pick type="search" autocomplete="off" placeholder="${esc(U.search.ph)}"></label><ul class="legend"><li><i class="lv"></i>${esc(T.legendV)}</li><li><i class="ld"></i>${esc(T.legendD)}</li></ul></div><div class="graph" data-graph></div>`,
    sound: `<div class="toolbar"><label class="pick"><span>${esc(T.add)}</span><input data-add type="search" autocomplete="off" placeholder="${esc(U.search.ph)}"></label></div><div class="slab" data-slab></div><p class="muted">${esc(V.soundNote)}</p>`,
    discover: `<form class="dform" data-dform>
<fieldset><legend>${esc(T.gender)}</legend><div class="seg"><label><input type="radio" name="g" value="" checked><span>${esc(T.any)}</span></label><label><input type="radio" name="g" value="m"><span>${esc(U.g.m)}</span></label><label><input type="radio" name="g" value="f"><span>${esc(U.g.f)}</span></label><label><input type="radio" name="g" value="u"><span>${esc(U.g.u)}</span></label></div></fieldset>
<label><span>${esc(T.origin)}</span><select name="o"><option value="">${esc(T.any)}</option>${originCounts().slice(0, 80).map(([c, k]) => `<option value="${esc(c)}">${esc(langName(c, loc))} (${k})</option>`).join('')}</select></label>
<label><span>${esc(T.country)}</span><select name="c"><option value="">${esc(T.any)}</option>${countries().filter((c) => knownRegion(c.iso)).map((c) => [c.iso, regionName(c.iso, loc)]).sort((a, b) => a[1].localeCompare(b[1], loc)).map(([iso, nm]) => `<option value="${iso}">${esc(nm)}</option>`).join('')}</select></label>
<label><span>${esc(T.first)}</span><input name="first" maxlength="3" autocomplete="off"></label><label><span>${esc(T.last)}</span><input name="last" maxlength="4" autocomplete="off"></label>
<label><span>${esc(T.syl)}</span><select name="syl"><option value="">${esc(T.any)}</option>${[1, 2, 3, 4, 5].map((x) => `<option>${x}</option>`).join('')}</select></label>
<label><span>${esc(T.len)}</span><select name="len"><option value="">${esc(T.any)}</option><option value="1-4">≤ 4</option><option value="5-6">5–6</option><option value="7-8">7–8</option><option value="9-30">9+</option></select></label>
<label><span>${esc(T.pop)}</span><select name="pop"><option value="">${esc(T.popAny)}</option><option value="t">${esc(V.finder.popTop)}</option><option value="r">${esc(T.popRare)}</option><option value="h">${esc(T.popHist)}</option><option value="n">${esc(T.popNone)}</option></select></label>
<label><span>${esc(T.similar)}</span><input name="like" placeholder="${esc(T.similarPh)}" autocomplete="off"></label>
<label><span>${esc(T.sort)}</span><select name="sort"><option value="s">${esc(T.sortScore)}</option><option value="a">${esc(T.sortAz)}</option><option value="l">${esc(T.sortLen)}</option></select></label>
<div class="dact"><button type="reset" class="btn ghost">${esc(T.reset)}</button><button type="button" class="btn ghost" data-random>${icon('shuffle')}<span>${esc(T.random)}</span></button></div>
<input type="hidden" name="q"><input type="hidden" name="mode">
</form><div class="dres"><p class="dcount" data-dcount aria-live="polite"></p><ol class="dlist" data-dlist></ol><button type="button" class="btn ghost" data-dmore hidden>${esc(T.more)}</button></div>`,
    compare: `<div class="toolbar"><label class="pick"><span>${esc(T.add)}</span><input data-add type="search" autocomplete="off" placeholder="${esc(U.search.ph)}"></label><button type="button" class="btn ghost" data-clear>${esc(T.clear)}</button><button type="button" class="btn" data-sharecmp>${icon('share')}<span>${esc(T.share)}</span></button></div><div class="cmp" data-cmp><p class="muted">${esc(T.empty)}</p></div>`,
    saved: `<div class="toolbar"><button type="button" class="btn" data-newcol>${icon('plus')}<span>${esc(T.new)}</span></button><a class="btn ghost" href="${urls.tool(loc, 'compare')}" data-cmpsaved>${icon('compare')}<span>${esc(V.saved.compareAll)}</span></a></div><div class="cols" data-cols><p class="muted">${esc(T.empty)}</p></div>`,
  }[t];
  const h1 = { discover: V.nav.finder, sound: V.nav.sound, saved: V.saved.h1 }[t] || T.h1;
  const body = `<section class="tool t-${t}"><div class="wrap"><header class="thead"><h1>${esc(h1)}</h1><p class="lead">${esc(fill(T.lead, { n }))}</p></header><div data-tool="${t}">${inner}</div><noscript><p class="muted">${esc(U.common.jsNeeded)}</p></noscript></div></section>`;
  return shell(ctx, { title: fill(T.title, { n }), description: fill(T.description, { n }), path: urls.tool(loc, t), alts: alt(ctx, (l) => urls.tool(l, t)), body, section: t, robots: t === 'saved' ? 'noindex,follow' : undefined });
}

// ---------- name lists ----------
function nameRow(loc, r, U, extra = '') {
  const d = disp(r, loc);
  return `<li><a href="${nameUrl(loc, r)}"><b>${esc(d)}</b>${d !== r.n ? `<span class="lat">${esc(r.n)}</span>` : ''}<span class="g g-${r.g}" title="${esc(GL(U, r.g))}">${esc(U.g[`${r.g}Short`] || '')}</span>${extra}</a></li>`;
}
function nameList(loc, rs, U, extra) { return `<ol class="nlist">${rs.map((r) => nameRow(loc, r, U, extra ? extra(r) : '')).join('')}</ol>`; }
const metaOf = (loc) => (r) => { const o = (r.lng || []).filter((c) => !c.startsWith('~'))[0]; return o ? `<span class="o">${esc(langName(o, loc))}</span>` : ''; };

function azNav(loc, cur, U) {
  const lt = lettersOf(loc); const V = U.v3;
  const a = (g, label) => `<a href="${urls.letter(loc, letterKey(g))}"${g === cur ? ' aria-current="page"' : ''}>${esc(label)}</a>`;
  return `<nav class="az" aria-label="${esc(V.home.alpha)}">${lt.primary.map((g) => a(g, g)).join('')}</nav>${lt.latin.length ? `<nav class="az az2" aria-label="${esc(V.letters.latin)}"><span>${esc(V.letters.latin)}</span>${lt.latin.map((g) => a(g, g)).join('')}</nav>` : ''}${lt.others.length ? `<nav class="az az2" aria-label="${esc(V.letters.other)}"><span>${esc(V.letters.other)}</span>${lt.others.map((g) => a(g, scriptName(g.slice(3), loc) === g.slice(3) ? V.letters.otherScript : scriptName(g.slice(3), loc))).join('')}</nav>` : ''}`;
}
function letterPage(ctx, key) {
  const { loc } = ctx; const U = ui(loc); const V = U.v3; const fmt = nf(loc);
  const lt = lettersOf(loc);
  const g = key === 'other' ? 'sc-x' : /^[a-z]+$/.test(key) && key.length > 1 && !/^u[0-9a-f]+$/.test(key) ? `sc-${key[0].toUpperCase()}${key.slice(1)}` : slugLetter(key);
  if (!g || !lt.cnt.get(g)) return null;
  const all = RECORDS.filter((r) => groupOf(r, loc) === g);
  const pages = all.filter((r) => r.pg).sort((a, b) => disp(a, loc).localeCompare(disp(b, loc), loc));
  const label = g === 'sc-x' ? V.letters.otherScript : g.startsWith('sc-') ? scriptName(g.slice(3), loc) : g;
  const items = [[U.common.home, urls.home(loc)], [V.nav.names, urls.names(loc)], [label, null]];
  const body = `<section class="list"><div class="wrap">${crumbs(ctx, items)}<h1>${esc(fill(V.letters.title, { l: label }))}</h1>${azNav(loc, g, U)}
<p class="lcount">${fill(esc(V.letters.count), { n: `<b>${fmt.format(all.length)}</b>`, p: `<b>${fmt.format(pages.length)}</b>` })}</p>
<h2 class="lh">${esc(V.letters.pagesOnly)}</h2>${pages.length ? nameList(loc, pages, U, metaOf(loc)) : `<p class="muted">${esc(V.letters.noPages)}</p>`}
${all.length > pages.length ? `<h2 class="lh">${esc(fill(V.letters.all, { n: fmt.format(all.length - pages.length) }))}</h2><div class="allnames" data-letter="${esc(letterKey(g))}" data-total="${all.length - pages.length}"><button type="button" class="btn ghost" data-load-letter>${esc(V.letters.allLoad)}</button><ol class="nlist mini" data-letter-list></ol></div>` : ''}
</div></section>`;
  return shell(ctx, { title: fill(V.letters.title, { l: label }), description: fill(V.letters.desc, { n: fmt.format(all.length), l: label }), path: urls.letter(loc, letterKey(g)), body, ld: [crumbLd(ctx, items)], section: 'names' });
}
function namesIndex(ctx) {
  const { loc } = ctx; const U = ui(loc); const V = U.v3; const fmt = nf(loc); const lt = lettersOf(loc);
  const items = [[U.common.home, urls.home(loc)], [V.nav.names, null]];
  const groups = [...lt.primary, ...lt.latin].map((g) => [g, RECORDS.filter((r) => r.pg && groupOf(r, loc) === g).sort((a, b) => b.sc - a.sc).slice(0, 12)]).filter(([, rs]) => rs.length);
  const body = `<section class="list"><div class="wrap">${crumbs(ctx, items)}<h1>${esc(V.letters.index)}</h1><p class="lead">${fill(esc(V.letters.indexLead), { n: `<b>${fmt.format(RECORDS.length)}</b>` })}</p>${azNav(loc, null, U)}
<div class="azgrid">${groups.map(([g, rs]) => `<section><h2><a href="${urls.letter(loc, letterKey(g))}">${esc(g)}</a><small>${fmt.format(lt.cnt.get(g))}</small></h2><p>${rs.map((r) => chipName(loc, r)).join(' ')}</p></section>`).join('')}</div>
<section class="glinks"><h2>${esc(V.letters.byGender)}</h2><p><a class="btn ghost" href="/${loc}/girls/">${esc(U.lists.girls)}</a> <a class="btn ghost" href="/${loc}/boys/">${esc(U.lists.boys)}</a> <a class="btn ghost" href="/${loc}/unisex/">${esc(U.lists.unisex)}</a> <a class="btn ghost" href="/${loc}/origins/">${esc(U.lists.origins)}</a></p></section>
</div></section>`;
  return shell(ctx, { title: V.letters.index, description: fill(V.letters.indexDesc, { n: fmt.format(RECORDS.length) }), path: urls.names(loc), alts: alt(ctx, urls.names), body, ld: [crumbLd(ctx, items)], section: 'names' });
}
function genderPage(ctx, gk) {
  const { loc } = ctx; const U = ui(loc); const V = U.v3; const g = { boys: 'm', girls: 'f', unisex: 'u' }[gk];
  const label = U.lists[gk]; const rs = PAGES.filter((r) => (g === 'u' ? r.g === 'u' || r.g.length === 2 : r.g === g)).sort((a, b) => b.sc - a.sc).slice(0, 500);
  const items = [[U.common.home, urls.home(loc)], [V.nav.names, urls.names(loc)], [label, null]];
  const body = `<section class="list"><div class="wrap">${crumbs(ctx, items)}<h1>${esc(label)}</h1><p class="muted">${esc(fill(U.lists.count, { n: rs.length }))}</p>${nameList(loc, rs, U, metaOf(loc))}</div></section>`;
  return shell(ctx, { title: fill(U.lists.genderTitle, { g: label }), description: fill(U.lists.genderDesc, { n: rs.length, g: lcN(label, loc) }), path: `/${loc}/${gk}/`, alts: alt(ctx, (l) => `/${l}/${gk}/`), body, ld: [crumbLd(ctx, items)], section: 'names' });
}
function originsPage(ctx) {
  const { loc } = ctx; const U = ui(loc); const fmt = nf(loc);
  const items = [[U.common.home, urls.home(loc)], [U.lists.origins, null]];
  const oc = originCounts(); const max = oc[0]?.[1] || 1;
  const body = `<section class="list"><div class="wrap">${crumbs(ctx, items)}<h1>${esc(U.lists.originsTitle)}</h1><ol class="bars obars">${oc.map(([c, n]) => `<li><a href="${urls.origin(loc, c)}">${esc(langName(c, loc))}</a><i style="--w:${Math.max(2, Math.round((n / max) * 100))}%"></i><b>${fmt.format(n)}</b></li>`).join('')}</ol></div></section>`;
  return shell(ctx, { title: U.lists.originsTitle, description: U.lists.originsDesc, path: `/${loc}/origins/`, alts: alt(ctx, (l) => `/${l}/origins/`), body, ld: [crumbLd(ctx, items)], section: 'names' });
}
function originPage(ctx, c) {
  const { loc } = ctx; const U = ui(loc); const lng = langName(c, loc);
  const rs = PAGES.filter((r) => (r.lng || []).includes(c)).sort((a, b) => b.sc - a.sc);
  const t = fill(U.lists.originTitle, { lng });
  const items = [[U.common.home, urls.home(loc)], [U.lists.origins, `/${loc}/origins/`], [lng, null]];
  const body = `<section class="list"><div class="wrap">${crumbs(ctx, items)}<h1>${esc(t)}</h1><p class="muted">${esc(fill(U.lists.count, { n: rs.length }))}</p>${nameList(loc, rs, U)}</div></section>`;
  return shell(ctx, { title: t, description: fill(U.lists.originDesc, { n: rs.length, lng }), path: urls.origin(loc, c), alts: alt(ctx, (l) => urls.origin(l, c)), body, ld: [crumbLd(ctx, items)], section: 'names' });
}

// ---------- countries ----------
function countriesPage(ctx) {
  const { loc } = ctx; const U = ui(loc); const V = U.v3; const fmt = nf(loc);
  const cs = countries().filter((c) => knownRegion(c.iso)).map((c) => ({ ...c, nm: regionName(c.iso, loc) })).sort((a, b) => b.people - a.people);
  const items = [[U.common.home, urls.home(loc)], [V.nav.countries, null]];
  const body = `<section class="list"><div class="wrap">${crumbs(ctx, items)}<h1>${esc(V.cty.indexH)}</h1><p class="lead">${esc(V.cty.indexLead)}</p>
<div class="ctygrid big">${cs.map((c) => `<a href="${urls.country(loc, c.iso)}"><b>${esc(c.nm)}</b><span>${uniqD(c.top.filter(([r]) => r.pg).map(([r]) => r), loc).slice(0, 5).map((r) => esc(disp(r, loc))).join(', ')}</span><small>${esc(fill(V.cty.n, { n: fmt.format(c.names) }))}${registersOf(c.iso).length ? ` · ${esc(V.cty.reg)}` : ''}</small></a>`).join('')}</div></div></section>`;
  return shell(ctx, { title: V.cty.indexTitle, description: V.cty.indexLead, path: urls.countries(loc), alts: alt(ctx, urls.countries), body, ld: [crumbLd(ctx, items)], section: 'countries' });
}
function countryPage(ctx, iso) {
  const { loc } = ctx; const U = ui(loc); const V = U.v3; const fmt = nf(loc);
  const c = countryBy(iso); if (!c || !knownRegion(iso)) return null;
  const nm = regionName(iso, loc);
  const regs = registersOf(iso);
  const items = [[U.common.home, urls.home(loc)], [V.nav.countries, urls.countries(loc)], [nm, null]];
  const regBlocks = regs.map((cc) => { const m = POPMETA[cc]; const F = latestTop(cc, 'F', 20), M = latestTop(cc, 'M', 20); const tab = (rows) => `<ol class="rank">${rows.map(([r, n]) => `<li><a href="${nameUrl(loc, r)}">${esc(disp(r, loc))}</a>${disp(r, loc) !== r.n ? `<small>${esc(r.n)}</small>` : ''}<b>${fmt.format(n)}</b></li>`).join('')}</ol>`;
    return `<section class="pblock"><h2>${esc(fill(V.cty.popH, { y: m.y1 }))}${cc === 'qc' || cc === 'gb' ? ` · ${esc(regLabel(cc, loc, U))}` : ''}</h2><div class="two"><div><h3>${esc(V.cty.girls)}</h3>${tab(F)}</div><div><h3>${esc(V.cty.boys)}</h3>${tab(M)}</div></div><p class="src">${esc(fill(V.cty.popSrc, { src: m.source }))} <a href="${m.url}" rel="noopener">${esc(m.licence)}</a> · <a href="${urls.tool(loc, 'trends')}?cc=${cc}">${esc(U.nav.trends)}</a></p></section>`; }).join('');
  // records with the same spelling in this language (Aleksandr / Alexander → «Александр») are one name to the reader
  const merged = new Map(); for (const [r, n] of c.top) { const d = disp(r, loc); const m = merged.get(d); if (m) { m[1] += n; if (!m[0].pg && r.pg) m[0] = r; } else merged.set(d, [r, n]); }
  const top = [...merged.values()].sort((a, b) => b[1] - a[1]).slice(0, 60);
  const max = top[0]?.[1] || 1;
  const body = `<section class="list cty"><div class="wrap">${crumbs(ctx, items)}<div class="ctyhead"><div><h1>${esc(fill(V.cty.h1, { cc: nm }))}</h1><p class="lead">${esc(fill(V.cty.lead, { cc: nm, n: fmt.format(c.names), p: fmt.format(c.people) }))}</p></div>
<div class="ctymap">${GEO.c[iso] ? mapSlot(`data-lmap-iso="${iso}"`, U, 'small', nm) : ''}</div></div>
${regBlocks}
<section class="pblock"><h2>${esc(fill(V.cty.bearH, { cc: nm }))}</h2><ol class="bars cols2">${top.map(([r, n]) => `<li><a href="${nameUrl(loc, r)}">${esc(disp(r, loc))}</a><i style="--w:${Math.max(2, Math.round((n / max) * 100))}%"></i><b>${fmt.format(n)}</b></li>`).join('')}</ol><p class="src">${esc(fill(V.cty.bearSrc, { cc: nm }))}</p></section>
</div></section>`;
  return shell(ctx, { title: fill(V.cty.title, { cc: nm }), description: fill(V.cty.desc, { cc: nm, n: fmt.format(c.names) }), path: urls.country(loc, iso), alts: alt(ctx, (l) => urls.country(l, iso)), body, ld: [crumbLd(ctx, items)], section: 'countries' });
}

// ---------- collections ----------
function whyText(x, loc, U) {
  const V = U.v3.col.why; const fmt = nf(loc); const [k, ...a] = x.why;
  if (k === 'langs') return fill(V.langs, { n: a[0] });
  if (k === 'rise') return fill(V.rise, { cc: regLabel(a[0], loc, U), x: fmt.format(a[1]), y0: a[2], y1: a[3] });
  if (k === 'peak') return fill(V.peak, { cc: regLabel(a[0], loc, U), y: a[1] });
  if (k === 'len') return fill(V.len, { n: a[0] });
  if (k === 'girls') return fill(V.girls, { p: a[0] });
  if (k === 'wp') return V.wp;
  return '';
}
function collectionsPage(ctx) {
  const { loc } = ctx; const U = ui(loc); const V = U.v3;
  const items = [[U.common.home, urls.home(loc)], [V.nav.collections, null]];
  const cs = collections();
  const group = (kind) => cs.filter((c) => c.kind === kind).map((c) => `<a class="card" href="${urls.collection(loc, c.slug)}"><b>${esc(V.col.items[c.slug].t)}</b><span>${esc(V.col.items[c.slug].d)}</span><em>${uniqD(c.items, loc, (x) => x.r).slice(0, 5).map((x) => esc(disp(x.r, loc))).join(', ')}</em></a>`).join('');
  const body = `<section class="list"><div class="wrap">${crumbs(ctx, items)}<h1>${esc(V.col.indexH)}</h1><p class="lead">${esc(V.col.indexLead)}</p>
<h2 class="lh">${esc(V.col.dataH)}</h2><div class="cgrid">${group('data')}</div>
<h2 class="lh">${esc(V.col.meaningH)}</h2><p class="muted">${esc(V.col.meaningNote)}</p><div class="cgrid">${group('meaning')}</div>
<h2 class="lh">${esc(V.col.moreH)}</h2><p><a class="btn ghost" href="/${loc}/origins/">${esc(U.lists.origins)}</a> <a class="btn ghost" href="${urls.countries(loc)}">${esc(V.nav.countries)}</a></p>
</div></section>`;
  return shell(ctx, { title: V.col.indexTitle, description: V.col.indexLead, path: urls.collections(loc), alts: alt(ctx, urls.collections), body, ld: [crumbLd(ctx, items)], section: 'collections' });
}
function collectionPage(ctx, slug) {
  const { loc } = ctx; const U = ui(loc); const V = U.v3; const c = collectionBy(slug); if (!c) return null;
  const T = V.col.items[slug];
  const items = [[U.common.home, urls.home(loc)], [V.nav.collections, urls.collections(loc)], [T.t, null]];
  const body = `<section class="list"><div class="wrap">${crumbs(ctx, items)}<h1>${esc(T.t)}</h1><p class="lead">${esc(T.d)}</p>${c.kind === 'meaning' ? `<p class="muted">${esc(V.col.meaningNote)}</p>` : ''}
<ol class="clist">${uniqD(c.items, loc, (x) => x.r).map((x) => `<li><a href="${nameUrl(loc, x.r)}"><b>${esc(disp(x.r, loc))}</b>${disp(x.r, loc) !== x.r.n ? `<span class="lat">${esc(x.r.n)}</span>` : ''}<span class="g g-${x.r.g}">${esc(U.g[`${x.r.g}Short`] || '')}</span><em>${esc(whyText(x, loc, U))}</em></a></li>`).join('')}</ol></div></section>`;
  return shell(ctx, { title: fill(V.col.title, { t: T.t }), description: T.d, path: urls.collection(loc, slug), alts: alt(ctx, (l) => urls.collection(l, slug)), body, ld: [crumbLd(ctx, items), { '@context': 'https://schema.org', '@type': 'ItemList', name: T.t, numberOfItems: c.items.length, itemListElement: c.items.slice(0, 30).map((x, i) => ({ '@type': 'ListItem', position: i + 1, name: disp(x.r, loc), url: x.r.pg ? ctx.origin + urls.name(loc, x.r.k) : undefined })) }], section: 'collections' });
}

// ---------- stories ----------
function storiesPage(ctx) {
  const { loc } = ctx; const U = ui(loc); const V = U.v3;
  const items = [[U.common.home, urls.home(loc)], [V.story.index, null]];
  const body = `<section class="list"><div class="wrap">${crumbs(ctx, items)}<h1>${esc(V.story.indexH)}</h1><p class="lead">${esc(V.story.indexLead)}</p><div class="sgrid">${stories().map((s) => `<a class="story" href="${urls.story(loc, s.slug)}"><b>${esc(V.story.items[s.slug].t)}</b><span>${esc(V.story.items[s.slug].lead)}</span></a>`).join('')}</div></div></section>`;
  return shell(ctx, { title: V.story.indexTitle, description: V.story.indexLead, path: urls.stories(loc), alts: alt(ctx, urls.stories), body, ld: [crumbLd(ctx, items)], section: 'stories' });
}
function storyPage(ctx, slug) {
  const { loc } = ctx; const U = ui(loc); const V = U.v3; const S = V.story; const s = storyBy(slug); if (!s) return null;
  const T = S.items[slug]; const fmt = nf(loc); const pct = (x) => `${Math.round(x * 100)}%`;
  const nm = (r) => `<a href="${nameUrl(loc, r)}">${esc(disp(r, loc))}</a>${disp(r, loc) !== r.n ? ` <small>${esc(r.n)}</small>` : ''}`;
  let main = '';
  if (s.kind === 'table') main = `<table class="dt"><thead><tr><th>#</th><th>${esc(S.cols.name)}</th><th>${esc(S.cols.langs)}</th><th>${esc(S.cols.scripts)}</th></tr></thead><tbody>${s.rows.map((x, i) => `<tr><td>${i + 1}</td><td>${nm(x.r)}</td><td>${x.langs}</td><td>${x.scripts}</td></tr>`).join('')}</tbody></table><p class="src">${esc(S.srcLabels)}</p>`;
  if (s.kind === 'decades') main = `<table class="dt"><thead><tr><th>${esc(S.cols.decade)}</th><th>${esc(S.cols.girls)}</th><th>${esc(S.cols.boys)}</th></tr></thead><tbody>${s.dec.map((d) => `<tr><td>${d.d}s</td><td>${d.top.F.map(([r, n]) => `${nm(r)} <small>${fmt.format(n)}</small>`).join(', ')}</td><td>${d.top.M.map(([r, n]) => `${nm(r)} <small>${fmt.format(n)}</small>`).join(', ')}</td></tr>`).join('')}</tbody></table><p class="src">${esc(POPMETA.fr.source)} · ${esc(POPMETA.fr.licence)}</p>`;
  if (s.kind === 'latest') main = s.regs.map((g) => `<section class="pblock"><h2>${esc(regLabel(g.cc, loc, U))} · ${g.y}</h2><div class="two"><div><h3>${esc(S.cols.girls)}</h3><ol class="rank">${g.F.map(([r, n]) => `<li>${nm(r)}<b>${fmt.format(n)}</b></li>`).join('')}</ol></div><div><h3>${esc(S.cols.boys)}</h3><ol class="rank">${g.M.map(([r, n]) => `<li>${nm(r)}<b>${fmt.format(n)}</b></li>`).join('')}</ol></div></div><p class="src">${esc(POPMETA[g.cc].source)}</p></section>`).join('');
  if (s.kind === 'comeback') main = `<table class="dt"><thead><tr><th>${esc(S.cols.name)}</th><th>${esc(S.cols.where)}</th><th>${esc(S.cols.peak)}</th><th>${esc(S.cols.low)}</th><th>${esc(S.cols.now)}</th></tr></thead><tbody>${s.rows.map((o) => `<tr><td>${nm(o.r)}</td><td>${esc(regLabel(o.cc, loc, U))}</td><td>${o.pky}: ${fmt.format(Math.round(o.pk))}</td><td>${o.loy}: ${fmt.format(Math.round(o.lo))}</td><td>${o.y1}: ${fmt.format(Math.round(o.now))}</td></tr>`).join('')}</tbody></table><p class="src">${esc(S.srcShare)}</p>`;
  if (s.kind === 'shift') main = `<table class="dt"><thead><tr><th>${esc(S.cols.name)}</th><th>${esc(S.cols.where)}</th><th>${esc(S.cols.then)}</th><th>${esc(S.cols.now)}</th></tr></thead><tbody>${s.rows.map((o) => `<tr><td>${nm(o.r)}</td><td>${esc(regLabel(o.cc, loc, U))}</td><td>${o.a0}–${o.a1}: ${esc(fill(S.cols.girlsPct, { p: pct(o.p0) }))}</td><td>${o.b0}–${o.b1}: ${esc(fill(S.cols.girlsPct, { p: pct(o.p1) }))}</td></tr>`).join('')}</tbody></table><p class="src">${esc(S.srcRegs)}</p>`;
  if (s.kind === 'families') main = s.rows.map((x) => `<section class="pblock fam"><h2>${nm(x.r)} <small>${esc(fill(S.cols.members, { n: x.vars.length + 1 }))}</small></h2><p class="chips">${x.vars.map((v) => `<a class="chipl" href="${nameUrl(loc, v)}">${esc(disp(v, loc))}</a>`).join('')}</p></section>`).join('') + `<p class="src">${esc(S.srcVariants)}</p>`;
  const items = [[U.common.home, urls.home(loc)], [S.index, urls.stories(loc)], [T.t, null]];
  const body = `<article class="list story-a"><div class="wrap narrowish">${crumbs(ctx, items)}<h1>${esc(T.t)}</h1><p class="lead">${esc(T.lead)}</p>${T.body ? `<p>${esc(T.body)}</p>` : ''}${main}
<p class="more"><a href="${urls.stories(loc)}">${esc(S.all)} ${icon('arrow')}</a></p></div></article>`;
  return shell(ctx, { title: `${T.t} — Onomia`, description: T.lead, path: urls.story(loc, slug), alts: alt(ctx, (l) => urls.story(l, slug)), body, ld: [crumbLd(ctx, items), { '@context': 'https://schema.org', '@type': 'Article', headline: T.t, description: T.lead, inLanguage: loc, dateModified: ctx.built, author: { '@type': 'Organization', name: 'Onomia' }, isBasedOn: Object.values(POPMETA).map((m) => m.url) }], section: 'stories' });
}

// ---------- today ----------
function todayPage(ctx) {
  const { loc } = ctx; const U = ui(loc); const V = U.v3; const T = V.today;
  const day = pickOfDay(); const cols = collections(); const sts = stories(); const cs = countries().filter((c) => knownRegion(c.iso));
  const di = dayIndex(new Date());
  const col = cols[di % cols.length]; const st = sts[di % sts.length]; const ct = cs[di % Math.min(cs.length, 60)];
  const rise = collectionBy('rising')?.items[di % (collectionBy('rising')?.items.length || 1)];
  const items = [[U.common.home, urls.home(loc)], [V.nav.today, null]];
  const wp = day.wp?.[loc]?.[1] ? day.wp[loc] : null;
  const body = `<section class="list today" data-today-page><div class="wrap">${crumbs(ctx, items)}<h1>${esc(T.h1)}</h1><p class="lead">${esc(T.lead)}</p>
<div class="tgrid">
<article class="tcard big"><p class="kick">${esc(T.nameH)}</p><h2><a href="${nameUrl(loc, day)}" data-day-name>${esc(disp(day, loc))}</a></h2><p class="txt" data-day-lead>${wp ? esc(wp[1].split(/(?<=[.!?。])\s/)[0]) : esc(U.prof.noMeaning)}</p><div class="tmap">${mapSlot(`data-lmap="${esc(day.k)}" data-day-lmap`, U, 'small', disp(day, loc))}</div></article>
${rise ? `<article class="tcard"><p class="kick">${esc(T.risingH)}</p><h2>${chipName(loc, rise.r)}</h2><p>${esc(whyText(rise, loc, U))}</p></article>` : ''}
<article class="tcard"><p class="kick">${esc(T.colH)}</p><h2><a href="${urls.collection(loc, col.slug)}">${esc(V.col.items[col.slug].t)}</a></h2><p>${uniqD(col.items, loc, (x) => x.r).slice(0, 6).map((x) => chipName(loc, x.r)).join(', ')}</p></article>
<article class="tcard"><p class="kick">${esc(T.ctyH)}</p><h2><a href="${urls.country(loc, ct.iso)}">${esc(regionName(ct.iso, loc))}</a></h2><p>${uniqD(ct.top.filter(([r]) => r.pg).map(([r]) => r), loc).slice(0, 6).map((r) => chipName(loc, r)).join(', ')}</p></article>
<article class="tcard"><p class="kick">${esc(T.storyH)}</p><h2><a href="${urls.story(loc, st.slug)}">${esc(V.story.items[st.slug].t)}</a></h2><p>${esc(V.story.items[st.slug].lead)}</p></article>
</div><p class="muted">${esc(T.note)}</p></div></section>`;
  return shell(ctx, { title: T.title, description: T.lead, path: urls.today(loc), alts: alt(ctx, urls.today), body, ld: [crumbLd(ctx, items)], section: 'today' });
}

// ---------- info, 404 ----------
function infoPage(ctx, p) {
  const { loc } = ctx; const U = ui(loc); const fmt = nf(loc);
  const ipaN = RECORDS.filter((r) => r.ipa).length;
  let html = fill(U.body[p], { n: fmt.format(RECORDS.length), ipa: fmt.format(ipaN) });
  if (p === 'methodology') html += methodExtra(loc, U);
  if (p === 'privacy') html = adPrivacy(html, loc, 'Onomia');
  const items = [[U.common.home, urls.home(loc)], [U.pages[p].h, null]];
  const body = `<section class="info"><div class="wrap narrow">${crumbs(ctx, items)}<h1>${esc(U.pages[p].h)}</h1><div class="prose">${html}${p === 'contact' ? `<p><a class="btn" href="mailto:${MAIL}">${MAIL}</a></p>` : ''}</div></div></section>`;
  return shell(ctx, { title: `${U.pages[p].h} — Onomia`, description: U.pages[p].h, path: urls.page(loc, p), alts: alt(ctx, (l) => urls.page(l, p)), body, ld: [crumbLd(ctx, items)], section: 'info' });
}
// Coverage table on the method page: what the base really holds today.
function methodExtra(loc, U) {
  const V = U.v3.cov; const fmt = nf(loc);
  const withLoc = (l) => RECORDS.filter((r) => r.L?.[l] || l === 'en').length;
  const rows = [[V.names, RECORDS.length], [V.pages, PAGES.length], [V.meaning, PAGES.filter((r) => r.wp?.[loc]?.[1]).length], [V.ipa, RECORDS.filter((r) => r.ipa).length], [V.audio, RECORDS.filter((r) => r.au).length], [V.pop, RECORDS.filter((r) => r.pop).length], [V.statOnly, RECORDS.filter((r) => r.src === 'stat').length], [fill(V.spelled, { l: NATIVE[loc] }), withLoc(loc)]];
  return `<h2>${esc(V.h)}</h2><table class="dt"><tbody>${rows.map(([t, n]) => `<tr><th>${esc(t)}</th><td>${fmt.format(n)}</td></tr>`).join('')}</tbody></table><h3>${esc(V.regs)}</h3><ul>${Object.entries(POPMETA).map(([cc, m]) => `<li><a href="${m.url}" rel="noopener">${esc(m.source)}</a> — ${m.y0}–${m.y1}, ${esc(m.licence)}${m.note ? `. ${esc(m.note)}` : ''}</li>`).join('')}</ul>`;
}
export function notFound(ctx) {
  const U = ui(ctx.loc);
  // A name without a page in this language opens in the live profile of the same language.
  const body = `<script>(function(m){if(m)location.replace('/'+m[1]+'/name/?n='+encodeURIComponent(decodeURIComponent(m[2])))})(/^\\/([a-z]{2})\\/name\\/([^/]+)\\/?$/.exec(location.pathname))</script><section class="info nf"><div class="wrap narrow"><p class="nfword" aria-hidden="true">404</p><h1>${esc(U.nf.h1)}</h1><p>${esc(U.nf.body)}</p>${searchForm(U, ctx.loc, true)}<p><a class="btn" href="${urls.home(ctx.loc)}">${esc(U.nf.home)}</a></p></div></section>`;
  return shell(ctx, { title: U.nf.title, description: U.nf.body, path: `/${ctx.loc}/404/`, body, robots: 'noindex' });
}

// ---------- routing ----------
export async function route(ctx, path) {
  const m = path.match(/^\/([a-z]{2})\/(.*)$/); if (!m) return { status: 404 };
  const rest = m[2]; let mm; let html = null;
  if (rest === '') html = homePage(ctx);
  else if ((mm = rest.match(/^name\/([a-z0-9-]+)\/$/))) { const r = BY.get(mm[1]); html = r && r.pg ? profilePage(ctx, r) : null; }
  else if (rest === 'name/') html = shellProfile(ctx);
  else if (rest === 'names/') html = namesIndex(ctx);
  else if ((mm = rest.match(/^names\/([a-z0-9]+)\/$/))) html = letterPage(ctx, mm[1]);
  else if ((mm = rest.match(/^(boys|girls|unisex)\/$/))) html = genderPage(ctx, mm[1]);
  else if (rest === 'origins/') html = originsPage(ctx);
  else if ((mm = rest.match(/^origin\/([a-z]{2,3})\/$/))) html = originPage(ctx, mm[1]);
  else if (rest === 'countries/') html = countriesPage(ctx);
  else if ((mm = rest.match(/^country\/([a-z]{2})\/$/))) html = countryPage(ctx, mm[1].toUpperCase());
  else if (rest === 'collections/') html = collectionsPage(ctx);
  else if ((mm = rest.match(/^collection\/([a-z-]+)\/$/))) html = collectionPage(ctx, mm[1]);
  else if (rest === 'stories/') html = storiesPage(ctx);
  else if ((mm = rest.match(/^story\/([a-z-]+)\/$/))) html = storyPage(ctx, mm[1]);
  else if (rest === 'today/') html = todayPage(ctx);
  else if ((mm = rest.match(/^([a-z]+)\/$/)) && TOOLS.includes(mm[1])) html = toolPage(ctx, mm[1]);
  else if (mm && PAGE_SLUGS.includes(mm[1])) html = infoPage(ctx, mm[1]);
  return html ? { html } : { status: 404 };
}

export function staticPaths(_, locales) {
  const out = [];
  const oc = originCounts().map(([c]) => c);
  const cs = countries().filter((c) => knownRegion(c.iso)).map((c) => c.iso.toLowerCase());
  for (const l of locales) {
    const lt = lettersOf(l);
    out.push(`/${l}/`, `/${l}/name/`, `/${l}/names/`, `/${l}/origins/`, `/${l}/countries/`, `/${l}/collections/`, `/${l}/stories/`, `/${l}/today/`);
    for (const g of [...lt.primary, ...lt.latin, ...lt.others]) out.push(`/${l}/names/${letterKey(g)}/`);
    for (const g of ['boys', 'girls', 'unisex']) out.push(`/${l}/${g}/`);
    for (const c of oc) out.push(`/${l}/origin/${c}/`);
    for (const c of cs) out.push(`/${l}/country/${c}/`);
    for (const c of collections()) out.push(`/${l}/collection/${c.slug}/`);
    for (const s of stories()) out.push(`/${l}/story/${s.slug}/`);
    for (const t of TOOLS) out.push(`/${l}/${t}/`);
    for (const p of PAGE_SLUGS) out.push(`/${l}/${p}/`);
    for (const r of PAGES) if (kept(l).has(r.k)) out.push(`/${l}/name/${r.k}/`);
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
// Search key: lower case, no accents, Cyrillic and Greek spelled in Latin letters, so «Айгерим» and «Aigerim»
// meet in the same shard. Other scripts keep their characters and shard by code point.
const CYR = { а: 'a', б: 'b', в: 'v', г: 'g', ґ: 'g', д: 'd', е: 'e', ё: 'e', є: 'ye', ж: 'zh', з: 'z', и: 'i', і: 'i', ї: 'yi', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'kh', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'shch', ъ: '', ы: 'y', ь: '', э: 'e', ю: 'yu', я: 'ya', ә: 'a', ғ: 'g', қ: 'k', ң: 'n', ө: 'o', ұ: 'u', ү: 'u', һ: 'h', ђ: 'dj', ј: 'j', љ: 'lj', њ: 'nj', ћ: 'c', џ: 'dz' };
const GRK = { α: 'a', β: 'v', γ: 'g', δ: 'd', ε: 'e', ζ: 'z', η: 'i', θ: 'th', ι: 'i', κ: 'k', λ: 'l', μ: 'm', ν: 'n', ξ: 'x', ο: 'o', π: 'p', ρ: 'r', σ: 's', ς: 's', τ: 't', υ: 'y', φ: 'f', χ: 'ch', ψ: 'ps', ω: 'o' };
export const skey = (s) => { const t = fold(s).replace(/[\u0300-\u036f]/g, ''); let o = ''; for (const ch of t) o += CYR[ch] ?? GRK[ch] ?? ch; return o.replace(/[\s'’\-.]/g, ''); };
export const sshard = (k) => { const c = k.charAt(0); if (/[a-z]/.test(c)) { const d = k.charAt(1); return /[a-z]/.test(d) ? c + d : `${c}_`; } return `x${((k.codePointAt(0) || 0) % 512).toString(16)}`; };
export function extraFiles(locales = L40) {
  const files = {};
  const lastShare = (r) => { let v = 0; for (const [cc, bys] of Object.entries(r.pop || {})) for (const { s } of Object.values(bys)) { const y = s[0] + s.length - 2; if (y === POPMETA[cc].y1) v = Math.max(v, s[s.length - 1] || 0); } return v; };
  // finder facets: names with something to show (notable people, an official series, a known language)
  // finder facets, one row per name with something to show: [k, g, languages (space-separated, Wikidata P407), pop flag, first country, score, has article, spelling if not the key]
  // (length, syllables, first and last letters are worked out in the browser from the spelling)
  const facets = RECORDS.filter((r) => r.pg || r.pop || (r.b?.t || 0) >= 3).map((r) => { const pf = popFlag(r); const ls = lastShare(r); return [r.k, r.g, (r.lng || []).filter((c) => !c.startsWith('~')).join(' '), ls >= 100 ? 't' : pf === 't' ? 'p' : pf, Object.entries(r.b?.c || {}).sort((a, b) => b[1] - a[1])[0]?.[0] || '', Math.round(r.sc * 10), r.pg ? 1 : 0, fold(r.n).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') === r.k ? 0 : r.n]; });
  files['data/facets.json'] = JSON.stringify(facets);
  const shards = Array.from({ length: SHARDS }, () => ({}));
  for (const r of RECORDS) { const { wp, p, sc, ...rest } = r; shards[shardOf(r.k)][r.k] = rest; }
  shards.forEach((s, i) => { files[`data/n/${i}.json`] = JSON.stringify(s); });
  files['data/geo.json'] = JSON.stringify(GEO);
  // search shards: [k, form, pg, g] for every spelling of every name
  const sx = new Map();
  for (const r of RECORDS) {
    const fs = new Set([r.n, ...Object.values(r.L || {}), ...(r.nat || []), ...(r.A || [])]);
    for (const f of fs) { const k = skey(f); if (!k) continue; const sh = sshard(k); if (!sx.has(sh)) sx.set(sh, []); sx.get(sh).push([r.k, f, r.pg ? 1 : 0, r.g, Math.round(r.sc * 10), r.n]); }
  }
  for (const [sh, rows] of sx) files[`data/sx/${sh}.json`] = JSON.stringify(rows);
  const DL = dailyList();
  for (const l of locales) {
    // display spellings for this locale (64 shards) and the full lists behind every letter page
    const dl = Array.from({ length: 64 }, () => ({}));
    for (const r of RECORDS) if (r.L?.[l]) dl[shardOf(r.k) % 64][r.k] = r.L[l];
    dl.forEach((s, i) => { files[`${l}/_d/dl/${i}.json`] = JSON.stringify(s); });
    const ix = new Map();
    for (const r of RECORDS) { if (r.pg) continue; const g = letterKey(groupOf(r, l)); if (!ix.has(g)) ix.set(g, []); ix.get(g).push([r.k, disp(r, l), r.g]); }
    for (const [g, rows] of ix) files[`${l}/_d/ix/${g}.json`] = JSON.stringify(rows.sort((a, b) => a[1].localeCompare(b[1], l)));
    // name of the day, 100 days per file: [k, display, first sentences of the lead, Wikipedia title, lead language]
    for (let c = 0; c * 100 < DL.length; c++) {
      const o = {};
      DL.slice(c * 100, c * 100 + 100).forEach((k, j) => { const r = BY.get(k); const w = r.wp?.[l]?.[1] ? [l, r.wp[l]] : null; o[c * 100 + j] = [k, disp(r, l), w ? w[1][1].split(/(?<=[.!?。])\s/).slice(0, 2).join(' ') : '', w ? w[1][0] : '']; });
      files[`${l}/_d/day/${c}.json`] = JSON.stringify(o);
    }
    files[`${l}/_d/ui.json`] = JSON.stringify(clientStrings(ui(l)));
    const mean = PAGES.filter((r) => r.wp?.[l]?.[1]).map((r) => [r.k, r.wp[l][1].slice(0, 420)]);
    files[`data/mean-${l}.json`] = JSON.stringify(mean);
  }
  return files;
}

export function sitemapFiles(origin, locales, built) {
  const out = {}; const idx = [];
  for (const l of locales) {
    const paths = staticPaths(null, [l]).filter((p) => !p.endsWith('/name/') && !p.endsWith('/saved/') && !p.endsWith('/search/'));
    out[`sitemaps/${l}.xml`] = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paths.map((p) => `<url><loc>${origin}${p}</loc><lastmod>${built}</lastmod></url>`).join('\n')}\n</urlset>\n`;
    idx.push(`<sitemap><loc>${origin}/sitemaps/${l}.xml</loc></sitemap>`);
  }
  out['sitemap.xml'] = `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${idx.join('\n')}\n</sitemapindex>\n`;
  return out;
}

export function llmsTxt(origin, locales) {
  return `# Onomia\n\n> The living atlas of names: ${RECORDS.length} given names with spellings in many writing systems, sourced meanings (Wikipedia), official births by year (${Object.values(POPMETA).map((m) => m.source).join('; ')}) and notable bearers by country (Wikidata).\n\n## Main pages\n\n${locales.map((l) => `- [Onomia (${l})](${origin}/${l}/)`).join('\n')}\n\n## Explore\n\n- [Names A–Z](${origin}/en/names/)\n- [Countries](${origin}/en/countries/)\n- [Collections](${origin}/en/collections/)\n- [Data stories](${origin}/en/stories/)\n- [Name map](${origin}/en/map/)\n- [Popularity over time](${origin}/en/trends/)\n\n## Method\n\n- [Sources and method](${origin}/en/methodology/)\n- [Sitemap](${origin}/sitemap.xml)\n`;
}
