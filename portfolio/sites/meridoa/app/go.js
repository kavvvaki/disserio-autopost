// "Tickets and hotels": one set of dates, and every partner link opens with these dates and this city.
import { C, $, $$, esc, fill, get, set, nf, dayT, combo, J } from './base.js';
import { links, plus, HOME, RU } from '../engine/book.mjs';
import { pick } from '../engine/gear.mjs';
import { share } from '../engine/smart.mjs';
export function go(start) {
  const box = $('#go-box'); if (!box) return null; const T = C.go, tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '', d = $('#go-d'), n = $('#go-n'), who = $('#go-w'), from = $('#go-f'), S = get('meridoa.go', {}), q = new URLSearchParams(location.search), day = (v) => /^\d{4}-\d\d-\d\d$/.test(v || '') && Date.parse(v) > Date.now() - 864e5; let c = start || T.city, home = S.from || HOME[tz] || '', names = new Map();
  if (RU.test(tz)) { $('[data-go=hotel]').hidden = true; $$('.gear .gis').forEach((e) => { e.closest('.gear').hidden = true; }); }
  d.min = new Date().toISOString().slice(0, 10); d.value = day(q.get('d')) ? q.get('d') : day(d.value) ? d.value : new Date(Date.now() + 30 * 864e5).toISOString().slice(0, 10); n.value = Math.min(30, Math.max(1, +q.get('n') || S.n || 7)); who.value = S.who || 2;
  const draw = () => { if (!c || !day(d.value)) return; const k = Math.min(30, Math.max(1, Math.round(+n.value) || 7)), p = Math.min(9, Math.max(1, Math.round(+who.value) || 2)), L = links(c, { day: d.value, n: k, who: p, from: home }), a = new Date(`${d.value}T00:00:00Z`), z = new Date(`${plus(d.value, k)}T00:00:00Z`), o = { day: 'numeric', month: 'short' }, span = `${dayT(a, o)} – ${dayT(z, o)}`, town = names.get(home) || home;
    for (const [key, u] of Object.entries(L)) { const e = $(`[data-go=${key}]`); if (!e) continue; if (key === 'fly') e.hidden = !u; if (u) e.href = u; } $('[data-go=fly] small').textContent = `${town ? `${town} → ` : ''}${c.n}, ${span}`; $('[data-go=hotel] small').textContent = `${c.n}, ${span}, ${fill(T.nights, { n: nf(k) })}`; $('#go-h').textContent = fill(T.h, { c: c.n });
    if (c.g && $('[data-gears]')) { const on = new Set(pick(c.g, a.getUTCMonth())); $$('[data-gears] [data-gear]').forEach((e) => { e.hidden = !on.has(e.dataset.gear); }); }
    const say = $('#go-s'); if (c.parts && C.tool !== 'check') { const g = C.go.want.map((w, i) => [w, share(c.parts[i], a.getUTCMonth(), a.getUTCDate(), k)]).sort((x, y) => y[1] - x[1])[0]; say.innerHTML = `${esc(fill(T.say, { w: g[0], n: nf(g[1]) }))} <a href="${C.base}check/#c=${c.id}&d=${d.value}&n=${Math.min(21, k)}">${esc(T.check)}</a>`; say.hidden = false; } else say.hidden = true; };
  const keep = () => { set('meridoa.go', { from: home, n: +n.value, who: +who.value }); draw(); }; for (const e of [d, n, who]) e.onchange = keep;
  const show = () => { from.value = names.get(home) || home; }; show(); J(T.from).then((A) => { names = new Map(A.map(([k, t]) => [k, t])); show(); draw(); combo(from, A.map(([k, t]) => ({ id: k, n: t, sub: k })), (x) => { home = x.id; keep(); }); from.addEventListener('change', () => { const v = from.value.trim(); if (/^[a-z]{3}$/i.test(v)) { home = v.toUpperCase(); show(); keep(); } else if (!v) { home = ''; keep(); } }); }).catch(() => {});
  draw(); return { set(x, date, len) { if (x) c = x; if (day(date)) d.value = date; if (len) n.value = len; box.hidden = !c || !!c.x; draw(); } };
}
