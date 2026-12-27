// Pages without a tool of their own: a city in a month, tickets and hotels, things for the trip.
import { C, $, $$, esc, world, combo } from './base.js';
import { go } from './go.js';
import { RU } from '../engine/book.mjs';
if (RU.test(Intl.DateTimeFormat().resolvedOptions().timeZone || '')) $$('.p-gear .gis,.p-gear .says,.p-gear .sock :is(td,th):nth-child(3)').forEach((e) => { e.hidden = true; }); // goods of Amazon are not advertised to visitors from Russia: such an advertisement needs its own mark
const G = go(); if ($('#go-c')) world().then((L) => combo($('#go-c'), L.filter((c) => !c.x).map((c) => ({ ...c, sub: c.land })), (c) => G.set({ id: c.id, n: c.n, q: c.en, y: c.a ? new Intl.DisplayNames(['en'], { type: 'region' }).of(c.a) : '', to: C.air[c.id] || '', tc: c.tc, os: c.os, tg: c.tg, p: c.p, parts: c.parts })));
// The page with the code of the chart for other sites. The credit stands inside the frame, so nobody's page gets a hidden or keyword link.
if ($('#emb')) world().then((L) => {
  let c = L.find((x) => x.id === new URLSearchParams(location.hash.slice(1)).get('c')) || L.find((x) => x.id === 'lisbon'), t = 'light'; const f = $('#em-f'), T = $('#em-t'), E = C.emb;
  const draw = () => { const u = `/w/?c=${c.id}&l=${C.lang}${t === 'dark' ? '&t=dark' : ''}`; if (f.getAttribute('src') !== u) f.contentWindow.location.replace(u); f.title = c.n; T.value = `<iframe src="${E.origin}${esc(u).replace(/&#38;/g, '&amp;')}" title="${esc(c.n)}" width="100%" height="330" style="border:0;border-radius:16px;max-width:640px" loading="lazy"></iframe>`; };
  $('#em-c').value = c.n; combo($('#em-c'), L.map((x) => ({ ...x, sub: x.land })), (x) => { c = x; draw(); }); $$('[data-t]').forEach((b) => { b.onclick = () => { t = b.dataset.t; $$('[data-t]').forEach((x) => x.setAttribute('aria-pressed', x === b)); draw(); }; });
  T.onclick = () => T.select(); $('#em-b').onclick = async (e) => { try { await navigator.clipboard.writeText(T.value); } catch { T.select(); document.execCommand('copy'); } const b = e.target, o = b.textContent; b.textContent = E.ok; setTimeout(() => { b.textContent = o; }, 2200); }; draw();
});
