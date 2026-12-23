// Tintory, every page: theme, copy buttons, header search (names and hex codes).
import { hexToRgb, distance, oklabToRgb, rgbToOklab, oklch, textOn } from '../color.mjs';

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

// Home hero: the OKLCH spectrum as a field. Hue runs left to right, lightness top to bottom, each point at the
// strongest chroma sRGB can show. The pointer (or a slow drift when idle) picks the closest named color.
const hero = document.querySelector('[data-field]');
if (hero) {
  const cv = hero.querySelector('canvas'), g = cv.getContext('2d'), pick = hero.querySelector('[data-pick]');
  const W = 240, H = 90, L0 = 0.96, L1 = 0.28; let rows = null, pts = [], base = null, cur = null, idle = true, t0 = performance.now();
  const ok = (rgb) => rgb.every((v) => v >= -0.5 && v <= 255.5);
  const at = (h, L) => { let lo = 0, hi = 0.37; const r = (h * Math.PI) / 180; for (let i = 0; i < 14; i++) { const m = (lo + hi) / 2; ok(oklabToRgb(L, m * Math.cos(r), m * Math.sin(r))) ? (lo = m) : (hi = m); } return oklabToRgb(L, lo * Math.cos(r), lo * Math.sin(r)); };
  const img = g.createImageData(W, H);
  for (let y = 0; y < H; y++) { const L = L0 + (L1 - L0) * (y / (H - 1)); for (let x = 0; x < W; x++) { const c = at((x / W) * 360, L); const i = (y * W + x) * 4; img.data[i] = c[0]; img.data[i + 1] = c[1]; img.data[i + 2] = c[2]; img.data[i + 3] = 255; } }
  const off = document.createElement('canvas'); off.width = W; off.height = H; off.getContext('2d').putImageData(img, 0, 0);
  const size = () => { const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); cv.width = Math.round(r.width * d); cv.height = Math.round(r.height * d); base = null; draw(); };
  const xy = (h, L) => [(h / 360) * cv.width, ((L - L0) / (L1 - L0)) * cv.height];
  function draw() {
    if (!cv.width) return;
    if (!base) { g.imageSmoothingEnabled = true; g.drawImage(off, 0, 0, cv.width, cv.height); for (const p of pts) { const [x, y] = xy(p.h, p.L); g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.arc(x, y, 1.6 * (devicePixelRatio || 1), 0, 7); g.fill(); } base = g.getImageData(0, 0, cv.width, cv.height); }
    else g.putImageData(base, 0, 0);
    if (cur) { const [x, y] = xy(cur.h, cur.L), d = devicePixelRatio || 1; g.lineWidth = 2.5 * d; g.strokeStyle = cur.t; g.beginPath(); g.arc(x, y, 11 * d, 0, 7); g.stroke(); g.lineWidth = 1 * d; g.beginPath(); g.moveTo(x, y - 22 * d); g.lineTo(x, y - 15 * d); g.moveTo(x, y + 15 * d); g.lineTo(x, y + 22 * d); g.stroke(); }
  }
  function choose(h, L) {
    if (!rows) return; const rgb = at(h, L); let best = null, bd = 9;
    for (const p of pts) { const dd = distance(rgb, p.rgb); if (dd < bd) { bd = dd; best = p; } }
    if (!best) return; cur = { h: best.h, L: best.L, t: textOn(best.rgb) };
    if (pick.dataset.id !== best.id) { pick.dataset.id = best.id; pick.href = `/${loc}/color/${best.s}/`; pick.querySelector('b').textContent = best.n; pick.querySelector('code').textContent = `#${best.id.toUpperCase()}`; hero.style.setProperty('--pick', `#${best.id}`); }
    draw();
  }
  const fromEvent = (e) => { const r = cv.getBoundingClientRect(); const x = Math.min(Math.max((e.clientX - r.left) / r.width, 0), 0.999), y = Math.min(Math.max((e.clientY - r.top) / r.height, 0), 1); return [x * 360, L0 + (L1 - L0) * y]; };
  hero.addEventListener('pointermove', (e) => { if (e.target.closest('a,h1,p')) return; idle = false; choose(...fromEvent(e)); });
  cv.addEventListener('click', () => pick.click());
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches; let vis = true;
  new IntersectionObserver(([en]) => { vis = en.isIntersecting; }).observe(hero);
  const loop = (now) => { if (idle && vis && !still && rows) { const s = (now - t0) / 1000; choose(((s * 9) % 360 + 360) % 360, 0.62 + 0.2 * Math.sin(s * 0.7)); } requestAnimationFrame(loop); };
  (async () => {
    rows = await (await fetch(cfg.colors)).json();
    pts = rows.map(([n, id, s]) => { const rgb = hexToRgb(id); const [L, C, h] = oklch(...rgb); return { n, id, s, rgb, L, C, h }; }).filter((p) => p.C > 0.04 && p.L <= L0 && p.L >= L1);
    size(); addEventListener('resize', size); if (still) choose(33, 0.7); requestAnimationFrame(loop);
  })();
}

// Color page: a soft light follows the pointer across the swatch.
const sh = document.querySelector('.swatch-hero');
if (sh && !matchMedia('(prefers-reduced-motion: reduce)').matches) sh.addEventListener('pointermove', (e) => { const r = sh.getBoundingClientRect(); sh.style.setProperty('--mx', `${((e.clientX - r.left) / r.width) * 100}%`); sh.style.setProperty('--my', `${((e.clientY - r.top) / r.height) * 100}%`); });
// Color of the day: one of the curated colors, chosen by the visitor's local date; the ramp is its tints and shades.
(() => {
  const d = document.querySelector('[data-day]'); if (!d) return;
  const list = JSON.parse(d.dataset.day || '[]'); if (!list.length) return;
  const now = new Date(); const k = Math.floor((now - new Date(now.getFullYear(), 0, 0)) / 864e5) + now.getFullYear() * 7;
  const [id, name, href] = list[k % list.length];
  d.querySelector('[data-day-hex]').textContent = '#' + id.toUpperCase(); d.querySelector('[data-day-n]').textContent = name;
  d.querySelector('[data-day-go]').href = href; d.querySelector('[data-day-ramp]').style.setProperty('--c', '#' + id);
})();
