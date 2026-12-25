import { initTheme } from '../../../tools/theme.mjs';
import { C, U, uiReady, $, $$, esc, fill, fold, nf, getJSON, facets, geo, findNames, displays, minQ, record, nameUrl, store, updateSavedCount, speak, langName, regionName, scriptName } from './core.js';
import { mountMap } from './map.js';
import { mountGraph } from './graph.js';
import { initProfile, initClientProfile } from './profile.js';
import { initTool } from './tools.js';
initTheme('ono.theme', { dark: '#12151D', light: '#FFFFFF' });

// ---- search: by any spelling (sharded index), by meaning (Wikipedia leads), by language or country (facets) ----
const isF = (g, want) => !want || g === want || (want === 'f' && g === 'fm') || (want === 'm' && g === 'mf') || (want === 'u' && g.length === 2);
export async function runSearch(q, mode, limit = 9) {
  const v = q.trim(); if (!v) return { rows: [], total: 0 };
  let base;
  if (mode === 'meaning') {
    const M = await getJSON(C.mean); const words = fold(v).split(/\s+/).filter((w) => w.length > 1);
    const keys = M.filter(([, t]) => { const f = fold(t); return words.every((w) => f.includes(w)); }).map(([k]) => k);
    const F = new Map((await facets()).map((f) => [f[0], f]));
    base = keys.map((k) => F.get(k)).filter(Boolean).map((f) => [f[0], f[7] || f[0], f[6], f[1], f[5], f[7] || f[0]]);
  } else if (mode === 'language' || mode === 'country') {
    const F = await facets(); const qf = fold(v);
    const codes = new Set(F.flatMap((f) => (mode === 'language' ? f[2].split(' ') : [f[4]])).filter(Boolean));
    const hit = new Set([...codes].filter((c) => fold(mode === 'language' ? langName(c) : regionName(c)).startsWith(qf) || fold(c) === qf));
    base = F.filter((f) => (mode === 'language' ? f[2].split(' ').some((c) => hit.has(c)) : hit.has(f[4]))).sort((a, b) => b[6] - a[6] || b[5] - a[5]).map((f) => [f[0], f[7] || f[0], f[6], f[1], f[5], f[7] || f[0]]);
  } else base = await findNames(v, Math.max(limit, 200));
  const rows = base.slice(0, limit); const D = await displays(rows.map((r) => r[0]));
  return { rows: rows.map((r) => ({ k: r[0], d: D.get(r[0]) || (mode === 'name' || !mode ? r[1] : cap1(r[5])), lat: cap1(r[5]), pg: r[2], g: r[3] })), total: base.length };
}
const cap1 = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);
const searchUrl = (q, m) => `/${C.loc}/search/?q=${encodeURIComponent(q)}${m && m !== 'name' ? `&mode=${m}` : ''}`;
function rowHtml(r, i, sel) {
  return `<a href="${nameUrl(r.k, r.pg)}" role="option" id="opt-${i}" aria-selected="${i === sel}"><b>${esc(r.d)}</b>${r.lat && r.lat !== r.d ? `<small>${esc(r.lat)}</small>` : ''}<em>${esc(U.g[`${r.g}Short`] || '')}${r.pg ? '' : ` · ${esc(U.v3.search.brief)}`}</em></a>`;
}
function initSearch(form) {
  const input = $('input[name=q]', form); const box = $('.sres', form); let sel = -1, seq = 0;
  const mode = () => ($('input[name=mode]:checked', form)?.value || 'name');
  const render = async () => {
    const v = input.value.trim(); const my = ++seq; if (!v) { box.hidden = true; input.setAttribute('aria-expanded', 'false'); return; }
    box.hidden = false; input.setAttribute('aria-expanded', 'true');
    if (mode() === 'name' && v.length < minQ(v)) { box.innerHTML = `<p>${esc(U.v3.search.empty)}</p>`; return; }
    box.innerHTML = `<p>${esc(U.search.loading)}</p>`;
    try {
      const { rows, total } = await runSearch(v, mode()); if (my !== seq) return;
      sel = rows.length ? 0 : -1;
      box.innerHTML = rows.length ? rows.map((r, i) => rowHtml(r, i, sel)).join('') + (total > rows.length ? `<a class="all" href="${searchUrl(v, mode())}"><small>${esc(U.search.more)} · ${nf.format(total)}</small></a>` : '') : `<p>${esc(fill(U.v3.search.none, { q: v }))}</p>`;
    } catch { if (my === seq) box.innerHTML = `<p>${esc(U.common.error)}</p>`; }
  };
  let t = 0; input.addEventListener('input', () => { clearTimeout(t); t = setTimeout(render, 90); });
  input.addEventListener('focus', () => { if (input.value) render(); });
  $$('input[name=mode]', form).forEach((r) => r.addEventListener('change', () => { input.focus(); render(); }));
  input.addEventListener('keydown', (e) => {
    const as = $$('a', box);
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { if (box.hidden || !as.length) return; e.preventDefault(); sel = Math.max(0, Math.min(as.length - 1, sel + (e.key === 'ArrowDown' ? 1 : -1))); as.forEach((a, i) => a.setAttribute('aria-selected', i === sel)); }
    else if (e.key === 'Escape') box.hidden = true;
  });
  form.addEventListener('submit', (e) => {
    e.preventDefault(); const as = $$('a', box); const v = input.value.trim(); if (!v) { input.focus(); return; }
    if (sel >= 0 && as[sel] && !box.hidden) { location.href = as[sel].href; return; }
    location.href = searchUrl(v, mode());
  });
  document.addEventListener('click', (e) => { if (!form.contains(e.target)) box.hidden = true; });
}
const boot1 = () => $$('[data-search]').forEach(initSearch);

// ---- search results page ----
async function searchPage(el) {
  const p = new URLSearchParams(location.search); const q = p.get('q') || ''; const m = p.get('mode') || 'name';
  $$('[data-search]').forEach((form) => { $('input[name=q]', form).value = q; const r = $(`input[name=mode][value="${m}"]`, form); if (r) r.checked = true; });
  const list = $('[data-sq-list]', el), count = $('[data-sq-count]', el);
  if (!q) { count.textContent = U.v3.search.empty; return; }
  $('[data-sq-title]').textContent = `${U.v3.search.h1}: «${q}»`; document.title = `${q} — Onomia`;
  count.textContent = U.common.loading;
  try {
    const { rows, total } = await runSearch(q, m, 200);
    count.textContent = total ? fill(U.v3.search.count, { n: nf.format(total) }) : fill(U.v3.search.none, { q });
    list.innerHTML = rows.map((r) => `<li><a href="${nameUrl(r.k, r.pg)}"><b>${esc(r.d)}</b>${r.lat && r.lat !== r.d ? `<span class="lat">${esc(r.lat)}</span>` : ''}<span class="g g-${r.g}">${esc(U.g[`${r.g}Short`] || '')}</span><em>${esc(r.pg ? U.v3.search.full : U.v3.search.brief)}</em></a></li>`).join('');
  } catch { count.textContent = U.common.error; }
}

// ---- header ----
const boot1b = () => {
const burger = $('[data-burger]');
burger?.addEventListener('click', () => { const n = $('.nav'); const o = n.classList.toggle('open'); $('.hd').classList.toggle('mopen', o); burger.setAttribute('aria-expanded', o); });
document.addEventListener('click', (e) => { const d = $('details.lang[open]'); if (d && !d.contains(e.target)) d.open = false; });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { const d = $('details.lang[open]'); if (d) d.open = false; } });
updateSavedCount();
};

// ---- sound: Commons recordings and the device voice (labelled as generated) ----
let audio = null, playing = null;
document.addEventListener('click', (e) => {
  const a = e.target.closest('[data-audio]');
  if (a) {
    if (playing === a) { audio?.pause(); a.classList.remove('on'); playing = null; return; }
    audio?.pause(); playing?.classList.remove('on');
    audio = new Audio(a.dataset.audio); playing = a; a.classList.add('on');
    const done = () => { a.classList.remove('on'); if (playing === a) playing = null; };
    audio.addEventListener('ended', done); audio.addEventListener('error', () => { done(); a.disabled = true; a.title = U.common.error; });
    audio.play().catch(done); return;
  }
  const b = e.target.closest('[data-say]'); if (!b) return;
  b.classList.add('on'); speak(b.dataset.say, b.dataset.lang, { onend: () => b.classList.remove('on') });
});

// ---- name of the day: the page was built on one day; the reader may be on another ----
const todayIndex = () => { const d = new Date(); return Math.floor(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) / 86400000) % C.ndays; };
function paintLiving(svg, r) {
  const bc = r.b?.c || {}; const regs = Object.keys(r.pop || {}).map((cc) => C.regIso[cc]); const max = Math.max(1, ...Object.values(bc));
  for (const p of $$('path[data-iso]', svg)) {
    const iso = p.dataset.iso; const n = bc[iso] || 0; const t = n ? Math.log1p(n) / Math.log1p(max) : 0;
    p.style.fill = n ? (t > 0.75 ? 'var(--m5)' : t > 0.55 ? 'var(--m4)' : t > 0.35 ? 'var(--m3)' : t > 0.15 ? 'var(--m2)' : 'var(--m1)') : regs.includes(iso) ? 'var(--m1)' : '';
    const tl = $('title', p); if (tl) tl.textContent = `${regionName(iso)}${n ? `: ${nf.format(n)}` : ''}`;
  }
  const g = $('.labels', svg); if (!g) return;
  const seen = []; let html = '';
  const ranked = Object.entries(bc).sort((a, b) => b[1] - a[1]).map(([iso]) => iso).concat(regs);
  for (const iso of ranked) {
    const p = $(`path[data-iso="${iso}"]`, svg); const l = C.cl[iso]; if (!p || !l) continue;
    const v = l === 'en' ? r.n : r.L?.[l]; if (!v) continue;
    const bb = p.getBBox(); const x = bb.x + bb.width / 2, y = bb.y + bb.height / 2;
    if (seen.some(([a, b]) => Math.abs(a - x) < 64 && Math.abs(b - y) < 20)) continue;
    seen.push([x, y]); html += `<text x="${x.toFixed(0)}" y="${y.toFixed(0)}" lang="${l}">${esc(v)}</text>`; if (seen.length >= 22) break;
  }
  g.innerHTML = html;
}
async function dayUpdate() {
  const hosts = $$('[data-living], [data-today-page]'); if (!hosts.length) return;
  const i = todayIndex(); const chunk = await getJSON(`${C.day}${Math.floor(i / 100)}.json?v=${C.sv}`).catch(() => null); const d = chunk?.[i]; if (!d) return;
  const [k, name, lead] = d;
  const cur = $('[data-living]')?.dataset.living; if (cur === k && !$('[data-today-page]')) return;
  const r = await record(k).catch(() => null); if (!r) return;
  const url = nameUrl(k, r.pg);
  $$('[data-day-name]').forEach((a) => { a.textContent = name; a.href = url; });
  $$('.day .more').forEach((a) => { a.href = url; }); $$('.day .dhead').forEach((h) => { h.textContent = fill(U.v3.home.aboutDay, { name }); });
  $$('[data-day-lead]').forEach((p) => { p.textContent = p.closest('.livside') ? fill(U.v3.home.mapLead, { name }) : (lead || U.prof.noMeaning); });
  const dayTxt = $('.day .txt'); if (dayTxt) { dayTxt.textContent = lead || U.prof.noMeaning; dayTxt.classList.toggle('muted', !lead); const src = dayTxt.nextElementSibling; if (src?.classList.contains('src')) src.hidden = !lead; }
  const fs = $('[data-day-forms]');
  if (fs) {
    const seen = new Set(); const out = [];
    for (const [l, v] of [['en', r.n], ...Object.entries(r.L || {})]) { if (!v || seen.has(v)) continue; seen.add(v); out.push([v, l]); if (out.length >= 8) break; }
    fs.innerHTML = out.map(([v, l]) => `<li><b lang="${l}">${esc(v)}</b><span>${esc(langName(l))}</span></li>`).join('');
  }
  $$('[data-day-map]').forEach((a) => { a.href = `/${C.loc}/map/?n=${encodeURIComponent(k)}`; });
  $$('[data-living] .lmap').forEach((svg) => paintLiving(svg, r)); $$('[data-day-lmap]').forEach((el) => { el.dataset.lmap = k; if (el.firstChild) drawSlot(el); });
  $$('[data-living]').forEach((s) => { s.dataset.living = k; });
}
const boot2 = () => {
dayUpdate();
$$('time[data-today]').forEach((t) => { const d = new Date(); t.dateTime = d.toISOString().slice(0, 10); try { t.textContent = d.toLocaleDateString(C.loc, { day: 'numeric', month: 'long' }); } catch { t.textContent = t.dateTime; } });

// ---- maps drawn in the browser (the outline loads once and is cached) ----
};
const mapIO = 'IntersectionObserver' in window ? new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) { mapIO.unobserve(e.target); drawSlot(e.target); } }, { rootMargin: '300px' }) : null;
async function drawSlot(el) {
  const G = await geo().catch(() => null); if (!G) return;
  el.innerHTML = `<svg class="lmap" viewBox="0 0 ${G.w} ${G.h}"><g class="lands">${Object.entries(G.c).map(([iso, c]) => `<path d="${c.d}" data-iso="${iso}"><title>${esc(regionName(iso))}</title></path>`).join('')}</g><g class="labels"></g></svg>`;
  const svg = $('svg', el);
  if (el.dataset.lmapIso) { const p = $(`path[data-iso="${el.dataset.lmapIso}"]`, svg); if (p) p.style.fill = 'var(--m4)'; return; }
  const r = await record(el.dataset.lmap).catch(() => null); if (r) paintLiving(svg, r);
}
const boot2b = () => $$('[data-lmap], [data-lmap-iso]').forEach((el) => drawSlot(el));

// ---- living map: hover names a country, click opens it ----
document.addEventListener('click', (e) => { const p = e.target.closest('.lmap path[data-iso]'); if (p && p.style.fill && !p.closest('[data-lmap-iso]')) location.href = `/${C.loc}/country/${p.dataset.iso.toLowerCase()}/`; });

// ---- letter pages: every name on the letter, not only those with an article ----
const boot3 = () => {
$$('[data-letter]').forEach((box) => {
  const btn = $('[data-load-letter]', box), list = $('[data-letter-list]', box);
  btn.addEventListener('click', async () => {
    btn.disabled = true; btn.textContent = U.v3.letters.loading;
    try {
      const rows = await getJSON(`${C.ix}${box.dataset.letter}.json?v=${C.sv}`);
      list.innerHTML = rows.map(([k, d, g]) => `<li><a href="${nameUrl(k, 0)}"><b>${esc(d)}</b><span class="g g-${g}">${esc(U.g[`${g}Short`] || '')}</span></a></li>`).join('');
      btn.remove();
    } catch { btn.disabled = false; btn.textContent = U.common.retry; }
  });
});

// ---- page parts ----
const prof = $('[data-profile]'); if (prof) initProfile(prof);
const cp = $('[data-client-profile]'); if (cp) initClientProfile(cp);
const tool = $('[data-tool]'); if (tool) { if (tool.dataset.tool === 'search') searchPage(tool); else initTool(tool.dataset.tool, tool); }
};
uiReady.then(() => { boot1(); boot1b(); boot2(); boot2b(); boot3(); });
export { mountMap, mountGraph, scriptName };
