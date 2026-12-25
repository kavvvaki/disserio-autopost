// GameNexus v2 client: search suggestions, hero carousel, quick play, library (localStorage), catalog, board games.
import { COLOR, TABLE_COLORS, SOLO, MULTI, COOP, session, lead, hash, deal, kidsOk } from '../engine/model.mjs';

const C = window.GN || {}; const c = C.c || {};
const $ = (s, r = document) => r.querySelector(s); const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const fill = (s, v) => String(s).replace(/\{(\w+)\}/g, (m, k) => (v[k] != null ? v[k] : m));
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } } };
const LIST = 'gn-list', PLATS = 'gn-plats';
const list = () => store.get(LIST, {});
const setStatus = (id, st) => { const l = list(); if (!st || l[id] === st) delete l[id]; else l[id] = st; store.set(LIST, l); badge(); return l[id] || null; };
const dur = (m) => (m >= 90 ? fill(c.h, { n: (Math.round((m / 60) * 2) / 2).toLocaleString(C.loc) }) : fill(c.min, { n: m }));
const players = (t) => (t.pmax ? (t.pmax === t.pmin ? fill(c.playersN, { a: t.pmin }) : fill(c.players, { a: t.pmin, b: t.pmax })) : fill(c.playersPlus, { a: t.pmin }));
const tlen = (t) => (t.min ? (t.max && t.max !== t.min ? `${t.min}–${dur(t.max)}` : dur(t.min)) : dur(session(t)));
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const MEEPLE = '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a3 3 0 0 1 3 3c0 1.2-.7 2.2-1.6 2.7l5.6 2.3c.9.4 1.2 1.5.6 2.3l-1.6 1.9 1.9 5.8H14l-2-3.5L10 21H4.1l1.9-5.8-1.6-1.9c-.6-.8-.3-1.9.6-2.3l5.6-2.3A3 3 0 0 1 12 3z"/></svg>';

function badge() { const n = Object.keys(list()).length; $$('[data-count]').forEach((b) => { b.textContent = n; b.hidden = !n; }); }
badge();
function toast(t) { const d = document.createElement('div'); d.className = 'toast'; d.textContent = t; d.setAttribute('role', 'status'); document.body.appendChild(d); setTimeout(() => d.remove(), 2200); }

let DATA = null;
async function data() {
  if (DATA) return DATA;
  const j = await (await fetch(C.data)).json();
  const games = j.g.map(([id, page, title, d, g, p, m, a, pop, s, dev, ser]) => ({ id, page, title, d, g, p, m, a, pop, s, dev, ser }));
  const table = j.t.map(([id, page, t0, pmin, pmax, a, min, max, pop, s, y]) => ({ id, page, title: t0.charAt(0).toLocaleUpperCase(C.loc) + t0.slice(1), pmin, pmax, a, min, max, pop, s, y }));
  DATA = { games, table, byId: new Map([...games, ...table].map((x) => [x.id, x])) };
  return DATA;
}
const href = (g) => (g.pmin ? (g.page ? C.urls.table + g.page + '/' : `${C.urls.tabletop}#${g.s}`) : (g.page ? C.urls.game + g.page + '/' : `${C.urls.catalog}#${g.s}`));
function gcard(g, size = '', tag = 'a') {
  const grp = lead(g); const h = hash(g.id) >>> 0; const x = [30, 50, 70][h % 3], y = [28, 45, 62][(h >>> 3) % 3], s = [1.04, 1.14, 1.24][(h >>> 6) % 3];
  return `<${tag} class="gc ${size}" ${tag === 'a' ? `href="${href(g)}"` : ''} style="--c:${COLOR[grp]};--x:${x}%;--y:${y}%;--s:${s}" data-id="${g.id}"><img src="/img/g-${grp}.webp" alt="" loading="lazy" decoding="async" width="600" height="800"><span class="gc-g">${esc(C.groups[grp])}</span><span class="gc-y">${esc(g.d.slice(0, 4))}</span><b class="gc-t">${esc(g.title)}</b></${tag}>`;
}
function cover(g, size = '', tag = 'a') {
  const t = g.title; const long = t.length > 26 ? ' long' : t.length > 16 ? ' mid' : '';
  return `<${tag} class="cv ${size}${long}" ${tag === 'a' ? `href="${href(g)}"` : ''} style="--c:${TABLE_COLORS[hash(g.id + 'c') % TABLE_COLORS.length]}" data-p="${hash(g.id) % 6}" data-id="${g.id}"><span class="cv-art" aria-hidden="true"></span><span class="cv-g">${MEEPLE}</span>${g.y ? `<span class="cv-y">${esc(String(g.y).replace(/^0+(?=\d)/, ''))}</span>` : ''}<b class="cv-t">${esc(t)}</b></${tag}>`;
}
const card = (g, s, t) => (g.pmin ? cover(g, s, t) : gcard(g, s, t));
const modes = (g) => [g.m & SOLO && C.modes?.solo, g.m & COOP && C.modes?.coop, g.m & MULTI && C.modes?.multi].filter(Boolean);
const tile = (g, cls = '') => `<li class="tile ${cls}">${card(g)}<span class="tile-m">${g.pmin ? `${esc(players(g))} · ${esc(tlen(g))}` : `${esc(dur(session(g)))}${modes(g).length ? ` · ${esc(modes(g).join(' · '))}` : ''}`}</span></li>`;
const norm = (s = '') => s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '');

// ---------- search with suggestions ----------
const sf = $('[data-search]');
if (sf) {
  const inp = sf.q; const box = $('[data-sugg]', sf); let sel = -1;
  const show = async () => {
    const raw = inp.value.trim(); const qv = norm(raw); if (qv.length < 2) { box.hidden = true; return; }
    const D = await data();
    const hits = [...D.games, ...D.table].filter((x) => norm(x.title).includes(qv) || (x.ser && norm(x.ser).includes(qv)))
      .sort((a, b) => (norm(a.title).startsWith(qv) ? 0 : 1) - (norm(b.title).startsWith(qv) ? 0 : 1) || b.pop - a.pop).slice(0, 7);
    sel = -1;
    box.innerHTML = hits.length ? hits.map((g, i) => `<a href="${href(g)}" role="option" id="sg${i}">${g.pmin ? `<i class="sw" style="--c:${TABLE_COLORS[hash(g.id + 'c') % TABLE_COLORS.length]}"></i>` : `<img src="/img/g-${lead(g)}.webp" alt="" width="36" height="48">`}<span><b>${esc(g.title)}</b><span>${esc(g.pmin ? (C.tableName || '') : C.groups[lead(g)])}${g.d ? ` · ${g.d.slice(0, 4)}` : g.y ? ` · ${g.y}` : ''}</span></span></a>`).join('') + `<a class="all" href="${C.urls.catalog}?q=${encodeURIComponent(raw)}">${esc(C.search.all)}</a>`
      : `<p class="hint" style="padding:10px;margin:0">${esc(C.search.none)}</p>`;
    box.hidden = false;
  };
  let tm; inp.addEventListener('input', () => { clearTimeout(tm); tm = setTimeout(show, 120); });
  inp.addEventListener('focus', () => { if (inp.value.trim().length >= 2) show(); });
  inp.addEventListener('keydown', (e) => {
    const as = $$('a', box); if (box.hidden || !as.length) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + as.length) % as.length; as.forEach((a, i) => a.setAttribute('aria-selected', i === sel)); }
    if (e.key === 'Enter' && sel >= 0) { e.preventDefault(); as[sel].click(); }
    if (e.key === 'Escape') box.hidden = true;
  });
  document.addEventListener('click', (e) => { if (!sf.contains(e.target)) box.hidden = true; });
}

// ---------- hero carousel ----------
const hero = $('[data-hero]');
if (hero) {
  const slides = $$('.slide', hero); const dots = $$('[data-dot]', hero); let i = 0; let timer;
  const go = (n) => { i = (n + slides.length) % slides.length; slides.forEach((s, k) => { const on = k === i; s.classList.toggle('on', on); s.toggleAttribute('aria-hidden', !on); $$('a', s).forEach((a) => (on ? a.removeAttribute('tabindex') : a.setAttribute('tabindex', '-1'))); }); dots.forEach((d, k) => d.setAttribute('aria-current', k === i)); };
  const play = () => { if (reduce) return; clearInterval(timer); timer = setInterval(() => { if (!document.hidden) go(i + 1); }, 7000); };
  const stop = () => clearInterval(timer);
  $('[data-prev]', hero).addEventListener('click', () => { go(i - 1); play(); });
  $('[data-next]', hero).addEventListener('click', () => { go(i + 1); play(); });
  dots.forEach((d) => d.addEventListener('click', () => { go(+d.dataset.dot); play(); }));
  hero.addEventListener('mouseenter', stop); hero.addEventListener('mouseleave', play);
  hero.addEventListener('focusin', stop); hero.addEventListener('focusout', play);
  let x0 = null; hero.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
  hero.addEventListener('touchend', (e) => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) { go(i + (dx < 0 ? 1 : -1) * (document.dir === 'rtl' ? -1 : 1)); play(); } x0 = null; });
  play();
}

// ---------- quick play ----------
const picker = $('[data-picker]');
if (picker) {
  const cards = $('[data-cards]'); const qs = $$('.q', picker); const prog = $('[data-prog]'); let shown = []; let q = null; let seed = Date.now();
  const open = (k) => { qs.forEach((x, n) => { const on = n === k; x.classList.toggle('open', on); $('button', x).setAttribute('aria-expanded', on); }); if (prog && k >= 0) prog.style.width = `${((k + 1) / 3) * 100}%`; };
  qs.forEach((x, n) => {
    $('button', x).addEventListener('click', () => open(x.classList.contains('open') ? -1 : n));
    x.addEventListener('change', (e) => { const lab = e.target.closest('label'); if (!lab) return; $('[data-sel]', x).textContent = lab.textContent.trim(); setTimeout(() => open(n < 2 ? n + 1 : -1), 160); if (n === 2 && prog) prog.style.width = '100%'; });
  });
  const savedPlats = store.get(PLATS, []);
  $$('input[name=plat]', picker).forEach((inp) => { inp.checked = savedPlats.includes(inp.value); });
  const platSum = () => { const v = $$('input[name=plat]:checked', picker).map((inp) => C.plat[inp.value]); $('[data-plats-sum]').textContent = v.length ? v.join(', ') : c.any; };
  platSum();
  picker.addEventListener('change', (e) => { if (e.target.name === 'plat') { store.set(PLATS, $$('input[name=plat]:checked', picker).map((inp) => inp.value)); platSum(); } });
  const read = () => ({ time: picker.time.value, mood: picker.mood.value, company: picker.comp.value, plats: $$('input[name=plat]:checked', picker).map((inp) => inp.value) });
  const why = (g) => [C.why.time[q.time], C.why.mood[q.mood], q.company === 'kids' && !kidsOk(g) ? null : C.why.comp[q.company]].filter(Boolean);
  const pick = (g, i) => {
    const l = list(); const meta = g.pmin ? [players(g), tlen(g)] : [dur(session(g)), modes(g).join(' · ')];
    return `<article class="pick" style="--i:${i}" data-id="${g.id}">${card(g)}<div class="pick-b"><h3><a href="${href(g)}">${esc(g.title)}</a></h3><p class="pick-m">${esc(g.pmin ? C.tableName : C.groups[lead(g)])} · ${meta.filter(Boolean).map(esc).join(' · ')}</p><ul>${why(g).map((w) => `<li>${esc(w)}</li>`).join('')}</ul><div class="pick-a"><button type="button" class="btn sm soft" data-add="${g.id}" aria-pressed="${l[g.id] === 'want'}">${esc(C.status.want)}</button><button type="button" class="btn sm ghost" data-swap="${g.id}">${esc(C.H.swap)}</button></div></div></article>`;
  };
  const skip = () => { const l = list(); return new Set(Object.keys(l).filter((k) => l[k] === 'done' || l[k] === 'dropped')); };
  const draw = (gs) => {
    shown = gs; cards.innerHTML = gs.length ? gs.map(pick).join('') : `<p class="deal-none">${esc(c.none)}</p>`;
    if (!reduce) { cards.classList.remove('dealing'); void cards.offsetWidth; cards.classList.add('dealing'); }
  };
  picker.addEventListener('submit', async (e) => {
    e.preventDefault(); const btn = $('button[type=submit]', picker); btn.disabled = true;
    const D = await data(); q = read(); seed = (Date.now() ^ hash(JSON.stringify(q))) >>> 0;
    draw(deal(D.games, D.table, q, 3, seed, skip())); btn.disabled = false; $('[data-shared]').hidden = true; open(-1);
    $('[data-deal]').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  });
  cards.addEventListener('click', async (e) => {
    const add = e.target.closest('[data-add]'); const sw = e.target.closest('[data-swap]');
    if (add) { const st = setStatus(add.dataset.add, 'want'); add.setAttribute('aria-pressed', st === 'want'); }
    if (sw) {
      const D = await data(); q = q || read(); const ex = skip(); const cur = $$('.pick', cards).map((x) => x.dataset.id); cur.forEach((id) => ex.add(id));
      if (!shown.length) shown = cur.map((id) => D.byId.get(id)).filter(Boolean);
      const was = D.byId.get(sw.dataset.swap);
      const nxt = deal(D.games, D.table, q, 6, ++seed, ex).find((g) => !!g.pmin === !!was?.pmin) || deal(D.games, D.table, q, 1, seed, ex)[0];
      if (!nxt) return; const i = cur.indexOf(sw.dataset.swap); shown[i] = nxt;
      sw.closest('.pick').outerHTML = pick(nxt, i); if (!reduce) cards.children[i].style.animation = 'rise .45s cubic-bezier(.2,.8,.2,1) both';
    }
  });
  $('[data-share]')?.addEventListener('click', async () => {
    const ids = $$('.pick', cards).map((x) => x.dataset.id); const qq = q || read();
    const u = `${location.origin}${location.pathname}?d=${ids.join(',')}&q=${qq.time}.${qq.mood}.${qq.company}`;
    try { if (navigator.share) await navigator.share({ url: u, title: document.title }); else { await navigator.clipboard.writeText(u); toast(c.copied); } } catch { /* cancelled */ }
  });
  const sp = new URLSearchParams(location.search);
  if (sp.get('d')) (async () => {
    const D = await data(); const [time, mood, company] = (sp.get('q') || '60.unwind.duo').split('.');
    q = { time, mood, company, plats: [] };
    ['time', 'mood', 'comp'].forEach((n, k) => { const r = $(`input[name=${n}][value="${CSS.escape([time, mood, company][k] || '')}"]`, picker); if (r) { r.checked = true; $('[data-sel]', qs[k]).textContent = r.closest('label').textContent.trim(); } });
    const gs = sp.get('d').split(',').map((id) => D.byId.get(id)).filter(Boolean).slice(0, 3); if (gs.length) { draw(gs); $('[data-shared]').hidden = false; }
  })();
  const paint = () => $$('[data-add]', cards).forEach((b) => b.setAttribute('aria-pressed', list()[b.dataset.add] === 'want'));
  paint(); addEventListener('pageshow', paint);
}

// ---------- status on game pages and sheets ----------
function bindStatus(box) {
  const id = box.dataset.status; const paint = () => { const s = list()[id]; $$('[data-st]', box).forEach((b) => b.setAttribute('aria-pressed', b.dataset.st === s)); };
  paint(); box.addEventListener('click', (e) => { const b = e.target.closest('[data-st]'); if (b) { setStatus(id, b.dataset.st); paint(); } });
}
$$('[data-status]').forEach(bindStatus);

// ---------- board games ----------
const tf = $('[data-tfilter]');
if (tf) {
  const tq = $('[data-tq]'); const cnt = $('[data-tcount]'); const tpl = cnt.textContent.replace(/\d[\d\s.,\u00a0\u202f]*\d|\d/, '{n}');
  const run = () => {
    const pl = tf.pl.value, du = tf.du.value, age = tf.age.value; const qv = norm(tq.value.trim()); let n = 0;
    $$('[data-tgrid] .tile').forEach((t) => { const ok = (pl === 'any' || (pl === '6' ? +t.dataset.pmax >= 6 : +t.dataset.pmin <= +pl && +t.dataset.pmax >= +pl)) && (du === 'any' || t.dataset.du === du) && (age === 'any' || (t.dataset.age !== '' && +t.dataset.age <= +age)) && (!qv || norm(t.dataset.n).includes(qv)); t.hidden = !ok; if (ok) n++; });
    cnt.textContent = fill(tpl, { n: n.toLocaleString(C.loc) });
  };
  tf.addEventListener('change', run); tq.addEventListener('input', run);
  if (location.hash.length > 1) { const el = document.getElementById(decodeURIComponent(location.hash.slice(1))); if (el) { el.scrollIntoView({ block: 'center' }); el.classList.add('flash'); } }
}

// ---------- catalog ----------
const cf = $('[data-cfilter]');
if (cf) {
  const grid = $('[data-cgrid]'); const more = $('[data-cmore]'); const count = $('[data-ccount]'); let res = []; let n = 49;
  const sp = new URLSearchParams(location.search); if (sp.get('q')) cf.q.value = sp.get('q');
  const run = async (keep) => {
    const D = await data(); const qv = norm(cf.q.value.trim()); const g = cf.g.value; const p = cf.p.value; const s = cf.s.value;
    res = D.games.filter((x) => (!g || x.g.includes(g)) && (!p || x.p.includes(p)) && (!qv || norm(x.title).includes(qv) || (x.dev && norm(x.dev).includes(qv)) || (x.ser && norm(x.ser).includes(qv))));
    res.sort(s === 'new' ? (a, b) => b.d.localeCompare(a.d) : s === 'old' ? (a, b) => a.d.localeCompare(b.d) : s === 'az' ? (a, b) => a.title.localeCompare(b.title, C.loc) : (a, b) => b.pop - a.pop);
    if (!keep) n = 49;
    grid.innerHTML = res.slice(0, n).map((x, i) => tile(x, i === 0 && !qv && res.length > 4 ? 'big' : '')).join('') || `<li class="deal-none">${esc(c.none)}</li>`;
    count.textContent = fill(C.C.count, { n: res.length.toLocaleString(C.loc) }); more.hidden = res.length <= n;
  };
  let tm; cf.addEventListener('input', () => { clearTimeout(tm); tm = setTimeout(() => run(), 160); }); cf.addEventListener('change', (e) => { if (e.target.tagName === 'SELECT') run(); }); cf.addEventListener('submit', (e) => e.preventDefault());
  $$('.gchips [data-g]').forEach((b) => b.addEventListener('click', () => { cf.g.value = b.dataset.g; $$('.gchips [data-g]').forEach((x) => x.setAttribute('aria-pressed', x === b)); run(); }));
  more.addEventListener('click', () => { n += 48; run(true); });
  if (cf.q.value) run();
  const dlg = $('[data-gsheet]'); const body = $('[data-gbody]');
  const LEN = { action: 'm', adventure: 'm', shooter: 'm', platformer: 's', rpg: 'l', strategy: 'l', sim: 'e', racing: 'e', sports: 'e', horror: 's', puzzle: 's', fighting: 'e', party: 'e', story: 's', survival: 'e', roguelike: 'e', mmo: 'e' };
  const openSheet = async (slug) => {
    const D = await data(); const g = D.games.find((x) => x.s === slug); if (!g) return; if (g.page) { location.href = href(g); return; }
    const G = C.Gm; const len = 'smle'[Math.max(...g.g.map((x) => 'smle'.indexOf(LEN[x] || 'm')))];
    const rows = [[G.session, `${esc(dur(session(g)))} <small>${esc(c.est)}</small>`], [G.length, `${esc(C.len[len])} <small>${esc(c.est)}</small>`], [G.modes, esc(modes(g).join(' · '))], [G.platforms, esc(g.p.map((p) => C.plat[p] || p).join(', '))], [G.released, esc(new Intl.DateTimeFormat(C.loc, { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(g.d)))], g.a != null && [G.age, esc(fill(c.age, { n: g.a }))]].filter(Boolean);
    body.innerHTML = `<div class="gs-in">${gcard(g, '', 'div')}<div><h2 id="gs-h">${esc(g.title)}</h2><dl class="facts">${rows.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${v}</dd></div>`).join('')}</dl><div class="status" data-status="${g.id}">${Object.entries(C.status).map(([k, v]) => `<button type="button" class="chip-btn" data-st="${k}">${esc(v)}</button>`).join('')}</div><p class="g-links"><a href="https://www.wikidata.org/wiki/${g.id}" target="_blank" rel="noopener">${esc(c.wikidata)}</a></p><p class="hint">${esc(G.estNote)}</p></div></div>`;
    bindStatus($('[data-status]', body)); dlg.showModal();
  };
  grid.addEventListener('click', (e) => { const a = e.target.closest('a.gc'); if (a && a.hash && a.pathname === location.pathname) { e.preventDefault(); history.replaceState(null, '', a.hash); openSheet(a.hash.slice(1)); } });
  $('[data-close]').addEventListener('click', () => dlg.close()); dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
  if (location.hash.length > 1) openSheet(decodeURIComponent(location.hash.slice(1)));
}

// ---------- my library ----------
const col = $('[data-col]');
if (col) {
  const render = async () => {
    const l = list(); const ids = Object.keys(l); if (!ids.length) { col.innerHTML = `<p class="empty">${esc(C.C.empty)}</p>`; return; }
    const D = await data(); const by = {}; for (const id of ids) { const g = D.byId.get(id); if (g) (by[l[id]] ||= []).push(g); }
    col.innerHTML = Object.keys(C.status).filter((k) => by[k]).map((k) => `<section><h2>${esc(C.status[k])} <small>${by[k].length}</small></h2><ul class="tiles">${by[k].map((g) => `<li class="tile">${card(g)}<select class="tile-m" data-move="${g.id}" aria-label="${esc(g.title)}">${Object.entries(C.status).map(([s, v]) => `<option value="${s}"${s === k ? ' selected' : ''}>${esc(v)}</option>`).join('')}<option value="">×</option></select></li>`).join('')}</ul></section>`).join('');
  };
  render();
  col.addEventListener('change', (e) => { const s = e.target.closest('[data-move]'); if (!s) return; const l = list(); if (s.value) l[s.dataset.move] = s.value; else delete l[s.dataset.move]; store.set(LIST, l); badge(); render(); });
  $('[data-export]').addEventListener('click', () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify({ gamenexus: 1, list: list() }, null, 1)], { type: 'application/json' })); a.download = 'gamenexus-my-games.json'; a.click(); });
  $('[data-import]').addEventListener('change', async (e) => { try { const j = JSON.parse(await e.target.files[0].text()); if (j && j.list && typeof j.list === 'object') { const ok = Object.fromEntries(Object.entries(j.list).filter(([k, v]) => /^Q\d+$/.test(k) && C.status[v])); store.set(LIST, { ...list(), ...ok }); badge(); render(); } } catch { /* not ours */ } });
  $('[data-clear]').addEventListener('click', () => { store.set(LIST, {}); badge(); render(); toast(C.C.cleared); });
}
