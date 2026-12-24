import { Town } from './town.js';
import { SPANS, question } from '../engine/guess.mjs';
import { area, outline } from '../engine/pack.mjs';
import { NOW } from '../engine/time.mjs';
import { $, $$, C, T, fail, fill, store } from './common.js';
const mix = (l) => { for (let i = l.length; i > 1;) { const j = Math.floor(Math.random() * i--); [l[i], l[j]] = [l[j], l[i]]; } return l; }, label = (i) => { const [a, b] = SPANS[i]; return !a ? fill(T.before, { b: b + 1 }) : `${a}–${b}`; }; let S, plan, i, ok, q, now, used;
async function next() {
  $('#res').hidden = true; $('#ans').innerHTML = ''; $('#step').textContent = fill(T.q, { i: i + 1, n: 8 }); const id = plan[i]; $('#where').textContent = C.cities[id].name; if (now !== id) { $('#map').classList.add('busy'); S.sel = -1; await S.load(C.cities[id].bin); S.year(NOW); $('#map').classList.remove('busy'); now = id; used = new Set(); }
  const D = S.C; q = question(D, (k) => D.high[k] > 60 && D.at[k + 1] - D.at[k] < 30 && area(outline(D, k)) > 110, used); used.add(q.k); S.mono = true; S.choose(q.k); S.V.p = .62; S.V.d = 900; S.to(q.k, 330).then(() => S.fly({ a: S.V.a + .9 }, 5200)); $('#ans').innerHTML = q.pick.map((s) => `<button data-s="${s}">${label(s)}</button>`).join('');
}
function answer(s) { $$('#ans button').forEach((b) => { b.disabled = true; b.classList.toggle('yes', +b.dataset.s === q.right); b.classList.toggle('no', +b.dataset.s === s && s !== q.right); }); if (s === q.right) ok++; S.mono = false; S.draw(); $('#say').textContent = `${s === q.right ? T.yes : T.no}. ${fill(T.is, { y: S.C.year[q.k] })}`; $('#res').hidden = false; $('#next').focus({ preventScroll: true }); }
const start = () => { plan = mix(Object.keys(C.cities)).flatMap((c) => [c, c]); i = ok = 0; $('#round').hidden = false; $('#end').hidden = true; return next(); };
$('#ans').onclick = (e) => { const b = e.target.closest('button'); if (b && !b.disabled) answer(+b.dataset.s); }; $('#next').onclick = () => { if (++i < 8) next().catch(fail); else { const best = Math.max(ok, +store.get('best') || 0); store.set('best', best); $('#round').hidden = true; $('#end').hidden = false; $('#score').textContent = fill(T.end, { n: ok }); $('#best').textContent = fill(T.best, { n: best }); } }; $('#again').onclick = () => start().catch(fail);
(async () => { try { S = new Town($('#map')); const wide = () => { S.shift = innerWidth < 900 ? [0, 0] : [.26 * (document.dir === 'rtl' ? -1 : 1), 0]; S.draw(); }; wide(); addEventListener('resize', wide); await start(); $('.load')?.remove(); document.body.classList.add('live'); window.guess = { S, now: () => q }; } catch (e) { fail(e); } })();
