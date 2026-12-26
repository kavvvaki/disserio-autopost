import { read } from '../engine/read.mjs';
export const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
export const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const fill = (s, o) => s.replace(/\{(\w+)\}/g, (_, k) => o[k] ?? '');
export const C = JSON.parse($('#cfg').textContent);
export const num = (n) => new Intl.NumberFormat(`${C.loc}-u-nu-latn`, { maximumFractionDigits: 1 }).format(n);
export const url = (u) => (/^https?:\/\//.test(u || '') ? esc(u) : '#'); // addresses come from open catalogues: only web links are shown
const MAX = 20 * 1048576;
/** Reads a file; an error carries the text for the reader. The PDF reader is loaded only for a PDF. */
export async function open(file) {
  const E = C.err || C.app.err; if (file.size > MAX) throw new Error(E.big); let pdfjs; const pdf = /\.pdf$/i.test(file.name) || file.type === 'application/pdf';
  if (pdf) try { pdfjs = await import(new URL('/vendor/pdf.min.mjs', location.origin).href); pdfjs.GlobalWorkerOptions.workerSrc = '/vendor/pdf.worker.min.mjs'; } catch { throw new Error(E.net); }
  try { return await read(file, { pdfjs }); } catch (e) { throw new Error(E[e.message] || (pdf ? E.pdf : E.kind)); }
}
let base; const db = () => (base ||= new Promise((ok, no) => { const r = indexedDB.open('textavera', 2); r.onupgradeneeded = () => { for (const n of ['docs', 'mine', 'ai']) if (!r.result.objectStoreNames.contains(n)) r.result.createObjectStore(n, { keyPath: 'id' }); }; r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }));
const act = async (store, mode, f) => { const d = await db(); return new Promise((ok, no) => { const r = f(d.transaction(store, mode).objectStore(store)); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }); };
/** Papers stay in this browser. A browser that forbids storage simply forgets them. */
export const store = { all: (s) => act(s, 'readonly', (o) => o.getAll()).catch(() => []), put: (s, v) => act(s, 'readwrite', (o) => o.put(v)).catch(() => null), del: (s, id) => act(s, 'readwrite', (o) => o.delete(id)).catch(() => null), clear: (s) => act(s, 'readwrite', (o) => o.clear()).catch(() => null) };
export const net = (u) => fetch(u, { signal: AbortSignal.timeout(20000), referrerPolicy: 'origin' });
export const save = (blob, name) => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); };
export const chip = (r) => `<span class="st s-${r.state}">${esc(fill(C.app.st[r.state], { y: r.year || '' }))}</span>`;
