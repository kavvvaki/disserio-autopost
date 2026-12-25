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
$$('[data-f]').forEach((b) => { b.onclick = () => { $$('[data-f]').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); const f = b.dataset.f, go = () => $$('#games .tile').forEach((t) => { t.hidden = !!f && t.dataset.s !== f; }); if (document.startViewTransition && !calm) document.startViewTransition(go); else go(); }; });
