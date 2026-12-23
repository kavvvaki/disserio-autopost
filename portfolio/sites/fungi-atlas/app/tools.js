// Species page actions, spore print lab, compare, field journal, season radar, anatomy.
import { $, $$, C, esc, fill, nf, loadCat, photo, spUrl } from './core.js';
const get = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
export const store = {
  cmp: () => get('my.cmp', []).slice(0, 4),
  cmpSet: (l) => put('my.cmp', [...new Set(l)].slice(-4)),
  cmpAdd: (s) => store.cmpSet([...store.cmp().filter((x) => x !== s), s]),
  jr: () => get('my.jr', []),
  jrSet: (l) => put('my.jr', l),
};
const today = () => new Date().toISOString().slice(0, 10);

// ---------- species page ----------
export function initSpecies() {
  const g = $('[data-gal]');
  if (g) g.addEventListener('click', (e) => { const b = e.target.closest('[data-g]'); if (!b) return; $('[data-g-main]', g).src = b.dataset.src; const bg = $('[data-g-bg]', g); if (bg) bg.src = b.dataset.src; $('[data-g-cap]', g).textContent = b.dataset.cap; $$('[data-g]', g).forEach((x) => x.setAttribute('aria-current', x === b)); });
  $$('[data-cmp-add]').forEach((b) => { if (b.closest('[data-idk]')) return; b.addEventListener('click', () => { store.cmpAdd(b.dataset.cmpAdd); location.href = `/${C.loc}/compare/`; }); });
  $$('[data-jr-add]').forEach((b) => {
    const s = b.dataset.jrAdd; if (store.jr().some((x) => x.sp === s)) b.textContent = b.dataset.done;
    b.addEventListener('click', () => { const l = store.jr(); l.unshift({ id: Date.now(), sp: s, date: today(), place: '', note: '' }); if (store.jrSet(l)) { b.textContent = b.dataset.done; b.insertAdjacentHTML('afterend', ` <a class="btn ghost" href="/${C.loc}/journal/">→</a>`); } });
  });
}

// ---------- spore print lab ----------
const hex2rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
function lab([r, g, b]) {
  const f = (c) => { c /= 255; return c > 0.04045 ? ((c + 0.055) / 1.055) ** 2.4 : c / 12.92; };
  const [R, G, B] = [f(r), f(g), f(b)]; let x = (R * 0.4124 + G * 0.3576 + B * 0.1805) / 0.95047, y = R * 0.2126 + G * 0.7152 + B * 0.0722, z = (R * 0.0193 + G * 0.1192 + B * 0.9505) / 1.08883;
  const h = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116); x = h(x); y = h(y); z = h(z);
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
}
export function initSporeLab() {
  const box = $('[data-spl]'); if (!box) return; const S = C.spl;
  const ref = JSON.parse($('[data-spl-ref]').dataset.splRef).map((r) => ({ ...r, lab: lab(hex2rgb(r.hex)) }));
  const cv = $('[data-spl-cv]', box), x = cv.getContext('2d', { willReadFrequently: true }), out = $('[data-spl-out]', box); let has = false;
  const sample = (px, py, rad) => {
    const d = x.getImageData(Math.max(0, px - rad), Math.max(0, py - rad), rad * 2, rad * 2).data; let all = [0, 0, 0, 0], ink = [0, 0, 0, 0];
    for (let i = 0; i < d.length; i += 4) { const r = d[i], g = d[i + 1], b = d[i + 2]; const l = (Math.max(r, g, b) + Math.min(r, g, b)) / 510; all[0] += r; all[1] += g; all[2] += b; all[3]++; if (l > 0.08 && l < 0.92) { ink[0] += r; ink[1] += g; ink[2] += b; ink[3]++; } }
    const use = ink[3] > all[3] * 0.15 ? ink : all; return use.slice(0, 3).map((v) => Math.round(v / use[3]));
  };
  const show = (rgb) => {
    const L = lab(rgb); const best = ref.map((r) => ({ ...r, d: Math.hypot(L[0] - r.lab[0], L[1] - r.lab[1], L[2] - r.lab[2]) })).sort((a, b) => a.d - b.d).slice(0, 3);
    const hx = `#${rgb.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
    out.innerHTML = `<h3 style="font-size:16px">${esc(S.read)}</h3><p style="display:flex;gap:10px;align-items:center"><span class="swatch" style="--c:${hx};width:44px;height:44px"></span><span class="mono">${hx}</span></p><h3 style="font-size:16px;margin-top:14px">${esc(S.closest)}</h3><ul class="refs">${best.map((r) => `<li style="display:flex;gap:10px;align-items:center"><span class="swatch" style="--c:${r.hex}"></span><a href="${r.u}">${esc(r.name)}</a><small class="mono muted">${esc(fill(S.species, { n: nf(r.n) }))}</small></li>`).join('')}</ul><p class="src">${esc($('.src', out)?.textContent || '')}</p>`;
    x.strokeStyle = '#F17845'; x.lineWidth = 3;
  };
  const mark = (px, py, rad) => { x.save(); x.strokeStyle = '#F17845'; x.lineWidth = 3; x.beginPath(); x.arc(px, py, rad, 0, 7); x.stroke(); x.restore(); };
  let img = null;
  const redraw = () => { const s = Math.max(400 / img.width, 400 / img.height); x.drawImage(img, (400 - img.width * s) / 2, (400 - img.height * s) / 2, img.width * s, img.height * s); };
  $('[data-spl-file]', box).addEventListener('change', (e) => { const f = e.target.files[0]; if (!f) return; const u = URL.createObjectURL(f); img = new Image(); img.onload = () => { redraw(); has = true; const c = sample(200, 200, 60); show(c); mark(200, 200, 60); URL.revokeObjectURL(u); }; img.src = u; });
  cv.addEventListener('click', (e) => { if (!has) return; const b = cv.getBoundingClientRect(); const px = Math.round(((e.clientX - b.left) / b.width) * 400), py = Math.round(((e.clientY - b.top) / b.height) * 400); redraw(); const c = sample(px, py, 16); show(c); mark(px, py, 16); });
}

// ---------- compare ----------
export function initCompare() {
  const box = $('[data-cmp]'); if (!box) return; const K = C.cmp; const T = C.T;
  const P = new URLSearchParams(location.search); if (P.get('s')) { store.cmpSet(P.get('s').split(',').filter(Boolean)); history.replaceState(null, '', location.pathname); }
  const tbl = $('[data-cmp-table]', box);
  const render = (D) => {
    const list = store.cmp().map((s) => D.by.get(s)).filter(Boolean);
    if (!list.length) { tbl.innerHTML = `<p class="empty">${esc(K.empty)}</p>`; return; }
    const tv = (f, r) => (r[f].length ? r[f].map((v) => T[f][v] || v).join(', ') : '—');
    const rows = [
      ['photo', (r) => `<a href="${spUrl(r.slug)}"><img src="${photo(r.ph, 'medium')}" alt="${esc(r.name)}" loading="lazy"></a><b style="display:block;margin-top:6px;font-family:var(--h)">${esc(r.name)}</b><i class="mono" style="font-size:12px">${esc(r.lat)}</i><br><button class="btn ghost small" type="button" data-rm="${r.slug}" style="margin-top:6px">${esc(K.remove)}</button>`, () => 'x'],
      ['edib', (r) => (r.ed ? `<span class="safe s-${r.ed}">${esc(T.edib[r.ed])}</span>` : '—'), (r) => r.ed],
      ['fam', (r) => esc(r.fam || '—'), (r) => r.fam],
      ...['hym', 'cap', 'stipe', 'spore', 'eco'].map((f) => [f, (r) => (f === 'spore' && r.spore[0] ? `<span style="display:inline-flex;gap:6px;align-items:center"><i class="swatch" style="--c:${D.spore[r.spore[0]]};width:14px;height:14px"></i>${esc(tv(f, r))}</span>` : esc(tv(f, r))), (r) => tv(f, r)]),
      ['peak', (r) => (r.share ? esc(C.U.months[r.share.indexOf(Math.max(...r.share))]) : '—'), (r) => (r.share ? r.share.indexOf(Math.max(...r.share)) : -1)],
      ['occ', (r) => (r.occ ? nf(r.occ) : '—'), () => 'x'],
    ];
    tbl.innerHTML = `<div class="cmp" style="--n:${list.length}">${rows.map(([k, f, key]) => { const diff = k !== 'photo' && k !== 'occ' && list.length > 1 && new Set(list.map(key)).size > 1; return `<div class="k${diff ? ' diff' : ''}">${esc(K.row[k])}</div>${list.map((r) => `<div${diff ? ' class="diff"' : ''}>${f(r)}</div>`).join('')}`; }).join('')}</div>`;
  };
  loadCat().then((D) => {
    render(D);
    box.addEventListener('click', (e) => { const b = e.target.closest('[data-rm]'); if (b) { store.cmpSet(store.cmp().filter((s) => s !== b.dataset.rm)); render(D); } if (e.target.closest('[data-cmp-clear]')) { store.cmpSet([]); render(D); } });
    $('[data-cmp-find]', box).addEventListener('pick', (e) => { store.cmpAdd(e.detail); render(D); });
  });
}

// ---------- field journal ----------
export function initJournal() {
  const box = $('[data-jr]'); if (!box) return; const J = C.jr;
  const form = $('[data-jr-form]', box), list = $('[data-jr-list]', box), empty = $('[data-jr-empty]', box), count = $('[data-jr-count]', box), msg = $('[data-jr-msg]', box);
  form.date.value = today(); let D = null; const byName = new Map();
  const render = () => {
    const l = store.jr(); count.textContent = fill(J.count, { n: nf(l.length) }); empty.hidden = l.length > 0;
    list.innerHTML = l.map((e) => { const r = D?.by.get(e.sp); return `<li><span>${e.photo ? `<img src="${e.photo}" alt="">` : r ? `<img src="${photo(r.ph, 'square')}" alt="" loading="lazy">` : '<span class="noimg"></span>'}</span><div><b style="font-family:var(--h)">${r ? `<a href="${spUrl(r.slug)}">${esc(r.name)}</a>` : esc(e.spText || J.unknown)}</b><p class="mono muted" style="margin:2px 0">${esc(e.date)}${e.place ? ` · ${esc(e.place)}` : ''}</p>${e.note ? `<p style="margin:0;white-space:pre-wrap">${esc(e.note)}</p>` : ''}</div><button class="btn ghost small" type="button" data-del="${e.id}">${esc(J.del)}</button></li>`; }).join('');
  };
  loadCat().then((d) => { D = d; $('#jr-sp').innerHTML = d.rows.map((r) => { byName.set(r.name.toLowerCase(), r.slug); byName.set(r.lat.toLowerCase(), r.slug); return `<option value="${esc(r.name)}">${r.named ? esc(r.lat) : ''}</option>`; }).join(''); render(); });
  const shrink = (file) => new Promise((res) => { if (!file) return res(null); const u = URL.createObjectURL(file); const i = new Image(); i.onload = () => { const s = Math.min(1, 480 / Math.max(i.width, i.height)); const c = document.createElement('canvas'); c.width = i.width * s; c.height = i.height * s; c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); URL.revokeObjectURL(u); res(c.toDataURL('image/jpeg', 0.72)); }; i.onerror = () => res(null); i.src = u; });
  form.addEventListener('submit', async (e) => {
    e.preventDefault(); const t = form.sp.value.trim(); const slug = byName.get(t.toLowerCase()) || null;
    const entry = { id: Date.now(), sp: slug, spText: slug ? '' : t, date: form.date.value, place: form.place.value.trim(), note: form.note.value.trim(), photo: await shrink(form.photo.files[0]) };
    const l = store.jr(); l.unshift(entry);
    if (!store.jrSet(l)) { msg.textContent = J.full; return; }
    msg.textContent = ''; form.reset(); form.date.value = today(); render();
  });
  list.addEventListener('click', (e) => { const b = e.target.closest('[data-del]'); if (b && confirm(J.confirm)) { store.jrSet(store.jr().filter((x) => String(x.id) !== b.dataset.del)); render(); } });
  const dl = (name, type, text) => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); };
  $('[data-jr-json]', box).addEventListener('click', () => dl('mycora-journal.json', 'application/json', JSON.stringify(store.jr(), null, 1)));
  $('[data-jr-csv]', box).addEventListener('click', () => { const q = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`; dl('mycora-journal.csv', 'text/csv', ['date,species,latin,place,note', ...store.jr().map((e) => { const r = D?.by.get(e.sp); return [e.date, r ? r.name : e.spText, r ? r.lat : '', e.place, e.note].map(q).join(','); })].join('\n')); });
  $('[data-jr-import]', box).addEventListener('change', async (e) => { const f = e.target.files[0]; if (!f) return; try { const a = JSON.parse(await f.text()); if (!Array.isArray(a)) throw 0; const ok = a.filter((x) => x && typeof x.date === 'string').map((x) => ({ id: +x.id || Date.now() + Math.random(), sp: typeof x.sp === 'string' ? x.sp : null, spText: String(x.spText || ''), date: x.date.slice(0, 10), place: String(x.place || '').slice(0, 120), note: String(x.note || '').slice(0, 2000), photo: typeof x.photo === 'string' && x.photo.startsWith('data:image/') ? x.photo : null })); const ids = new Set(store.jr().map((x) => x.id)); if (!store.jrSet([...ok.filter((x) => !ids.has(x.id)), ...store.jr()])) msg.textContent = J.full; render(); } catch { msg.textContent = 'JSON?'; } e.target.value = ''; });
}

// ---------- season radar (live GBIF facets) ----------
export function initRadar() {
  const box = $('[data-rad]'); if (!box) return; const R = C.rad; const out = $('[data-rad-out]'), st = $('[data-rad-status]'); let m = new Date().getMonth(), c = ''; let seq = 0;
  const run = async () => {
    const my = ++seq; st.textContent = R.loading;
    try {
      const D = await loadCat();
      const u = `https://api.gbif.org/v1/occurrence/search?taxon_key=5&month=${m + 1}${c ? `&country=${c}` : ''}&facet=speciesKey&facetLimit=400&limit=0`;
      const j = await (await fetch(u)).json(); if (my !== seq) return;
      const counts = (j.facets?.[0]?.counts || []).map((x) => [D.byGbif.get(+x.name), x.count]).filter(([r]) => r).slice(0, 24);
      if (!counts.length) { out.innerHTML = ''; st.textContent = R.nothing; return; }
      const { cardHtml } = await import('./catalogue.js'); window.__SPORE = D.spore;
      out.innerHTML = `<ul class="cards">${counts.map(([r, n]) => cardHtml(r, `<small class="mono" style="color:var(--ink)">${esc(fill(R.recs, { n: nf(n) }))}</small>`)).join('')}</ul>`; st.textContent = '';
    } catch { if (my === seq) st.textContent = R.error; }
  };
  box.addEventListener('click', (e) => { const b = e.target.closest('[data-m]'); if (!b) return; m = +b.dataset.m; $$('[data-m]', box).forEach((x) => x.setAttribute('aria-pressed', x === b)); run(); });
  $('[data-rad-c]', box).addEventListener('change', (e) => { c = e.target.value; run(); });
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; void tz;
  run();
}

// ---------- anatomy ----------
export function initAnatomy() {
  const box = $('[data-anat]'); if (!box) return;
  const set = (k) => { $$('[data-part]', box).forEach((g) => g.classList.toggle('on', g.dataset.part === k)); $$('[data-part-btn]', box).forEach((b) => b.setAttribute('aria-pressed', b.dataset.partBtn === k)); };
  box.addEventListener('click', (e) => { if (e.target.closest('a')) return; const g = e.target.closest('[data-part]'); const b = e.target.closest('[data-part-btn]'); const k = g?.dataset.part || b?.dataset.partBtn; if (k) { set(k); if (g) $(`[data-part-btn="${k}"]`, box)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } });
}
