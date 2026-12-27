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
export { store } from './db.js';
export const net = (u) => fetch(u, { signal: AbortSignal.timeout(20000), referrerPolicy: 'origin' });
const KIT = JSON.parse(document.getElementById('kit')?.textContent || '{}'), touch = () => /iPhone|iPad|iPod|Android/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Mac/.test(navigator.platform)), pull = (u, name) => { const a = document.createElement('a'); a.href = u; a.download = name; document.body.append(a); a.click(); a.remove(); };
/** A finished file. On a phone the page is often open inside another program, where a plain download goes nowhere: there the file is given to the window of the system, which can put it into Files or send it on. That window opens only from a press, hence the button. */
export function save(blob, name) {
  if (!touch()) { const u = URL.createObjectURL(blob); pull(u, name); setTimeout(() => URL.revokeObjectURL(u), 60000); return; }
  $('#dl')?.remove(); const d = document.createElement('dialog'), u = URL.createObjectURL(blob), file = new File([blob], name, { type: blob.type || 'application/octet-stream' }), can = !!navigator.canShare?.({ files: [file] }), mb = blob.size > 1e6 ? `${(blob.size / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(blob.size / 1024))} KB`; d.id = 'dl'; d.innerHTML = `<b>${esc(name)}</b><span>${mb}</span><div class="row"><button type="button" class="btn go" id="dg">${esc(KIT.get || '↓')}</button><a class="btn" href="${u}" target="_blank" rel="noopener">${esc(KIT.show || '↗')}</a><button type="button" class="btn" id="dx" aria-label="×">×</button></div>`; document.body.append(d);
  $('#dg', d).onclick = async () => { if (can) try { await navigator.share({ files: [file], title: name }); d.close(); return; } catch (e) { if (e.name === 'AbortError') return; } pull(u, name); }; $('#dx', d).onclick = () => d.close(); d.addEventListener('close', () => { d.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); }); d.showModal();
}
/** The content of #print as a PDF file. */
export async function report(html, name) { const b = document.activeElement, was = b?.tagName === 'BUTTON' ? b : null; if (was) { was.disabled = true; was.setAttribute('aria-busy', 'true'); } try { const { report: make } = await import(new URL(KIT.light, location.origin).href), r = await make(html, name); save(new Blob([r.data], { type: 'application/pdf' }), `${name.replace(/[\\/:*?"<>|]/g, ' ').slice(0, 90)}.pdf`); } finally { if (was) { was.disabled = false; was.removeAttribute('aria-busy'); } } }
export const chip = (r) => `<span class="st s-${r.state}">${esc(fill(C.app.st[r.state], { y: r.year || '' }))}</span>`;
