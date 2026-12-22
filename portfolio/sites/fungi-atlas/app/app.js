// Mycora client: theme, search, identification key and the living spore print on the home page.
const C = JSON.parse(document.getElementById('my-config').textContent);
const $ = (s, r = document) => r.querySelector(s); const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

$('[data-theme-toggle]')?.addEventListener('click', () => {
  const t = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
  document.documentElement.dataset.theme = t; try { localStorage.setItem('my.theme', t); } catch {}
});

// ---------- search ----------
(() => {
  const form = $('[data-find]'); if (!form) return; const input = $('input', form), out = $('.find-res', form); let idx = null, sel = -1;
  const norm = (s) => String(s).toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '');
  const load = () => idx || fetch(C.index).then((r) => r.json()).then((d) => (idx = d.map((r) => ({ s: r[0], o: r[1], img: r[2], lat: r[3], n: r.slice(3), k: r.slice(3).map(norm) }))));
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  input.addEventListener('focus', load, { once: true });
  input.addEventListener('input', async () => {
    const q = norm(input.value.trim()); if (q.length < 2) { out.classList.remove('open'); return; } await load();
    const hits = []; for (const r of idx) { let b = 9, hit = null; r.k.forEach((k, i) => { const p = k.startsWith(q) ? 0 : k.includes(' ' + q) ? 1 : k.includes(q) ? 2 : 9; if (p < b) { b = p; hit = r.n[i]; } }); if (b < 9) hits.push([b, -r.o, r, hit]); }
    hits.sort((a, b) => a[0] - b[0] || a[1] - b[1]); sel = -1;
    out.innerHTML = hits.length ? hits.slice(0, 8).map(([, , r, hit]) => `<li><a href="/${C.loc}/species/${r.s}/"><img src="${r.img}" alt="" loading="lazy"><span>${esc(hit)}${hit !== r.lat ? `<small>${esc(r.lat)}</small>` : ''}</span></a></li>`).join('') : `<li><a>${esc(C.none)}</a></li>`;
    out.classList.add('open');
  });
  input.addEventListener('keydown', (e) => { const a = $$('a[href]', out); if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (!a.length) return; sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + a.length) % a.length; a.forEach((x, i) => x.setAttribute('aria-selected', i === sel)); } if (e.key === 'Enter') { e.preventDefault(); const t = a[sel] || a[0]; if (t) location.href = t.href; } if (e.key === 'Escape') out.classList.remove('open'); });
  document.addEventListener('click', (e) => { if (!form.contains(e.target)) out.classList.remove('open'); });
})();

// ---------- identification key ----------
(() => {
  const form = $('[data-key]'); if (!form) return; const items = $$('[data-key-list] > li'); const found = $('[data-found]', form);
  const nf = new Intl.NumberFormat(C.loc);
  const apply = () => {
    const want = [...new FormData(form)].filter(([, v]) => v).map(([k, v]) => `${k}:${v}`); let n = 0;
    for (const li of items) { const f = li.dataset.f.split(' '); const ok = want.every((w) => f.includes(w)); li.hidden = !ok; if (ok) n++; }
    found.textContent = found.dataset.tpl.replace('{n}', nf.format(n));
  };
  form.addEventListener('change', apply); form.addEventListener('reset', () => setTimeout(apply));
})();

// ---------- the living spore print ----------
(() => {
  const cv = $('[data-hero]'); if (!cv) return; const g = cv.getContext('2d'); let W = 0, H = 0, dpr = 1, t = 0, run = true, px = 0.5, py = 0.5;
  const N = 150; const gills = Array.from({ length: N }, (_, i) => ({ a: (i / N) * Math.PI * 2, r0: 0.09 + (i % 3) * 0.045 + Math.random() * 0.02, w: 0.6 + Math.random() * 0.9 }));
  const spores = Array.from({ length: 90 }, () => ({ x: Math.random(), y: Math.random(), r: 0.6 + Math.random() * 1.6, v: 0.00015 + Math.random() * 0.0004, ph: Math.random() * 6.28 }));
  const light = () => document.documentElement.dataset.theme === 'light';
  function size() { dpr = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0); }
  function frame() {
    t += 1; g.clearRect(0, 0, W, H);
    const small = W < 760; const cx = small ? W * 0.75 : W * 0.72, cy = small ? H * 0.2 : H * 0.5, R = small ? W * 0.55 : Math.min(W * 0.36, H * 0.62);
    const ink = light() ? '42,31,23' : '239,229,211', ochre = light() ? '154,95,38' : '211,154,92';
    const halo = g.createRadialGradient(cx, cy, 0, cx, cy, R * 1.05); halo.addColorStop(0, `rgba(${ochre},.22)`); halo.addColorStop(0.75, `rgba(${ochre},.06)`); halo.addColorStop(1, `rgba(${ochre},0)`);
    g.fillStyle = halo; g.beginPath(); g.arc(cx, cy, R * 1.05, 0, Math.PI * 2); g.fill();
    // gills bend towards the pointer, breathing slowly
    const pa = Math.atan2(py * H - cy, px * W - cx);
    for (const k of gills) {
      const pull = Math.sin(k.a - pa) * -0.06 * (reduce ? 0 : 1); const breathe = reduce ? 0 : Math.sin(t * 0.01 + k.a * 3) * 0.012;
      const a1 = k.a + pull + breathe; const x0 = cx + Math.cos(k.a) * R * k.r0, y0 = cy + Math.sin(k.a) * R * k.r0;
      const xm = cx + Math.cos((k.a + a1) / 2) * R * 0.55, ym = cy + Math.sin((k.a + a1) / 2) * R * 0.55, x1 = cx + Math.cos(a1) * R, y1 = cy + Math.sin(a1) * R;
      g.strokeStyle = `rgba(${ink},${0.12 + k.w * 0.14})`; g.lineWidth = k.w; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(xm, ym, x1, y1); g.stroke();
    }
    g.fillStyle = `rgba(${ink},.08)`; g.beginPath(); g.arc(cx, cy, R * 0.06, 0, Math.PI * 2); g.fill();
    // drifting spores
    for (const s of spores) { if (!reduce) { s.y -= s.v; s.x += Math.sin(t * 0.01 + s.ph) * 0.0003; if (s.y < -0.02) { s.y = 1.02; s.x = Math.random(); } } g.fillStyle = `rgba(${ochre},${0.25 + 0.35 * Math.abs(Math.sin(t * 0.02 + s.ph))})`; g.beginPath(); g.arc(s.x * W, s.y * H, s.r, 0, Math.PI * 2); g.fill(); }
    if (run && !reduce) requestAnimationFrame(frame);
  }
  addEventListener('resize', () => { size(); if (reduce) frame(); });
  addEventListener('pointermove', (e) => { const b = cv.getBoundingClientRect(); px = (e.clientX - b.left) / b.width; py = (e.clientY - b.top) / b.height; }, { passive: true });
  new IntersectionObserver(([e]) => { const was = run; run = e.isIntersecting; if (run && !was && !reduce) requestAnimationFrame(frame); }).observe(cv);
  size(); frame();
})();
