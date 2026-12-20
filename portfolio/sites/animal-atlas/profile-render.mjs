// Rich species profile ("Nature Intelligence Interface"). Server-rendered; app/profile.js adds motion, charts, map, graph, lightbox.
import { shell, card, thumb, nameOf, urls, esc, fill, cap, low, nf, accOf, eUrl, crumbs, crumbLd, faqLd, faqHtml, iucnScale, fmtMass, fmtLen, fmtLife, SPECIES } from './render.mjs';
import PI18N from './i18n/profile.mjs';

const SPEED = { en: 'Speed', ru: 'Скорость', uk: 'Швидкість', kk: 'Жылдамдық', es: 'Velocidad', de: 'Tempo', fr: 'Vitesse', pt: 'Velocidade', it: 'Velocità', nl: 'Snelheid', pl: 'Prędkość', tr: 'Hız', vi: 'Tốc độ', id: 'Kecepatan' };
const SMALL = { hunt: 960 };
const media = (key, w) => `/assets/media/lion/${key}-${w === 640 && SMALL[key] ? SMALL[key] : w}.webp`;
const SPAN = { pride: 'm-74', appearance: 'm-52', roar: 'm-52', hunt: 'm-123', cub: 'm-43', lioness: 'm-43', lionesses: 'm-43', tree: 'm-74', 'cub-etosha': 'm-52', yawn: 'm-52', asiatic: 'm-63', portrait: 'm-63' };
const commons = (file) => `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(file.replace(/ /g, '_'))}`;
const sup = (refs) => `<sup>${(Array.isArray(refs) ? refs : [refs]).map((n) => `<a href="#ref-${n}">${n}</a>`).join(',')}</sup>`;
const fmtSpeed = (loc, L, kmh) => (L.meta.units === 'imperial' ? `${nf(loc, kmh / 1.609, 1)} mph` : `${nf(loc, kmh, 1)} ${loc === 'ru' || loc === 'uk' ? 'км/ч' : loc === 'kk' ? 'км/сағ' : 'km/h'}`);
const fmtRange = (loc, L, kind, [a, b]) => {
  const f = { kg: fmtMass, cm: fmtLen, yr: fmtLife, kmh: fmtSpeed }[kind];
  const A = f(loc, L, a), B = f(loc, L, b);
  const ua = A.replace(/^[\d\s.,\u00a0]+/, ''), ub = B.replace(/^[\d\s.,\u00a0]+/, '');
  return ua === ub ? `${A.slice(0, A.length - ua.length).trim()}–${B}` : `${A} – ${B}`;
};

function chart(ctx, P, kind, T) {
  const { loc, L } = ctx; const M = P.measures[kind]; if (!M) return '';
  const unit = M.unit; const [s0, s1] = M.scale; const pct = (v) => (((v - s0) / (s1 - s0)) * 100).toFixed(2);
  const f = { kg: fmtMass, cm: fmtLen, yr: fmtLife, kmh: fmtSpeed }[unit];
  const row = (label, r, cls, extra = '') => `<div class="ch-row ${cls}"><span class="ch-lbl">${esc(label)}</span><div class="ch-track"><i class="ch-bar" style="--a:${pct(r[0])}%;--b:${pct(r[1])}%"></i>${extra}</div><span class="ch-val">${esc(fmtRange(loc, L, unit, r))}</span></div>`;
  const line = (v, label, cls) => `<i class="ch-line ${cls}" style="--x:${pct(v)}%"><b>${esc(label)} · ${esc(f(loc, L, v))}</b></i>`;
  const imp = L.meta.units === 'imperial';
  const conv = { kg: imp ? [2.20462, 'lb'] : [1, L.f.kg], cm: imp ? [1 / 30.48, L.f.ft] : [1 / 100, L.f.m], yr: [1, L.f.yr], kmh: imp ? [0.621371, 'mph'] : [1, fmtSpeed(loc, L, 1).replace(/^[\d\s.,]+/, '')] }[unit];
  const dmax = s1 * conv[0]; const raw = dmax / 5; const mag = 10 ** Math.floor(Math.log10(raw)); const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((x) => x >= raw);
  const ticks = []; for (let d = 0; d <= dmax + 1e-9; d += step) ticks.push(`<span style="--x:${pct(d / conv[0])}%">${esc(d ? `${nf(loc, d, 1)} ${conv[1]}` : '0')}</span>`);
  void ticks.join;
  let rows = '', lines = '';
  const mark = (m) => (m ? `<i class="ch-mark" style="--x:${pct(m.v)}%" title="${esc(T.wdAvg)}: ${esc(f(loc, L, m.v))}"></i>` : '');
  if (kind === 'weight') { rows = row(T.female, M.female, 'f', mark(M.marks.find((m) => m.k === 'wdFemale'))) + row(T.male, M.male, 'm', mark(M.marks.find((m) => m.k === 'wdMale'))); lines = line(M.human, T.human, 'hu'); }
  if (kind === 'length') { rows = row(T.female, M.female, 'f', `<i class="ch-bar tail" style="--a:${pct(M.female[1])}%;--b:${pct(M.female[1] + M.tailF[1])}%"></i>`) + row(T.male, M.male, 'm', `<i class="ch-bar tail" style="--a:${pct(M.male[1])}%;--b:${pct(M.male[1] + M.tailM[1])}%"></i>`); lines = line(M.human, T.human, 'hu'); }
  if (kind === 'lifespan') { rows = row(T.wild, M.wild, 'f') + row(T.captive, M.captive, 'm'); }
  if (kind === 'speed') { rows = row(T.typical, M.typical, 'f') + `<div class="ch-row m"><span class="ch-lbl">${esc(T.record)}</span><div class="ch-track"><i class="ch-bar" style="--a:0%;--b:${pct(M.record)}%"></i></div><span class="ch-val">${esc(f(loc, L, M.record))}</span></div>`; lines = line(M.human, T.sprint, 'hu'); }
  const legend = kind === 'length' ? `<p class="ch-legend"><i class="sw body"></i>${esc(L.f.length)} <i class="sw tail"></i>${esc(T.tail)}</p>` : kind === 'weight' ? `<p class="ch-legend"><i class="sw mark"></i>${esc(T.wdAvg)}</p>` : '';
  return `<div class="ch" data-chart="${kind}"><div class="ch-plot">${rows}<div class="ch-lines">${lines}</div></div><div class="ch-axis">${ticks.join('')}</div>${legend}<p class="ch-src">${sup(M.ref)}</p></div>`;
}

function chapters(ctx, P, X, T) {
  if (!X?.chapters) return '';
  const alt = (k) => esc(X.alt?.[k] || '');
  const ph = (k, cls = '', sizes = '(max-width: 900px) 100vw, 50vw') => { const m = P.media.photos.find((p) => p.key === k); const w2 = k === 'hunt' ? 1280 : 1280, w1 = k === 'hunt' ? 960 : 640;
    return `<figure class="ph ${cls}" data-photo="${k}"><img src="${media(k, w1)}" srcset="${media(k, w1)} ${w1}w, ${media(k, w2)} ${w2}w" sizes="${sizes}" alt="${alt(k)}" loading="lazy" decoding="async" width="${m.w}" height="${m.h}"><figcaption>${esc(m.place)} · ${esc(m.author)}</figcaption></figure>`; };
  const C = X.chapters; const keys = Object.keys(C);
  const layouts = {
    overview: (h) => `<div class="lay lay-a"><div class="lay-txt">${h}</div>${ph('pride', 'big')}</div>`,
    appearance: (h) => `<div class="lay lay-b">${ph('appearance', 'tall')}<div class="lay-txt">${h}</div></div>`,
    behaviour: (h) => `<div class="lay lay-c"><div class="lay-txt">${h}</div><div class="stack">${ph('roar')}${ph('tree', 'offset')}</div></div>`,
    diet: (h) => `<div class="lay lay-d">${ph('hunt', 'pano', '100vw')}<div class="lay-txt cols">${h}</div></div>`,
    reproduction: (h) => `<div class="lay lay-e">${ph('cub', 'square')}<div class="lay-txt">${h}</div>${ph('cub-etosha', 'small')}</div>`,
    habitat: (h) => `<div class="lay lay-f">${ph('lioness', 'bleed', '100vw')}<div class="lay-txt card-txt">${h}</div>${ph('asiatic', 'inset')}</div>`,
  };
  const tabs = keys.map((k, i) => `<button role="tab" id="tab-${k}" aria-controls="pan-${k}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">${esc(C[k][0])}</button>`).join('');
  const pans = keys.map((k, i) => `<div role="tabpanel" id="pan-${k}" aria-labelledby="tab-${k}" class="pan"${i ? ' hidden' : ''}>${(layouts[k] || ((h) => h))(`<h3>${esc(C[k][0])}</h3>${C[k][1]}`)}</div>`).join('');
  return `<section id="natural" class="pf-sec pf-life"><div class="wrap"><header class="pf-h"><span class="pf-n">03</span><h2>${esc(T.natural)}</h2></header><div class="tabs" role="tablist" aria-label="${esc(T.natural)}">${tabs}<i class="tab-ind" aria-hidden="true"></i></div><div class="pans">${pans}</div></div></section>`;
}

function familyTree(ctx, g, r, T) {
  const { loc } = ctx;
  const lbl = (x) => cap(x.l?.[loc] || '', loc);
  return `<ul class="ft-list">${g.subs.map((S) => `<li><b>${esc(lbl(S) || S.tn || '—')}</b> <i>${esc(S.tn)}</i><ul>${S.genera.map((G) => `<li><b><i>${esc(G.tn)}</i></b><ul>${G.species.map((x) => `<li${x.id === r.id ? ' aria-current="true"' : ''}><a href="${eUrl(loc, x)}">${esc(nameOf(x, loc))}</a> <i>${esc(x.tn)}</i></li>`).join('')}</ul></li>`).join('')}</ul></li>`).join('')}</ul>`;
}

export function profilePage(ctx, r, P, PD, canonical) {
  const { loc, L } = ctx; const S = L.site; const f = L.f; const T = PI18N[loc] || PI18N.en;
  const X = P.text[loc] || null;
  const name = nameOf(r, loc); const s = r.s || 'NE';
  const M = P.measures;
  const famL = r.tax?.family?.[2]?.[loc] ? cap(r.tax.family[2][loc], loc) : r.tax?.family?.[1];
  const altHero = esc(X?.alt?.hero || name);
  const lede = X?.lede || cap(r.d?.[loc] || '', loc);
  const quick = [
    [f.weight, fmtRange(loc, L, 'kg', [M.weight.female[0], M.weight.male[1]])],
    [f.length, fmtRange(loc, L, 'cm', [M.length.female[0], M.length.male[1]])],
    [f.lifespan, fmtRange(loc, L, 'yr', M.lifespan.wild)],
    [T.typical, fmtRange(loc, L, 'kmh', M.speed.typical)],
  ];
  const ri = ['LC', 'NT', 'VU', 'EN', 'CR', 'EW', 'EX'].indexOf(s);
  const dial = ri >= 0 ? `<div class="pf-dial r-${s}" style="--p:${((ri + 1) / 7).toFixed(3)}"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52" class="d-bg"/><circle cx="60" cy="60" r="52" class="d-fg" pathLength="1"/></svg><b>${s}</b><span>${esc(L.status[s][0])}</span></div>` : '';
  const ladder = P.ladder.map(([rank, latin], i) => {
    const tx = rank === 'family' ? r.tax?.family : rank === 'genus' ? r.tax?.genus : rank === 'order' ? r.tax?.order : null;
    const loc1 = tx?.[2]?.[loc] ? cap(tx[2][loc], loc) : rank === 'species' ? name : rank === 'class' ? L.groups.mammals[1] : '';
    const inner = `<span class="lad-rank">${esc(T[rank === 'family' ? 'family_r' : rank])}</span><b>${esc(loc1 || latin)}</b>${loc1 && loc1 !== latin ? `<i>${esc(latin)}</i>` : ''}`;
    return `<li style="--i:${i}">${rank === 'class' ? `<a href="${urls.group(loc, 'mammals')}">${inner}</a>` : inner}</li>`;
  }).join('');
  const factV = (x) => (x.unit === 'km' && L.meta.units === 'imperial' ? [String(Math.round(+x.v / 1.609)), 'mi'] : [x.v, x.unit === 'km' ? (loc === 'ru' || loc === 'uk' || loc === 'kk' ? 'км' : 'km') : x.unit === '%' ? '%' : '']);
  const facts = X ? P.facts.map((x) => { const [v, u] = factV(x); return `<div class="fact"><b data-count="${esc(v)}">${esc(v)}</b><span class="u">${esc(u)}</span><p>${esc(X.facts[x.k])}${sup(x.ref)}</p></div>`; }).join('') : '';
  const chartTabs = ['weight', 'length', 'lifespan', 'speed'];
  const chTabs = chartTabs.map((k, i) => `<button role="tab" id="ctab-${k}" aria-controls="cpan-${k}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">${esc(k === 'speed' ? SPEED[loc] || SPEED.en : f[k])}</button>`).join('');
  const chPans = chartTabs.map((k, i) => `<div role="tabpanel" id="cpan-${k}" aria-labelledby="ctab-${k}" class="cpan"${i ? ' hidden' : ''}>${chart(ctx, P, k, T)}</div>`).join('');
  const rangeData = { present: P.range.present, former: Object.fromEntries(Object.entries(P.range.former).map(([k, v]) => [k, X?.range?.[v] || P.text.en.range[v]])), cells: PD.geo, focus: P.range.focus, loc, t: { present: T.present, former: T.former, recent: T.recent, historic: T.historic, records: T.records } };
  const recentTotal = Object.values(PD.geo?.byIso || {}).reduce((a, [x]) => a + x, 0);
  const famData = { ...PD.graph, current: r.id, loc, names: {} };
  const rel = (r.relc || []).slice(0, 8);
  const photos = [{ key: 'hero', ...P.media.hero, w: 2400, h: 1601 }, ...P.media.photos];
  const gallery = P.media.photos.map((p, i) => `<button class="g-item ${SPAN[p.key] || 'm-43'}" type="button" data-lb="${i}" aria-label="${esc(X?.alt?.[p.key] || name)}"><img src="${media(p.key, 640)}" alt="${esc(X?.alt?.[p.key] || name)}" loading="lazy" decoding="async" width="${p.w}" height="${p.h}"></button>`).join('');
  const lbData = P.media.photos.map((p) => ({ src: media(p.key, 1280), alt: X?.alt?.[p.key] || name, cap: `${p.place} · ${T.photoBy}: ${p.author}, ${p.license}`, href: commons(p.file) }));
  const faqQ = X?.faq || [];
  const items = [['Faunary', urls.home(loc)], [S.nav.explore, urls.animals(loc)], [L.groups[r.g][1], urls.group(loc, r.g)], [name, canonical]];
  const credits = photos.map((p) => `<li><a href="${commons(p.file)}" rel="nofollow noopener" target="_blank">${esc(p.file.replace(/\.(jpe?g|png)$/i, ''))}</a> — ${esc(p.author)}, ${esc(p.license)}</li>`).join('');
  const nav = [['identity', T.identity], ['characteristics', T.characteristics], ...(X ? [['natural', T.natural]] : []), ['range', T.range], ['family', T.family], ['gallery', T.gallery], ...(faqQ.length ? [['faq', T.faq]] : []), ['sources', T.sources]];

  const body = `<article class="pf" style="--acc:${accOf(r.g)}">
<section class="pf-hero" data-hero>
<div class="pf-media" aria-hidden="false">
<div class="pf-layer pf-bg" data-depth="-16"><img src="${media('hero-bg', 1280)}" srcset="${media('hero-bg', 1280)} 1280w, ${media('hero-bg', 2400)} 2400w" sizes="100vw" alt="" fetchpriority="high" decoding="async"></div>
<div class="pf-layer pf-subject" data-depth="8"><img src="${media('hero-lion', 700)}" srcset="${media('hero-lion', 700)} 700w, ${media('hero-lion', 1300)} 1300w" sizes="(max-width: 900px) 92vw, 46vw" alt="${altHero}" decoding="async"></div>
<div class="pf-light" aria-hidden="true"></div><div class="pf-shade" aria-hidden="true"></div>
</div>
<div class="wrap pf-hero-in">
<div class="pf-title">
${crumbs(ctx, items)}
<p class="pf-kicker"><span class="pf-dot"></span>${esc(L.groups[r.g][0])} · ${esc(famL || '')}</p>
<h1>${esc(name)}</h1>
<p class="pf-latin"><i>${esc(r.tn)}</i></p>
${lede ? `<p class="pf-lede">${esc(lede)}</p>` : ''}
<div class="pf-cta"><a class="btn" href="#identity">${esc(T.explore)} <span aria-hidden="true">↓</span></a><a class="btn ghost" href="${urls.compare(loc)}#${r.id}">${esc(T.compare)}</a></div>
</div>
<aside class="pf-inst" aria-label="${esc(T.quick)}">
<p class="lbl">${esc(T.quick)}</p>
<dl>${quick.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
<p class="lbl">${esc(T.status)}</p>${dial}
</aside>
</div>
<div class="wrap pf-hero-foot"><a class="pf-scroll" href="#identity"><i></i>${esc(T.scroll)}</a><span class="pf-credit">${esc(T.photoBy)}: <a href="${commons(P.media.hero.file)}" rel="nofollow noopener" target="_blank">${esc(P.media.hero.author)}</a>, ${esc(P.media.hero.license)} · ${esc(P.media.hero.place)}</span></div>
</section>

<nav class="pf-nav" aria-label="${esc(name)}"><div class="wrap"><div class="pf-nav-in">${nav.map(([id, t]) => `<a href="#${id}">${esc(t)}</a>`).join('')}<i class="pf-ind" aria-hidden="true"></i></div></div></nav>

<section id="identity" class="pf-sec pf-identity"><div class="wrap">
<header class="pf-h"><span class="pf-n">01</span><h2>${esc(T.identity)}</h2></header>
<ol class="lad">${ladder}</ol>
<div class="id-grid">
<div class="id-status"><p class="lbl">${esc(T.status)}</p><div class="id-status-name r-${s}">${esc(L.status[s][0])}</div>${iucnScale(L, s)}<p>${esc(L.t.statusExpl[s])}${sup(3)}</p></div>
${facts ? `<div class="id-facts"><p class="lbl">${esc(T.keyFacts)}</p><div class="facts-grid">${facts}</div></div>` : ''}
</div></div></section>

<section id="characteristics" class="pf-sec pf-chars"><div class="wrap">
<header class="pf-h"><span class="pf-n">02</span><h2>${esc(T.characteristics)}</h2></header>
<div class="tabs" role="tablist" aria-label="${esc(T.characteristics)}">${chTabs}<i class="tab-ind" aria-hidden="true"></i></div>
<div class="cpans">${chPans}</div>
</div></section>

${chapters(ctx, P, X, T)}

<section id="range" class="pf-sec pf-range">
<div class="wrap"><header class="pf-h"><span class="pf-n">04</span><h2>${esc(T.range)}</h2></header></div>
<div class="map-wrap"><div class="map" data-map data-loading="${esc(T.loading)}" aria-label="${esc(T.range)}">
<div class="map-canvas"><div class="map-skel"><span>${esc(T.loading)}</span></div></div>
<div class="map-ui">
<div class="map-layers" role="group" aria-label="${esc(T.range)}">
<label><input type="checkbox" data-layer="present" checked><i class="sw present"></i>${esc(T.present)} <b>${P.range.present.length}</b></label>
<label><input type="checkbox" data-layer="former" checked><i class="sw former"></i>${esc(T.former)} <b>${Object.keys(P.range.former).length}</b></label>
<label><input type="checkbox" data-layer="recent" checked><i class="sw recent"></i>${esc(T.recent)} <b>${nf(loc, recentTotal, 0)}</b></label>
<label><input type="checkbox" data-layer="old"><i class="sw old"></i>${esc(T.historic)}</label>
</div>
<div class="map-ctl"><button type="button" data-zoom="1" aria-label="${esc(T.zoomIn)}">+</button><button type="button" data-zoom="-1" aria-label="${esc(T.zoomOut)}">−</button><span class="sep"></span><button type="button" data-focus="world">${esc(T.world)}</button><button type="button" data-focus="africa">${esc(T.africa)}</button><button type="button" data-focus="india">${esc(T.india)}</button></div>
</div>
<div class="map-tip" role="status" hidden></div>
</div></div>
<div class="wrap"><p class="map-note">${esc(T.mapNote)}${sup([2, 1, 4, 5])}</p></div>
<script type="application/json" id="range-data">${JSON.stringify(rangeData).replace(/</g, '\\u003c')}</script>
</section>

<section id="family" class="pf-sec pf-family"><div class="wrap">
<header class="pf-h"><span class="pf-n">05</span><h2>${esc(T.family)}</h2><p class="pf-hint">${esc(T.graphHint)}</p></header>
<div class="ft" data-graph data-family="${esc(T.family_r)}" data-subfamily="${esc(T.subfamily)}" data-genus="${esc(T.genus)}" data-open="${esc(T.open)}" data-speciesn="${esc(T.speciesN.replace("{n}", "%n"))}"><div class="ft-svg"></div><aside class="ft-side" aria-live="polite"></aside>${familyTree(ctx, PD.graph, r, T)}</div>
<script type="application/json" id="family-data">${JSON.stringify(famData).replace(/</g, '\\u003c')}</script>
${rel.length ? `<div class="pf-related"><h3>${esc(L.t.related)}</h3><div class="rail-grid">${rel.map((x) => card(ctx, x)).join('')}</div></div>` : ''}
</div></section>

<section id="gallery" class="pf-sec pf-gallery"><div class="wrap">
<header class="pf-h"><span class="pf-n">06</span><h2>${esc(T.gallery)}</h2></header>
<div class="mosaic">${gallery}</div>
</div>
<dialog class="lb" aria-label="${esc(T.gallery)}"><figure><img alt=""><figcaption><span class="lb-cap"></span> <a class="lb-src" rel="nofollow noopener" target="_blank">Commons ↗</a></figcaption></figure><button class="lb-x" type="button" aria-label="${esc(T.close)}">×</button><button class="lb-p" type="button" aria-label="${esc(T.prev)}">‹</button><button class="lb-n" type="button" aria-label="${esc(T.next)}">›</button></dialog>
<script type="application/json" id="lb-data">${JSON.stringify(lbData).replace(/</g, '\\u003c')}</script>
</section>

${faqQ.length ? `<div id="faq" class="wrap">${faqHtml(S, faqQ)}</div>` : ''}

<section id="sources" class="pf-sec pf-sources"><div class="wrap">
<header class="pf-h"><span class="pf-n">07</span><h2>${esc(T.sources)}</h2></header>
<div class="src-grid"><ol class="refs">${P.refs.map((x, i) => `<li id="ref-${i + 1}"><a href="${x.u}" rel="noopener" target="_blank">${esc(x.t)}</a></li>`).join('')}</ol>
<div class="credits"><p class="lbl">${esc(T.photoBy)}</p><ul>${credits}</ul><p class="small">${esc(T.changes)}</p></div></div>
</div></section>
</article>`;

  const title = fill(L.t.title, { name });
  const description = `${name} (${r.tn}): ${lede}`.slice(0, 300);
  const ld = [crumbLd(ctx, items), { '@context': 'https://schema.org', '@type': 'WebPage', name: title, inLanguage: loc, about: { '@type': 'Taxon', name: r.tn, alternateName: name, taxonRank: 'species', sameAs: [`https://www.wikidata.org/wiki/Q${r.id}`, 'https://www.gbif.org/species/5219404'] }, primaryImageOfPage: { '@type': 'ImageObject', contentUrl: `${ctx.origin}${media('hero-bg', 2400)}`, creditText: P.media.hero.author, license: commons(P.media.hero.file) } }];
  if (faqQ.length) ld.push(faqLd(faqQ));
  const alts = ctx.locales.filter((l) => r.l?.[l] || l === 'en').map((l) => [l, eUrl(l, r)]);
  const extraHead = `<link rel="preload" as="image" href="${media('hero-bg', 1280)}" imagesrcset="${media('hero-bg', 1280)} 1280w, ${media('hero-bg', 2400)} 2400w" imagesizes="100vw" fetchpriority="high"><meta name="view-transition" content="same-origin">`;
  const extraScripts = `<script type="module" src="${ctx.assets['profile.js']}" data-map="${ctx.assets['map.js']}"></script>`;
  return { html: shell(ctx, { title, description, path: canonical, alts, body, ld, ogImage: `${ctx.origin}${media('hero-bg', 1280)}`, bodyClass: 'is-profile', extraHead, extraScripts }) };
}
