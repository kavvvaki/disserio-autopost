// Catalogue: real filters over recorded traits, sorting, two views, URL state.
import { $, $$, C, esc, fill, nf, loadCat, photo, spUrl } from './core.js';
const T = C.T;
export function cardHtml(r, extra = '') {
  const sc = r.spore[0] && C.T && window.__SPORE?.[r.spore[0]];
  const badge = r.lichen && !r.ed ? `<span class="safe s-lichen">${esc(T.lichen)}</span>` : r.ed && r.ed !== 'inedible' ? `<span class="safe s-${r.ed}">${esc(T.edib[r.ed])}</span>` : '';
  return `<li><a class="card" href="${spUrl(r.slug)}"><span class="im"><img class="vt-photo" style="--vt:sp-${r.slug}" src="${photo(r.ph, 'medium')}" alt="${esc(r.name)}" loading="lazy" decoding="async" width="400" height="500">${badge}${sc ? `<span class="sp-dot" style="--c:${sc}" title="${esc(T.spore[r.spore[0]] || '')}"></span>` : ''}</span><span class="tx"><b>${esc(r.name)}</b>${r.named ? `<i>${esc(r.lat)}</i>` : ''}<small>${esc(r.fam)}</small>${extra}</span></a></li>`;
}
export function rowHtml(r) {
  const badge = r.ed ? `<span class="safe s-${r.ed}">${esc(T.edib[r.ed])}</span>` : r.lichen ? `<span class="safe s-lichen">${esc(T.lichen)}</span>` : '';
  return `<li><a href="${spUrl(r.slug)}"><img src="${photo(r.ph, 'square')}" alt="" loading="lazy" width="56" height="56"><span><b>${esc(r.name)}</b>${r.named ? `<i>${esc(r.lat)}</i>` : ''}</span><span class="fam">${esc(r.fam)}</span>${badge}</a></li>`;
}
const KEYS = ['ed', 'hym', 'cap', 'stipe', 'spore', 'eco'];
export function initCatalogue() {
  const box = $('[data-cat]'); if (!box) return;
  const form = $('[data-filters]', box), res = $('[data-results]', box), count = $('[data-count]', box), more = $('[data-more]', box), empty = $('[data-empty]', box), active = $('[data-active]', box), sort = $('[data-sort]', box);
  const preset = JSON.parse(box.dataset.cat || '{}'); let view = 'grid', shown = 48, list = [], D = null; const month = new Date().getMonth();
  // URL → form
  const P = new URLSearchParams(location.search);
  for (const k of KEYS) for (const v of (P.get(k) || '').split(',').filter(Boolean)) { const i = $(`input[name="${k}"][value="${CSS.escape(v)}"]`, form); if (i) i.checked = true; }
  if (P.get('g') != null) { const i = $(`input[name="g"][value="${CSS.escape(P.get('g'))}"]`, form); if (i) i.checked = true; }
  if (P.get('fam')) form.fam.value = P.get('fam'); if (P.get('now')) form.now.checked = true;
  if (P.get('sort')) sort.value = P.get('sort'); if (P.get('view') === 'list') view = 'list';
  const q = (P.get('q') || '').trim().toLowerCase();
  const state = () => { const s = {}; for (const k of KEYS) s[k] = $$(`input[name="${k}"]:checked`, form).map((i) => i.value); s.g = $('input[name="g"]:checked', form)?.value || ''; s.fam = form.fam.value; s.now = form.now.checked; return s; };
  const apply = (push = true) => {
    const s = state(); const R = D.rows;
    list = R.filter((r) => {
      if (s.g === 'l' && !r.lichen) return false; if (s.g === 'f' && r.lichen) return false;
      if (s.ed.length && !s.ed.includes(r.ed)) return false;
      for (const k of ['hym', 'cap', 'stipe', 'spore', 'eco']) if (s[k].length && !r[k].some((v) => s[k].includes(v))) return false;
      if (s.fam && r.fam !== s.fam) return false;
      if (s.now && !(r.share && r.share[month] >= 12)) return false;
      if (q && !(r.name.toLowerCase().includes(q) || r.lat.toLowerCase().includes(q))) return false;
      return true;
    });
    const so = sort.value; const coll = new Intl.Collator(C.loc);
    if (so === 'az') list.sort((a, b) => coll.compare(a.name, b.name)); else if (so === 'lat') list.sort((a, b) => a.lat.localeCompare(b.lat)); else if (so === 'now') list.sort((a, b) => (b.share?.[month] || 0) - (a.share?.[month] || 0) || b.obs - a.obs); else list.sort((a, b) => b.obs - a.obs);
    count.textContent = fill(C.found, { n: nf(list.length) });
    const fc = $('[data-f-close]', form); if (fc) fc.textContent = fill(fc.dataset.tpl, { n: nf(list.length) });
    // chips of active filters
    const chips = [];
    for (const k of KEYS) for (const v of s[k]) chips.push([k, v, k === 'ed' ? T.edib[v] : (T[k] || {})[v] || v]);
    if (s.fam) chips.push(['fam', s.fam, s.fam]);
    active.innerHTML = chips.map(([k, v, t]) => `<button type="button" data-rm="${k}" data-v="${esc(v)}" aria-label="${esc(fill(C.remove, { f: t }))}">${esc(t)} ×</button>`).join('');
    render();
    if (push) { const u = new URLSearchParams(); for (const k of KEYS) if (s[k].length && JSON.stringify(s[k]) !== JSON.stringify(preset[k] || [])) u.set(k, s[k].join(',')); if (s.g && s.g !== (preset.g || '')) u.set('g', s.g); if (s.fam && s.fam !== preset.fam) u.set('fam', s.fam); if (s.now) u.set('now', '1'); if (so !== 'obs') u.set('sort', so); if (view === 'list') u.set('view', 'list'); if (q) u.set('q', q); history.replaceState(null, '', `${location.pathname}${u.toString() ? `?${u}` : ''}`); }
  };
  const render = () => {
    const part = list.slice(0, shown);
    res.innerHTML = view === 'grid' ? `<ul class="cards">${part.map((r) => cardHtml(r)).join('')}</ul>` : `<ul class="rows">${part.map(rowHtml).join('')}</ul>`;
    empty.hidden = list.length > 0; more.hidden = list.length <= shown;
    $$('[data-view]', box).forEach((b) => b.setAttribute('aria-pressed', b.dataset.view === view));
  };
  loadCat().then((d) => { D = d; window.__SPORE = d.spore; apply(false); });
  form.addEventListener('change', () => { shown = 48; apply(); });
  form.addEventListener('reset', () => setTimeout(() => { for (const k of KEYS) for (const v of preset[k] || []) { const i = $(`input[name="${k}"][value="${CSS.escape(v)}"]`, form); if (i) i.checked = true; } if (preset.fam) form.fam.value = preset.fam; if (preset.g) $(`input[name="g"][value="${preset.g}"]`, form).checked = true; shown = 48; apply(); }));
  sort.addEventListener('change', () => apply());
  more.addEventListener('click', () => { shown += 48; render(); });
  box.addEventListener('click', (e) => {
    const v = e.target.closest('[data-view]'); if (v) { view = v.dataset.view; render(); apply(); return; }
    const rm = e.target.closest('[data-rm]'); if (rm) { if (rm.dataset.rm === 'fam') form.fam.value = ''; else { const i = $(`input[name="${rm.dataset.rm}"][value="${CSS.escape(rm.dataset.v)}"]`, form); if (i) i.checked = false; } shown = 48; apply(); return; }
    if (e.target.closest('[data-f-open]')) { form.classList.add('open'); $('[data-scrim]', box).classList.add('on'); }
    if (e.target.closest('[data-f-close]') || e.target.closest('[data-scrim]')) { form.classList.remove('open'); $('[data-scrim]', box).classList.remove('on'); }
  });
}
