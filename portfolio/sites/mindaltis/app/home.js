import { dayKey } from '../engine/games.mjs';
import { bestOf, cfg, fill, load, say, streak, calm } from './store.js';
const C = cfg(), H = C.home, $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
{ // the button on the first screen is a real reaction test with one try
  const sc = $('#scene'), b = $('#dome'), tip = $('#tip'); let st = 0, at = 0, to;
  const press = () => { if (st === 0) { st = 1; sc.className = 'scene wait'; tip.textContent = H.tryWait; to = setTimeout(() => { sc.className = 'scene go'; tip.textContent = H.tryGo; requestAnimationFrame(() => { at = performance.now(); st = 2; }); }, 1200 + Math.random() * 2200); }
    else if (st === 1) { clearTimeout(to); st = 0; sc.className = 'scene'; tip.textContent = H.tryEarly; }
    else { const ms = Math.round(performance.now() - at); st = 0; sc.className = 'scene'; tip.innerHTML = ''; tip.append(fill(H.tryRes, { n: ms }), Object.assign(document.createElement('a'), { href: C.urls.speed, textContent: H.tryFull })); }
    if (!calm) sc.animate([{ transform: 'scale(1)' }, { transform: 'scale(.994)' }, { transform: 'scale(1)' }], { duration: 160 }); };
  b.onpointerdown = (e) => { e.preventDefault(); press(); }; b.onclick = (e) => { if (e.detail === 0) press(); };
}
const all = load(); for (const t of $$('.tile[data-g]')) { const v = bestOf(all.runs, t.dataset.g); if (v !== null) { const b = t.querySelector('.t-b'); b.hidden = false; b.textContent = say(C, t.dataset.g, v); } }
if (all.days[dayKey()]) $('#day-t').textContent = `${H.todayDone} · ${streak(all.days)}`;
{ // groups, search, the whole list and a random test
  const box = $('.tiles-g'), tiles = $$('#games .tile'), q = $('#q'), all = $('#all'), none = $('#none'); let f = '';
  const draw = () => { const w = (q?.value || '').trim().toLowerCase(); if (all) { box.classList.toggle('cut', !f && !w && !all.hidden); } let n = 0; tiles.forEach((t) => { const ok = (!f || t.dataset.s === f) && (!w || t.textContent.toLowerCase().includes(w)); t.hidden = !ok; n += ok; }); if (none) none.hidden = n > 0; if (all) all.parentNode.hidden = !!f || !!w; };
  const go = () => { if (document.startViewTransition && !calm) document.startViewTransition(draw); else draw(); };
  $$('[data-f]').forEach((b) => { b.onclick = () => { $$('[data-f]').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); f = b.dataset.f; go(); }; }); if (q) q.oninput = draw; if (all) all.onclick = () => { all.hidden = true; draw(); };
  const luck = $('#luck'); if (luck) luck.onclick = () => { const a = tiles.filter((t) => t.dataset.g), t = a.filter((x) => !load().runs[x.dataset.g]?.length), from = t.length ? t : a; location.href = from[Math.floor(Math.random() * from.length)].href; };
  if (!calm && matchMedia('(hover:hover)').matches) box.onpointermove = (e) => { const t = e.target.closest('.tile'), im = t?.querySelector('img'); if (!im) return; const r = im.getBoundingClientRect(); im.style.transform = `perspective(700px) rotateY(${((e.clientX - r.left) / r.width - 0.5) * 12}deg) rotateX(${(0.5 - (e.clientY - r.top) / r.height) * 12}deg) scale(1.02)`; t.onpointerleave = () => { im.style.transform = ''; }; };
}
