// Portfolio static builder: node core/build.mjs [siteId]
// Output: dist/<host>/... One folder per site; the Worker maps Host → folder.
import { readdir, mkdir, writeFile, readFile, cp, rm } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build as esbuild } from 'esbuild';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(ROOT, 'dist');
const TODAY = new Date().toISOString().slice(0, 10);
const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const hash = (buf) => createHash('sha256').update(buf).digest('hex').slice(0, 10);
const LANG_NAMES = { en: 'English', ru: 'Русский', es: 'Español', de: 'Deutsch', fr: 'Français', pt: 'Português', kk: 'Қазақша' };
const OG_LOCALE = { en: 'en_US', ru: 'ru_RU', es: 'es_ES', de: 'de_DE', fr: 'fr_FR', pt: 'pt_BR', kk: 'kk_KZ' };

async function buildSite(id) {
  const dir = join(ROOT, 'sites', id);
  const cfg = (await import(pathToFileURL(join(dir, 'site.config.mjs')))).default;
  const out = join(DIST, cfg.host);
  await rm(out, { recursive: true, force: true });
  await mkdir(join(out, 'assets'), { recursive: true });
  const origin = `https://${cfg.host}`;

  // assets
  const assets = {};
  const put = async (name, buf) => { const h = hash(buf); const [b, ext] = [name.replace(/\.[^.]+$/, ''), name.split('.').pop()]; const f = `${b}.${h}.${ext}`; await writeFile(join(out, 'assets', f), buf); assets[name] = `/assets/${f}`; };
  const css = Buffer.concat([await readFile(join(dir, 'brand/site.css')), Buffer.from('\n'), await readFile(join(dir, 'app/planner.css'))]);
  const cssMin = (await esbuild({ stdin: { contents: css.toString(), loader: 'css' }, minify: true, write: false })).outputFiles[0].contents;
  await put('site.css', Buffer.from(cssMin));
  if (cfg.sections.app) {
    const js = await esbuild({ entryPoints: [join(dir, 'app/planner.js')], bundle: true, minify: true, format: 'esm', target: 'es2020', write: false });
    await put('app.js', Buffer.from(js.outputFiles[0].contents));
  }
  await put('site.js', Buffer.from(SITE_JS));
  await cp(join(dir, 'brand/fonts'), join(out, 'assets/fonts'), { recursive: true });
  await put('logo.svg', await readFile(join(dir, 'brand', cfg.brand.logo)));
  await writeFile(join(out, 'favicon.svg'), await readFile(join(dir, 'brand/favicon.svg')));

  // pages
  const content = {};
  for (const loc of cfg.locales) content[loc] = (await import(pathToFileURL(join(dir, 'content', `${loc}.mjs`)))).default;
  const urls = [];
  const url = (loc, slug) => `/${loc}/${slug ? `${slug}/` : ''}`;
  for (const loc of cfg.locales) {
    const C = content[loc];
    for (const p of C.pages) {
      const alts = cfg.locales.filter((l) => content[l].pages.some((q) => q.slug === p.slug));
      const html = page({ cfg, C, loc, p, alts, assets, origin, url, content });
      const path = join(out, loc, p.slug, 'index.html');
      await mkdir(dirname(path), { recursive: true });
      await writeFile(path, html);
      urls.push({ loc: url(loc, p.slug), alts: alts.map((l) => [l, url(l, p.slug)]), slug: p.slug });
    }
    // 404 per locale
    await writeFile(join(out, loc, '404.html'), page({ cfg, C, loc, p: { slug: '__404', type: 'page', title: C.ui.notFound, h1: C.ui.notFound, description: '', body: `<p>${esc(C.ui.notFoundText)} <a class="cta" href="${url(loc, '')}">${esc(C.ui.backHome)}</a></p>` }, alts: [loc], assets, origin, url, content, noindex: true }));
  }
  const def = cfg.defaultLocale;
  await writeFile(join(out, '404.html'), await readFile(join(out, def, '404.html')));
  await writeFile(join(out, 'index.html'), `<!doctype html><meta charset="utf-8"><title>${esc(cfg.brand.name)}</title><meta http-equiv="refresh" content="0;url=/${def}/"><link rel="canonical" href="${origin}/${def}/">${cfg.locales.map((l) => `<link rel="alternate" hreflang="${l}" href="${origin}/${l}/">`).join('')}<link rel="alternate" hreflang="x-default" href="${origin}/${def}/"><a href="/${def}/">${esc(cfg.brand.name)}</a>`);

  const sm = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.map((u) => `<url><loc>${origin}${u.loc}</loc><lastmod>${TODAY}</lastmod>${u.alts.map(([l, h]) => `<xhtml:link rel="alternate" hreflang="${l}" href="${origin}${h}"/>`).join('')}<xhtml:link rel="alternate" hreflang="x-default" href="${origin}${u.alts.find(([l]) => l === def)?.[1] || u.loc}"/></url>`).join('\n')}\n</urlset>\n`;
  await writeFile(join(out, 'sitemap.xml'), sm);
  await writeFile(join(out, 'robots.txt'), cfg.indexable ? `User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${origin}/sitemap.xml\n` : 'User-agent: *\nDisallow: /\n');
  if (cfg.ads.adsenseClient) await writeFile(join(out, 'ads.txt'), `google.com, ${cfg.ads.adsenseClient.replace('ca-', '')}, DIRECT, f08c47fec0942fa0\n`);
  await writeFile(join(out, 'site.webmanifest'), JSON.stringify({ name: cfg.brand.name, short_name: cfg.brand.short, start_url: `/${def}/`, display: 'standalone', background_color: '#fbf8f1', theme_color: cfg.brand.themeColor, icons: [{ src: '/favicon.svg', sizes: 'any', type: 'image/svg+xml' }] }));
  await writeFile(join(out, '_meta.json'), JSON.stringify({ id: cfg.id, host: cfg.host, locales: cfg.locales, defaultLocale: def, indexable: cfg.indexable, built: new Date().toISOString(), pages: urls.length }));
  return { id, host: cfg.host, pages: urls.length };
}

function page({ cfg, C, loc, p, alts, assets, origin, url, content, noindex }) {
  const canon = `${origin}${url(loc, p.slug)}`;
  const isApp = p.type === 'home' || p.type === 'template';
  const robots = noindex || !cfg.indexable ? 'noindex,follow' : 'index,follow,max-image-preview:large';
  const crumbs = p.slug ? [[C.ui.breadcrumbsHome, url(loc, '')], ...(p.type === 'template' ? [[C.nav.templates, null]] : p.type === 'guide' ? [[C.nav.guides, null]] : []), [p.h1, null]] : null;
  const ld = [];
  if (isApp) ld.push({ '@context': 'https://schema.org', '@type': 'WebApplication', name: p.type === 'home' ? cfg.brand.name : p.h1, url: canon, applicationCategory: 'DesignApplication', operatingSystem: 'Any (web browser)', inLanguage: loc, offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' }, description: p.description });
  if (p.type === 'guide') ld.push({ '@context': 'https://schema.org', '@type': 'Article', headline: p.h1, description: p.description, inLanguage: loc, dateModified: TODAY, mainEntityOfPage: canon, publisher: { '@type': 'Organization', name: cfg.brand.name, logo: { '@type': 'ImageObject', url: `${origin}${assets['logo.svg']}` } } });
  if (p.faq?.length) ld.push({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: p.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) });
  if (crumbs) ld.push({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: crumbs.map(([n, u], i) => ({ '@type': 'ListItem', position: i + 1, name: n, ...(u ? { item: `${origin}${u}` } : {}) })) });
  if (p.type === 'home') ld.push({ '@context': 'https://schema.org', '@type': 'WebSite', name: cfg.brand.name, url: `${origin}/${loc}/`, inLanguage: loc });

  const pages = C.pages;
  const templates = pages.filter((q) => q.type === 'template');
  const guides = pages.filter((q) => q.type === 'guide');
  const navCur = (slug) => (slug === p.slug ? ' aria-current="page"' : '');
  const adSlot = (name) => (cfg.ads.adsenseClient && cfg.ads.slots[name] ? `<div class="ad-slot"><ins class="adsbygoogle" style="display:block" data-ad-client="${cfg.ads.adsenseClient}" data-ad-slot="${cfg.ads.slots[name]}" data-ad-format="auto" data-full-width-responsive="true"></ins></div>` : '');
  const cards = (list) => `<div class="cards">${list.filter((q) => q.slug !== p.slug).map((q) => `<a class="card" href="${url(loc, q.slug)}"><b>${esc(q.h1)}</b><span>${esc(q.description.split('. ')[0])}.</span></a>`).join('')}</div>`;
  const faq = p.faq?.length ? `<section class="faq prose"><h2>FAQ</h2>${p.faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</section>` : '';
  const form = p.form ? `<form class="contact" data-ok="${esc(p.form.ok)}" data-err="${esc(p.form.err)}"><input type="hidden" name="site" value="${cfg.id}"><input type="hidden" name="locale" value="${loc}">
<label>${esc(p.form.name)}<br><input name="name" maxlength="80" autocomplete="name"></label>
<label>${esc(p.form.email)}<br><input name="email" type="email" required maxlength="120" autocomplete="email"></label>
<label>${esc(p.form.topic)}<br><select name="topic">${p.form.topics.map((t) => `<option>${esc(t)}</option>`).join('')}</select></label>
<label>${esc(p.form.message)}<br><textarea name="message" required rows="6" maxlength="4000"></textarea></label>
<input name="website" tabindex="-1" autocomplete="off" style="position:absolute;left:-9999px" aria-hidden="true">
<button class="cta" type="submit">${esc(p.form.send)}</button><p class="form-status" role="status"></p></form>` : '';

  const main = isApp ? `
<div class="wrap">
  ${crumbs ? `<nav class="crumbs" aria-label="breadcrumb">${crumbs.map(([n, u]) => (u ? `<a href="${u}">${esc(n)}</a>` : `<span>${esc(n)}</span>`)).join(' › ')}</nav>` : ''}
  <header class="hero"><h1>${esc(p.h1)}</h1><p>${esc(p.intro || p.description)}</p>${p.badges ? `<div class="badges">${p.badges.map((b) => `<span>${esc(b)}</span>`).join('')}</div>` : ''}</header>
  <div id="hp-app"${p.template ? ` data-template="${p.template}"` : ''}><noscript>${esc(p.description)}</noscript></div>
</div>
${adSlot('belowApp')}
<div class="wrap"><article class="prose">${p.body}</article>${faq}
  <h2>${esc(C.nav.templates)}</h2>${cards(templates)}
  <h2>${esc(C.nav.guides)}</h2>${cards(guides)}
</div>` : `
<div class="wrap">
  ${crumbs ? `<nav class="crumbs" aria-label="breadcrumb">${crumbs.map(([n, u]) => (u ? `<a href="${u}">${esc(n)}</a>` : `<span>${esc(n)}</span>`)).join(' › ')}</nav>` : ''}
  <article class="prose"><h1>${esc(p.h1)}</h1>${p.type === 'guide' ? `<p style="color:var(--muted);font-size:14px">${esc(C.ui.updated)}: ${TODAY}</p>` : ''}${p.body}${form}</article>
  ${p.type === 'guide' ? `${adSlot('inGuide')}${faq}<p><a class="cta" href="${url(loc, '')}">${esc(C.ui.backHome)}</a></p><h2>${esc(C.ui.related)}</h2>${cards([...guides, ...templates.slice(0, 3)])}` : faq}
</div>`;

  return `<!doctype html>
<html lang="${loc}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(p.title)}</title>
${p.description ? `<meta name="description" content="${esc(p.description)}">` : ''}
<meta name="robots" content="${robots}">
<link rel="canonical" href="${canon}">
${alts.length > 1 ? alts.map((l) => `<link rel="alternate" hreflang="${l}" href="${origin}${url(l, p.slug)}">`).join('\n') + `\n<link rel="alternate" hreflang="x-default" href="${origin}${url(cfg.defaultLocale, p.slug)}">` : ''}
<meta property="og:type" content="${p.type === 'guide' ? 'article' : 'website'}"><meta property="og:site_name" content="${esc(cfg.brand.name)}"><meta property="og:title" content="${esc(p.title)}"><meta property="og:description" content="${esc(p.description)}"><meta property="og:url" content="${canon}"><meta property="og:locale" content="${OG_LOCALE[loc] || loc}"><meta property="og:image" content="${origin}/og/${loc}.png"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="${cfg.brand.themeColor}">
<link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="manifest" href="/site.webmanifest">
<link rel="preload" href="/assets/fonts/manrope-${loc === 'ru' || loc === 'kk' ? 'cyrillic' : 'latin'}-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${assets['site.css']}">
${ld.map((j) => `<script type="application/ld+json">${JSON.stringify(j).replace(/</g, '\\u003c')}</script>`).join('\n')}
${cfg.ads.adsenseClient ? `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${cfg.ads.adsenseClient}" crossorigin="anonymous"></script>` : ''}
${cfg.analytics.ga4 ? `<script async src="https://www.googletagmanager.com/gtag/js?id=${cfg.analytics.ga4}"></script><script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied'});gtag('js',new Date());gtag('config','${cfg.analytics.ga4}')</script>` : ''}
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="site-head"><div class="wrap">
<a class="brand" href="${url(loc, '')}"><img src="${assets['logo.svg']}" alt="" width="32" height="32">${esc(cfg.brand.name)}</a>
<nav class="nav" aria-label="main"><a href="${url(loc, '')}"${navCur('')}>${esc(C.nav.home)}</a><a href="${url(loc, templates[0]?.slug || '')}">${esc(C.nav.templates)}</a><a href="${url(loc, guides[0]?.slug || '')}">${esc(C.nav.guides)}</a><a href="${url(loc, 'about')}"${navCur('about')}>${esc(C.nav.about)}</a></nav>
${alts.length > 1 ? `<div class="lang" aria-label="${esc(C.ui.lang)}">${alts.map((l) => `<a href="${url(l, p.slug)}" hreflang="${l}" lang="${l}"${l === loc ? ' aria-current="true"' : ''}>${l.toUpperCase()}</a>`).join('')}</div>` : ''}
</div></header>
<main id="main">${main}</main>
<footer class="site-foot"><div class="wrap">
<nav><a href="${url(loc, 'about')}">${esc(C.nav.about)}</a>${pages.filter((q) => ['methodology', 'privacy', 'terms', 'contact'].includes(q.slug)).map((q) => `<a href="${url(loc, q.slug)}">${esc(q.h1)}</a>`).join('')}</nav>
<p>${esc(C.ui.footerNote)} © ${new Date().getFullYear()} <a href="https://disserio.com/">Disserio</a></p>
</div></footer>
${isApp ? `<script type="module" src="${assets['app.js']}"></script>` : ''}
<script defer src="${assets['site.js']}"></script>
${cfg.analytics.cfBeacon ? `<script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token":"${cfg.analytics.cfBeacon}"}'></script>` : ''}
${cfg.ads.adsenseClient ? '<script>document.querySelectorAll(".adsbygoogle").forEach(()=>{(window.adsbygoogle=window.adsbygoogle||[]).push({})})</script>' : ''}
</body>
</html>`;
}

// Small shared script: contact form + client error reporting.
const SITE_JS = `(()=>{const f=document.querySelector('form.contact');if(f){f.addEventListener('submit',async e=>{e.preventDefault();const st=f.querySelector('.form-status'),b=f.querySelector('button');b.disabled=true;try{const r=await fetch('/api/contact',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(Object.fromEntries(new FormData(f)))});if(!r.ok)throw 0;f.reset();st.textContent=f.dataset.ok}catch{st.textContent=f.dataset.err}b.disabled=false})}
let n=0;const rep=(m,s)=>{if(n++>3)return;try{navigator.sendBeacon('/api/err',JSON.stringify({m:String(m).slice(0,500),s:String(s||'').slice(0,1500),u:location.pathname}))}catch{}};addEventListener('error',e=>rep(e.message,e.error&&e.error.stack));addEventListener('unhandledrejection',e=>rep(e.reason&&e.reason.message||e.reason,e.reason&&e.reason.stack))})();`;

const only = process.argv[2];
const sites = (await readdir(join(ROOT, 'sites'), { withFileTypes: true })).filter((d) => d.isDirectory() && !d.name.startsWith('_') && (!only || d.name === only)).map((d) => d.name);
const res = [];
for (const id of sites) res.push(await buildSite(id));
await writeFile(join(DIST, 'sites.json'), JSON.stringify(Object.fromEntries(res.map((r) => [r.host, r.id]))));
console.log(res.map((r) => `${r.id} → ${r.host}: ${r.pages} pages`).join('\n'));
