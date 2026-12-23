// Mechanica laboratory check: every control, then screenshots at several widths. Usage: OUT=folder node tools/mechanica/check.mjs [fn,lab,exp,eng,mob,tab,gfn,glab,gmob]
import { chromium } from 'playwright';
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { join, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const D = fileURLToPath(new URL('../../dist-static/mechanica.disserio.com', import.meta.url)), OUT = process.env.OUT || '.', PORT = 4620 + (process.pid % 300);
const TY = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.webp': 'image/webp', '.png': 'image/png' };
const server = http.createServer(async (q, r) => {
  let u = q.url.split('?')[0]; if (u.endsWith('/')) u += 'index.html';
  try { const b = await readFile(join(D, u)); r.writeHead(200, { 'content-type': TY[extname(u)] || 'text/plain' }); r.end(b); } catch { r.writeHead(404); r.end(); }
}).listen(PORT);
const O = `http://localhost:${PORT}`;
const b = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu', '--use-angle=d3d11', '--ignore-gpu-blocklist'] });
const open = async (path, w = 1440, h = 900, o = {}) => {
  const c = await b.newContext({ viewport: { width: w, height: h }, acceptDownloads: true, permissions: ['clipboard-read', 'clipboard-write'], ...o });
  const p = await c.newPage(); p.er = [];
  p.on('pageerror', (e) => p.er.push(e.message)); p.on('console', (m) => { if (m.type() === 'error' && !m.text().includes('ERR_FAILED')) p.er.push(m.text()); });
  await p.route((u) => u.hostname !== 'localhost' && u.protocol !== 'blob:', (r) => r.abort());
  await p.goto(O + path); return p;
};
const on = (p) => p.waitForSelector('[data-three=on]', { timeout: 12000 });
const st = (p) => p.evaluate(() => { const { sim, ...r } = document.querySelector('[data-lab]').__mc.state; return r; });
const set = (p, k, v) => p.$eval(k, (e, v) => { e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); }, v);
const shot = async (p, n, full) => {
  await p.waitForTimeout(600);
  const r = await p.evaluate(() => { const d = document.documentElement; return { over: d.scrollWidth - d.clientWidth, small: [...document.querySelectorAll('button,select,summary')].filter((e) => { const r = e.getBoundingClientRect(); return r.width && r.height < 24; }).length }; });
  await p.screenshot({ path: `${OUT}/mechanica-${n}.png`, fullPage: !!full, timeout: 12000 }); console.log(n, JSON.stringify(r), p.er.length ? p.er.slice(0, 3) : 'ok');
};
const jobs = {
  async fn() {
    const p = await open('/en/'), R = {}, w = (t) => p.waitForTimeout(t); await on(p);
    const click = (s) => p.click(s, { timeout: 4000 });
    const ok = async (n, f) => { try { R[n] = !!(await f()); } catch (e) { R[n] = String(e).slice(0, 160); } };
    const dd = () => p.$$eval('.res dd, .res figcaption b', (e) => e.map((x) => x.textContent).join());
    await ok('play', async () => { const a = (await st(p)).deg; await click('[data-act=play]'); await w(300); return (await st(p)).deg !== a; });
    await ok('pause', async () => { await click('[data-act=play]'); const a = (await st(p)).deg; await w(200); return (await st(p)).deg === a; });
    await ok('step', async () => { const a = Math.round((await st(p)).deg); await click('[data-act=step]'); return (await st(p)).deg === (a + 1) % 720; });
    await ok('idleStops', async () => { await w(700); const a = (await st(p)).frames; await w(500); return (await st(p)).frames === a; });
    for (const c of ['solid', 'cut', 'glass']) await ok(`case_${c}`, async () => { await click(`[data-case=${c}]`); return (await st(p)).casing === c; });
    await ok('parts11', async () => { let n = 0; for (const k of await p.$$eval('.tree [data-part]', (e) => e.map((x) => x.dataset.part))) { await click(`.tree [data-part=${k}]`); if ((await st(p)).sel === k && await p.isVisible('.card h2')) n++; } return n === 11; });
    await ok('cardInView', () => p.evaluate(() => { const r = document.querySelector('.card').getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; }));
    await ok('only', async () => { await click('[data-act=only]'); return (await st(p)).only; });
    await ok('onlyOff', async () => { await click('[data-act=only]'); return !(await st(p)).only; });
    await ok('hide', async () => { await click('.card [data-act=hide]'); return (await st(p)).hidden.length === 1; });
    await ok('show', async () => { await click('.card [data-act=hide]'); return !(await st(p)).hidden.length; });
    await ok('eye', async () => { await click('[data-eye=block]'); const a = (await st(p)).hidden.includes('block'); await click('[data-eye=block]'); return a; });
    await ok('close', async () => { await click('[data-act=close]'); return !(await st(p)).sel && !(await p.isVisible('.card h2')); });
    await ok('find', async () => { await p.fill('.tree input', 'valv'); const n = await p.$$eval('.tree li:not([hidden])', (e) => e.length); await p.fill('.tree input', 'zzz'); const e = await p.isVisible('.tree .no'); await p.fill('.tree input', ''); return n === 1 && e; });
    await ok('clickModel', async () => { const v = await p.locator('.view canvas').boundingBox(); await p.mouse.click(v.x + v.width * 0.5, v.y + v.height * 0.55); await w(100); R.hit = (await st(p)).sel; return R.hit; });
    await ok('open', async () => { await click('[data-act=open]'); await w(900); return (await st(p)).open; });
    await ok('labelsBtn', async () => { await click('[data-act=names]'); const a = await p.getAttribute('[data-act=names]', 'aria-pressed'); await click('[data-act=names]'); return a === 'false'; });
    await ok('exp', async () => { await click('.bar [data-mode-set=exp]'); return p.isVisible('.knobs'); });
    for (const k of ['cr', 'stroke', 'timing', 'throttle', 'rpm']) await ok(`k_${k}`, async () => { const a = await dd(); await set(p, `[data-k=${k}]`, await p.$eval(`[data-k=${k}]`, (e) => e.min)); await w(60); return a !== await dd(); });
    await ok('curves', async () => { await w(900); return p.$$eval('.cv .c1', (e) => e.length === 2 && e.every((x) => (x.getAttribute('d') || '').length > 60)); });
    await ok('stall', async () => { await set(p, '[data-k=throttle]', 0.1); await set(p, '[data-k=rpm]', 3000); const a = await p.isVisible('.warn.bad'), b = await p.isHidden('.share'); await set(p, '[data-k=throttle]', 1); return a && b && await p.isVisible('.share'); });
    await ok('sliderReach', () => p.evaluate(() => [...document.querySelectorAll('input[data-k]')].every((i) => { i.scrollIntoView({ block: 'nearest' }); const r = i.getBoundingClientRect(); return r.height > 20 && r.height < 40 && getComputedStyle(i).opacity === '1' && document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2) === i; })));
    await ok('save', async () => { await click('[data-act=save]'); return (await p.$$('.runs li')).length === 1; });
    await ok('url', async () => { await w(350); return (await p.evaluate(() => location.hash)).includes('cr=8'); });
    await ok('share', async () => { await click('[data-act=share]'); return (await p.evaluate(() => navigator.clipboard.readText())).includes('#'); });
    await ok('csv', async () => { const [d] = await Promise.all([p.waitForEvent('download', { timeout: 4000 }), click('[data-act=csv]')]); return d.suggestedFilename().endsWith('.csv'); });
    await ok('reset', async () => { await click('[data-act=reset]'); await w(60); const a = await st(p); return a.p.cr === 10 && a.p.timing === 0 && !a.open; });
    await ok('loadSaved', async () => { await click('.runs li button'); return (await st(p)).p.cr === 8; });
    await ok('persist', async () => { await w(350); await p.reload(); return (await p.$$('.runs li')).length === 1; });
    await ok('delSaved', async () => { await on(p); await click('.runs li button:last-child'); return !(await p.$$('.runs li')).length; });
    await ok('keys', async () => { await p.focus('[data-lab]'); const a = Math.round((await st(p)).deg); await p.keyboard.press('ArrowRight'); return (await st(p)).deg === (a + 1) % 720; });
    await ok('full', async () => { await click('[data-act=full]'); await w(400); const f = await p.evaluate(() => !!document.fullscreenElement); if (f) await p.evaluate(() => document.exitFullscreen()); return f; });
    for (let i = 0; i < 4; i++) await ok(`s${i}`, async () => { await click(`[data-stroke="${i}"]`); return Math.floor((await st(p)).deg / 180) === i; });
    const m0 = (await st(p)).info; for (let i = 0; i < 40; i++) { await set(p, '[data-k=stroke]', 7 + i / 10); await w(20); } await w(200); const m1 = (await st(p)).info;
    const bad = Object.entries(R).filter(([k, v]) => v !== true && k !== 'hit');
    console.log('functions', Object.keys(R).length - 1, 'failed', JSON.stringify(bad), 'hit', R.hit, 'gpu geometries', m0.geometries, '->', m1.geometries, 'errors', p.er.length ? p.er : 'none');
  },
  async lab() { const p = await open('/ru/'); await on(p); await p.click('.tree [data-part=piston]'); await shot(p, 'lab'); await p.click('[data-act=open]'); await p.waitForTimeout(1200); await shot(p, 'open'); },
  async exp() { const p = await open('/ru/#cr=13&timing=-60&deg=6', 1280, 800); await on(p); await shot(p, 'exp'); await p.click('[data-act=reset]'); await p.click('.bar [data-mode-set=exp]'); await p.click('.tree [data-part=crankshaft]'); await p.click('[data-act=only]'); await p.waitForTimeout(900); await shot(p, 'only'); },
  async eng() { const p = await open('/ru/four-stroke-engine/'); await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 500) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 40)); } scrollTo(0, 0); }); await shot(p, 'eng', true); const q = await open('/404.html'); await shot(q, '404'); },
  async mob() { const p = await open('/ru/', 390, 844, { isMobile: true, hasTouch: true, deviceScaleFactor: 2 }); await shot(p, 'mob0'); await p.tap('.gate [data-act=three]'); await on(p); await p.tap('[data-act=play]'); await p.tap('.tabs [data-mode-set=list]'); await p.tap('.tree [data-part=valves]'); await shot(p, 'mob1'); await p.tap('.tabs [data-mode-set=exp]'); await shot(p, 'mob2', true); },
  async tab() { const p = await open('/en/', 768, 1024); await p.click('.gate [data-act=three]'); await on(p); await shot(p, 'tab'); },
  // planetary gear set
  async gfn() {
    const p = await open('/en/planetary-gear/'), R = {}, w = (t) => p.waitForTimeout(t); await on(p); const click = (s) => p.click(s, { timeout: 4000 });
    const ok = async (n, f) => { try { R[n] = !!(await f()); } catch (e) { R[n] = String(e).slice(0, 160); } }; const val = (k) => p.$eval(`.res [data-out=${k}]`, (e) => e.textContent);
    await ok('play', async () => { const a = (await st(p)).deg; await click('[data-act=play]'); await w(300); const b = (await st(p)).deg; await click('[data-act=play]'); return b > a; });
    await ok('step', async () => { const a = Math.round((await st(p)).deg); await click('[data-act=step]'); return (await st(p)).deg === a + 1; });
    await ok('idleStops', async () => { await w(700); const a = (await st(p)).frames; await w(500); return (await st(p)).frames === a; });
    for (const c of ['solid', 'cut', 'glass']) await ok(`case_${c}`, async () => { await click(`[data-case=${c}]`); return (await st(p)).casing === c; });
    const ks = await p.$$eval('.tree [data-part]', (e) => e.map((x) => x.dataset.part)); for (const k of ks) await ok(`part_${k}`, async () => { await click(`.tree [data-part=${k}]`); const r = await p.$eval('.card', (e) => { const b = e.getBoundingClientRect(); return b.top >= 0 && b.bottom <= innerHeight; }); return (await st(p)).sel === k && await p.isVisible('.card h2') && r; });
    await ok('nums', async () => { await click('.tree [data-part=planets]'); return (await p.$$eval('.nums:not([hidden]) dd', (e) => e.map((x) => x.textContent))).join() === '30,45.0 mm,933 rpm,1,111 N'; });
    await ok('only', async () => { await click('[data-act=only]'); const a = (await st(p)).only; await click('[data-act=only]'); return a === 'planets'; });
    await ok('hide', async () => { await click('.card [data-act=hide]'); const a = (await st(p)).hidden[0]; await click('.card [data-act=hide]'); return a === 'planets'; });
    await ok('open', async () => { await click('[data-act=open]'); await w(900); const a = (await st(p)).open; await click('[data-act=open]'); return a; });
    await click('.bar [data-mode-set=exp]');
    for (const [i, r] of [[1, '-3.50'], [2, '1.29'], [0, '4.50']]) await ok(`hold_${i}`, async () => { await click(`[data-stroke="${i}"]`); const now = [(await st(p)).p.fixed, await val('ratio')].join(); await p.waitForSelector(`[data-stroke="${i}"][aria-current=step]`, { timeout: 1000 }); return now === [i, r].join() || Promise.reject(now); });
    await ok('misfit', async () => { await click('[data-pick=n][data-v="4"]'); await set(p, '[data-k=zs]', 26); const a = await p.isVisible('.warn.bad'), b = await val('out'); await click('[data-act=play]'); await w(200); const d = (await st(p)).deg; await w(200); const e = (await st(p)).deg; await click('[data-act=play]'); return a && b === '–' && d === e; });
    await ok('touch', async () => { await click('[data-pick=n][data-v="6"]'); await set(p, '[data-k=zs]', 30); return (await p.textContent('.warn')).includes('touch'); });
    await ok('fits', async () => { await set(p, '[data-k=zs]', 36); return await p.isHidden('.warn') && await val('out') !== '–'; });
    await ok('overload', async () => { await set(p, '[data-k=torque]', 250); await click('[data-pick=n][data-v="3"]'); await set(p, '[data-k=zs]', 18); return (await p.textContent('.warn')).includes('Overload'); });
    await ok('rpm', async () => { const a = await val('rpmOut'); await set(p, '[data-k=rpm]', 3000); return a !== await val('rpmOut'); });
    await ok('curves', async () => { await w(700); return p.$$eval('.cv .c1', (e) => e.length === 2 && e.every((x) => (x.getAttribute('d') || '').length > 60)); });
    await ok('scrub', async () => { await set(p, '.cyc input', 90); return Math.round((await st(p)).deg) % 2040 === 90; });
    await ok('save', async () => { await click('[data-act=save]'); return (await p.$$('.runs li')).length === 1; });
    await ok('csv', async () => { const [d] = await Promise.all([p.waitForEvent('download', { timeout: 4000 }), click('[data-act=csv]')]); return d.suggestedFilename() === 'mechanica-planetary-gear.csv'; });
    await ok('reset', async () => { await click('[data-act=reset]'); await w(60); const a = (await st(p)).p; return a.zs === 24 && a.n === 3 && a.torque === 60; });
    await ok('loadSaved', async () => { await click('.runs li button'); return (await st(p)).p.zs === 18; });
    await ok('persist', async () => { await w(350); await p.reload(); const n = (await p.$$('.runs li')).length, z = (await st(p)).p.zs; return (n === 1 && z === 18) || Promise.reject([n, z, p.url()].join()); });
    await ok('separateStore', async () => { const q = await p.context().newPage(); await q.goto(`${O}/en/`); const n = (await q.$$('.runs li')).length; await q.close(); return !n; });
    await on(p); await click('[data-act=reset]'); const m0 = (await st(p)).info; for (let i = 0; i < 30; i++) { await set(p, '[data-k=zs]', 18 + 2 * (i % 16)); await w(20); } await set(p, '[data-k=zs]', 24); await w(200); const m1 = (await st(p)).info;
    console.log('planetary', Object.keys(R).length, 'failed', JSON.stringify(Object.entries(R).filter(([, v]) => v !== true)), 'gpu geometries', m0.geometries, '->', m1.geometries, 'errors', p.er.length ? p.er : 'none');
  },
  async glab() {
    const p = await open('/ru/planetary-gear/'); await on(p); await shot(p, 'g-lab'); await p.click('.tree [data-part=planets]'); await p.click('[data-act=close]'); await p.click('[data-act=open]'); await p.waitForTimeout(1200); await shot(p, 'g-open');
    const q = await open('/ru/planetary-gear/#zs=26', 1280, 800); await on(q); await shot(q, 'g-misfit'); await q.click('[data-act=reset]'); await q.click('[data-stroke="1"]'); await q.click('[data-case=cut]'); await q.waitForTimeout(900); await shot(q, 'g-reverse');
    const r = await open('/ru/planetary-gear/'); await r.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 500) { scrollTo(0, y); await new Promise((f) => setTimeout(f, 40)); } scrollTo(0, 0); }); await r.waitForLoadState('networkidle'); const no = await r.$$eval('img', (e) => e.filter((x) => !x.naturalWidth).map((x) => x.src)); console.log('pictures not loaded:', no.length); await shot(r, 'g-page', true);
  },
  async gmob() { const p = await open('/ru/planetary-gear/', 390, 844, { isMobile: true, hasTouch: true, deviceScaleFactor: 2 }); await p.tap('.gate [data-act=three]'); await on(p); await shot(p, 'g-mob1'); await p.tap('.tabs [data-mode-set=exp]'); await shot(p, 'g-mob2', true); const q = await open('/en/planetary-gear/', 768, 1024); await q.click('.gate [data-act=three]'); await on(q); await shot(q, 'g-tab'); },
  // the same round of actions for every other mechanism: buttons, parts, both ends of each control, export, memory
  async mfn() {
    await Promise.all([['differential', 'mechanica-differential.csv'], ['disc-brake', 'mechanica-disc-brake.csv'], ['gear-pump', 'mechanica-gear-pump.csv'], ['electric-motor', 'mechanica-electric-motor.csv']].map(async ([slug, csv]) => {
      const p = await open(`/en/${slug}/`), R = {}, w = (t) => p.waitForTimeout(t); await on(p); const click = (s) => p.click(s, { timeout: 4000 }), ok = async (n, f) => { try { R[n] = !!(await f()); } catch (e) { R[n] = String(e).slice(0, 160); } }, clean = () => p.$eval('[data-lab]', (e) => !/NaN|undefined|Infinity/.test(e.innerText));
      await ok('play', async () => { const a = (await st(p)).deg; await click('[data-act=play]'); await w(400); const b = (await st(p)).deg; await click('[data-act=play]'); return b !== a; }); await ok('idleStops', async () => { await w(900); const a = (await st(p)).frames; await w(400); return (await st(p)).frames === a; });
      for (const c of ['solid', 'cut', 'glass']) await ok(`case_${c}`, async () => { await click(`[data-case=${c}]`); return (await st(p)).casing === c; });
      for (const k of await p.$$eval('.tree [data-part]', (e) => e.map((x) => x.dataset.part))) await ok(`part_${k}`, async () => { await click(`.tree [data-part=${k}]`); return (await st(p)).sel === k && await p.$eval('.card', (e) => { const b = e.getBoundingClientRect(); return b.top >= 0 && b.bottom <= innerHeight; }) && clean(); });
      await ok('only', async () => { await click('[data-act=only]'); const a = (await st(p)).only; await click('[data-act=only]'); return !!a; }); await ok('open', async () => { await click('[data-act=open]'); await w(900); const a = (await st(p)).open; await click('[data-act=open]'); return a; });
      for (const i of await p.$$eval('[data-stroke]', (e) => e.map((x) => x.dataset.stroke))) await ok(`stroke_${i}`, async () => { await click(`[data-stroke="${i}"]`); await p.waitForSelector(`[data-stroke="${i}"][aria-current=step]`, { timeout: 1500 }); return true; });
      await click('[data-act=reset]'); await click('.bar [data-mode-set=exp]'); const m0 = (await st(p)).info;
      for (const k of await p.$$eval('input[data-k]', (e) => e.map((x) => x.dataset.k))) await ok(`knob_${k}`, async () => { const r = () => p.$eval('.res', (e) => e.innerText), a = await r(), i = `[data-k=${k}]`; const [lo, hi] = await p.$eval(i, (e) => [e.min, e.max]); await set(p, i, lo); const b = await r(); await w(60); const c1 = await clean(); await set(p, i, hi); await w(60); const c = await r(), c2 = await clean(); await click('[data-act=reset]'); return a !== b && b !== c && c1 && c2; });
      for (const [k, v] of await p.$$eval('[data-pick]', (e) => e.map((x) => [x.dataset.pick, x.dataset.v]))) await ok(`pick_${k}${v}`, async () => { await click(`[data-pick=${k}][data-v="${v}"]`); return (await st(p)).p[k] === +v && clean(); });
      await ok('curves', async () => { await w(1500); return p.$$eval('.cv .c1', (e) => e.length === 2 && e.every((x) => { const d = x.getAttribute('d') || ''; return d.length > 60 && !d.includes('NaN'); })); });
      await ok('tries', async () => { const h = await p.$$eval('.try3 a', (e) => e.map((x) => x.getAttribute('href'))); for (const u of h) { await p.goto(O + u); if (!await clean()) return false; const q = Object.fromEntries(new URLSearchParams(u.split('#')[1])), s = (await st(p)).p; for (const [k, v] of Object.entries(q)) if (Math.abs(s[k] - v) > 1e-9) throw new Error(`${u} ${k}`); } return h.length === 4; });
      await on(p); await ok('save', async () => { await click('[data-act=save]'); return (await p.$$('.runs li')).length === 1; }); await ok('csv', async () => { const [d] = await Promise.all([p.waitForEvent('download', { timeout: 4000 }), click('[data-act=csv]')]); return d.suggestedFilename() === csv; }); await click('[data-act=reset]'); await w(400); const m1 = (await st(p)).info;
      console.log(slug, Object.keys(R).length, 'failed', JSON.stringify(Object.entries(R).filter(([, v]) => v !== true)), 'gpu', m0.geometries, '->', m1.geometries, 'errors', p.er.length ? p.er : 'none'); await p.close();
    }));
  },
  async mlab() { for (const [slug, k] of [['differential', 'd'], ['disc-brake', 'b'], ['gear-pump', 'p'], ['electric-motor', 'm']]) { const p = await open(`/ru/${slug}/`); await on(p); await shot(p, `${k}-lab`); await p.click('[data-act=open]'); await p.waitForTimeout(1200); await shot(p, `${k}-open`); await p.click('[data-act=reset]'); await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 500) { scrollTo(0, y); await new Promise((f) => setTimeout(f, 40)); } scrollTo(0, 0); }); await p.waitForLoadState('networkidle'); console.log('pictures not loaded:', (await p.$$eval('img', (e) => e.filter((x) => !x.naturalWidth).map((x) => x.src))).length); await shot(p, `${k}-page`, true); await p.close(); } },
  async mmob() { for (const [slug, k] of [['differential', 'd'], ['disc-brake', 'b'], ['gear-pump', 'p'], ['electric-motor', 'm']]) { const p = await open(`/ru/${slug}/`, 390, 844, { isMobile: true, hasTouch: true, deviceScaleFactor: 2 }); await p.tap('.gate [data-act=three]'); await on(p); await shot(p, `${k}-mob1`); await p.tap('.tabs [data-mode-set=exp]'); await shot(p, `${k}-mob2`); await p.close(); } },
  // catalogue, practice, saved experiments, gear workshop, worksheets, pictures and video
  async sfn() {
    const R = {}, ok = async (n, f) => { try { R[n] = (await f()) === true || 'false'; } catch (e) { R[n] = String(e).slice(0, 200); } }, errs = []; const go = async (u, o) => { const p = await open(u, 1440, 900, o); errs.push(p.er); return p; }, get = async (p, s) => { const [d] = await Promise.all([p.waitForEvent('download', { timeout: 15000 }), p.click(s)]); return [d.suggestedFilename(), await readFile(await d.path())]; };
    const c = await go('/ru/mechanisms/'); await ok('find', async () => { await c.fill('[data-cat] input', 'поршень'); return (await c.$$('.pidx li:not([hidden])')).length >= 2 && (await c.$$('.cards article:not([hidden])')).length === 0; }); await ok('findNone', async () => { await c.fill('[data-cat] input', 'ъъъ'); return c.isVisible('.none'); }); await ok('partLink', async () => { await c.fill('[data-cat] input', 'сальник'); await c.click('.pidx li:not([hidden]) a'); await c.waitForSelector('[data-lab]'); return (await st(c)).sel === 'seal'; });
    const q = await go('/en/practice/'); await ok('quiz', async () => { await q.click('[data-do=start]'); for (let i = 0; i < 10; i++) { if (await q.$$eval('.op button', (e) => new Set(e.map((x) => x.textContent)).size) !== 4) return false; await q.click('.op button >> nth=1'); if (await q.$$eval('.op .good', (e) => e.length) !== 1) return false; await q.click('.qz .bt.o'); } return /^\d+ of 10$/.test(await q.textContent('.big')); });
    await ok('quizOne', async () => { await q.selectOption('[data-quiz] select', 'pump'); await q.click('[data-do=start]'); return (await q.$$('.op button')).length === 4; });
    const l = await go('/en/disc-brake/#stops=5'); await ok('savedList', async () => { await l.click('[data-act=save]'); await l.goto(`${O}/en/saved/`); const t = await l.textContent('.sv li'); await l.click('.sv a'); await l.waitForSelector('[data-lab]'); return t.includes('Disc brake') && t.includes('5') && (await st(l)).p.stops === 5; }); await ok('savedDel', async () => { await l.goto(`${O}/en/saved/`); await l.click('.sv button >> nth=1'); return l.isVisible('.none'); });
    const w = await go('/en/gear-generator/'), num = (k) => w.textContent(`[data-r=${k}] dd`); await ok('gear', async () => (await num('a')) === '54' && (await num('ratio')) === '2' && (await w.$$('.stage path')).length === 2); await ok('turns', async () => { const a = await w.getAttribute('.stage path', 'transform'); await w.waitForTimeout(300); const b = await w.getAttribute('.stage path', 'transform'); await w.click('[data-do=run]'); return a !== b; });
    await ok('stl', async () => { const [n, b] = await get(w, '[data-file=stl]'); return n === 'mechanica-gears-stl.zip' && b.includes('gear-1-z18-m2.stl') && b.includes('gear-2-z36-m2.stl') && b.length > 1e5; }); await ok('dxf', async () => { const [, b] = await get(w, '[data-file=dxf]'); return b.includes('POLYLINE') && b.includes('AC1009'); }); await ok('svgFile', async () => { const [, b] = await get(w, '[data-file=svg]'); return b.includes('<svg'); });
    await ok('planet', async () => { await w.click('[data-kind-set="2"]'); if ((await w.$$('.stage path')).length !== 5) return false; await w.fill('[data-k=z1]', '20'); return await w.isVisible('.warn.bad') && w.isDisabled('[data-file=stl]'); }); await ok('gearLink', async () => { await w.click('[data-kind-set="1"]'); await w.fill('[data-k=m]', '3'); const u = await w.evaluate(() => location.href); await w.goto('about:blank'); await w.goto(u); return await w.inputValue('[data-k=m]') === '3' && (await w.getAttribute('.ws', 'data-kind')) === '1'; }); await ok('badInput', async () => { await w.fill('[data-k=z1]', '999'); await w.press('[data-k=z1]', 'Tab'); return await w.inputValue('[data-k=z1]') === '80'; });
    const h = await go('/ru/worksheets/'); await ok('sheets', async () => { await h.fill('[name=v]', '4'); await h.check('[name=a]'); await h.waitForSelector('.sheet >> nth=4'); const t = await h.$$eval('.sheet', (e) => e.map((x) => x.innerText)); return t.length === 5 && t[0] !== t[1] && !/[{}]|NaN|undefined/.test(t.join()); }); await ok('sheetsSame', async () => { const a = await h.innerText('.paper'); await h.reload(); await h.waitForSelector('.sheet >> nth=4'); return a === await h.innerText('.paper'); }); await ok('sheetsPdf', async () => { const n = (await h.pdf({ path: `${OUT}/sheets.pdf`, format: 'A4' })).toString('latin1').match(/\/Type\s*\/Page[^s]/g).length; return n === 5 || Promise.reject(`${n} pages`); }); await ok('topics', async () => { for (const i of await h.$$('[name=t]')) await i.uncheck(); return h.isVisible('.pick'); });
    const v = await go('/en/gear-pump/'); await on(v); await v.click('.bar [data-mode-set=exp]'); await ok('pic4', async () => { const [n, b] = await get(v, '[data-act=pic4]'); return n.endsWith('-3840.png') && b.readUInt32BE(16) === 3840; }); await ok('pic', async () => { const [, b] = await get(v, '[data-act=pic]'); return b.readUInt32BE(16) === 1600; }); await ok('video', async () => { const [n, b] = await get(v, '[data-act=vid]'); return n.endsWith('.webm') && b.length > 2e5; });
    const e = errs.flat(); console.log('sections', Object.keys(R).length, 'failed', JSON.stringify(Object.entries(R).filter(([, x]) => x !== true)), 'errors', e.length ? e : 'none');
  },
  // the whole purchase with payments switched on, against the real Worker code and a pretend provider
  async pay() {
    const S = '../../sites/mechanica/', [{ default: worker }, { PAY }, Rn, { webcrypto: C, createHash }] = await Promise.all([import(`${S}pay/worker.mjs`), import(`${S}pay/plans.mjs`), import(`${S}render.mjs`), import('node:crypto')]); const kp = await C.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']), jwk = (k) => C.subtle.exportKey('jwk', k), m = new Map(), env = { ORDERS: { get: async (k) => m.get(k) ?? null, put: async (k, v) => { m.set(k, v); } }, SIGN_KEY: JSON.stringify(await jwk(kp.privateKey)), ROBO_LOGIN: 'shop', ROBO_PASS1: 'a', ROBO_PASS2: 'b' };
    const on1 = { ...PAY, on: true, publicKey: await jwk(kp.publicKey), ways: { card: true, kz: true, crypto: true } }, L = (await import(`${S}i18n/en.mjs`)).default, built = {}; const p = await open('/en/pricing/'); const live = await p.content(); for (const f of ['sections.js', 'workshop.js']) { const h = await readFile(join(D, f === 'workshop.js' ? 'en/gear-generator/index.html' : 'en/pricing/index.html'), 'utf8'); built[f] = [...h.matchAll(/<script type="module" src="([^"]+)"/g)].at(-1)[1]; } const css = live.match(/href="(\/assets\/[^"]+\.css)"/)[1];
    const page = async (path) => (await Rn.route({ locales: ['en', 'ru'], loc: 'en', L, pay: on1, origin: O, assets: { 'site.css': css, ...built } }, path)).html; for (const u of ['/en/pricing/', '/en/gear-generator/']) await p.context().route(O + u, async (r) => r.fulfill({ contentType: 'text/html', body: await page(u) })); let start = ''; await p.context().route(`${O}/pay/**`, async (r) => { const q = r.request(), a = await worker.fetch(new Request(q.url()), env); if (a.status === 303) { start = a.headers.get('location'); return r.fulfill({ contentType: 'text/html', body: 'provider' }); } r.fulfill({ status: a.status, contentType: 'application/json', body: await a.text() }); });
    const out = {}; await p.goto(`${O}/en/gear-generator/`); await p.click('[data-file=stl]'); out.closed = await p.isVisible('.need'); await p.goto(`${O}/en/pricing/`); await shot(p, 'pay-plans', true); await p.click('summary >> nth=-1'); await p.fill('[data-plans] input.inp', 'MC1.fake.fake'); await p.click('[data-plans] form button'); out.fakeKey = await p.isVisible('.bad'); await p.click('[data-pay=kz]'); await p.waitForTimeout(400); const g = new URL(start).searchParams, f = { OutSum: g.get('OutSum'), InvId: g.get('InvId'), Shp_order: g.get('Shp_order'), Shp_plan: g.get('Shp_plan') };
    await p.goto(`${O}/en/pricing/#paid`); out.waiting = await p.waitForSelector('.state:not([hidden])', { timeout: 3000 }).then(() => true); const sig = createHash('sha256').update(`${f.OutSum}:${f.InvId}:b:Shp_order=${f.Shp_order}:Shp_plan=${f.Shp_plan}`).digest('hex'); out.hook = (await (await worker.fetch(new Request(`${O}/pay/hook/kz`, { method: 'POST', body: new URLSearchParams({ ...f, SignatureValue: sig }).toString() }), env)).text()) === `OK${f.InvId}`;
    out.keyShown = await p.waitForSelector('.mine:not([hidden]) code', { timeout: 6000 }).then(async (e) => (await e.textContent()).startsWith('MC1.')); await p.goto(`${O}/en/gear-generator/`); const [d] = await Promise.all([p.waitForEvent('download', { timeout: 5000 }), p.click('[data-file=stl]')]); out.opened = d.suggestedFilename().endsWith('stl.zip'); console.log('payment', JSON.stringify(out), p.er.filter((x) => !x.includes('202')).length ? p.er : 'no errors');
  },
  async sshot() { await Promise.all([['mechanisms', 'cat'], ['practice', 'prac'], ['gear-generator', 'ws'], ['worksheets', 'sh'], ['experiments', 'exp'], ['glossary', 'gl'], ['how-we-calculate', 'meth'], ['pricing', 'pr']].map(async ([u, k]) => { for (const [w, h, x] of [[1440, 900, ''], [390, 844, '-m'], [768, 1024, '-t'], [1280, 800, '-n']]) { const p = await open(`/ru/${u}/`, w, h); if (k === 'prac') await p.click('[data-do=start]'); await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 700) { scrollTo(0, y); await new Promise((f) => setTimeout(f, 30)); } scrollTo(0, 0); for (const i of document.images) i.loading = 'eager'; await Promise.all([...document.images].map((i) => i.decode().catch(() => {}))); }); await shot(p, `s-${k}${x}`, true); await p.context().close(); } })); },
};
const want = process.argv[2] ? process.argv[2].split(',') : Object.keys(jobs);
await Promise.all(want.map((k) => jobs[k]().catch((e) => console.log(k, 'FAIL', String(e).slice(0, 300)))));
await b.close(); server.close();
