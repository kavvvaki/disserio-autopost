import { C, T, $, $$, nf } from './common.js';
const S = $$('[data-stop]'), B = $('#clock b'), U = $('#clock span');
let on = 0; const tick = () => { on = 0; const y = innerHeight * .45, p = S.map((e) => { const r = e.getBoundingClientRect(); return r.top + Math.min(r.height / 2, 220); }); let i = 0; while (i < p.length - 2 && p[i + 1] < y) i++; const f = Math.max(0, Math.min(1, (y - p[i]) / (p[i + 1] - p[i] || 1))) * Math.min(1, scrollY / 240), a = Math.log(1 + C.at[i]), z = Math.log(1 + C.at[i + 1]), v = Math.exp(a + (z - a) * f) - 1;
  B.textContent = v < .05 ? '0' : v < 1 ? nf(v, 1) : v < 1000 ? nf(v, v < 10 ? 1 : 0) : nf(v / 1000, 2); U.textContent = v < .05 ? T.now : `${v < 1000 ? T.t.m : T.t.g} ${T.years}`; };
const go = () => { if (!on) on = requestAnimationFrame(tick); }; addEventListener('scroll', go, { passive: true }); addEventListener('resize', go); tick();
const io = new IntersectionObserver((e) => e.forEach((x) => x.isIntersecting && (x.target.classList.add('in-view'), io.unobserve(x.target))), { rootMargin: '0px 0px -18% 0px' }); $$('.way>li').forEach((e) => io.observe(e)); document.body.classList.add('live');
