// Species profile interactions: hero depth, section nav, tabs, charts, family graph, lightbox, lazy map.
import { entitySlug } from '../slug.mjs';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
const loc = document.documentElement.lang;
const read = (id) => { try { return JSON.parse(document.getElementById(id).textContent); } catch { return null; } };

// ---------- hero depth + pointer light + scroll ----------
const hero = $('[data-hero]'); const mediaEl = hero && $('.pf-media', hero);
if (hero && mediaEl && !reduce) {
  let raf = 0, mx = 0, my = 0, sc = 0;
  const paint = () => { raf = 0; mediaEl.style.setProperty('--mx', mx.toFixed(3)); mediaEl.style.setProperty('--my', my.toFixed(3)); mediaEl.style.setProperty('--sc', sc.toFixed(3)); };
  const ask = () => { if (!raf) raf = requestAnimationFrame(paint); };
  if (fine) {
    hero.addEventListener('pointermove', (e) => { const b = hero.getBoundingClientRect(); mx = (e.clientX - b.left) / b.width - 0.5; my = (e.clientY - b.top) / b.height - 0.5; ask(); }, { passive: true });
    hero.addEventListener('pointerleave', () => { mx = 0; my = 0; ask(); });
  }
  addEventListener('scroll', () => { const h = hero.offsetHeight; sc = Math.min(1, Math.max(0, scrollY / h)); ask(); document.body.classList.toggle('scrolled', scrollY > 40); }, { passive: true });
}

// ---------- tabs (generic, accessible) ----------
function tabs(list) {
  const btns = $$('[role="tab"]', list); const ind = $('.tab-ind', list);
  const move = (b) => { if (!ind) return; ind.style.setProperty('--x', `${b.offsetLeft}px`); ind.style.setProperty('--w', `${b.offsetWidth}px`); };
  const sel = (b, focus) => {
    btns.forEach((x) => { const on = x === b; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; const p = document.getElementById(x.getAttribute('aria-controls')); if (p) p.hidden = !on; });
    move(b); if (focus) b.focus();
    const p = document.getElementById(b.getAttribute('aria-controls')); const ch = p && $('.ch', p); if (ch) { ch.classList.remove('on'); requestAnimationFrame(() => requestAnimationFrame(() => ch.classList.add('on'))); }
  };
  btns.forEach((b, i) => { b.addEventListener('click', () => sel(b)); b.addEventListener('keydown', (e) => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { e.preventDefault(); sel(btns[(i + d + btns.length) % btns.length], true); } }); });
  const cur = btns.find((b) => b.getAttribute('aria-selected') === 'true') || btns[0]; requestAnimationFrame(() => move(cur));
  addEventListener('resize', () => move(btns.find((b) => b.getAttribute('aria-selected') === 'true') || btns[0]));
}
$$('.tabs').forEach(tabs);

// ---------- section nav: scrollspy with sliding indicator ----------
const nav = $('.pf-nav-in');
if (nav) {
  const links = $$('a', nav); const ind = $('.pf-ind', nav);
  const secs = links.map((a) => document.getElementById(a.hash.slice(1))).filter(Boolean);
  const set = (a) => { links.forEach((x) => x.classList.toggle('on', x === a)); if (a) { ind.style.setProperty('--x', `${a.offsetLeft}px`); ind.style.setProperty('--w', `${a.offsetWidth}px`); if (nav.scrollWidth > nav.clientWidth) nav.scrollTo({ left: a.offsetLeft - 40, behavior: reduce ? 'auto' : 'smooth' }); } };
  const spy = () => { let cur = null; for (const s of secs) if (s.getBoundingClientRect().top < 180) cur = s; set(cur ? links.find((a) => a.hash === `#${cur.id}`) : null); };
  addEventListener('scroll', () => requestAnimationFrame(spy), { passive: true }); spy();
}

// ---------- reveals + charts on view ----------
const io = new IntersectionObserver((es) => es.forEach((e) => { if (!e.isIntersecting) return; e.target.classList.add('in'); if (e.target.matches('.ch')) e.target.classList.add('on'); if (e.target.matches('.lad')) e.target.classList.add('in'); io.unobserve(e.target); }), { rootMargin: '0px 0px -12% 0px' });
$$('.ch, .lad').forEach((el) => io.observe(el));
if (!reduce) $$('.pf-sec .pf-h, .id-status, .facts-grid, .lay, .mosaic, .ft').forEach((el) => { el.classList.add('rv2'); io.observe(el); });
if (reduce) $$('.ch').forEach((c) => c.classList.add('on'));
// count-up for plain integers
if (!reduce) $$('.fact b[data-count]').forEach((b) => { const v = b.dataset.count; if (!/^\d+$/.test(v)) return; const n = +v; b.textContent = '0';
  const o = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; o.disconnect(); const t0 = performance.now(); const step = (t) => { const k = Math.min(1, (t - t0) / 1200); b.textContent = String(Math.round(n * (1 - (1 - k) ** 3))); if (k < 1) requestAnimationFrame(step); }; requestAnimationFrame(step); }); o.observe(b); });

// ---------- family graph: radial tree, one genus expanded at a time ----------
const fd = read('family-data'); const ft = $('[data-graph]');
if (fd && ft) {
  ft.classList.add('js');
  const esc = (s) => String(s || '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const lbl = (x) => { const s = x.l?.[loc] || ''; return s ? s.charAt(0).toLocaleUpperCase(loc) + s.slice(1) : ''; };
  // tree: root → subfamilies (named only) → genera → species
  const root = { id: 'root', kind: 'root', latin: fd.tn, label: lbl(fd) || fd.tn, kids: [] };
  for (const S of fd.subs) {
    const genera = S.genera.filter((G) => G.tn);
    if (!genera.length) continue;
    const sn = S.tn ? { id: `s${S.id}`, kind: 'sub', latin: S.tn, label: lbl(S) || S.tn, parent: root, kids: [] } : root;
    if (sn !== root) root.kids.push(sn);
    for (const G of genera) {
      const gn = { id: `g${G.id}`, kind: 'genus', latin: G.tn, label: G.tn, parent: sn, kids: [] }; sn.kids.push(gn);
      for (const x of G.species) gn.kids.push({ id: `x${x.id}`, kind: 'sp', latin: x.tn, label: lbl(x) || x.tn, parent: gn, data: x, kids: [] });
    }
  }
  const all = []; const walk = (n) => { all.push(n); n.kids.forEach(walk); }; walk(root);
  const curNode = all.find((n) => n.data && n.data.id === fd.current);
  let open = curNode ? curNode.parent : null;
  const W = 760, C = W / 2, RAD = { root: 0, sub: 120, genus: 225, sp: 320 };
  const svgEl = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svgEl.setAttribute('viewBox', `-60 -60 ${W + 120} ${W + 120}`); svgEl.setAttribute('role', 'img'); svgEl.setAttribute('aria-label', fd.tn);
  $('.ft-svg', ft).append(svgEl);
  const gLinks = document.createElementNS(svgEl.namespaceURI, 'g'), gNodes = document.createElementNS(svgEl.namespaceURI, 'g'); svgEl.append(gLinks, gNodes);
  const nodeEls = {};
  const layout = () => {
    // leaves: genera (collapsed) or species of the open genus; open genus gets extra angular room
    const leaves = []; const vis = (n) => n.kind === 'sp' ? n.parent === open : true;
    const visit = (n) => { const ks = n.kids.filter(vis); if (!ks.length || n.kind === 'sp') leaves.push(n); else ks.forEach(visit); }; visit(root);
    const wt = (n) => (n.kind === 'sp' ? 1.6 : 1); const tot = leaves.reduce((a, n) => a + wt(n), 0); let acc = 0;
    for (const n of leaves) { n.a = ((acc + wt(n) / 2) / tot) * Math.PI * 2 - Math.PI / 2; acc += wt(n); }
    const up = (n) => { const ks = n.kids.filter(vis); if (ks.length && n.kind !== 'sp') { ks.forEach(up); n.a = (ks[0].a + ks[ks.length - 1].a) / 2; } };
    up(root);
    for (const n of all) { n.on = n.kind !== 'sp' || n.parent === open; n.r = n.kind === 'sub' ? RAD.sub : n.kind === 'genus' ? (n.parent === root ? RAD.sub + 50 : RAD.genus) : RAD[n.kind]; if (!n.on) { n.a = n.parent.a; n.r = n.parent.r; } }
  };
  const xy = (n) => (n.kind === 'root' ? [C, C] : [C + Math.cos(n.a) * n.r, C + Math.sin(n.a) * n.r]);
  const draw = () => {
    layout();
    gLinks.innerHTML = all.filter((n) => n.parent && n.on).map((n) => { const [x0, y0] = xy(n.parent), [x1, y1] = xy(n); const rm = (n.parent.r + n.r) / 2; const c0 = n.parent.kind === 'root' ? [C, C] : [C + Math.cos(n.parent.a) * rm, C + Math.sin(n.parent.a) * rm]; const c1 = [C + Math.cos(n.a) * rm, C + Math.sin(n.a) * rm];
      const hot = curNode && (() => { let p = curNode; while (p) { if (p === n) return true; p = p.parent; } return false; })();
      return `<path class="link${hot ? ' hot' : ''}${n.kind === 'sp' ? ' sp' : ''}" d="M${x0},${y0}C${c0[0]},${c0[1]} ${c1[0]},${c1[1]} ${x1},${y1}"/>`; }).join('');
    for (const n of all) {
      let el = nodeEls[n.id];
      if (!el) { el = document.createElementNS(svgEl.namespaceURI, 'g'); el.setAttribute('tabindex', '0'); el.setAttribute('role', 'button'); el.dataset.id = n.id; gNodes.append(el); nodeEls[n.id] = el;
        el.addEventListener('click', () => pick(n)); el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(n); } });
        if (fine) el.addEventListener('mouseenter', () => show(n)); }
      const [x, y] = xy(n); const deg = (n.a * 180) / Math.PI; const flip = Math.cos(n.a) < 0;
      const cur = n === curNode; const r0 = n.kind === 'root' ? 30 : n.kind === 'sub' ? 7 : n.kind === 'genus' ? (n === open ? 7 : 5) : cur ? 6 : 4;
      const t = n.kind === 'root' ? `<text text-anchor="middle" dy="5">${esc(n.latin)}</text>` : n.kind === 'sp' || n.kind === 'genus' ? `<text transform="rotate(${flip ? deg + 180 : deg})" x="${flip ? -12 : 12}" text-anchor="${flip ? 'end' : 'start'}" dy="4">${esc(n.kind === 'genus' ? `${n.latin} · ${n.kids.length}` : n.label)}</text>` : `<text y="-14" text-anchor="middle">${esc(n.latin)}</text>`;
      el.setAttribute('class', `node ${n.kind === 'sp' ? 'sp' : n.kind}${cur ? ' cur' : ''}${n === open ? ' open' : ''}${n.on ? '' : ' off'}`);
      el.style.transform = `translate(${x}px, ${y}px)`;
      el.innerHTML = `<circle r="${r0}"/>${t}`;
      el.setAttribute('aria-label', n.label || n.latin); if (!n.on) el.setAttribute('tabindex', '-1'); else el.setAttribute('tabindex', '0');
    }
  };
  const side = $('.ft-side', ft);
  const thumbUrl = (x, w = 500) => { if (!x.img || !x.ih) return ''; const e = encodeURIComponent(x.img); const ext = x.img.split('.').pop().toLowerCase(); return `https://upload.wikimedia.org/wikipedia/commons/thumb/${x.ih[0]}/${x.ih}/${e}/${w}px-${e}${ext === 'svg' ? '.png' : /tiff?/.test(ext) ? '.jpg' : ''}`; };
  const rank = { root: ft.dataset.family || '', sub: ft.dataset.subfamily || '', genus: ft.dataset.genus || '' };
  const show = (n) => {
    if (n.kind === 'sp') { const x = n.data; const own = lbl(x); const href = `/${own ? loc : 'en'}/${x.g}/${entitySlug(own || x.l?.en || x.tn, x.id)}/`;
      side.innerHTML = `${x.img ? `<img src="${thumbUrl(x)}" alt="${esc(n.label)}" loading="lazy">` : ''}<h4>${esc(n.label)}</h4><i>${esc(x.tn)}</i><p>${esc(rank.genus)} <i>${esc(n.parent.latin)}</i></p>${x.id === fd.current ? '' : `<a class="btn" href="${href}">${esc(ft.dataset.open || '→')} →</a>`}`;
    } else { const cnt = all.filter((m) => { if (m.kind !== 'sp') return false; let p = m.parent; while (p) { if (p === n) return true; p = p.parent; } return false; }).length;
      side.innerHTML = `<p class="lbl">${esc(rank[n.kind] || '')}</p><h4><i>${esc(n.latin)}</i></h4>${n.label !== n.latin ? `<p>${esc(n.label)}</p>` : ''}<p>${esc((ft.dataset.speciesn || '%n').replace('%n', cnt))}</p>`; }
  };
  const pick = (n) => { if (n.kind === 'genus') { open = open === n ? null : n; draw(); } show(n); };
  draw(); show(curNode || root);
}

// ---------- lightbox ----------
const lbData = read('lb-data'); const lb = $('dialog.lb');
if (lbData && lb) {
  let k = 0; const img = $('img', lb), cap = $('.lb-cap', lb), src = $('.lb-src', lb);
  const draw = () => { const d = lbData[k]; img.src = d.src; img.alt = d.alt; cap.textContent = d.cap; src.href = d.href; img.style.animation = 'none'; void img.offsetWidth; img.style.animation = ''; };
  const go = (d) => { k = (k + d + lbData.length) % lbData.length; draw(); };
  $$('[data-lb]').forEach((b) => b.addEventListener('click', () => { k = +b.dataset.lb; draw(); lb.showModal(); }));
  $('.lb-x', lb).onclick = () => lb.close(); $('.lb-p', lb).onclick = () => go(-1); $('.lb-n', lb).onclick = () => go(1);
  lb.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') go(-1); if (e.key === 'ArrowRight') go(1); });
  lb.addEventListener('click', (e) => { if (e.target === lb || e.target.tagName === 'FIGURE') lb.close(); });
  let sx = 0; lb.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; }, { passive: true }); lb.addEventListener('touchend', (e) => { const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1); });
}

// ---------- map (lazy) ----------
const mapEl = $('[data-map]'); const mapSrc = document.currentScript?.dataset.map || $('script[data-map]')?.dataset.map;
if (mapEl && mapSrc) {
  const o = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; o.disconnect(); import(mapSrc).then((m) => m.mount(mapEl, read('range-data'))).catch((err) => { mapEl.querySelector('.map-skel span').textContent = String(err.message || err); }); }, { rootMargin: '400px' });
  o.observe(mapEl);
}
