import { relief, MAPS } from './relief.js';
import { cfg, results, heights, calm } from './store.js';
import { TESTS, daily } from '../engine/items.mjs';
import { figure } from '../engine/draw.mjs';
const C = cfg(), $ = (s) => document.querySelector(s), phone = matchMedia('(max-width:700px)'), res = results(), done = TESTS.filter((t) => res[t]);
const m = () => (phone.matches ? MAPS.tall : MAPS.wide), base = TESTS.map((_, i) => [0.95, 0.72, 0.68, 0.62, 0.86, 0.72][i]), h = done.length ? heights(res, 0.4) : base;
let cur = 0; const map = relief($('#map'), { ...m(), h, still: calm }), pins = [...document.querySelectorAll('.pins>button')];
const place = () => { const q = m(); map.layout(q.pos, q.g); pins.forEach((b, i) => { b.style.left = `${q.pos[i][0] * 100}%`; b.style.top = `${q.pos[i][1] * 100}%`; }); };
const pick = (i, say = true) => { cur = i; map.select(i); pins.forEach((b, k) => b.setAttribute('aria-pressed', k === i)); const t = C.tests[TESTS[i]]; $('#c-h').textContent = t.name; $('#c-m').textContent = t.meta; $('#c-p').textContent = t.card; $('#c-go').href = t.url; $('#c-go').textContent = res[TESTS[i]] ? C.ui.again : C.ui.go; if (say) $('#card').animate?.([{ opacity: 0.4, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: calm ? 0 : 320, easing: 'cubic-bezier(.2,.8,.2,1)' }); };
place(); phone.addEventListener('change', place); pins.forEach((b, i) => { b.onclick = () => pick(i); if (res[TESTS[i]]) b.classList.add('done'); }); pick(done.length && done.length < 6 ? TESTS.findIndex((t) => !res[t]) : 0, false);
if (done.length) { const b = $('#mine'); b.hidden = false; }
// The task of the day replaces the one drawn on the server.
const { day, item } = daily(), box = $('#day'), KD = 'mindaltis.day', say = $('#day-say');
$('#day-mx').innerHTML = [...item.cells.map(figure), '<b>?</b>'].map((x) => `<div>${x}</div>`).join('');
const why = () => item.law.map(([a, r]) => `${C.ui.attr[a]}: ${C.ui.rule[r]}`).join('. '); let saved = null; try { saved = JSON.parse(localStorage.getItem(KD)); } catch { /* private mode */ }
$('#day-op').innerHTML = item.options.map((o, i) => `<button type="button" aria-label="${C.ui.option} ${i + 1}">${figure(o)}</button>`).join('');
const show = (i) => { const bs = [...$('#day-op').children], ok = i === item.right; bs.forEach((b, k) => { b.disabled = true; b.className = k === item.right ? 'ok' : k === i ? 'no' : ''; }); $('#day-mx').lastElementChild.innerHTML = figure(item.options[item.right]); box.classList.add('open'); say.textContent = `${ok ? C.ui.yes : C.ui.no} ${why()}.`; };
[...$('#day-op').children].forEach((b, i) => { b.onclick = () => { try { localStorage.setItem(KD, JSON.stringify({ day, i })); } catch { /* private mode */ } show(i); }; }); if (saved?.day === day) show(saved.i);
