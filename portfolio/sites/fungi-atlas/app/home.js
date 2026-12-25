// Expressive layer: header over photos, field window slider with drifting spores, season wheel, live MycoID demo,
// glowing underground, edible/deadly split view, self-drawing spore prints, tilting cards.
import { $, $$, C, esc, fill, nf, loadCat, photo, spUrl, reduce } from './core.js';
import { silhouette } from '../shared/sil.mjs';

const vis = (el, cb, th = 0.25) => new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); cb(); } }, { threshold: th }).observe(el);

export function initHome() {
  // header turns solid after the photo
  const top = $('[data-top]');
  if (top && /home|species/.test(document.body.dataset.page || '')) { const f = () => top.classList.toggle('solid', scrollY > (document.body.dataset.page === 'home' ? innerHeight * 0.6 : 260)); f(); addEventListener('scroll', f, { passive: true }); }

  // ---------- field window ----------
  const fw = $('[data-fw]');
  if (fw) {
    const S = JSON.parse(fw.dataset.slides); const slides = $$('.fw-slide', fw); const bars = $$('.bars2 span', fw); let i = 0, t = null; const DUR = 8000;
    const set = (k, v) => { const el = $(`[data-s="${k}"]`, fw); if (el) el.textContent = v; };
    const show = (n) => {
      i = (n + slides.length) % slides.length; const d = S[i];
      slides.forEach((s, k) => { s.classList.toggle('on', k === i); if (k === i) { const im = $('img', s); im.loading = 'eager'; im.style.animation = 'none'; void im.offsetWidth; im.style.animation = ''; } });
      bars.forEach((b, k) => { b.className = k < i ? 'done' : k === i ? 'on' : ''; const x = $('i', b); x.style.animation = 'none'; void x.offsetWidth; x.style.animation = ''; });
      set('n', d.n); set('l', d.l); set('sp', d.sp); set('mo', d.mo); set('c', d.c); const ed = $('[data-s="ed"]', fw); ed.className = `safe s-${d.ed}`; ed.textContent = d.edT; $('[data-s="u"]', fw).href = d.u;
      $$('[data-s="pr"] line', fw).forEach((l) => l.parentNode.setAttribute('stroke', d.col));
      clearTimeout(t); if (!reduce) t = setTimeout(() => !fw.classList.contains('paused') && show(i + 1), DUR);
    };
    fw.style.setProperty('--dur', `${DUR}ms`);
    $('[data-fw-next]', fw).addEventListener('click', () => show(i + 1)); $('[data-fw-prev]', fw).addEventListener('click', () => show(i - 1));
    $('.spec', fw).addEventListener('mouseenter', () => { fw.classList.add('paused'); clearTimeout(t); });
    $('.spec', fw).addEventListener('mouseleave', () => { fw.classList.remove('paused'); show(i); });
    document.addEventListener('visibilitychange', () => { if (document.hidden) clearTimeout(t); else show(i); });
    // swipe on phones
    let sx = null; fw.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; }, { passive: true }); fw.addEventListener('touchend', (e) => { if (sx == null) return; const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 60) show(i + (dx < 0 ? 1 : -1)); sx = null; });
    if (!reduce) t = setTimeout(() => show(1), DUR);
    // drifting spores with a little parallax towards the pointer
    const cv = $('[data-spores]', fw); const x = cv.getContext('2d'); const dpr = Math.min(2, devicePixelRatio || 1); let W, H, run = true, px = 0, py = 0;
    const N = innerWidth < 700 ? 40 : 90; const P = Array.from({ length: N }, () => ({ x: Math.random(), y: Math.random(), r: 0.6 + Math.random() * 2.2, v: 0.0002 + Math.random() * 0.0006, ph: Math.random() * 6.3, z: 0.3 + Math.random() }));
    const size = () => { W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0); }; size(); addEventListener('resize', size);
    let tt = 0;
    const frame = () => { tt++; x.clearRect(0, 0, W, H);
      for (const p of P) { if (!reduce) { p.y -= p.v * p.z; p.x += Math.sin(tt * 0.006 + p.ph) * 0.00025; if (p.y < -0.03) { p.y = 1.03; p.x = Math.random(); } }
        const X = p.x * W + px * 18 * p.z, Y = p.y * H + py * 12 * p.z; const a = 0.25 + 0.45 * Math.abs(Math.sin(tt * 0.012 + p.ph));
        const g = x.createRadialGradient(X, Y, 0, X, Y, p.r * 3); g.addColorStop(0, `rgba(255,248,225,${a})`); g.addColorStop(1, 'rgba(255,248,225,0)'); x.fillStyle = g; x.beginPath(); x.arc(X, Y, p.r * 3, 0, 7); x.fill(); }
      if (run && !reduce && !document.hidden) requestAnimationFrame(frame); };
    fw.addEventListener('pointermove', (e) => { const b = fw.getBoundingClientRect(); px = (e.clientX - b.left) / b.width - 0.5; py = (e.clientY - b.top) / b.height - 0.5; }, { passive: true });
    new IntersectionObserver(([e]) => { const was = run; run = e.isIntersecting; if (run && !was) requestAnimationFrame(frame); }).observe(fw);
    document.addEventListener('visibilitychange', () => { if (!document.hidden && run) requestAnimationFrame(frame); });
    frame();
  }

  // random mushroom
  $$('[data-random]').forEach((a) => a.addEventListener('click', async (e) => { e.preventDefault(); const d = await loadCat(); const r = d.rows[Math.floor(Math.random() * Math.min(600, d.rows.length))]; location.href = spUrl(r.slug); }));

  // ---------- season wheel ----------
  const wh = $('[data-wheel]');
  if (wh) {
    const W = JSON.parse(wh.dataset.wheel); const ring = $('svg.ring', wh); const orbs = $('[data-w-orbs]', wh); const list = $('[data-w-list]', wh); const nEl = $('[data-w-n]', wh); let rot = -(+wh.dataset.m0) * 30;
    const show = (m) => {
      $$('.mbtn', wh).forEach((g) => { const on = +g.dataset.m === m; g.classList.toggle('on', on); $('path', g).setAttribute('fill', on ? '#B9E64A' : '#fff'); });
      // rotate the shortest way so the month comes to the top
      const target = -m * 30; let d = ((target - rot) % 360 + 540) % 360 - 180; rot += d; ring.style.transform = `rotate(${rot}deg)`;
      $('[data-w-month]', wh).textContent = C.U.months[m]; nEl.textContent = `${nf(W[m].n)} ${nEl.dataset.tpl}`;
      orbs.innerHTML = W[m].l.map(([n, i, u], k) => { const a = ((k / 8) * 360 - 90) * (Math.PI / 180); return `<a class="orb" style="--i:${k};left:${(50 + Math.cos(a) * 36).toFixed(1)}%;top:${(50 + Math.sin(a) * 36).toFixed(1)}%" href="${u}" title="${esc(n)}"><img src="${i}" alt="${esc(n)}" width="64" height="64"></a>`; }).join('');
      requestAnimationFrame(() => requestAnimationFrame(() => $$('.orb', orbs).forEach((o) => o.classList.add('on'))));
      const mx = Math.max(...W[m].l.slice(0, 6).map((x) => x[3])); list.innerHTML = W[m].l.slice(0, 6).map(([n, i, u, p, lat]) => `<li><a href="${u}"><img src="${i}" alt="" width="44" height="44"><span><b>${esc(n)}</b>${n !== lat ? `<i>${esc(lat)}</i>` : ''}</span><span class="meter" title="${p}%"><i style="width:${Math.round((p / mx) * 100)}%"></i></span></a></li>`).join('');
    };
    wh.addEventListener('click', (e) => { const g = e.target.closest('.mbtn'); if (g) show(+g.dataset.m); });
    wh.addEventListener('keydown', (e) => { const g = e.target.closest('.mbtn'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); show(+g.dataset.m); } });
    const now = new Date().getMonth(); if (now !== +wh.dataset.m0) show(now);
  }

  // ---------- live MycoID ----------
  const il = $('[data-idlive]');
  if (il) {
    const sel = { hym: null, stipe: null }; const sil = $('[data-idlive-sil]', il), n = $('[data-idlive-n]', il), th = $('[data-idlive-th]', il), go = $('[data-idlive-go]', il); let D = null;
    const short = (v) => v.replace(/-stipe$/, '');
    const upd = () => {
      $$('.opt', il).forEach((b) => b.setAttribute('aria-pressed', sel[b.dataset.f] === b.dataset.v));
      sil.style.opacity = 0.2; setTimeout(() => { sil.innerHTML = silhouette({ hym: sel.hym, stipe: sel.stipe, cap: sel.hym === 'pores' ? 'convex-mushroom-cap' : sel.hym === 'ridges' ? 'infundibuliform-mushroom-cap' : sel.hym === 'teeth' ? 'offset-mushroom-cap' : sel.hym ? 'convex-mushroom-cap' : null }, { size: 360 }); sil.style.opacity = 1; }, 140);
      const h = new URLSearchParams(); if (sel.hym) h.set('hym', sel.hym); if (sel.stipe) h.set('stipe', sel.stipe); go.href = `${go.href.split('#')[0]}${h.toString() ? `#${h}` : ''}`;
      if (!D) return; const m = D.rows.filter((r) => (!sel.hym || r.hym.includes(sel.hym)) && (!sel.stipe || r.stipe.includes(short(sel.stipe))));
      const from = +n.textContent.replace(/\D/g, '') || 0, to = m.length, t0 = performance.now();
      const tick = (t) => { const k = Math.min(1, (t - t0) / 450); n.textContent = nf(Math.round(from + (to - from) * (1 - (1 - k) ** 3))); if (k < 1) requestAnimationFrame(tick); }; requestAnimationFrame(tick);
      th.innerHTML = m.slice(0, 6).map((r) => `<a href="${spUrl(r.slug)}" title="${esc(r.name)}"><img src="${photo(r.ph, 'square')}" alt="${esc(r.name)}"></a>`).join('');
    };
    sil.style.transition = 'opacity .18s';
    il.addEventListener('click', (e) => { const b = e.target.closest('.opt'); if (!b) return; sel[b.dataset.f] = sel[b.dataset.f] === b.dataset.v ? null : b.dataset.v; upd(); });
    vis(il, () => loadCat().then((d) => { D = d; upd(); }), 0.1);
  }

  // ---------- underground: hyphae glow and grow ----------
  const un = $('[data-under]');
  if (un) {
    const cv = $('canvas', un); const x = cv.getContext('2d'); const dpr = Math.min(2, devicePixelRatio || 1); let W, H, gy, segs = [], prog = 0, layers = {}, glowT = 0;
    const COL = { myco: [69, 185, 172], sapro: [241, 120, 69], para: [183, 148, 246] };
    const rnd = (s) => () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
    const build = () => {
      W = un.clientWidth; H = un.clientHeight; cv.width = W * dpr; cv.height = H * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0); gy = H * (innerWidth < 700 ? 0.22 : 0.3);
      segs = []; const r = rnd(42);
      $$('.node', un).forEach((nd, ni) => { if (!nd.offsetParent) return; const k = nd.dataset.eco; const ox = nd.offsetLeft; let tips = Array.from({ length: 4 }, () => ({ x: ox, y: gy + 2, a: Math.PI / 2 + (r() - 0.5) * 2.4, l: 0, w: 2.4, g: 0 })); let t = 0;
        while (tips.length && t < 200) { const nt = []; for (const p of tips) { p.a += (r() - 0.5) * 0.45; p.a += (Math.PI / 2 - p.a) * 0.02; const nx = p.x + Math.cos(p.a) * 7, ny = p.y + Math.sin(p.a) * 5.6; if (ny < gy || ny > H || nx < 0 || nx > W) { p.l = 1e9; continue; } segs.push([p.x, p.y, nx, ny, p.w, t, k, p.g]); p.x = nx; p.y = ny; p.l++; if (r() < 0.07 && p.g < 4 && tips.length + nt.length < 30) nt.push({ x: p.x, y: p.y, a: p.a + (r() < 0.5 ? -1 : 1) * (0.5 + r() * 0.9), l: 0, w: p.w * 0.7, g: p.g + 1 }); } tips = tips.concat(nt).filter((p) => p.l < 90 - p.g * 14); t++; }
        void ni; });
    };
    const paint = () => {
      x.clearRect(0, 0, W, H); x.globalCompositeOperation = 'lighter'; x.lineCap = 'round';
      for (const [x1, y1, x2, y2, w, t, k, g] of segs) { if (t > prog || layers[k] === false) continue; const c = COL[k]; const fresh = Math.max(0, 1 - (prog - t) / 30); const deep = 1 - 0.75 * ((y1 - gy) / (H - gy)); // threads fade with depth, the text below stays readable
        x.strokeStyle = `rgba(${c},${((g > 1 ? 0.16 : 0.3) + fresh * 0.5) * deep})`; x.lineWidth = w * 3.2; x.beginPath(); x.moveTo(x1, y1); x.lineTo(x2, y2); x.stroke();
        x.strokeStyle = `rgba(${c.map((v) => Math.min(255, v + 70))},${(0.55 + fresh * 0.45) * deep})`; x.lineWidth = Math.max(0.5, w * 0.55); x.stroke(); }
      // pulses travelling along the network, like nutrients
      if (prog > 60) { for (let k = 0; k < segs.length; k += 37) { const s = segs[(k + glowT * 3) % segs.length]; if (!s || layers[s[6]] === false || s[5] > prog) continue; const c = COL[s[6]]; const g = x.createRadialGradient(s[2], s[3], 0, s[2], s[3], 7); g.addColorStop(0, `rgba(${c},.9)`); g.addColorStop(1, `rgba(${c},0)`); x.fillStyle = g; x.beginPath(); x.arc(s[2], s[3], 7, 0, 7); x.fill(); } }
      x.globalCompositeOperation = 'source-over';
    };
    let running = false;
    const loop = () => { if (!running || document.hidden) { running = false; return; } prog = Math.min(prog + 2.2, 260); glowT++; paint(); requestAnimationFrame(loop); };
    build();
    if (reduce) { prog = 1e9; paint(); } else new IntersectionObserver(([e]) => { if (e.isIntersecting && !running) { running = true; requestAnimationFrame(loop); } else if (!e.isIntersecting) running = false; }, { threshold: 0.15 }).observe(un);
    document.addEventListener('visibilitychange', () => { if (!document.hidden && !running && un.getBoundingClientRect().top < innerHeight) { running = true; requestAnimationFrame(loop); } });
    addEventListener('resize', () => { build(); paint(); });
    un.addEventListener('click', (e) => { const b = e.target.closest('[data-layer]'); if (!b) return; const on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on); layers[b.dataset.layer] = on; $$(`.node[data-eco="${b.dataset.layer}"]`, un).forEach((n) => { n.style.opacity = on ? '' : '.3'; }); if (reduce) paint(); });
  }

  // ---------- edible vs deadly split ----------
  const db = $('[data-dbl]');
  if (db) {
    const D = JSON.parse(db.dataset.dbl); const sp = $('[data-split]', db); const facts = $('[data-dbl-facts]', db);
    const setX = (p) => sp.style.setProperty('--x', `${Math.max(3, Math.min(97, p))}%`);
    let drag = false; const at = (e) => { const b = sp.getBoundingClientRect(); setX(((e.clientX - b.left) / b.width) * 100); };
    sp.addEventListener('pointerdown', (e) => { drag = true; sp.setPointerCapture(e.pointerId); at(e); }); sp.addEventListener('pointermove', (e) => drag && at(e)); sp.addEventListener('pointerup', () => { drag = false; });
    $('.knob', sp).addEventListener('keydown', (e) => { const cur = parseFloat(getComputedStyle(sp).getPropertyValue('--x')) || 50; if (e.key === 'ArrowLeft') setX(cur - 5); if (e.key === 'ArrowRight') setX(cur + 5); });
    // a gentle hint the first time it is seen
    if (!reduce) vis(sp, () => { let t0 = null; const f = (t) => { t0 ??= t; const k = (t - t0) / 1600; setX(50 + Math.sin(k * Math.PI * 2) * 18 * (1 - k)); if (k < 1 && !drag) requestAnimationFrame(f); else if (!drag) setX(50); }; requestAnimationFrame(f); }, 0.5);
    db.addEventListener('click', (e) => { const b = e.target.closest('[data-i]'); if (!b) return; const d = D[+b.dataset.i]; $$('[data-i]', db).forEach((x) => x.setAttribute('aria-pressed', x === b));
      const im = (k) => $(`img[data-x="${k}"]`, sp); im('a').src = d.a[1]; im('a').alt = d.a[0]; im('b').src = d.b[1]; im('b').alt = d.b[0];
      $('[data-x="an"]', sp).textContent = d.a[0]; $('[data-x="bn"]', sp).textContent = d.b[0]; const ae = $('[data-x="ae"]', sp), be = $('[data-x="be"]', sp); ae.className = `safe s-${d.a[3]}`; ae.textContent = d.a[4]; be.className = `safe s-${d.b[3]}`; be.textContent = d.b[4];
      facts.innerHTML = d.rows.map(([k, a, b2]) => `<div><small class="mono muted">${esc(k)}</small><div class="row"><div${a !== b2 ? ' class="diff"' : ''}>${esc(a)}</div><div${a !== b2 ? ' class="diff"' : ''}>${esc(b2)}</div></div></div>`).join('') + `<a class="btn ghost" href="${d.cmp}">${esc($('[data-dbl-cmp]', db)?.textContent || '')}</a>`; setX(50); });
  }

  // ---------- spore prints draw themselves ----------
  const pr = $('[data-prints]'); if (pr) { if (reduce) pr.classList.add('in'); else vis(pr, () => pr.classList.add('in'), 0.3); }

  // ---------- tilting cards ----------
  if (!reduce && matchMedia('(hover: hover)').matches) {
    document.addEventListener('pointermove', (e) => { const c = e.target.closest?.('.card'); if (!c) return; const b = c.getBoundingClientRect(); const mx = (e.clientX - b.left) / b.width, my = (e.clientY - b.top) / b.height; c.style.transform = `perspective(800px) rotateX(${(0.5 - my) * 6}deg) rotateY(${(mx - 0.5) * 8}deg) translateY(-3px)`; c.style.setProperty('--mx', `${mx * 100}%`); c.style.setProperty('--my', `${my * 100}%`); }, { passive: true });
    document.addEventListener('pointerout', (e) => { const c = e.target.closest?.('.card'); if (c && !c.contains(e.relatedTarget)) c.style.transform = ''; });
  }
  void fill;
}
