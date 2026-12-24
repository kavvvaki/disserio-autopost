// The simulator: buttons change the state or the conditions of the model, the model moves on, everything on the page follows it.
import { step, START, DEFAULTS, COLLAPSE, RECOVER, DT, state } from '../sim/kelp.mjs';
import { SCENARIOS } from '../sim/scenarios.mjs';
import { SCALE, share, lines, area, thin, csv, download, runs, STORE } from './chart.js';
import { createScene } from './scene.js';
const $ = (id) => document.getElementById(id), C = JSON.parse($('bs-config').textContent), U = C.ui, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const NF = {}, nf = (v, d = 0) => (NF[d] ||= new Intl.NumberFormat(C.loc, { maximumFractionDigits: d, minimumFractionDigits: d })).format(v), fill = (s, o) => s.replace(/\{(\w+)\}/g, (_, k) => o[k]);
const KEYS = ['otters', 'urchins', 'kelp'], show = { otters: (v) => nf(v, 1), urchins: (v) => nf(v), kelp: (v) => `${nf(v * 100)}%` }, unit = { otters: U.perKm, urchins: U.perM, kelp: '' }, LAST = 60;
let s, p, t, n, log, marks, ahead = [], run = false, view = null, touched = false, speed = 0.9, cursor = null, begin = 'start';
const pct = (c) => Math.round((1 - Math.exp(-c)) * 100); // continuous rate -> share per year
function reset(id) { const x = SCENARIOS[id]; begin = x ? id : 'start'; s = { ...(x ? x.s : START) }; p = { ...DEFAULTS, ...(x?.p || {}) }; t = n = 0; log = [{ t, ...s }]; marks = []; cursor = null; if (id === 'gone') marks.push({ t, id: 'gone' }); if (id === 'back' || id === 'few') marks.push({ t, id: 'ret' }); if (p.orca) marks.push({ t, id: 'orca' }); if (p.cull) marks.push({ t, id: 'cull' }); run = !!x; touched = !!x; guess(); sync(); paint(); }
// What follows if nothing changes from here: the same model run to the end of the chart. Valid until the next intervention.
function guess() { let q = { ...s }; ahead = [{ t, ...q }]; const c = Math.round((LAST - t) / DT); for (let i = 1; i <= c; i++) { q = step(q, p); if (i % 60 === 0) ahead.push({ t: t + i * DT, ...q }); } }
function act(id, f) { f(); if (t >= LAST) return paint(); const m = marks.at(-1); if (m && m.id === id && t - m.t < 0.05) m.t = t; else marks.push({ t, id }); log.push({ t, ...s }); run = touched = true; cursor = null; guess(); sync(); paint(); }
$('gone').onclick = () => act('gone', () => { s.otters = 0; });
$('ret').onclick = () => act('ret', () => { s.otters = Math.min(SCALE.otters, s.otters + +$('s-ret').value); });
$('add').onclick = () => act('add', () => { s.urchins = Math.min(1500, s.urchins + +$('s-add').value); });
const box = $('kelpbox'), openBox = (on) => { box.hidden = !on; $('change').setAttribute('aria-expanded', on); if (on) { $('kelp').value = Math.round(s.kelp * 100); sync(); $('kelp').focus({ preventScroll: true }); } };
$('change').onclick = () => openBox(box.hidden); const setKelp = (v) => act('kelp', () => { s.kelp = v / 100; });
$('kelp').oninput = () => setKelp(+$('kelp').value); for (const b of document.querySelectorAll('[data-kelp]')) b.onclick = () => { $('kelp').value = b.dataset.kelp; setKelp(+b.dataset.kelp); };
document.addEventListener('pointerdown', (e) => { if (!box.hidden && !e.target.closest('#kelpbox,#change')) openBox(false); for (const d of document.querySelectorAll('details.drop[open]')) if (!d.contains(e.target)) d.open = false; });
document.addEventListener('keydown', (e) => { if (e.key !== 'Escape') return; if (!box.hidden) { openBox(false); $('change').focus(); } for (const d of document.querySelectorAll('details.drop[open]')) { d.open = false; d.querySelector('summary').focus(); } });
$('play').onclick = () => { if (t >= LAST) reset(); run = !run; touched = true; paint(); };
$('settings').onclick = () => { sync(); $('box').showModal(); }; $('box').onclick = (e) => { if (e.target === $('box')) $('box').close(); };
const rates = { orca: (v) => v / 100, hunt: (v) => v / 100, cull: (v) => -Math.log(1 - v / 100) }; // the model takes orca and hunt as shares, cull as a rate
for (const k of Object.keys(rates)) $(`s-${k}`).oninput = () => { act(k, () => { p[k] = rates[k](+$(`s-${k}`).value); }); };
for (const k of ['ret', 'add', 'speed']) $(`s-${k}`).oninput = () => { speed = +$('s-speed').value; sync(); };
function sync() { const o = { 's-ret': `${nf(+$('s-ret').value, 1)} ${U.perKm}`, 's-add': `${nf(+$('s-add').value)} ${U.perM}`, 's-speed': nf(speed, 1), kelp: `${nf(+$('kelp').value)}%` }; for (const k of ['orca', 'hunt', 'cull']) { const v = k === 'cull' ? pct(p.cull) : Math.round(p[k] * 100); $(`s-${k}`).value = v; o[`s-${k}`] = `${nf(v)}%`; } for (const k in o) { const i = $(k); $(`${k}-o`).textContent = o[k]; i.style.setProperty('--at', `${((i.value - i.min) / (i.max - i.min)) * 100}%`); } }
for (const b of document.querySelectorAll('[data-ahead]')) b.onclick = () => { advance(Math.min(+b.dataset.ahead, LAST - t)); touched = true; b.closest('details').open = false; paint(); };
$('reset').onclick = (e) => { reset(); e.target.closest('details').open = false; };
let hush; const toast = (m) => { const x = $('toast'); x.textContent = m; x.hidden = false; clearTimeout(hush); hush = setTimeout(() => { x.hidden = true; }, 2600); };
$('save').onclick = () => { try { localStorage.setItem(STORE, JSON.stringify([{ at: Date.now(), t, log: thin(log, 240).map((q) => ({ t: +q.t.toFixed(2), otters: +q.otters.toFixed(2), urchins: +q.urchins.toFixed(1), kelp: +q.kelp.toFixed(3) })), marks: marks.slice(-20) }, ...runs()].slice(0, 12))); toast(U.saved); } catch { download('biosphere.csv', csv(log, marks, U)); } };
$('csv').onclick = () => download('biosphere.csv', csv(log, marks, U));
$('share').onclick = async () => { const u = `${location.origin}${location.pathname}${begin === 'start' ? '' : `#s=${begin}`}`; try { await navigator.clipboard.writeText(u); toast(U.copied); } catch { prompt(U.share, u); } };
const fromHash = (go) => { const id = /^#s=(\w+)$/.exec(location.hash)?.[1]; if (id && Object.hasOwn(SCENARIOS, id)) { reset(id); if (go) $('lab').scrollIntoView({ behavior: still ? 'auto' : 'smooth' }); return true; } };
addEventListener('hashchange', () => fromHash(true)); for (const a of document.querySelectorAll('[data-run]')) a.onclick = (e) => { if (location.hash === a.hash) { e.preventDefault(); fromHash(true); } };

function words() { const w = U.say, st = state(s), none = s.otters < 0.05; if (st === 'forest') return none ? w.alone : s.otters < SCALE.otters * 0.9 && (p.orca || p.hunt) ? w.fewer : s.urchins > 150 ? w.many : w.calm; if (st === 'barren') return none && !p.cull ? w.bare : w.way; const was = log.at(-8)?.kelp ?? s.kelp; return s.kelp < was || (s.urchins > COLLAPSE) ? w.dying : w.growing; }
const PAD = { l: 40, r: 14, t: 12, b: 24 }; let G = null;
function plot() {
  const el = $('plot'), W = el.clientWidth || 700, H = el.clientHeight || 170, x1 = Math.max(12, Math.ceil((t + 0.01) / 12) * 12), X = (v) => PAD.l + (v / x1) * (W - PAD.l - PAD.r), Y = (v) => PAD.t + (1 - v / 100) * (H - PAD.t - PAD.b), pts = thin(log, 420); G = { W, H, X, Y, x1 }; let o = '';
  for (const v of [0, 50, 100]) o += `<path class="g" d="M${PAD.l} ${Y(v)}H${W - PAD.r}"/><text x="${PAD.l - 10}" y="${Y(v) + 4}" text-anchor="end">${nf(v)}</text>`;
  for (let v = 0; v <= x1; v += x1 / 4) o += `<path class="g" d="M${X(v)} ${PAD.t}V${Y(0)}"/><text x="${X(v)}" y="${H - 5}" text-anchor="middle">${nf(v)}</text>`;
  for (const [v, l] of [[COLLAPSE, U.lost], [RECOVER, U.back]]) o += `<path class="lim" d="M${PAD.l} ${Y(share('urchins', v))}H${W - PAD.r}"/><text class="lt" x="${W - PAD.r - 2}" y="${Y(share('urchins', v)) - 5}" text-anchor="end">${l}: ${nf(v)}</text>`;
  const next = ahead.filter((q) => q.t > t && q.t <= x1 + 0.01); if (next.length) for (const k of KEYS) o += `<path class="nx k-${k}" d="${lines([{ t, ...s }, ...next], k, X, Y)}"/>`;
  for (const m of marks.slice(-12)) o += `<path class="ev" d="M${X(m.t)} ${PAD.t}V${Y(0)}"/>`;
  for (const k of ['kelp', 'urchins', 'otters']) { const d = lines(pts, k, X, Y); o += `<path class="ar k-${k}" d="${area(d, X(0), X(t), Y(0))}"/><path class="gl k-${k}" d="${d}"/><path class="ln k-${k}" d="${d}"/><circle class="k-${k}" cx="${X(t)}" cy="${Y(share(k, s[k]))}" r="5"/>`; }
  if (cursor !== null) { const q = near(cursor); o += `<path class="cu" d="M${X(q.t)} ${PAD.t}V${Y(0)}"/>` + KEYS.map((k) => `<circle class="k-${k} on" cx="${X(q.t)}" cy="${Y(share(k, q[k]))}" r="4.500"/>`).join(''); }
  el.setAttribute('viewBox', `0 0 ${W} ${H}`); el.innerHTML = o; tip();
}
const near = (v) => log.reduce((a, q) => (Math.abs(q.t - v) < Math.abs(a.t - v) ? q : a), log[0]);
function tip() { const x = $('tip'); if (cursor === null) { x.hidden = true; return; } const q = near(cursor), m = marks.filter((k) => Math.abs(k.t - q.t) < G.x1 / 90).map((k) => U.ev[k.id]); x.innerHTML = `<b>${U.year} ${nf(q.t, 1)}</b>${KEYS.map((k) => `<span class="k-${k}"><i></i>${U[k]} <b>${show[k](q[k])}</b> ${unit[k]}</span>`).join('')}${m.length ? `<em>${[...new Set(m)].join(', ')}</em>` : ''}`; x.hidden = false; const w = x.offsetWidth, at = G.X(q.t); x.style.left = `${Math.max(0, Math.min(G.W - w, at + (at + w + 14 > G.W ? -w - 12 : 12)))}px`; }
const svg = $('plot'), point = (e) => { const r = svg.getBoundingClientRect(); cursor = Math.max(0, Math.min(t, ((e.clientX - r.left - PAD.l) / (r.width - PAD.l - PAD.r)) * G.x1)); plot(); };
svg.addEventListener('pointermove', point); svg.addEventListener('pointerdown', point); svg.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') { cursor = null; plot(); } }); svg.addEventListener('blur', () => { cursor = null; plot(); });
svg.addEventListener('keydown', (e) => { const d = { ArrowLeft: -1, ArrowRight: 1, Home: -1e3, End: 1e3 }[e.key]; if (!d) return; e.preventDefault(); cursor = Math.max(0, Math.min(t, (cursor ?? t) + d * (G.x1 / 48))); plot(); });
function sparks() { const w = log.filter((q) => q.t >= t - 6), a = w[0].t, span = Math.max(1, t - a); for (const k of KEYS) { const v = w.map((q) => q[k]), lo = Math.min(...v), hi = Math.max(...v), r = Math.max(hi - lo, SCALE[k] * 0.12), mid = (lo + hi) / 2, X = (q) => 3 + ((q - a) / span) * 78, Y = (q) => 22 - ((q - mid) / r) * 28, end = X(t), pts = thin(w, 60); const d = pts.length > 1 ? pts.map((q, i) => `${i ? 'L' : 'M'}${X(q.t).toFixed(1)} ${Y(q[k]).toFixed(1)}`).join('') : 'M3 22H81'; $(`sp-${k}`).innerHTML = `<path class="ar" d="${d}V44H3Z"/><path class="ln" d="${d}"/><circle cx="${pts.length > 1 ? end : 81}" cy="${Y(s[k]).toFixed(1)}" r="4"/>`; } }
let told = '', toldAt = 0;
function paint() {
  const now = performance.now(), st = state(s), chip = $('chip'); for (const k of KEYS) $(`v-${k}`).textContent = show[k](s[k]);
  if (touched) { const [a, b] = words(), text = fill(b, { u: nf(s.urchins), o: nf(s.otters, 1) }); if (a !== told || !run || now - toldAt > 700) { if (a !== told) { told = a; $('say').innerHTML = '<b></b><span></span>'; $('say').firstChild.textContent = `${a}. `; } $('say').lastChild.textContent = text; toldAt = now; } } else if (told) { told = ''; $('say').textContent = C.lead; }
  chip.dataset.state = st; chip.lastElementChild.textContent = touched ? U.st[st] : C.chip; $('lab').dataset.state = st;
  $('year').textContent = `${U.year} ${nf(t, 1)}`; const b = $('play'); b.setAttribute('aria-pressed', run); b.lastElementChild.textContent = run ? U.pause : U.play; $('gone').disabled = s.otters < 0.05; $('ret').disabled = s.otters > SCALE.otters - 0.05; $('add').disabled = s.urchins >= 1499; $('ret').classList.toggle('hint', s.otters < 0.05 && st !== 'forest'); plot(); sparks(); view?.set(s);
}
function advance(years) { const c = Math.round(years / DT); for (let i = 0; i < c; i++) { s = step(s, p); n++; t += DT; if (n % 30 === 0) log.push({ t, ...s }); } if (t >= LAST - 1e-6) run = false; }
let last = 0, tick = 0, shown = true, rest = 0; const loop = (ms) => { const dt = Math.min(0.1, (ms - last) / 1000 || 0); last = ms; if (run) { rest += dt * speed; const c = Math.floor(rest / DT) * DT; rest -= c; if (c) advance(c); if (!run || ms - tick > 60) { tick = ms; paint(); } } if (view && shown && !still) { view.pace(ms); view.draw(ms / 1000); } requestAnimationFrame(loop); };
addEventListener('resize', () => plot()); document.addEventListener('visibilitychange', () => view?.still());
reset(); fromHash(false); requestAnimationFrame(loop);
const sea = $('sea'); createScene(sea, $('stage'), { still, rtl: C.rtl, small: innerWidth < 760 }).then((v) => { view = v; view.set(s); view.draw(performance.now() / 1000); document.body.classList.add('gl'); new IntersectionObserver((e) => { shown = e[0].isIntersecting; view.still(); }).observe(sea); if (matchMedia('(hover:hover)').matches && !still) $('lab').addEventListener('pointermove', (e) => view.look((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1)); }).catch((e) => console.info('3D water is off:', e.message));
window.__bio = { jump: (y) => { advance(y); run = false; touched = true; paint(); }, info: () => view?.info(), get: () => ({ ...s, t, p: { ...p }, run }) };
