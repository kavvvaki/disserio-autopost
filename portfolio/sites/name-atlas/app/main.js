import { C, U, $, $$, esc, fill, fold, idx, getJSON, searchRows, nameUrl, store, updateSavedCount, speak } from './core.js';
import { initStage } from './stage.js';
import { mountMap } from './map.js';
import { mountGraph } from './graph.js';
import { initProfile, initClientProfile } from './profile.js';
import { initTool } from './tools.js';

// ---- search (header and hero) ----
function initSearch(form) {
  const input = $('input[name=q]', form); const box = $('.sres', form); let rows = [], sel = -1;
  const mode = () => ($('input[name=mode]:checked', form)?.value || 'name');
  const meaningRows = async (q) => {
    const M = await getJSON(C.mean); const I = await idx(); const byK = new Map(I.map((r) => [r[0], r]));
    const words = q.split(/\s+/).filter((w) => w.length > 1);
    return M.filter(([, t]) => { const f = fold(t); return words.every((w) => f.includes(w)); }).map(([k]) => byK.get(k)).filter(Boolean);
  };
  const render = async () => {
    const q = fold(input.value.trim()); if (!q) { box.hidden = true; return; }
    box.hidden = false; box.innerHTML = `<p>${esc(U.search.loading)}</p>`;
    try {
      const m = mode(); const all = m === 'meaning' ? await meaningRows(q) : searchRows(await idx(), q, m);
      rows = all.slice(0, 9); sel = rows.length ? 0 : -1;
      box.innerHTML = rows.length ? rows.map((r, i) => `<a href="${nameUrl(r[0], r[4])}" role="option" aria-selected="${i === sel}"><b>${esc(r[1])}</b>${r[2] ? `<small>${esc(r[2])}</small>` : ''}<em>${esc(U.g[`${r[3]}Short`] || '')}${r[4] ? '' : ` · ${esc(U.search.noIndex)}`}</em></a>`).join('') + (all.length > rows.length ? `<a href="/${C.loc}/discover/?q=${encodeURIComponent(input.value)}&mode=${m}"><small>${esc(U.search.more)} (${all.length})</small></a>` : '')
        : `<p>${esc(fill(U.search.none, { q: input.value }))}</p>`;
    } catch { box.innerHTML = `<p>${esc(U.common.error)}</p>`; }
  };
  input.addEventListener('input', render);
  input.addEventListener('focus', () => { idx().catch(() => {}); if (input.value) render(); });
  $$('input[name=mode]', form).forEach((r) => r.addEventListener('change', () => { input.focus(); render(); }));
  input.addEventListener('keydown', (e) => {
    const as = $$('a', box);
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { if (box.hidden) return; e.preventDefault(); sel = Math.max(0, Math.min(as.length - 1, sel + (e.key === 'ArrowDown' ? 1 : -1))); as.forEach((a, i) => a.setAttribute('aria-selected', i === sel)); }
    else if (e.key === 'Escape') box.hidden = true;
  });
  form.addEventListener('submit', (e) => {
    e.preventDefault(); const as = $$('a', box);
    if (sel >= 0 && as[sel]) { location.href = as[sel].href; return; }
    location.href = `/${C.loc}/discover/?q=${encodeURIComponent(input.value)}&mode=${mode()}`;
  });
  document.addEventListener('click', (e) => { if (!form.contains(e.target)) box.hidden = true; });
}
$$('[data-search]').forEach(initSearch);

// ---- header: burger, language menu closes on outside click ----
const burger = $('[data-burger]');
burger?.addEventListener('click', () => { const n = $('.nav'); const o = n.classList.toggle('open'); $('.top').classList.toggle('mopen', o); burger.setAttribute('aria-expanded', o); });
document.addEventListener('click', (e) => { const d = $('details.lang[open]'); if (d && !d.contains(e.target)) d.open = false; });
updateSavedCount();

// ---- listen buttons anywhere ----
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-say]'); if (!b) return;
  b.classList.add('on'); speak(b.dataset.say, b.dataset.lang, { onend: () => b.classList.remove('on') });
});

// ---- page parts ----
const stage = $('[data-stage]'); if (stage) initStage(stage);
const mm = $('[data-minimap]'); if (mm) mountMap(mm, { k: mm.dataset.minimap, mini: true });
const mg = $('[data-minigraph]'); if (mg) { const io = new IntersectionObserver((es) => { if (es[0].isIntersecting) { io.disconnect(); mountGraph(mg, mg.dataset.minigraph, { mini: true }); } }); io.observe(mg); }
const prof = $('[data-profile]'); if (prof) initProfile(prof);
const cp = $('[data-client-profile]'); if (cp) initClientProfile(cp);
const tool = $('[data-tool]'); if (tool) initTool(tool.dataset.tool, tool);
