import { world } from './world.js';
import { ranked, sunLat } from '../engine/fit.mjs';
const C = JSON.parse(document.querySelector('#md-config').textContent), U = C.ui, $ = (s) => document.querySelector(s), calm = matchMedia('(prefers-reduced-motion:reduce)').matches, fill = (s, o) => s.replace(/\{(\w+)\}/g, (_, k) => o[k] ?? ''), nf = new Intl.NumberFormat(C.loc);
const q = new URLSearchParams(location.search), f = { want: 'mild', dry: false, cheap: false, reg: '' }; let m = q.has('m') ? Math.min(11, Math.max(0, +q.get('m') - 1 || 0)) : C.m ?? new Date().getMonth(), cities = [], map, more = 0;
const range = $('#month'), knob = $('#sun'), pins = $('#pins'), board = $('#board');
const curve = (v) => 50 - sunLat(v) * 1.25;
const show = (v = m) => { m = Math.round(v) % 12; $('#when').textContent = C.mIn[m]; range.setAttribute('aria-valuetext', C.mo[m]); knob.style.left = `${(v + 0.5) / 12 * 100}%`; knob.style.top = `${curve(v) * 0.92}px`; document.querySelectorAll('#months span').forEach((s, i) => s.classList.toggle('on', i === m)); map?.set(v, sunLat(v)); if (cities.length) list(); };
const row = (c) => `<a href="${C.base}${c.id}/?m=${m + 1}" data-c="${c.id}"><b>${c.n}</b><span>${fill(U.deg, { a: nf.format(c.t[m]), b: nf.format(c.b[m]) })}</span><span>${fill(U.wet, { n: nf.format(Math.round(c.w[m])) })}</span></a>`;
function list() { const W = pins.clientWidth, H = pins.clientHeight, r = ranked(cities, m, f), far = [], top = r.slice(0, 7 + more); $('#count').textContent = r.length ? fill(U.found, { n: nf.format(r.length) }) : U.none; board.innerHTML = top.map(row).join(''); $('#more').hidden = r.length <= top.length;
  pins.innerHTML = r.slice(0, 90).map((c) => { const [x, y] = map.at(c.lat, c.lon); const px = x * W / 100, wide = 44 + c.n.length * 9.5, at = [x > 80 ? px - wide : px - 14, x > 80 ? px + 14 : px + wide, y * H / 100], named = far.length < (W < 700 ? 6 : 9) && x > 2 && x < 98 && !far.some(([a, z, b]) => at[0] < z && at[1] > a && Math.abs(b - at[2]) < 32); if (named) far.push(at); return `<a tabindex="-1" class="${named ? 'nm' : ''}${x > 80 ? ' l' : ''}" data-c="${c.id}" href="${C.base}${c.id}/?m=${m + 1}" style="left:${x.toFixed(2)}%;top:${y.toFixed(2)}%"><i></i><span>${c.n}</span></a>`; }).join(''); }
range.value = m; show(m); range.oninput = () => { more = 0; show(+range.value); }; range.onchange = () => { range.value = m; show(m); };
document.querySelectorAll('[data-want]').forEach((b) => { b.onclick = () => { f.want = b.dataset.want; more = 0; document.querySelectorAll('[data-want]').forEach((x) => x.setAttribute('aria-pressed', x === b)); list(); }; });
for (const k of ['dry', 'cheap']) $(`#${k}`).onclick = (e) => { f[k] = !f[k]; more = 0; e.currentTarget.setAttribute('aria-pressed', f[k]); list(); };
$('#reg').onchange = (e) => { f.reg = e.target.value; more = 0; list(); }; $('#more').onclick = () => { more += 14; list(); };
const mark = (e, on) => { const id = e.target.closest?.('[data-c]')?.dataset.c; if (id) document.querySelectorAll(`[data-c="${id}"]`).forEach((x) => x.classList.toggle('hot', on)); };
for (const el of [board, pins]) { el.addEventListener('pointerover', (e) => mark(e, true)); el.addEventListener('pointerout', (e) => mark(e, false)); }
const find = $('#find'), sug = $('#sug'), norm = (s) => s.toLocaleLowerCase(C.loc).normalize('NFD').replace(/[\u0300-\u036f]/g, '');
find.oninput = () => { const v = norm(find.value.trim()); sug.innerHTML = v ? cities.filter((c) => norm(c.n).includes(v) || norm(c.en).includes(v)).slice(0, 6).map((c) => `<a href="${C.base}${c.id}/?m=${m + 1}">${c.n}</a>`).join('') || `<p>${U.noCity}</p>` : ''; sug.hidden = !v; };
find.form.onsubmit = (e) => { e.preventDefault(); sug.querySelector('a')?.click(); };
Promise.all([fetch(C.world).then((r) => r.json()), fetch(C.dots).then((r) => r.arrayBuffer())]).then(([w, d]) => {
  cities = w.map((c) => ({ ...c, n: C.names[c.id] || c.en })); map = world($('#world'), d, { m, still: calm }); show(m); map.onfit(() => list()); const g = $('#globe'); g.scrollLeft = (g.scrollWidth - g.clientWidth) * 0.62;
});
const trips = JSON.parse(localStorage.getItem('meridoa.trips') || '[]'); if (trips.length) { $('#mine').hidden = false; $('#mine div').innerHTML = trips.slice(0, 4).map((t) => `<a href="${C.base}${t.id}/#t=${t.t}">${C.names[t.id] || t.id}<small>${fill(U.daysN, { n: nf.format(+t.t.split('~')[0]) })}</small></a>`).join(''); }
