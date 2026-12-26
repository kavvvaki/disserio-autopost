// Production truth: for every live site — HTTP status of key pages, robots.txt and sitemap, broken same-site
// requests (images, CSS, JS, fonts), console errors and horizontal overflow on a phone. Writes JSON + markdown.
// Usage: node tools/visual_qa/prod_check.mjs [out-dir] [--shots]
// QA_SITES=dir,dir checks only these sites; QA_FAST=1 takes the first two pages of each; QA_MINUTES is the time budget:
// when it runs out the report is still written and names what was skipped.
import { chromium } from 'playwright';
import { writeFileSync, mkdirSync } from 'node:fs';
import { SITES, WIDTHS } from './sites.mjs';
import { isAd, isStats } from './ads.mjs';
const out = process.argv[2] || 'qa-report'; const shots = process.argv.includes('--shots'); mkdirSync(out, { recursive: true });
const only = (process.env.QA_SITES || '').split(',').filter(Boolean);
const fast = process.env.QA_FAST === '1', stop = Date.now() + (Number(process.env.QA_MINUTES) || 35) * 6e4; const skipped = [];
const browser = await chromium.launch(); const res = [];
const todo = SITES.filter((s) => !only.length || only.includes(s.dir)); if (!todo.length) { console.log('no such site:', only.join(',')); process.exit(1); }
const pool = async (jobs, n) => { await Promise.all(Array.from({ length: n }, async () => { for (let j; (j = jobs.shift());) await j(); })); };
for (const s of todo) {
  const jobs = [], r = { site: s.name, host: s.host, pages: [], robots: null, sitemap: null };
  try { const x = await fetch(`https://${s.host}/robots.txt`); r.robots = x.status; const t = await x.text(); r.sitemapUrl = (t.match(/Sitemap:\s*(\S+)/i) || [])[1] || null; if (r.sitemapUrl) r.sitemap = (await fetch(r.sitemapUrl)).status; } catch (e) { r.robots = String(e.message); }
  for (const p of fast ? s.pages.slice(0, 2) : s.pages) {
    for (const [w, h] of shots ? WIDTHS : [[1440, 900], [390, 844]]) jobs.push(async () => {
      if (Date.now() > stop) { skipped.push(`${s.host}${p}@${w}`); return; }
      const ctx = await browser.newContext({ viewport: { width: w, height: h } });
      // Never load real ads from a robot: ad networks count that as invalid traffic. navigator.webdriver stays true
      // (portfolio/tools/adx.mjs then skips Adsterra) and every ad host is blocked as a second lock.
      await ctx.route((u) => isAd(u.href), (r) => r.abort());
      await ctx.route((u) => isStats(u.href), (r) => r.fulfill({ status: 200, contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' }, body: '' }));
      const page = await ctx.newPage(); const bad = []; const errs = [];
      page.on('response', (x) => { if (isAd(x.url())) errs.push(`QA loaded an ad: ${new URL(x.url()).host}`); });
      page.on('response', (x) => { const u = new URL(x.url()); if (u.host === s.host && x.status() >= 400) bad.push(`${x.status()} ${u.pathname}`); });
      page.on('pageerror', (e) => errs.push(e.message)); page.on('console', (m) => { if (m.type() === 'error' && !isAd(m.location().url)) errs.push(m.text().slice(0, 200)); });
      let status = 0; try { const resp = await page.goto(`https://${s.host}${p}`, { waitUntil: 'networkidle', timeout: 45000 }); status = resp ? resp.status() : 0; await page.waitForTimeout(1200);
        await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 700) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 120)); } window.scrollTo(0, 0); }); await page.waitForTimeout(800);
      } catch (e) { errs.push(`load: ${e.message.slice(0, 120)}`); }
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth).catch(() => null);
      const brokenImgs = await page.evaluate(() => [...document.images].filter((i) => i.getAttribute('src') && i.complete && i.naturalWidth === 0).map((i) => i.getAttribute('src'))).catch(() => []);
      if (shots) await page.screenshot({ path: `${out}/${s.dir}${p.replace(/[^\w.-]+/g, '_')}${w}.jpg`, type: 'jpeg', quality: 60 });
      r.pages.push({ path: p, width: w, status, bad: [...new Set(bad)], errors: [...new Set(errs)], overflow, brokenImgs });
      await ctx.close();
    });
  }
  await pool(jobs, 4); r.pages.sort((a, b) => a.path.localeCompare(b.path) || b.width - a.width);
  res.push(r); console.log(s.name, 'done');
}
await browser.close();
writeFileSync(`${out}/report.json`, JSON.stringify(res, null, 1));
const md = ['| Сайт | robots | sitemap | Страницы с проблемами |', '|---|---|---|---|', ...res.map((r) => { const probs = r.pages.filter((p) => p.status >= 400 || p.status === 0 || p.bad.length || p.errors.length || p.overflow > 2 || p.brokenImgs.length).map((p) => `${p.path} @${p.width}: ${[p.status >= 400 || p.status === 0 ? `HTTP ${p.status}` : '', p.bad.length ? `404/5xx: ${p.bad.slice(0, 4).join(', ')}` : '', p.brokenImgs.length ? `битые картинки: ${p.brokenImgs.slice(0, 3).join(', ')}` : '', p.errors.length ? `ошибки: ${p.errors.slice(0, 2).join(' / ')}` : '', p.overflow > 2 ? `горизонтальный скролл ${p.overflow}px` : ''].filter(Boolean).join('; ')}`); return `| ${r.site} | ${r.robots} | ${r.sitemap ?? '-'} | ${probs.length ? probs.join('<br>') : 'нет'} |`; }), ...(skipped.length ? ['', `Не хватило времени: ${skipped.length} — ${skipped.slice(0, 20).join(', ')}`] : [])];
writeFileSync(`${out}/report.md`, md.join('\n') + '\n'); console.log(md.join('\n'));
