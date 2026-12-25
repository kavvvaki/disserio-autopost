// Two kinds of fish: can they share a tank, why not, and how big it has to be.
import { BY } from '../data/species.mjs';
import { pair } from '../engine/sets.mjs';
import { judge, pack } from '../engine/tank.mjs';
const C = JSON.parse(document.getElementById('va-config').textContent), $ = (s) => document.querySelector(s), fill = (s, o) => s.replace(/\{(\w+)\}/g, (_, k) => o[k] ?? ''), esc = (s) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`), nf = (v) => new Intl.NumberFormat(C.loc, { maximumFractionDigits: 1 }).format(v), a = $('#a'), b = $('#b'), T = C.T, name = (id) => (id ? C.names[id] : '');
const h = location.hash.slice(1).split('~'); if (BY.has(h[0])) a.value = h[0]; if (BY.has(h[1])) b.value = h[1];
function draw(e) {
  const same = a.value === b.value, r = same ? null : pair(a.value, b.value, BY), pic = (id) => C.pics[id];
  for (const [i, s] of [['#pa', a], ['#pb', b]]) { const m = $(i); m.src = `/img/fish/${s.value}.webp`; [m.width, m.height] = pic(s.value); m.alt = name(s.value); }
  if (same) { $('#ans').innerHTML = `<h2>${esc(T.same)}</h2>`; $('#go').hidden = true; } else {
    const j = r.k && judge(r.k, r.stock, BY), rng = (x, u) => (x ? `${nf(x[0])}–${nf(x[1])}${u}` : '');
    $('#ans').className = r.out.length ? (r.out.some((x) => x.lvl > 1) ? 'no' : 'hm') : 'yes';
    $('#ans').innerHTML = `<h2>${esc(r.out.length ? (r.out.some((x) => x.lvl > 1) ? T.no : T.hm) : T.yes)}</h2>${r.out.length ? `<ul>${r.out.map((x) => `<li>${esc(fill(C.rule[x.rule], { a: name(x.a), b: name(x.b), v: x.v }))}</li>`).join('')}</ul>` : `<p>${esc(r.k ? fill(T.from, { v: nf(r.k.v), s: `${r.k.l} × ${r.k.w} × ${r.k.h}` }) : T.huge)}</p>${j ? `<p class="mu">${esc(fill(T.count, { a: name(r.stock[0][0]), n: r.stock[0][1], b: name(r.stock[1][0]), m: r.stock[1][1] }))}${j.t ? ` ${rng(j.t, ' °C')}` : ''}${j.ph ? `, pH ${rng(j.ph, '')}` : ''}</p>` : ''}`}`;
    $('#go').hidden = !r.k; if (r.k) $('#go').href = `/${C.l}/#${pack(r.k, r.stock)}`;
  }
  if (e) history.replaceState(null, '', `#${a.value}~${b.value}`);
}
for (const s of [a, b]) s.addEventListener('change', draw); $('#swap').onclick = () => { [a.value, b.value] = [b.value, a.value]; draw(1); }; $('#any').onclick = () => { const k = [...BY.keys()], r = () => k[Math.floor(Math.random() * k.length)]; a.value = r(); do b.value = r(); while (b.value === a.value); draw(1); }; draw();
