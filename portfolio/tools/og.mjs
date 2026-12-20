// Renders 1200x630 OG cards per site/locale from the live planner. BASE=http://localhost:8787 node tools/og.mjs
import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';
const BASE = process.env.BASE || 'http://localhost:8787';
const host = process.env.HOST || 'planner.disserio.com';
const titles = { en: ['Room planner that tells you if it actually fits', 'Free · no sign-up · walkways & clearances checked live'], ru: ['Планировка комнаты: влезет ли мебель и удобно ли жить', 'Бесплатно · без регистрации · проверка проходов'] };
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
await mkdir(`dist/${host}/og`, { recursive: true });
for (const [loc, [t, s]] of Object.entries(titles)) {
  await p.goto(`${BASE}/${loc}/templates/living-room/`, { waitUntil: 'networkidle' }); await p.waitForSelector('#hp-app.ready');
  const svg = await p.evaluate(() => { const s = document.querySelector('.hp-canvas').cloneNode(true); s.querySelectorAll('.dim-sel').forEach((e) => e.remove()); return s.outerHTML; });
  const css = await p.evaluate(() => [...document.styleSheets].map((ss) => { try { return [...ss.cssRules].map((r) => r.cssText).join(''); } catch { return ''; } }).join(''));
  await p.setContent(`<style>${css}body{margin:0;width:1200px;height:630px;display:grid;grid-template-columns:560px 640px;background:#fbf8f1;font-family:Manrope,sans-serif}.l{padding:64px 0 0 64px}.l h1{font-size:54px;line-height:1.05;letter-spacing:-.03em;margin:28px 0 18px}.l p{font-size:24px;color:#5a4d3a}.r{padding:24px}.r svg{width:100%;height:100%;background:#f7f3ea;border-radius:24px}.brand{display:flex;gap:12px;align-items:center;font-weight:800;font-size:26px}</style><div class="l"><div class="brand"><img src="${BASE}/favicon.svg" width="44">Home Planner</div><h1>${t}</h1><p>${s}</p></div><div class="r">${svg}</div>`, { waitUntil: 'networkidle' });
  await p.screenshot({ path: `dist/${host}/og/${loc}.png` });
}
await b.close(); console.log('og ok');
