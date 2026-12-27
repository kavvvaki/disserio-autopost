// How a document comes into a tool: chosen, dropped, pasted, handed over by another page or opened from the list of documents.
import { $, $$, C, esc, fill, num, open } from './lib.js'; import { library, taken, store, used } from './db.js'; import { headings } from '../engine/thesis.mjs'; import { language } from '../engine/text.mjs';
export const RTL = ['ar', 'he', 'fa']; const say = (t) => { const s = $('#say'); if (s) { s.textContent = t || ''; s.hidden = !t; } }; export { say };
export function intake(run, { example, raw } = {}) {
  const box = $('#take'), tx = $('#tx'), go = $('#go'), wait = (on) => { $('#pick').disabled = on; box.setAttribute('aria-busy', on); };
  const start = async (d) => { say(); wait(true); try { await run(d); } catch (e) { say(e.said || C.t.err); console.info(e); used(C.tool, true); } wait(false); };
  const file = async (fs) => { const L = [...fs]; if (!L.length) return; if (raw) return start(L); say(); wait(true); try { const f = L[0], buf = await f.arrayBuffer(), d = await open(new File([buf], f.name, { type: f.type })); wait(false); await start({ name: f.name.replace(/\.\w+$/, ''), kind: d.kind, buf: ['docx', 'pdf'].includes(d.kind) ? buf : null, text: d.text, odd: d.odd }); } catch (e) { say(e.message); wait(false); } };
  $('#pick').onclick = () => $('#fl').click(); $('#fl').onchange = (e) => { file(e.target.files); }; $('#fl').onclick = (e) => { e.target.value = ''; };
  const drop = (e) => { e.preventDefault(); box.classList.remove('over'); file(e.dataTransfer.files); }; box.addEventListener('dragover', (e) => { e.preventDefault(); box.classList.add('over'); }); box.addEventListener('dragleave', (e) => { if (!box.contains(e.relatedTarget)) box.classList.remove('over'); }); box.addEventListener('drop', drop);
  if (tx) { tx.oninput = () => { go.disabled = !tx.value.trim(); }; go.onclick = () => start({ name: '', kind: 'txt', buf: null, text: tx.value.replace(/\r\n?/g, '\n').trim() }); tx.oninput(); } const ex = $('#ex'); if (ex && example) ex.onclick = () => start({ name: C.t.sample, kind: 'txt', buf: null, text: example, demo: true });
  (async () => { const id = new URLSearchParams(location.search).get('doc'); const d = id ? await store.get('files', id) : await taken(); if (d && !raw) start(d); else if (d?.buf && raw) start([new File([d.buf], `${d.name}.${d.kind}`)]); })();
  return { again: () => { $('#out').innerHTML = ''; box.hidden = false; if (tx) { tx.value = ''; tx.oninput(); } if (location.search) history.replaceState(null, '', location.pathname); box.scrollIntoView({ block: 'center' }); } };
}
/** The document with coloured places. marks: { a, b, i, c }. A place that begins inside another one waits its turn. */
export function paint(el, text, marks, cur = -1) {
  const M = [...marks].filter((m) => m.a >= 0 && m.b > m.a).sort((x, y) => x.a - y.a || y.b - x.b), H = new Set(headings(text).map((h) => h.a)); let at = 0; const l = language(text); el.lang = l; el.dir = RTL.includes(l) ? 'rtl' : 'ltr';
  el.innerHTML = text.split('\n').map((line) => { const a = at, b = a + line.length; at = b + 1; if (!line.trim()) return ''; let h = '', p = a; for (const m of M) { const x = Math.max(m.a, p), y = Math.min(m.b, b); if (y <= x || m.b <= a || m.a >= b) continue; h += `${esc(text.slice(p, x))}<mark data-i="${m.i}" class="${m.c || ''}${m.i === cur ? ' cur' : ''}">${esc(text.slice(x, y))}</mark>`; p = y; } return `<p${H.has(a) ? ' class="h"' : ''}>${h}${esc(text.slice(p, b))}</p>`; }).join('');
}
export const into = (el, i) => { const m = $(`mark[data-i="${i}"]`, el); $$('mark.cur', el).forEach((x) => x.classList.remove('cur')); if (!m) return; $$(`mark[data-i="${i}"]`, el).forEach((x) => x.classList.add('cur')); const r = m.getBoundingClientRect(), w = el.getBoundingClientRect(); el.scrollBy({ top: r.top - w.top - w.height / 3, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); if (matchMedia('(max-width:1000px)').matches) el.scrollIntoView({ block: 'nearest' }); };
export const keepDoc = async (d) => (d.demo || d.id ? d : { ...d, ...(await library(d)) });
export { $, $$, C, esc, fill, num };
