// Faunary: theme, reveal, card tilt/foil, flip, contact form, error beacon.
(() => {
  const d = document.documentElement;
  const tb = document.querySelector('[data-theme-toggle]');
  if (tb) tb.addEventListener('click', () => { const t = d.dataset.theme === 'light' ? 'dark' : 'light'; d.dataset.theme = t; try { localStorage.setItem('fy.theme', t); } catch (e) {} });
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  // reveal on scroll
  const io = 'IntersectionObserver' in window && !reduce ? new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' }) : null;
  if (io) document.querySelectorAll('.block, .day, .faq').forEach((el) => { el.classList.add('rv'); io.observe(el); });
  const fan = document.querySelector('.fan'); if (fan && !reduce) fan.classList.add('dealt');
  // tilt + foil
  if (fine && !reduce) {
    let cur = null, raf = 0, ev = null;
    const apply = () => { raf = 0; if (!cur || !ev) return; const b = cur.getBoundingClientRect(); const x = (ev.clientX - b.left) / b.width, y = (ev.clientY - b.top) / b.height;
      const s = cur.style; s.setProperty('--mx', `${x * 100}%`); s.setProperty('--my', `${y * 100}%`); s.setProperty('--rx', `${(x - 0.5) * 22}deg`); s.setProperty('--ry', `${(0.5 - y) * 18}deg`); s.setProperty('--gl', '1'); };
    const reset = (c) => { const s = c.style; s.setProperty('--rx', '0deg'); s.setProperty('--ry', '0deg'); s.setProperty('--gl', '0'); c.classList.remove('tilting'); };
    document.addEventListener('pointermove', (e) => {
      const c = e.target.closest && e.target.closest('.card');
      if (c !== cur) { if (cur) reset(cur); cur = c; if (cur) cur.classList.add('tilting'); }
      if (cur) { ev = e; if (!raf) raf = requestAnimationFrame(apply); }
    }, { passive: true });
    document.addEventListener('pointerleave', () => { if (cur) reset(cur); cur = null; });
  }
  // flip
  document.querySelectorAll('[data-flip]').forEach((b) => b.addEventListener('click', () => { const c = b.parentElement.querySelector('.card'); if (c) c.classList.toggle('flipped'); }));
  document.querySelectorAll('.card.flippable').forEach((c) => c.addEventListener('click', () => c.classList.toggle('flipped')));
  // contact
  const f = document.querySelector('form[data-contact]');
  if (f) f.addEventListener('submit', async (e) => { e.preventDefault(); const st = f.querySelector('.form-msg'), btn = f.querySelector('button'); btn.disabled = true;
    try { const r = await fetch('/api/contact', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ...Object.fromEntries(new FormData(f)), locale: d.lang }) }); if (!r.ok) throw 0; f.reset(); st.textContent = st.dataset.ok; } catch (x) { st.textContent = st.dataset.err; }
    btn.disabled = false; });
  // broken photos → placeholder letter
  document.addEventListener('error', (e) => { const t = e.target; if (t.tagName === 'IMG' && t.closest('.c-art')) { const s = document.createElement('span'); s.className = 'c-noimg'; s.textContent = (t.alt || '?').charAt(0); t.replaceWith(s); } }, true);
  // errors
  let n = 0; const rep = (m, s) => { if (n++ > 3) return; try { navigator.sendBeacon('/api/err', JSON.stringify({ m: String(m).slice(0, 500), s: String(s || '').slice(0, 1500), u: location.pathname })); } catch (e) {} };
  addEventListener('error', (e) => { if (e.message) rep(e.message, e.error && e.error.stack); });
  addEventListener('unhandledrejection', (e) => rep((e.reason && e.reason.message) || e.reason, e.reason && e.reason.stack));
})();

// Card photos from Wikimedia sometimes fail (rate limits, removed files): try the next thumbnail size once,
// then hide the broken image so the card shows its themed background instead of a broken icon and alt text.
addEventListener('error', (e) => {
  const img = e.target; if (!(img instanceof HTMLImageElement) || !img.closest('.c-art, .ent-photo, .gallery')) return;
  if (!img.dataset.retry) { img.dataset.retry = '1'; const alt = (img.currentSrc || img.src).replace(/\/(\d+)px-/, (m, n) => `/${n === '500' ? 330 : 500}px-`); img.removeAttribute('srcset'); setTimeout(() => { img.src = alt; }, 400); return; }
  img.classList.add('gone'); img.alt = '';
}, true);
