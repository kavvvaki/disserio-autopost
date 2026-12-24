import { C, T, $, $$, fill } from './common.js';
import { jelly } from './jelly.js';
const J = jelly($('#mol'), { shift: () => [0, -.055], pad: 1.2 }); let at = -1, side = 0;
function show(s, first) { const p = C.pairs[at]; side = s; const back = p.a.el.map(() => -1); p.map.forEach((i, j) => { if (i >= 0) back[i] = j; }); J.set(s ? p.b : p.a, { map: first ? null : s ? p.map : back, mark: s ? p.xb : p.xa }); $('#nm').textContent = p.n[s]; $('#fm').innerHTML = p.f[s]; $('#turn').textContent = fill(T.turn, { name: p.n[1 - s] }); }
function open(i) { at = i; const p = C.pairs[i]; document.body.style.setProperty('--c', p.c); J.tint(p.c); show(0, true); $$('.which button').forEach((b, k) => b.setAttribute('aria-pressed', k === i)); }
$('#turn').addEventListener('click', () => show(1 - side)); $$('.which button').forEach((b) => b.addEventListener('click', () => { const i = +b.dataset.i; open(i); history.replaceState(null, '', `#${C.pairs[i].id}`); scrollTo({ top: 0 }); }));
const from = () => { const i = C.pairs.findIndex((p) => p.id === location.hash.slice(1)); open(i < 0 ? 0 : i); if (i >= 0) requestAnimationFrame(() => scrollTo({ top: 0, behavior: 'instant' })); }; addEventListener('hashchange', from); from();
document.body.classList.add('live');
