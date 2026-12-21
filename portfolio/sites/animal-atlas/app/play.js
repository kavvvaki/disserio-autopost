// Engagement: 3D deck ring, animal of the day (local date), daily pack + collection, guess-the-animal quiz.
import { entitySlug } from '../slug.mjs';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

export function initPlay(cfg) {
  const loc = cfg.loc; const X = cfg.x;
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const cap = (s) => (s ? s.charAt(0).toLocaleUpperCase(loc) + s.slice(1) : s);
  const thumb = (img, ih, w) => { if (!img || !ih) return ''; const e = encodeURIComponent(img); const ext = img.split('.').pop().toLowerCase(); return `https://upload.wikimedia.org/wikipedia/commons/thumb/${ih[0]}/${ih}/${e}/${w}px-${e}${ext === 'svg' ? '.png' : /tiff?/.test(ext) ? '.jpg' : ''}`; };
  const href = (id, name, g) => `/${loc}/${g}/${entitySlug(cap(name), id)}/`;
  const store = { get: (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };
  const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const dayIndex = () => { const d = new Date(); return Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())) / 864e5); };
  const untilMidnight = () => { const d = new Date(); const m = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1); return m - d; };
  const hms = (ms) => { const s = Math.max(0, Math.floor(ms / 1000)); return [s / 3600, (s % 3600) / 60, s % 60].map((x) => String(Math.floor(x)).padStart(2, '0')).join(':'); };
  const pool = (kind) => fetch(`/s/${kind}-${loc}.json`).then((r) => (r.ok ? r.json() : []));
  // card markup for pool rows [id, name, tn, g, s, img, ih, th]
  const cardHTML = (row, { cls = '', link = true } = {}) => {
    const [id, name, tn, g, s0, img, ih, th] = row; const s = s0 || 'NE'; const st = cfg.st[s] || ['', ''];
    const tag = link ? 'a' : 'div';
    return `<${tag} class="card th-${th || 'carn'} r-${s} ${cls}"${link ? ` href="${href(id, name, g)}"` : ''}><div class="card-in"><div class="c-face c-front"><div class="c-top"><svg class="c-emb" aria-hidden="true"><use href="#e-${cfg.em[th] || 'paw'}"/></svg><span class="c-name">${esc(cap(name))}</span><span class="c-gem">${s}</span></div><div class="c-art"${cls.includes('big') ? ` style="--bg:url('${thumb(img, ih, 60)}')"` : ''}><img src="${thumb(img, ih, 330)}" alt="${esc(cap(name))}" loading="lazy" decoding="async"></div><div class="c-type"><i>${esc(tn)}</i></div><p class="c-geo">${esc(cfg.g[g] || '')}</p><div class="c-foot"><span>№ ${id}</span><span class="c-rar">${esc(st[1])}</span></div><span class="c-foil"></span><span class="c-glare"></span></div></div></${tag}>`;
  };

  // ---------- 3D ring deck ----------
  const ring = $('[data-ring]');
  if (ring) {
    const slots = $$('.ring-slot', ring); const n = slots.length; let rot = 0, vel = reduce ? 0 : -0.06, drag = null, last = 0, moved = 0, raf = 0, hover = false;
    const paint = () => { ring.style.setProperty('--rot', `${rot}deg`); const step = 360 / n; slots.forEach((el, i) => { const a = ((((i * step + rot) % 360) + 540) % 360) - 180; el.style.setProperty('--z', String(Math.round(100 - Math.abs(a)))); el.classList.toggle('front', Math.abs(a) < step / 2); const aa = Math.abs(a); el.style.opacity = aa > 82 ? '0' : String(Math.max(0.35, 1 - aa / 130)); el.style.visibility = aa > 82 ? 'hidden' : 'visible'; }); };
    const tick = (t) => { raf = requestAnimationFrame(tick); const dt = Math.min(50, t - (last || t)); last = t; if (!drag) { if (!hover) rot += vel * dt * 0.4; vel += ((reduce ? 0 : -0.06) - vel) * 0.02; } paint(); };
    const vis = new IntersectionObserver(([e]) => { if (e.isIntersecting) { last = 0; raf = requestAnimationFrame(tick); } else cancelAnimationFrame(raf); }); vis.observe(ring);
    ring.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, r: rot, t: performance.now() }; moved = 0; ring.setPointerCapture(e.pointerId); });
    ring.addEventListener('pointermove', (e) => { if (!drag) return; const dx = e.clientX - drag.x; moved = Math.max(moved, Math.abs(dx)); const nr = drag.r + dx * 0.35; vel = (nr - rot) / 16; rot = nr; });
    const end = () => { drag = null; }; ring.addEventListener('pointerup', end); ring.addEventListener('pointercancel', end);
    ring.addEventListener('click', (e) => { if (moved > 6) { e.preventDefault(); e.stopPropagation(); } }, true);
    ring.addEventListener('mouseenter', () => { hover = true; }); ring.addEventListener('mouseleave', () => { hover = false; });
    paint();
  }

  // ---------- animal of the day ----------
  const dayEl = $('[data-day]');
  const cd = $('[data-countdown]');
  if (cd) { const up = () => { cd.textContent = hms(untilMidnight()); }; up(); setInterval(up, 1000); }
  const t = $('[data-today]'); if (t) { try { t.textContent = new Date().toLocaleDateString(loc, { day: 'numeric', month: 'long' }); } catch { t.textContent = today(); } }
  if (dayEl) {
    pool('day').then((list) => {
      if (!list.length) return;
      const r = list[dayIndex() % list.length]; const [id, name, tn, g, s, img, ih, th, desc, m, len, life, ct] = r;
      const link = href(id, name, g);
      if ($('[data-day-link]').getAttribute('href') !== link) {
        $('.day2-card', dayEl).innerHTML = cardHTML([id, name, tn, g, s, img, ih, th], { cls: 'big', link: true });
        $('[data-day-name]').textContent = cap(name); const lt = $('[data-day-latin]'); if (lt) lt.textContent = tn;
        $('[data-day-desc]').textContent = cap(desc || ''); $('[data-day-link]').setAttribute('href', link);
        const fmt = (v, u) => `${new Intl.NumberFormat(loc, { maximumFractionDigits: v < 10 ? 1 : 0 }).format(v)} ${u}`;
        const f = cfg.f; const imp = cfg.units === 'imperial';
        const rows = [[f.weight, m ? (imp ? fmt(m / 0.4536, f.lb) : m < 1 ? fmt(m * 1000, f.g) : fmt(m, f.kg)) : ''], [f.length, len ? (imp ? fmt(len / 30.48, f.ft) : len < 100 ? fmt(len, f.cm) : fmt(len / 100, f.m)) : ''], [f.lifespan, life ? fmt(life, f.yr) : ''], [X.where, (ct || '').split(',').filter(Boolean).map((c) => X[c]).join(', ')]].filter(([, v]) => v);
        $('[data-day-facts]').innerHTML = rows.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('');
      }
    });
    const sh = $('[data-share]', dayEl);
    if (sh) sh.addEventListener('click', async () => { const url = new URL($('[data-day-link]').getAttribute('href'), location.href).href; const title = `${X.dayTitle}: ${$('[data-day-name]').textContent}`; try { if (navigator.share) await navigator.share({ title, url }); else { await navigator.clipboard.writeText(url); sh.textContent = X.copied; } } catch {} });
  }

  // ---------- collection helpers ----------
  const col = () => store.get('fy.col', {});
  const ringEl = $('[data-col-ring]');
  if (ringEl) pool('pack').then((p) => { const c = col(); const n = p.filter((r) => c[r[0]]).length; $('[data-col-n]').textContent = n; ringEl.style.strokeDasharray = `${Math.max(0.5, (n / Math.max(1, p.length)) * 100)} 100`; });

  // ---------- daily pack ----------
  const pk = $('[data-pack]');
  if (pk) {
    const msg = $('[data-pack-msg]', pk); const box = $('[data-pack-open]', pk); const holder = $('.pack-cards', pk);
    const seedOf = () => { let salt = store.get('fy.salt', 0); if (!salt) { salt = Math.floor(Math.random() * 1e9); store.set('fy.salt', salt); } let h = salt; for (const ch of today()) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; };
    const rng = (seed) => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2 ** 32; };
    const draw = (p) => { const r = rng(seedOf()); const tiers = { c: p.filter((x) => ['LC', 'NE', 'DD', ''].includes(x[4] || '')), u: p.filter((x) => x[4] === 'NT'), r: p.filter((x) => x[4] === 'VU'), e: p.filter((x) => x[4] === 'EN'), l: p.filter((x) => x[4] === 'CR' || x[4] === 'EW') };
      const out = []; const used = new Set();
      while (out.length < 5) { const q = r(); const t = q < 0.52 ? 'c' : q < 0.7 ? 'u' : q < 0.85 ? 'r' : q < 0.95 ? 'e' : 'l'; const arr = tiers[t].length ? tiers[t] : tiers.c; const pick = arr[Math.floor(r() * arr.length)]; if (!used.has(pick[0])) { used.add(pick[0]); out.push(pick); } }
      return out; };
    const countdown = () => { const up = () => { msg.textContent = `${X.packDone} ${hms(untilMidnight())}`; }; up(); setInterval(up, 1000); };
    const show = (cards, fresh) => {
      box.hidden = true; holder.hidden = false; const c = col();
      holder.innerHTML = cards.map((row, i) => `<div class="pack-slot${fresh ? ' down' : ''}" style="--i:${i}">${cardHTML(row, { link: !fresh })}${!c[row[0]] || fresh ? `<span class="pack-new">${esc(X.packNew)}</span>` : ''}<div class="pack-back" aria-hidden="true"><span>Faun<i>ary</i></span></div></div>`).join('');
      if (fresh) { msg.textContent = X.packTap; $$('.pack-slot', holder).forEach((el, i) => el.addEventListener('click', () => { if (!el.classList.contains('down')) return; el.classList.remove('down'); const row = cards[i]; const cc = col(); cc[row[0]] = today(); store.set('fy.col', cc); setTimeout(() => { const a = el.querySelector('.card'); a.outerHTML = cardHTML(row, { link: true }); }, 450); if (!$$('.pack-slot.down', holder).length) countdown(); }, { once: false })); }
      else countdown();
    };
    pool('pack').then((p) => {
      if (!p.length) return; const done = store.get('fy.pack', null);
      if (done && done.date === today()) { show(done.ids.map((id) => p.find((r) => r[0] === id)).filter(Boolean), false); return; }
      box.addEventListener('click', () => { const cards = draw(p); store.set('fy.pack', { date: today(), ids: cards.map((r) => r[0]) }); box.classList.add('opening'); setTimeout(() => show(cards, true), reduce ? 0 : 700); });
    });
  }

  // ---------- collection page ----------
  const cl = $('[data-coll]');
  if (cl) pool('pack').then((p) => {
    const c = col(); const own = p.filter((r) => c[r[0]]);
    $('[data-coll-sum]', cl).textContent = X.collected.replace('{n}', own.length).replace('{t}', p.length);
    if (!own.length) { $('.coll-empty', cl).hidden = false; return; }
    const by = {}; for (const r of p) { const k = r[3]; by[k] = by[k] || [0, 0]; by[k][1]++; if (c[r[0]]) by[k][0]++; }
    let filter = '';
    const render = () => { $('[data-coll-grid]', cl).innerHTML = own.filter((r) => !filter || r[3] === filter).sort((a, b) => (c[b[0]] || '').localeCompare(c[a[0]] || '')).map((r) => cardHTML(r)).join(''); };
    $('[data-coll-groups]', cl).innerHTML = `<button class="chip on" data-f="">${esc(X.collAll)}</button>` + Object.entries(by).filter(([, v]) => v[0]).map(([g, v]) => `<button class="chip" data-f="${g}">${esc(cfg.gp[g] || g)} <b>${v[0]}/${v[1]}</b></button>`).join('');
    $$('[data-f]', cl).forEach((b) => b.addEventListener('click', () => { filter = b.dataset.f; $$('[data-f]', cl).forEach((x) => x.classList.toggle('on', x === b)); render(); }));
    render();
  });

  // ---------- quiz ----------
  const qz = $('[data-quiz]');
  if (qz) pool('pack').then((p) => {
    const ok = p.filter((r) => r[5]); const N = 10; let i = 0, score = 0, cur = null, locked = false;
    const best = () => store.get('fy.quizBest', 0); $('[data-quiz-best]', qz).textContent = best();
    const img = $('[data-quiz-img]', qz), opts = $('[data-quiz-opts]', qz), fb = $('[data-quiz-fb]', qz);
    const rnd = (a) => a[Math.floor(Math.random() * a.length)];
    const round = () => {
      locked = false; fb.textContent = ''; fb.className = 'quiz-fb';
      cur = rnd(ok.slice(0, 1200)); const same = ok.filter((r) => r[3] === cur[3] && r[0] !== cur[0]); const others = new Set();
      while (others.size < 3) others.add(rnd(same.length > 6 ? same : ok));
      const choices = [cur, ...others].sort(() => Math.random() - 0.5);
      img.src = thumb(cur[5], cur[6], 500); img.alt = ''; $('[data-quiz-step]', qz).textContent = X.quizOf.replace('{n}', i + 1).replace('{t}', N);
      opts.innerHTML = choices.map((r) => `<button type="button" data-id="${r[0]}">${esc(cap(r[1]))}</button>`).join('');
      $$('button', opts).forEach((b) => b.addEventListener('click', () => {
        if (locked) return; locked = true; const right = +b.dataset.id === cur[0];
        if (right) score++; $('[data-quiz-score]', qz).textContent = score;
        b.classList.add(right ? 'ok' : 'bad'); $$('button', opts).forEach((x) => { if (+x.dataset.id === cur[0]) x.classList.add('ok'); });
        fb.innerHTML = right ? esc(X.quizRight) : `${esc(X.quizWrong)} <a href="${href(cur[0], cur[1], cur[3])}">${esc(cap(cur[1]))}</a>`; fb.classList.add(right ? 'ok' : 'bad');
        setTimeout(() => { i++; if (i < N) round(); else finish(); }, right ? 900 : 1800);
      }));
    };
    const finish = () => { if (score > best()) store.set('fy.quizBest', score); $('[data-quiz-best]', qz).textContent = best(); opts.innerHTML = ''; fb.className = 'quiz-fb ok'; fb.textContent = `${X.quizScore}: ${score} / ${N}`; $('.quiz-end', qz).hidden = false; };
    $('[data-quiz-start]', qz).addEventListener('click', (e) => { e.currentTarget.hidden = true; qz.classList.add('on'); i = 0; score = 0; round(); });
    $('[data-quiz-again]', qz).addEventListener('click', () => { $('.quiz-end', qz).hidden = true; i = 0; score = 0; $('[data-quiz-score]', qz).textContent = 0; round(); });
  });
}
