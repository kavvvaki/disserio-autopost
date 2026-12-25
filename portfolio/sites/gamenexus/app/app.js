// GameNexus client: the deal, the list (localStorage), catalog search and the board-game filter.
import { GROUPS, COLOR, TABLE_COLORS, SOLO, MULTI, COOP, session, lead, hash, deal, kidsOk } from '../engine/model.mjs';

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

function badge() { const n = Object.keys(list()).length; $$('[data-count]').forEach((b) => { b.textContent = n; b.hidden = !n; }); }
badge();

let DATA = null;
async function data() {
  if (DATA) return DATA;
  const r = await fetch(C.data); const j = await r.json();
  const games = j.g.map(([id, page, title, d, g, p, m, a, pop, s, dev, ser]) => ({ id, page, title, d, g, p, m, a, pop, s, dev, ser }));
  const table = j.t.map(([id, page, title0, pmin, pmax, a, min, max, pop, s, y]) => ({ id, page, title: title0.charAt(0).toLocaleUpperCase(C.loc) + title0.slice(1), pmin, pmax, a, min, max, pop, s, y }));
  DATA = { games, table, byId: new Map([...games, ...table].map((x) => [x.id, x])) };
  return DATA;
}
const href = (g) => (g.pmin ? (g.page ? C.urls.table + g.page + '/' : `${C.urls.tabletop}#${g.s}`) : (g.page ? C.urls.game + g.page + '/' : `${C.urls.catalog}#${g.s}`));
function cover(g, size = '', tag = 'a') {
  const table = !!g.pmin; const grp = table ? 'table' : lead(g); const t = g.title; const long = t.length > 26 ? ' long' : t.length > 16 ? ' mid' : '';
  const y = table ? g.y : g.d?.slice(0, 4); const label = table ? C.tableName : (C.groups || {})[grp] || '';
  return `<${tag} class="cv ${size}${long}" ${tag === 'a' ? `href="${href(g)}"` : ''} style="--c:${table ? TABLE_COLORS[hash(g.id + 'c') % TABLE_COLORS.length] : COLOR[grp]}" data-p="${hash(g.id) % 6}" data-id="${g.id}"><span class="cv-art" aria-hidden="true"></span><span class="cv-g">${esc(label)}</span><b class="cv-t">${esc(t)}</b>${y ? `<span class="cv-y">${esc(y)}</span>` : ''}</${tag}>`;
}
const modes = (g) => [g.m & SOLO && C.modes.solo, g.m & COOP && C.modes.coop, g.m & MULTI && C.modes.multi].filter(Boolean);
const tile = (g) => `<li class="tile">${cover(g)}<span class="tile-m">${esc(dur(session(g)))}${g.pmin ? ` · ${esc(players(g))}` : ''}</span></li>`;

// ---------- the deal ----------
const picker = $('[data-picker]');
if (picker) {
  const cards = $('[data-cards]'); let shown = []; let q = null; let seed = Date.now();
  const savedPlats = store.get(PLATS, []);
  $$('input[name=plat]', picker).forEach((i) => { i.checked = savedPlats.includes(i.value); });
  const platSum = () => { const v = $$('input[name=plat]:checked', picker).map((i) => C.plat[i.value]); $('[data-plats-sum]').textContent = v.length ? v.join(', ') : c.any; };
  platSum();
  picker.addEventListener('change', (e) => { if (e.target.name === 'plat') { store.set(PLATS, $$('input[name=plat]:checked', picker).map((i) => i.value)); platSum(); } });
  const read = () => ({ time: picker.time.value, mood: picker.mood.value, company: picker.comp.value, plats: $$('input[name=plat]:checked', picker).map((i) => i.value) });
  const why = (g) => [C.why.time[q.time], C.why.mood[q.mood], q.company === 'kids' && !kidsOk(g) ? null : C.why.comp[q.company]].filter(Boolean);
  const card = (g, i) => { const l = list(); const meta = g.pmin ? [players(g), dur(session(g))] : [dur(session(g)), modes(g).join(' · ')];
    return `<article class="dcard" style="--i:${i}" data-id="${g.id}">${cover(g, 'big')}<div class="dc-body"><p class="dc-meta">${meta.map(esc).join('<span aria-hidden="true"> · </span>')}</p><ul class="dc-why">${why(g).map((w) => `<li>${esc(w)}</li>`).join('')}</ul><div class="dc-act"><button type="button" class="btn sm ink" data-add="${g.id}" aria-pressed="${l[g.id] === 'want'}">${esc(C.status.want)}</button><button type="button" class="btn sm line" data-swap="${g.id}">${esc(C.H.swap)}</button></div></div></article>`; };
  const skip = () => { const l = list(); return new Set(Object.keys(l).filter((k) => l[k] === 'done' || l[k] === 'dropped')); };
  const draw = (gs, anim = true) => {
    shown = gs;
    cards.innerHTML = gs.length ? gs.map(card).join('') : `<p class="deal-none">${esc(c.none)}</p>`;
    if (anim && !matchMedia('(prefers-reduced-motion: reduce)').matches) { cards.classList.remove('dealing'); void cards.offsetWidth; cards.classList.add('dealing'); }
  };
  picker.addEventListener('submit', async (e) => {
    e.preventDefault(); const btn = $('button[type=submit]', picker); btn.disabled = true;
    const D = await data(); q = read(); seed = (Date.now() ^ hash(JSON.stringify(q))) >>> 0;
    draw(deal(D.games, D.table, q, 3, seed, skip())); btn.textContent = C.H.again; btn.disabled = false; $('[data-shared]').hidden = true;
    if (matchMedia('(max-width:1080px)').matches) $('[data-deal]').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  cards.addEventListener('click', async (e) => {
    const add = e.target.closest('[data-add]'); const sw = e.target.closest('[data-swap]');
    if (add) { const st = setStatus(add.dataset.add, 'want'); add.setAttribute('aria-pressed', st === 'want'); }
    if (sw) {
      const D = await data(); q = q || read(); const ex = skip(); shown.forEach((g) => ex.add(g.id));
      const pick = deal(D.games, D.table, q, 6, ++seed, ex).find((g) => !!g.pmin === !!D.byId.get(sw.dataset.swap)?.pmin) || deal(D.games, D.table, q, 1, seed, ex)[0];
      if (!pick) return; const i = shown.findIndex((g) => g.id === sw.dataset.swap); shown[i] = pick;
      const el = sw.closest('.dcard'); el.outerHTML = card(pick, i); const n = cards.children[i]; n.style.animation = 'deal .42s cubic-bezier(.2,.8,.2,1) both';
    }
  });
  $('[data-share]')?.addEventListener('click', async () => {
    const ids = shown.length ? shown.map((g) => g.id) : $$('.dcard', cards).map((x) => x.dataset.id); const qq = q || read();
    const u = `${location.origin}${location.pathname}?d=${ids.join(',')}&q=${qq.time}.${qq.mood}.${qq.company}`;
    try { if (navigator.share) await navigator.share({ url: u, title: document.title }); else { await navigator.clipboard.writeText(u); toast(c.copied); } } catch { /* cancelled */ }
  });
  // A shared deal opens as dealt.
  const sp = new URLSearchParams(location.search);
  if (sp.get('d')) (async () => {
    const D = await data(); const [time, mood, company] = (sp.get('q') || '60.unwind.duo').split('.');
    q = { time, mood, company, plats: [] }; ['time', 'mood', 'comp'].forEach((n, i) => { const v = [time, mood, company][i]; const r = $(`input[name=${n}][value="${v}"]`, picker); if (r) r.checked = true; });
    const gs = sp.get('d').split(',').map((id) => D.byId.get(id)).filter(Boolean).slice(0, 3); if (gs.length) { draw(gs); $('[data-shared]').hidden = false; }
  })();
  else $$('[data-add]', cards).forEach((b) => b.setAttribute('aria-pressed', list()[b.dataset.add] === 'want'));
  addEventListener('pageshow', () => $$('[data-add]', cards).forEach((b) => b.setAttribute('aria-pressed', list()[b.dataset.add] === 'want')));
}

// ---------- status on game pages ----------
function bindStatus(box) {
  const id = box.dataset.status; const paint = () => { const s = list()[id]; $$('[data-st]', box).forEach((b) => b.setAttribute('aria-pressed', b.dataset.st === s)); };
  paint(); box.addEventListener('click', (e) => { const b = e.target.closest('[data-st]'); if (b) { setStatus(id, b.dataset.st); paint(); } });
}
$$('[data-status]').forEach(bindStatus);

// ---------- board games filter ----------
const tf = $('[data-tfilter]');
if (tf) {
  const run = () => { const pl = tf.pl.value; const age = tf.age.value; let n = 0;
    $$('[data-tgrid] .tile').forEach((t) => { const ok = (pl === 'any' || (pl === '6' ? +t.dataset.pmax >= 6 : +t.dataset.pmin <= +pl && +t.dataset.pmax >= +pl)) && (age === 'any' || (t.dataset.age !== '' && +t.dataset.age <= +age)); t.hidden = !ok; if (ok) n++; });
    $('[data-tcount]').textContent = fill(C.c.boardCount || $('[data-tcount]').textContent.replace(/\d+/, '{n}'), { n }); };
  const base = $('[data-tcount]').textContent.replace(/\d+/, '{n}'); C.c.boardCount = base; tf.addEventListener('change', run);
  if (location.hash) { const el = document.getElementById(location.hash.slice(1)); if (el) { el.scrollIntoView({ block: 'center' }); el.querySelector('.cv')?.focus(); el.style.outline = '3px solid var(--brass)'; el.style.borderRadius = '12px'; } }
}

// ---------- catalog ----------
const cf = $('[data-cfilter]');
if (cf) {
  const grid = $('[data-cgrid]'); const more = $('[data-cmore]'); const count = $('[data-ccount]'); const tpl = C.C.count; let res = []; let n = 48;
  const norm = (s) => s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '');
  const run = async (keep) => {
    const D = await data(); const qv = norm(cf.q.value.trim()); const g = cf.g.value; const p = cf.p.value; const s = cf.s.value;
    res = D.games.filter((x) => (!g || x.g.includes(g)) && (!p || x.p.includes(p)) && (!qv || norm(x.title).includes(qv) || (x.dev && norm(x.dev).includes(qv)) || (x.ser && norm(x.ser).includes(qv))));
    res.sort(s === 'new' ? (a, b) => b.d.localeCompare(a.d) : s === 'old' ? (a, b) => a.d.localeCompare(b.d) : s === 'az' ? (a, b) => a.title.localeCompare(b.title, C.loc) : (a, b) => b.pop - a.pop);
    if (!keep) n = 48; grid.innerHTML = res.slice(0, n).map(tile).join('') || `<li class="deal-none" style="color:inherit;border-color:var(--line)">${esc(c.none)}</li>`;
    count.textContent = fill(tpl, { n: res.length }); more.hidden = res.length <= n;
  };
  let tm; cf.addEventListener('input', () => { clearTimeout(tm); tm = setTimeout(() => run(), 160); }); cf.addEventListener('submit', (e) => e.preventDefault());
  more.addEventListener('click', () => { n += 48; run(true); });
  const dlg = $('[data-gsheet]'); const body = $('[data-gbody]');
  const open = async (slug) => {
    const D = await data(); const g = D.games.find((x) => x.s === slug); if (!g) return; if (g.page) { location.href = href(g); return; }
    const G = C.Gm; const len = 'smle'[Math.max(...g.g.map((x) => 'smle'.indexOf({ action: 'm', adventure: 'm', shooter: 'm', platformer: 's', rpg: 'l', strategy: 'l', sim: 'e', racing: 'e', sports: 'e', horror: 's', puzzle: 's', fighting: 'e', party: 'e', story: 's', survival: 'e', roguelike: 'e', mmo: 'e' }[x] || 'm')))];
    body.innerHTML = `<div class="gs-in">${cover(g, '', 'div')}<div><h2 id="gs-h">${esc(g.title)}</h2><dl class="facts">${[[G.session, `${esc(dur(session(g)))} <small>${esc(c.est)}</small>`], [G.length, `${esc(C.len[len])} <small>${esc(c.est)}</small>`], [G.modes, esc(modes(g).join(' · '))], [G.platforms, esc(g.p.map((p) => C.plat[p] || p).join(', '))], [G.released, esc(new Intl.DateTimeFormat(C.loc, { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(g.d)))], g.a != null && [G.age, esc(fill(c.age, { n: g.a }))]].filter(Boolean).map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${v}</dd></div>`).join('')}</dl><div class="status" data-status="${g.id}">${Object.entries(C.status).map(([k, v]) => `<button type="button" class="chip-btn" data-st="${k}">${esc(v)}</button>`).join('')}</div><p class="g-links"><a href="https://www.wikidata.org/wiki/${g.id}" target="_blank" rel="noopener">${esc(c.wikidata)}</a></p><p class="hint">${esc(G.estNote)}</p></div></div>`;
    bindStatus($('[data-status]', body)); dlg.showModal();
  };
  grid.addEventListener('click', (e) => { const a = e.target.closest('a.cv'); if (a && a.hash && a.pathname === location.pathname) { e.preventDefault(); history.replaceState(null, '', a.hash); open(a.hash.slice(1)); } });
  $('[data-close]').addEventListener('click', () => dlg.close()); dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
  if (location.hash.length > 1) open(decodeURIComponent(location.hash.slice(1)));
}

// ---------- my games ----------
const col = $('[data-col]');
if (col) {
  const render = async () => {
    const l = list(); const ids = Object.keys(l); if (!ids.length) { col.innerHTML = `<p class="empty">${esc(C.C.empty)}</p>`; return; }
    const D = await data(); const by = {}; for (const id of ids) { const g = D.byId.get(id); if (g) (by[l[id]] ||= []).push(g); }
    col.innerHTML = Object.keys(C.status).filter((k) => by[k]).map((k) => `<section><h2>${esc(C.status[k])} <small>${esc(fill(C.C.count, { n: by[k].length }))}</small></h2><ul class="tiles">${by[k].map((g) => `<li class="tile">${cover(g)}<select class="tile-m" data-move="${g.id}" aria-label="${esc(g.title)}">${Object.entries(C.status).map(([s, v]) => `<option value="${s}"${s === k ? ' selected' : ''}>${esc(v)}</option>`).join('')}<option value="">×</option></select></li>`).join('')}</ul></section>`).join('');
  };
  render();
  col.addEventListener('change', (e) => { const s = e.target.closest('[data-move]'); if (!s) return; const l = list(); if (s.value) l[s.dataset.move] = s.value; else delete l[s.dataset.move]; store.set(LIST, l); badge(); render(); });
  $('[data-export]').addEventListener('click', () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify({ gamenexus: 1, list: list() }, null, 1)], { type: 'application/json' })); a.download = 'gamenexus-my-games.json'; a.click(); });
  $('[data-import]').addEventListener('change', async (e) => { try { const j = JSON.parse(await e.target.files[0].text()); if (j && j.list && typeof j.list === 'object') { const ok = Object.fromEntries(Object.entries(j.list).filter(([k, v]) => /^Q\d+$/.test(k) && C.status[v])); store.set(LIST, { ...list(), ...ok }); badge(); render(); } } catch { /* not ours */ } });
  $('[data-clear]').addEventListener('click', () => { store.set(LIST, {}); badge(); render(); toast(C.C.cleared); });
}

function toast(t) { const d = document.createElement('div'); d.textContent = t; d.setAttribute('role', 'status'); d.style.cssText = 'position:fixed;inset-inline:0;bottom:24px;margin:auto;width:max-content;max-width:90vw;background:#1C1C1A;color:#F4EFE3;padding:10px 18px;border-radius:999px;z-index:60;font-weight:600;box-shadow:0 10px 30px rgba(0,0,0,.3)'; document.body.appendChild(d); setTimeout(() => d.remove(), 2200); }
void GROUPS;
