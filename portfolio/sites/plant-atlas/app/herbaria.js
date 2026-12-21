// Herbaria client: theme, plant search, plant of the day (local midnight), contact form, error beacon.
import { slugify } from '../slug.mjs';

const cfg = JSON.parse(document.getElementById('hb-config')?.textContent || '{}');
const loc = cfg.loc || document.documentElement.lang;
const d = document.documentElement;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const thumb = (img, ih, w) => { if (/^https?:/.test(img)) return img.replace('{s}', /inaturalist/.test(img) ? (w <= 75 ? 'square' : w <= 240 ? 'small' : 'medium') : String(w)); const e = encodeURIComponent(img).replace(/%2C/g, ',').replace(/%28/g, '(').replace(/%29/g, ')'); return `https://upload.wikimedia.org/wikipedia/commons/thumb/${ih[0]}/${ih}/${e}/${w}px-${e}`; };
const plantUrl = (name, id) => `/${loc}/plant/${slugify(name)}-${id}/`;

document.querySelector('[data-theme-toggle]')?.addEventListener('click', () => { const t = d.dataset.theme === 'light' ? 'dark' : 'light'; d.dataset.theme = t; try { localStorage.setItem('hb.theme', t); } catch (e) {} });
addEventListener('error', (e) => { try { navigator.sendBeacon('/api/err', JSON.stringify({ m: String(e.message || '').slice(0, 300), s: String(e.error?.stack || '').slice(0, 1200), u: location.pathname })); } catch (x) {} });

// ---------- search: one bucket per first letter, matching local and latin names ----------
const cache = new Map();
const fold = (s) => slugify(s).replace(/-/g, ' ');
const bucket = (q) => { const c = slugify(q).replace(/-/g, '').slice(0, 2); const k = /^[a-z0-9]{2}$/.test(c) ? c : '_'; if (!cache.has(k)) cache.set(k, fetch(`/s/${loc}/${k}.json`).then((r) => (r.ok ? r.json() : [])).catch(() => [])); return cache.get(k); };
function wire(input, list) {
  let seq = 0, active = -1;
  const paint = (rows, q) => {
    active = -1;
    list.innerHTML = rows.length ? rows.map(([id, n, tn, im], i) => { const [ih, img] = im.split('|'); return `<li role="option" id="${list.id || 'sr'}-${i}"><a href="${plantUrl(n, id)}"><img src="${thumb(img, ih, 120)}" alt="" width="44" height="52" loading="lazy" referrerpolicy="no-referrer"><span><span class="nm">${esc(n)}</span>${n !== tn ? `<i lang="la">${esc(tn)}</i>` : ''}</span></a></li>`; }).join('') : q ? `<li class="empty">${esc(cfg.none || '')}</li>` : '';
  };
  input.addEventListener('input', async () => {
    const q = input.value.trim(); const my = ++seq;
    if (slugify(q).replace(/-/g, '').length < 2) return paint([], '');
    const rows = await bucket(q); if (my !== seq) return;
    const f = fold(q);
    const score = (r) => { const a = fold(r[1]), b = fold(r[2]); return a === f || b === f ? 0 : a.startsWith(f) || b.startsWith(f) ? 1 : a.includes(` ${f}`) || b.includes(` ${f}`) ? 2 : 9; };
    const hit = []; for (let i = 0; i < rows.length && hit.length < 200; i++) { const s = score(rows[i]); if (s < 9) hit.push([s, i]); }
    paint(hit.sort((a, b) => a[0] - b[0] || a[1] - b[1]).slice(0, 12).map(([, i]) => rows[i]), q);
  });
  input.addEventListener('keydown', (e) => {
    const items = [...list.querySelectorAll('li[role=option]')]; if (!items.length) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); active = (active + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length; items.forEach((li, i) => li.classList.toggle('on', i === active)); input.setAttribute('aria-activedescendant', items[active].id); }
    if (e.key === 'Enter') { e.preventDefault(); items[Math.max(0, active)].querySelector('a')?.click(); }
  });
}
const dlg = document.getElementById('search');
if (dlg) {
  const input = dlg.querySelector('input'); wire(input, dlg.querySelector('.search-res'));
  document.querySelectorAll('[data-search-open]').forEach((b) => b.addEventListener('click', () => { dlg.showModal(); input.focus(); }));
  addEventListener('keydown', (e) => { if (e.key === '/' && !/input|textarea|select/i.test(document.activeElement?.tagName || '')) { e.preventDefault(); dlg.showModal(); input.focus(); } });
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
}
document.querySelectorAll('[data-search-inline]').forEach((f) => { wire(f.querySelector('input'), f.querySelector('.search-res')); f.addEventListener('submit', (e) => { e.preventDefault(); f.querySelector('.search-res a')?.click(); }); });

// ---------- plant of the day: the same plant for everyone on the same local date ----------
const day = document.querySelector('[data-day]');
if (day) {
  const today = () => { const t = new Date(); return Date.UTC(t.getFullYear(), t.getMonth(), t.getDate()) / 864e5; };
  let shownFor = today();
  const show = async () => {
    try {
      const pool = await (await fetch(`/s/day-${loc}.json`)).json(); if (!pool.length) return;
      const [id, n, tn, , img, ih] = pool[today() % pool.length];
      const im = day.querySelector('[data-day-img]'); const nx = new Image(); nx.referrerPolicy = 'no-referrer'; nx.src = thumb(img, ih, 500);
      const apply = () => { im.src = nx.src; im.alt = n; day.querySelector('[data-day-name]').textContent = n; day.querySelector('[data-day-tn]').textContent = tn; day.querySelector('[data-day-link]').href = plantUrl(n, id); };
      nx.onload = apply; nx.onerror = apply;
    } catch (e) {}
  };
  show();
  const cd = day.querySelector('[data-countdown]');
  const tick = () => {
    const t = new Date(); const s = Math.max(0, Math.floor((new Date(t.getFullYear(), t.getMonth(), t.getDate() + 1) - t) / 1000));
    if (cd) cd.textContent = [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60].map((v) => String(v).padStart(2, '0')).join(':');
    if (today() !== shownFor) { shownFor = today(); show(); }
  };
  tick(); setInterval(tick, 1000);
}

// ---------- contact ----------
const form = document.querySelector('form.contact');
if (form) form.addEventListener('submit', async (e) => {
  e.preventDefault(); const st = form.querySelector('.form-status'); const btn = form.querySelector('button'); btn.disabled = true;
  try { const r = await fetch('/api/contact', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(Object.fromEntries(new FormData(form))) }); st.textContent = r.ok ? form.dataset.ok : form.dataset.err; if (r.ok) form.reset(); } catch { st.textContent = form.dataset.err; }
  btn.disabled = false;
});
