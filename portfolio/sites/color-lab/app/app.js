// Tintory, every page: theme, copy buttons, header search (names and hex codes).
import { hexToRgb, distance } from '../color.mjs';

const cfg = JSON.parse(document.getElementById('tt-config')?.textContent || '{}');
const loc = cfg.loc || document.documentElement.lang;
const d = document.documentElement;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

document.querySelector('[data-theme-toggle]')?.addEventListener('click', () => { const t = d.dataset.theme === 'light' ? 'dark' : 'light'; d.dataset.theme = t; try { localStorage.setItem('tt.theme', t); } catch (e) {} });

// Copy: any element with data-copy; the label flips to "Copied" for a moment.
document.addEventListener('click', async (e) => {
  const b = e.target.closest('[data-copy]'); if (!b) return;
  try { await navigator.clipboard.writeText(b.dataset.copy); } catch { return; }
  const span = b.querySelector('span') || b; const old = span.textContent; span.textContent = cfg.copied || '✓'; b.classList.add('done');
  setTimeout(() => { span.textContent = old; b.classList.remove('done'); }, 1100);
});

// Search: names by prefix/word, or a hex code → the nearest named color.
const form = document.querySelector('[data-find]');
if (form) {
  const input = form.querySelector('input'); const list = form.querySelector('.find-res'); let idx = null;
  const load = async () => (idx = idx || (await (await fetch(cfg.colors)).json()));
  const url = (s) => `/${loc}/color/${s}/`;
  const paint = (rows) => { list.innerHTML = rows.map(([n, id, s], i) => `<li role="option" id="fr-${i}"><a href="${url(s)}"><i style="background:#${id}"></i><b>${esc(n)}</b><span>#${id.toUpperCase()}</span></a></li>`).join('') || (input.value.trim() ? `<li class="empty">${esc(cfg.none || '')}</li>` : ''); };
  input.addEventListener('input', async () => {
    const q = input.value.trim().toLowerCase(); if (!q) return paint([]);
    const rows = await load(); const hex = q.replace('#', '');
    if (/^[0-9a-f]{3}$|^[0-9a-f]{6}$/.test(hex)) { const rgb = hexToRgb(hex); return paint(rows.map((r) => [distance(rgb, hexToRgb(r[1])), r]).sort((a, b) => a[0] - b[0]).slice(0, 8).map((x) => x[1])); }
    const hit = rows.filter((r) => r[0].toLowerCase().startsWith(q)); const more = rows.filter((r) => !hit.includes(r) && r[0].toLowerCase().includes(` ${q}`));
    paint([...hit, ...more].slice(0, 10));
  });
  form.addEventListener('submit', (e) => { e.preventDefault(); list.querySelector('a')?.click(); });
  // Arrow keys move between the input and the results.
  form.addEventListener('keydown', (e) => {
    if (!['ArrowDown', 'ArrowUp'].includes(e.key)) return; const a = [...list.querySelectorAll('a')]; if (!a.length) return; e.preventDefault();
    const i = a.indexOf(document.activeElement); const n = e.key === 'ArrowDown' ? i + 1 : i - 1;
    if (n < 0) input.focus(); else a[Math.min(n, a.length - 1)].focus();
  });
  addEventListener('keydown', (e) => { if (e.key === '/' && !/input|textarea|select/i.test(document.activeElement?.tagName || '')) { e.preventDefault(); input.focus(); } });
}
