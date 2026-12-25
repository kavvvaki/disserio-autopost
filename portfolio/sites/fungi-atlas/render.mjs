// Mycora v3 — "living fungi intelligence". Light mineral field lab, specimen photos, living mycelium.
// Static pages; photos are hotlinked from iNaturalist open data (CC0 / CC BY / CC BY-SA only), seasons and maps from GBIF.
import { fitTitle } from '../../tools/words.mjs';
import { themeHead, themeButton } from '../../tools/theme.mjs';
import { adxBlock } from '../../tools/adx.mjs';
import { adPrivacy } from '../../tools/adtext.mjs';
import DATA from './data/fungi.json' with { type: 'json' };
import ENRICH from './data/enrich.json' with { type: 'json' };
import XS from './i18n/x.mjs';
import { ui } from './i18n/ui.mjs';
import { silhouette, icon } from './shared/sil.mjs';
import HERO_MANIFEST from './brand/img/hero/manifest.json' with { type: 'json' };
import { readdirSync, readFileSync, existsSync } from 'node:fs';

// The original 14 locales stay on the main Worker; later ones are built once their translation file exists.
export const BASE_LOCALES = ['en', 'es', 'de', 'fr', 'pt', 'it', 'nl', 'pl', 'tr', 'ru', 'uk', 'kk', 'vi', 'id'];
export const MORE_LOCALES = ['zh', 'ja', 'ko', 'ar', 'hi', 'th', 'cs', 'sv', 'he', 'fa', 'ro', 'hu', 'el', 'fi', 'da', 'nb', 'sk', 'hr', 'sr', 'bg', 'ms', 'lt', 'lv', 'et', 'bn', 'sw'];
export const ALL_LOCALES = [...BASE_LOCALES, ...MORE_LOCALES.filter((l) => existsSync(new URL(`./i18n/${l}.mjs`, import.meta.url)))];
const NATIVE = { en: 'English', es: 'Español', de: 'Deutsch', fr: 'Français', pt: 'Português', it: 'Italiano', nl: 'Nederlands', pl: 'Polski', tr: 'Türkçe', ru: 'Русский', uk: 'Українська', kk: 'Қазақша', vi: 'Tiếng Việt', id: 'Bahasa Indonesia', ja: '日本語', zh: '中文', ko: '한국어', ar: 'العربية', hi: 'हिन्दी', he: 'עברית', fa: 'فارسی', th: 'ไทย', bn: 'বাংলা', cs: 'Čeština', sv: 'Svenska', da: 'Dansk', nb: 'Norsk', fi: 'Suomi', hu: 'Magyar', ro: 'Română', el: 'Ελληνικά', bg: 'Български', sk: 'Slovenčina', hr: 'Hrvatski', sr: 'Српски', sl: 'Slovenščina', lt: 'Lietuvių', lv: 'Latviešu', et: 'Eesti', ms: 'Bahasa Melayu', sw: 'Kiswahili' };
const RTL = new Set(['ar', 'he', 'fa']);
const PAGE_SLUGS = ['about', 'privacy', 'terms', 'contact'];
const TOOL_SLUGS = ['map', 'season', 'mycelium', 'anatomy', 'compare', 'journal', 'safety', 'methodology'];
const LICHEN_CLS = /Lecanoro|Arthonio|Lichino/;
const MAIL = 'info@soavtor.org';
export const FACETS = ['edib', 'hym', 'cap', 'stipe', 'spore', 'eco'];
const KEYF = ['hym', 'cap', 'stipe', 'spore', 'eco'];
const EDIB = ['deadly', 'poisonous', 'psychoactive', 'caution', 'inedible', 'cooked', 'edible', 'choice'];
const DANGER = new Set(['deadly', 'poisonous', 'psychoactive']);
const EATEN = new Set(['edible', 'choice']);
export const SPORE_HEX = { white: '#f3efe6', black: '#1b1816', yellow: '#e2bf4a', brown: '#7a5232', green: '#6f8f4c', pink: '#e2a1a0', cream: '#eadcb8', 'purple-black': '#3a2838', olive: '#7d7a3c', 'olive-brown': '#6a5a2e', ochre: '#c98a4b', 'purple-brown': '#5d3a48', bordeaux: '#6e1f2c', tan: '#c6a57c', 'blackish-brown': '#3a2a20', salmon: '#e69e86', buff: '#dac099', purple: '#6c4a88' };

export const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const fill = (s, v) => String(s).replace(/\{(\w+)\}/g, (m, k) => (v[k] != null ? v[k] : m));
const json = (o) => JSON.stringify(o).replace(/</g, '\\u003c');
const intl = (loc) => (loc === 'kk' ? 'kk-KZ' : loc === 'nb' ? 'nb-NO' : loc);
const nf = (loc, v) => new Intl.NumberFormat(intl(loc)).format(v);
const slugify = (s) => s.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const monthName = (loc, m, style = 'long') => new Intl.DateTimeFormat(intl(loc), { month: style, timeZone: 'UTC' }).format(new Date(Date.UTC(2024, m, 15)));
const MONTH_STANDALONE = (loc, m) => { const fmt = new Intl.DateTimeFormat(intl(loc), { month: 'long', timeZone: 'UTC' }); const d = new Date(Date.UTC(2024, m, 15)); let f = fmt.formatToParts(d).find((p) => p.type === 'month')?.value || ''; if (/^\d+$/.test(f)) f = fmt.format(d); return f.charAt(0).toUpperCase() + f.slice(1); };
const region = (loc) => { try { return new Intl.DisplayNames([intl(loc)], { type: 'region' }); } catch { return { of: (c) => c }; } };

// ---------- data ----------
import { SAFETY, MED_OK } from './data/safety.mjs';
const E = ENRICH.species;
const SP = DATA.species.map((s, i) => {
  const e = E[s.slug] || {}; const tot = (e.months || []).reduce((a, b) => a + b, 0);
  const share = tot >= 30 ? e.months.map((v) => Math.round((v / tot) * 100)) : null;
  const peak = share ? share.indexOf(Math.max(...share)) : -1;
  const fix = SAFETY[s.slug]; if (fix) s = { ...s, m: { ...s.m, edib: [fix[0]] }, fix };
  return { ...s, rank: i + 1, ed: s.m.edib?.[0] || null, lichen: LICHEN_CLS.test(s.cls), e, tot, share, peak };
});
const BY = new Map(SP.map((s) => [s.slug, s]));
const FAMS = Object.entries(SP.reduce((a, s) => (s.fam && (a[s.fam] = (a[s.fam] || 0) + 1), a), {})).filter(([, n]) => n >= 3).sort((a, b) => b[1] - a[1]).map(([f]) => f);
const FAMSET = new Set(FAMS);
const famOf = (f) => SP.filter((s) => s.fam === f);
const VALUES = Object.fromEntries(FACETS.map((f) => [f, f === 'edib' ? EDIB.filter((e) => SP.some((s) => s.ed === e)) : Object.keys(DATA.used[f] || {}).filter((v) => SP.filter((s) => s.m[f]?.includes(v)).length >= 2)]));
const withValue = (f, v) => SP.filter((s) => (f === 'edib' ? s.ed === v : s.m[f]?.includes(v)));
const LICHENS = SP.filter((s) => s.lichen);
const GBIF_TOTAL = SP.reduce((a, s) => a + (s.e.occ || 0), 0);
const IUCN_N = SP.filter((s) => s.e.iucn).length;
export const counts = { species: SP.length, families: FAMS.length };

const nameOf = (s, loc) => s.n[loc] || (s.e.wd?.[loc] ? s.e.wd[loc].charAt(0).toUpperCase() + s.e.wd[loc].slice(1) : null) || s.lat;
const hasName = (s, loc) => nameOf(s, loc) !== s.lat;
const img = (s, size, i = 0) => s.ph[i].u.replace('{s}', size);
const LIC = { cc0: 'CC0', 'cc-by': 'CC BY', 'cc-by-sa': 'CC BY-SA' };
const LIC_URL = { cc0: 'https://creativecommons.org/publicdomain/zero/1.0/', 'cc-by': 'https://creativecommons.org/licenses/by/4.0/', 'cc-by-sa': 'https://creativecommons.org/licenses/by-sa/4.0/' };
const rng = (seed) => () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
const traits = (s) => ({ cap: s.m.cap?.[0], hym: s.m.hym?.[0], stipe: s.m.stipe?.[0], lichen: s.lichen });

// curated sets, all computed from the data
const pick = (slugs) => slugs.map((x) => BY.get(x)).filter(Boolean);
const DAY = pick(['hygrocybe-coccinea', 'amanita-muscaria', 'clathrus-ruber', 'entoloma-hochstetteri', 'hericium-erinaceus', 'lactarius-indigo', 'mycena-haematopus', 'sarcoscypha-coccinea', 'tremella-mesenterica', 'cantharellus-cibarius', 'phallus-indusiatus', 'trametes-versicolor', 'laetiporus-sulphureus', 'morchella-esculenta', 'boletus-edulis', 'coprinus-comatus', 'aseroe-rubra', 'cyathus-striatus', 'xanthoria-parietina', 'cladonia-cristatella', 'leucocoprinus-birnbaumii', 'mycena-interrupta', 'amanita-caesarea', 'pleurotus-ostreatus']).filter((s) => s.m.spore || s.lichen || s.m.hym);
const DOUBLES = (() => { const G = {}; for (const s of SP) (G[s.gen] ||= []).push(s); const out = [];
  for (const l of Object.values(G)) { const a = l.filter((s) => EATEN.has(s.ed)); const b = l.filter((s) => s.ed === 'deadly').concat(l.filter((s) => s.ed === 'poisonous')); if (a.length && b.length) out.push([a[0], b[0], a[0].obs + b[0].obs]); }
  return out.sort((x, y) => y[2] - x[2]).slice(0, 6); })();
const ECO_NODES = { mycorrhiza: pick(['boletus-edulis', 'amanita-muscaria', 'cantharellus-cibarius', 'lactarius-indigo']), saprobiont: pick(['trametes-versicolor', 'coprinus-comatus', 'pleurotus-ostreatus', 'hypholoma-fasciculare']), parasitism: pick(['fomitopsis-betulina', 'grifola-frondosa', 'ganoderma-applanatum']) };
for (const k of Object.keys(ECO_NODES)) if (ECO_NODES[k].length < 2) ECO_NODES[k] = SP.filter((s) => s.m.eco?.includes(k)).slice(0, 4);
function seasonTop(m, n = 10) {
  return SP.filter((s) => s.share && s.tot >= 300).map((s) => [s, s.share[m] * Math.log10(s.tot)]).sort((a, b) => b[1] - a[1]).slice(0, n).map(([s]) => s);
}

// ---------- urls ----------
export const urls = {
  home: (l) => `/${l}/`, sp: (l, s) => `/${l}/species/${s.slug}/`, fam: (l, f) => `/${l}/family/${slugify(f)}/`, fams: (l) => `/${l}/families/`,
  facet: (l, f, v) => `/${l}/${f === 'edib' ? 'edibility' : f === 'spore' ? 'spore-print' : f === 'hym' ? 'under-cap' : f === 'cap' ? 'cap-shape' : f === 'stipe' ? 'stem' : 'ecology'}/${v.replace(/-mushroom-cap$|-stipe$/, '')}/`,
  edib: (l) => `/${l}/edibility/`, spores: (l) => `/${l}/spore-print/`, list: (l) => `/${l}/species/`, idk: (l) => `/${l}/identify/`, lichens: (l) => `/${l}/lichens/`, page: (l, p) => `/${l}/${p}/`,
  tool: (l, t) => `/${l}/${t}/`,
};
const FACET_PATH = { edibility: 'edib', 'spore-print': 'spore', 'under-cap': 'hym', 'cap-shape': 'cap', stem: 'stipe', ecology: 'eco' };
const FACET_Q = { edib: 'ed', hym: 'hym', cap: 'cap', stipe: 'stipe', spore: 'spore', eco: 'eco' };
const valFromSlug = (f, slug) => VALUES[f].find((v) => v.replace(/-mushroom-cap$|-stipe$/, '') === slug);
const alt = (ctx, f) => ctx.locales.map((l) => [l, f(l)]);
const short = (v) => v.replace(/-mushroom-cap$|-stipe$/, '');

// ---------- spore print (a real print on a half white, half black card) ----------
export function sporePrint(s, size = 220, colourOverride) {
  const col = SPORE_HEX[colourOverride || s.m.spore?.[0]] || null; const c = col || '#b9a48a'; const r = rng(s.id); const hym = s.m.hym?.[0] || (s.lichen ? 'lichen' : 'cloud');
  const R = 86; let marks = '';
  if (hym === 'lamella' || hym === 'ridges') {
    const n = hym === 'ridges' ? 42 : 90 + Math.floor(r() * 50);
    for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + r() * 0.02; const r0 = hym === 'ridges' ? 30 : 14 + (i % 3) * 10 + r() * 4; const bend = (r() - 0.5) * 0.06; marks += `M${(100 + Math.cos(a) * r0).toFixed(1)} ${(100 + Math.sin(a) * r0).toFixed(1)}L${(100 + Math.cos(a + bend) * R).toFixed(1)} ${(100 + Math.sin(a + bend) * R).toFixed(1)}`; }
    marks = `<path d="${marks}" stroke="${c}" stroke-width="${hym === 'ridges' ? 1.6 : 0.9}" stroke-linecap="round" opacity=".85"/>`;
  } else if (hym === 'pores') {
    for (let y = 18; y < 182; y += 6.2) for (let x = 18 + ((y / 6.2) % 2) * 3.1; x < 182; x += 6.2) { const d = Math.hypot(x - 100, y - 100); if (d < R && d > 10) marks += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(1.1 + r() * 0.9).toFixed(2)}"/>`; }
    marks = `<g fill="${c}" opacity=".85">${marks}</g>`;
  } else if (hym === 'teeth') {
    for (let i = 0; i < 260; i++) { const a = r() * Math.PI * 2, d = 12 + Math.sqrt(r()) * (R - 14); const x = 100 + Math.cos(a) * d, y = 100 + Math.sin(a) * d; marks += `M${x.toFixed(1)} ${y.toFixed(1)}l${(Math.cos(a) * 3).toFixed(1)} ${(Math.sin(a) * 3).toFixed(1)}`; }
    marks = `<path d="${marks}" stroke="${c}" stroke-width="1.3" stroke-linecap="round" opacity=".85"/>`;
  } else if (hym === 'smooth') {
    for (let k = 1; k <= 7; k++) marks += `<circle cx="100" cy="100" r="${(k * 11.5 + r() * 3).toFixed(1)}" stroke-width="${(2.6 - k * 0.25).toFixed(2)}"/>`;
    marks = `<g fill="none" stroke="${c}" opacity=".6">${marks}</g>`;
  } else {
    for (let i = 0; i < 420; i++) { const a = r() * Math.PI * 2, d = Math.pow(r(), 0.7) * R; marks += `<circle cx="${(100 + Math.cos(a) * d).toFixed(1)}" cy="${(100 + Math.sin(a) * d).toFixed(1)}" r="${(0.5 + r() * 1.1).toFixed(2)}"/>`; }
    marks = `<g fill="${c}" opacity=".75">${marks}</g>`;
  }
  const id = `sp${s.id}${colourOverride ? colourOverride.slice(0, 3) : ''}`;
  return `<svg class="print" viewBox="0 0 200 200" width="${size}" height="${size}" aria-hidden="true"><defs><radialGradient id="${id}h"><stop offset="0" stop-color="${c}" stop-opacity=".35"/><stop offset=".85" stop-color="${c}" stop-opacity=".12"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient></defs><rect width="200" height="200" fill="#f4f1ea"/><path d="M200 0V200H0Z" fill="#1a1d1b"/><circle cx="100" cy="100" r="${R + 6}" fill="url(#${id}h)"/>${marks}<circle cx="100" cy="100" r="9" fill="#00000022"/></svg>`;
}

// ---------- shell ----------
const MARK = '<svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true"><path d="M4 16c0-6.6 5.4-11 12-11s12 4.4 12 11c0 1-.8 1.8-1.8 1.8H5.8C4.8 17.8 4 17 4 16Z" fill="#183A32"/><path d="M13 17.8h6l-.6 8.4c-.1 1-1 1.6-2.4 1.6s-2.3-.6-2.4-1.6Z" fill="#B9E64A"/><path d="M8 13.5c1.5-3 4.4-5 8-5" stroke="#B9E64A" stroke-width="1.6" fill="none" stroke-linecap="round"/></svg>';
const ICON_SEARCH = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="2"/><path d="m20 20-4-4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
const ICON_CAM = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M4 8h3l2-3h6l2 3h3v11H4Z"/><circle cx="12" cy="13" r="3.5"/></svg>';
const ICON_WARN = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M12 3 2 21h20Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M12 10v5M12 18v.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
const ICON_MENU = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
const X_ = (loc) => XS[loc] || XS.en;
const shortKeys = (o) => Object.fromEntries(Object.entries(o || {}).map(([k, v]) => [short(k), v]));
const termsCfg = (L, loc) => ({ edib: L.terms.edib, spore: L.terms.spore, hym: L.terms.hym, cap: shortKeys(L.terms.cap), stipe: shortKeys(L.terms.stipe), eco: L.terms.eco, facets: L.facets, lichen: X_(loc).lichens });

// People ask "is it edible": that word goes right after "photos", so that a shortened title keeps it.
const edibleFirst = (t) => t.replace(/(：|: ?)([^,،、，]+)([,،、，] ?)(.+)([,،、，] ?)([^,،、，]+)$/, (m, a, one, s1, mid, s2, last) => a + one + s2 + last + s1 + mid);
export function shell(ctx, { title, description, path, alts, body, ld = [], robots, image, live, section }) {
  const { loc, L, origin, assets } = ctx; const S = L.site; const U = ui(loc);
  title = fitTitle(title); const canon = `${origin}${path}`;
  const altLinks = alts ? alts.map(([l, p]) => `<link rel="alternate" hreflang="${l}" href="${origin}${p}">`).join('') + `<link rel="alternate" hreflang="x-default" href="${origin}${alts.find(([l]) => l === 'en')[1]}">` : '';
  const langMenu = (alts || ctx.locales.map((l) => [l, urls.home(l)])).map(([l, p]) => `<a href="${p}" hreflang="${l}" lang="${l}"${l === loc ? ' aria-current="true"' : ''}><b>${l.toUpperCase()}</b>${NATIVE[l] || l}</a>`).join('');
  const cfg = { loc, none: S.none, index: assets['index.json'], cat: assets['cat.json'], names: assets[`names-${loc}.json`], U: { months: Array.from({ length: 12 }, (_, m) => MONTH_STANDALONE(loc, m)) }, T: termsCfg(L, loc), ...(live || {}) };
  const nav = [['catalogue', urls.list(loc), U.nav.catalogue], ['id', urls.idk(loc), U.nav.id], ['map', urls.tool(loc, 'map'), U.nav.map], ['season', urls.tool(loc, 'season'), U.nav.season], ['spores', urls.spores(loc), U.nav.spores], ['mycelium', urls.tool(loc, 'mycelium'), U.nav.mycelium]];
  const F = U.foot;
  const fx = [[F.lichens, urls.lichens(loc)], [F.families, urls.fams(loc)], [F.edibility, urls.edib(loc)], [F.anatomy, urls.tool(loc, 'anatomy')], [U.nav.spores, urls.spores(loc)]];
  const ft = [[U.nav.id, urls.idk(loc)], [U.nav.map, urls.tool(loc, 'map')], [U.nav.season, urls.tool(loc, 'season')], [U.nav.mycelium, urls.tool(loc, 'mycelium')], [F.compare, urls.tool(loc, 'compare')], [F.journal, urls.tool(loc, 'journal')]];
  const fa = [[F.safety, urls.tool(loc, 'safety')], [F.method, urls.tool(loc, 'methodology')], ...PAGE_SLUGS.map((p) => [S.pages[p], urls.page(loc, p)])];
  const col = (h, items) => `<nav aria-label="${esc(h)}"><b>${esc(h)}</b>${items.map(([t, u]) => `<a href="${u}">${esc(t)}</a>`).join('')}</nav>`;
  const cyr = ['ru', 'uk', 'kk', 'bg', 'sr'].includes(loc);
  return `<!doctype html>
<html lang="${loc}"${RTL.has(loc) ? ' dir="rtl"' : ''} data-theme="light">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="robots" content="${robots || 'index,follow,max-image-preview:large'}">
<link rel="canonical" href="${canon}">${altLinks}
<meta property="og:type" content="website"><meta property="og:site_name" content="Mycora"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${canon}"><meta property="og:locale" content="${L.meta?.og || loc}"><meta property="og:image" content="${image || `${origin}/og.jpg`}"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#F1F5ED">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://inaturalist-open-data.s3.amazonaws.com">
<link rel="preload" href="/assets/fonts/${cyr ? 'onest-cyrillic' : 'space-grotesk-latin'}-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
${themeHead('myc.theme')}<link rel="stylesheet" href="${assets['site.css']}">
${ctx.adsense ? `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ctx.adsense}" crossorigin="anonymous"></script>` : ''}
${ld.map((j) => `<script type="application/ld+json">${json(j)}</script>`).join('')}
</head>
<body${section ? ` data-page="${section}"` : ''}>
<a class="skip" href="#main">${esc(S.skip)}</a>
<header class="top" data-top><div class="wrap top-in">
<a class="logo" href="${urls.home(loc)}">${MARK}<span>Mycora</span></a>
<nav class="nav" id="nav" aria-label="main">${nav.map(([k, h, t]) => `<a href="${h}"${path === h ? ' aria-current="page"' : ''}>${esc(t)}</a>`).join('')}</nav>
<div class="top-tools">
<form class="find" role="search" data-find><label class="field"><span class="sr">${esc(S.search)}</span>${ICON_SEARCH}<input type="search" autocomplete="off" spellcheck="false" placeholder="${esc(S.search)}"></label><ul class="find-res" role="listbox"></ul></form>
${themeButton(loc, 'th')}<details class="lang"><summary aria-label="${esc(S.lang)}">${loc.toUpperCase()}</summary><div class="lang-menu">${langMenu}</div></details>
<button class="menu-btn" type="button" aria-controls="nav" aria-expanded="false" aria-label="${esc(U.nav.menu)}" data-menu>${ICON_MENU}</button>
</div>
</div></header>
<main id="main">
${body}
</main>
${adxBlock(ctx.adsterra, ctx.loc)}
<footer class="foot"><div class="wrap foot-in">
<div><a class="logo" href="${urls.home(loc)}">${MARK}<span>Mycora</span></a><p>${esc(S.footer)} ${esc(S.tagline)}.</p><p>${esc(S.warn)}</p></div>
${col(F.explore, fx)}${col(F.tools, ft)}${col(F.about, fa)}
<p class="credits">${esc(S.credits)} ${esc(ui(loc).method.title.split(':')[0])}: GBIF.org.</p>
</div></footer>
<script type="application/json" id="my-config">${json(cfg)}</script>
<script type="module" src="${assets['app.js']}"></script>
</body>
</html>`;
}
const crumbs = (items) => `<nav class="crumbs" aria-label="breadcrumbs">${items.map(([n, h], i) => (i < items.length - 1 ? `<a href="${h}">${esc(n)}</a>` : `<span aria-current="page">${esc(n)}</span>`)).join('<span aria-hidden="true">/</span>')}</nav>`;
const crumbLd = (ctx, items) => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items.map(([n, h], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: `${ctx.origin}${h}` })) });
const term = (L, f, v) => L.terms[f]?.[v] || short(v).replace(/-/g, ' ');
const safe = (ctx, s, src = false) => { const { L, loc } = ctx; if (s.lichen && !s.ed) return `<span class="safe s-lichen">${esc(X_(loc).lichens)}</span>`; const e = s.ed || 'unknown'; return `<span class="safe s-${e}">${esc(L.terms.edib[e])}${src && !s.fix ? ' <i>Wikidata</i>' : ''}</span>`; };

function card(ctx, s, extra = '') {
  const { loc } = ctx; const nm = nameOf(s, loc); const sc = SPORE_HEX[s.m.spore?.[0]];
  return `<li><a class="card" href="${urls.sp(loc, s)}"><span class="im"><img class="vt-photo" style="--vt:sp-${s.slug}" src="${img(s, 'medium')}" alt="${esc(nm)}" loading="lazy" decoding="async" width="400" height="500">${s.ed && s.ed !== 'inedible' || s.lichen ? safe(ctx, s) : ''}${sc ? `<span class="sp-dot" style="--c:${sc}" title="${esc(term(ctx.L, 'spore', s.m.spore[0]))}"></span>` : ''}</span><span class="tx"><b>${esc(nm)}</b>${hasName(s, loc) ? `<i>${esc(s.lat)}</i>` : ''}<small>${esc(s.fam || '')}</small>${extra}</span></a></li>`;
}
const cards = (ctx, list, cls = '') => `<ul class="cards ${cls}">${list.map((s) => card(ctx, s)).join('')}</ul>`;
const warnLine = (ctx) => `<p class="warn">${ICON_WARN}<span>${esc(ui(ctx.loc).common.warn)} <a href="${urls.tool(ctx.loc, 'safety')}">${esc(ui(ctx.loc).common.safety)}</a></span></p>`;

// ---------- home ----------
function dayData(ctx) {
  const { loc, L } = ctx; const U = ui(loc);
  return DAY.map((s) => ({ s: s.slug, n: nameOf(s, loc), l: s.lat, f: s.fam || '', i: img(s, 'large'), u: urls.sp(loc, s), sp: s.m.spore ? term(L, 'spore', s.m.spore[0]) : '', h: s.m.hym ? term(L, 'hym', s.m.hym[0]) : '', o: nf(loc, s.e.occ || s.obs), c: fill(U.hero.credit, { by: s.ph[0].by, lic: LIC[s.ph[0].lic] }), col: SPORE_HEX[s.m.spore?.[0]] || '' }));
}
const HERO = HERO_MANIFEST.filter((h) => !/-2$/.test(h.file) && BY.get(h.slug)).map((h) => ({ ...h, s: BY.get(h.slug) }));
const ICO = {
  cam: ICON_CAM,
  dice: '<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="4" width="16" height="16" rx="4"/><circle cx="9" cy="9" r="1.2" fill="currentColor"/><circle cx="15" cy="15" r="1.2" fill="currentColor"/><circle cx="15" cy="9" r="1.2" fill="currentColor"/><circle cx="9" cy="15" r="1.2" fill="currentColor"/></svg>',
  leaf: '<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14Z"/><path d="M5 19 13 11"/></svg>',
  skull: ICON_WARN,
  arr: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  arrL: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>',
  down: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M6 13l6 6 6-6"/></svg>',
  cal: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M9 3v4M15 3v4"/></svg>',
  fork: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M7 3v8a2 2 0 0 0 4 0V3M9 13v8M16 3c-2 2-2 7 0 9v9"/></svg>',
};
const monthsRange = (loc, s) => { if (!s.share) return '—'; const on = s.share.map((p, m) => (p >= 8 ? m : -1)).filter((m) => m >= 0); if (!on.length) return MONTH_STANDALONE(loc, s.peak); const f = (m) => monthName(loc, m, 'short').replace('.', ''); return on.length === 1 ? MONTH_STANDALONE(loc, on[0]) : `${f(on[0])} – ${f(on[on.length - 1])}`; };
function heroSlides(ctx) {
  const { loc, L } = ctx;
  return HERO.map((h) => { const s = h.s; return { n: nameOf(s, loc), l: s.lat, u: urls.sp(loc, s), sp: s.m.spore ? term(L, 'spore', s.m.spore[0]) : '—', col: SPORE_HEX[s.m.spore?.[0]] || '#b9a48a', mo: monthsRange(loc, s), ed: s.ed || 'unknown', edT: L.terms.edib[s.ed || 'unknown'], c: `${h.by.replace(/^\(c\)\s*/, '').replace(/,\s*some rights reserved.*$/, '').replace(/no rights reserved/, 'CC0')} · ${LIC[h.lic]} · iNaturalist`, f: h.file }; });
}
const miniPrint = (col) => `<svg viewBox="0 0 34 34" aria-hidden="true"><rect width="34" height="34" fill="#f4f1ea"/><path d="M34 0V34H0Z" fill="#1a1d1b"/><g stroke="${col}" stroke-width=".8" opacity=".9">${Array.from({ length: 28 }, (_, i) => { const a = (i / 28) * Math.PI * 2; return `<line x1="${(17 + Math.cos(a) * 3).toFixed(1)}" y1="${(17 + Math.sin(a) * 3).toFixed(1)}" x2="${(17 + Math.cos(a) * 13).toFixed(1)}" y2="${(17 + Math.sin(a) * 13).toFixed(1)}"/>`; }).join('')}</g></svg>`;
function wheelSvg(loc, m0) {
  const C = 300, R1 = 296, R0 = 232; let p = '';
  for (let m = 0; m < 12; m++) {
    const a0 = ((m * 30 - 90 - 14) * Math.PI) / 180, a1 = ((m * 30 - 90 + 14) * Math.PI) / 180; const pt = (r, a) => `${(C + Math.cos(a) * r).toFixed(1)} ${(C + Math.sin(a) * r).toFixed(1)}`;
    const am = ((m * 30 - 90) * Math.PI) / 180; const tx = C + Math.cos(am) * ((R0 + R1) / 2), ty = C + Math.sin(am) * ((R0 + R1) / 2);
    p += `<g class="mbtn${m === m0 ? ' on' : ''}" data-m="${m}" role="button" tabindex="0" aria-label="${esc(MONTH_STANDALONE(loc, m))}"><path d="M${pt(R1, a0)} A${R1} ${R1} 0 0 1 ${pt(R1, a1)} L${pt(R0, a1)} A${R0} ${R0} 0 0 0 ${pt(R0, a0)}Z" fill="${m === m0 ? '#B9E64A' : '#fff'}" stroke="rgba(24,58,50,.12)"/><text x="${tx.toFixed(1)}" y="${ty.toFixed(1)}" text-anchor="middle" dominant-baseline="middle" transform="rotate(${m * 30} ${tx.toFixed(1)} ${ty.toFixed(1)})">${esc(monthName(loc, m, 'short').replace('.', ''))}</text></g>`;
  }
  return `<svg class="ring" viewBox="0 0 600 600" style="transform:rotate(${-m0 * 30}deg)">${p}<circle cx="300" cy="300" r="226" fill="none" stroke="rgba(24,58,50,.12)" stroke-dasharray="2 6"/></svg>`;
}
function home(ctx) {
  const { loc, L } = ctx; const U = ui(loc); const H3 = U.h3;
  const slides = heroSlides(ctx); const S0 = slides[0];
  const m0 = new Date().getUTCMonth();
  const words = U.hero.h1.split(' ').map((w, i) => `<span class="w" style="--i:${i}">${esc(w)}</span>`).join(' ');
  const pills = [[ICO.cam, H3.photo, `${urls.idk(loc)}#photo`, ''], [ICO.dice, H3.random, urls.list(loc), ' data-random'], [ICO.leaf, H3.inSeason, `${urls.list(loc)}?now=1&sort=now`, ''], [ICO.skull, H3.deadly, `${urls.list(loc)}?ed=deadly,poisonous`, '']];
  const poly = famOf('Polyporaceae');
  const cats = [[H3.cats.choice, `${urls.list(loc)}?ed=choice`, withValue('edib', 'choice').length, BY.get('boletus-edulis') || withValue('edib', 'choice')[0]], [H3.cats.danger, `${urls.list(loc)}?ed=deadly,poisonous`, withValue('edib', 'deadly').length + withValue('edib', 'poisonous').length, BY.get('amanita-phalloides') || withValue('edib', 'deadly')[0]], [H3.cats.lichens, urls.lichens(loc), LICHENS.length, BY.get('cladonia-cristatella') || LICHENS[0]], [H3.cats.polypores, urls.fam(loc, 'Polyporaceae'), poly.length, BY.get('trametes-versicolor') || poly[0]]];
  const marqA = SP.slice(0, 40).filter((_, i) => i % 2 === 0), marqB = SP.slice(0, 40).filter((_, i) => i % 2 === 1);
  const mq = (l) => { const h = l.map((s) => `<a href="${urls.sp(loc, s)}"><i style="--c:${SPORE_HEX[s.m.spore?.[0]] || '#B9E64A'}"></i>${esc(s.lat)}</a>`).join(''); return h + h.replace(/<a /g, '<a tabindex="-1" aria-hidden="true" '); };
  const wheel = Array.from({ length: 12 }, (_, m) => ({ n: SP.filter((s) => s.share && s.tot >= 300 && s.share[m] >= 12).length, l: seasonTop(m, 8).map((s) => [nameOf(s, loc), img(s, 'small'), urls.sp(loc, s), s.share[m], s.lat]) }));
  const orbs = (m) => wheel[m].l.map(([n, i, u], k) => { const a = ((k / 8) * 360 - 90) * (Math.PI / 180); return `<a class="orb on" style="--i:${k};left:${(50 + Math.cos(a) * 36).toFixed(1)}%;top:${(50 + Math.sin(a) * 36).toFixed(1)}%" href="${u}" title="${esc(n)}"><img src="${i}" alt="${esc(n)}" loading="lazy" width="64" height="64"></a>`; }).join('');
  const slist = (m) => wheel[m].l.slice(0, 6).map(([n, i, u, p, lat], _k, arr) => `<li><a href="${u}"><img src="${i}" alt="" loading="lazy" width="44" height="44"><span><b>${esc(n)}</b>${n !== lat ? `<i>${esc(lat)}</i>` : ''}</span><span class="meter" title="${p}%"><i style="width:${Math.round((p / Math.max(...arr.map((x) => x[3]))) * 100)}%"></i></span></a></li>`).join('');
  const idHym = ['lamella', 'pores', 'teeth', 'ridges', 'smooth', 'gleba'].filter((v) => VALUES.hym.includes(v));
  const idStipe = VALUES.stipe;
  const opt = (f, v) => `<button class="opt" type="button" data-f="${f}" data-v="${v}" aria-pressed="false">${icon(f, v)}<span>${esc(term(L, f, v))}</span></button>`;
  const under = [['myco', '#45B9AC', ECO_NODES.mycorrhiza.slice(0, 2), [14, 40]], ['sapro', '#F17845', ECO_NODES.saprobiont.slice(0, 2), [52, 68]], ['para', '#B794F6', ECO_NODES.parasitism.slice(0, 1), [86]]];
  const uNodes = under.flatMap(([k, c, l, xs]) => l.map((s, i) => `<a class="node${i ? ' more' : ''}" data-eco="${k}" href="${urls.sp(loc, s)}" style="left:${xs[i]}%;top:30%;--g:${c}"><img src="${img(s, 'small')}" alt="" loading="lazy" width="92" height="92"><span>${esc(nameOf(s, loc))}</span></a>`)).join('');
  const dbls = DOUBLES.slice(0, 4);
  const dblData = dbls.map(([a, b]) => { const row = (f) => [L.facets[f], a.m[f] ? term(L, f, a.m[f][0]) : '—', b.m[f] ? term(L, f, b.m[f][0]) : '—']; return { a: [nameOf(a, loc), img(a, 'large'), urls.sp(loc, a), a.ed, L.terms.edib[a.ed]], b: [nameOf(b, loc), img(b, 'large'), urls.sp(loc, b), b.ed, L.terms.edib[b.ed]], rows: ['hym', 'stipe', 'spore', 'cap'].map(row), cmp: `${urls.tool(loc, 'compare')}?s=${a.slug},${b.slug}`, g: a.gen }; });
  const D0 = dblData[0];
  const printCols = ['white', 'pink', 'brown', 'black', 'olive-brown', 'cream'].filter((c) => VALUES.spore.includes(c));
  const body = `<section class="fw" data-fw data-slides="${esc(json(slides))}">
${HERO.map((h, i) => `<div class="fw-slide${i === 0 ? ' on' : ''}"><img src="/img/hero/${h.file}-2000.webp" srcset="/img/hero/${h.file}-960.webp 960w, /img/hero/${h.file}-2000.webp 2000w" sizes="100vw" alt="${esc(nameOf(h.s, loc))}" ${i === 0 ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async"></div>`).join('')}
<canvas class="spores" data-spores aria-hidden="true"></canvas>
<div class="fw-in">
<div>
<h1>${words}</h1>
<p class="lead">${esc(fill(U.hero.lead, { n: nf(loc, SP.length), gbif: new Intl.NumberFormat(intl(loc), { notation: 'compact', maximumSignificantDigits: 3 }).format(GBIF_TOTAL) }))}</p>
<form class="bigfind" role="search" data-find><div class="bar"><label class="sr" for="q2">${esc(L.site.search)}</label>${ICON_SEARCH}<input id="q2" type="search" autocomplete="off" spellcheck="false" placeholder="${esc(U.hero.placeholder)}"><button class="go" type="submit" aria-label="${esc(U.hero.go)}">${ICO.arr}</button></div><ul class="find-res" role="listbox"></ul></form>
<nav class="pills" aria-label="${esc(U.nav.catalogue)}">${pills.map(([ic, t, h, x]) => `<a class="pill glass" href="${h}"${x}>${ic}<span>${esc(t)}</span></a>`).join('')}</nav>
<p class="warn">${ICON_WARN}<span>${esc(U.hero.warn)} <a href="${urls.tool(loc, 'safety')}">${esc(U.common.safety)}</a></span></p>
</div>
<aside class="spec glass" aria-live="polite">
<span class="k"><i></i>${esc(H3.onPhoto)}</span>
<h2 data-s="n">${esc(S0.n)}</h2><p class="lat" data-s="l">${esc(S0.l)}</p>
<ul><li><span class="ic" data-s="pr">${miniPrint(S0.col)}</span><span><small>${esc(H3.print)}</small><span data-s="sp">${esc(S0.sp)}</span></span></li>
<li><span class="ic">${ICO.cal}</span><span><small>${esc(H3.peak)}</small><span data-s="mo">${esc(S0.mo)}</span></span></li>
<li><span class="ic">${ICO.fork}</span><span><small>${esc(H3.edib)}</small><span class="safe s-${S0.ed}" data-s="ed">${esc(S0.edT)}</span></span></li></ul>
<a class="more" href="${S0.u}" data-s="u">${esc(H3.open)} <span class="ar">→</span></a>
<div class="nav2"><button class="glass" type="button" data-fw-prev aria-label="${esc(H3.prev)}">${ICO.arrL}</button><div class="bars2">${slides.map((_, i) => `<span class="${i === 0 ? 'on' : ''}"><i></i></span>`).join('')}</div><button class="glass" type="button" data-fw-next aria-label="${esc(H3.next)}">${ICO.arr}</button></div>
<p class="credit" data-s="c">${esc(S0.c)}</p>
</aside>
</div>
<a class="cue glass" href="#explore" aria-label="↓">${ICO.down}</a>
</section>
<nav class="cats" aria-label="${esc(U.mosaic.h)}">${cats.map(([t, h, n, s]) => `<a class="cat-t" href="${h}"><img src="${img(s, 'large')}" alt="" loading="lazy" width="600" height="300"><span class="t"><b>${esc(t)}</b><span>${esc(fill(H3.species, { n: nf(loc, n) }))}</span></span><span class="arr glass">${ICO.arr}</span></a>`).join('')}</nav>

<div class="marq" id="explore" aria-label="${esc(U.popular.h)}"><div class="marq-row">${mq(marqA)}</div><div class="marq-row r2">${mq(marqB)}</div></div>

<section class="band"><div class="wrap wheel-sec" data-wheel="${esc(json(wheel))}" data-m0="${m0}">
<div class="wheel">${wheelSvg(loc, m0)}<div class="hub"><div><b data-w-month>${esc(MONTH_STANDALONE(loc, m0))}</b><span data-w-n data-tpl="${esc(H3.wheelHub)}">${nf(loc, wheel[m0].n)} ${esc(H3.wheelHub)}</span></div></div><div data-w-orbs>${orbs(m0)}</div></div>
<div><div class="sh" style="display:block"><h2>${esc(H3.wheelH)}</h2><p>${esc(H3.wheelLead)}</p></div><ul class="season-list" data-w-list>${slist(m0)}</ul><p style="margin-top:16px"><a class="btn ghost" href="${urls.tool(loc, 'season')}">${esc(U.season.radar)}</a></p></div>
</div></section>

<section class="band" style="padding-top:0"><div class="wrap"><div class="idlive" data-idlive>
<div class="l"><h2>${esc(H3.idH)}</h2><p class="muted" style="margin-top:10px">${esc(H3.idLead)}</p>
<div class="q2"><h3>${esc(U.idk.q.hym)}</h3><div class="opts">${idHym.map((v) => opt('hym', v)).join('')}</div></div>
<div class="q2"><h3>${esc(U.idk.q.stipe)}</h3><div class="opts">${idStipe.map((v) => opt('stipe', v)).join('')}</div></div>
<p style="margin-top:20px"><a class="btn" href="${urls.idk(loc)}" data-idlive-go>${esc(H3.idGo)} <span class="ar">→</span></a></p></div>
<div class="r"><div class="cnt"><b data-idlive-n>${nf(loc, SP.length)}</b><span>${esc(H3.idCount)}</span></div><div data-idlive-sil>${silhouette({}, { size: 360 })}</div><div class="thumbs" data-idlive-th></div></div>
</div></div></section>

<section class="under" data-under>
<div class="surface"></div><canvas data-under-canvas aria-hidden="true"></canvas>
${uNodes}
<span class="model">${esc(U.cut.model)}</span>
<div class="copy"><h2>${esc(U.cut.h)}</h2><p>${esc(U.cut.lead)}</p><a class="btn lime" href="${urls.tool(loc, 'mycelium')}">${esc(H3.underCta)} <span class="ar">→</span></a></div>
<div class="legend" role="group">${under.map(([k, c]) => `<button type="button" data-layer="${k}" aria-pressed="true"><span class="dot" style="background:${c};color:${c}"></span>${esc(U.cut[k])}</button>`).join('')}</div>
</section>

<section class="band"><div class="wrap"><div class="sh"><div><h2>${esc(H3.dblH)}</h2><p>${esc(H3.dblLead)}</p></div></div>
<div data-dbl="${esc(json(dblData))}">
<div class="dbl-tabs" role="tablist">${dblData.map((d, i) => `<button class="chip" type="button" role="tab" data-i="${i}" aria-pressed="${i === 0}">${esc(d.g)}</button>`).join('')}</div>
<div class="dbl-grid">
<div class="split2" data-split aria-label="${esc(H3.drag)}"><img class="a" data-x="a" src="${D0.a[1]}" alt="${esc(D0.a[0])}" loading="lazy"><img class="b" data-x="b" src="${D0.b[1]}" alt="${esc(D0.b[0])}" loading="lazy"><div class="bar"></div><button class="knob" type="button" aria-label="${esc(H3.drag)}">${ICO.arrL}${ICO.arr}</button>
<div class="lab a"><b data-x="an">${esc(D0.a[0])}</b><span class="safe s-${D0.a[3]}" data-x="ae">${esc(D0.a[4])}</span></div><div class="lab b2"><b data-x="bn">${esc(D0.b[0])}</b><span class="safe s-${D0.b[3]}" data-x="be">${esc(D0.b[4])}</span></div></div>
<div class="dbl-facts" data-dbl-facts>${D0.rows.map(([k, x, y]) => `<div><small class="mono muted">${esc(k)}</small><div class="row"><div${x !== y ? ' class="diff"' : ''}>${esc(x)}</div><div${x !== y ? ' class="diff"' : ''}>${esc(y)}</div></div></div>`).join('')}<a class="btn ghost" data-dbl-cmp href="${D0.cmp}">${esc(U.doubles.cmp)}</a></div>
</div></div>${warnLine(ctx)}</div></section>

<section class="band" style="padding-top:0"><div class="wrap"><div class="sh"><div><h2>${esc(H3.printsH)}</h2><p>${esc(H3.printsLead)}</p></div><a class="link-more" href="${urls.spores(loc)}">${esc(U.spl.h1)}</a></div>
<ul class="prints" data-prints>${printCols.map((c) => { const l = withValue('spore', c); return `<li><a href="${urls.facet(loc, 'spore', c)}">${sporePrint(l[0], 200, c)}<b>${esc(term(L, 'spore', c))}</b><small>${esc(fill(H3.species, { n: nf(loc, l.length) }))}</small></a></li>`; }).join('')}</ul></div></section>

<section class="band" style="padding-top:0"><div class="wrap"><div class="sh"><h2>${esc(U.mosaic.h)}</h2></div>
<div class="mosaic">
<a class="tile tall" href="${urls.list(loc)}"><img src="/img/hero/mycena-haematopus-2-960.webp" alt="" loading="lazy"><span class="t"><b>${esc(U.mosaic.catalogue)}</b><span>${esc(fill(U.mosaic.catalogueS, { n: nf(loc, SP.length) }))}</span></span></a>
<a class="tile wide paper" href="${urls.tool(loc, 'map')}"><img src="https://tile.gbif.org/3857/omt/0/0/0@2x.png?style=gbif-light" alt="" loading="lazy" width="512" height="512"><img src="https://api.gbif.org/v2/map/occurrence/density/0/0/0@2x.png?taxonKey=5&amp;style=classic.point" alt="" loading="lazy" width="512" height="512"><span class="t label"><b>${esc(U.mosaic.map)}</b><span>${esc(U.mosaic.mapS)}</span></span></a>
<a class="tile" href="${urls.tool(loc, 'mycelium')}"><img src="${img(ECO_NODES.mycorrhiza[0], 'large')}" alt="" loading="lazy"><span class="tag">${esc(U.mosaic.model)}</span><span class="t"><b>${esc(U.mosaic.mycelium)}</b><span>${esc(U.mosaic.myceliumS)}</span></span></a>
<a class="tile" href="${urls.fams(loc)}"><img src="${img(famOf(FAMS[1])[0], 'large')}" alt="" loading="lazy"><span class="t"><b>${esc(U.mosaic.families)}</b><span>${esc(fill(U.mosaic.familiesS, { n: FAMS.length }))}</span></span></a>
<a class="tile paper flat" href="${urls.tool(loc, 'anatomy')}"><span style="position:absolute;inset:8px 8px 52px;display:grid;place-items:center">${silhouette({ cap: 'convex-mushroom-cap', hym: 'lamella', stipe: 'ring-and-volva-stipe' }, { size: 150 })}</span><span class="t"><b>${esc(U.mosaic.anatomy)}</b><span>${esc(U.mosaic.anatomyS)}</span></span></a>
<a class="tile wide" href="${urls.tool(loc, 'journal')}"><img src="/img/hero/amanita-muscaria-2-960.webp" alt="" loading="lazy"><span class="t"><b>${esc(U.foot.journal)}</b><span>${esc(U.jr.lead.split('.')[0])}</span></span></a>
</div></div></section>

<section class="band" style="padding-top:0"><div class="wrap"><div class="sh"><h2>${esc(U.popular.h)}</h2><a class="link-more" href="${urls.list(loc)}">${esc(U.popular.all)}</a></div>${cards(ctx, SP.slice(0, 9), 'feature')}</div></section>`;
  return shell(ctx, { title: L.home.title, description: L.home.description, path: urls.home(loc), alts: alt(ctx, urls.home), body, image: `${ctx.origin}/img/hero/${HERO[0].file}-2000.webp`, section: 'home', ld: [{ '@context': 'https://schema.org', '@type': 'WebSite', name: 'Mycora', url: `${ctx.origin}${urls.home(loc)}`, inLanguage: loc, potentialAction: { '@type': 'SearchAction', target: `${ctx.origin}${urls.list(loc)}?q={q}`, 'query-input': 'required name=q' } }] });
}

// ---------- catalogue ----------
function filterForm(ctx, preset = {}) {
  const { loc, L } = ctx; const U = ui(loc).cat;
  const chipsFor = (f) => VALUES[f].map((v) => { const n = withValue(f, v).length; const on = (preset[FACET_Q[f]] || []).includes(f === 'edib' ? v : short(v)); return `<label><input type="checkbox" name="${FACET_Q[f]}" value="${f === 'edib' ? v : short(v)}"${on ? ' checked' : ''}><span class="chip">${f === 'spore' ? `<i class="swatch" style="--c:${SPORE_HEX[v]}"></i>` : ''}${esc(term(L, f, v))} <b>${nf(loc, n)}</b></span></label>`; }).join('');
  const g = preset.g || '';
  return `<form class="filters" data-filters aria-label="${esc(U.filters)}"><h2>${esc(U.filters)} <button class="btn ghost small" type="reset">${esc(U.reset)}</button></h2>
<fieldset><legend>${esc(U.group)}</legend><div class="chips">${[['', U.all], ['f', U.fungi], ['l', U.lichens]].map(([v, t]) => `<label><input type="radio" name="g" value="${v}"${g === v ? ' checked' : ''}><span class="chip">${esc(t)}</span></label>`).join('')}</div></fieldset>
<fieldset><legend>${esc(L.facets.edib)}</legend><div class="chips">${chipsFor('edib')}</div></fieldset>
${['hym', 'cap', 'stipe', 'spore', 'eco'].map((f) => `<fieldset><legend>${esc(L.facets[f])}</legend><div class="chips">${chipsFor(f)}</div></fieldset>`).join('')}
<fieldset><legend>${esc(U.fam)}</legend><select class="field" name="fam"><option value="">${esc(U.any)}</option>${[...FAMS].sort().map((f) => `<option value="${esc(f)}"${preset.fam === f ? ' selected' : ''}>${esc(f)} (${famOf(f).length})</option>`).join('')}</select></fieldset>
<fieldset><label class="chip" style="cursor:pointer"><input type="checkbox" name="now" value="1" style="position:static;opacity:1;pointer-events:auto"> ${esc(U.inSeason)}</label></fieldset>
<p style="margin:18px 0 0" class="f-open"><button class="btn" type="button" data-f-close data-tpl="${esc(U.apply)}" style="width:100%">${esc(U.filters)}</button></p>
</form><div class="scrim" data-scrim></div>`;
}
function catalogue(ctx, { title, description, path, alts, h1, lead, items, list, preset = {}, after = '', before = '' }) {
  const { loc } = ctx; const U = ui(loc).cat;
  const body = `<div class="wrap">${crumbs(items)}<header style="margin-bottom:22px"><h1>${esc(h1)}</h1>${lead ? `<p class="lead" style="margin-top:10px">${lead}</p>` : ''}</header>${before}
<div class="cat" data-cat="${esc(json(preset))}">
${filterForm(ctx, preset)}
<div>
<div class="cat-bar"><span class="count" data-count>${esc(fill(U.found, { n: nf(loc, list.length) }))}</span>
<button class="btn ghost small f-open" type="button" data-f-open>${esc(U.filters)}</button>
<label class="sr" for="sort">${esc(U.sort)}</label><select class="field" id="sort" data-sort><option value="obs">${esc(U.sortObs)}</option><option value="az">${esc(U.sortAz)}</option><option value="lat">${esc(U.sortLat)}</option><option value="now">${esc(U.sortSeason)}</option></select>
<div class="seg" role="group"><button type="button" data-view="grid" aria-pressed="true">${esc(U.grid)}</button><button type="button" data-view="list" aria-pressed="false">${esc(U.list)}</button></div></div>
<div class="active-f" data-active></div>
<div data-results>${cards(ctx, list.slice(0, 48))}</div>
<p class="empty" data-empty hidden>${esc(U.empty)}</p>
<p class="more-row"><button class="btn ghost" type="button" data-more${list.length > 48 ? '' : ' hidden'}>${esc(U.more)}</button></p>
${after}
</div></div></div>`;
  return shell(ctx, { title, description, path, alts, body, section: 'catalogue', ld: [crumbLd(ctx, items)], live: { remove: U.remove, found: U.found, more: U.more } });
}
function speciesIndex(ctx) {
  const { loc } = ctx; const U = ui(loc).cat; const items = [[U.h1, urls.list(loc)]];
  return catalogue(ctx, { title: fill(U.title, { n: nf(loc, SP.length) }), description: fill(U.desc, { n: nf(loc, SP.length) }), path: urls.list(loc), alts: alt(ctx, urls.list), h1: U.h1, lead: esc(U.lead), items, list: SP });
}
function facetPage(ctx, f, v) {
  const { loc, L } = ctx; const T = L.facet; const list = withValue(f, v); const val = term(L, f, v);
  const lead = esc(fill(T.lead, { n: nf(loc, list.length) }));
  const parent = f === 'edib' ? [L.edib.indexH1, urls.edib(loc)] : f === 'spore' ? [ui(loc).spl.h1, urls.spores(loc)] : [ui(loc).cat.h1, urls.list(loc)];
  const before = (f === 'edib' ? warnLine(ctx) : '') + (f === 'spore' ? `<div style="display:flex;gap:14px;align-items:center;margin-bottom:18px">${sporePrint(list[0], 96, v)}<span class="mono muted">${esc(SPORE_HEX[v])}</span></div>` : '');
  return catalogue(ctx, { title: fill(T.title, { facet: L.facets[f], value: val }), description: fill(T.description, { facetL: L.facets[f].toLowerCase(), value: val, n: list.length }), path: urls.facet(loc, f, v), alts: alt(ctx, (l) => urls.facet(l, f, v)), h1: `${L.facets[f]}: ${val}`, lead, list, items: [parent, [val, urls.facet(loc, f, v)]], preset: { [FACET_Q[f]]: [f === 'edib' ? v : short(v)] }, before });
}
function lichensPage(ctx) {
  const { loc } = ctx; const X = X_(loc);
  return catalogue(ctx, { title: `${X.lichens} — Mycora`, description: X.lichensDesc, path: urls.lichens(loc), alts: alt(ctx, urls.lichens), h1: X.lichens, lead: esc(X.lichensLead), list: LICHENS, items: [[X.lichens, urls.lichens(loc)]], preset: { g: 'l' } });
}
function famPage(ctx, f) {
  const { loc, L } = ctx; const T = L.fam; const list = famOf(f);
  return catalogue(ctx, { title: fill(T.title, { fam: f }), description: fill(T.description, { fam: f, n: list.length }), path: urls.fam(loc, f), alts: alt(ctx, (l) => urls.fam(l, f)), h1: f, lead: esc(fill(T.lead, { fam: f, n: nf(loc, list.length) })), list, items: [[T.indexH1, urls.fams(loc)], [f, urls.fam(loc, f)]], preset: { fam: f } });
}
function famsIndex(ctx) {
  const { loc, L } = ctx; const T = L.fam; const items = [[T.indexH1, urls.fams(loc)]];
  const body = `<div class="wrap">${crumbs(items)}<header style="margin-bottom:22px"><h1>${esc(T.indexH1)}</h1><p class="lead" style="margin-top:10px">${esc(T.indexDesc)}</p></header><ul class="fams">${FAMS.map((f) => { const l = famOf(f); const eds = new Set(l.map((s) => s.ed)); return `<li><a href="${urls.fam(loc, f)}"><img src="${img(l[0], 'square')}" alt="" loading="lazy" width="75" height="75"><span><b>${esc(f)}</b><small>${nf(loc, l.length)} · ${esc(l.slice(0, 2).map((s) => nameOf(s, loc)).join(', '))}</small>${[...eds].some((e) => DANGER.has(e)) ? ` <span class="dot" style="background:var(--coral)" title="${esc(L.terms.edib.poisonous)}"></span>` : ''}</span></a></li>`; }).join('')}</ul></div>`;
  return shell(ctx, { title: T.indexTitle, description: T.indexDesc, path: urls.fams(loc), alts: alt(ctx, urls.fams), body, ld: [crumbLd(ctx, items)] });
}
function edibIndex(ctx) {
  const { loc, L } = ctx; const T = L.edib; const items = [[T.indexH1, urls.edib(loc)]];
  const groups = VALUES.edib.map((e) => { const l = withValue('edib', e); return `<section class="band" style="padding:28px 0 0"><div class="band-head"><h2><span class="safe s-${e}" style="font-size:18px;padding:6px 12px">${esc(L.terms.edib[e])}</span> <small class="mono muted">${nf(loc, l.length)}</small></h2><a class="link-more" href="${urls.facet(loc, 'edib', e)}">${esc(L.home.all)}</a></div>${cards(ctx, l.slice(0, 6))}</section>`; }).join('');
  const body = `<div class="wrap">${crumbs(items)}<header><h1>${esc(T.indexH1)}</h1><p class="lead" style="margin:10px 0 14px">${esc(T.lead)}</p><div class="warnbox">${esc(L.site.warn)} <a href="${urls.tool(loc, 'safety')}">${esc(ui(loc).common.safety)}</a></div></header>${groups}</div>`;
  return shell(ctx, { title: T.indexTitle, description: T.indexDesc, path: urls.edib(loc), alts: alt(ctx, urls.edib), body, ld: [crumbLd(ctx, items)] });
}

// ---------- species ----------
function spPage(ctx, s) {
  const { loc, L } = ctx; const T = L.sp; const U = ui(loc); const nm = nameOf(s, loc); const R = region(loc);
  const famLink = s.fam && FAMSET.has(s.fam) ? `<a href="${urls.fam(loc, s.fam)}">${esc(s.fam)}</a>` : esc(s.fam || '—');
  const look = SP.filter((x) => x !== s && x.gen === s.gen).sort((a, b) => (DANGER.has(b.ed) - DANGER.has(a.ed)) || b.obs - a.obs).slice(0, 8);
  const sameFam = s.fam ? SP.filter((x) => x !== s && x.fam === s.fam && x.gen !== s.gen).slice(0, 8) : [];
  const ed = s.ed || 'unknown';
  const lead = [fill(T.lead, { name: esc(nm), fam: famLink, gen: `<i>${esc(s.gen)}</i>` }), fill(T.obs, { n: nf(loc, s.obs), top: nf(loc, [10, 25, 50, 100, 250, 500, 1100].find((b) => s.rank <= b)) })].join(' ');
  const mlist = KEYF.map((f) => [f, s.m[f]]).map(([f, v]) => `<li><span>${esc(L.facets[f])}</span><span>${v ? v.map((x) => `<a href="${urls.facet(loc, f, x)}">${esc(term(L, f, x))}</a>`).join(', ') : `<em class="muted">${esc(U.idk.unknown)}</em>`}</span></li>`).join('');
  const thumbs = s.ph.map((p, i) => `<button type="button" data-g="${i}" data-src="${img(s, 'large', i)}" data-cap="${esc(fill(T.photoBy, { by: p.by, lic: LIC[p.lic] }))}" aria-current="${i === 0}" aria-label="${i + 1}"><img src="${img(s, 'square', i)}" alt="" loading="lazy" width="75" height="75"></button>`).join('');
  const bars = s.share ? `<div class="bars" role="img" aria-label="${esc(U.sp.season)}">${s.share.map((p, m) => `<i style="height:${Math.max(2, Math.round((p / Math.max(...s.share)) * 100))}%" title="${esc(MONTH_STANDALONE(loc, m))}: ${p}%" data-m="${m}"></i>`).join('')}</div><div class="mlab">${Array.from({ length: 12 }, (_, m) => `<span>${esc(monthName(loc, m, 'narrow'))}</span>`).join('')}</div><p class="src">${esc(fill(U.sp.seasonSrc, { n: nf(loc, s.tot) }))} ${esc(fill(U.sp.peak, { m: MONTH_STANDALONE(loc, s.peak) }))}</p>` : `<p class="muted">${esc(U.sp.nodata)}</p>`;
  const countries = (s.e.countries || []).slice(0, 10).map(([c, n]) => `<span class="chip">${esc(R.of(c) || c)} <b>${nf(loc, n)}</b></span>`).join('');
  const qa = [[fill(T.q1, { name: nm }), `${T.edibText[ed]} ${L.site.warn}`]];
  if (s.m.spore) qa.push([fill(T.q2, { name: nm }), fill(T.a2, { name: nm, v: term(L, 'spore', s.m.spore[0]) })]);
  if (look.length) qa.push([fill(T.q3, { name: nm }), fill(T.a3, { gen: s.gen, list: look.slice(0, 5).map((x) => nameOf(x, loc)).join(', ') })]);
  if (s.share) qa.push([fill(U.sp.qSeason, { name: nm }), `${fill(U.sp.peak, { m: MONTH_STANDALONE(loc, s.peak) })}. ${fill(U.sp.seasonSrc, { n: nf(loc, s.tot) })}`]);
  const items = [[U.cat.h1, urls.list(loc)], ...(s.fam && FAMSET.has(s.fam) ? [[s.fam, urls.fam(loc, s.fam)]] : []), [nm, urls.sp(loc, s)]];
  const facts = [[L.sp.rows.fam, famLink], [L.sp.rows.gen, `<i>${esc(s.gen)}</i>`], [L.facets.spore, s.m.spore ? `<span style="display:inline-flex;gap:6px;align-items:center"><i class="swatch" style="--c:${SPORE_HEX[s.m.spore[0]]};width:14px;height:14px"></i>${esc(term(L, 'spore', s.m.spore[0]))}</span>` : '—'], [L.facets.hym, s.m.hym ? esc(term(L, 'hym', s.m.hym[0])) : '—'], [U.sp.occ, s.e.occ ? nf(loc, s.e.occ) : '—'], [L.sp.rows.obs, nf(loc, s.obs)]];
  const tree = [s.phy, s.cls, s.ord, s.fam, s.gen].filter(Boolean).map((t, i) => `<li style="--d:${i}">${esc(t)}</li>`).join('') + `<li style="--d:5"><i>${esc(s.lat)}</i></li>`;
  const srcs = [[U.common.srcInat, `https://www.inaturalist.org/taxa/${s.id}`], ...(s.e.gbif ? [[U.common.srcGbif, `https://www.gbif.org/species/${s.e.gbif}`]] : []), ...(s.wiki ? [[U.common.srcWiki, s.wiki.replace(/ /g, '_')]] : [])];
  const danger = DANGER.has(s.ed);
  const body = `<header class="sp-cine" data-gal data-sp="${esc(s.slug)}"><img class="bg" data-g-bg src="${img(s, 'medium')}" alt="" aria-hidden="true"><div class="ph"><img class="vt-photo" style="--vt:sp-${s.slug}" data-g-main src="${img(s, 'large')}" alt="${esc(nm)}" width="1024" height="900" fetchpriority="high" decoding="async"></div>
<p class="cap" data-g-cap>${esc(fill(T.photoBy, { by: s.ph[0].by, lic: LIC[s.ph[0].lic] }))}</p>
<div class="in">${crumbs(items)}<h1>${esc(nm)}</h1>${hasName(s, loc) ? `<p class="lat">${esc(s.lat)}</p>` : '<p class="lat"></p>'}
<p class="badges">${safe(ctx, s, true)}${s.lichen && s.ed ? `<span class="safe s-lichen">${esc(X_(loc).lichens)}</span>` : ''}${s.e.iucn ? `<span class="safe s-unknown">${esc(U.sp.iucn)}: ${esc(U.iucn[s.e.iucn] || s.e.iucn)}</span>` : ''}</p>
<div class="chipline">${s.m.spore ? `<span class="glass"><i class="swatch" style="--c:${SPORE_HEX[s.m.spore[0]]}"></i><span><small>${esc(L.facets.spore)}</small>${esc(term(L, 'spore', s.m.spore[0]))}</span></span>` : ''}${s.share ? `<span class="glass"><span><small>${esc(U.h3.peak)}</small>${esc(monthsRange(loc, s))}</span></span>` : ''}${s.e.occ ? `<span class="glass"><span><small>GBIF</small>${nf(loc, s.e.occ)}</span></span>` : ''}${s.fam ? `<span class="glass"><span><small>${esc(L.sp.rows.fam)}</small>${esc(s.fam)}</span></span>` : ''}</div>
<div class="actions"><button class="btn lime" type="button" data-cmp-add="${esc(s.slug)}">${esc(U.sp.compare)}</button><button class="btn ghost" type="button" data-jr-add="${esc(s.slug)}" data-done="${esc(U.sp.added)}">${esc(U.sp.journal)}</button><a class="btn ghost" href="${urls.idk(loc)}">${esc(U.nav.id)}</a></div></div>
${s.ph.length > 1 ? `<div class="thumbs">${thumbs}</div>` : ''}
</header>
${danger ? `<div class="wrap" style="margin-top:22px"><div class="warnbox">${esc(T.edibText[ed])} ${esc(L.site.warn)}</div></div>` : ''}
<article class="wrap" style="margin-top:28px">
<dl class="facts" style="grid-template-columns:repeat(auto-fit,minmax(170px,1fr));margin-bottom:22px">${facts.map(([k, v]) => `<div style="border-inline-end:1px solid var(--line)"><dt>${esc(k)}</dt><dd>${v}</dd></div>`).join('')}</dl>
<div class="sp-body"><div>
<p class="lead" style="margin-bottom:22px">${lead}</p>
<section class="panel"><h2>${esc(U.sp.marks)}</h2><div class="morph">${silhouette(traits(s), { size: 200 })}<div><ul class="mlist">${mlist}</ul><p class="src">${esc(U.sp.silNote)}</p></div></div></section>
<section class="panel"><h2>${esc(U.sp.season)}</h2>${bars}</section>
<section class="panel"><h2>${esc(U.sp.where)}</h2>${countries ? `<div class="countries">${countries}</div><p class="src">${esc(U.sp.whereSrc)}</p>` : `<p class="muted">${esc(U.sp.nodata)}</p>`}${s.e.gbif ? `<div class="mapbox" data-map data-key="${s.e.gbif}" data-z="1"><div class="ph"><button class="btn ghost" type="button" data-map-load>${esc(U.sp.map)}</button></div></div><p class="src">${esc(U.sp.mapNote)} GBIF.org</p>` : ''}</section>
<section class="panel"><h2>${esc(T.edibTitle)}</h2><p>${safe(ctx, s, true)}</p><p>${esc(T.edibText[ed])}${s.m.med && MED_OK.has(ed) ? ` ${esc(T.medicinal)}` : ''}</p><p class="src">${s.fix ? `${esc(U.sp.sources)}: <a href="${esc(s.fix[1])}" rel="noopener">${esc(s.fix[2])}</a>` : esc(U.sp.edibSrc)}</p>${warnLine(ctx)}</section>
${look.length ? `<section style="margin:28px 0"><div class="band-head"><h2>${esc(fill(T.lookalikes, { gen: s.gen }))}</h2></div>${cards(ctx, look.slice(0, 4).map((x) => x))}</section>` : ''}
<section class="panel"><h2>${esc(T.faq)}</h2>${qa.map(([q, a]) => `<details style="border-bottom:1px solid var(--line);padding:10px 0"><summary style="cursor:pointer;font-weight:600">${esc(q)}</summary><p style="margin:8px 0 0">${esc(a)}</p></details>`).join('')}</section>
</div>
<aside class="side">
<section class="panel"><h2>${esc(L.facets.spore)}</h2><div class="print-card">${sporePrint(s, 120)}<div><b>${s.m.spore ? esc(term(L, 'spore', s.m.spore[0])) : esc(U.idk.unknown)}</b><p class="src">${esc(L.facets.hym)}: ${s.m.hym ? esc(term(L, 'hym', s.m.hym[0])) : '—'}</p><a href="${urls.spores(loc)}">${esc(U.spl.h1)}</a></div></div></section>
<section class="panel"><h2>${esc(T.taxonomy)}</h2><ul class="tree">${tree}</ul></section>
<section class="panel"><h2>${esc(U.sp.sources)}</h2><ul class="refs">${srcs.map(([t, u]) => `<li><a href="${esc(u)}" rel="noopener">${esc(t)}</a></li>`).join('')}</ul></section>
<section class="panel"><h2>${esc(U.sp.credits)}</h2><ul class="refs">${s.ph.map((p) => `<li class="mono">${esc(p.by)} · <a href="${LIC_URL[p.lic]}" rel="noopener license">${LIC[p.lic]}</a></li>`).join('')}</ul></section>
</aside></div>
${sameFam.length ? `<section class="band" style="padding-top:12px"><div class="band-head"><h2>${esc(fill(T.sameFam, { fam: s.fam }))}</h2></div>${cards(ctx, sameFam)}</section>` : ''}
</article>`;
  const edT = L.terms.edib[ed];
  return shell(ctx, { title: edibleFirst(fill(T.title, { name: nm, lat: s.lat })), description: fill(T.description, { name: nm, lat: s.lat, fam: s.fam || '—', edib: edT.charAt(0).toUpperCase() + edT.slice(1) }), path: urls.sp(loc, s), alts: alt(ctx, (l) => urls.sp(l, s)), body, image: img(s, 'large'), section: 'species',
    live: { jrDone: U.sp.added },
    ld: [crumbLd(ctx, items), { '@context': 'https://schema.org', '@type': 'Taxon', name: s.lat, alternateName: hasName(s, loc) ? nm : undefined, taxonRank: 'species', parentTaxon: { '@type': 'Taxon', name: s.gen, taxonRank: 'genus' }, image: img(s, 'large'), sameAs: srcs.map(([, u]) => u) }, { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: qa.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }] });
}

// ---------- tools ----------
function toolShell(ctx, slug, T, inner, extra = {}) {
  const { loc } = ctx; const items = [[T.h1, urls.tool(loc, slug)]];
  const body = `<div class="wrap">${crumbs(items)}<header class="tool-head"><h1>${esc(T.h1)}</h1>${T.lead ? `<p class="lead">${esc(T.lead)}</p>` : ''}</header>${inner}</div>`;
  return shell(ctx, { title: T.title, description: T.desc, path: urls.tool(loc, slug), alts: alt(ctx, (l) => urls.tool(l, slug)), body, ld: [crumbLd(ctx, items), { '@context': 'https://schema.org', '@type': 'WebApplication', name: `${T.h1} — Mycora`, applicationCategory: 'EducationalApplication', operatingSystem: 'Any', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' } }], section: slug, ...extra });
}
function identify(ctx) {
  const { loc, L } = ctx; const U = ui(loc); const T = U.idk;
  const q = (f) => `<section class="q" data-q="${f}"><h3>${esc(T.q[f])}<button class="btn ghost small" type="button" data-skip="${f}">${esc(T.skip)}</button></h3><div class="opts">${VALUES[f].map((v) => `<button class="opt" type="button" data-f="${f}" data-v="${v}" aria-pressed="false">${f === 'spore' ? `<span class="swatch" style="--c:${SPORE_HEX[v]};width:40px;height:40px"></span>` : icon(f, v)}<span>${esc(term(L, f, v))}</span></button>`).join('')}</div></section>`;
  const inner = `<div class="idk" data-idk>
<div>
${['hym', 'cap', 'stipe', 'spore', 'eco'].map(q).join('')}
<section class="q"><h3>${esc(T.results)} <span class="score" data-idk-count></span></h3><p class="muted" data-idk-none>${esc(T.none)}</p><ul class="res" data-idk-res></ul><p class="more-row"><button class="btn ghost" type="button" data-idk-more hidden></button></p></section>
<section class="panel"><h2>${esc(T.limits)}</h2><p>${esc(fill(T.limitsText, { n: nf(loc, SP.length) }))}</p>${warnLine(ctx)}</section>
</div>
<aside><div class="panel"><h2 style="font-size:17px">${esc(T.you)}</h2><div data-idk-sil>${silhouette({}, { size: 260 })}</div>
<div id="photo" style="margin-top:14px;text-align:start"><label class="btn ghost small" style="width:100%">${ICON_CAM}<span>${esc(T.photoAdd)}</span><input type="file" accept="image/*" data-idk-photo hidden></label><figure data-idk-ph hidden style="margin:10px 0 0"><img alt="${esc(T.photo)}" style="width:100%;border-radius:12px;aspect-ratio:1;object-fit:cover"><button class="btn ghost small" type="button" data-idk-ph-clear style="margin-top:6px">${esc(T.photoClear)}</button></figure><p class="src">${esc(T.photoNote)}</p></div>
<p style="margin:14px 0 0"><button class="btn ghost small" type="button" data-idk-reset>${esc(T.reset)}</button></p></div></aside>
</div>`;
  return toolShell(ctx, 'identify', { ...T, title: T.title, desc: T.desc }, inner, { live: { idk: { match: T.match, conflict: T.conflict, unknown: T.unknown, score: T.score, danger: T.danger, more: T.moreCands, cmp: U.sp.compare } } });
}
function sporesIndex(ctx) {
  const { loc, L } = ctx; const U = ui(loc); const T = U.spl;
  const ref = VALUES.spore.map((v) => { const l = withValue('spore', v); return { v, n: l.length, hex: SPORE_HEX[v], name: term(L, 'spore', v), u: urls.facet(loc, 'spore', v), ex: l[0] }; });
  const inner = `<div class="sp-body split">
<section class="panel"><h2>${esc(T.check)}</h2><p class="muted">${esc(T.checkLead)}</p><div data-spl class="spl-grid"><div><label class="btn" style="width:100%">${ICON_CAM}<span>${esc(T.add)}</span><input type="file" accept="image/*" data-spl-file hidden></label><canvas data-spl-cv width="400" height="400" style="width:100%;margin-top:12px;border-radius:12px;background:var(--min2);aspect-ratio:1"></canvas></div><div data-spl-out><p class="src">${esc(T.camera)}</p></div></div></section>
<section class="panel"><h2>${esc(T.how)}</h2><ol style="margin:0;padding-inline-start:1.2em;display:grid;gap:8px">${T.steps.map((x) => `<li>${esc(x)}</li>`).join('')}</ol></section>
</div>
<section class="band" style="padding-top:20px"><div class="band-head"><div><h2>${esc(T.ref)}</h2><p>${esc(T.refLead)}</p></div></div>
<ul class="lab" data-spl-ref="${esc(json(ref.map(({ v, hex, name, n, u }) => ({ v, hex, name, n, u }))))}">${ref.map((r) => `<li><a href="${r.u}" style="text-decoration:none;display:block;background:var(--paper);border-radius:var(--r2);padding:12px;box-shadow:inset 0 0 0 1px var(--line)">${sporePrint(r.ex, 200, r.v)}<b>${esc(r.name)}</b><small>${esc(fill(T.species, { n: nf(loc, r.n) }))} · ${r.hex}</small></a></li>`).join('')}</ul></section>`;
  return toolShell(ctx, 'spore-print', T, inner, { live: { spl: { read: T.read, closest: T.closest, species: T.species } } });
}
function mapPage(ctx) {
  const { loc } = ctx; const U = ui(loc); const T = U.map;
  const inner = `<div class="mapbar"><label class="sr" for="mapsp">${esc(T.pick)}</label><select class="field" id="mapsp" data-map-pick><option value="5">${esc(T.all)}</option>${SP.filter((s) => s.e.gbif).slice(0, 400).map((s) => `<option value="${s.e.gbif}" data-u="${urls.sp(loc, s)}">${esc(nameOf(s, loc))}${hasName(s, loc) ? ` — ${esc(s.lat)}` : ''}</option>`).join('')}</select><a class="btn ghost small" data-map-open hidden>${esc(T.open)}</a></div>
<div class="fullmap" data-map data-key="5" data-z="2" data-full><div class="ph"><span class="muted">${esc(U.common.loading)}</span></div></div><p class="src">${esc(T.src)}</p>`;
  return toolShell(ctx, 'map', T, inner, { live: { map: { zin: T.zoomIn, zout: T.zoomOut } } });
}
function seasonPage(ctx) {
  const { loc } = ctx; const U = ui(loc); const T = U.rad; const R = region(loc);
  const cc = ['AR', 'AT', 'AU', 'BE', 'BG', 'BR', 'BY', 'CA', 'CH', 'CL', 'CN', 'CO', 'CZ', 'DE', 'DK', 'EE', 'ES', 'FI', 'FR', 'GB', 'GR', 'HR', 'HU', 'ID', 'IE', 'IL', 'IN', 'IT', 'JP', 'KR', 'KZ', 'LT', 'LV', 'MX', 'MY', 'NL', 'NO', 'NZ', 'PL', 'PT', 'RO', 'RS', 'RU', 'SE', 'SI', 'SK', 'TH', 'TR', 'TW', 'UA', 'US', 'VN', 'ZA'].map((c) => [c, R.of(c) || c]).sort((a, b) => a[1].localeCompare(b[1], intl(loc)));
  const m0 = new Date().getUTCMonth();
  const inner = `<div class="mapbar" data-rad><label>${esc(T.country)} <select class="field" data-rad-c><option value="">${esc(T.world)}</option>${cc.map(([c, n]) => `<option value="${c}">${esc(n)}</option>`).join('')}</select></label>
<div class="months" role="group" aria-label="${esc(T.month)}" style="margin:0">${Array.from({ length: 12 }, (_, m) => `<button type="button" data-m="${m}" aria-pressed="${m === m0}">${esc(monthName(loc, m, 'short').replace('.', ''))}</button>`).join('')}</div></div>
<p class="muted" data-rad-status></p><div data-rad-out>${cards(ctx, seasonTop(m0, 24))}</div><p class="src">${esc(T.src)}</p>`;
  return toolShell(ctx, 'season', T, inner, { live: { rad: { loading: T.loading, error: T.error, nothing: T.nothing, recs: T.recs } } });
}
function myceliumPage(ctx) {
  const { loc } = ctx; const U = ui(loc); const T = U.myc;
  const groups = [['myco', 'mycorrhiza', '#45B9AC'], ['sapro', 'saprobiont', '#F17845'], ['para', 'parasitism', '#7C5CC4']];
  const nodes = groups.map(([k, eco]) => [k, SP.filter((s) => s.m.eco?.includes(eco)).slice(0, 6)]);
  const inner = `<div class="sp-body narrow-side">
<div><div class="cut" data-explorer style="height:min(70vh,620px);touch-action:none" data-nodes="${esc(json(nodes.map(([k, l]) => [k, l.map((s) => [nameOf(s, loc), img(s, 'small'), urls.sp(loc, s)])])))}"><canvas data-cut-canvas></canvas>
<div class="legend" role="group" style="bottom:auto;top:16px">${groups.map(([k, , c]) => `<button type="button" data-layer="${k}" aria-pressed="true"><span class="dot" style="background:${c}"></span>${esc(U.cut[k])}</button>`).join('')}<button type="button" data-layer="roots" aria-pressed="true"><span class="dot" style="background:#7A5232"></span>${esc(T.roots)}</button></div>
<div style="position:absolute;inset-inline-start:16px;bottom:16px;z-index:2;display:flex;gap:6px"><button class="btn ghost small" type="button" data-zoom="1" aria-label="${esc(T.zoomIn)}">+</button><button class="btn ghost small" type="button" data-zoom="-1" aria-label="${esc(T.zoomOut)}">−</button><button class="btn ghost small" type="button" data-zoom="0">${esc(T.resetView)}</button></div>
</div><p class="src">${esc(T.model)}</p></div>
<aside>${groups.map(([k, eco, c]) => `<section class="panel"><h2 style="display:flex;gap:8px;align-items:center"><span class="dot" style="background:${c};width:12px;height:12px"></span>${esc(U.cut[k])}</h2><p class="muted">${esc(T.fact[k])}</p><ul class="refs">${nodes.find(([x]) => x === k)[1].map((s) => `<li><a href="${urls.sp(loc, s)}">${esc(nameOf(s, loc))}</a></li>`).join('')}</ul><a class="link-more" href="${urls.facet(loc, 'eco', eco)}">${esc(ctx.L.home.all)}</a></section>`).join('')}</aside></div>`;
  return toolShell(ctx, 'mycelium', T, inner);
}
function anatomyPage(ctx) {
  const { loc, L } = ctx; const U = ui(loc); const T = U.anat; const P = T.parts;
  const links = { cap: urls.facet(loc, 'cap', 'convex-mushroom-cap'), gills: urls.facet(loc, 'hym', 'lamella'), ring: urls.facet(loc, 'stipe', 'ring-stipe'), stem: urls.facet(loc, 'stipe', 'bare-stipe'), volva: urls.facet(loc, 'stipe', 'volva-stipe'), mycelium: urls.tool(loc, 'mycelium'), spores: urls.spores(loc) };
  const svg = `<svg viewBox="0 0 400 420" role="img" aria-label="${esc(T.h1)}"><g fill="none" stroke="#183A32" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round">
<g data-part="spores">${Array.from({ length: 16 }, (_, i) => `<circle cx="${120 + (i * 37) % 160}" cy="${168 + (i * 13) % 40}" r="2.2" fill="#B9E64A"/>`).join('')}</g>
<g data-part="cap"><path d="M70 150 C76 80 140 50 200 50 C260 50 324 80 330 150 C290 162 110 162 70 150Z" fill="#E6F6C2"/><circle cx="160" cy="92" r="9" fill="#fff"/><circle cx="232" cy="80" r="7" fill="#fff"/><circle cx="270" cy="112" r="6" fill="#fff"/></g>
<g data-part="gills"><path d="${Array.from({ length: 26 }, (_, i) => { const x = 84 + i * 9.4; return `M${x.toFixed(1)} 154L${(200 + (x - 200) * 0.32).toFixed(1)} 174`; }).join('')}" stroke-width="1.4"/></g>
<g data-part="stem"><path d="M184 168 C182 230 178 300 174 352 L226 352 C222 300 218 230 216 168Z" fill="#fff"/></g>
<g data-part="ring"><path d="M164 208 C184 198 216 198 236 208 C226 224 174 224 164 208Z" fill="#fff"/></g>
<g data-part="volva"><path d="M154 360 C150 330 166 318 178 316 L222 316 C234 318 250 330 246 360Z" fill="#F1F5ED"/></g>
<g data-part="mycelium" stroke-width="1.4" stroke-opacity=".7"><path d="M200 362 c-20 12 -60 14 -100 30 M200 362 c18 14 60 18 110 26 M200 362 c-4 16 2 30 -8 50 M150 384 c-20 4 -40 0 -60 8 M260 390 c20 0 34 6 54 4 M120 392 c-10 8 -24 10 -40 20"/></g>
<path d="M20 362 C120 354 280 356 380 362" stroke-opacity=".35"/></g></svg>`;
  const inner = `<div class="anat" data-anat><div>${svg}</div><ul class="parts">${Object.entries(P).map(([k, [h, d]]) => `<li><button type="button" data-part-btn="${k}" aria-pressed="false"><b>${esc(h)}</b><span class="muted">${esc(d)}</span><br><a href="${links[k]}" style="font-size:14px">${esc(T.facet)}</a></button></li>`).join('')}</ul></div>`;
  return toolShell(ctx, 'anatomy', T, inner);
}
function comparePage(ctx) {
  const { loc } = ctx; const U = ui(loc); const T = U.cmp;
  const inner = `<div data-cmp><div class="mapbar"><form data-find data-cmp-find class="find" style="display:block;position:relative"><label class="field" style="width:min(100%,360px)">${ICON_SEARCH}<input type="search" autocomplete="off" placeholder="${esc(T.add)}" aria-label="${esc(T.add)}"></label><ul class="find-res" role="listbox"></ul></form><button class="btn ghost small" type="button" data-cmp-clear>${esc(T.clear)}</button></div>
<div data-cmp-table><p class="empty">${esc(T.empty)}</p></div></div>
<section class="band" style="padding-top:28px"><div class="band-head"><h2>${esc(T.pairs)}</h2></div><ul class="fams">${DOUBLES.map(([a, b]) => `<li><a href="?s=${a.slug},${b.slug}"><img src="${img(b, 'square')}" alt="" loading="lazy" width="75" height="75"><span><b>${esc(nameOf(a, loc))} / ${esc(nameOf(b, loc))}</b><small>${esc(a.gen)}</small></span></a></li>`).join('')}</ul></section>${warnLine(ctx)}`;
  return toolShell(ctx, 'compare', T, inner, { live: { cmp: { row: T.row, remove: T.remove, empty: T.empty } } });
}
function journalPage(ctx) {
  const { loc } = ctx; const U = ui(loc); const T = U.jr;
  const inner = `<div class="journal" data-jr><form class="panel form" data-jr-form><label>${esc(T.species)}<input class="field" name="sp" list="jr-sp" autocomplete="off"></label><datalist id="jr-sp"></datalist><label>${esc(T.date)}<input class="field" type="date" name="date" required></label><label>${esc(T.place)}<input class="field" name="place" maxlength="120"></label><label>${esc(T.note)}<textarea class="field" name="note" rows="4" maxlength="2000"></textarea></label><label>${esc(T.photo)}<input class="field" type="file" name="photo" accept="image/*"></label><button class="btn" type="submit">${esc(T.save)}</button><p class="src" data-jr-msg></p></form>
<div><div class="cat-bar"><span class="count" data-jr-count></span><button class="btn ghost small" type="button" data-jr-csv>${esc(T.export)}</button><button class="btn ghost small" type="button" data-jr-json>${esc(T.exportJ)}</button><label class="btn ghost small">${esc(T.import)}<input type="file" accept="application/json" data-jr-import hidden></label></div><ul class="entries" data-jr-list></ul><p class="empty" data-jr-empty>${esc(T.empty)}</p></div></div>`;
  return toolShell(ctx, 'journal', T, inner, { live: { jr: { del: T.del, count: T.count, unknown: T.unknown, confirm: T.confirm, full: T.full } } });
}
function prosePage(ctx, slug, T, html) { return toolShell(ctx, slug, { ...T, lead: '' }, `<div class="narrow prose">${html}</div>`); }
function simplePage(ctx, p) {
  const { loc, L } = ctx; const P = L.pages[p]; const items = [[P.h1, urls.page(loc, p)]];
  const body = `<div class="wrap narrow">${crumbs(items)}<h1>${esc(P.h1)}</h1><div class="prose" style="margin-top:18px">${p === 'privacy' ? adPrivacy(P.body, loc, 'Mycora') : P.body}${p === 'contact' ? `<p><a class="btn" href="mailto:${MAIL}">${MAIL}</a></p>` : ''}</div></div>`;
  return shell(ctx, { title: P.title, description: P.description, path: urls.page(loc, p), alts: alt(ctx, (l) => urls.page(l, p)), body, ld: [crumbLd(ctx, items)] });
}
export function notFound(ctx) {
  const { loc, L } = ctx;
  return shell(ctx, { title: `${L.nf.title} — Mycora`, description: L.nf.body, path: `/${loc}/404/`, body: `<div class="wrap narrow nf"><p class="nf-code">404</p><h1>${esc(L.nf.h1)}</h1><p>${esc(L.nf.body)}</p><p><a class="btn" href="${urls.home(loc)}">${esc(L.nf.home)}</a> <a class="btn ghost" href="${urls.list(loc)}">${esc(ui(loc).cat.h1)}</a></p></div>`, robots: 'noindex' });
}

// ---------- router ----------
const FAM_SLUG = new Map(FAMS.map((f) => [slugify(f), f]));
export async function route(ctx, path) {
  const parts = path.split('/').filter(Boolean).slice(1); const [a, b] = parts; const U = ui(ctx.loc);
  const out = (h) => (h ? { html: h } : { html: notFound(ctx), status: 404 });
  if (!parts.length) return out(home(ctx));
  if (parts.length === 2) {
    if (a === 'species') { const s = BY.get(b); return out(s && spPage(ctx, s)); }
    if (a === 'family') { const f = FAM_SLUG.get(b); return out(f && famPage(ctx, f)); }
    if (FACET_PATH[a]) { const f = FACET_PATH[a]; const v = valFromSlug(f, b); return out(v && facetPage(ctx, f, v)); }
    return out(null);
  }
  if (parts.length !== 1) return out(null);
  const T = { species: speciesIndex, families: famsIndex, edibility: edibIndex, 'spore-print': sporesIndex, identify, lichens: lichensPage, map: mapPage, season: seasonPage, mycelium: myceliumPage, anatomy: anatomyPage, compare: comparePage, journal: journalPage };
  if (T[a]) return out(T[a](ctx));
  if (a === 'safety') return out(prosePage(ctx, 'safety', U.safety, U.safety.body));
  if (a === 'methodology') return out(prosePage(ctx, 'methodology', U.method, fill(U.method.body, { n: nf(ctx.loc, SP.length), iucn: IUCN_N })));
  if (PAGE_SLUGS.includes(a)) return out(simplePage(ctx, a));
  return out(null);
}
const facetUrls = (loc) => FACETS.flatMap((f) => VALUES[f].map((v) => urls.facet(loc, f, v)));
export const coreUrls = (loc) => [urls.home(loc), urls.list(loc), urls.fams(loc), urls.edib(loc), urls.spores(loc), urls.idk(loc), urls.lichens(loc), ...TOOL_SLUGS.map((t) => urls.tool(loc, t)), ...PAGE_SLUGS.map((p) => urls.page(loc, p))];
const objectUrls = (loc) => [...SP.map((s) => urls.sp(loc, s)), ...FAMS.map((f) => urls.fam(loc, f)), ...facetUrls(loc)];
export function staticPaths(_d, locales) { return locales.flatMap((loc) => [...coreUrls(loc), ...objectUrls(loc)]); }
export const searchIndex = () => SP.map((s) => [s.slug, s.obs, img(s, 'square'), s.lat, ...new Set([...Object.values(s.n), ...Object.values(s.e.wd || {})])]);
// language-neutral catalogue for filters, MycoID, compare and the season radar, plus one names file per locale
export function extraFiles() {
  const famIdx = new Map(FAMS.map((f, i) => [f, i]));
  const rows = SP.map((s) => [s.slug, s.lat, s.ph[0].u.replace('https://inaturalist-open-data.s3.amazonaws.com/photos/', '').replace('/{s}', ''), s.fam || '', s.ed || '', s.m.hym || [], (s.m.cap || []).map(short), (s.m.stipe || []).map(short), s.m.spore || [], s.m.eco || [], s.e.occ || 0, s.obs, s.share || 0, s.lichen ? 1 : 0, s.e.gbif || 0, s.gen]);
  const files = { 'og.jpg': readFileSync(new URL('./brand/og.jpg', import.meta.url)), 'data/cat.json': JSON.stringify({ fams: FAMS, spore: SPORE_HEX, rows }) };
  for (const loc of ALL_LOCALES_FOR_FILES) { const m = {}; for (const s of SP) { const n = nameOf(s, loc); if (n !== s.lat) m[s.slug] = n; } files[`data/names-${loc}.json`] = JSON.stringify(m); }
  const IMG = new URL('./brand/img/hero/', import.meta.url); for (const f of readdirSync(IMG)) if (f.endsWith('.webp')) files[`img/hero/${f}`] = readFileSync(new URL(f, IMG));
  void famIdx; return files;
}
const ALL_LOCALES_FOR_FILES = ALL_LOCALES;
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
export function llmsTxt(origin, locales) {
  const U = ui('en');
  return `# Mycora\n\n> A field guide and toolkit for ${SP.length} mushrooms and lichens: photos (CC licences), spore prints, field traits from Wikidata, seasons and maps from GBIF, an identification aid (MycoID) that ranks candidates by features. It never states that a mushroom is safe to eat.\n\n## Main pages\n\n${locales.map((l) => `- [Mycora (${l})](${origin}/${l}/)`).join('\n')}\n\n## Tools (English)\n\n- [${U.idk.h1}](${origin}/en/identify/): ${U.idk.desc}\n- [${U.cat.h1}](${origin}/en/species/)\n- [${U.spl.h1}](${origin}/en/spore-print/): ${U.spl.desc}\n- [${U.map.h1}](${origin}/en/map/)\n- [${U.rad.h1}](${origin}/en/season/)\n- [${U.myc.h1}](${origin}/en/mycelium/)\n- [${U.method.h1}](${origin}/en/methodology/): ${U.method.desc}\n- [${U.safety.h1}](${origin}/en/safety/)\n\n## Full list\n\n- [Sitemap](${origin}/sitemap.xml)\n`;
}
