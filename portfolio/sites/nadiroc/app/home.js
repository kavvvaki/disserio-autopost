// The expedition: native scrolling moves a camera through one drawing of the Earth at true scale.
import { T, C, $, $$, nf, fill, calm } from './common.js';
import { STOPS, depth, placeOf, eye } from '../engine/stops.mjs';
import { heat, pressure } from '../engine/earth.mjs';
import { earth, R } from './earth.js';
const N = STOPS.length, secs = $$('.stop'), hero = $('.hero'), end = $('#end'), body = document.body, cv = $('#core'), tags = $('#tags'), c = T.c, rtl = document.dir === 'rtl' ? -1 : 1;
const lerp = (a, b, t) => a + (b - a) * t, cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), ss = (x) => { x = cl(x); return x * x * (3 - 2 * x); }, ex = (a, b, t) => a * (b / a) ** t;
const store = { get: (k, d) => { try { return JSON.parse(localStorage.getItem(`nr-${k}`)) ?? d; } catch { return d; } }, set: (k, v) => { try { localStorage.setItem(`nr-${k}`, JSON.stringify(v)); } catch { /* private mode */ } } };
let W = innerWidth, H = innerHeight, wide = W > 820, tops = [], p = 0, was = 0, G = null, lost = false, raf = 0, hid = false, dirty = true, move = store.get('move', true) && !calm, tm = 0, playing = 0, speed = 1;
const measure = () => { W = innerWidth; H = innerHeight; wide = W > 820; tops = [hero, ...secs, end].map((e) => e.getBoundingClientRect().top + scrollY); dirty = true; };
/** 0 is the title screen, 1 the first stop, N the centre. Around every stop the camera rests, so the text can be read. */
const hold = (f, i) => (i === 0 ? cl(f * 1.08) : ss((f - .3) / .64)), where = () => { const y = scrollY; let i = 0; while (i < tops.length - 2 && y >= tops[i + 1]) i++; const f = (y - tops[i]) / Math.max(1, tops[i + 1] - tops[i]); return cl(i + (i >= N ? 0 : hold(f, i)), 0, N); };

// ---- camera
function view(q) {
  const show = body.classList.contains('show'), head = tops[0] || 0, L = wide ? (show ? W * .36 : Math.min(470, W * .4)) : 0, cx = wide ? (rtl > 0 ? L + (W - L - 120) / 2 : (W - L + 120) / 2) : W / 2, cy = wide ? H * .47 : H * .27;
  const hx = wide ? (rtl > 0 ? W * .65 : W * .35) : W / 2, hr = wide ? Math.min(W * .23, H * .4) : Math.min(W * .46, H * .27), hy = (wide ? H * .5 : H * .71) + Math.max(0, head - scrollY) * .5;
  const kh = (h) => h / (wide ? H : H * .56);
  if (q >= 1) { const e = eye(q - 1); return { flat: 1, at: [cx, cy], x: e.x, z: e.z, km: kh(e.h), move: move ? e.move : 0 }; }
  const a = ss(q / .42); if (q < .42) return { yaw: lerp(.2, 0, a), tilt: lerp(.34, 0, a), rad: lerp(hr, hr * 1.12, a), open: [lerp(.86, 1.5707, a), lerp(.6, 1.5707, a), lerp(0, 0, a)], at: [lerp(hx, cx, a), lerp(hy, cy + hr * .55, a)] };
  const e0 = eye(0), k0 = R / (hr * 1.12), k1 = kh(e0.h), t = ss((q - .42) / .58), km = ex(k0, k1, t), y0 = cy + hr * .55 - hr * 1.12, y1 = cy - e0.z / k1, ys = lerp(y0, y1, ss(t * 1.4)); return { flat: 1, at: [cx, cy], x: 0, z: (cy - ys) * km, km, move: 0 };
}
// ---- names on the drawing
const lines = [35, 410, 660, 2891, 5150], pool = []; const tag = (i) => pool[i] || (pool[i] = tags.appendChild(document.createElement('div')));
function names(v) {
  let n = 0; const put = (cls, x, y, t, h = 0) => { const e = tag(n++); if (e.className !== cls || e.dataset.t !== t) { e.className = cls; e.dataset.t = t; e.innerHTML = ''; e.append(Object.assign(document.createElement('span'), { textContent: t })); } e.style.cssText = `transform:translate(${x.toFixed(1)}px,${y.toFixed(1)}px)${h ? `;height:${h.toFixed(1)}px` : ''}`; };
  if (v.flat && wide) { const Y = (z) => v.at[1] + (z - v.z) / v.km, edge = rtl > 0 ? W - 214 : 214, dx = (edge - v.at[0]) * v.km, bend = (z) => { const r = R - z; return r > Math.abs(dx) ? r - Math.sqrt(r * r - dx * dx) : null; }, top = 90, bot = H - 150;
    for (const z of lines) { const b = bend(z); if (b === null || (z === 35 && v.km > 1.2)) continue; const y = Y(z + b); if (y > top && y < bot && v.km > .004) put('ln', edge, y, fill(T.u.km, { n: nf(z) })); }
    for (const [t, a, z] of T.lay) { const m = (d) => { const b = bend(Math.min(d, R - 1)); return b === null ? Infinity : Y(d + b); }, y0 = Math.max(top, m(a)), y1 = Math.min(bot, m(z)); if (y1 - y0 > 46 && v.km > .0006) put('nm', edge, (y0 + y1) / 2, t); }
    const k = Y(12.262), k0 = Y(0); if (v.km < .16 && v.km > .006 && k > 60 && k0 < H) { const x = v.at[0] - (v.x || 0) / v.km; if (x > 0 && x < W) put('kola', x, Math.max(k0, 0), T.kola, k - Math.max(k0, 0)); } }
  for (let i = n; i < pool.length; i++) pool[i].className = 'off';
}
// ---- numbers and the rule
const ol = $('#rule ol'), ptr = $('#ptr'); let lin = store.get('lin', false); const major = [0, 410, 660, 2891, 5150, 6371];
function rule() { ol.innerHTML = (lin ? major.map((z) => [z, z / R]) : STOPS.map((s, i) => [s.z, i / (N - 1), i])).map(([z, f, i]) => `<li style="top:${(f * 100).toFixed(2)}%"><a href="#s${(i ?? STOPS.findIndex((s) => s.z >= z - 1)) + 1}" data-go="${(i ?? STOPS.findIndex((s) => s.z >= z - 1)) + 1}">${fill(T.u.km, { n: nf(z, z && z < 100 && z % 1 ? 1 : 0) })}</a></li>`).join(''); const m = $('#mode'); m.textContent = lin ? c.lin : c.lay; m.title = lin ? c.linT : c.layT; m.setAttribute('aria-pressed', lin); dirty = true; }
$('#mode').onclick = () => { lin = !lin; store.set('lin', lin); rule(); toast(lin ? c.linT : c.layT); };
let key = '', cur = -1, seen = new Set(store.get('seen', [])); const hud = { z: $('#z'), t: $('#t'), p: $('#p'), w: $('#w'), pl: $('#pl'), pc: $('#pc'), bar: $('.bar i') };
const rnd = (z) => (z < 1 ? 0 : z < 100 ? Math.round(z * 10) / 10 : z < 3000 ? Math.round(z) : Math.round(z / 5) * 5);
function numbers(v) {
  const s = p <= 1 ? 0 : p - 1, i = Math.round(s), near = Math.abs(s - i) < .004, z = near ? STOPS[i].z : depth(s), k = `${rnd(z)}|${i}|${p < .6}`; body.classList.toggle('deep', p > .6); ptr.style.top = `${((lin ? z / R : s / (N - 1)) * 100).toFixed(2)}%`;
  const wkm = v.flat ? W * v.km : 0; if (wkm) hud.w.textContent = wkm < 1 ? fill(T.u.m, { n: nf(Number((wkm * 1000).toPrecision(2))) }) : fill(T.u.km, { n: nf(Number(wkm.toPrecision(2))) });
  if (k === key) return; key = k; const P = Math.max(1.01e-4, pressure(z)), h = heat(z); hud.z.textContent = fill(T.u.km, { n: nf(rnd(z), 1) }); hud.t.textContent = fill(T.u.c, { n: nf(h < 100 ? Math.round(h) : Math.round(h / 10) * 10) }); hud.p.textContent = fill(T.u.gpa, { n: nf(P, P < .01 ? 4 : P < 1 ? 2 : P < 20 ? 1 : 0) }); hud.pl.textContent = T.place[i]; hud.pc.textContent = fill(c.done, { p: nf(z / R * 100, z < 130 ? 1 : 0) }); hud.bar.style.width = `${z / R * 100}%`;
  if (i !== cur && p > .6) { cur = i; seen.add(i); store.set('seen', [...seen]); $$('#all li').forEach((x, j) => x.classList.toggle('on', seen.has(j))); $$('#rule a').forEach((x) => (+x.dataset.go === i + 1 ? x.setAttribute('aria-current', 'step') : x.removeAttribute('aria-current'))); sum(); }
}
const ans = store.get('ans', {}); function sum() { const n = Object.values(ans).filter(Boolean).length; $('#sum').textContent = Object.keys(ans).length ? fill(T.end.t, { n: seen.size, all: N, q: n }) : T.end.first; return n; }

// ---- frame
function frame(now) {
  raf = requestAnimationFrame(frame); if (hid) return; const dt = Math.min(100, now - was); was = now; const to = where();
  if (playing) { const y = scrollY + dt * speed * H * .00016 * (1 + 2.4 * Math.abs(Math.sin(Math.PI * (p % 1)))); acc += y - scrollY; if (acc >= 1) { const s = Math.floor(acc); acc -= s; scrollBy({ top: s, behavior: 'instant' }); } if (scrollY + H >= tops[N + 1] - 4) play(false); }
  const next = calm ? to : lerp(p, to, 1 - Math.exp(-dt / 110)), moving = Math.abs(next - p) > 2e-5; p = moving ? next : to; const v = view(p), slow = (v.move || (p > 8 && p < 11.5)) && move; if (slow) tm += dt / 1000;
  if (!moving && !dirty && !slow && p < 12) return; if (!moving && !dirty && slow && now - last < 45) return;
  const onEnd = scrollY > tops[N + 1] + H * .3; if (onEnd && !dirty) return; dirty = false; last = now; v.t = 40 + tm; if (!body.classList.contains('drawn')) { const i = p > .4 ? Math.max(1, Math.round(p)) : 0; if (pre.i !== i) { pre.i = i; pre.style.backgroundImage = i ? `url(/img/s${i}.webp)` : ''; } } if (G && !lost) { G.draw(v); if (moving) G.pace(dt); } names(v); numbers(v);
}
let last = 0, acc = 0; const pre = $('#pre');
function on() { if (raf) return; measure(); was = performance.now(); raf = requestAnimationFrame(frame); } function off() { cancelAnimationFrame(raf); raf = 0; }

// ---- controls
const toast = (t) => { const o = $('#toast'); o.textContent = t; o.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => o.classList.remove('on'), 3200); };
const go = (i, soft = true) => { const y = i <= 0 ? 0 : tops[Math.min(i, N)] + (body.classList.contains('live') ? 2 : -80); scrollTo({ top: y, behavior: calm || !soft ? 'instant' : 'smooth' }); };
function play(x) { playing = x; $('#play').setAttribute('aria-pressed', x); $('#play').setAttribute('aria-label', x ? c.pause : c.play); body.classList.toggle('play', x); acc = 0; if (x && p < .02) scrollBy({ top: 4, behavior: 'instant' }); }
$('#play').onclick = () => play(!playing); $('#prev').onclick = () => { play(false); go(Math.ceil(p - .05) - 1); }; $('#next').onclick = () => { play(false); go(Math.floor(p + .05) + 1); }; $('#sp').onclick = (e) => { speed = { 1: 2, 2: .5, .5: 1 }[speed]; e.currentTarget.textContent = `${nf(speed, 1)}×`; };
$('#go').onclick = (e) => { e.preventDefault(); if (body.classList.contains('live') && !calm) { const y0 = scrollY, y1 = tops[1] + 2, t0 = performance.now(), D = 5200; let stop = false; const kill = () => (stop = true); for (const k of ['wheel', 'touchstart', 'keydown']) addEventListener(k, kill, { once: true, passive: true }); const f = (t) => { if (stop) return; const x = cl((t - t0) / D); scrollTo({ top: lerp(y0, y1, x < .5 ? 2 * x * x : 1 - (2 - 2 * x) ** 2 / 2), behavior: 'instant' }); if (x < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); } else go(1); };
for (const k of ['wheel', 'touchmove']) addEventListener(k, () => playing && play(false), { passive: true });
const mv = $('#mv'), setMove = () => { mv.setAttribute('aria-pressed', move); store.set('move', move); dirty = true; }; mv.onclick = () => { move = !move; setMove(); }; setMove();
const dlg = $('#all'); $('#ls').onclick = () => dlg.showModal(); dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
addEventListener('click', (e) => { const a = e.target.closest('[data-go]'); if (!a) return; e.preventDefault(); play(false); dlg.close(); go(+a.dataset.go, Math.abs(+a.dataset.go - p) < 2.5); });
const link = () => `${location.origin}${location.pathname}#d=${Math.round(rnd(p <= 1 ? 0 : depth(p - 1)) * 10) / 10}`, copy = async (t, ok) => { try { await navigator.clipboard.writeText(t); toast(ok); } catch { prompt(ok, t); } };
$('#sh').onclick = () => copy(link(), c.copied); $('#tell').onclick = async () => { const text = fill(T.end.msg, { q: sum() }), url = `${location.origin}${location.pathname}`; if (navigator.share && !wide) { try { await navigator.share({ text, url }); return; } catch { return; } } copy(`${text} ${url}`, c.copied); };
let marks = store.get('marks', []); const list = () => { const u = $('#saved'); u.innerHTML = ''; if (!marks.length) { u.innerHTML = '<li></li>'; u.firstChild.textContent = c.noMarks; return; } for (const z of marks) { const l = document.createElement('li'), b = document.createElement('button'), x = document.createElement('button'); b.type = x.type = 'button'; b.textContent = fill(T.u.km, { n: nf(z, 1) }); b.onclick = () => { dlg.close(); jump(z); }; x.textContent = '×'; x.setAttribute('aria-label', c.close); x.onclick = () => { marks = marks.filter((q) => q !== z); store.set('marks', marks); list(); }; l.append(b, x); u.append(l); } }; list();
$('#bm').onclick = () => { const z = rnd(p <= 1 ? 0 : depth(p - 1)); if (!marks.includes(z)) marks = [...marks, z].sort((a, b) => a - b).slice(0, 40); store.set('marks', marks); list(); toast(`${c.marked}: ${fill(T.u.km, { n: nf(z, 1) })}`); };
/** Scroll to any depth, also between two stops. */
function jump(z) { const q = placeOf(cl(z, 0, R)) + 1, i = Math.min(N - 1, Math.floor(q)), f = q - i; let a = 0, b = 1; for (let k = 0; k < 30; k++) { const m = (a + b) / 2; hold(m, i) < f ? (a = m) : (b = m); } scrollTo({ top: tops[i] + (f < 1e-3 ? .004 : (a + b) / 2) * (tops[i + 1] - tops[i]), behavior: 'instant' }); p = q; dirty = true; }
const lv = (k) => { body.dataset.lv = k; store.set('lv', k); $$('[data-lv]').forEach((b) => b.tagName === 'BUTTON' && b.setAttribute('aria-pressed', b.dataset.lv === k)); }; $$('button[data-lv]').forEach((b) => (b.onclick = () => lv(b.dataset.lv))); lv(store.get('lv', 'norm'));
$$('.ask').forEach((d) => { const i = d.dataset.q, say = d.querySelector('.say'), B = [...d.querySelectorAll('[data-a]')]; const mark = (b) => { const ok = b.dataset.a === '1'; B.forEach((x) => { x.className = x.dataset.a === '1' ? 'ok' : x === b ? 'no' : ''; }); say.textContent = `${ok ? c.right : c.wrong} ${say.dataset.w}`; return ok; }; B.forEach((b) => (b.onclick = () => { const ok = mark(b); if (!(i in ans)) { ans[i] = ok; store.set('ans', ans); } sum(); })); });
$$('.label').forEach((l) => l.querySelectorAll('details').forEach((d) => d.addEventListener('toggle', () => { if (d.open) l.querySelectorAll('details').forEach((x) => { if (x !== d) x.open = false; }); })));
// ---- reading without animation, and the drawing itself
function read(x) { store.set('read', x); body.classList.toggle('live', !x); const b = $('#rd'); b.setAttribute('aria-label', x ? c.anim : c.read); b.title = x ? c.anim : c.read; b.setAttribute('aria-pressed', x); if (x) { off(); play(false); tags.className = 'off'; still(); } else { tags.className = ''; if (!G) begin(); on(); } }
const still = () => { measure(); const f = () => { if (raf) return; let i = 0; while (i < N && scrollY + H * .5 >= tops[i + 1]) i++; p = i; key = ''; numbers({}); }; f(); if (!still.on) { still.on = 1; addEventListener('scroll', f, { passive: true }); } };
$('#rd').onclick = () => { const i = Math.round(p); read(body.classList.contains('live')); measure(); go(i, false); };
function begin() { try { G = earth(cv, { ...C.tex, onfirst: () => body.classList.add('drawn') }); G.loaded.then(() => { dirty = true; }); cv.addEventListener('lost', () => { lost = true; G = null; read(true); store.set('read', false); }); if (C.tex.land) G.land().then(() => { dirty = true; }).catch(() => {}); } catch (e) { G = null; $('#rd').hidden = true; throw e; } }
rule(); sum(); $$('#all li').forEach((x, j) => x.classList.toggle('on', seen.has(j)));
if (/[?&]show=1/.test(location.search)) body.classList.add('show');
if (store.get('read', false)) read(true); else if (!document.createElement('canvas').getContext('webgl2')) { read(true); store.set('read', false); $('#rd').hidden = true; }
else { // the poster is the same picture as the first frame, so the heavy drawing starts with the first movement of the visitor
  body.classList.add('live'); on(); hash(); const ev = ['scroll', 'pointermove', 'pointerdown', 'touchstart', 'wheel', 'keydown'], run = () => { ev.forEach((k) => removeEventListener(k, run)); if (G || !body.classList.contains('live')) return; try { begin(); } catch { read(true); store.set('read', false); } }; ev.forEach((k) => addEventListener(k, run, { passive: true })); }
function hash() { const m = /^#(?:d=([\d.]+)|s(\d+))$/.exec(location.hash); if (!m) return; measure(); if (m[1]) jump(+m[1]); else { const y = tops[cl(+m[2], 1, N)] + 2; scrollTo({ top: y, behavior: 'instant' }); p = +m[2]; } }
addEventListener('hashchange', hash); new ResizeObserver(measure).observe(document.documentElement); addEventListener('resize', measure); addEventListener('load', () => { measure(); hash(); }); document.addEventListener('visibilitychange', () => { hid = document.hidden; was = performance.now(); if (hid && playing) play(false); }); addEventListener('theme', () => { dirty = true; });
// Plain scrolling keys stay with the browser. Left and right step between stops; in projector mode all paging keys do.
addEventListener('keydown', (e) => { const show = body.classList.contains('show'); if (e.target.closest?.('input,select,textarea,dialog') || e.metaKey || e.ctrlKey || e.altKey) return; const d = { ArrowRight: rtl, ArrowLeft: -rtl, ...(show ? { ArrowDown: 1, PageDown: 1, ' ': 1, ArrowUp: -1, PageUp: -1 } : {}) }[e.key]; if (!d) return; const j = Math.round(p) + d; if (j < 0 || j > N) return; e.preventDefault(); play(false); go(j); });
window.nr = { get p() { return p; }, go, jump, settle: () => { p = where(); dirty = true; }, get G() { return G; } };
