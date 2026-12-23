// Builds the concept frames (HTML over real WebGL scenes) into the local Stellary preview and captures them.
// Usage: node build.mjs [frameId ...]   (needs a local preview server of dist-static/stellary.disserio.com on :8765)
import { build } from '../../../../portfolio/node_modules/esbuild/lib/main.js';
import { chromium } from '../../../../portfolio/node_modules/playwright/index.mjs';
import { mkdirSync, writeFileSync, copyFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = dirname(fileURLToPath(import.meta.url));
const SITE = join(HERE, '../../../../portfolio/dist-static/stellary.disserio.com');
const OUT = join(SITE, '_proto'); mkdirSync(join(OUT, 'fonts'), { recursive: true });
const SHOTS = join(HERE, 'frames'); mkdirSync(SHOTS, { recursive: true });
const F = '/tmp/fnt/node_modules';
const fonts = [['Gloock', '@fontsource/gloock/files/gloock-cyrillic-ext-400-normal.woff2', 'gloock-cyr'], ['Gloock', '@fontsource/gloock/files/gloock-latin-400-normal.woff2', 'gloock-lat'],
  ['Spectral', '@fontsource/spectral/files/spectral-cyrillic-200-normal.woff2', 'spectral-200-cyr'], ['Spectral', '@fontsource/spectral/files/spectral-latin-200-normal.woff2', 'spectral-200-lat'],
  ['Manrope', '@fontsource-variable/manrope/files/manrope-cyrillic-wght-normal.woff2', 'manrope-cyr'], ['Manrope', '@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2', 'manrope-lat'],
  ['Geologica', '@fontsource-variable/geologica/files/geologica-cyrillic-wght-normal.woff2', 'geologica-cyr'], ['Geologica', '@fontsource-variable/geologica/files/geologica-latin-wght-normal.woff2', 'geologica-lat'],
  ['Martian Mono', '@fontsource/martian-mono/files/martian-mono-cyrillic-400-normal.woff2', 'martian-cyr'], ['Martian Mono', '@fontsource/martian-mono/files/martian-mono-latin-400-normal.woff2', 'martian-lat'],
  ['JetBrains Mono', '@fontsource-variable/jetbrains-mono/files/jetbrains-mono-cyrillic-wght-normal.woff2', 'jb-cyr'], ['JetBrains Mono', '@fontsource-variable/jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2', 'jb-lat']];
let fontCss = '';
for (const [fam, src, id] of fonts) { if (!existsSync(join(F, src))) { console.error('missing', src); continue; } copyFileSync(join(F, src), join(OUT, 'fonts', `${id}.woff2`)); fontCss += `@font-face{font-family:'${fam}';src:url(fonts/${id}.woff2) format('woff2');font-weight:${id.includes('200') ? 200 : '100 900'};font-display:block;unicode-range:${id.endsWith('cyr') ? 'U+0400-04FF' : 'U+0000-024F,U+2000-206F,U+2190-21FF,U+2212'}}\n`; }
await build({ entryPoints: [join(HERE, 'proto.js')], bundle: true, minify: true, format: 'esm', outfile: join(OUT, 'proto.js'), nodePaths: [join(HERE, '../../../../portfolio/node_modules')], logLevel: 'error' });

const N = { sun: 'Солнце', mercury: 'Меркурий', venus: 'Венера', earth: 'Земля', mars: 'Марс', jupiter: 'Юпитер', saturn: 'Сатурн', uranus: 'Уран', neptune: 'Нептун', moon: 'Луна' };
const ORD = ['mercury', 'venus', 'earth', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune'];
const thumb = (b, s = 28) => `<img src="/img/planets/${b}-200.webp" width="${s}" height="${s}" alt="">`;
const today = '23 декабря 2026';

// ---------------- concept A: Planetarium ----------------
const A_CSS = `:root{--ink:#03040a;--navy:#0a1024;--gold:#e8c98a;--blue:#9fb4e8;--text:#efe9dc;--mute:#9a96a6;--serif:'Gloock',Georgia,serif;--sans:'Manrope',system-ui;--mono:'Martian Mono',monospace}
body{font-family:var(--sans);color:var(--text)}
.tag{position:absolute;left:0;top:0;font:500 11px var(--sans);color:var(--mute);white-space:nowrap;margin:14px 0 0 10px}
.tag.on{color:var(--gold)}
.brand{position:absolute;top:28px;left:40px;font:400 24px var(--serif);letter-spacing:.01em;display:flex;gap:12px;align-items:center}
.brand i{width:9px;height:9px;border-radius:50%;background:var(--gold);box-shadow:0 0 18px var(--gold)}
.modes{position:absolute;top:30px;left:50%;transform:translateX(-50%);display:flex;gap:28px;font-size:14px;color:var(--mute)}
.modes b{color:var(--text);font-weight:600;position:relative}.modes b::after{content:'';position:absolute;left:0;right:0;bottom:-9px;height:1px;background:var(--gold)}
.util{position:absolute;top:24px;right:40px;display:flex;gap:10px}
.util span{height:36px;padding:0 14px;border-radius:999px;border:1px solid rgba(239,233,220,.16);display:flex;align-items:center;gap:8px;font-size:13px;color:var(--mute)}
.title{position:absolute;left:40px;bottom:190px;max-width:560px}
.title h1{font:400 76px/0.95 var(--serif);margin:0;letter-spacing:-.01em}
.title p{font:400 13px/1.6 var(--mono);color:var(--mute);margin:18px 0 0}
.rail{position:absolute;left:0;right:0;bottom:0;height:150px}
.rail svg{position:absolute;inset:0;width:100%;height:100%}
.stop{position:absolute;transform:translate(-50%,-50%);display:flex;flex-direction:column;align-items:center;gap:6px;font-size:12px;color:var(--mute)}
.stop img{border-radius:50%;width:30px;height:30px;outline:1px solid rgba(239,233,220,.12);outline-offset:4px}
.stop.on{color:var(--gold)}.stop.on img{width:40px;height:40px;outline-color:var(--gold)}
.dial{position:absolute;left:40px;bottom:30px;display:flex;align-items:center;gap:14px;font:400 12px var(--mono);color:var(--mute)}
.dial b{color:var(--text);font-weight:400}
.dial .k{width:44px;height:44px;border-radius:50%;border:1px solid rgba(239,233,220,.2);display:grid;place-items:center;color:var(--gold)}
.plaque{position:absolute;width:300px;padding:22px 24px;background:rgba(5,7,16,.72);border-top:1px solid var(--gold);backdrop-filter:blur(8px)}
.plaque h2{font:400 44px/1 var(--serif);margin:0 0 6px}.plaque .k{font-size:12px;color:var(--mute);margin:0 0 16px}
.plaque dl{display:grid;grid-template-columns:1fr 1fr;gap:12px 18px;margin:0 0 18px}.plaque dt{font-size:11px;color:var(--mute)}.plaque dd{margin:2px 0 0;font:400 14px var(--mono)}
.plaque a{font-size:13px;color:var(--gold);text-decoration:none;border-bottom:1px solid rgba(232,201,138,.4);padding-bottom:2px}
.leader{position:absolute;height:1px;background:linear-gradient(90deg,var(--gold),rgba(232,201,138,.1));transform-origin:0 0}
.src{position:absolute;right:40px;bottom:30px;font:400 11px var(--mono);color:var(--mute);text-align:right;line-height:1.7}`;
const railStops = (on, w = 1440, h = 150) => ORD.map((b, i) => { const t = (i + 0.5) / ORD.length; const x = 380 + t * (w - 760); const y = 108 - Math.sin(t * Math.PI) * 48; return `<div class="stop${b === on ? ' on' : ''}" style="left:${x}px;top:${y}px">${thumb(b)}<span>${N[b]}</span></div>`; }).join('');
const railSvg = (w = 1440) => `<svg viewBox="0 0 ${w} 150" preserveAspectRatio="none"><path d="M330 112 Q ${w / 2} 4 ${w - 330} 112" fill="none" stroke="rgba(232,201,138,.35)" stroke-width="1"/><path d="M330 112 Q ${w / 2} 4 ${w - 330} 112" fill="none" stroke="rgba(232,201,138,.12)" stroke-width="9"/></svg>`;

// ---------------- concept B: Cinema ----------------
const B_CSS = `:root{--ink:#02030a;--text:#f2efe8;--mute:#a9adbd;--blue:#9cc2ff;--violet:#9a8cff;--gold:#f0c27a;--serif:'Spectral',Georgia,serif;--sans:'Geologica',system-ui;--mono:'JetBrains Mono',monospace}
body{font-family:var(--sans);color:var(--text)}
.tag{position:absolute;left:0;top:0;font:400 12px var(--sans);color:rgba(242,239,232,.8);white-space:nowrap;margin:0 0 0 16px;transform-origin:0 50%}
.bar{position:absolute;top:0;left:0;right:0;height:72px;display:flex;align-items:center;padding:0 40px;gap:34px;font-size:14px;color:var(--mute)}
.bar .logo{display:flex;align-items:center;gap:10px;font:500 21px var(--sans);color:var(--text);letter-spacing:-.01em;margin-right:14px}
.bar .logo svg{width:22px;height:22px}
.bar b{color:var(--text);font-weight:500}
.bar .r{margin-left:auto;display:flex;gap:10px}.bar .r span{height:38px;border-radius:999px;border:1px solid rgba(242,239,232,.14);display:flex;align-items:center;padding:0 16px;gap:10px;color:var(--mute);font-size:13px}
.copy{position:absolute;left:40px;top:150px;width:560px}
.kick{font:400 13px var(--sans);color:var(--blue);margin:0 0 18px;display:flex;align-items:center;gap:12px}.kick::after{content:'';width:70px;height:1px;background:rgba(156,194,255,.5)}
.copy h1{font:200 104px/.92 var(--serif);margin:0;letter-spacing:-.025em}
.copy .sub{font:300 20px/1.5 var(--sans);color:var(--mute);margin:22px 0 32px;max-width:30ch}
.acts{display:flex;gap:12px}.acts span{height:54px;border-radius:999px;display:flex;align-items:center;padding:0 26px;font-size:16px;gap:10px}
.acts .p{background:var(--text);color:#05060c;font-weight:500}.acts .g{border:1px solid rgba(242,239,232,.22)}
.read{position:absolute;left:40px;bottom:120px;display:flex;gap:34px;align-items:flex-end}
.read .o{display:flex;gap:14px;align-items:center}.read .o b{display:block;font:300 22px var(--sans)}.read .o small{color:var(--mute);font-size:12px}
.read dl{display:flex;gap:30px;margin:0}.read dt{font-size:11px;color:var(--mute)}.read dd{margin:4px 0 0;font:400 15px var(--mono)}
.modes{position:absolute;left:40px;right:40px;bottom:34px;display:flex;gap:40px;font-size:14px;color:var(--mute);border-top:1px solid rgba(242,239,232,.1);padding-top:18px}
.modes span{display:flex;align-items:center;gap:10px}.modes img{border-radius:50%}
.modes .n{margin-left:auto;font:400 12px var(--mono)}
.cam{position:absolute;right:34px;top:50%;transform:translateY(-50%);display:flex;flex-direction:column;gap:10px}
.cam span{width:46px;height:46px;border-radius:50%;border:1px solid rgba(242,239,232,.16);background:rgba(2,3,10,.4);display:grid;place-items:center;font:300 22px var(--sans);color:var(--text)}
.pane{position:absolute;left:40px;top:120px;width:470px}
.pane h1{font:200 150px/.85 var(--serif);margin:0 0 14px;letter-spacing:-.04em}
.pane .k{color:var(--mute);font-size:15px;margin:0 0 34px}
.stats{display:grid;grid-template-columns:repeat(3,1fr);gap:22px 26px;margin:0 0 30px}.stats dt{font-size:11px;color:var(--mute);line-height:1.35}.stats dd{margin:6px 0 0;font:400 19px var(--mono)}.stats small{display:block;font:400 10px var(--mono);color:rgba(169,173,189,.7);margin-top:4px}
.layers{display:flex;gap:4px;padding:4px;border-radius:999px;border:1px solid rgba(242,239,232,.14);width:max-content;margin-bottom:26px}.layers span{padding:9px 16px;border-radius:999px;font-size:13px;color:var(--mute)}.layers .on{background:var(--text);color:#05060c}
.lists{display:grid;grid-template-columns:1fr 1fr;gap:26px}.lists h3{font:400 12px var(--sans);color:var(--mute);margin:0 0 10px}.lists p{margin:0 0 6px;font-size:14px}.lists p small{color:var(--mute);font:400 11px var(--mono);margin-left:6px}`;
const LOGO = '<svg viewBox="0 0 24 24"><path d="M12 1l2.2 8.8L23 12l-8.8 2.2L12 23l-2.2-8.8L1 12l8.8-2.2z" fill="#cfe0ff"/></svg>';
const bBar = (on = 'Исследовать') => `<div class="bar"><span class="logo">${LOGO}Stellary</span>${['Исследовать', 'Планеты', 'Звёзды', 'Галактики', 'Миссии', 'Карта неба'].map((t) => (t === on ? `<b>${t}</b>` : `<span>${t}</span>`)).join('')}<div class="r"><span>⌕&nbsp;&nbsp;Найти во Вселенной</span><span>RU</span></div></div>`;

// ---------------- concept C: Instrument ----------------
const C_CSS = `:root{--ink:#020309;--indigo:#10143a;--blue:#8fb3ff;--gold:#ffcc7a;--text:#e8ecf7;--mute:#7f87a3;--sans:'Geologica',system-ui;--mono:'Martian Mono',monospace}
body{font-family:var(--sans);color:var(--text)}
.tag{position:absolute;left:0;top:0;font:400 10px var(--mono);color:var(--mute);white-space:nowrap;padding:3px 0 0 14px;border-left:1px solid rgba(143,179,255,.45);margin:-26px 0 0 0;height:26px}
.tag.on{color:var(--gold);border-color:var(--gold)}.tag.moon{color:var(--text)}
.c-tl{position:absolute;top:22px;left:28px;display:flex;align-items:center;gap:22px}
.c-tl .w{font:600 17px var(--sans);letter-spacing:.02em;display:flex;align-items:center;gap:8px}.c-tl .w i{width:14px;height:14px;border:1.5px solid var(--gold);border-radius:50%}
.seg{display:flex;border:1px solid rgba(143,179,255,.25);border-radius:6px;overflow:hidden;font-size:12px}.seg span{padding:7px 12px;color:var(--mute)}.seg .on{background:rgba(143,179,255,.14);color:var(--text)}
.c-tr{position:absolute;top:22px;right:28px;display:flex;gap:10px;align-items:center;font:400 11px var(--mono);color:var(--mute)}
.c-tr .s{width:300px;height:34px;border:1px solid rgba(143,179,255,.25);border-radius:6px;display:flex;align-items:center;justify-content:space-between;padding:0 12px;font-family:var(--sans);font-size:13px}
.c-tr kbd{font:400 10px var(--mono);border:1px solid rgba(143,179,255,.3);border-radius:4px;padding:2px 6px}
.idx{position:absolute;left:28px;top:96px;width:220px;font-size:12px}
.idx h4{font:400 10px var(--mono);color:var(--mute);margin:0 0 10px;font-weight:400}
.idx div{display:grid;grid-template-columns:18px 1fr auto;gap:10px;align-items:center;padding:7px 0;border-bottom:1px solid rgba(143,179,255,.1)}
.idx img{width:18px;height:18px;border-radius:50%}.idx em{font:400 10px var(--mono);color:var(--mute);font-style:normal}.idx .on{color:var(--gold)}.idx .on em{color:var(--gold)}
.tl{position:absolute;left:28px;right:28px;bottom:22px;height:64px;border-top:1px solid rgba(143,179,255,.2)}
.tl .ticks{position:absolute;left:150px;right:120px;top:0;height:16px;background:repeating-linear-gradient(90deg,rgba(143,179,255,.35) 0 1px,transparent 1px 12px)}
.tl .now{position:absolute;left:46%;top:-8px;bottom:6px;width:1px;background:var(--gold)}.tl .now span{position:absolute;top:-18px;left:-30px;width:60px;text-align:center;font:400 10px var(--mono);color:var(--gold)}
.tl .ev{position:absolute;top:24px;font:400 10px var(--mono);color:var(--mute)}.tl .ev::before{content:'';position:absolute;left:0;top:-24px;height:20px;width:1px;background:var(--blue)}
.tl .play{position:absolute;left:0;top:14px;display:flex;gap:6px}.tl .play span{height:30px;min-width:30px;border:1px solid rgba(143,179,255,.25);border-radius:6px;display:grid;place-items:center;padding:0 8px;font:400 11px var(--mono);color:var(--mute)}.tl .play .on{color:var(--text);border-color:var(--blue)}
.tl .date{position:absolute;right:0;top:20px;font:400 12px var(--mono)}
.ring-lbl{position:absolute;font:400 9px var(--mono);color:rgba(143,179,255,.55)}
.read{position:absolute;right:28px;top:96px;width:300px;border:1px solid rgba(143,179,255,.2);border-radius:8px;background:rgba(2,3,9,.6)}
.read h2{font:500 26px var(--sans);margin:0;padding:16px 18px 4px}.read .k{font:400 10px var(--mono);color:var(--mute);padding:0 18px 12px;border-bottom:1px solid rgba(143,179,255,.15)}
.read table{width:100%;border-collapse:collapse;font-size:12px}.read td{padding:8px 18px;border-bottom:1px solid rgba(143,179,255,.08)}.read td:last-child{text-align:right;font:400 11px var(--mono)}
.read .f{font:400 9px var(--mono);color:var(--mute);padding:10px 18px}`;
const cTop = (mode = 'Система') => `<div class="c-tl"><span class="w"><i></i>STELLARY</span><div class="seg">${['Система', 'Небо', 'Звёзды', 'Галактика', 'Миссии'].map((t) => `<span${t === mode ? ' class="on"' : ''}>${t}</span>`).join('')}</div></div><div class="c-tr"><span>${today} · 14:12 UTC+7</span><div class="s"><span>Найти объект или команду</span><kbd>⌘K</kbd></div></div>`;
const dists = { mercury: '0,467', venus: '0,718', earth: '0,984', mars: '1,641', jupiter: '5,331', saturn: '9,410', uranus: '19,42', neptune: '29,88' };
const cIdx = (on) => `<div class="idx"><h4>ОБЪЕКТЫ · расстояние от Солнца, а.е.</h4>${['sun', ...ORD].map((b) => `<div${b === on ? ' class="on"' : ''}>${thumb(b, 18)}<span>${N[b]}</span><em>${b === 'sun' ? '—' : dists[b]}</em></div>`).join('')}</div>`;
const cTl = `<div class="tl"><div class="play"><span>❚❚</span><span class="on">1 сут/с</span><span>1 мес/с</span><span>1 год/с</span></div><div class="ticks"></div><div class="now"><span>сейчас</span></div><span class="ev" style="left:47.5%">Окно на Марс · оценка</span><span class="ev" style="left:66%">Противостояние Юпитера · ≈ фев 2027</span><span class="ev" style="left:30%">−6 мес</span><span class="ev" style="left:84%">+1 год</span><span class="date">${today}</span></div>`;

const sysNames = { names: N };
const frames = {
  // A — Planetarium
  a1: { w: 1440, h: 900, css: A_CSS, proto: { scene: 'system', cam: [-26, 30, 62], target: [0, -4, 0], fov: 38, ...sysNames, labels: true, focus: null, big: 1.25 },
    html: `<div class="brand"><i></i>Stellary</div><div class="modes"><b>Солнечная система</b><span>Небо над вами</span><span>Звёзды</span><span>Галактика</span><span>Миссии</span></div><div class="util"><span>⌕ Найти</span><span>RU</span></div>
<div class="title"><h1>Солнечная<br>система</h1><p>Положения на ${today}, 14:12 · орбитальные элементы NASA JPL</p></div>
<div class="rail">${railSvg()}${railStops('earth')}</div><div class="dial"><span class="k">▶</span><span>Время<br><b>1 сутки в секунду</b></span></div>` },
  a2: { w: 1440, h: 900, css: A_CSS, proto: { scene: 'planet', planet: 'saturn', cam: [0, 6, 52], target: [0, 0, 0], fov: 34, sun: [-0.9, 0.35, 0.55], offsetX: 0.25, tiltX: 0.32, rot: 1.2, moons: [['Титан', 2.6, 2.4, 0.5]], moonTilt: 0.32 },
    html: `<div class="brand"><i></i>Stellary</div><div class="modes"><b>Солнечная система</b><span>Небо над вами</span><span>Звёзды</span><span>Галактика</span><span>Миссии</span></div><div class="util"><span>⌕ Найти</span><span>RU</span></div>
<div class="leader" style="left:470px;top:330px;width:250px;transform:rotate(14deg)"></div>
<div class="plaque" style="left:150px;top:230px"><h2>Сатурн</h2><p class="k">Газовый гигант · шестая планета</p><dl><div><dt>Диаметр</dt><dd>116 460 км</dd></div><div><dt>От Земли сейчас</dt><dd>1 383 млн км</dd></div><div><dt>Сутки</dt><dd>10 ч 33 мин</dd></div><div><dt>Год</dt><dd>29,4 земных</dd></div><div><dt>Главные кольца</dt><dd>до 137 000 км</dd></div><div><dt>Свет идёт</dt><dd>1 ч 17 мин</dd></div></dl><a>Исследовать Сатурн</a></div>
<div class="rail">${railSvg()}${railStops('saturn')}</div><div class="dial"><span class="k">❚❚</span><span>Время<br><b>пауза</b></span></div><div class="src">Источники: NASA Planetary Fact Sheet, JPL<br>Текстуры: Solar System Scope, CC BY 4.0</div>` },
  a3: { w: 390, h: 844, css: A_CSS + `.brand{left:20px;top:18px;font-size:20px}.util{right:16px;top:14px}.util span{height:32px;padding:0 11px;font-size:12px}.modes{display:none}.title{left:20px;bottom:auto;top:84px}.title h1{font-size:44px}.title p{font-size:10px}.m-rail{position:absolute;left:0;right:0;bottom:0;height:200px;background:linear-gradient(transparent,rgba(3,4,10,.96) 40%)}.m-rail .row{position:absolute;bottom:92px;left:0;right:0;display:flex;gap:18px;padding:0 20px;overflow:hidden}.m-rail .stop{position:static;transform:none}.m-rail .sheet{position:absolute;left:12px;right:12px;bottom:14px;height:64px;border-top:1px solid var(--gold);background:rgba(10,16,36,.9);display:flex;align-items:center;gap:12px;padding:0 16px}.m-rail .sheet b{font:400 24px var(--serif)}.m-rail .sheet span{font:400 11px var(--mono);color:var(--mute)}.m-rail .sheet em{margin-left:auto;color:var(--gold);font-style:normal;font-size:13px}`,
    proto: { scene: 'system', cam: [-10, 54, 52], target: [0, -2, 6], fov: 52, ...sysNames, labels: false, focus: 'earth', big: 1.5 },
    html: `<div class="brand"><i></i>Stellary</div><div class="util"><span>⌕</span><span>RU</span></div><div class="title"><h1>Солнечная<br>система</h1><p>${today} · JPL</p></div>
<div class="m-rail"><div class="row">${ORD.map((b) => `<div class="stop${b === 'earth' ? ' on' : ''}">${thumb(b)}<span>${N[b]}</span></div>`).join('')}</div><div class="sheet"><b>Земля</b><span>1,0 а.е. от Солнца</span><em>Открыть</em></div></div>` },

  // B — Cinema
  b1: { w: 1440, h: 900, css: B_CSS, proto: { scene: 'planet', planet: 'earth', cam: [0, 0, 30], target: [0, 0, 0], fov: 40, sun: [0.8, 0.4, 0.3], offsetX: 0.5, rot: 2.9, skyDim: 0.3,
      extras: [['jupiter', [-29, 20, -45], 3.2], ['mars', [-15.3, 6.8, -14], 1.1], ['moon', [-9.5, 1.5, 4], 0.75], ['saturn', [-38, 40, -100], 3.6]], sunSprite: [70, 30, -40, 110] },
    html: `${bBar()}<div class="copy"><p class="kick">Интерактивная обсерватория</p><h1>Исследуйте<br>Вселенную</h1><p class="sub">Настоящие планеты на своих местах сегодня. Их можно крутить, приближать и сравнивать.</p><div class="acts"><span class="p">▶&nbsp; Начать исследование</span><span class="g">Небо над вами</span></div></div>
<div class="read"><div class="o">${thumb('earth', 54)}<div><b>Земля</b><small>Наш дом · вы здесь</small></div></div><dl><div><dt>От Солнца сейчас</dt><dd>147,2 млн км</dd></div><div><dt>Диаметр</dt><dd>12 742 км</dd></div><div><dt>Скорость по орбите</dt><dd>30,3 км/с</dd></div></dl></div>
<div class="cam"><span>⌖</span><span>+</span><span>−</span><span>◎</span></div>
<div class="modes"><span>${thumb('jupiter', 22)}Сравнение планет</span><span>${thumb('moon', 22)}Миссии</span><span>${thumb('neptune', 22)}Созвездия</span><span>${thumb('sun', 22)}Галактика</span><span class="n">Положения: NASA JPL · ${today}</span></div>` },
  b2: { w: 1440, h: 900, css: B_CSS, proto: { scene: 'planet', planet: 'mars', cam: [0, 2, 25], target: [0, 0, 0], fov: 40, sun: [-0.62, 0.3, 0.62], offsetX: 0.6, rot: 4.1, skyDim: 0.25 },
    html: `${bBar('Планеты')}<div class="pane"><h1>Марс</h1><p class="k">Четвёртая планета · каменистая · 2 спутника</p>
<dl class="stats"><div><dt>Диаметр</dt><dd>6 779 км</dd><small>0,53 Земли</small></div><div><dt>От Земли сейчас</dt><dd>147,3 млн км</dd><small>расчёт, JPL</small></div><div><dt>Свет идёт</dt><dd>8 мин 11 с</dd><small>расчёт</small></div><div><dt>Сутки</dt><dd>24 ч 37 мин</dd><small>NASA</small></div><div><dt>Тяжесть</dt><dd>3,72 м/с²</dd><small>0,38 g</small></div><div><dt>Средняя t°</dt><dd>−65 °C</dd><small>NASA</small></div></dl>
<div class="layers"><span class="on">Поверхность</span><span>Высоты</span><span>Места посадки</span><span>Атмосфера</span></div>
<div class="lists"><div><h3>Спутники</h3><p>Фобос <small>22 км</small></p><p>Деймос <small>12 км</small></p></div><div><h3>Сейчас работают</h3><p>Perseverance <small>с 2021</small></p><p>Curiosity <small>с 2012</small></p><p>MAVEN <small>с 2014</small></p></div></div></div>
<div class="cam"><span>⌖</span><span>+</span><span>−</span><span>◎</span></div>` },
  b3: { w: 390, h: 844, css: B_CSS + `.bar{height:58px;padding:0 18px}.bar>span:not(.logo),.bar>b{display:none}.bar .logo{font-size:18px}.bar .r span{height:34px;padding:0 12px;font-size:0}.bar .r span:first-child::before{content:'⌕';font-size:16px}.bar .r span:last-child::before{content:'RU';font-size:12px}.m-t{position:absolute;left:20px;top:330px}.m-t h1{font:200 84px/.85 var(--serif);margin:0;letter-spacing:-.04em}.m-t p{color:var(--mute);font-size:13px;margin:8px 0 0}.m-s{position:absolute;left:0;right:0;bottom:0;height:390px;background:linear-gradient(transparent,#02030a 22%);padding:70px 20px 0}.m-s .stats{grid-template-columns:1fr 1fr 1fr;gap:16px 14px}.m-s .stats dd{font-size:15px}.m-s .layers span{padding:8px 11px;font-size:12px}.grab{position:absolute;left:50%;top:84px;width:40px;height:4px;border-radius:2px;background:rgba(242,239,232,.25);transform:translateX(-50%)}`,
    proto: { scene: 'planet', planet: 'mars', cam: [0, 9, 26], target: [0, 4, 0], fov: 50, sun: [-0.62, 0.3, 0.62], rot: 4.1, skyDim: 0.25 },
    html: `${bBar()}<div class="m-t"><h1>Марс</h1><p>Тяните, чтобы повернуть · щипок — приблизить</p></div><div class="m-s"><div class="grab"></div><dl class="stats"><div><dt>Диаметр</dt><dd>6 779 км</dd></div><div><dt>От Земли</dt><dd>147,3 млн км</dd></div><div><dt>Свет идёт</dt><dd>8 мин 11 с</dd></div></dl><div class="layers"><span class="on">Поверхность</span><span>Высоты</span><span>Посадки</span></div></div>` },

  // C — Instrument
  c1: { w: 1440, h: 900, css: C_CSS, proto: { scene: 'system', cam: [0, 86, 62], target: [0, 0, -2], fov: 40, ...sysNames, labels: true, focus: 'mars', grid: true, orbitOpacity: 0.3, big: 1.2, skyDim: 0.35 },
    html: `${cTop()}${cIdx('mars')}${cTl}<div class="read" style="top:auto;bottom:110px"><h2>Марс</h2><div class="k">выбран · 1,641 а.е. от Солнца · 147,3 млн км от Земли</div><table><tr><td>Эклиптич. долгота</td><td>124,6°</td></tr><tr><td>Свет от Марса</td><td>8 мин 11 с</td></tr><tr><td>Ближайшее окно запуска</td><td>сейчас · оценка</td></tr></table><div class="f">Расчёт по элементам орбит NASA JPL, точность ~0,1°</div></div>` },
  c2: { w: 1440, h: 900, css: C_CSS, proto: { scene: 'planet', planet: 'jupiter', cam: [20, 60, 120], target: [-25, 0, 0], fov: 40, sun: [-0.8, 0.2, 0.6], rot: 0.6, skyDim: 0.35, moons: [['Ио', 5.9, 0.6, 1.1], ['Европа', 9.4, 2.3, 1.0], ['Ганимед', 15.0, 4.1, 1.6], ['Каллисто', 26.3, 5.3, 1.5]], moonTilt: 0.05 },
    html: `${cTop()}${cIdx('jupiter')}${cTl}<div class="read"><h2>Юпитер</h2><div class="k">газовый гигант · 5,331 а.е. · 704,7 млн км от Земли</div><table><tr><td>Диаметр (экватор)</td><td>139 820 км</td></tr><tr><td>Сутки</td><td>9 ч 56 мин</td></tr><tr><td>Год</td><td>11,86 земных</td></tr><tr><td>Свет идёт</td><td>39 мин 10 с</td></tr><tr><td>Галилеевы спутники</td><td>4</td></tr><tr><td>Миссия на орбите</td><td>Juno · с 2016</td></tr></table><div class="f">Орбиты спутников в масштабе (радиусы Юпитера); размер точек спутников увеличен, положения на орбитах схематичны в макете</div></div>` },
  c3: { w: 390, h: 844, css: C_CSS + `.c-tl{left:16px;top:14px}.c-tl .seg{display:none}.c-tr{right:16px;top:12px}.c-tr>span{display:none}.c-tr .s{width:auto;gap:10px}.c-tr .s span{display:none}.read{left:12px;right:12px;width:auto;top:auto;bottom:96px}.read h2{font-size:22px}.read td{padding:6px 16px}.mtl{position:absolute;left:12px;right:12px;bottom:14px;height:64px;border:1px solid rgba(143,179,255,.25);border-radius:8px;display:flex;align-items:center;gap:8px;padding:0 10px;font:400 10px var(--mono);color:var(--mute)}.mtl span{border:1px solid rgba(143,179,255,.25);border-radius:6px;padding:7px 9px}.mtl .on{color:var(--text);border-color:var(--blue)}.mtl b{margin-left:auto;font-weight:400;color:var(--text)}.mseg{position:absolute;left:12px;top:58px;display:flex;gap:6px;font-size:11px}.mseg span{border:1px solid rgba(143,179,255,.25);border-radius:6px;padding:6px 9px;color:var(--mute)}.mseg .on{color:var(--text);background:rgba(143,179,255,.14)}`,
    proto: { scene: 'planet', planet: 'jupiter', cam: [0, 75, 95], target: [0, -10, 20], fov: 52, sun: [-0.8, 0.2, 0.6], rot: 0.6, skyDim: 0.35, moons: [['Ио', 5.9, 0.6, 1.3], ['Европа', 9.4, 2.3, 1.2], ['Ганимед', 15.0, 4.1, 1.8], ['Каллисто', 26.3, 5.3, 1.7]], moonTilt: 0.05 },
    html: `${cTop()}<div class="mseg"><span class="on">Система</span><span>Небо</span><span>Звёзды</span><span>Миссии</span></div><div class="read"><h2>Юпитер</h2><div class="k">704,7 млн км от Земли · свет 39 мин</div><table><tr><td>Диаметр</td><td>139 820 км</td></tr><tr><td>Сутки</td><td>9 ч 56 мин</td></tr><tr><td>Спутники рядом</td><td>Ио · Европа · Ганимед · Каллисто</td></tr></table></div><div class="mtl"><span>❚❚</span><span class="on">1 сут/с</span><span>1 год/с</span><b>${today}</b></div>` },
};

const only = process.argv.slice(2);
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
for (const [id, f] of Object.entries(frames)) {
  if (only.length && !only.includes(id)) continue;
  const html = `<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${id}</title><style>${fontCss}*{box-sizing:border-box}html,body{margin:0;height:100%;background:#02030a;overflow:hidden}[data-stage]{position:absolute;inset:0}[data-stage] canvas{width:100%;height:100%;display:block}[data-tags]{position:absolute;inset:0;pointer-events:none}${f.css}</style></head><body><div data-stage></div><div data-tags></div>${f.html}<script>window.PROTO=${JSON.stringify(f.proto)}</script><script type="module" src="proto.js"></script></body></html>`;
  writeFileSync(join(OUT, `${id}.html`), html);
  const p = await browser.newPage({ viewport: { width: f.w, height: f.h }, deviceScaleFactor: f.w < 500 ? 2 : 1 });
  const errs = []; p.on('pageerror', (e) => errs.push(String(e)));
  await p.goto(`http://localhost:8765/_proto/${id}.html`, { waitUntil: 'load' });
  await p.waitForFunction(() => document.body.dataset.ready === '1', null, { timeout: 120000 }).catch(() => errs.push('not ready'));
  await p.waitForTimeout(600);
  await p.screenshot({ path: join(SHOTS, `${id}.png`), timeout: 120000 });
  console.log(id, errs.length ? errs : 'ok'); await p.close();
}
await browser.close();
