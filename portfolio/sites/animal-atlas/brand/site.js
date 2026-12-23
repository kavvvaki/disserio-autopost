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

// Home hero slides: crossfade every 7 s, pause when the tab is hidden or the hero is off screen, arrows and dots.
(function () {
  var h = document.querySelector('[data-hero]'); if (!h) return;
  var S = h.querySelectorAll('[data-slide]'), C = h.querySelectorAll('[data-card]'), D = h.querySelectorAll('[data-dot]'), P = h.querySelector('[data-pos]'), n = S.length, i = 0, t = null, vis = true;
  if (n < 2) return;
  function load(k) { var im = S[(k + n) % n].querySelector('img'); if (im && im.dataset.src) { if (im.dataset.srcset) im.srcset = im.dataset.srcset; im.src = im.dataset.src; delete im.dataset.src; } }
  setTimeout(function () { load(1); }, 2500);
  function go(k) { i = (k + n) % n; [S, C, D].forEach(function (L) { L.forEach(function (e, j) { e.classList.toggle('on', j === i); }); }); load(i); load(i + 1); if (P) P.textContent = (i + 1) + ' / ' + n; }
  function run() { clearInterval(t); if (vis && !document.hidden && !matchMedia('(prefers-reduced-motion: reduce)').matches) t = setInterval(function () { go(i + 1); }, 7000); }
  h.querySelector('[data-next]').onclick = function () { go(i + 1); run(); };
  h.querySelector('[data-prev]').onclick = function () { go(i - 1); run(); };
  D.forEach(function (d, j) { d.onclick = function () { go(j); run(); }; });
  document.addEventListener('visibilitychange', run);
  if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { vis = e[0].isIntersecting; run(); }).observe(h);
  run();
})();
