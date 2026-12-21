// Onomia client: theme, name search, name of the day (local midnight), lifeline readout, contact form, error beacon.
import { letterOf, letterKey } from '../slug.mjs';

const cfg = JSON.parse(document.getElementById('on-config')?.textContent || '{}');
const loc = cfg.loc || document.documentElement.lang;
const d = document.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

// theme
document.querySelector('[data-theme-toggle]')?.addEventListener('click', () => { const t = d.dataset.theme === 'light' ? 'dark' : 'light'; d.dataset.theme = t; try { localStorage.setItem('on.theme', t); } catch (e) {} });

// errors → /api/err (no PII)
addEventListener('error', (e) => { try { navigator.sendBeacon('/api/err', JSON.stringify({ m: String(e.message || '').slice(0, 300), s: String(e.error?.stack || '').slice(0, 1200), u: location.pathname })); } catch (x) {} });

// ---------- search ----------
const cache = new Map();
const fold = (s) => String(s).toLocaleLowerCase(loc).normalize('NFKD').replace(/[\u0300-\u036f]/g, '');
async function bucket(q) {
  const k = letterKey(letterOf(q, loc));
  if (!cache.has(k)) cache.set(k, fetch(`/s/${loc}/${k}.json`).then((r) => (r.ok ? r.json() : [])).catch(() => []));
  return cache.get(k);
}
const MARK = { m: '♂', f: '♀', u: '⚥' };
function wire(input, list) {
  let seq = 0, active = -1;
  const paint = (rows, q) => {
    active = -1;
    list.innerHTML = rows.length ? rows.map(([n, u, g], i) => `<li role="option" id="sr-${i}"><a href="${u}"><span class="nm">${n.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]))}</span><span class="g g-${g}">${MARK[g] || ''}</span></a></li>`).join('') : (q ? `<li class="empty">${cfg.none || ''}</li>` : '');
    list.hidden = !list.innerHTML;
  };
  input.addEventListener('input', async () => {
    const q = input.value.trim(); const my = ++seq;
    if (!q) return paint([], '');
    const rows = await bucket(q); if (my !== seq) return;
    const f = fold(q);
    const hit = rows.filter((r) => fold(r[0]).startsWith(f)).sort((a, b) => (fold(a[0]) === f ? -1 : fold(b[0]) === f ? 1 : b[3] - a[3])).slice(0, 12);
    paint(hit, q);
  });
  input.addEventListener('keydown', (e) => {
    const items = [...list.querySelectorAll('li[role=option]')]; if (!items.length) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); active = (active + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length; items.forEach((li, i) => li.classList.toggle('on', i === active)); input.setAttribute('aria-activedescendant', items[active].id); }
    if (e.key === 'Enter') { e.preventDefault(); (items[Math.max(0, active)].querySelector('a'))?.click(); }
  });
}
const dlg = document.getElementById('search');
if (dlg) {
  const input = dlg.querySelector('input'); const list = dlg.querySelector('.search-res'); wire(input, list);
  document.querySelectorAll('[data-search-open]').forEach((b) => b.addEventListener('click', () => { dlg.showModal(); input.focus(); }));
  addEventListener('keydown', (e) => { if (e.key === '/' && !/input|textarea|select/i.test(document.activeElement?.tagName || '')) { e.preventDefault(); dlg.showModal(); input.focus(); } });
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
}
document.querySelectorAll('[data-search-inline]').forEach((f) => { const i = f.querySelector('input'); const l = f.querySelector('.search-res'); l.hidden = true; wire(i, l); f.addEventListener('submit', (e) => { e.preventDefault(); l.querySelector('a')?.click(); }); });

// ---------- name of the day: same name for everyone on the same local date ----------
const dayBox = document.querySelector('[data-day]');
if (dayBox) {
  const src = JSON.parse(document.getElementById('on-day')?.textContent || '{}').url;
  const today = () => { const t = new Date(); return Date.UTC(t.getFullYear(), t.getMonth(), t.getDate()) / 864e5; };
  const show = async () => {
    try {
      const pool = await (await fetch(src)).json(); if (!pool.length) return;
      const n = today(); let h = n * 2654435761 % 4294967296; const pick = pool[h % pool.length];
      dayBox.querySelector('[data-day-name]').textContent = pick[0];
      dayBox.querySelector('[data-day-link]').href = pick[1];
      dayBox.querySelector('[data-day-g]').textContent = cfg.g?.[pick[2]] || '';
      dayBox.querySelector('[data-day-u]').textContent = pick[3] ? new Intl.NumberFormat(loc).format(pick[3]) : '';
      dayBox.classList.add('ready');
    } catch (e) {}
  };
  show();
  const cd = dayBox.querySelector('[data-countdown]');
  let shownFor = today();
  const tick = () => {
    const t = new Date(); const next = new Date(t.getFullYear(), t.getMonth(), t.getDate() + 1); const s = Math.max(0, Math.floor((next - t) / 1000));
    if (cd) cd.textContent = [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60].map((v) => String(v).padStart(2, '0')).join(':');
    if (today() !== shownFor) { shownFor = today(); show(); }
  };
  tick(); setInterval(tick, 1000);
}

// ---------- lifeline: read a decade under the pointer ----------
document.querySelectorAll('svg.lifeline').forEach((svg) => {
  const pts = JSON.parse(svg.dataset.life || '[]'); const tip = svg.closest('figure')?.querySelector('.life-tip'); if (!pts.length || !tip) return;
  const vb = svg.viewBox.baseVal; const P = 24; const nf = new Intl.NumberFormat(loc);
  const at = (clientX) => { const b = svg.getBoundingClientRect(); const x = ((clientX - b.left) / b.width) * vb.width; const i = Math.round(((x - P) / (vb.width - 2 * P)) * (pts.length - 1)); return pts[Math.max(0, Math.min(pts.length - 1, i))]; };
  const put = (p, clientX) => { tip.textContent = `${p[0]}–${p[0] + 9}: ${nf.format(p[1])}`; const b = svg.getBoundingClientRect(); tip.style.left = `${Math.max(0, Math.min(b.width - 120, clientX - b.left - 60))}px`; tip.classList.add('on'); };
  svg.addEventListener('pointermove', (e) => put(at(e.clientX), e.clientX));
  svg.addEventListener('pointerleave', () => tip.classList.remove('on'));
  svg.tabIndex = 0; let k = pts.length - 1;
  svg.addEventListener('keydown', (e) => { if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return; e.preventDefault(); k = Math.max(0, Math.min(pts.length - 1, k + (e.key === 'ArrowRight' ? 1 : -1))); const b = svg.getBoundingClientRect(); put(pts[k], b.left + ((P + (k / (pts.length - 1)) * (vb.width - 2 * P)) / vb.width) * b.width); });
  if (!reduce) svg.classList.add('draw');
});

// ---------- contact ----------
const form = document.querySelector('form.contact');
if (form) form.addEventListener('submit', async (e) => {
  e.preventDefault(); const st = form.querySelector('.form-status'); const btn = form.querySelector('button'); btn.disabled = true;
  try { const r = await fetch('/api/contact', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(Object.fromEntries(new FormData(form))) }); st.textContent = r.ok ? form.dataset.ok : form.dataset.err; if (r.ok) form.reset(); } catch { st.textContent = form.dataset.err; }
  btn.disabled = false;
});
