// Still pictures of the engine for pages, posters and link previews, drawn from the same model as the laboratory.
// Usage (needs Chrome): node tools/mechanica/renders.mjs
import { build as bundle } from 'esbuild';
import { chromium } from 'playwright';
import { writeFileSync, mkdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const SITE = fileURLToPath(new URL('../../sites/mechanica/', import.meta.url)), OUT = `${SITE}brand/img/`; mkdirSync(OUT, { recursive: true });
const PARTS = ['piston', 'rod', 'crankshaft', 'flywheel', 'camshafts', 'valves', 'timing', 'plug', 'head', 'block', 'crankcase'];
const J = { hero: [860, 760, { deg: 398, fit: 1.03 }], nopiston: [620, 700, { deg: 30, hide: 'piston', fit: 1.05 }] };
[80, 290, 398, 620].forEach((deg, i) => { J[`stroke${i}`] = [340, 460, { deg, casing: 'cut', dist: 62, at: [0, 21, -1], dir: [0.12, 0.06, 1] }]; });
for (const k of PARTS) J[`p-${k}`] = [520, 440, { deg: ['piston', 'rod'].includes(k) ? 20 : 60, only: k, fit: 1.12, dir: [0.55, 0.3, 1], casing: ['crankcase', 'block', 'head'].includes(k) ? 'glass' : 'cut' }];
for (const [i, fixed] of [0, 1, 2].entries()) J[`planetary-f${i}`] = [340, 460, { m: 'planetary', p: { fixed }, deg: 40, fit: 1.0, casing: 'cut', dir: fixed === 1 ? [1, 0.4, -0.7] : [0.62, 0.3, 1] }];
J['planetary-hero'] = [860, 760, { m: 'planetary', deg: 0, fit: 0.98, dir: [0.62, 0.3, 1] }];
for (const k of ['sun', 'planets', 'ring', 'carrier', 'bearings', 'housing', 'cover', 'lock']) J[`planetary-p-${k}`] = [520, 440, { m: 'planetary', deg: 0, only: k, p: k === 'lock' ? { fixed: 2 } : {}, fit: 1.05, dir: k === 'carrier' ? [0.9, 0.35, 0.8] : [0.62, 0.3, 1], casing: 'solid' }];
const src = `import * as T from 'three'; import * as engine from './app/engine4.js'; import * as planetary from './app/planetary.js'; import * as sp from './sim/planetary.mjs'; const MODEL = { engine: [engine.build, solve, DEFAULTS], planetary: [planetary.build, sp.solve, sp.DEFAULTS] }; import { studio } from './app/studio.js'; import { solve, DEFAULTS } from './sim/engine4.mjs';
window.shot = (w, h, o) => { const gl = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); gl.setPixelRatio(1.5); gl.setSize(w, h); const s = new T.Scene(); studio(gl, s); const [build, calc, base] = MODEL[o.m || 'engine'], par = { ...base, ...o.p }; const m = build(par); m.explode(0, true); m.casing(o.casing || 'glass'); m.update(o.deg, calc(par)); if (o.only) { for (const [k, g] of Object.entries(m.parts)) g.visible = k === o.only; m.root.children.forEach((c) => { if (!c.userData.id) c.visible = false; }); } if (o.hide) m.parts[o.hide].visible = false; s.add(m.root);
const cam = new T.PerspectiveCamera(26, w / h, 1, 600), t = new T.Vector3(...(o.at || [0, 12, -2])); let d = o.dist; if (o.fit) { const b = new T.Box3(); m.root.updateMatrixWorld(true); for (const g of Object.values(m.parts)) if (g.visible) g.traverse((x) => { if (x.isMesh && x.visible) b.union(new T.Box3().setFromObject(x)); }); b.getCenter(t); const z = b.getSize(new T.Vector3()), k = Math.tan(13 * Math.PI / 180); d = Math.max(z.y / 2 / k, Math.hypot(z.x, z.z) / 2 / k / (w / h)) * o.fit + z.z / 2; }
cam.position.copy(t).add(new T.Vector3(...(o.dir || [0.5, 0.22, 1])).setLength(d)); cam.lookAt(t); gl.render(s, cam); const u = gl.domElement.toDataURL('image/webp', 0.86); gl.dispose(); gl.forceContextLoss(); return u; };`;
const js = (await bundle({ stdin: { contents: src, resolveDir: SITE }, bundle: true, write: false, format: 'iife' })).outputFiles[0].text;
const b = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu', '--ignore-gpu-blocklist'] }); const p = await b.newPage({ viewport: { width: 1200, height: 630 } }); await p.setContent('<body></body>'); await p.addScriptTag({ content: js });
const only = process.argv[2] ? new RegExp(process.argv[2]) : /./; // a filter such as ^planetary renders only those pictures
const data = {}; for (const [k, [w, h, o]] of Object.entries(J)) { if (!only.test(k) && k !== 'hero') continue; data[k] = await p.evaluate(([w, h, o]) => shot(w, h, o), [w, h, o]); writeFileSync(`${OUT}${k}.webp`, Buffer.from(data[k].split(',')[1], 'base64')); }
const font = readFileSync(`${SITE}brand/fonts/inter-latin-wght-normal.woff2`).toString('base64');
await p.setContent(`<style>@font-face{font-family:I;src:url(data:font/woff2;base64,${font});font-weight:100 900}body{margin:0;width:1200px;height:630px;background:radial-gradient(50% 70% at 72% 48%,#343b41,#101214);font-family:I;color:#eceff1;position:relative}b{position:absolute;left:70px;top:215px;font-size:92px;letter-spacing:-.035em}p{position:absolute;left:74px;top:325px;margin:0;font-size:34px;color:#ffb27a}img{position:absolute;right:40px;top:0;height:630px}</style><b>Mechanica</b><p>See through the machine</p><img src="${data.hero}">`);
await p.waitForTimeout(400); await p.screenshot({ path: `${OUT}og.png` }); await b.close(); console.log(`${Object.keys(J).length} pictures + og.png`);
