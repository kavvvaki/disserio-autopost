// GameNexus v2 client: search suggestions, hero carousel, quick play, library (localStorage), catalog, board games.
import { COLOR, TABLE_COLORS, SOLO, MULTI, COOP, session, lead, hash, deal, kidsOk, similar } from '../engine/model.mjs';
import { WATCH_MAX, basket, plan, targets } from '../engine/buy.mjs';
import { coverOf, headerOf, heroOf, shot, shotCount, hlsOf, storeUrl, mcTone, compact, money, REGIONS } from '../engine/media.mjs';

const C = window.GN || {}; const c = C.c || {};
const $ = (s, r = document) => r.querySelector(s); const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const fill = (s, v) => String(s).replace(/\{(\w+)\}/g, (m, k) => (v[k] != null ? v[k] : m));
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } } };
const LIST = 'gn-list', PLATS = 'gn-plats';
const W3 = C.v3 || {};
const list = () => store.get(LIST, {});
const setStatus = (id, st) => { const l = list(); if (!st || l[id] === st) delete l[id]; else l[id] = st; store.set(LIST, l); badge(); dispatchEvent(new CustomEvent('gn-lib', { detail: { id, st: l[id] || null } })); return l[id] || null; };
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
  const [j, X] = await Promise.all([fetch(C.data).then((r) => r.json()), C.x ? fetch(C.x).then((r) => r.json()).catch(() => ({})) : {}]);
  const games = j.g.map(([id, page, title, d, g, p, m, a, pop, s, dev, ser]) => ({ id, page, title, d, g, p, m, a, pop, s, dev, ser }));
  const table = j.t.map(([id, page, t0, pmin, pmax, a, min, max, pop, s, y]) => ({ id, page, title: t0.charAt(0).toLocaleUpperCase(C.loc) + t0.slice(1), pmin, pmax, a, min, max, pop, s, y }));
  for (const g of games) g.m3 = X[g.id] || null;
  DATA = { games, table, byId: new Map([...games, ...table].map((x) => [x.id, x])) };
  return DATA;
}
const href = (g) => (g.pmin ? (g.page ? C.urls.table + g.page + '/' : `${C.urls.tabletop}#${g.s}`) : (g.page ? C.urls.game + g.page + '/' : `${C.urls.catalog}#${g.s}`));
function gcard(g, size = '', tag = 'a') {
  const grp = lead(g); const m = g.m3; const cv = coverOf(m); const at = tag === 'a' ? `href="${href(g)}"` : '';
  const badges = `${m?.mc ? `<span class="mc ${mcTone(m.mc)}">${m.mc}</span>` : ''}${m?.usd?.[2] ? `<span class="disc">−${m.usd[2]}%</span>` : m?.free ? '<span class="disc free">F2P</span>' : ''}`;
  if (cv) return `<${tag} class="gc real ${cv.kind} ${size}" ${at} style="--c:${COLOR[grp]}" data-id="${g.id}"${m.mv ? ` data-mv="${esc(hlsOf(m))}"` : ''}>${cv.kind !== 'lib' ? `<img class="bg" src="${esc(cv.src)}" alt="" loading="lazy">` : ''}<img class="art" src="${esc(cv.src)}" alt="" loading="lazy" referrerpolicy="no-referrer">${badges}<b class="gc-t">${esc(g.title)}</b></${tag}>`;
  const h = hash(g.id) >>> 0; const x = [30, 50, 70][h % 3], y = [28, 45, 62][(h >>> 3) % 3], s = [1.04, 1.14, 1.24][(h >>> 6) % 3];
  return `<${tag} class="gc ${size}" ${at} style="--c:${COLOR[grp]};--x:${x}%;--y:${y}%;--s:${s}" data-id="${g.id}"><img src="/img/g-${grp}.webp" alt="" loading="lazy" decoding="async" width="600" height="800"><span class="gc-g">${esc(C.groups[grp])}</span><span class="gc-y">${esc(g.d.slice(0, 4))}</span><b class="gc-t">${esc(g.title)}</b></${tag}>`;
}
function cover(g, size = '', tag = 'a') {
  const t = g.title; const long = t.length > 26 ? ' long' : t.length > 16 ? ' mid' : '';
  return `<${tag} class="cv ${size}${long}" ${tag === 'a' ? `href="${href(g)}"` : ''} style="--c:${TABLE_COLORS[hash(g.id + 'c') % TABLE_COLORS.length]}" data-p="${hash(g.id) % 6}" data-id="${g.id}"><span class="cv-art" aria-hidden="true"></span><span class="cv-g">${MEEPLE}</span>${g.y ? `<span class="cv-y">${esc(String(g.y).replace(/^0+(?=\d)/, ''))}</span>` : ''}<b class="cv-t">${esc(t)}</b></${tag}>`;
}
const card = (g, s, t) => (g.pmin ? cover(g, s, t) : gcard(g, s, t));
const modes = (g) => [g.m & SOLO && C.modes?.solo, g.m & COOP && C.modes?.coop, g.m & MULTI && C.modes?.multi].filter(Boolean);
const tile = (g, cls = '') => `<li class="tile ${cls}">${card(g)}<span class="tile-m">${g.pmin ? `${esc(players(g))} · ${esc(tlen(g))}` : `${esc(dur(session(g)))}${modes(g).length ? ` · ${esc(modes(g).join(' · '))}` : ''}`}</span></li>`;
const norm = (s = '') => s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '');
// A game is found by the title on the page and by its original one: «witcher» works on a Russian page too.
const hay = (g) => (g.hay ??= `${norm(g.title)} ${String(g.page || g.s || '').replace(/-/g, ' ')}`);

// ---------- search with suggestions ----------
const sf = $('[data-search]');
if (sf) {
  const inp = sf.q; const box = $('[data-sugg]', sf); let sel = -1;
  const show = async () => {
    const raw = inp.value.trim(); const qv = norm(raw); if (qv.length < 2) { box.hidden = true; return; }
    const D = await data();
    const hits = [...D.games, ...D.table].filter((x) => hay(x).includes(qv) || (x.ser && norm(x.ser).includes(qv)))
      .sort((a, b) => (norm(a.title).startsWith(qv) ? 0 : 1) - (norm(b.title).startsWith(qv) ? 0 : 1) || b.pop - a.pop).slice(0, 7);
    sel = -1;
    box.innerHTML = hits.length ? hits.map((g, i) => `<a href="${href(g)}" role="option" id="sg${i}">${g.pmin ? `<i class="sw" style="--c:${TABLE_COLORS[hash(g.id + 'c') % TABLE_COLORS.length]}"></i>` : `<img src="${esc(coverOf(g.m3)?.src || `/img/g-${lead(g)}.webp`)}" alt="" width="36" height="48" referrerpolicy="no-referrer">`}<span><b>${esc(g.title)}</b><span>${esc(g.pmin ? (C.tableName || '') : C.groups[lead(g)])}${g.d ? ` · ${g.d.slice(0, 4)}` : g.y ? ` · ${g.y}` : ''}</span></span></a>`).join('') + `<a class="all" href="${C.urls.catalog}?q=${encodeURIComponent(raw)}">${esc(C.search.all)}</a>`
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
    res = D.games.filter((x) => (!g || x.g.includes(g)) && (!p || x.p.includes(p)) && (!qv || hay(x).includes(qv) || (x.dev && norm(x.dev).includes(qv)) || (x.ser && norm(x.ser).includes(qv))));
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

// =================== v3: effects, media, prices, XP ===================
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
const fmtN = (n) => compact(n, C.loc);
// XP and levels (local, no account): mini-games give XP; level = floor(sqrt(xp/50)) + 1.
const XPK = 'gn-xp';
const xpGet = () => store.get(XPK, { xp: 0 });
const lvlOf = (xp) => Math.floor(Math.sqrt(xp / 50)) + 1;
const lvlFloor = (l) => 50 * (l - 1) * (l - 1);
function xpPaint() {
  const { xp } = xpGet(); const l = lvlOf(xp); const p = Math.round(((xp - lvlFloor(l)) / (lvlFloor(l + 1) - lvlFloor(l))) * 100);
  $$('[data-lvl]').forEach((a) => { a.hidden = !xp; a.style.setProperty('--p', p); const b = $('[data-lvl-n]', a); if (b) b.textContent = fill(W3.play?.level || 'Lv {n}', { n: l }); a.title = fill(W3.play?.xp || '{n} XP', { n: xp }); });
  const bar = $('[data-xp]'); if (bar && xp) { bar.hidden = false; $('[data-xp-l]', bar).textContent = fill(W3.play.level, { n: l }); $('[data-xp-p]', bar).style.width = `${p}%`; $('[data-xp-n]', bar).textContent = fill(W3.play.xp, { n: xp }); }
}
function xpAdd(n) { const s0 = xpGet(); const l0 = lvlOf(s0.xp); s0.xp += n; store.set(XPK, s0); xpPaint(); dispatchEvent(new CustomEvent('gn-xp')); if (lvlOf(s0.xp) > l0) { confetti(); toast(fill(W3.play.level, { n: lvlOf(s0.xp) })); } }
xpPaint();

function confetti() {
  if (reduce) return; const cv = document.createElement('canvas'); cv.className = 'confetti'; cv.width = innerWidth; cv.height = innerHeight; document.body.appendChild(cv);
  const x = cv.getContext('2d'); const cols = ['#8B5CFF', '#2BD9F5', '#FF7A1A', '#3BE38B', '#FFD24A', '#FF4D6D'];
  const ps = Array.from({ length: 140 }, () => ({ x: innerWidth / 2, y: innerHeight / 3, vx: (Math.random() - 0.5) * 16, vy: Math.random() * -14 - 4, r: Math.random() * 6 + 3, c: cols[(Math.random() * cols.length) | 0], a: Math.random() * 6 }));
  let t = 0; const step = () => { x.clearRect(0, 0, cv.width, cv.height); for (const p of ps) { p.vy += 0.42; p.x += p.vx; p.y += p.vy; p.a += 0.2; x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.fillStyle = p.c; x.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2); x.restore(); } if (++t < 110) requestAnimationFrame(step); else cv.remove(); }; step();
}

// HLS trailers: Safari plays them natively; elsewhere hls.js loads on first use.
let hlsP = null;
const needHls = () => !document.createElement('video').canPlayType('application/vnd.apple.mpegurl');
const loadHls = () => hlsP || (hlsP = new Promise((res, rej) => { const s = document.createElement('script'); s.src = C.hls; s.onload = () => res(window.Hls); s.onerror = rej; document.head.appendChild(s); }));
async function attach(video, url, { low } = {}) {
  if (!needHls()) { video.src = url; return null; }
  const Hls = await loadHls(); if (!Hls?.isSupported()) return null;
  const h = new Hls({ capLevelToPlayerSize: true, startLevel: low ? 3 : -1, maxBufferLength: low ? 8 : 30 }); h.loadSource(url); h.attachMedia(video); return h;
}
function player(url, ttl, poster) {
  const d = document.createElement('div'); d.className = 'pm'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', ttl || '');
  d.innerHTML = `<button type="button" class="x" aria-label="${esc(W3.game?.close || '×')}">×</button><div><p class="pm-t">${esc(ttl || '')}</p><video controls autoplay playsinline ${poster ? `poster="${esc(poster)}"` : ''}></video></div>`;
  document.body.appendChild(d); document.body.style.overflow = 'hidden'; const v = $('video', d); let h = null; attach(v, url).then((x) => { h = x; x?.on?.('hlsError', (_, er) => { if (er.fatal) fail(); }); v.play().catch(() => {}); }).catch(() => fail());
  // Steam's video server is blocked in some countries: say so and offer the same trailer on YouTube.
  let failed = false; const fail = () => { if (failed || !d.isConnected) return; failed = true; h?.destroy(); v.replaceWith(Object.assign(document.createElement('div'), { className: 'pm-fail', innerHTML: `<p>${esc(V4.trailerFail || '')}</p><a class="btn orange" target="_blank" rel="noopener" href="https://www.youtube.com/results?search_query=${encodeURIComponent(`${ttl || ''} trailer`)}">${esc(V4.trailerYt || 'YouTube')}</a>` })); };
  v.addEventListener('error', fail); setTimeout(() => { if (v.readyState < 2) fail(); }, 9000);
  const close = () => { h?.destroy(); v.pause(); d.remove(); document.body.style.overflow = ''; removeEventListener('keydown', key); };
  const key = (e) => { if (e.key === 'Escape') close(); };
  d.addEventListener('click', (e) => { if (e.target === d || e.target.closest('.x')) close(); }); addEventListener('keydown', key); $('.x', d).focus();
}
document.addEventListener('click', (e) => { const b = e.target.closest('[data-trailer]'); if (b && b.dataset.trailer) { e.preventDefault(); player(b.dataset.trailer, b.dataset.title, b.dataset.poster); } });

// Screenshot lightbox
const gal = $('[data-gallery]');
if (gal) {
  const as = $$('a', gal); let i = 0; let d = null;
  const show = () => { $('img', d).src = as[i].href; };
  const close = () => { d?.remove(); d = null; removeEventListener('keydown', key); };
  const key = (e) => { if (!d) return; if (e.key === 'Escape') close(); if (e.key === 'ArrowRight') { i = (i + 1) % as.length; show(); } if (e.key === 'ArrowLeft') { i = (i - 1 + as.length) % as.length; show(); } };
  gal.addEventListener('click', (e) => { const a = e.target.closest('a'); if (!a) return; e.preventDefault(); i = as.indexOf(a);
    d = document.createElement('div'); d.className = 'lb'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true');
    d.innerHTML = `<button type="button" class="x" aria-label="${esc(W3.game.close)}">×</button><button type="button" class="nav p" aria-label="${esc(W3.game.prev)}">‹</button><img alt="" referrerpolicy="no-referrer"><button type="button" class="nav n" aria-label="${esc(W3.game.next)}">›</button>`;
    document.body.appendChild(d); show(); addEventListener('keydown', key);
    d.addEventListener('click', (ev) => { if (ev.target.closest('.x') || ev.target === d) close(); else if (ev.target.closest('.n')) { i = (i + 1) % as.length; show(); } else if (ev.target.closest('.p')) { i = (i - 1 + as.length) % as.length; show(); } });
    let x0 = null; d.addEventListener('touchstart', (ev) => { x0 = ev.touches[0].clientX; }, { passive: true }); d.addEventListener('touchend', (ev) => { if (x0 == null) return; const dx = ev.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) { i = (i + (dx < 0 ? 1 : -1) + as.length) % as.length; show(); } x0 = null; });
  });
}

// Cards: 3D tilt with glare, and a muted trailer preview after a short hover (desktop only).
if (fine && !reduce) {
  let cur = null; let tmr = 0; let hl = null; let vid = null;
  const leave = () => { if (!cur) return; cur.classList.remove('tilt', 'playing'); cur.style.removeProperty('--rx'); cur.style.removeProperty('--ry'); clearTimeout(tmr); hl?.destroy(); hl = null; vid?.remove(); vid = null; cur = null; };
  document.addEventListener('pointerover', (e) => {
    const g = e.target.closest('a.gc.real'); if (g === cur) return; leave(); if (!g || g.closest('.pick')) return; cur = g; g.classList.add('tilt');
    if (!$('.glare', g)) g.insertAdjacentHTML('beforeend', '<span class="glare"></span>');
    if (g.dataset.mv && g.offsetWidth >= 140) tmr = setTimeout(async () => { if (cur !== g) return; vid = document.createElement('video'); vid.className = 'pv'; vid.muted = true; vid.loop = true; vid.playsInline = true; g.prepend(vid); hl = await attach(vid, g.dataset.mv, { low: true }); if (cur !== g) return; vid.play().then(() => g.classList.add('playing')).catch(() => {}); }, 700);
  });
  document.addEventListener('pointermove', (e) => { if (!cur) return; const r = cur.getBoundingClientRect(); const px = (e.clientX - r.left) / r.width; const py = (e.clientY - r.top) / r.height; if (px < 0 || px > 1 || py < 0 || py > 1) return leave(); cur.style.setProperty('--ry', `${(px - 0.5) * 10}deg`); cur.style.setProperty('--rx', `${(0.5 - py) * 10}deg`); cur.style.setProperty('--gx', `${px * 100}%`); cur.style.setProperty('--gy', `${py * 100}%`); });
  document.addEventListener('pointerleave', leave);
}

// Horizontal rails with arrow buttons
for (const r of $$('.rail')) {
  const ul = $('.rail-in', r); const p = $('[data-rail-prev]', r); const n = $('[data-rail-next]', r); const rtl = document.dir === 'rtl';
  const upd = () => { const max = ul.scrollWidth - ul.clientWidth - 4; const x = Math.abs(ul.scrollLeft); p.disabled = x < 4; n.disabled = x >= max; };
  p.addEventListener('click', () => ul.scrollBy({ left: (rtl ? 1 : -1) * ul.clientWidth * 0.85, behavior: reduce ? 'auto' : 'smooth' }));
  n.addEventListener('click', () => ul.scrollBy({ left: (rtl ? -1 : 1) * ul.clientWidth * 0.85, behavior: reduce ? 'auto' : 'smooth' }));
  ul.addEventListener('scroll', upd, { passive: true }); upd();
}

// Tabs (charts)
const tabs = $('[data-tabs]');
if (tabs) {
  const sel = (k) => { $$('[data-tab]', tabs).forEach((b) => b.setAttribute('aria-selected', b.dataset.tab === k)); $$('[role=tabpanel]').forEach((p) => { p.hidden = p.id !== `p-${k}`; }); };
  tabs.addEventListener('click', (e) => { const b = e.target.closest('[data-tab]'); if (b) { sel(b.dataset.tab); history.replaceState(null, '', `#${b.dataset.tab}`); } });
  tabs.addEventListener('keydown', (e) => { if (!/Arrow(Left|Right)/.test(e.key)) return; const bs = $$('[data-tab]', tabs); const i = bs.findIndex((b) => b.getAttribute('aria-selected') === 'true'); const j = (i + (e.key === 'ArrowRight' ? 1 : -1) + bs.length) % bs.length; bs[j].focus(); sel(bs[j].dataset.tab); });
  const h = location.hash.slice(1); if (h && $(`[data-tab="${h}"]`)) sel(h);
}

// Regional Steam prices: every [data-price] follows the visitor's region.
const REGK = 'gn-region';
const region = () => store.get(REGK, null) || store.get('gn-cc', null) || C.region || 'us';
// Prices follow the country of the visitor, not the language: asked once from Cloudflare's own page, nothing is stored on a server.
if (!store.get(REGK, null) && !store.get('gn-cc', null)) fetch('/cdn-cgi/trace').then((r) => r.text()).then((t) => { const cc = (t.match(/loc=(\w\w)/)?.[1] || '').toLowerCase(); if (!cc) return; const EU = 'at be cy ee es fi fr gr hr ie it lt lu lv mt nl pt si sk'.split(' '); const r = C.regions?.[cc] ? cc : EU.includes(cc) ? 'de' : ''; if (r) { store.set('gn-cc', r); paintPrices(); cmpRender?.(); dealsRun?.(); dispatchEvent(new Event('gn-region')); } }).catch(() => {});
const priceCache = {};
const loadPrices = async (r) => priceCache[r] || (priceCache[r] = C.prices?.[r] ? fetch(C.prices[r]).then((x) => x.json()).catch(() => ({})) : Promise.resolve({}));
const priceHtml = (p) => (p[2] ? `<s>${esc(money(p[1], p[3], C.loc))}</s> <b>${esc(money(p[0], p[3], C.loc))}</b>` : `<b>${esc(money(p[0], p[3], C.loc))}</b>`);
async function paintPrices() {
  $$('[data-region]').forEach((s) => { s.value = region(); }); const els = $$('[data-price]'); if (!els.length) return; const P = await loadPrices(region());
  const US = region() === 'us' ? P : await loadPrices('us');
  for (const el of els) { const p = P[el.dataset.price]; if (p) el.innerHTML = priceHtml(p); else if (US[el.dataset.price] && Object.keys(P).length) el.innerHTML = `<i class="nosale">${esc(C.v7?.noRegion || '—')}</i>`; /* no dollars among roubles: the game is not sold there */ const t = el.closest('[data-st]'); if (t && p) { t.dataset.p = p[0]; t.dataset.d = p[2];
    const pc = t.querySelector('[data-pct]'); if (pc) pc.textContent = `−${p[2]}%`; const sv = t.querySelector('[data-save]'); if (sv && el.dataset.saveTpl) sv.textContent = el.dataset.saveTpl.replace('%s', money(Math.max(0, p[1] - p[0]), p[3], C.loc)); } }
  $$('[data-region]').forEach((s) => { s.value = region(); });
}
document.addEventListener('change', (e) => { if (e.target.matches('[data-region]')) { store.set(REGK, e.target.value); dispatchEvent(new Event('gn-region')); paintPrices(); cmpRender?.(); dealsRun?.(); } });
let dealsRun = null; let cmpRender = null;
const df = $('[data-dfilter]');
if (df) {
  // Deals: the page carries the first 48 cards; every deal is in [data-deals] as compact JSON and drawn here
  // 48 at a time (owner, 25.12.2026: the page hung with 860 cards in it).
  const grid = $('[data-dgrid]'); const cnt = $('[data-dcount]'); const none = $('[data-dnone]'); const more = $('[data-dmore]');
  const tpl = cnt.textContent.replace(/\d[\d\s.,\u00a0\u202f]*\d|\d/, '{n}');
  const ALL = JSON.parse($('[data-deals]').textContent); const first = grid.innerHTML; const T = C.v6d || {};
  const card = ([st, t, href, pct, now, was, on, mc, gen, img, ig, id]) => `<li class="deal" data-st="${st}" data-tilt><a class="deal-art" href="${esc(href)}"><img src="${esc(img)}" alt="${esc(t)}" loading="lazy" decoding="async" referrerpolicy="no-referrer"><span class="deal-pct" data-pct>−${pct}%</span></a><button type="button" class="deal-want" data-want="${id}" aria-pressed="${list()[id] ? 'true' : 'false'}" aria-label="${esc(C.want)}" title="${esc(C.want)}">${C.heart}</button>
<div class="deal-b"><a class="deal-t" href="${esc(href)}">${esc(t)}</a><p class="deal-price" data-price="${st}" data-save-tpl="${esc(T.save || '')}"><s>${esc(money(was, 'USD', C.loc))}</s> <b>${esc(money(now, 'USD', C.loc))}</b></p>
<p class="deal-save" data-save>${esc((T.save || '%s').replace('%s', money(was - now, 'USD', C.loc)))}</p><p class="deal-meta">${mc ? `<span class="mc ${mcTone(mc)}">${mc}</span>` : ''}${on ? `<span><i class="live"></i>${esc(compact(on, C.loc))}</span>` : ''}<span>${esc(gen)}</span></p>
<div class="deal-cta"><a class="btn orange sm" href="https://store.steampowered.com/app/${st}/" rel="noopener nofollow" target="_blank">${esc(T.buy || 'Steam')}</a><a class="btn key sm" href="${esc(ig)}" rel="sponsored nofollow noopener" target="_blank">${esc(T.key || '')}</a></div></div></li>`;
  let shown = 48, list = ALL, dirty = false;
  dealsRun = async () => { const q = norm(df.q.value.trim()); const s = df.s.value; const c = df.c?.value || 'all'; const b = +(df.b?.value || 0);
    const P = await loadPrices(region()); const reg = (x) => P[x[0]] || [x[4], x[5], x[3]]; const lib = list();
    list = ALL.filter((x) => { const [d, on, mc] = [reg(x)[2], x[6], x[7]]; return d > 0 && (!q || norm(x[1]).includes(q)) && (c !== 'd50' || d >= 50) && (c !== 'd75' || d >= 75) && (c !== 'mc' || mc >= 80) && (c !== 'hit' || on >= 1000) && (c !== 'mine' || x[11] in lib) && (!b || x[4] <= b); });
    list.sort((a, b2) => (s === 'p' ? reg(a)[0] - reg(b2)[0] : s === 'on' ? b2[6] - a[6] : s === 'mc' ? b2[7] - a[7] : reg(b2)[2] - reg(a)[2]));
    draw(); };
  const draw = () => { const isDefault = !dirty; grid.innerHTML = isDefault && shown === 48 ? first : list.slice(0, shown).map(card).join(''); cnt.textContent = fill(tpl, { n: list.length }); none.hidden = list.length > 0; more.hidden = shown >= list.length; paintVisible(); };
  const paintVisible = async () => { const P = await loadPrices(region()); for (const el of $$('[data-price]', grid)) { const p = P[el.dataset.price]; if (!p) continue; el.innerHTML = priceHtml(p); const t = el.closest('[data-st]'); const pc = t?.querySelector('[data-pct]'); if (pc) pc.textContent = `−${p[2]}%`; const sv = t?.querySelector('[data-save]'); if (sv && el.dataset.saveTpl) sv.textContent = el.dataset.saveTpl.replace('%s', money(Math.max(0, p[1] - p[0]), p[3], C.loc)); } };
  more.onclick = () => { dirty = true; shown += 48; draw(); };
  df.addEventListener('input', () => { dirty = true; shown = 48; dealsRun(); }); df.addEventListener('change', (e) => { if (!e.target.matches('[data-region]')) { dirty = true; shown = 48; dealsRun(); } });
  more.hidden = ALL.length <= 48;
}
paintPrices();

// Count-up for big numbers when they come into view
if (!reduce && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver((es) => { for (const e of es) { if (!e.isIntersecting) continue; io.unobserve(e.target); const el = e.target; const to = +el.dataset.countup; const t0 = performance.now(); const step = (t) => { const k = Math.min(1, (t - t0) / 900); el.textContent = fmtN(Math.round(to * (1 - (1 - k) ** 3))); if (k < 1) requestAnimationFrame(step); }; requestAnimationFrame(step); } });
  $$('[data-countup]').forEach((el) => io.observe(el));
}

// Hero: pause the progress bar on hover
if (hero) { hero.addEventListener('mouseenter', () => hero.classList.add('paused')); hero.addEventListener('mouseleave', () => hero.classList.remove('paused')); }

// Shared autocomplete over all video games (and Steam header art)
function autocomplete(input, onPick, { filter } = {}) {
  const box = input.parentElement.querySelector('[data-ac]'); let items = []; let sel = -1;
  const draw = async () => { const q = norm(input.value.trim()); if (q.length < 2) { box.hidden = true; return; } const D = await data();
    items = D.games.filter((g) => (!filter || filter(g)) && hay(g).includes(q)).sort((a, b) => (norm(a.title).startsWith(q) ? 0 : 1) - (norm(b.title).startsWith(q) ? 0 : 1) || b.pop - a.pop).slice(0, 8); sel = -1;
    box.innerHTML = items.map((g, i) => { const im = headerOf(g.m3); return `<button type="button" role="option" data-i="${i}">${im ? `<img src="${esc(im)}" alt="" referrerpolicy="no-referrer">` : `<img src="/img/g-${lead(g)}.webp" alt="">`}<span>${esc(g.title)}</span><small>${esc(g.d.slice(0, 4))}</small></button>`; }).join(''); box.hidden = !items.length; };
  let tm; input.addEventListener('input', () => { clearTimeout(tm); tm = setTimeout(draw, 100); });
  input.addEventListener('keydown', (e) => { const bs = $$('button', box); if (box.hidden || !bs.length) return; if (/Arrow(Down|Up)/.test(e.key)) { e.preventDefault(); sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + bs.length) % bs.length; bs.forEach((b, i) => b.setAttribute('aria-selected', i === sel)); } else if (e.key === 'Enter' && sel >= 0) { e.preventDefault(); bs[sel].click(); } else if (e.key === 'Escape') box.hidden = true; });
  box.addEventListener('click', (e) => { const b = e.target.closest('[data-i]'); if (!b) return; const g = items[+b.dataset.i]; box.hidden = true; input.value = ''; onPick(g); });
  document.addEventListener('click', (e) => { if (!input.parentElement.contains(e.target)) box.hidden = true; });
  return { first: () => items[0] };
}
const dayKey = () => new Date().toISOString().slice(0, 10);
const seeded = (seed) => { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };
const steamPool = (D, min = 3) => D.games.filter((g) => g.m3?.st && (SHOTS?.[g.id]?.length || 0) >= min);
let SHOTS = null;
const loadShots = async () => SHOTS || (SHOTS = await fetch(C.shots).then((r) => r.json()).catch(() => ({})));
const shotOf = (g, i, big) => { const s = SHOTS?.[g.id]; if (!s?.[i]) return null; return s[i].startsWith('http') ? s[i] : shot({ st: g.m3.st, ss: s, ls: g.m3.ls }, i, big); };

// =================== Mini-game: Guess the game ===================
const gapp = $('[data-app=guess]');
if (gapp) (async () => {
  const D = await data(); await loadShots(); const G3 = W3.guess;
  const pool = steamPool(D, 4).filter((g) => g.m3.on > 300 || g.pop > 60 || g.m3.rec > 20000);
  const img = $('[data-shot]', gapp); const steps = $('[data-steps]', gapp); const hint = $('[data-hint]', gapp); const form = $('[data-gform]', gapp); const end = $('[data-end]', gapp);
  let mode = 'daily'; let game = null; let tries = []; let view = 0; let done = false;
  const ST = 'gn-guess';
  const pickDaily = () => { const r = seeded(hash(dayKey())); return pool[Math.floor(r() * pool.length)]; };
  const pickRandom = () => pool[Math.floor(Math.random() * pool.length)];
  const nShots = () => Math.min(6, SHOTS[game.id].length);
  const show = (i) => { view = i; img.removeAttribute('src'); img.src = shotOf(game, i, true); img.style.filter = done ? 'none' : `blur(${Math.max(0, 14 - i * 4)}px)`; paintSteps(); };
  const paintSteps = () => { steps.innerHTML = Array.from({ length: 6 }, (_, i) => `<button type="button" data-v="${i}" ${i > tries.length && !done ? 'disabled' : ''} ${i === view ? 'aria-current="true"' : ''} class="${tries[i] === true ? 'ok' : tries[i] ? 'bad' : ''}">${i + 1}</button>`).join(''); };
  const hints = () => { const h = []; if (tries.length >= 3) h.push(fill(G3.hintG, { g: C.groups[lead(game)] })); if (tries.length >= 4) h.push(fill(G3.hintY, { y: game.d.slice(0, 4) })); hint.textContent = h.join(' · '); };
  const save = () => { if (mode !== 'daily') return; const s = store.get(ST, {}); s.day = dayKey(); s.tries = tries; s.done = done; store.set(ST, s); };
  const finish = (win) => {
    done = true; save(); form.hidden = true; show(Math.min(view, nShots() - 1)); img.style.filter = 'none';
    const st = store.get(ST, {}); if (mode === 'daily' && st.counted !== dayKey()) { st.counted = dayKey(); st.streak = win ? (st.last === new Date(Date.now() - 864e5).toISOString().slice(0, 10) ? (st.streak || 0) + 1 : 1) : 0; st.last = dayKey(); st.best = Math.max(st.best || 0, st.streak); store.set(ST, st); }
    if (win) { xpAdd(10 * (7 - tries.length)); confetti(); }
    const grid = tries.map((t) => (t === true ? '🟩' : '🟥')).join('') + '⬛'.repeat(Math.max(0, 6 - tries.length));
    end.hidden = false; end.innerHTML = `<div class="gq-win">${gcard(game, '', 'a')}<div><h2>${esc(win ? fill(G3.win, { n: tries.length }) : fill(G3.lose, { name: game.title }))}</h2><p>${grid}</p>${mode === 'daily' ? `<p class="hint">${esc(G3.tomorrow)} ${esc(W3.play.streak)}: ${store.get(ST, {}).streak || 0}</p>` : ''}<div class="row"><button type="button" class="btn violet" data-gnext>${esc(G3.next)}</button><button type="button" class="btn soft" data-gshare>${esc(G3.share)}</button></div></div></div>`;
    $('.gq-win .gc', end).style.width = '150px';
    $('[data-gnext]', end).onclick = () => { setMode('endless'); };
    $('[data-gshare]', end).onclick = async () => { const t = `GameNexus 🎮 ${mode === 'daily' ? dayKey() : ''}\n${grid}\n${location.href}`; try { if (navigator.share) await navigator.share({ text: t }); else { await navigator.clipboard.writeText(t); toast(G3.copied); } } catch { /* */ } };
  };
  const start = (g, saved) => { game = g; tries = saved?.tries || []; done = !!saved?.done; form.hidden = done; end.hidden = true; hints(); show(Math.min(tries.length, nShots() - 1)); if (done) finish(tries.at(-1) === true); };
  const guess = (g) => { if (done || !game) return; const ok = g && (g.id === game.id || (g.ser && game.ser && g.title === game.title)); tries.push(ok ? true : (g?.title || 'skip')); save();
    if (ok) return finish(true); if (tries.length >= 6) return finish(false); hints(); show(Math.min(tries.length, nShots() - 1)); };
  const ac = autocomplete(form.q, (g) => guess(g));
  form.addEventListener('submit', (e) => { e.preventDefault(); const g = ac.first(); if (g) { form.q.value = ''; $('[data-ac]', form).hidden = true; guess(g); } });
  $('[data-skip]', gapp).addEventListener('click', () => guess(null));
  steps.addEventListener('click', (e) => { const b = e.target.closest('[data-v]'); if (b && !b.disabled && +b.dataset.v < nShots()) show(+b.dataset.v); });
  const setMode = (m) => { mode = m; $$('[data-mode]', gapp).forEach((b) => b.setAttribute('aria-pressed', b.dataset.mode === m)); if (m === 'daily') { const s = store.get(ST, {}); start(pickDaily(), s.day === dayKey() ? s : null); } else start(pickRandom()); };
  $$('[data-mode]', gapp).forEach((b) => b.addEventListener('click', () => setMode(b.dataset.mode)));
  setMode('daily');
})();

// =================== Mini-game: Higher or lower ===================
const happ = $('[data-app=hl]');
if (happ) (async () => {
  const D = await data(); const H3 = W3.hl; let mode = 'on';
  const board = $('[data-board]', happ); const sc = $('[data-score]', happ); const bestEl = $('[data-best]', happ); const end = $('[data-end]', happ); const q = $('[data-q]', happ);
  const val = (g) => (mode === 'on' ? g.m3.on : g.m3.mc);
  const pool = () => D.games.filter((g) => g.m3?.st && (mode === 'on' ? g.m3.on >= 50 : g.m3.mc));
  let a = null; let b = null; let score = 0; let lock = false;
  const BK = () => `gn-hl-${mode}`;
  const rnd = (not) => { const p = pool(); let g; do g = p[Math.floor(Math.random() * p.length)]; while (g === not || (not && val(g) === val(not))); return g; };
  const fmt = (g) => (mode === 'on' ? fill(H3.has, { n: fmtN(g.m3.on) }) : fill(H3.mcs, { n: g.m3.mc }));
  const cardH = (g, side, reveal) => `<button type="button" class="hl-c" data-side="${side}"><img src="${esc(heroOf(g.m3) || headerOf(g.m3))}" alt="" referrerpolicy="no-referrer"><span><b>${esc(g.title)}</b><em>${reveal ? esc(fmt(g)) : '?'}</em></span></button>`;
  const draw = (reveal) => { board.innerHTML = `${cardH(a, 'a', reveal)}<span class="hl-vs">${esc(H3.vs)}</span>${cardH(b, 'b', reveal)}`; };
  const round = () => { b = rnd(a); lock = false; draw(false); };
  const reset = () => { score = 0; sc.textContent = 0; bestEl.textContent = store.get(BK(), 0); a = rnd(); end.hidden = true; q.textContent = mode === 'on' ? H3.q : H3.qmc; round(); };
  board.addEventListener('click', (e) => { const c = e.target.closest('[data-side]'); if (!c || lock) return; lock = true;
    const pick = c.dataset.side === 'a' ? a : b; const other = pick === a ? b : a; const win = val(pick) > val(other); draw(true);
    const cs = $$('.hl-c', board); const pi = c.dataset.side === 'a' ? 0 : 1; cs[pi].classList.add(win ? 'win' : 'lose'); if (!win) cs[1 - pi].classList.add('win');
    if (win) { score++; sc.textContent = score; xpAdd(5); if (score > store.get(BK(), 0)) { store.set(BK(), score); bestEl.textContent = score; } setTimeout(() => { a = pick; round(); }, 1100); }
    else setTimeout(() => { end.hidden = false; end.innerHTML = `<h2>${esc(H3.over)}</h2><p>${esc(W3.play.score)}: <b>${score}</b> · ${esc(W3.play.best)}: <b>${store.get(BK(), 0)}</b></p><div class="row"><button type="button" class="btn violet" data-again>${esc(H3.again)}</button></div>`; $('[data-again]', end).onclick = reset; if (score >= 5) confetti(); }, 900);
  });
  $$('[data-hlmode]', happ).forEach((x) => x.addEventListener('click', () => { mode = x.dataset.hlmode; $$('[data-hlmode]', happ).forEach((y) => y.setAttribute('aria-pressed', y === x)); reset(); }));
  reset();
})();

// =================== Mini-game: Guess the year ===================
const yapp = $('[data-app=year]');
if (yapp) (async () => {
  const D = await data(); await loadShots(); const Y = W3.year;
  const pool = steamPool(D, 2).filter((g) => +g.d.slice(0, 4) >= 1980);
  const img = $('[data-shot]', yapp); const nm = $('[data-name]', yapp); const form = $('[data-yform]', yapp); const out = $('[data-yout]', yapp); const end = $('[data-end]', yapp); const rd = $('[data-round]', yapp); const sc = $('[data-score]', yapp);
  let n = 0; let total = 0; let g = null; let answered = false;
  form.y.max = new Date().getFullYear(); $('.yr-ax span:last-child', yapp).textContent = form.y.max;
  form.y.addEventListener('input', () => { out.textContent = form.y.value; });
  const next = () => { if (n >= 5) return over(); n++; answered = false; g = pool[Math.floor(Math.random() * pool.length)]; img.removeAttribute('src'); img.src = shotOf(g, Math.floor(Math.random() * Math.min(3, SHOTS[g.id].length)), true); nm.textContent = g.title; rd.textContent = fill(Y.round, { n }); form.querySelector('button').textContent = Y.ok; end.hidden = true; };
  const over = () => { end.hidden = false; end.innerHTML = `<h2>${esc(fill(Y.total, { n: total }))}</h2><div class="row"><button type="button" class="btn violet" data-again>${esc(Y.again)}</button></div>`; $('[data-again]', end).onclick = () => { n = 0; total = 0; sc.textContent = 0; next(); }; if (total >= 350) confetti(); xpAdd(Math.round(total / 20)); };
  form.addEventListener('submit', (e) => { e.preventDefault(); if (answered) return next(); answered = true; const real = +g.d.slice(0, 4); const off = Math.abs(real - +form.y.value); const pts = Math.max(0, 100 - off * 15); total += pts; sc.textContent = total;
    end.hidden = false; end.innerHTML = `<h2>${esc(off ? fill(Y.off, { n: off }) : Y.exact)} · ${real}</h2><p>${esc(fill(Y.pts, { n: pts }))}</p>`; form.querySelector('button').textContent = n >= 5 ? Y.total.replace(/\{n\}.*/, '').trim() || 'OK' : Y.next; if (!off) confetti(); });
  next();
})();

// =================== Swipe picker ===================
const sapp = $('[data-app=swipe]');
if (sapp) (async () => {
  const D = await data(); const S = W3.swipe; const deck = $('[data-deck]', sapp); const left = $('[data-left]', sapp); const res = $('[data-result]', sapp);
  const pool = D.games.filter((g) => g.m3?.lib).sort(() => Math.random() - 0.5);
  let i = 0; const TOTAL = 15; const liked = []; const seen = new Set();
  const cardEl = (g) => { const d = document.createElement('div'); d.className = 'dcard'; d.dataset.id = g.id; d.innerHTML = `<img src="${esc(coverOf(g.m3).src)}" alt="" referrerpolicy="no-referrer"><span class="stamp s-like">${esc(S.like)}</span><span class="stamp s-nope">${esc(S.nope)}</span><span class="stamp s-played">${esc(S.played)}</span><div class="dc-info"><b>${esc(g.title)}</b><small>${esc(C.groups[lead(g)])} · ${esc(g.d.slice(0, 4))}${g.m3.mc ? ` · Metacritic ${g.m3.mc}` : ''}</small></div>`; return d; };
  const fillDeck = () => { while (deck.children.length < 3 && i < TOTAL) { const g = pool[i++]; seen.add(g.id); deck.prepend(cardEl(g)); } left.textContent = fill(S.left, { n: TOTAL - (i - deck.children.length) }); if (!deck.children.length) result(); };
  const act = (kind, el = deck.lastElementChild) => { if (!el) return; const g = D.byId.get(el.dataset.id); if (kind === 'like') { liked.push(g); setStatus(g.id, 'want'); } if (kind === 'played') { liked.push(g); if (!list()[g.id]) setStatus(g.id, 'done'); }
    const dx = kind === 'like' ? 1 : kind === 'nope' ? -1 : 0; el.style.transform = `translate(${dx * 140}%, ${kind === 'played' ? -140 : 10}%) rotate(${dx * 24}deg)`; el.style.opacity = '0'; setTimeout(() => { el.remove(); fillDeck(); }, 280); };
  const result = () => {
    const w = {}; for (const g of liked) for (const x of g.g) w[x] = (w[x] || 0) + 1;
    const recs = D.games.filter((g) => !seen.has(g.id) && g.m3?.st && !list()[g.id]).map((g) => [g, g.g.reduce((s, x) => s + (w[x] || 0), 0) * 10 + (g.m3.mc || 60) / 10 + Math.log10((g.m3.rec || 10) + 1)]).sort((a, b) => b[1] - a[1]).slice(0, 12).map((x) => x[0]);
    deck.hidden = true; $('.deck-a', sapp).hidden = true; left.hidden = true; res.hidden = false;
    res.innerHTML = `<div class="sec-head"><h2>${esc(S.result)}</h2><button type="button" class="btn soft sm" data-restart>${esc(S.restart)}</button></div><ul class="tiles">${recs.map((g) => tile(g)).join('')}</ul><p class="hint">${esc(S.saved)}</p>`;
    $('[data-restart]', res).onclick = () => location.reload(); xpAdd(15);
  };
  $$('[data-act]', sapp).forEach((b) => b.addEventListener('click', () => act(b.dataset.act)));
  addEventListener('keydown', (e) => { if (e.target.closest('input,select,textarea')) return; if (e.key === 'ArrowRight') act('like'); if (e.key === 'ArrowLeft') act('nope'); if (e.key === 'ArrowUp') act('played'); });
  let x0 = 0, y0 = 0, el = null;
  deck.addEventListener('pointerdown', (e) => { el = e.target.closest('.dcard'); if (!el || el !== deck.lastElementChild) { el = null; return; } x0 = e.clientX; y0 = e.clientY; el.classList.add('drag'); el.setPointerCapture(e.pointerId); });
  deck.addEventListener('pointermove', (e) => { if (!el) return; const dx = e.clientX - x0, dy = e.clientY - y0; el.style.transform = `translate(${dx}px, ${dy}px) rotate(${dx / 14}deg)`; $('.s-like', el).style.opacity = Math.max(0, dx / 100); $('.s-nope', el).style.opacity = Math.max(0, -dx / 100); $('.s-played', el).style.opacity = Math.max(0, -dy / 100); });
  deck.addEventListener('pointerup', (e) => { if (!el) return; const dx = e.clientX - x0, dy = e.clientY - y0; el.classList.remove('drag'); const t = el; el = null; if (dx > 100) act('like', t); else if (dx < -100) act('nope', t); else if (dy < -100) act('played', t); else { t.style.transform = ''; $$('.stamp', t).forEach((s) => { s.style.opacity = 0; }); } });
  fillDeck();
})();

// =================== Roulette ===================
const rapp = $('[data-app=roulette]');
if (rapp) (async () => {
  const D = await data(); const R = W3.roulette; const cv = $('[data-wheel]', rapp); const x = cv.getContext('2d'); const f = $('[data-rfilter]', rapp); const out = $('[data-rres]', rapp); const btn = $('[data-spin]', rapp);
  const cols = ['#8B5CFF', '#2BD9F5', '#FF7A1A', '#3BE38B', '#FF4D6D', '#FFD24A', '#4D8DFF', '#C45CFF'];
  let items = []; let ang = 0; let spinning = false; const imgs = {};
  const cand = () => D.games.filter((g) => (!f.g.value || g.g.includes(f.g.value)) && (!f.p.value || g.p.includes(f.p.value)) && (!f.f.checked || g.m3?.free) && (!f.t.value || session(g) <= +f.t.value * (f.t.value === '120' ? 3 : 1.25)));
  const pick = () => { const c = cand().sort((a, b) => (b.m3?.on || b.pop) - (a.m3?.on || a.pop)).slice(0, 80).sort(() => Math.random() - 0.5); items = c.slice(0, 10); draw(); out.innerHTML = items.length ? '' : `<p class="deal-none">${esc(c.length ? '' : C.c.none)}</p>`; };
  const draw = () => { const W = cv.width, r = W / 2; x.clearRect(0, 0, W, W); const n = items.length || 1; const seg = (Math.PI * 2) / n;
    items.forEach((g, i) => { const a0 = ang + i * seg - Math.PI / 2; x.beginPath(); x.moveTo(r, r); x.arc(r, r, r - 4, a0, a0 + seg); x.closePath(); x.fillStyle = cols[i % cols.length]; x.fill(); x.strokeStyle = '#0B0C16'; x.lineWidth = 4; x.stroke();
      x.save(); x.translate(r, r); x.rotate(a0 + seg / 2); x.textAlign = 'right'; x.fillStyle = '#0B0C16'; x.font = '700 22px "Nunito Sans", sans-serif'; const t = g.title.length > 22 ? `${g.title.slice(0, 21)}…` : g.title; x.fillText(t, r - 22, 8); x.restore(); });
    x.beginPath(); x.arc(r, r, 70, 0, Math.PI * 2); x.fillStyle = '#0B0C16'; x.fill(); };
  const spin = () => { if (spinning || !items.length) return; spinning = true; out.innerHTML = ''; const n = items.length; const seg = (Math.PI * 2) / n; const win = Math.floor(Math.random() * n);
    const target = Math.PI * 2 * (6 + Math.random() * 2) - (win * seg + seg / 2) - (ang % (Math.PI * 2)); const a0 = ang; const t0 = performance.now(); const T = reduce ? 10 : 4200;
    const step = (t) => { const k = Math.min(1, (t - t0) / T); ang = a0 + target * (1 - (1 - k) ** 4); draw(); if (k < 1) requestAnimationFrame(step); else { spinning = false; const g = items[win]; out.innerHTML = `<div class="gq-end"><div class="gq-win">${gcard(g)}<div><p class="hint">${esc(R.result)}</p><h2>${esc(g.title)}</h2><p>${esc(C.groups[lead(g)])} · ${esc(dur(session(g)))}${g.m3?.mc ? ` · Metacritic ${g.m3.mc}` : ''}</p><div class="row"><a class="btn violet" href="${href(g)}">${esc(W3.hero.open)}</a>${g.m3?.mv ? `<button type="button" class="btn soft" data-trailer="${esc(hlsOf(g.m3))}" data-title="${esc(g.title)}">${esc(W3.hero.trailer)}</button>` : ''}<button type="button" class="btn ghost" data-again>${esc(R.again)}</button></div></div></div></div>`; $('.gq-win .gc', out).style.width = '150px'; $('[data-again]', out).onclick = () => { pick(); spin(); }; confetti(); xpAdd(3); } };
    requestAnimationFrame(step); };
  f.addEventListener('change', pick); btn.addEventListener('click', spin); pick();
})();

// =================== Tier list ===================
const tapp = $('[data-app=tier]');
if (tapp) (async () => {
  const D = await data(); const T = W3.tier; const TK = 'gn-tier';
  let state = store.get(TK, { S: [], A: [], B: [], C: [], D: [], pool: [] });
  const hs = location.hash.slice(1);
  if (hs.startsWith('t=')) { try { const o = {}; for (const part of decodeURIComponent(hs.slice(2)).split('|')) { const [k, v] = part.split(':'); o[k] = v ? v.split(',').filter((id) => D.byId.has(id)) : []; } state = { S: [], A: [], B: [], C: [], D: [], pool: [], ...o }; } catch { /* bad link */ } }
  if (hs.startsWith('add=')) { const id = hs.slice(4); if (D.byId.has(id) && !Object.values(state).flat().includes(id)) state.pool.push(id); }
  if (!Object.values(state).flat().length) state.pool = D.games.filter((g) => g.m3?.lib).sort((a, b) => (b.m3.on || 0) - (a.m3.on || 0)).slice(0, 16).map((g) => g.id);
  const save = () => store.set(TK, state);
  const li = (id) => { const g = D.byId.get(id); const cv = coverOf(g.m3); return `<li draggable="true" data-id="${id}" title="${esc(g.title)}">${cv ? `<img src="${esc(cv.src)}" alt="${esc(g.title)}" crossorigin="anonymous" referrerpolicy="no-referrer">` : `<img src="/img/g-${lead(g)}.webp" alt="${esc(g.title)}">`}${cv?.kind === 'lib' ? '' : `<span>${esc(g.title)}</span>`}</li>`; };
  const render = () => { for (const [k, ids] of Object.entries(state)) { const z = $(`[data-zone="${k}"]`, tapp); if (z) z.innerHTML = ids.map(li).join(''); } save(); };
  autocomplete($('[data-tadd]', tapp), (g) => { if (!Object.values(state).flat().includes(g.id)) { state.pool.push(g.id); render(); } });
  const move = (id, to, before) => { for (const k in state) state[k] = state[k].filter((x) => x !== id); const arr = state[to]; const i = before ? arr.indexOf(before) : -1; if (i >= 0) arr.splice(i, 0, id); else arr.push(id); render(); };
  let drag = null; let sel = null;
  tapp.addEventListener('dragstart', (e) => { const l = e.target.closest('li[data-id]'); if (l) { drag = l.dataset.id; e.dataTransfer.setData('text/plain', drag); } });
  tapp.addEventListener('dragover', (e) => { const z = e.target.closest('[data-zone]'); if (z) { e.preventDefault(); $$('.tz.over', tapp).forEach((x) => x.classList.remove('over')); z.classList.add('over'); } });
  tapp.addEventListener('drop', (e) => { const z = e.target.closest('[data-zone]'); if (!z || !drag) return; e.preventDefault(); z.classList.remove('over'); move(drag, z.dataset.zone, e.target.closest('li[data-id]')?.dataset.id); drag = null; });
  tapp.addEventListener('dragend', () => $$('.tz.over', tapp).forEach((x) => x.classList.remove('over')));
  tapp.addEventListener('click', (e) => { const l = e.target.closest('li[data-id]'); const z = e.target.closest('[data-zone]');
    if (l) { if (sel === l.dataset.id) { sel = null; l.classList.remove('sel'); return; } $$('.tz li.sel', tapp).forEach((x) => x.classList.remove('sel')); sel = l.dataset.id; l.classList.add('sel'); return; }
    if (z && sel) { move(sel, z.dataset.zone); sel = null; } });
  $('[data-tclear]', tapp).onclick = () => { state = { S: [], A: [], B: [], C: [], D: [], pool: [] }; render(); };
  $('[data-tlink]', tapp).onclick = async () => { const h = Object.entries(state).map(([k, v]) => `${k}:${v.join(',')}`).join('|'); const u = `${location.origin}${location.pathname}#t=${encodeURIComponent(h)}`; try { await navigator.clipboard.writeText(u); toast(T.copied); } catch { prompt('', u); } };
  $('[data-tpng]', tapp).onclick = async () => {
    const rows = ['S', 'A', 'B', 'C', 'D']; const colsN = 10; const cw = 96, ch = 136, lw = 110, pad = 8; const hrows = rows.map((r) => Math.max(1, Math.ceil(state[r].length / colsN)));
    const H = 90 + hrows.reduce((s, h) => s + h * (ch + pad) + pad, 0) + 40; const Wd = lw + colsN * (cw + pad) + pad;
    const cv = document.createElement('canvas'); cv.width = Wd; cv.height = H; const x = cv.getContext('2d'); x.fillStyle = '#0B0C16'; x.fillRect(0, 0, Wd, H);
    x.fillStyle = '#fff'; x.font = '32px "Russo One", sans-serif'; x.fillText(T.title, 20, 54); const colors = { S: '#FF5D7A', A: '#FF9F43', B: '#FFD24A', C: '#9BE33B', D: '#4DC3FF' };
    const load = (src) => new Promise((res) => { const im = new Image(); im.crossOrigin = 'anonymous'; im.referrerPolicy = 'no-referrer'; im.onload = () => res(im); im.onerror = () => res(null); im.src = src; });
    let y = 80; for (const [ri, r] of rows.entries()) { const h = hrows[ri] * (ch + pad) + pad; x.fillStyle = colors[r]; x.fillRect(0, y, lw, h); x.fillStyle = '#111'; x.font = '48px "Russo One", sans-serif'; x.textAlign = 'center'; x.fillText(r, lw / 2, y + h / 2 + 16); x.textAlign = 'left'; x.fillStyle = '#161827'; x.fillRect(lw, y, Wd - lw, h);
      for (const [i, id] of state[r].entries()) { const g = D.byId.get(id); const cvr = coverOf(g.m3); const im = await load(cvr ? cvr.src : `/img/g-${lead(g)}.webp`); const cx = lw + pad + (i % colsN) * (cw + pad); const cy = y + pad + Math.floor(i / colsN) * (ch + pad);
        if (im) { const s = Math.max(cw / im.width, ch / im.height); const iw = im.width * s, ih = im.height * s; x.save(); x.beginPath(); x.rect(cx, cy, cw, ch); x.clip(); x.drawImage(im, cx + (cw - iw) / 2, cy + (ch - ih) / 2, iw, ih); x.restore(); } else { x.fillStyle = '#2A2E4A'; x.fillRect(cx, cy, cw, ch); }
        if (!cvr || cvr.kind !== 'lib') { x.fillStyle = 'rgba(0,0,0,.75)'; x.fillRect(cx, cy + ch - 30, cw, 30); x.fillStyle = '#fff'; x.font = '700 12px "Nunito Sans", sans-serif'; x.fillText(g.title.slice(0, 15), cx + 4, cy + ch - 11); } }
      y += h + 6; }
    x.fillStyle = '#757BA3'; x.font = '600 14px "Nunito Sans", sans-serif'; x.fillText('gamenexus.disserio.com', 20, H - 14);
    try { cv.toBlob((b) => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'gamenexus-tier-list.png'; a.click(); xpAdd(5); }); } catch { toast('PNG'); }
  };
  render();
})();

// =================== Compare ===================
const capp = $('[data-app=compare]');
if (capp) (async () => {
  const D = await data(); const Cm = W3.cmp; const box = $('[data-cmp]', capp); const CK = 'gn-cmp';
  let ids = store.get(CK, []).filter((id) => D.byId.has(id));
  const h = location.hash.slice(1); if (h) for (const id of h.split(',')) if (D.byId.has(id) && !ids.includes(id)) ids.unshift(id);
  ids = ids.slice(0, 3);
  const LEN = { s: 0, m: 1, l: 2, e: 3 };
  cmpRender = async () => { store.set(CK, ids); if (ids.length < 2) { box.innerHTML = `${ids.length ? `<div class="tiles four">${ids.map((id) => tile(D.byId.get(id))).join('')}</div>` : ''}<p class="deal-none">${esc(Cm.empty)}</p>`; return; }
    const gs = ids.map((id) => D.byId.get(id)); const P = await loadPrices(region());
    const rows = [['mc', (g) => g.m3?.mc ?? null, (v) => v, 1], ['on', (g) => g.m3?.on ?? null, (v) => fmtN(v), 1], ['rec', (g) => g.m3?.rec ?? null, (v) => fmtN(v), 1], ['price', (g) => (g.m3?.free ? 0 : P[g.m3?.st]?.[0] ?? null), (v, g) => (g.m3?.free ? W3.hero.free : v != null ? money(v, P[g.m3.st][3], C.loc) : null), -1], ['date', (g) => g.d, (v) => new Intl.DateTimeFormat(C.loc, { year: 'numeric', month: 'short', day: 'numeric' }).format(new Date(v)), 0], ['session', (g) => session(g), (v) => dur(v), 0], ['modes', (g) => modes(g).join(' · '), (v) => v, 0], ['plats', (g) => g.p.map((p) => C.plat?.[p] || p).join(', '), (v) => v, 0], ['dev', (g) => g.dev || null, (v) => v, 0]];
    box.innerHTML = `<table><thead><tr><th></th>${gs.map((g) => `<th>${gcard(g)}<button type="button" class="x" data-rm="${g.id}">✕ ${esc(Cm.remove)}</button></th>`).join('')}</tr></thead><tbody>${rows.map(([k, get, show, dir]) => { const vs = gs.map(get); const nums = vs.filter((v) => typeof v === 'number'); const best = dir && nums.length > 1 ? (dir > 0 ? Math.max(...nums) : Math.min(...nums)) : null;
      return `<tr><th>${esc(Cm.rows[k])}</th>${gs.map((g, i) => `<td class="${best != null && vs[i] === best ? 'best' : ''}">${vs[i] == null || vs[i] === '' ? '—' : esc(String(show(vs[i], g)))}</td>`).join('')}</tr>`; }).join('')}</tbody></table>`;
    $$('thead .gc', box).forEach((c) => { c.style.width = '140px'; });
    history.replaceState(null, '', `#${ids.join(',')}`);
  };
  box.addEventListener('click', (e) => { const b = e.target.closest('[data-rm]'); if (b) { ids = ids.filter((x) => x !== b.dataset.rm); cmpRender(); } });
  autocomplete($('[data-cadd]', capp), (g) => { if (!ids.includes(g.id)) { ids.push(g.id); if (ids.length > 3) ids.shift(); cmpRender(); } });
  cmpRender();
})();

// Play hub: personal bests
for (const el of $$('[data-best]')) { if (el.closest('[data-app]')) continue; const k = el.dataset.best; const v = k === 'guess' ? store.get('gn-guess', {}).best : k === 'hl' ? Math.max(store.get('gn-hl-on', 0), store.get('gn-hl-mc', 0)) : null; if (v) el.textContent = `${W3.play.best}: ${v}`; }
// "/" or Ctrl+K jumps to search from anywhere
addEventListener('keydown', (e) => { if (e.target.closest('input,textarea,select,[contenteditable]')) return; if (e.key === '/' || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k')) { const i = $('[data-search] input'); if (i) { e.preventDefault(); i.focus(); } } });

// =================== v4: account, sync, Tables, Pro ===================
const V4 = C.v4 || {};
const V5 = C.v5 || { social: {}, err: {} };
const PROV = { steam: 'Steam', discord: 'Discord', google: 'Google' };
const SOC_ICON = {
  steam: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-9.96 9.17l5.36 2.22a2.8 2.8 0 0 1 1.6-.5h.16l2.39-3.46v-.05a3.78 3.78 0 1 1 3.78 3.78h-.09l-3.4 2.43v.13a2.84 2.84 0 0 1-5.62.58L2.4 15.1A10 10 0 1 0 12 2Zm-4.29 15.2-1.23-.51a2.13 2.13 0 1 0 1.17-2.92l1.27.53a1.57 1.57 0 0 1-1.21 2.9Zm9.36-7.82a2.52 2.52 0 1 0-2.52 2.52 2.52 2.52 0 0 0 2.52-2.52Zm-4.4 0a1.89 1.89 0 1 1 1.88 1.89 1.89 1.89 0 0 1-1.88-1.89Z"/></svg>',
  discord: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M19.6 5.3A16.6 16.6 0 0 0 15.5 4l-.5 1a15.4 15.4 0 0 0-6 0l-.5-1a16.5 16.5 0 0 0-4.1 1.3C1.8 9.2 1.1 13 1.4 16.7a16.7 16.7 0 0 0 5 2.6l1.1-1.7a10.8 10.8 0 0 1-1.7-.8l.4-.3a11.9 11.9 0 0 0 11.6 0l.4.3c-.5.3-1.1.6-1.7.8l1.1 1.7a16.6 16.6 0 0 0 5-2.6c.4-4.3-.7-8-3-11.4ZM8.5 14.4c-1 0-1.8-.9-1.8-2s.8-2 1.8-2 1.8.9 1.8 2-.8 2-1.8 2Zm7 0c-1 0-1.8-.9-1.8-2s.8-2 1.8-2 1.8.9 1.8 2-.8 2-1.8 2Z"/></svg>',
  google: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#EA4335" d="M12 10.2v3.9h5.4c-.2 1.3-1.6 3.8-5.4 3.8a6 6 0 0 1 0-12c1.9 0 3.1.8 3.8 1.5l2.6-2.5A9.6 9.6 0 0 0 12 2.4a9.6 9.6 0 1 0 0 19.2c5.5 0 9.2-3.9 9.2-9.4 0-.6-.1-1.1-.2-1.6H12Z"/></svg>',
};
// Steam is always on (OpenID needs no key); Discord and Google show once their keys are set on the server.
function social(cfg, back, me) {
  const has = (p) => me && (p === 'google' ? me.google : me.links.some((l) => l.provider === p));
  return ['steam', 'discord', 'google'].filter((p) => cfg[p] && !has(p)).map((p) => `<a class="btn soc soc-${p} lg wide" href="/api/auth/${p}?back=${encodeURIComponent(back)}">${SOC_ICON[p]}<span>${esc(fill(me ? V5.social.link : V5.social.go, { p: PROV[p] }))}</span></a>`).join('');
}
const A4 = V4.acc || {};
const apiCall = async (path, method = 'GET', body) => { const r = await fetch(path, { method, headers: body ? { 'content-type': 'application/json' } : {}, body: body ? JSON.stringify(body) : undefined, credentials: 'same-origin' }); const j = await r.json().catch(() => ({ error: 'server' })); if (!r.ok) throw Object.assign(new Error(j.error || 'server'), { code: j.error || 'server', status: r.status }); return j; };
const errText = (e) => (A4.err?.[e.code] || fill(A4.err?.default || 'Error: {e}', { e: e.code || e.message }));
const fmtDay = (t) => new Intl.DateTimeFormat(C.loc, { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(t));
let ME = undefined;
async function meLoad(force) {
  if (ME !== undefined && !force) return ME;
  try { ME = await apiCall('/api/me'); } catch { ME = null; }
  try { if (ME?.pro) localStorage.setItem('gn-pro', String(ME.until)); else localStorage.removeItem('gn-pro'); } catch { /* */ }
  const b = $('[data-acc]'); if (b && ME) { $('[data-acc-n]', b).textContent = ME.nick; b.classList.add('in'); if (ME.pro) b.classList.add('pro'); }
  return ME;
}
// Library sync: local and server lists merge; a game removed here is removed there.
const SYNCED = 'gn-synced';
async function syncLib() {
  if (!ME) return; const local = list(); const before = store.get(SYNCED, {}); const removed = Object.keys(before).filter((k) => !(k in local));
  try { const r = await apiCall('/api/library', 'PUT', { list: local, removed }); store.set(LIST, r.library); store.set(SYNCED, r.library); badge(); ME.library = r.library; } catch { /* offline: next time */ }
}
let syncT = 0; addEventListener('gn-lib', () => { clearTimeout(syncT); syncT = setTimeout(syncLib, 1200); });
addEventListener('gn-xp', () => { if (ME) apiCall('/api/xp', 'PUT', { xp: xpGet().xp }).catch(() => {}); });
addEventListener('pagehide', () => { if (!ME) return; const local = list(); const before = store.get(SYNCED, {}); if (JSON.stringify(local) === JSON.stringify(before)) return; try { fetch('/api/library', { method: 'PUT', keepalive: true, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ list: local, removed: Object.keys(before).filter((k) => !(k in local)) }) }); } catch { /* */ } });
meLoad().then(async (me) => { if (!me) return; if (!store.get(SYNCED, null)) store.set(SYNCED, {}); await syncLib(); if (me.xp > xpGet().xp) { store.set(XPK, { xp: me.xp }); xpPaint(); } else if (xpGet().xp > me.xp) apiCall('/api/xp', 'PUT', { xp: xpGet().xp }).catch(() => {}); });

// Passkeys (WebAuthn): bytes travel as base64url.
const bU = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4)), (c) => c.charCodeAt(0));
const uB = (b) => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const canPasskey = () => !!(window.PublicKeyCredential && navigator.credentials);
async function passkeyAdd() {
  const o = await apiCall('/api/passkey/options', 'POST', { mode: 'register' }); const pk = o.publicKey;
  const cred = await navigator.credentials.create({ publicKey: { ...pk, challenge: bU(pk.challenge), user: { ...pk.user, id: bU(pk.user.id) }, excludeCredentials: pk.excludeCredentials.map((c) => ({ ...c, id: bU(c.id) })) } });
  await apiCall('/api/passkey/register', 'POST', { challengeId: o.id, clientDataJSON: uB(cred.response.clientDataJSON), attestationObject: uB(cred.response.attestationObject) });
}
async function passkeyLogin() {
  const o = await apiCall('/api/passkey/options', 'POST', {}); const pk = o.publicKey;
  const a = await navigator.credentials.get({ publicKey: { ...pk, challenge: bU(pk.challenge) } });
  await apiCall('/api/passkey/login', 'POST', { challengeId: o.id, id: a.id, clientDataJSON: uB(a.response.clientDataJSON), authenticatorData: uB(a.response.authenticatorData), signature: uB(a.response.signature) });
}

// ---------- account page ----------
const accApp = $('[data-app=account]');
if (accApp) (async () => {
  const cfg = await apiCall('/api/config').catch(() => ({}));
  // "?back=" may only name a page of this site: "//other.site" and "/\other.site" look like paths but leave it.
  const wish = new URLSearchParams(location.search).get('back') || '', back = /^\/(?![\/\\])[\w\-./?=&%#]*$/.test(wish) ? wish : '';
  const ec = new URLSearchParams(location.search).get('err'); const authErr = ec ? (V5.err?.[ec] || A4.err?.[ec] || fill(A4.err?.default || '{e}', { e: ec })) : '';
  if (ec) history.replaceState(null, '', location.pathname);
  const codesBox = (codes, then) => { accApp.innerHTML = `<div class="acc-card"><h2>${esc(A4.codesT)}</h2><p>${esc(A4.codesS)}</p><ol class="codes">${codes.map((c) => `<li><code>${esc(c)}</code></li>`).join('')}</ol><div class="row"><button type="button" class="btn soft" data-copy>${esc(A4.copy)}</button><button type="button" class="btn violet" data-done>${esc(A4.done)}</button></div></div>`; $('[data-copy]', accApp).onclick = () => navigator.clipboard.writeText(codes.join('\n')).then(() => toast(A4.ok)); $('[data-done]', accApp).onclick = then; };
  const after = async () => { await meLoad(true); await syncLib(); if (!back) return draw(); history.replaceState(null, '', back); location.reload(); }; // replaceState refuses any other origin
  const draw = async () => {
    const me = await meLoad(true);
    if (!me) {
      accApp.innerHTML = `<div class="acc-grid"><div class="acc-card"><div class="seg"><button type="button" data-tab="login" aria-pressed="true">${esc(A4.login)}</button><button type="button" data-tab="register" aria-pressed="false">${esc(A4.register)}</button></div>
<form data-auth="login" class="acc-form"><label>${esc(A4.nick)}<input name="nick" autocomplete="username" required maxlength="20" autocapitalize="none" spellcheck="false"></label><label>${esc(A4.password)}<input name="password" type="password" autocomplete="current-password" required></label><p class="err" data-err></p><button class="btn violet lg">${esc(A4.login)}</button><button type="button" class="linkbtn" data-forgot>${esc(A4.forgot)}</button></form>
<form data-auth="register" class="acc-form" hidden><label>${esc(A4.nick)}<input name="nick" autocomplete="username" required maxlength="20" pattern="[A-Za-z0-9_]{3,20}" autocapitalize="none" spellcheck="false"><small>${esc(A4.nickHint)}</small></label><label>${esc(A4.password)}<input name="password" type="password" autocomplete="new-password" required minlength="8"><small>${esc(A4.pwHint)}</small></label><p class="err" data-err></p><button class="btn orange lg">${esc(A4.register)}</button></form>
<form data-auth="recover" class="acc-form" hidden><h3>${esc(A4.recover)}</h3><label>${esc(A4.nick)}<input name="nick" required></label><label>${esc(A4.code)}<input name="code" required autocomplete="off"></label><label>${esc(A4.newPw)}<input name="password" type="password" autocomplete="new-password" minlength="8" required></label><p class="err" data-err></p><button class="btn violet">${esc(A4.save)}</button></form></div>
<div class="acc-card alt"><p class="or">${esc(A4.or)}</p>${social(cfg, back || location.pathname)}${canPasskey() ? `<button type="button" class="btn glass lg wide" data-pk>${esc(A4.passkey)}</button>` : ''}<p class="err" data-err2>${esc(authErr)}</p></div></div>`;
      $$('[data-tab]', accApp).forEach((b) => b.onclick = () => { $$('[data-tab]', accApp).forEach((x) => x.setAttribute('aria-pressed', x === b)); $$('[data-auth]', accApp).forEach((f) => { f.hidden = f.dataset.auth !== b.dataset.tab; }); });
      $('[data-forgot]', accApp).onclick = () => { $$('[data-auth]', accApp).forEach((f) => { f.hidden = f.dataset.auth !== 'recover'; }); };
      $$('[data-auth]', accApp).forEach((f) => f.onsubmit = async (e) => { e.preventDefault(); const kind = f.dataset.auth; const b = f.querySelector('button.btn'); b.disabled = true; $('[data-err]', f).textContent = '';
        try { const r = await apiCall(`/api/auth/${kind}`, 'POST', Object.fromEntries(new FormData(f))); if (r.codes) codesBox(r.codes, after); else after(); } catch (er) { $('[data-err]', f).textContent = errText(er); } b.disabled = false; });
      const pkb = $('[data-pk]', accApp); if (pkb) pkb.onclick = async () => { try { await passkeyLogin(); after(); } catch (er) { if (er.name !== 'NotAllowedError') $('[data-err2]', accApp).textContent = errText(er); } };
      return;
    }
    const n = Object.keys(me.library || {}).length;
    accApp.innerHTML = `<div class="acc-grid"><div class="acc-card"><h2>${esc(fill(A4.hello, { nick: me.nick }))}</h2><p class="hint">${esc(fill(A4.since, { d: fmtDay(me.created) }))}</p>
<ul class="acc-facts"><li>${esc(fill(A4.sync, { n }))}</li><li>${esc(fill(C.v3.play.level, { n: lvlOf(me.xp) }))} · ${esc(fill(C.v3.play.xp, { n: me.xp }))}</li><li>${me.pro ? `<b class="pro-badge">PRO</b> ${esc(fill(A4.proOn, { d: fmtDay(me.until) }))}` : `${esc(A4.proOff)} · <a href="${C.u3.pro}">${esc(A4.getPro)}</a>`}</li><li>${esc(fill(A4.passkeys, { n: me.passkeys.length }))}</li><li>${esc(fill(A4.codesLeft, { n: me.codes }))}</li></ul>
<div class="row"><a class="btn violet" href="${C.u3.tables}">${esc(V4.tbl.t)}</a><a class="btn soft" href="${C.urls.collection}">${esc(C.libLabel || '')}</a></div></div>
<div class="acc-card alt">${authErr ? `<p class="err">${esc(authErr)}</p>` : ''}${me.admin ? `<a class="btn orange wide" href="/admin/">${esc(V4.admin)}</a>` : ''}<h3>${esc(V5.social.linkT)}</h3>${me.links.length || me.google ? `<p class="hint">${esc([...me.links.map((l) => `${PROV[l.provider] || l.provider}: ${l.name}`), ...(me.google ? ['Google'] : [])].join(' · '))}</p>` : ''}${social(cfg, location.pathname, me)}${canPasskey() ? `<button type="button" class="btn glass wide" data-pkadd>${esc(A4.addPasskey)}</button>` : ''}
<button type="button" class="btn glass wide" data-codes>${esc(A4.codesNew)}</button>
<details><summary>${esc(A4.changePw)}</summary><form class="acc-form" data-pw><label>${esc(A4.oldPw)}<input name="old" type="password" autocomplete="current-password"></label><label>${esc(A4.newPw)}<input name="password" type="password" minlength="8" autocomplete="new-password" required></label><p class="err" data-err></p><button class="btn soft">${esc(A4.save)}</button></form></details>
<button type="button" class="linkbtn" data-out>${esc(A4.logout)}</button></div></div>`;
    const pa = $('[data-pkadd]', accApp); if (pa) pa.onclick = async () => { try { await passkeyAdd(); toast(A4.passkeyOk); draw(); } catch (er) { if (er.name !== 'NotAllowedError' && er.name !== 'InvalidStateError') toast(errText(er)); } };
    $('[data-codes]', accApp).onclick = async () => { const r = await apiCall('/api/auth/codes', 'POST', {}); codesBox(r.codes, draw); };
    $('[data-pw]', accApp).onsubmit = async (e) => { e.preventDefault(); try { await apiCall('/api/auth/password', 'POST', Object.fromEntries(new FormData(e.target))); toast(A4.ok); e.target.reset(); } catch (er) { $('[data-err]', e.target).textContent = errText(er); } };
    $('[data-out]', accApp).onclick = async () => { await apiCall('/api/auth/logout', 'POST', {}); try { localStorage.removeItem('gn-pro'); localStorage.removeItem(SYNCED); } catch { /* */ } location.reload(); };
  };
  draw();
})();

// ---------- Pro page ----------
const proBox = $('[data-pro]');
if (proBox) (async () => {
  const me = await meLoad(); const P4 = V4.pro; const st = $('[data-pro-state]', proBox);
  if (me?.pro) st.textContent = fill(P4.active, { d: fmtDay(me.until) });
  $('[data-pay-need]', proBox).hidden = !!me;
  const kf = $('[data-kaspi]', proBox);
  if (kf) kf.onsubmit = async (e) => { e.preventDefault(); if (!me) { location.href = `${C.u3.account}?back=${encodeURIComponent(location.pathname)}`; return; } try { await apiCall('/api/pay/kaspi', 'POST', { note: kf.note.value }); kf.hidden = true; $('[data-kaspi-ok]', proBox).hidden = false; } catch (er) { toast(errText(er)); } };
  const pb = $('[data-paddle]', proBox);
  if (pb) pb.onclick = async () => { if (!me) { location.href = `${C.u3.account}?back=${encodeURIComponent(location.pathname)}`; return; } const cfg = await apiCall('/api/config'); if (!cfg.paddle) return toast(P4.cardSoon);
    await new Promise((res, rej) => { if (window.Paddle) return res(); const s = document.createElement('script'); s.src = 'https://cdn.paddle.com/paddle/v2/paddle.js'; s.onload = res; s.onerror = rej; document.head.appendChild(s); });
    if (cfg.paddleEnv === 'sandbox') window.Paddle.Environment.set('sandbox'); window.Paddle.Initialize({ token: cfg.paddleClient });
    window.Paddle.Checkout.open({ items: [{ priceId: cfg.paddlePrice, quantity: 1 }], customData: { nick: me.nick }, settings: { locale: C.loc, successUrl: `${location.origin}${C.u3.account}` } }); };
})();

// ---------- Tables ----------
const tApp = $('[data-app=tables]');
if (tApp) (async () => {
  const T4 = V4.tbl; const me = await meLoad();
  const login = () => { tApp.innerHTML = `<div class="acc-card"><p>${esc(T4.needLogin)}</p><a class="btn violet lg" href="${C.u3.account}?back=${encodeURIComponent(location.pathname + location.search)}">${esc(V4.nav.login)}</a></div>`; };
  if (!me) return login();
  const D = await data(); const P = await loadPrices(region()).catch(() => ({}));
  const join = new URLSearchParams(location.search).get('join');
  if (join) { try { const r = await apiCall('/api/tables/join', 'POST', { code: join }); history.replaceState(null, '', `${location.pathname}#${r.id}`); } catch (er) { toast(errText(er)); history.replaceState(null, '', location.pathname); } }
  const invite = (code) => `${location.origin}${location.pathname}?join=${code}`;
  const ago = (t) => new Intl.DateTimeFormat(C.loc, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(new Date(t));
  async function listView() {
    const ts = await apiCall('/api/tables'); const cfg = await apiCall('/api/config');
    tApp.innerHTML = `<div class="tbl-top"><form class="acc-card tbl-new" data-new><h2>${esc(T4.create)}</h2><input name="name" maxlength="60" required placeholder="${esc(T4.name)}"><input name="about" maxlength="300" placeholder="${esc(T4.about)}"><button class="btn orange">${esc(T4.create)}</button><p class="hint">${esc(fill(T4.limits, { t: cfg.limits.free.tables, m: cfg.limits.free.members, tp: cfg.limits.pro.tables, mp: cfg.limits.pro.members }))}</p></form>
<form class="acc-card tbl-join" data-join><h2>${esc(T4.joinBtn)}</h2><input name="code" required placeholder="${esc(T4.join)}"><button class="btn soft">${esc(T4.joinBtn)}</button></form></div>
${ts.length ? `<ul class="tbl-list">${ts.map((t) => `<li><a href="#${t.id}"><b>${esc(t.name)}</b><span>${esc(t.about || '')}</span><small>${esc(T4.members)}: ${t.n}${t.mine ? ` · ${esc(T4.owner)}` : ''}</small></a></li>`).join('')}</ul>` : `<p class="deal-none">${esc(T4.empty)}</p>`}`;
    $('[data-new]', tApp).onsubmit = async (e) => { e.preventDefault(); try { const r = await apiCall('/api/tables', 'POST', Object.fromEntries(new FormData(e.target))); location.hash = r.id; } catch (er) { toast(errText(er)); } };
    $('[data-join]', tApp).onsubmit = async (e) => { e.preventDefault(); const v = e.target.code.value.trim(); const code = (v.match(/join=([A-Za-z0-9_-]+)/) || [null, v])[1]; try { const r = await apiCall('/api/tables/join', 'POST', { code }); location.hash = r.id; } catch (er) { toast(errText(er)); } };
  }
  const gTitle = (id) => D.byId.get(id)?.title || id;
  function together(t) {
    const libs = Object.values(t.libraries); const n = libs.length; const cnt = {};
    for (const lib of libs) for (const [g, s] of Object.entries(lib)) if (s !== 'dropped') cnt[g] = (cnt[g] || 0) + 1;
    const all = Object.keys(cnt).filter((g) => cnt[g] === n && D.byId.get(g)); const most = Object.keys(cnt).filter((g) => cnt[g] >= Math.max(2, Math.ceil(n / 2)) && cnt[g] < n && D.byId.get(g)).sort((a, b) => cnt[b] - cnt[a]).slice(0, 12);
    return { all, most, cnt };
  }
  async function tableView(id) {
    let t; try { t = await apiCall(`/api/tables/${id}`); } catch (er) { toast(errText(er)); location.hash = ''; return; }
    const { all, most, cnt } = together(t); const mine = t.role === 'owner';
    const pollHtml = (p) => { const tally = p.options.map((_, i) => p.votes.filter((v) => v.opt === i)); const max = Math.max(1, ...tally.map((x) => x.length)); const myVotes = new Set(p.votes.filter((v) => v.nick === me.nick).map((v) => v.opt));
      return `<li class="poll${p.closed ? ' closed' : ''}"><div class="poll-h"><b>${esc(p.title || (p.kind === 'time' ? T4.pollTime : T4.pollGame))}</b><small>${esc(p.by)} · ${esc(ago(p.created))}${p.closed ? ` · ${esc(T4.closed)}` : ''}</small></div>
<ul>${p.options.map((o, i) => `<li><button type="button" class="opt${myVotes.has(i) ? ' on' : ''}" data-vote="${p.id}" data-opt="${i}" ${p.closed ? 'disabled' : ''}><span class="bar" style="width:${(tally[i].length / max) * 100}%"></span><span class="ol">${p.kind === 'time' ? esc(new Intl.DateTimeFormat(C.loc, { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(new Date(o))) : esc(gTitle(o))}</span><span class="oc" title="${esc(tally[i].map((v) => v.nick).join(', '))}">${tally[i].length}</span></button></li>`).join('')}</ul>
${!p.closed && (mine || p.by === me.nick) ? `<button type="button" class="linkbtn" data-pclose="${p.id}">${esc(T4.close)}</button>` : ''}</li>`; };
    tApp.innerHTML = `<p><a href="#" class="more" data-back>← ${esc(T4.back)}</a></p>
<div class="tbl-head"><div><h2>${esc(t.name)}</h2><p class="hint">${esc(t.about || '')}</p></div><div class="row"><button type="button" class="btn soft sm" data-copyinv>${esc(T4.copyLink)}</button>${mine ? `<button type="button" class="btn ghost sm" data-newcode>${esc(T4.newCode)}</button>` : ''}</div></div>
<div class="tbl-grid"><section class="acc-card"><h3>${esc(T4.members)} · ${t.members.length}/${t.limits.members}</h3><ul class="mem">${t.members.map((m) => `<li><b>${esc(m.nick)}</b>${m.pro ? ' <span class="pro-badge">PRO</span>' : ''}${m.role === 'owner' ? ` <small>${esc(T4.owner)}</small>` : ''}${m.nick === me.nick ? ` <small>(${esc(T4.you)})</small>` : ''}<small class="mem-n">${Object.keys(t.libraries[m.nick] || {}).length}</small>${mine && m.role !== 'owner' ? `<button type="button" class="linkbtn" data-kick="${esc(m.nick)}">${esc(T4.kick)}</button>` : ''}</li>`).join('')}</ul>
${mine ? `<button type="button" class="linkbtn danger" data-del>${esc(T4.del)}</button>` : `<button type="button" class="linkbtn danger" data-leave>${esc(T4.leave)}</button>`}</section>
<section class="acc-card wide"><h3>${esc(T4.together)}</h3>${all.length ? `<ul class="tiles">${all.slice(0, 12).map((g) => tile(D.byId.get(g))).join('')}</ul>` : `<p class="hint">${esc(T4.togetherNone)}</p>`}
${most.length ? `<h3>${esc(T4.most)}</h3><ul class="tiles">${most.map((g) => `<li class="tile">${gcard(D.byId.get(g))}<span class="tile-m">${cnt[g]}/${t.members.length}</span></li>`).join('')}</ul>` : ''}</section></div>
<section class="sec"><div class="sec-head"><h2>${esc(T4.polls)}</h2></div>
<form class="acc-card poll-new" data-poll><div class="seg"><button type="button" data-pk="game" aria-pressed="true">${esc(T4.pollGame)}</button><button type="button" data-pk="time" aria-pressed="false">${esc(T4.pollTime)}</button></div>
<input name="title" maxlength="100" placeholder="${esc(T4.pollTitle)}"><div class="ac" data-pgame><input data-padd placeholder="${esc(T4.addOpt)}"><div class="ac-list" data-ac hidden></div></div><div data-ptime hidden><input type="datetime-local" data-tadd2> <button type="button" class="btn soft sm" data-taddb>${esc(T4.addTime)}</button></div>
<ul class="chips-o" data-popts></ul><button class="btn violet">${esc(T4.create2)}</button></form>
<ul class="polls">${t.polls.map(pollHtml).join('')}</ul></section>
<section class="sec"><div class="sec-head"><h2>${esc(T4.threads)}</h2></div>
<form class="acc-card thr-new" data-thr><input name="title" maxlength="120" required placeholder="${esc(T4.threadTitle)}"><div class="ac"><input data-tgame placeholder="${esc(T4.aboutGame)}"><div class="ac-list" data-ac hidden></div></div><textarea name="text" maxlength="2000" rows="3" placeholder="${esc(T4.text)}"></textarea><button class="btn violet">${esc(T4.newThread)}</button></form>
<ul class="thr-list">${t.threads.map((th) => `<li><button type="button" data-thread="${th.id}"><b>${esc(th.title)}</b>${th.game ? `<span class="gtag">${esc(gTitle(th.game))}</span>` : ''}<small>${esc(th.nick)} · ${esc(ago(th.last))} · ${th.n}</small></button></li>`).join('')}</ul><div data-thread-view></div></section>`;
    let pkind = 'game'; let popts = []; let tgame = null;
    const drawOpts = () => { $('[data-popts]', tApp).innerHTML = popts.map((o, i) => `<li><span>${esc(pkind === 'time' ? new Date(o).toLocaleString(C.loc) : gTitle(o))}</span><button type="button" data-rmopt="${i}" aria-label="×">×</button></li>`).join(''); };
    $$('[data-pk]', tApp).forEach((b) => b.onclick = () => { pkind = b.dataset.pk; popts = []; drawOpts(); $$('[data-pk]', tApp).forEach((x) => x.setAttribute('aria-pressed', x === b)); $('[data-pgame]', tApp).hidden = pkind !== 'game'; $('[data-ptime]', tApp).hidden = pkind !== 'time'; });
    autocomplete($('[data-padd]', tApp), (g) => { if (!popts.includes(g.id) && popts.length < 10) popts.push(g.id); drawOpts(); });
    $('[data-taddb]', tApp).onclick = () => { const v = $('[data-tadd2]', tApp).value; if (v) { const ms = new Date(v).getTime(); if (!popts.includes(ms) && popts.length < 10) popts.push(ms); drawOpts(); } };
    $('[data-popts]', tApp).onclick = (e) => { const b = e.target.closest('[data-rmopt]'); if (b) { popts.splice(+b.dataset.rmopt, 1); drawOpts(); } };
    // the group's most wanted games are quick options for a game poll
    if (most.length || all.length) { popts = [...all, ...most].slice(0, 4); drawOpts(); }
    $('[data-poll]', tApp).onsubmit = async (e) => { e.preventDefault(); try { await apiCall(`/api/tables/${id}/polls`, 'POST', { kind: pkind, title: e.target.title.value, options: popts }); tableView(id); } catch (er) { toast(errText(er)); } };
    autocomplete($('[data-tgame]', tApp), (g) => { tgame = g.id; $('[data-tgame]', tApp).value = g.title; });
    $('[data-thr]', tApp).onsubmit = async (e) => { e.preventDefault(); try { const r = await apiCall(`/api/tables/${id}/threads`, 'POST', { title: e.target.title.value, text: e.target.text.value, game: tgame }); await tableView(id); openThread(r.id); } catch (er) { toast(errText(er)); } };
    tApp.onclick = async (e) => {
      const b = e.target.closest('button,a'); if (!b) return;
      try {
        if (b.matches('[data-back]')) { e.preventDefault(); location.hash = ''; }
        else if (b.matches('[data-copyinv]')) { await navigator.clipboard.writeText(invite(t.code)).catch(() => prompt('', invite(t.code))); toast(A4.ok); }
        else if (b.matches('[data-newcode]')) { const r = await apiCall(`/api/tables/${id}/code`, 'POST', {}); t.code = r.code; await navigator.clipboard.writeText(invite(r.code)).catch(() => {}); toast(A4.ok); }
        else if (b.dataset.vote) { await apiCall(`/api/polls/${b.dataset.vote}/vote`, 'POST', { opt: +b.dataset.opt }); tableView(id); }
        else if (b.dataset.pclose) { await apiCall(`/api/polls/${b.dataset.pclose}/close`, 'POST', {}); tableView(id); }
        else if (b.dataset.kick) { await apiCall(`/api/tables/${id}/kick`, 'POST', { nick: b.dataset.kick }); tableView(id); }
        else if (b.matches('[data-del]')) { if (confirm(T4.delAsk)) { await apiCall(`/api/tables/${id}`, 'DELETE', {}); location.hash = ''; } }
        else if (b.matches('[data-leave]')) { await apiCall(`/api/tables/${id}/leave`, 'POST', {}); location.hash = ''; }
        else if (b.dataset.thread) openThread(+b.dataset.thread);
      } catch (er) { toast(errText(er)); }
    };
  }
  async function openThread(tid) {
    const box = $('[data-thread-view]', tApp); let th; try { th = await apiCall(`/api/threads/${tid}`); } catch (er) { return toast(errText(er)); }
    box.innerHTML = `<div class="acc-card thread"><h3>${esc(th.title)}${th.game ? ` <span class="gtag">${esc(gTitle(th.game))}</span>` : ''}</h3><ol class="posts">${th.posts.map((p) => `<li data-post="${p.id}"><div class="ph"><b>${esc(p.nick)}</b><small>${esc(ago(p.created))}</small><span>${p.mine || th.mod ? `<button type="button" class="linkbtn" data-hidep="${p.id}">${esc(V4.tbl.hide)}</button>` : ''}${p.mine ? '' : `<button type="button" class="linkbtn" data-rep="${p.id}">${esc(V4.tbl.report)}</button>`}</span></div><p></p></li>`).join('')}</ol>
<form class="post-new" data-post-new><textarea name="text" maxlength="2000" rows="2" required placeholder="${esc(V4.tbl.text)}"></textarea><button class="btn violet">${esc(V4.tbl.send)}</button></form></div>`;
    th.posts.forEach((p, i) => { box.querySelectorAll('.posts > li > p')[i].textContent = p.text; });
    box.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    $('[data-post-new]', box).onsubmit = async (e) => { e.preventDefault(); try { await apiCall(`/api/threads/${tid}/posts`, 'POST', { text: e.target.text.value }); openThread(tid); } catch (er) { toast(errText(er)); } };
    box.onclick = async (e) => { const b = e.target.closest('button'); if (!b) return; try { if (b.dataset.hidep) { await apiCall(`/api/posts/${b.dataset.hidep}/hide`, 'POST', {}); openThread(tid); } if (b.dataset.rep) { const reason = prompt(V4.tbl.report) ?? ''; await apiCall('/api/report', 'POST', { kind: 'post', id: b.dataset.rep, reason }); toast(V4.tbl.reported); } } catch (er) { toast(errText(er)); } };
  }
  const route = () => { const h = location.hash.slice(1); if (/^[a-z0-9]{10}$/.test(h)) tableView(h); else listView(); };
  addEventListener('hashchange', route); route();
})();

// v6 effects: 3D tilt with a light that follows the pointer (mouse and pen only; off for reduced motion).
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  let cur = null, raf = 0;
  const move = (e) => { const el = e.target.closest?.('[data-tilt]'); if (cur && cur !== el) { cur.classList.remove('tilting'); cur.style.setProperty('--rx', '0deg'); cur.style.setProperty('--ry', '0deg'); }
    cur = el; if (!el) return; cancelAnimationFrame(raf); raf = requestAnimationFrame(() => { const r = el.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      const k = el.classList.contains('big') || el.classList.contains('pl-gotd') ? 4 : 6; el.classList.add('tilting');
      el.style.setProperty('--ry', `${((x - 0.5) * k).toFixed(2)}deg`); el.style.setProperty('--rx', `${((0.5 - y) * k).toFixed(2)}deg`);
      el.style.setProperty('--mx', `${(x * 100).toFixed(1)}%`); el.style.setProperty('--my', `${(y * 100).toFixed(1)}%`); }); };
  document.addEventListener('pointermove', move, { passive: true });
  document.addEventListener('pointerleave', () => { if (cur) { cur.style.setProperty('--rx', '0deg'); cur.style.setProperty('--ry', '0deg'); cur.classList.remove('tilting'); cur = null; } });
})();

// Game of the day: the page may be cached, so the pick is redone from the day number in the visitor's browser.
(async () => {
  const box = $('[data-gotd]'); if (!box) return;
  try { const ids = JSON.parse(box.dataset.gotd); if (!ids.length) return; const id = ids[Math.floor(Date.now() / 864e5) % ids.length];
    const link = $('[data-gotd-link]', box); if (link?.getAttribute('href')?.includes(id)) return;
    const D = await data(); const g = D.byId.get(id); if (!g) return; const m = g.m3;
    $('[data-gotd-t]', box).textContent = g.title; if (g.page) link.href = `${C.urls.game}${g.s}/`; if (m && heroOf(m)) box.style.setProperty('--bg', `url('${heroOf(m)}')`);
  } catch {}
})();

// v6 sign-in window (owner, 25.12.2026: "sign-in is inconvenient"): opens from the header and from every "sign in" link,
// Steam in one click, nickname + password in one form, a passkey; the visitor stays on the page they were on.
(() => {
  const T = C.v6a; if (!T || !window.HTMLDialogElement) return;
  const here = () => location.pathname + location.search + location.hash;
  let dlg = null;
  const open = async (tab = 'in') => {
    const cfg = await apiCall('/api/config').catch(() => ({ steam: true }));
    dlg?.remove(); dlg = document.createElement('dialog'); dlg.className = 'auth-dlg';
    dlg.innerHTML = `<form method="dialog" class="ad-x"><button aria-label="${esc(T.close)}">✕</button></form><h2>${esc(T.title)}</h2><p class="ad-lead">${esc(T.lead)}</p>
<a class="btn soc soc-steam lg wide" href="/api/auth/steam?back=${encodeURIComponent(here())}">${SOC_ICON.steam}<span>${esc(T.steam)}</span></a>
${['discord', 'google'].filter((p) => cfg[p]).map((p) => `<a class="btn soc soc-${p} lg wide" href="/api/auth/${p}?back=${encodeURIComponent(here())}">${SOC_ICON[p]}<span>${esc(fill(V5.social.go, { p: PROV[p] }))}</span></a>`).join('')}
${canPasskey() ? `<button type="button" class="btn glass lg wide" data-ad-pk>${esc(T.passkey)}</button>` : ''}
<p class="ad-or"><span>${esc(T.or)}</span></p>
<form class="ad-f" data-ad-f><label>${esc(T.nick)}<input name="nick" autocomplete="username" required maxlength="20" autocapitalize="none" spellcheck="false"></label>
<label>${esc(T.pw)}<input name="password" type="password" autocomplete="current-password" required></label><p class="err" data-ad-err></p>
<button class="btn violet lg wide" data-ad-go>${esc(T.in)}</button></form>
<p class="ad-sw"><span data-ad-q>${esc(T.new)}</span> <button type="button" class="linkbtn" data-ad-sw>${esc(T.create)}</button></p>`;
    document.body.appendChild(dlg); dlg.showModal();
    let mode = 'login'; const f = $('[data-ad-f]', dlg);
    const setMode = (m) => { mode = m; const reg = m === 'register'; $('[data-ad-go]', dlg).textContent = reg ? T.make : T.in; $('[data-ad-q]', dlg).textContent = reg ? '' : T.new; $('[data-ad-sw]', dlg).textContent = reg ? T.in : T.create;
      f.nick.pattern = reg ? '[A-Za-z0-9_]{3,20}' : ''; f.password.minLength = reg ? 8 : 0; f.password.autocomplete = reg ? 'new-password' : 'current-password'; f.nick.title = reg ? (A4.nickHint || '') : ''; };
    $('[data-ad-sw]', dlg).onclick = () => setMode(mode === 'login' ? 'register' : 'login'); if (tab === 'reg') setMode('register');
    const done = async () => { await meLoad(true); await syncLib(); location.reload(); };
    f.onsubmit = async (e) => { e.preventDefault(); const b = $('[data-ad-go]', dlg); b.disabled = true; $('[data-ad-err]', dlg).textContent = '';
      try { const r = await apiCall(`/api/auth/${mode}`, 'POST', Object.fromEntries(new FormData(f)));
        if (r.codes) { dlg.innerHTML = `<h2>${esc(A4.codesT)}</h2><p>${esc(A4.codesS)}</p><ol class="codes">${r.codes.map((c) => `<li><code>${esc(c)}</code></li>`).join('')}</ol><div class="row"><button type="button" class="btn soft" data-copy>${esc(A4.copy)}</button><button type="button" class="btn violet" data-done>${esc(A4.done)}</button></div>`;
          $('[data-copy]', dlg).onclick = () => navigator.clipboard?.writeText(r.codes.join('\n')); $('[data-done]', dlg).onclick = done; }
        else done();
      } catch (er) { $('[data-ad-err]', dlg).textContent = errText(er); b.disabled = false; } };
    const pk = $('[data-ad-pk]', dlg); if (pk) pk.onclick = async () => { try { await passkeyLogin(); done(); } catch (er) { if (er.name !== 'NotAllowedError') $('[data-ad-err]', dlg).textContent = errText(er); } };
    dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
  };
  document.addEventListener('click', async (e) => {
    const a = e.target.closest?.('a[href]'); if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey) return;
    const u = new URL(a.href, location.href); if (u.origin !== location.origin || !/^\/[a-z]{2}\/account\/$/.test(u.pathname) || C.page === 'account') return;
    e.preventDefault(); const me = await meLoad(); if (me) { location.href = a.href; return; } open();
  });
  window.gnSignIn = open;
})();
// New releases filter: this week / this month / all, sorted by date or by players.
(() => { const f = $('[data-nfilter]'); if (!f) return; const grid = $('[data-ngrid]');
  const run = () => { const w = +f.w.value || 0; const items = $$('li[data-days]', grid); if (f.s.value === 'on') items.sort((a, b) => b.dataset.on - a.dataset.on); else items.sort((a, b) => a.dataset.days - b.dataset.days);
    for (const li of items) { li.hidden = !!w && +li.dataset.days > w; grid.appendChild(li); } };
  f.addEventListener('change', run); })();

// Heart on deal cards: adds the game to "Want to play" in the library (then the "In my library" filter shows its deals).
const wantPaint = () => $$('[data-want]').forEach((b) => b.setAttribute('aria-pressed', !!list()[b.dataset.want]));
document.addEventListener('click', (e) => { const b = e.target.closest?.('[data-want]'); if (!b) return; e.preventDefault(); setStatus(b.dataset.want, list()[b.dataset.want] ? null : 'want'); wantPaint(); });
wantPaint(); new MutationObserver(() => wantPaint()).observe(document.querySelector('[data-dgrid]') || document.createElement('i'), { childList: true });

// =================== v7: smart buys, price targets, a playing plan ===================
const S7 = C.v7; const WATCH = 'gn-watch', WSYNC = 'gn-watch-synced';
if (S7) {
  const watch = () => store.get(WATCH, []); const cap = () => (ME?.pro ? WATCH_MAX.pro : WATCH_MAX.free); const digits = (cur) => (['JPY', 'KRW', 'VND', 'IDR', 'KZT', 'INR', 'RUB'].includes(cur) ? 0 : 2);
  const curOf = (P, r) => Object.values(P)[0]?.[3] || C.regions[r]; const toMinor = (v) => Math.round(parseFloat(String(v).replace(/\s/g, '').replace(',', '.')) * 100); const plainNum = (n, cur) => (n / 100).toFixed(digits(cur)).replace(/\.00$/, '');
  let wt = 0; const push = () => { clearTimeout(wt); wt = setTimeout(syncWatch, 900); };
  async function syncWatch() { if (!ME) return; const l = watch(), was = store.get(WSYNC, []); try { const r = await apiCall('/api/watch', 'PUT', { items: l.filter((x) => !was.some((w) => w[0] === x.st && w[1] === x.to)), removed: was.map((w) => w[0]).filter((s) => !l.some((x) => x.st === s)) }); store.set(WATCH, r.items); store.set(WSYNC, r.items.map((x) => [x.st, x.to])); hits(); dispatchEvent(new Event('gn-watch')); } catch { /* offline: next time */ } }
  const setWatch = (x) => { const l = watch().filter((y) => y.st !== x.st); if (l.length >= cap() && !watch().some((y) => y.st === x.st)) { toast(fill(S7.limit, { n: WATCH_MAX.free, m: WATCH_MAX.pro })); return false; } store.set(WATCH, [x, ...l]); push(); hits(); return true; };
  const dropWatch = (st) => { store.set(WATCH, watch().filter((x) => x.st !== st)); push(); hits(); };
  const priced = async () => { const l = watch(); const by = {}; for (const r of new Set(l.map((x) => x.r))) by[r] = await loadPrices(r); return l.flatMap((x) => targets([x], by[x.r])).sort((a, b) => b.hit - a.hit || a.gap - b.gap); };
  async function hits() { const n = watch().length ? (await priced()).filter((x) => x.hit).length : 0; $$('[data-hits]').forEach((b) => { b.textContent = n; b.hidden = !n; b.title = fill(S7.reached, { n }); }); }
  hits(); meLoad().then((me) => { if (me) syncWatch(); });
  // the form on a game's page
  const wf = $('[data-wform]');
  if (wf) { const st = +wf.dataset.wform; const paint = async () => { const r = region(); const P = await loadPrices(r); const p = P[st]; wf.hidden = !p; if (!p) return; const mine = watch().find((x) => x.st === st && x.r === r); wf.to.value = plainNum(mine ? mine.to : Math.round(p[0] * .7 / 100) * 100 || p[0], p[3]); $('button', wf).textContent = mine ? S7.remove : S7.follow; $('[data-wnote]', wf).textContent = `${fill(S7.watchNow, { p: money(p[0], p[3], C.loc) })}${mine ? ` · ${S7.following}` : ''}`; wf.dataset.on = mine ? '1' : ''; };
    paint(); addEventListener('gn-region', paint); addEventListener('gn-watch', paint); wf.to.addEventListener('input', () => { if (wf.dataset.on) { wf.dataset.on = ''; $('button', wf).textContent = S7.follow; } });
    wf.addEventListener('submit', (e) => { e.preventDefault(); if (wf.dataset.on) dropWatch(st); else { const to = toMinor(wf.to.value); if (!(to > 0)) return wf.to.focus(); setWatch({ st, id: wf.dataset.id, r: region(), to }); } paint(); }); }
  const root = $('[data-buy]');
  if (root) (async () => {
    const D = await data(); const f = $('[data-bform]'); const out = $('[data-bres]'); let not = new Set(); const byS = new Map(D.games.filter((g) => g.m3?.st).map((g) => [g.m3.st, g]));
    const quick = async () => { const P = await loadPrices(region()); const cur = curOf(P, region()); const mid = Object.values(P).map((x) => x[1]).sort((a, b) => a - b)[Math.floor(Object.keys(P).length / 2)] || 2000; const nice = (v) => { const e = 10 ** Math.floor(Math.log10(v)); return Math.round(v / e * 2) / 2 * e; }; const l = [.7, 1.5, 3, 6].map((k) => nice(mid * k)); f.sum.value = plainNum(l[1], cur); $('[data-bquick]').innerHTML = l.map((v) => `<button type="button" class="chip-btn" data-sum="${plainNum(v, cur)}">${esc(money(v, cur, C.loc))}</button>`).join(''); };
    await quick(); $('[data-bquick]').addEventListener('click', (e) => { const b = e.target.closest('[data-sum]'); if (b) { f.sum.value = b.dataset.sum; not = new Set(); draw(); } });
    const draw = async () => {
      const r = region(), P = await loadPrices(r), sum = toMinor(f.sum.value), l = list(); if (!(sum > 0)) return f.sum.focus(); const cur = curOf(P, r), src = f.from.value, g0 = f.g.value;
      const items = D.games.flatMap((g) => { const p = g.m3?.st && P[g.m3.st]; if (!p || not.has(g.id) || (g0 && !g.g.includes(g0))) return []; const s = l[g.id]; if (src === 'want' ? s !== 'want' : s && s !== 'want') return []; if (src === 'deals' && !p[2]) return []; return [{ g, now: p[0], was: p[1], pct: p[2] }]; });
      const B = basket(items, sum); if (!B.length) { out.innerHTML = `<p class="empty">${esc(S7.none)}</p>`; return; } const now = B.reduce((a, x) => a + x.now, 0), was = B.reduce((a, x) => a + x.was, 0);
      out.innerHTML = `<div class="btot"><p><small>${esc(S7.total)}</small><b>${esc(money(now, cur, C.loc))}</b></p>${was > now ? `<p><small>${esc(S7.was)}</small><s>${esc(money(was, cur, C.loc))}</s></p><p class="good">${esc(fill(S7.saved, { s: money(was - now, cur, C.loc) }))}</p>` : ''}<p class="hint">${esc(fill(S7.left, { s: money(sum - now, cur, C.loc) }))}</p></div><ul class="bset">${B.map((x) => `<li>${card(x.g)}<div><a class="bt" href="${href(x.g)}">${esc(x.g.title)}</a><p class="bwhy">${esc(x.g.m3.mc && x.g.m3.on ? fill(S7.why, { a: x.g.m3.mc, b: compact(x.g.m3.on, C.loc) }) : x.g.g.map((k) => C.groups[k]).slice(0, 2).join(' · '))}</p><p class="deal-price">${priceHtml(P[x.g.m3.st])}</p><p class="bact"><a class="btn orange sm" href="https://store.steampowered.com/app/${x.g.m3.st}/" target="_blank" rel="noopener nofollow">Steam</a><button type="button" class="btn soft sm" data-bwant="${x.g.id}" aria-pressed="${l[x.g.id] === 'want'}">${esc(S7.want)}</button><button type="button" class="linkbtn" data-bnot="${x.g.id}">${esc(S7.swap)}</button></p></div></li>`).join('')}</ul>`;
    };
    f.addEventListener('submit', (e) => { e.preventDefault(); not = new Set(); draw(); }); f.addEventListener('change', (e) => { if (e.target.name && e.target.name !== 'sum') draw(); }); addEventListener('gn-region', async () => { await quick(); draw(); drawW(); });
    out.addEventListener('click', (e) => { const n = e.target.closest('[data-bnot]'), w = e.target.closest('[data-bwant]'); if (n) { not.add(n.dataset.bnot); draw(); } if (w) { w.setAttribute('aria-pressed', String(setStatus(w.dataset.bwant, 'want') === 'want')); drawP(); } });
    // price targets
    const ul = $('[data-wlist]'); const drawW = async () => { const l = await priced(); ul.innerHTML = l.length ? l.map((x) => { const g = D.byId.get(x.id) || byS.get(x.st); return `<li class="${x.hit ? 'got' : ''}">${g ? card(g) : ''}<div><a class="bt" href="${g ? href(g) : '#'}">${esc(g?.title || '')}</a><p>${x.now === null ? esc(S7.noRegion) : `${esc(fill(S7.watchNow, { p: money(x.now, x.cur, C.loc) }))} · ${esc(S7.watchTo)} <b>${esc(money(x.to, x.cur, C.loc))}</b> <small>${x.r.toUpperCase()}</small>`}</p></div><p class="ws">${x.now === null ? '' : x.hit ? `<a class="btn orange sm" href="https://store.steampowered.com/app/${x.st}/" target="_blank" rel="noopener nofollow">${esc(S7.hit)}</a>` : esc(fill(S7.wait, { n: Math.ceil((1 - x.to / x.now) * 100) }))}</p><button type="button" class="linkbtn" data-wdrop="${x.st}" aria-label="${esc(S7.remove)}: ${esc(g?.title || '')}">×</button></li>`; }).join('') : `<li class="empty">${esc(S7.empty)}</li>`; $('[data-wlimit]').innerHTML = ME?.pro ? '' : `${esc(fill(S7.limit, { n: WATCH_MAX.free, m: WATCH_MAX.pro }))} <a href="${C.proUrl}">Pro</a>`; };
    drawW(); addEventListener('gn-watch', drawW); ul.addEventListener('click', (e) => { const b = e.target.closest('[data-wdrop]'); if (b) { dropWatch(+b.dataset.wdrop); drawW(); } });
    let sold = await loadPrices(region()); addEventListener('gn-region', async () => { sold = await loadPrices(region()); }); autocomplete($('[data-wadd]'), async (g) => { const r = region(), p = g.m3?.st && (await loadPrices(r))[g.m3.st]; if (!p) return toast(S7.noRegion); const v = prompt7(g, p); v.then((to) => { if (to && setWatch({ st: g.m3.st, id: g.id, r, to })) drawW(); }); }, { filter: (g) => g.m3?.st && sold[g.m3.st] });
    function prompt7(g, p) { return new Promise((ok) => { const li = document.createElement('li'); li.className = 'wnew'; li.innerHTML = `${card(g)}<form><label><span>${esc(g.title)} · ${esc(fill(S7.watchNow, { p: money(p[0], p[3], C.loc) }))}</span><input inputmode="decimal" aria-label="${esc(S7.target)}" value="${plainNum(Math.round(p[0] * .7 / 100) * 100 || p[0], p[3])}"></label><button class="btn orange sm">${esc(S7.follow)}</button></form>`; $('.empty', ul)?.remove(); $$('.wnew', ul).forEach((x) => x.remove()); ul.prepend(li); const i = $('input', li); i.focus(); i.select(); $('form', li).onsubmit = (e) => { e.preventDefault(); const to = toMinor(i.value); if (to > 0) { li.remove(); ok(to); } else i.focus(); }; }); }
    // the plan
    const wk = $('[data-week]'); wk.value = store.get('gn-week', 6); const drawP = () => { const l = list(), gs = ['playing', 'want'].flatMap((s) => Object.keys(l).filter((k) => l[k] === s)).map((id) => D.byId.get(id)).filter((g) => g && !g.pmin); $('[data-wkout]').textContent = wk.value; const Pn = plan(gs, +wk.value), h = Pn.reduce((a, x) => a + (x.n || 0), 0); $('[data-plansum]').textContent = h ? fill(S7.allHours, { n: h.toLocaleString(C.loc), w: Math.ceil(h / +wk.value).toLocaleString(C.loc) }) : ''; $('[data-plan]').innerHTML = Pn.length ? Pn.map((x) => `<li>${card(x.g)}<div><a class="bt" href="${href(x.g)}">${esc(x.g.title)}</a><p>${x.n === null ? esc(S7.noEnd) : `${esc(fill(S7.hours, { n: x.n }))} · ${esc(fill(S7.done, { d: new Intl.DateTimeFormat(C.loc, { day: 'numeric', month: 'long', year: 'numeric' }).format(x.end) }))}`}</p></div></li>`).join('') : `<li class="empty">${esc(S7.planEmpty)}</li>`; };
    drawP(); wk.addEventListener('input', () => { store.set('gn-week', +wk.value); drawP(); }); addEventListener('gn-lib', drawP); draw();
  })();
}
