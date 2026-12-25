// Icons and the sharing picture of Mindaltis, made from the mark and the hero photo. Usage: node tools/mindaltis/pictures.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { chromium } from 'playwright';
const B = 'sites/mindaltis/brand', u = (f, t) => `data:${t};base64,${readFileSync(`${B}/${f}`).toString('base64')}`;
let b; for (const o of [{}, { channel: 'chrome' }, { channel: 'msedge' }]) try { b = await chromium.launch(o); break; } catch { /* next browser */ }
const p = await b.newPage();
for (const n of [180, 512]) { await p.setViewportSize({ width: n, height: n }); await p.setContent(`<style>*{margin:0}body{background:#e6e9f4}img{width:100%;display:block}</style><img src="${u('favicon.svg', 'image/svg+xml')}">`); await p.screenshot({ path: `${B}/img/icon-${n}.png` }); }
await p.setViewportSize({ width: 1200, height: 630 });
await p.setContent(`<style>@font-face{font-family:O;src:url(${u('fonts/onest-latin.woff2', 'font/woff2')});font-weight:100 900}*{margin:0}body{width:1200px;height:630px;overflow:hidden;background:url(${u('img/hero.webp', 'image/webp')}) 70% 38%/1290px auto;font-family:O;color:#15172e}h1{position:absolute;left:56px;top:60px;font-size:76px;font-weight:800;letter-spacing:-.04em}p{position:absolute;left:60px;top:160px;font-size:32px;line-height:1.3;width:380px;font-weight:600}</style><h1>Mindaltis</h1><p>IQ-style test and 24 more challenges for your mind</p>`);
await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300); await p.screenshot({ path: `${B}/img/og.png` });
writeFileSync(`${B}/img/app.webmanifest`, `${JSON.stringify({ name: 'Mindaltis', short_name: 'Mindaltis', start_url: '/', display: 'standalone', background_color: '#e6e9f4', theme_color: '#e6e9f4', icons: [{ src: '/img/icon-180.png', sizes: '180x180', type: 'image/png' }, { src: '/img/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' }] })}\n`); await b.close();
