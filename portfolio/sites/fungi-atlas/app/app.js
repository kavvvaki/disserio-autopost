// Mycora client: search, menu, and the tools of each page. Everything runs in the browser; nothing is sent anywhere
// except read-only requests to GBIF (maps, season radar) and iNaturalist open-data photos.
import { $, $$, C, esc, fill, nf, loadCat, reduce } from './core.js';
import { initTheme } from '../../../tools/theme.mjs';
import { initMycelium } from './mycelium.js';
import { initCatalogue } from './catalogue.js';
import { initIdk } from './idk.js';
import { initMaps } from './map.js';
import { initHome } from './home.js';
import { initSporeLab, initCompare, initJournal, initRadar, initAnatomy, initSpecies, store } from './tools.js';

initTheme('myc.theme', { light: '#F1F5ED', dark: '#0F1C18' });

// ---------- menu ----------
const top = $('[data-top]'); const mb = $('[data-menu]');
mb?.addEventListener('click', () => { const o = top.classList.toggle('open'); mb.setAttribute('aria-expanded', o); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && top?.classList.contains('open')) { top.classList.remove('open'); mb.setAttribute('aria-expanded', 'false'); mb.focus(); } });
document.addEventListener('click', (e) => { const d = $('.lang[open]'); if (d && !d.contains(e.target)) d.open = false; });

// ---------- search ----------
let idx = null;
const norm = (s) => String(s).toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '');
const loadIdx = () => idx || (idx = fetch(C.index).then((r) => r.json()).then((d) => d.map((r) => ({ s: r[0], o: r[1], img: r[2], lat: r[3], n: r.slice(3), k: r.slice(3).map(norm) }))));
export async function searchIdx(q, max = 8) {
  const list = await loadIdx(); q = norm(q.trim()); if (q.length < 2) return [];
  const hits = []; for (const r of list) { let b = 9, hit = null; r.k.forEach((k, i) => { const p = k.startsWith(q) ? 0 : k.includes(' ' + q) ? 1 : k.includes(q) ? 2 : 9; if (p < b) { b = p; hit = r.n[i]; } }); if (b < 9) hits.push([b, -r.o, r, hit]); }
  return hits.sort((a, b) => a[0] - b[0] || a[1] - b[1]).slice(0, max).map(([, , r, hit]) => ({ ...r, hit }));
}
$$('[data-find]').forEach((form) => {
  const input = $('input', form), out = $('.find-res', form); let sel = -1; let res = [];
  const pickMode = form.hasAttribute('data-cmp-find');
  input.addEventListener('focus', loadIdx, { once: true });
  input.addEventListener('input', async () => {
    res = await searchIdx(input.value); sel = -1;
    if (input.value.trim().length < 2) { out.classList.remove('open'); return; }
    out.innerHTML = res.length ? res.map((r, i) => `<li><a href="/${C.loc}/species/${r.s}/" data-i="${i}" role="option"><img src="${r.img}" alt="" loading="lazy"><span><b>${esc(r.hit)}</b>${r.hit !== r.lat ? `<i class="lat">${esc(r.lat)}</i>` : ''}</span></a></li>`).join('') : `<li class="none">${esc(C.none)}</li>`;
    out.classList.add('open'); input.setAttribute('aria-expanded', 'true');
  });
  out.addEventListener('click', (e) => { const a = e.target.closest('a[data-i]'); if (a && pickMode) { e.preventDefault(); form.dispatchEvent(new CustomEvent('pick', { detail: res[+a.dataset.i].s })); input.value = ''; out.classList.remove('open'); } });
  input.addEventListener('keydown', (e) => {
    const a = $$('a[data-i]', out);
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (!a.length) return; sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + a.length) % a.length; a.forEach((x, i) => x.setAttribute('aria-selected', i === sel)); }
    if (e.key === 'Escape') out.classList.remove('open');
  });
  form.addEventListener('submit', (e) => { e.preventDefault(); const a = $$('a[data-i]', out); const t = a[Math.max(0, sel)]; if (t) t.click(); else if (input.value.trim() && !pickMode) location.href = `/${C.loc}/species/?q=${encodeURIComponent(input.value.trim())}`; });
  document.addEventListener('click', (e) => { if (!form.contains(e.target)) out.classList.remove('open'); });
});

// ---------- home: specimen of the day, season strip ----------
(() => {
  const st = $('[data-day]'); if (!st) return; const D = JSON.parse(st.dataset.day); if (!D.length) return;
  const day = Math.floor(Date.now() / 864e5); const d = D[day % D.length]; if (d.s === D[0].s) return;
  const set = (k, v) => $$(`[data-d="${k}"]`, st).forEach((el) => { el.textContent = v; });
  const im = $('[data-d="i"]', st); const pre = new Image(); pre.onload = () => { im.src = d.i; im.alt = d.n; }; pre.src = d.i;
  $('[data-d="u"]', st).href = d.u; set('n', d.n); set('l', d.l); set('f', d.f); set('h', d.h || '—'); set('o', d.o); set('c', d.c);
  const sp = $('[data-d="sp"]', st); if (sp) sp.textContent = sp.textContent.replace(/:.*$/, `: ${d.sp || '—'}`);
  if (d.col) $$('[data-d="print"] [stroke]:not(rect), [data-d="print"] g[fill]', st).forEach((el) => { if (el.getAttribute('stroke') && el.tagName !== 'rect') el.setAttribute('stroke', d.col); if (el.tagName === 'g') el.setAttribute('fill', d.col); });
})();
(() => {
  const box = $('[data-season]'); if (!box) return; const S = JSON.parse(box.dataset.season); const h = $('[data-season-h]', box); const ul = $('[data-season-list]', box);
  const show = (m) => { $$('[data-m]', box).forEach((b) => b.setAttribute('aria-pressed', +b.dataset.m === m)); h.textContent = fill(h.dataset.tpl, { month: C.U.months[m] }); ul.innerHTML = S.d[m].slice(0, 8).map(([n, i, u, p]) => `<li><a href="${u}"><img src="${i}" alt="" loading="lazy" width="240" height="240"><span>${esc(n)}<i>${p}%</i></span></a></li>`).join(''); };
  const now = new Date().getMonth(); if (now !== S.m) show(now);
  box.addEventListener('click', (e) => { const b = e.target.closest('[data-m]'); if (b) show(+b.dataset.m); });
})();

// ---------- hero mycelium: hyphae grow from the base of the specimen once, then stay still ----------
(() => {
  const c = $('[data-myc]'); if (!c) return; const h = c.parentElement; const x = c.getContext('2d'); const dpr = Math.min(2, devicePixelRatio || 1);
  const size = () => { c.width = h.clientWidth * dpr; c.height = h.clientHeight * dpr; }; size();
  const small = innerWidth < 900; const ox = c.width * (small ? 0.5 : 0.62), oy = c.height * (small ? 0.99 : 0.97);
  let tips = Array.from({ length: 6 }, (_, i) => ({ x: ox, y: oy, a: Math.PI + (-0.6 + Math.random() * 1.4) + (i % 2 ? 0 : -0.4), l: 0, w: 1.4 * dpr, g: 0 }));
  let n = 0; x.lineCap = 'round';
  const step = () => {
    for (let k = 0; k < 6; k++) { const nt = []; for (const t of tips) { const s = 2.2 * dpr; t.a += (Math.random() - 0.5) * 0.35; const nx = t.x + Math.cos(t.a) * s, ny = t.y + Math.sin(t.a) * s * 0.7;
      x.strokeStyle = document.documentElement.dataset.theme === 'dark' ? (t.g < 2 ? 'rgba(185,230,74,.16)' : 'rgba(185,230,74,.08)') : t.g < 2 ? 'rgba(24,58,50,.15)' : 'rgba(24,58,50,.07)'; x.lineWidth = Math.max(0.5 * dpr, t.w); x.beginPath(); x.moveTo(t.x, t.y); x.lineTo(nx, ny); x.stroke(); t.x = nx; t.y = ny; t.l++;
      if (Math.random() < 0.012 && tips.length + nt.length < 110) nt.push({ x: t.x, y: t.y, a: t.a + (Math.random() < 0.5 ? -1 : 1) * (0.5 + Math.random() * 0.6), l: 0, w: t.w * 0.75, g: t.g + 1 });
      if (Math.random() < 0.002) { x.fillStyle = '#B9E64A'; x.beginPath(); x.arc(t.x, t.y, 2.4 * dpr, 0, 7); x.fill(); } }
    tips = tips.concat(nt).filter((t) => t.x > 0 && t.x < c.width && t.y > 0 && t.y < c.height && t.l < 520); }
    if (++n < 150 && tips.length && !document.hidden) requestAnimationFrame(step);
  };
  if (reduce) for (let i = 0; i < 160; i++) step(); else step();
})();

// ---------- per page ----------
initHome();
initMycelium();
initCatalogue();
initIdk();
initMaps();
initSpecies();
initSporeLab();
initCompare();
initJournal();
initRadar();
initAnatomy();
void loadCat; void nf; void store;
