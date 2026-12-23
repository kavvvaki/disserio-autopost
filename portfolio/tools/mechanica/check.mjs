// Mechanica laboratory check: every control, then screenshots at several widths. Usage: OUT=folder node tools/mechanica/check.mjs [fn,lab,exp,eng,mob,tab]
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
};
const want = process.argv[2] ? process.argv[2].split(',') : Object.keys(jobs);
await Promise.all(want.map((k) => jobs[k]().catch((e) => console.log(k, 'FAIL', String(e).slice(0, 300)))));
await b.close(); server.close();
