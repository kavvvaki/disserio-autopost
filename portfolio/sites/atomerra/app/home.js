import { C, T, $, $$, fill } from './common.js';
import { jelly } from './jelly.js';
const cv = $('#mol'), tall = () => cv.clientWidth < cv.clientHeight * 1.05;
let at = 0, touched = false;
const J = jelly(cv, { shift: () => (tall() ? [0, .035] : [.2, 0]), room: 1, pad: 1.02, zoom: () => (tall() ? .97 : .97) });
function go(i) { at = i; const h = C.hero[i], w = $('#what'); document.body.style.setProperty('--c', h.c); $('meta[name=theme-color]').content = h.c; J.tint(h.c); J.set(h.m, { front: true }); w.textContent = h.t; w.classList.remove('in'); void w.offsetWidth; w.classList.add('in'); $('#more').href = h.u; $('#more').textContent = fill(T.more, { name: h.n }); $$('.pick button').forEach((b, k) => b.setAttribute('aria-pressed', k === i)); }
$$('.pick button').forEach((b) => b.addEventListener('click', () => { touched = true; go(+b.dataset.i); }));
cv.addEventListener('pointerdown', () => { touched = true; document.body.classList.add('pulled'); });
go(0); setInterval(() => { if (!touched && !document.hidden && scrollY < innerHeight / 2 && !matchMedia('(prefers-reduced-motion: reduce)').matches) go((at + 1) % C.hero.length); }, 6500);
document.body.classList.add('live');
