// Compare tool: two animals side by side, drawn in the browser from the small JSON files (loaded only on the compare page).
import { cmpHtml } from '../render.mjs';
const { find, item, rec, loc } = window.fy;
const cmp = document.querySelector('[data-compare]');
if (cmp) {
  const res = cmp.querySelector('.cmp-res'); const out = cmp.querySelector('.cmp-out'); const pick = { a: null, b: null }; let active = 'a', t = 0;
  const show = async () => {
    if (!pick.a || !pick.b) return;
    out.classList.add('loading');
    const [a, b] = await Promise.all([rec(pick.a), rec(pick.b)]);
    if (a && b) { const L = JSON.parse(document.getElementById('cmp-l').textContent); out.innerHTML = cmpHtml({ loc, L, X: L.X }, a, b); }
    out.classList.remove('loading');
  };
  cmp.querySelectorAll('[data-cmp]').forEach((inp) => {
    inp.addEventListener('focus', () => { active = inp.dataset.cmp; });
    inp.addEventListener('input', () => { clearTimeout(t); t = setTimeout(async () => { const r = await find(inp.value, 8); res.innerHTML = r.map(item).join(''); }, 90); });
  });
  res.addEventListener('click', (e) => { const a = e.target.closest('a'); if (!a) return; e.preventDefault(); pick[active] = +a.dataset.id; cmp.querySelector(`[data-cmp="${active}"]`).value = a.querySelector('b').textContent; res.innerHTML = ''; if (active === 'a') active = 'b'; history.replaceState(null, '', `#${pick.a || ''}${pick.b ? `-${pick.b}` : ''}`); show(); });
  const h = location.hash.slice(1).split('-').map(Number).filter(Boolean); if (h[0]) { pick.a = h[0]; active = 'b'; } if (h[1]) { pick.b = h[1]; show(); }
}
