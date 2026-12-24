// Profile pages: actions (save, compare, share), the bearers map, and the client-rendered short profile.
import { $, $$, lj, lngs, scrs, esc, fill, U, C, nf, record, store, disp, langName, scriptName, regionName, nameUrl, SERIES } from './core.js';
import { mountMap } from './map.js';
import { drawChart } from './chart.js';

function actions(root, k, label) {
  const sv = $('[data-save]', root);
  const setSaved = () => { const on = store.has(k); sv?.setAttribute('aria-pressed', on); if (sv) $('span', sv).textContent = on ? U.prof.saved : U.prof.save; };
  sv?.addEventListener('click', () => { store.toggle(k, label); setSaved(); }); setSaved();
  $('[data-compare]', root)?.addEventListener('click', () => { const a = store.cmp().filter((x) => x !== k); a.push(k); store.setCmp(a.slice(-3)); });
  $('[data-share]', root)?.addEventListener('click', async (e) => {
    const b = e.currentTarget; const url = location.href;
    try { if (navigator.share) await navigator.share({ title: document.title, url }); else { await navigator.clipboard.writeText(url); $('span', b).textContent = U.prof.copied; setTimeout(() => { $('span', b).textContent = U.prof.share; }, 2000); } } catch {}
  });
}

export function initProfile(root) {
  const d = JSON.parse(root.dataset.profile);
  actions(root, d.k, d.n);
  const pm = $('[data-pmap]', root);
  if (pm) { const io = new IntersectionObserver((es) => { if (es[0].isIntersecting) { io.disconnect(); mountMap(pm, { k: d.k, mini: true }); } }); io.observe(pm); }
}

const SEXC = { F: SERIES[2], M: SERIES[0] };
export async function initClientProfile(root) {
  const k = new URLSearchParams(location.search).get('n') || '';
  const r = k ? await record(k).catch(() => null) : null;
  const body = $('[data-cp-body]', root); const h1 = $('[data-cp-name]', root);
  if (!r) { h1.textContent = '404'; body.innerHTML = `<p class="muted">${esc(fill(U.prof.notFound, { q: k }))}</p>`; return; }
  // full profile exists: go to it (same origin, path only; the slug is checked)
  if (r.pg && /^[a-z0-9-]+$/.test(r.k)) { location.pathname = nameUrl(r.k, 1); return; }
  const name = disp(r); h1.textContent = name; document.title = `${name} — Onomia`;
  const forms = [r.n, ...Object.values(r.L || {}), ...(r.nat || [])].filter((v, i, a) => v && a.indexOf(v) === i).slice(0, 12);
  const P = U.prof;
  body.innerHTML = `
<section class="pblock" style="grid-column:span 12"><ul class="ribbon">${forms.map((f) => `<li><span>${esc(f)}</span></li>`).join('')}</ul>
<div class="pfacts"><div><span>${esc(P.gender)}</span><b>${esc(U.g[r.g] || U.g.u)}</b></div><div><span>${esc(P.origin)}</span><b>${esc(lj(lngs(r).map(langName)) || P.unknown)}</b></div><div><span>${esc(P.script)}</span><b>${esc(lj(scrs(r).map(scriptName)) || P.unknown)}</b></div><div><span>${esc(P.ipa)}</span><b>${r.ipa ? r.ipa.map(([v]) => `<code>/${esc(v)}/</code>`).join(' ') : `<em>${esc(P.unknown)}</em>`}</b></div></div>
<div class="pact"><button type="button" class="btn" data-save>${esc(P.save)}<span></span></button><a class="btn ghost" href="/${C.loc}/compare/?n=${encodeURIComponent(r.k)}" data-compare>${esc(P.compare)}</a><button type="button" class="btn ghost" data-share><span>${esc(P.share)}</span></button></div></section>
<section class="pblock ptime"><h2>${esc(P.time)}</h2><div data-cpcharts></div></section>
${r.b?.c && Object.keys(r.b.c).length ? `<section class="pblock pwhere" style="grid-column:span 12"><h2>${esc(fill(P.where, { name }))}</h2><div class="pmap" data-pmap></div><p class="src">${esc(P.whereSrc)}</p></section>` : ''}
${r.var?.length ? `<section class="pblock prel"><h2>${esc(P.variants)}</h2><div class="chips" data-cpvar></div></section>` : ''}`;
  const sv = $('[data-save]', body); sv.innerHTML = `<span>${esc(store.has(r.k) ? P.saved : P.save)}</span>`;
  actions(body, r.k, name);
  const ch = $('[data-cpcharts]', body);
  const ccs = Object.keys(r.pop || {});
  if (!ccs.length) ch.innerHTML = `<p class="muted">${esc(P.noTime)}</p>`;
  for (const cc of ccs) {
    const m = C.pop[cc]; const f = document.createElement('figure'); f.className = 'pchart'; f.innerHTML = `<figcaption><b>${esc(regionName(cc.toUpperCase()))}</b></figcaption><div class="cbox"></div><p class="src">${esc(fill(P.timeSrc, { src: m.src, y0: m.y0, y1: m.y1 }))}</p>`; ch.append(f);
    const ser = Object.entries(r.pop[cc]).map(([sex, { s }]) => ({ name: U.sex[sex], color: SEXC[sex], pts: s.slice(1).map((v, i) => [s[0] + i, v]) }));
    drawChart($('.cbox', f), ser, { y0: m.y0, y1: m.y1, label: name });
  }
  const pm = $('[data-pmap]', body); if (pm) mountMap(pm, { k: r.k, mini: true });
  const vv = $('[data-cpvar]', body);
  if (vv) { const recs = await Promise.all(r.var.slice(0, 20).map((x) => record(x))); vv.innerHTML = recs.filter(Boolean).map((v) => `<a class="chipl" href="${nameUrl(v.k, v.pg)}">${esc(disp(v))}</a>`).join(''); }
}
