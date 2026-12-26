import { $, C, T, esc, fill, num, pct } from './common.js';
import { ERAS } from '../engine/time.mjs';
import { inCity } from '../engine/geo.mjs';
import { both, plain, shard } from '../engine/parts.mjs';
import { ages } from '../engine/osm.mjs';
import { dated, get } from './live.js';
// Any place of the world next to the four city files: years of the national register or of OpenStreetMap around the centre.
const files = new Map(), rows = (s) => { const k = shard(s); if (!files.has(k)) files.set(k, get(`/w/${k}.json`).catch(() => [])); return files.get(k); }, native = () => { if (!C.names) return []; if (!files.has('own')) files.set('own', get(C.names).catch(() => { files.delete('own'); return []; })); return files.get('own'); };
let land = (c) => c; try { const d = new Intl.DisplayNames([C.lang], { type: 'region' }); land = (c) => { try { return d.of(c); } catch { return c; } }; } catch { /* codes instead of names */ }
const q = $('#q'), box = $('#hits'), out = $('#mine'); let hits = [], list = [], turn = 0;
const draw = () => { box.innerHTML = hits.map((h, i) => `<li role="option" data-i="${i}"><b>${esc(h.t)}</b><span>${esc(h.s)}</span></li>`).join(''); box.hidden = !hits.length; q.setAttribute('aria-expanded', String(!!hits.length)); };
q.oninput = async () => { const me = ++turn, s = q.value, lat = /^[a-z0-9]{2}/.test(plain(s)); const [a, b] = plain(s).length > 1 || s.trim().length > 1 ? await Promise.all([native(), lat ? rows(s) : []]) : [[], []]; if (me !== turn) return; hits = both(a, b, s, 8).map((r) => ({ t: r[0], s: r[6] ? `${r[6]}, ${land(r[2])}` : land(r[2]), p: [r[4], r[3]] })); draw(); };
const keep = () => history.replaceState(null, '', list.length ? `#c=${list.map((x) => [encodeURIComponent(x.t), ...x.p.map((v) => v.toFixed(4))].join(',')).join(';')}` : location.pathname);
async function add(h) {
  if (list.length > 3 || list.some((x) => Math.hypot(x.p[0] - h.p[0], x.p[1] - h.p[1]) < .01)) return; const id = inCity(h.p[0], h.p[1]); if (id) { $(`#c-${id}`)?.scrollIntoView({ block: 'center', behavior: 'smooth' }); return; } const own = C.more.find((m) => Math.hypot((m[1] - h.p[1]), (m[2] - h.p[0]) * .7) < .035); list.push(h); keep(); const e = document.createElement('article'); e.innerHTML = `<div style="display:flex;justify-content:space-between;gap:10px"><h2>${esc(h.t)}</h2><button class="rm" aria-label="${esc(C.A.unsave)}: ${esc(h.t)}">×</button></div><p role="status">${esc(C.A.loading)}</p>`; e.querySelector('.rm').onclick = () => { list = list.filter((x) => x !== h); e.remove(); keep(); }; out.append(e);
  if (own) { $('p', e).textContent = `${fill(T.n, { n: num(own[3]) })}, ${fill(T.half, { m: own[4] })}`; stack(e, own[5]); return; } const r = await dated(h.p[0], h.p[1]);
  const say = $('p', e); if (!r) { say.textContent = C.A.busy; return; } const a = ages(r.list.map((f) => f.properties.y), ERAS), m = r.m; say.textContent = `${fill(C.A.sample, { n: num(a.n), m: num(m) })}${a.n >= 30 ? `, ${fill(T.half, { m: a.med })}` : ''}`; if (a.n < 30) { say.insertAdjacentHTML('afterend', `<p>${esc(C.A.few)}</p>`); return; }
  stack(e, a.part);
}
const stack = (e, part) => e.insertAdjacentHTML('beforeend', `<ul class="stack">${part.map((p, i) => `<li style="flex:${p.toFixed(2)} 0 0;--c:var(--e${i})" class="t${i}"><span class="vh">${esc(C.eras[i])}: </span><span${p < 6 ? ' class="vh"' : p < 13 ? ' class="sm"' : ''}>${pct(p)}</span></li>`).join('')}</ul>`);
const go = (h) => { hits = []; draw(); q.value = ''; add(h).catch(() => {}); };
box.onmousedown = (e) => { const l = e.target.closest('[data-i]'); if (l) { e.preventDefault(); go(hits[+l.dataset.i]); } }; q.onblur = () => setTimeout(() => { box.hidden = true; }, 120);
$('#find').onsubmit = async (e) => { e.preventDefault(); if (hits.length) { go(hits[0]); return; } if (!q.value.trim()) return; try { const f = (await get(`https://photon.komoot.io/api/?limit=1&q=${encodeURIComponent(q.value)}`)).features[0]; if (f) go({ t: f.properties.name, s: '', p: f.geometry.coordinates }); } catch { /* the list of settlements still works */ } };
(async () => { const c = new URLSearchParams(location.hash.slice(1)).get('c'); if (c) for (const x of c.split(';').slice(0, 4)) { const [t, a, b] = x.split(','); if (t && Number.isFinite(+a) && Number.isFinite(+b)) await add({ t: decodeURIComponent(t), p: [+a, +b] }); } })();
