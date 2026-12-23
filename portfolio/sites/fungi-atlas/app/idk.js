// MycoID: ranks candidates by the features the person picked. Unknown traits never remove a species; conflicts lower it.
import { $, $$, C, esc, fill, nf, loadCat, photo, spUrl, DANGER } from './core.js';
import { silhouette } from '../shared/sil.mjs';
import { store } from './tools.js';
const F = ['hym', 'cap', 'stipe', 'spore', 'eco'];
const short = (v) => v.replace(/-mushroom-cap$|-stipe$/, '');
export function initIdk() {
  const box = $('[data-idk]'); if (!box) return; const L = C.idk; const T = C.T;
  const sel = Object.fromEntries(F.map((f) => [f, null])); let D = null, shown = 12, userPhoto = null;
  const resEl = $('[data-idk-res]', box), none = $('[data-idk-none]', box), cnt = $('[data-idk-count]', box), more = $('[data-idk-more]', box), sil = $('[data-idk-sil]', box);
  // restore from hash
  for (const [k, v] of new URLSearchParams(location.hash.slice(1))) if (F.includes(k)) sel[k] = v;
  const sync = () => {
    $$('.opt', box).forEach((b) => b.setAttribute('aria-pressed', sel[b.dataset.f] === b.dataset.v));
    const t = { hym: sel.hym, cap: sel.cap ? `${sel.cap}` : null, stipe: sel.stipe };
    sil.style.opacity = '0.25'; setTimeout(() => { sil.innerHTML = silhouette(t, { size: 260 }); sil.style.opacity = '1'; }, 120);
    const h = new URLSearchParams(); for (const f of F) if (sel[f]) h.set(f, sel[f]); history.replaceState(null, '', `${location.pathname}${location.search}${h.toString() ? `#${h}` : ''}`);
    rank();
  };
  sil.style.transition = 'opacity .18s';
  const termOf = (f, v) => (f === 'cap' || f === 'stipe' ? T[f][short(v)] : T[f][v]) || v;
  function rank() {
    if (!D) return; const picked = F.filter((f) => sel[f]);
    if (!picked.length) { resEl.innerHTML = ''; none.hidden = false; cnt.textContent = ''; more.hidden = true; return; }
    none.hidden = true;
    const dangerByGen = new Map(); for (const r of D.rows) if (DANGER.has(r.ed)) { if (!dangerByGen.has(r.gen)) dangerByGen.set(r.gen, r); }
    const scored = D.rows.map((r) => {
      const why = picked.map((f) => { const want = f === 'cap' || f === 'stipe' ? short(sel[f]) : sel[f]; const have = r[f]; return [f, !have.length ? 'unk' : have.includes(want) ? 'ok' : 'no']; });
      const m = why.filter((w) => w[1] === 'ok').length, c = why.filter((w) => w[1] === 'no').length;
      return { r, why, m, c, s: m * 2 - c * 3 + Math.log10(r.obs + 1) * 0.15 };
    }).filter((x) => x.m > 0 && x.m > x.c).sort((a, b) => b.s - a.s);
    cnt.textContent = `(${nf(scored.length)})`;
    resEl.innerHTML = scored.slice(0, shown).map(({ r, why, m }) => {
      const dbl = !DANGER.has(r.ed) && dangerByGen.get(r.gen); const dl = dbl && dbl.slug !== r.slug;
      return `<li${DANGER.has(r.ed) ? ' style="box-shadow:inset 0 0 0 2px var(--coral)"' : ''}><div style="display:grid;gap:6px">${userPhoto ? `<img src="${userPhoto}" alt="" style="width:110px;height:52px;object-fit:cover;border-radius:8px">` : ''}<a href="${spUrl(r.slug)}"><img src="${photo(r.ph, 'small')}" alt="${esc(r.name)}" loading="lazy" style="${userPhoto ? 'height:52px' : ''}"></a></div>
<div><a href="${spUrl(r.slug)}" style="text-decoration:none"><b style="font-family:var(--h);font-size:17px">${esc(r.name)}</b></a>${r.named ? ` <i class="lat mono" style="font-size:12.5px">${esc(r.lat)}</i>` : ''}
<div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-top:4px">${r.ed ? `<span class="safe s-${r.ed}">${esc(T.edib[r.ed])}</span>` : ''}<span class="score">${esc(fill(L.score, { m, n: why.length }))}</span></div>
<div class="why">${why.map(([f, st]) => `<span class="${st === 'ok' ? '' : st === 'no' ? 'no' : 'unk'}" title="${esc(st === 'ok' ? L.match : st === 'no' ? L.conflict : L.unknown)}">${esc(T.facets[f])}: ${esc(st === 'unk' ? L.unknown : r[f].map((v) => termOf(f, v)).join(', '))}</span>`).join('')}</div>
${dl ? `<p class="src" style="color:#8e1f1f">⚠ <a href="${spUrl(dbl.slug)}">${esc(dbl.name)}</a> — ${esc(T.edib[dbl.ed])}</p>` : ''}
<button class="btn ghost small" type="button" data-cmp-add="${r.slug}" style="margin-top:6px">${esc(L.cmp)}</button></div></li>`;
    }).join('');
    const rest = scored.length - shown; more.hidden = rest <= 0; if (rest > 0) more.textContent = fill(L.more, { n: nf(Math.min(12, rest)) });
  }
  box.addEventListener('click', (e) => {
    const o = e.target.closest('.opt'); if (o) { sel[o.dataset.f] = sel[o.dataset.f] === o.dataset.v ? null : o.dataset.v; shown = 12; sync(); return; }
    const sk = e.target.closest('[data-skip]'); if (sk) { sel[sk.dataset.skip] = null; sync(); return; }
    if (e.target.closest('[data-idk-reset]')) { for (const f of F) sel[f] = null; shown = 12; sync(); return; }
    if (e.target.closest('[data-idk-more]')) { shown += 12; rank(); return; }
    const c = e.target.closest('[data-cmp-add]'); if (c) { store.cmpAdd(c.dataset.cmpAdd); location.href = `/${C.loc}/compare/`; }
  });
  const ph = $('[data-idk-photo]', box), fig = $('[data-idk-ph]', box);
  ph.addEventListener('change', () => { const f = ph.files[0]; if (!f) return; if (userPhoto) URL.revokeObjectURL(userPhoto); userPhoto = URL.createObjectURL(f); $('img', fig).src = userPhoto; fig.hidden = false; rank(); });
  $('[data-idk-ph-clear]', box).addEventListener('click', () => { if (userPhoto) URL.revokeObjectURL(userPhoto); userPhoto = null; fig.hidden = true; ph.value = ''; rank(); });
  loadCat().then((d) => { D = d; sync(); });
}
