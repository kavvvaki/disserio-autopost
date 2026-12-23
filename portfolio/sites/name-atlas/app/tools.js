// Tool pages: map, trends, network, sound, discover, compare, saved.
import { $, $$, esc, fill, fold, U, C, nf, record, idx, facets, getJSON, store, disp, langName, scriptName, regionName, nameUrl, picker, speak, canSpeak, SERIES, icon } from './core.js';
import { mountMap } from './map.js';
import { drawChart } from './chart.js';
import { mountGraph } from './graph.js';

const qp = () => new URLSearchParams(location.search);
const setQ = (o) => { const p = qp(); for (const [k, v] of Object.entries(o)) { if (v == null || v === '') p.delete(k); else p.set(k, v); } history.replaceState(null, '', `${location.pathname}${p.toString() ? `?${p}` : ''}`); };
const VOW = /[aeiouyàáâãäåæèéêëìíîïòóôõöøùúûüýÿœ]+/gi;

export function initTool(t, el) { ({ map, trends, network, sound, discover, compare, saved })[t]?.(el); }

// ---- map ----
async function map(el) {
  const input = $('[data-pick]', el); const list = $('[data-mlist]', el);
  const k0 = qp().get('n') || input.dataset.k;
  const m = await mountMap($('[data-worldmap]', el), { k: k0, list });
  if (!m) return;
  const r0 = await record(k0); if (r0) input.value = disp(r0);
  picker(input, (row) => { m.show(row[0]); setQ({ n: row[0] }); });
  $$('input[name=layer]', el).forEach((x) => x.addEventListener('change', () => m.show(null, x.value)));
}

// ---- trends ----
async function trends(el) {
  const ccSel = $('[data-cc]', el); const names = $('[data-tnames]', el); const box = $('[data-tchart]', el); const brush = $('[data-brush]', el); const src = $('[data-tsrc]', el);
  const p = qp(); let list = (p.get('n') || 'mary,emma,olivia').split(',').filter(Boolean).slice(0, 4); if (p.get('cc') && C.pop[p.get('cc')]) ccSel.value = p.get('cc');
  let metric = 's'; let range = null; const recs = new Map();
  const cc = () => ccSel.value; const meta = () => C.pop[cc()];
  const draw = async () => {
    for (const k of list) if (!recs.has(k)) recs.set(k, await record(k));
    const m = meta(); range ||= [m.y0, m.y1]; range = [Math.max(m.y0, range[0]), Math.min(m.y1, range[1])];
    names.innerHTML = list.map((k, i) => { const r = recs.get(k); const has = r?.pop?.[cc()]; return `<span><i style="background:${SERIES[i]}"></i>${esc(r ? disp(r) : k)}${has ? '' : ` <small class="muted">${esc(fill(U.trends.noData, { name: '', cc: regionName(cc().toUpperCase()) }))}</small>`}<button type="button" data-rm="${esc(k)}" aria-label="${esc(fill(U.trends.remove, { name: r ? disp(r) : k }))}">${icon('x')}</button></span>`; }).join('');
    const series = [];
    list.forEach((k, i) => { const r = recs.get(k); const bys = r?.pop?.[cc()]; if (!bys) return; // both sexes summed for counts, max share for share
      const yrs = new Map(); for (const [, v] of Object.entries(bys)) { const arr = v[metric]; for (let j = 1; j < arr.length; j++) { const y = arr[0] + j - 1; const val = arr[j]; if (val == null) { if (!yrs.has(y)) yrs.set(y, null); continue; } yrs.set(y, metric === 'c' ? (yrs.get(y) || 0) + val : Math.max(yrs.get(y) || 0, val)); } }
      series.push({ name: disp(r), color: SERIES[i], pts: [...yrs].sort((a, b) => a[0] - b[0]) });
    });
    drawChart(box, series, { y0: range[0], y1: range[1], label: U.trends.h1 });
    if (!series.length) box.innerHTML = `<p class="muted">${esc(fill(U.trends.noData, { name: list.map((k) => (recs.get(k) ? disp(recs.get(k)) : k)).join(', '), cc: regionName(cc().toUpperCase()) }))}</p>`;
    src.innerHTML = `${esc(U.trends.src)}: <a href="${m.url}" rel="noopener">${esc(m.src)}</a>, ${m.y0}–${m.y1}. ${esc(metric === 's' ? U.trends.share : U.trends.count)}.`;
    drawBrush();
    setQ({ n: list.join(','), cc: cc() });
  };
  const drawBrush = () => {
    const m = meta(); const W = brush.clientWidth; const X = (y) => ((y - m.y0) / (m.y1 - m.y0)) * W;
    brush.innerHTML = `<div class="sel" style="left:${X(range[0])}px;width:${X(range[1]) - X(range[0])}px"></div><div class="h" data-h="0" style="left:${X(range[0])}px" tabindex="0" role="slider" aria-label="${esc(U.trends.range)}" aria-valuemin="${m.y0}" aria-valuemax="${m.y1}" aria-valuenow="${range[0]}"></div><div class="h" data-h="1" style="left:${X(range[1])}px" tabindex="0" role="slider" aria-label="${esc(U.trends.range)}" aria-valuemin="${m.y0}" aria-valuemax="${m.y1}" aria-valuenow="${range[1]}"></div><span class="lab" style="left:${X(range[0])}px">${range[0]}</span><span class="lab" style="left:${X(range[1])}px">${range[1]}</span>`;
  };
  let dragH = null;
  brush.addEventListener('pointerdown', (e) => { const h = e.target.closest('.h'); if (!h) return; dragH = +h.dataset.h; brush.setPointerCapture(e.pointerId); });
  brush.addEventListener('pointermove', (e) => { if (dragH == null) return; const m = meta(); const r = brush.getBoundingClientRect(); const y = Math.round(m.y0 + Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * (m.y1 - m.y0)); if (dragH === 0) range[0] = Math.min(y, range[1] - 5); else range[1] = Math.max(y, range[0] + 5); draw(); });
  brush.addEventListener('pointerup', () => { dragH = null; });
  brush.addEventListener('keydown', (e) => { const h = e.target.closest('.h'); if (!h) return; const d = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0; if (!d) return; e.preventDefault(); const i = +h.dataset.h; range[i] += d; if (range[0] > range[1] - 5) range[i] -= d; draw().then(() => $(`.h[data-h="${i}"]`, brush)?.focus()); });
  names.addEventListener('click', (e) => { const b = e.target.closest('[data-rm]'); if (!b) return; list = list.filter((k) => k !== b.dataset.rm); draw(); });
  ccSel.addEventListener('change', () => { range = null; draw(); });
  $$('input[name=metric]', el).forEach((x) => x.addEventListener('change', () => { metric = x.value; draw(); }));
  picker($('[data-add]', el), (row) => { if (!list.includes(row[0])) list = [...list, row[0]].slice(-4); $('[data-add]', el).value = ''; draw(); });
  addEventListener('resize', () => draw());
  draw();
}

// ---- network ----
async function network(el) {
  const input = $('[data-pick]', el); const k = qp().get('n') || 'maria';
  const g = await mountGraph($('[data-graph]', el), k, { onCenter: (r) => { input.value = disp(r); setQ({ n: r.k }); } });
  picker(input, (row) => g.load(row[0]));
}

// ---- sound ----
const SAY_LANGS = ['en', 'es', 'de', 'fr', 'pt', 'it', 'nl', 'pl', 'tr', 'ru', 'uk', 'cs', 'sv', 'fi', 'da', 'nb', 'hu', 'ro', 'el', 'he', 'ar', 'fa', 'hi', 'bn', 'th', 'zh', 'ja', 'ko', 'vi', 'id', 'ms', 'sk', 'hr', 'sr', 'bg', 'lt', 'lv', 'et', 'kk', 'sw'];
async function sound(el) {
  const box = $('[data-slab]', el); let list = (qp().get('n') || 'maria,john,alexander').split(',').filter(Boolean).slice(0, 5);
  const draw = async () => {
    const recs = (await Promise.all(list.map((k) => record(k)))).filter(Boolean);
    box.innerHTML = recs.map((r) => {
      const forms = []; const seen = new Set();
      const add = (v, l) => { if (!v || seen.has(`${v}|${l}`)) return; seen.add(`${v}|${l}`); forms.push([v, l]); };
      add(r.n, 'en'); for (const l of SAY_LANGS) add((r.L || {})[l] || (['es', 'de', 'fr', 'it', 'pt', 'nl', 'pl', 'sv'].includes(l) ? r.n : null), l);
      return `<div class="srow"><div><h2><a href="${nameUrl(r.k, r.pg)}">${esc(disp(r))}</a></h2><p class="sipa">${esc(U.sound.ipa)}: ${r.ipa ? r.ipa.map(([v, l]) => `<code>/${esc(v)}/</code>${l ? ` <small>${esc(langName(l))}</small>` : ''}`).join(', ') + ` <small>(${esc(U.sound.ipaSrc)})</small>` : `<em>${esc(U.sound.noIpa)}</em>`}</p><button type="button" class="rm" data-rm="${esc(r.k)}">${esc(U.savedP.remove)}</button></div>
<div><div class="sforms">${forms.slice(0, 16).map(([v, l]) => `<div class="sform"><div><span class="v" lang="${l}">${esc(v)}</span><small>${esc(langName(l))}</small></div><button type="button" class="say" data-say="${esc(v)}" data-lang="${l}" aria-label="${esc(U.sound.play)} ${esc(v)} (${esc(langName(l))})"${canSpeak(l) ? '' : ` title="${esc(U.sound.noVoice)}"`}>${icon('play')}</button></div>`).join('')}</div><p class="src">${esc(U.sound.generated)}</p></div></div>`;
    }).join('');
    setQ({ n: list.join(',') });
  };
  box.addEventListener('click', (e) => { const b = e.target.closest('[data-rm]'); if (!b) return; list = list.filter((k) => k !== b.dataset.rm); draw(); });
  picker($('[data-add]', el), (row) => { if (!list.includes(row[0])) list = [row[0], ...list].slice(0, 5); $('[data-add]', el).value = ''; draw(); });
  draw();
}

// ---- discover ----
async function discover(el) {
  const form = $('[data-dform]', el), list = $('[data-dlist]', el), count = $('[data-dcount]', el), more = $('[data-dmore]', el);
  count.textContent = U.common.loading;
  let F, I; try { [F, I] = await Promise.all([facets(), idx()]); } catch { count.textContent = U.common.error; return; }
  const D = new Map(I.map((r) => [r[0], r]));
  const p = qp(); for (const [k, v] of p) { const f = form.elements[k]; if (!f) continue; if (f instanceof RadioNodeList) { for (const x of f) x.checked = x.value === v; } else f.value = v; }
  let shown = 60; let meanSet = null;
  const like = (a, b) => { // similar sound: shared ending and vowel pattern on folded spelling
    if (!b) return 0; const va = (a.match(VOW) || []).join(''), vb = (b.match(VOW) || []).join(''); let s = 0; if (a.slice(-2) === b.slice(-2)) s += 2; if (a[0] === b[0]) s += 1; if (va === vb) s += 2; else if (va.slice(-1) === vb.slice(-1)) s += 1; if (Math.abs(a.length - b.length) <= 1) s += 1; return s;
  };
  const run = async () => {
    const v = Object.fromEntries(new FormData(form)); v.g = form.elements.g.value;
    const first = fold(v.first || ''), last = fold(v.last || ''); const likeQ = fold(v.like || '');
    const [lmin, lmax] = (v.len || '0-99').split('-').map(Number);
    if (v.mode === 'meaning' && v.q) { const M = await getJSON(C.mean); const w = fold(v.q).split(/\s+/).filter(Boolean); meanSet = new Set(M.filter(([, t]) => { const f = fold(t); return w.every((x) => f.includes(x)); }).map(([k]) => k)); } else meanSet = null;
    const qn = v.mode !== 'meaning' && v.q ? fold(v.q) : '';
    let rows = F.filter((f) => {
      const [k, g, len, syl, f3, l4, o, pop] = f;
      if (v.g && !(g === v.g || (v.g === 'f' && g === 'fm') || (v.g === 'm' && g === 'mf') || (v.g === 'u' && g.length === 2))) return false; if (v.o && o !== v.o) return false; if (first && !f3.startsWith(first.slice(0, 3))) return false;
      if (last && !l4.endsWith(last.slice(-4))) return false; if (v.syl && syl !== +v.syl) return false; if (len < lmin || len > lmax) return false;
      if (v.pop === 't' && pop !== 't') return false; if (v.pop && v.pop !== 't' && pop !== v.pop) return false;
      if (meanSet && !meanSet.has(k)) return false;
      if (qn) { const d = D.get(k); if (!d || !(fold(d[1]).includes(qn) || fold(d[2]).includes(qn))) return false; }
      return true;
    });
    if (likeQ) rows = rows.map((f) => [f, like(fold(D.get(f[0])?.[2] || D.get(f[0])?.[1] || ''), likeQ)]).filter((x) => x[1] >= 4 && fold(D.get(x[0][0])?.[1]) !== likeQ).sort((a, b) => b[1] - a[1] || b[0][9] - a[0][9]).map((x) => x[0]);
    else if (v.sort === 'a') rows.sort((a, b) => (D.get(a[0])?.[1] || '').localeCompare(D.get(b[0])?.[1] || '', C.loc));
    else if (v.sort === 'l') rows.sort((a, b) => a[2] - b[2] || b[9] - a[9]);
    else rows.sort((a, b) => b[10] - a[10] || b[9] - a[9]);
    count.textContent = rows.length ? fill(U.disc.found, { n: nf.format(rows.length) }) : U.disc.empty;
    const W = U.disc.why; const popL = { t: U.disc.popTop, r: U.disc.popRare, h: U.disc.popHist, n: U.disc.popNone, p: '' };
    list.innerHTML = rows.slice(0, shown).map((f) => {
      const d = D.get(f[0]); if (!d) return ''; const [k, g, len, syl, , , o, pop, c] = f;
      const why = [];
      if (v.g) why.push(fill(W.g, { v: U.g[g] })); if (v.o) why.push(fill(W.o, { v: langName(o) })); if (first) why.push(fill(W.f, { v: first })); if (last) why.push(fill(W.l, { v: last }));
      if (v.syl) why.push(fill(W.s, { v: syl })); if (v.len) why.push(fill(W.n, { v: len })); if (v.pop && popL[pop]) why.push(popL[pop]); if (likeQ) why.push(`${U.disc.similar}: ${v.like}`); if (meanSet) why.push(`${U.search.modes.meaning}: ${v.q}`);
      return `<li><a href="${nameUrl(k, d[4])}"><b>${esc(d[1])}</b><small>${esc(U.g[g] || '')}${o ? ` · ${esc(langName(o))}` : ''}${c ? ` · ${esc(regionName(c))}` : ''}</small>${why.length ? `<span class="why">${why.map((w) => `<i>${esc(w)}</i>`).join('')}</span>` : ''}</a></li>`;
    }).join('');
    more.hidden = rows.length <= shown;
    const qs = {}; for (const [k, x] of Object.entries(v)) qs[k] = x || null; setQ(qs);
  };
  let t = 0; form.addEventListener('input', () => { clearTimeout(t); shown = 60; t = setTimeout(run, 120); });
  form.addEventListener('change', () => { shown = 60; run(); });
  form.addEventListener('reset', () => setTimeout(() => { form.elements.q.value = ''; form.elements.mode.value = ''; run(); }, 0));
  more.addEventListener('click', () => { shown += 60; run(); });
  $('[data-random]', el).addEventListener('click', async () => { const pick = F.filter((f) => f[10])[Math.floor(Math.random() * F.filter((f) => f[10]).length)]; location.href = nameUrl(pick[0], 1); });
  run();
}

// ---- compare ----
async function compare(el) {
  const box = $('[data-cmp]', el); const p = qp();
  let list = (p.get('n') ? p.get('n').split(',') : store.cmp()).filter(Boolean).slice(0, 3);
  const draw = async () => {
    store.setCmp(list); setQ({ n: list.join(',') || null });
    if (!list.length) { box.innerHTML = `<p class="muted">${esc(U.cmp.empty)}</p>`; return; }
    const recs = (await Promise.all(list.map((k) => record(k)))).filter(Boolean);
    const R = U.cmp.rows;
    const peak = (r) => { let best = null, cc0 = null; for (const [cc, bys] of Object.entries(r.pop || {})) for (const [sex, { s }] of Object.entries(bys)) for (let i = 1; i < s.length; i++) if (s[i] != null && (!best || s[i] > best.v)) { best = { v: s[i], y: s[0] + i - 1, sex }; cc0 = cc; } return best ? `${best.y} · ${regionName(cc0.toUpperCase())} · ${nf.format(best.v)} ${U.common.per100k}` : '—'; };
    const rows = [
      [R.g, (r) => U.g[r.g] || U.g.u], [R.o, (r) => (r.lng || []).map(langName).join(', ') || '—'], [R.s, (r) => (r.scr || []).map(scriptName).join(', ') || '—'],
      [R.i, (r) => (r.ipa ? r.ipa.map(([v]) => `/${v}/`).join(', ') : '—')], [R.p, peak], [R.b, (r) => nf.format(r.b?.t || 0)],
      [R.c, (r) => Object.entries(r.b?.c || {}).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([c]) => regionName(c)).join(', ') || '—'],
    ];
    box.innerHTML = `<table class="cmpt"><thead><tr><th></th>${recs.map((r) => `<th><a href="${nameUrl(r.k, r.pg)}">${esc(disp(r))}</a><button type="button" data-rm="${esc(r.k)}">${esc(U.savedP.remove)}</button></th>`).join('')}</tr></thead><tbody>${rows.map(([h, f]) => { const vals = recs.map(f); const diff = new Set(vals).size > 1; return `<tr${diff ? ' class="diff"' : ''}><th>${esc(h)}</th>${vals.map((x) => `<td>${esc(x)}</td>`).join('')}</tr>`; }).join('')}</tbody></table><div class="cmpchart"><h2>${esc(U.trends.h1)}</h2>${Object.keys(C.pop).map((cc) => `<figure class="pchart" data-cc="${cc}"><figcaption><b>${esc(regionName(cc.toUpperCase()))}</b></figcaption><div class="cbox"></div></figure>`).join('')}</div>`;
    for (const cc of Object.keys(C.pop)) {
      const m = C.pop[cc]; const ser = [];
      recs.forEach((r, i) => { const bys = r.pop?.[cc]; if (!bys) return; const yrs = new Map(); for (const v of Object.values(bys)) for (let j = 1; j < v.s.length; j++) { const y = v.s[0] + j - 1; if (v.s[j] != null) yrs.set(y, Math.max(yrs.get(y) || 0, v.s[j])); } ser.push({ name: disp(r), color: SERIES[i], pts: [...yrs].sort((a, b) => a[0] - b[0]) }); });
      const fig = $(`figure[data-cc="${cc}"] .cbox`, box); if (ser.length) drawChart(fig, ser, { y0: m.y0, y1: m.y1 }); else fig.innerHTML = `<p class="muted">${esc(fill(U.trends.noData, { name: recs.map(disp).join(', '), cc: regionName(cc.toUpperCase()) }))}</p>`;
    }
  };
  box.addEventListener('click', (e) => { const b = e.target.closest('[data-rm]'); if (!b) return; list = list.filter((k) => k !== b.dataset.rm); draw(); });
  $('[data-clear]', el).addEventListener('click', () => { list = []; draw(); });
  $('[data-sharecmp]', el).addEventListener('click', async (e) => { const url = location.href; try { if (navigator.share) await navigator.share({ title: document.title, url }); else { await navigator.clipboard.writeText(url); $('span', e.currentTarget).textContent = U.prof.copied; } } catch {} });
  picker($('[data-add]', el), (row) => { if (!list.includes(row[0])) list = [...list, row[0]].slice(-3); $('[data-add]', el).value = ''; draw(); });
  draw();
}

// ---- saved ----
function saved(el) {
  const box = $('[data-cols]', el); const p = qp();
  if (p.get('c')) { // import a shared collection
    const items = p.get('c').split(',').filter(Boolean).map((k) => ({ k, l: k })); const cols = store.cols(); cols.push({ id: `c${Date.now()}`, name: p.get('t') || U.savedP.def, items }); store.saveCols(cols); setQ({ c: null, t: null });
  }
  const draw = () => {
    const cols = store.cols();
    const any = cols.some((c) => c.items.length);
    box.innerHTML = cols.map((c) => `<section class="col" data-id="${esc(c.id)}"><div class="colh"><h2>${esc(c.name)}</h2><button type="button" data-act="rename">${esc(U.savedP.rename)}</button><button type="button" data-act="export">${esc(U.savedP.export)}</button><button type="button" data-act="share">${esc(U.savedP.shareL)}</button>${cols.length > 1 ? `<button type="button" data-act="del">${esc(U.savedP.del)}</button>` : ''}</div>${c.items.length ? `<ul>${c.items.map((i) => `<li><a href="/${C.loc}/name/${encodeURIComponent(i.k)}/" data-k="${esc(i.k)}">${esc(i.l)}</a><button type="button" data-rm="${esc(i.k)}" aria-label="${esc(U.savedP.remove)}">${icon('x')}</button></li>`).join('')}</ul>` : `<p class="muted">${esc(U.savedP.empty)}</p>`}</section>`).join('');
    // links: documented names have pages, others open the short profile
    $$('a[data-k]', box).forEach(async (a) => { const r = await record(a.dataset.k); if (r) { a.href = nameUrl(r.k, r.pg); a.textContent = disp(r); } });
  };
  box.addEventListener('click', async (e) => {
    const sec = e.target.closest('.col'); if (!sec) return; const cols = store.cols(); const c = cols.find((x) => x.id === sec.dataset.id);
    const rm = e.target.closest('[data-rm]'); if (rm) { c.items = c.items.filter((i) => i.k !== rm.dataset.rm); store.saveCols(cols); draw(); return; }
    const act = e.target.closest('[data-act]')?.dataset.act; if (!act) return;
    if (act === 'rename') { const h = $('h2', sec); h.innerHTML = `<form data-ren><input value="${esc(c.name)}" maxlength="60" aria-label="${esc(U.savedP.name)}"></form>`; const f = $('form', h); const inp = $('input', f); inp.focus(); inp.select(); const done = () => { const v = inp.value.trim(); if (v) { c.name = v; store.saveCols(cols); } draw(); }; f.addEventListener('submit', (ev) => { ev.preventDefault(); done(); }); inp.addEventListener('blur', done); }
    if (act === 'del') { const b = e.target.closest('[data-act]'); if (b.dataset.armed) { store.saveCols(cols.filter((x) => x !== c)); draw(); } else { b.dataset.armed = '1'; b.textContent = U.savedP.confirm; setTimeout(() => { if (b.isConnected) { delete b.dataset.armed; b.textContent = U.savedP.del; } }, 4000); } }
    if (act === 'export') { const b = new Blob([JSON.stringify(c, null, 1)], { type: 'application/json' }); const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(b), download: `onomia-${c.name.replace(/\W+/g, '-')}.json` }); a.click(); }
    if (act === 'share') { const url = `${location.origin}/${C.loc}/saved/?t=${encodeURIComponent(c.name)}&c=${c.items.map((i) => encodeURIComponent(i.k)).join(',')}`; try { if (navigator.share) await navigator.share({ title: c.name, url }); else await navigator.clipboard.writeText(url); } catch {} }
  });
  $('[data-newcol]', el).addEventListener('click', () => { const cols = store.cols(); const id = `c${Date.now()}`; cols.push({ id, name: `${U.savedP.def} ${cols.length + 1}`, items: [] }); store.saveCols(cols); draw(); $(`.col[data-id="${id}"] [data-act=rename]`, box)?.click(); });
  draw();
}
