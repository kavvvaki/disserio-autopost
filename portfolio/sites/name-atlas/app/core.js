// Shared helpers for Onomia v2 in the browser.
export const C = JSON.parse(document.getElementById('cfg').textContent);
export const U = C.U;
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const fill = (s, v = {}) => String(s ?? '').replace(/\{(\w+)\}/g, (m, k) => (k in v ? v[k] : m));
export const nf = new Intl.NumberFormat(C.loc);
let _lf; export const lj = (a) => { if (!a.length) return ''; if (!_lf) { try { _lf = new Intl.ListFormat(C.loc, { style: 'long', type: 'conjunction' }); } catch { _lf = { format: (x) => x.join(', ') }; } } return _lf.format(a); };
export const fold = (s) => String(s || '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '');
const cache = new Map();
export function getJSON(url) {
  if (!url) return Promise.reject(new Error('no url'));
  if (!cache.has(url)) cache.set(url, fetch(url).then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); }).catch((e) => { cache.delete(url); throw e; }));
  return cache.get(url);
}
export const SHARDS = C.shards;
export function shardOf(k) { let h = 5381; for (let i = 0; i < k.length; i++) h = ((h * 33) ^ k.charCodeAt(i)) >>> 0; return h % SHARDS; }
export async function record(k) { const s = await getJSON(`${C.shard}${shardOf(k)}.json?v=${C.sv}`); return s[k] ? { k, ...s[k] } : null; }
export const idx = () => getJSON(C.idx);
export const facets = () => getJSON(C.facets);
export const geo = () => getJSON(C.geo);
export const disp = (r) => (r.L && r.L[C.loc]) || r.n;
export const nameUrl = (k, pg) => (pg ? `/${C.loc}/name/${k}/` : `/${C.loc}/name/?n=${encodeURIComponent(k)}`);
const DN = {}; const dn = (type) => { try { return (DN[type] ||= new Intl.DisplayNames([C.loc === 'nb' ? 'nb' : C.loc, 'en'], { type, fallback: 'code' })); } catch { return null; } };
const cap = (s) => (s ? s.charAt(0).toLocaleUpperCase(C.loc) + s.slice(1) : s);
export const scrs = (r) => (r.scr || []).filter((c) => C.loc === 'en' || !c.startsWith('~'));
export const lngs = (r) => (r.lng || []).filter((c) => C.loc === 'en' || !c.startsWith('~'));
export const langName = (c) => { if (!c) return ''; if (c.startsWith('~')) return c.slice(1); try { const v = dn('language')?.of(c); return v && v !== c ? cap(v) : c; } catch { return c; } };
export const regionName = (c) => { try { return dn('region')?.of(c) || c; } catch { return c; } };
export const scriptName = (c) => { if (!/^[A-Z][a-z]{3}$/.test(c)) return c; try { return cap(dn('script')?.of(c) || c); } catch { return c; } };
export const ccIso = (cc) => cc.toUpperCase();
export const icon = (n) => ({
  play: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10-6.5z"/></svg>',
  stop: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="7" width="10" height="10" rx="1.5"/></svg>',
  x: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>',
}[n] || '');
export const SERIES = ['#394FD6', '#8A70E8', '#FF796B', '#151B2E'];

// ---- local storage (collections, compare) ----
const LS = { get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } } };
export const store = {
  cols() { const c = LS.get('onomia.cols', null); return Array.isArray(c) && c.length ? c : [{ id: 'c1', name: U.savedP.def, items: [] }]; },
  saveCols(c) { LS.set('onomia.cols', c); updateSavedCount(); },
  has(k) { return store.cols().some((c) => c.items.some((i) => i.k === k)); },
  toggle(k, label) { const cols = store.cols(); const on = store.has(k); if (on) cols.forEach((c) => { c.items = c.items.filter((i) => i.k !== k); }); else cols[0].items.push({ k, l: label }); store.saveCols(cols); return !on; },
  cmp() { return LS.get('onomia.cmp', []); }, setCmp(a) { LS.set('onomia.cmp', a.slice(0, 3)); },
};
export function updateSavedCount() { const n = store.cols().reduce((s, c) => s + c.items.length, 0); $$('[data-saved-count]').forEach((e) => { e.textContent = n ? String(n) : ''; }); }

// ---- device speech (always labelled "generated") ----
let voices = [];
const loadVoices = () => { try { voices = speechSynthesis.getVoices(); } catch { voices = []; } };
if ('speechSynthesis' in window) { loadVoices(); speechSynthesis.onvoiceschanged = loadVoices; }
export const canSpeak = (lang) => 'speechSynthesis' in window && (!lang || voices.some((v) => v.lang.toLowerCase().startsWith(lang.toLowerCase())) || !voices.length);
export function speak(text, lang, { onstart, onend, onboundary } = {}) {
  if (!('speechSynthesis' in window)) { onend?.(); return false; }
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  const v = voices.find((x) => x.lang.toLowerCase().startsWith((lang || 'en').toLowerCase()));
  if (v) u.voice = v; u.lang = v ? v.lang : lang || 'en'; u.rate = 0.85;
  u.onstart = () => onstart?.(); u.onend = () => onend?.(); u.onerror = () => onend?.(); u.onboundary = (e) => onboundary?.(e);
  speechSynthesis.speak(u); return true;
}

// ---- name picker (shared by tools): attaches suggestions to an input; calls onPick(row) ----
export function picker(input, onPick) {
  const box = document.createElement('div'); box.className = 'sres'; box.hidden = true; box.setAttribute('role', 'listbox'); input.parentElement.append(box);
  let rows = [], sel = -1;
  const render = async () => {
    const q = fold(input.value.trim()); if (!q) { box.hidden = true; return; }
    const I = await idx(); rows = searchRows(I, q, 'name').slice(0, 8); sel = rows.length ? 0 : -1;
    box.innerHTML = rows.length ? rows.map((r, i) => `<a href="#" role="option" data-i="${i}" aria-selected="${i === sel}"><b>${esc(r[1])}</b>${r[2] ? `<small>${esc(r[2])}</small>` : ''}<em>${esc(U.g[`${r[3]}Short`] || '')}</em></a>`).join('') : `<p>${esc(fill(U.search.none, { q: input.value }))}</p>`;
    box.hidden = false;
  };
  const choose = (i) => { const r = rows[i]; if (!r) return; box.hidden = true; input.value = r[1]; input.dataset.k = r[0]; onPick(r); };
  input.addEventListener('input', render);
  input.addEventListener('keydown', (e) => {
    if (box.hidden) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); sel = Math.max(0, Math.min(rows.length - 1, sel + (e.key === 'ArrowDown' ? 1 : -1))); $$('a', box).forEach((a, i) => a.setAttribute('aria-selected', i === sel)); }
    else if (e.key === 'Enter') { e.preventDefault(); choose(sel); } else if (e.key === 'Escape') box.hidden = true;
  });
  box.addEventListener('mousedown', (e) => { const a = e.target.closest('a'); if (a) { e.preventDefault(); choose(+a.dataset.i); } });
  input.addEventListener('blur', () => setTimeout(() => { box.hidden = true; }, 150));
}
// Rank index rows for a folded query. Row: [k, display, latin, g, pg, origins, countries]
export function searchRows(I, q, mode) {
  const out = [];
  if (mode === 'language') {
    const codes = new Set(); for (const r of I) for (const c of r[5].split(' ')) if (c && fold(langName(c)).startsWith(q)) codes.add(c);
    for (const r of I) if (r[5].split(' ').some((c) => codes.has(c))) out.push([r, r[4] ? 0 : 1]);
  } else if (mode === 'country') {
    const isos = new Set(); for (const r of I) for (const c of r[6].split(' ')) if (c && fold(regionName(c)).startsWith(q)) isos.add(c);
    for (const r of I) if (r[6].split(' ')[0] && isos.has(r[6].split(' ')[0])) out.push([r, r[4] ? 0 : 1]);
  } else {
    for (const r of I) {
      const a = fold(r[1]), b = r[2] ? fold(r[2]) : '';
      let s = -1;
      if (a === q || b === q) s = 0; else if (a.startsWith(q) || b.startsWith(q)) s = 1; else if (q.length > 2 && (a.includes(q) || b.includes(q))) s = 3;
      if (s >= 0) out.push([r, s * 2 + (r[4] ? 0 : 1)]);
    }
  }
  out.sort((x, y) => x[1] - y[1]);
  return out.map((x) => x[0]);
}
