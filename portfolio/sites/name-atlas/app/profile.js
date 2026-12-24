// Profile pages: actions (save, compare, share), the bearers map, and the client-rendered short profile.
import { $, $$, lj, lngs, scrs, esc, fill, U, C, nf, record, store, disp, langName, scriptName, regionName, nameUrl, SERIES } from './core.js';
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
  // table of contents: mark the section in view
  const toc = $$('.toc a', root); if (!toc.length || !('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) toc.forEach((a) => a.toggleAttribute('aria-current', a.hash === `#${e.target.id}`)); }, { rootMargin: '-30% 0px -60% 0px' });
  toc.forEach((a) => { const s = document.getElementById(a.hash.slice(1)); if (s) io.observe(s); });
}

const SCR = [['Cyrl', /\p{Script=Cyrillic}/u], ['Grek', /\p{Script=Greek}/u], ['Hebr', /\p{Script=Hebrew}/u], ['Arab', /\p{Script=Arabic}/u], ['Deva', /\p{Script=Devanagari}/u], ['Beng', /\p{Script=Bengali}/u], ['Thai', /\p{Script=Thai}/u], ['Hang', /\p{Script=Hangul}/u], ['Jpan', /[\p{Script=Hiragana}\p{Script=Katakana}]/u], ['Hani', /\p{Script=Han}/u], ['Geor', /\p{Script=Georgian}/u], ['Armn', /\p{Script=Armenian}/u], ['Latn', /\p{Script=Latin}/u]];
const scriptOf = (v) => (SCR.find(([, re]) => re.test(v)) || ['Zyyy'])[0];
const SEXC = { F: SERIES[2], M: SERIES[0] };
// Names with no full article: a short entry built in the browser from the same record shard.
export async function initClientProfile(root) {
  const k = new URLSearchParams(location.search).get('n') || '';
  const r = /^[a-z0-9-]{1,80}$/.test(k) ? await record(k).catch(() => null) : null;
  const body = $('[data-cp-body]', root); const h1 = $('[data-cp-name]', root); const note = $('[data-cp-note]', root);
  if (!r) { h1.textContent = U.prof.notFound ? '—' : '404'; body.innerHTML = `<p class="muted">${esc(fill(U.prof.notFound, { q: k }))}</p>`; return; }
  if (r.pg && /^[a-z0-9-]+$/.test(r.k)) { location.pathname = nameUrl(r.k, 1); return; }
  const name = disp(r); h1.textContent = name; document.title = `${name} — Onomia`;
  const P = U.prof; const V = U.v3.prof;
  note.textContent = r.src === 'stat' ? V.statOnly : P.clientNote;
  const sp = []; const seen = new Set();
  for (const [l, v0] of [[null, r.n], ...Object.entries(r.L || {}).map(([l, v]) => [l, v]), ...(r.nat || []).map((v) => [null, v]), ...(r.A || []).map((v) => [null, v])]) { if (!v0) continue; const v = v0.normalize('NFC'); if (seen.has(v)) { const x = sp.find((y) => y.v === v); if (l && x) x.ls.push(l); continue; } seen.add(v); sp.push({ v, ls: l ? [l] : [] }); }
  const ccs = Object.keys(r.pop || {});
  const bc = Object.entries(r.b?.c || {}).sort((a, b) => b[1] - a[1]); const bmax = bc[0]?.[1] || 1;
  body.className = 'wrap pgrid';
  body.innerHTML = `<div class="pmain">
<dl class="pfacts inline"><div><dt>${esc(P.gender)}</dt><dd>${esc(U.g[r.g] || U.g.u)}</dd></div><div><dt>${esc(P.origin)}</dt><dd>${esc(lj(lngs(r).slice(0, 4).map(langName)) || P.unknown)}</dd></div><div><dt>${esc(P.script)}</dt><dd>${esc(lj(scrs(r).filter((c) => /^[A-Z][a-z]{3}$/.test(c)).map(scriptName)) || P.unknown)}</dd></div>${r.ipa ? `<div><dt>${esc(P.ipa)}</dt><dd>${r.ipa.slice(0, 2).map(([v]) => `<code>/${esc(v)}/</code>`).join(' ')}</dd></div>` : ''}</dl>
<div class="pact"><button type="button" class="btn" data-save><span>${esc(P.save)}</span></button><a class="btn ghost" href="/${C.loc}/compare/?n=${encodeURIComponent(r.k)}" data-compare><span>${esc(P.compare)}</span></a><button type="button" class="btn ghost" data-share><span>${esc(P.share)}</span></button></div>
<section class="pblock"><h2>${esc(V.spellings)}</h2><table class="spt"><tbody>${sp.slice(0, 20).map((s) => `<tr><th>${esc(s.v)}</th><td>${esc(scriptName(scriptOf(s.v)))}</td><td>${esc(s.ls.slice(0, 6).map(langName).join(', ') || '—')}</td></tr>`).join('')}</tbody></table></section>
<section class="pblock ptime"><h2>${esc(P.time)}</h2><div data-cpcharts></div></section>
${bc.length ? `<section class="pblock pwhere"><h2>${esc(fill(P.where, { name }))}</h2><ol class="bars">${bc.slice(0, 10).map(([iso, n]) => `<li><span>${esc(regionName(iso))}</span><i style="--w:${Math.max(2, Math.round((n / bmax) * 100))}%"></i><b>${nf.format(n)}</b></li>`).join('')}</ol><p class="src">${esc(P.whereSrc)}</p></section>` : ''}
${r.var?.length ? `<section class="pblock"><h2>${esc(P.variants)}</h2><div class="chips" data-cpvar></div></section>` : ''}
</div><aside class="pside"><section class="psrc"><b>${esc(P.sources)}</b><ul>${(r.q || []).slice(0, 4).map((q) => `<li><a href="https://www.wikidata.org/wiki/${esc(q)}" rel="noopener">Wikidata ${esc(q)}</a></li>`).join('')}${ccs.map((cc) => `<li><a href="${esc(C.pop[cc].url)}" rel="noopener">${esc(C.pop[cc].src)}</a></li>`).join('')}</ul><a class="report" href="mailto:info@soavtor.org?subject=${encodeURIComponent(`Onomia: ${r.n} (${r.k})`)}">${esc(V.report)}</a></section></aside>`;
  actions(body, r.k, name);
  const ch = $('[data-cpcharts]', body);
  if (!ccs.length) ch.innerHTML = `<p class="muted">${esc(V.noTime)}</p>`;
  for (const cc of ccs) {
    const m = C.pop[cc]; const f = document.createElement('figure'); f.className = 'pchart'; f.innerHTML = `<figcaption><b>${esc(m.label)}</b></figcaption><div class="cbox"></div><p class="src">${esc(fill(P.timeSrc, { src: m.src, y0: m.y0, y1: m.y1 }))}</p>`; ch.append(f);
    const ser = Object.entries(r.pop[cc]).map(([sex, { s }]) => ({ name: U.sex[sex], color: SEXC[sex], pts: s.slice(1).map((v, i) => [s[0] + i, v]) }));
    drawChart($('.cbox', f), ser, { y0: m.y0, y1: m.y1, label: name });
  }
  const vv = $('[data-cpvar]', body);
  if (vv) { const recs = await Promise.all(r.var.slice(0, 20).map((x) => record(x).catch(() => null))); vv.innerHTML = recs.filter(Boolean).map((v) => `<a class="chipl" href="${nameUrl(v.k, v.pg)}">${esc(disp(v))}</a>`).join(''); }
}
