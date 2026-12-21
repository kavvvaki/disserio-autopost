// Faunary client: instant search (letter-bucketed static index) and the compare tool.
import { slugify, entitySlug } from '../slug.mjs';
const cfg = JSON.parse(document.getElementById('fy-config').textContent);
const loc = cfg.loc;
const cache = {};
const key1 = (x) => { const c = slugify(x)[0] || '_'; return /[a-z0-9]/.test(c) ? c : '_'; };
async function bucket(q) { const k = key1(q); if (!cache[k]) cache[k] = fetch(`/s/${loc}/${k}.json`).then((r) => (r.ok ? r.json() : [])).catch(() => []); return cache[k]; }
const norm = (s) => slugify(s).replace(/-/g, ' ');
async function find(q, n = 12) {
  q = q.trim(); if (q.length < 1) return [];
  const rows = await bucket(q); const nq = norm(q); const out = [];
  for (const r of rows) { const a = norm(r[1]), b = norm(r[2] || ''); if (a.startsWith(nq) || b.startsWith(nq) || a.includes(` ${nq}`)) { out.push(r); if (out.length >= n) break; } }
  return out;
}
const esc = (s) => String(s || '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const thumb = (t, w = 120) => { if (!t) return ''; const [ih, img] = t.split('|'); const e = encodeURIComponent(img); const ext = img.split('.').pop().toLowerCase(); return `https://upload.wikimedia.org/wikipedia/commons/thumb/${ih[0]}/${ih}/${e}/${w}px-${e}${ext === 'svg' ? '.png' : /tiff?/.test(ext) ? '.jpg' : ''}`; };
const cap = (s) => (s ? s.charAt(0).toLocaleUpperCase(loc) + s.slice(1) : s);
const href = (r) => `/${loc}/${r[3]}/${entitySlug(cap(r[1]), r[0])}/`;
const item = (r, i) => `<li><a href="${href(r)}" data-id="${r[0]}" role="option"${i === 0 ? ' aria-selected="true"' : ''}>${r[4] ? `<img src="${thumb(r[4])}" alt="" loading="lazy">` : '<span class="ph"></span>'}<span><b>${esc(cap(r[1]))}</b>${r[2] && r[2] !== r[1] ? `<i>${esc(r[2])}</i>` : ''}</span><small>${esc(cfg.g[r[3]] || '')}</small></a></li>`;

// search dialog
const dlg = document.getElementById('search');
if (dlg) {
  const inp = dlg.querySelector('input'); const ul = dlg.querySelector('.search-res'); let t = 0, sel = 0;
  const open = () => { if (!dlg.open) { dlg.showModal(); inp.select(); } };
  document.querySelectorAll('[data-search]').forEach((b) => b.addEventListener('click', open));
  addEventListener('keydown', (e) => { if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); open(); } });
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
  inp.addEventListener('input', () => { clearTimeout(t); t = setTimeout(async () => { const r = await find(inp.value); sel = 0; ul.innerHTML = r.length ? r.map(item).join('') : inp.value.trim() ? `<li class="empty">${esc(cfg.none)}</li>` : ''; }, 90); });
  inp.addEventListener('keydown', (e) => {
    const as = [...ul.querySelectorAll('a')]; if (!as.length) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + as.length) % as.length; as.forEach((a, i) => a.setAttribute('aria-selected', i === sel)); as[sel].scrollIntoView({ block: 'nearest' }); }
    if (e.key === 'Enter') { e.preventDefault(); location.href = as[sel].href; }
  });
  const q = new URLSearchParams(location.search).get('q'); if (q) { open(); inp.value = q; inp.dispatchEvent(new Event('input')); }
}

// compare tool: picks two animals, fetches their entity pages' cards via shard JSON
const cmp = document.querySelector('[data-compare]');
if (cmp) {
  const res = cmp.querySelector('.cmp-res'); const out = cmp.querySelector('.cmp-out'); const pick = { a: null, b: null }; let active = 'a', t = 0;
  const show = async () => {
    if (!pick.a || !pick.b) return;
    out.classList.add('loading');
    const r = await fetch(`/${loc}/cmp/${pick.a}-${pick.b}/`).catch(() => null);
    if (r && r.ok) out.innerHTML = await r.text();
    out.classList.remove('loading');
  };
  cmp.querySelectorAll('[data-cmp]').forEach((inp) => {
    inp.addEventListener('focus', () => { active = inp.dataset.cmp; });
    inp.addEventListener('input', () => { clearTimeout(t); t = setTimeout(async () => { const r = await find(inp.value, 8); res.innerHTML = r.map(item).join(''); }, 90); });
  });
  res.addEventListener('click', (e) => { const a = e.target.closest('a'); if (!a) return; e.preventDefault(); pick[active] = +a.dataset.id; cmp.querySelector(`[data-cmp="${active}"]`).value = a.querySelector('b').textContent; res.innerHTML = ''; if (active === 'a') active = 'b'; history.replaceState(null, '', `#${pick.a || ''}${pick.b ? `-${pick.b}` : ''}`); show(); });
  const h = location.hash.slice(1).split('-').map(Number).filter(Boolean); if (h[0]) { pick.a = h[0]; active = 'b'; } if (h[1]) { pick.b = h[1]; show(); }
}
import { initPlay } from './play.js';
initPlay(cfg);
