// Documents, tables, e-books: which file goes through which engine. Everything happens on this page, nothing is sent anywhere.
import { unzip } from '../../../../portfolio/sites/textavera/engine/read.mjs'; import { zip } from '../../../../portfolio/sites/textavera/engine/write.mjs'; import { xls } from './xls.mjs'; import { doc as oldWord } from '../../../../portfolio/sites/textavera/engine/old.mjs';
import * as T from './table.mjs'; import reference from './reference.docx';
const V = window.__C?.lib || {}, bad = (code) => Object.assign(new Error(code), { code });
export const DOC = { docx: 'docx', docm: 'docx', dotx: 'docx', odt: 'odt', ott: 'odt', fodt: 'fodt', rtf: 'rtf', doc: 'doc', html: 'html', htm: 'html', xhtml: 'html', md: 'md', markdown: 'md', mdown: 'md', mkd: 'md', txt: 'txt', text: 'txt', log: 'txt', epub: 'epub', fb2: 'fb2', tex: 'latex', latex: 'latex', rst: 'rst', org: 'org', ipynb: 'ipynb', pptx: 'pptx', typ: 'typst', adoc: 'asciidoc', asciidoc: 'asciidoc', textile: 'textile', wiki: 'mediawiki', opml: 'opml' };
export const TAB = { xlsx: 'xlsx', xlsm: 'xlsx', xls: 'xls', ods: 'ods', csv: 'csv', tsv: 'csv', tab: 'csv', json: 'json', jsonl: 'json', ndjson: 'json' };
const OUT = { docx: 'docx', odt: 'odt', rtf: 'rtf', html: 'html5', md: 'gfm-raw_html+footnotes+tex_math_dollars', txt: 'plain', epub: 'epub3', fb2: 'fb2', tex: 'latex', rst: 'rst', pptx: 'pptx', ipynb: 'ipynb', adoc: 'asciidoc', typ: 'typst' };
const MIME = { docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', odt: 'application/vnd.oasis.opendocument.text', rtf: 'application/rtf', html: 'text/html;charset=utf-8', md: 'text/markdown;charset=utf-8', txt: 'text/plain;charset=utf-8', epub: 'application/epub+zip', fb2: 'application/x-fictionbook+xml', tex: 'application/x-tex', pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation', ods: 'application/vnd.oasis.opendocument.spreadsheet', csv: 'text/csv;charset=utf-8', tsv: 'text/tab-separated-values;charset=utf-8', json: 'application/json', pdf: 'application/pdf', zip: 'application/zip' };
const X = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'), ext = (n) => (/\.fb2\.zip$/i.test(n) ? 'fb2' : (n.match(/\.([^.]+)$/)?.[1] || '').toLowerCase()), base = (n) => n.replace(/(\.fb2)?\.[^.]+$/i, '');
export { ext, base };
/** Old files are often not in UTF-8: the declared letters first, then the ones that give the most real words. */
export function decode(u, lang) {
  if (u[0] === 0xff && u[1] === 0xfe) return new TextDecoder('utf-16le').decode(u); if (u[0] === 0xfe && u[1] === 0xff) return new TextDecoder('utf-16be').decode(u);
  try { return new TextDecoder('utf-8', { fatal: true }).decode(u); } catch { /* another alphabet */ }
  const said = new TextDecoder('latin1').decode(u.subarray(0, 2048)).match(/(?:encoding|charset)\s*=\s*["']?([\w-]+)/i)?.[1]; if (said && !/^utf-?8$/i.test(said)) try { return new TextDecoder(said).decode(u); } catch { /* unknown name */ }
  let hi = 0, n866 = 0; for (const b of u) if (b > 127) { hi++; if (b < 0xb0 || (b >= 0xe0 && b < 0xf0)) n866++; } const cyr = ['ru', 'kk', 'uk', 'bg', 'sr'].includes(lang) || hi > u.length * 0.25;
  if (!cyr) return new TextDecoder('windows-1252').decode(u); const w = new TextDecoder('windows-1251').decode(u), d = new TextDecoder('ibm866').decode(u), good = (t) => (t.match(/[а-яё]{3,}/g) || []).join('').length; return n866 > hi * 0.6 && good(d) > good(w) ? d : w;
}
let W, seq = 0; const jobs = new Map(); let tell = () => {};
export function stop() { W?.terminate(); W = null; for (const j of jobs.values()) j.no(bad('stop')); jobs.clear(); }
function pandoc(files, options) {
  if (!W) { W = new Worker(V.worker); W.onmessage = ({ data: m }) => { if (m.load !== undefined) return tell('load', m.load); const j = jobs.get(m.id); if (!j) return; jobs.delete(m.id); if (m.error) { console.info('pandoc:', m.error); j.no(bad(m.error === 'net' ? 'net' : 'file')); } else j.ok(m); }; W.onerror = (e) => { console.info(e.message); for (const j of jobs.values()) j.no(bad('memory')); jobs.clear(); W = null; }; }
  return new Promise((ok, no) => { const id = ++seq; jobs.set(id, { ok, no }); W.postMessage({ id, files, options, lib: V.pandoc }); });
}
const paras = (t) => `<!doctype html><meta charset="utf-8"><body>${t.replace(/\r\n?/g, '\n').split(/\n{2,}/).map((p) => p.trim() && `<p>${X(p.trim()).replace(/\n/g, '<br>')}</p>`).join('\n')}`;
/** A document into { files, from } that Pandoc understands. */
async function source(file, { lang, pics = [] }) {
  const e = ext(file.name); let u = new Uint8Array(await file.arrayBuffer()), from = DOC[e] || 'txt'; const files = {}, names = [];
  if (!u.length) throw bad('file'); const text = () => decode(u, lang).replace(/^\ufeff/, '');
  if (/\.zip$/i.test(file.name) || (e === 'fb2' && u[0] === 0x50 && u[1] === 0x4b)) { const z = await unzip(u.buffer), k = Object.keys(z).find((n) => /\.fb2$/i.test(n)); if (!k) throw bad('file'); u = await z[k](); from = 'fb2'; }
  if (from === 'doc') { if (u[0] === 0x50 && u[1] === 0x4b) from = 'docx'; else if (u[0] === 0x7b) from = 'rtf'; else { let s = ''; try { s = oldWord(u.buffer).text; } catch (x) { throw bad(x.message === 'locked' ? 'locked' : 'file'); } if (!s.trim()) throw bad('file'); return { files: { in: new TextEncoder().encode(paras(s)) }, from: 'html', names, old: true }; } }
  if (['docx', 'odt', 'epub', 'pptx'].includes(from) && !(u[0] === 0x50 && u[1] === 0x4b)) throw bad(u[0] === 0xd0 ? 'locked' : 'file');
  if (from === 'txt') { u = new TextEncoder().encode(paras(text())); from = 'html'; } else if (!['docx', 'odt', 'epub', 'pptx', 'rtf'].includes(from)) u = new TextEncoder().encode(from === 'fb2' ? text().replace(/^(<\?xml[^>]*encoding=)["'][^"']*["']/, '$1"utf-8"') : text());
  if (from === 'md') from = 'commonmark_x+autolink_bare_uris+task_lists+yaml_metadata_block';
  for (const p of pics) { files[p.name] = new Uint8Array(await p.arrayBuffer()); names.push(p.name); }
  files.in = u; return { files, from, names };
}
const guess = (t) => { const c = (t.match(/[а-яё]/gi) || []).length; return c > t.length * 0.2 ? (/[әғқңөұүһі]/i.test(t) ? 'kk' : 'ru') : ''; };
async function run(file, to, o) {
  const s = await source(file, o), out = `out.${to}`, title = base(file.name), opt = { from: s.from, to: OUT[to], 'input-files': ['in'], 'output-file': out, standalone: !['md', 'txt'].includes(to), wrap: 'none', metadata: { 'dx-title': title, 'dx-images': s.names } };
  if (to === 'html') Object.assign(opt, { 'embed-resources': true, 'html-math-method': { method: 'mathml' } }); if (to === 'md') opt['extract-media'] = 'images'; if (to === 'docx') { s.files['ref.docx'] = reference; opt['reference-doc'] = 'ref.docx'; }
  if (to === 'epub') { const l = guess(new TextDecoder().decode(s.files.in.subarray(0, 40000))) || (['ru', 'kk'].includes(o.lang) ? o.lang : ''); if (l) opt.metadata.lang = l; opt['html-math-method'] = { method: 'mathml' }; }
  return pandoc(s.files, opt);
}
/** Alphabets that the letters in our PDF do not have. An honest refusal is better than a page of empty boxes. */
const MISSING = /[\u0590-\u08ff\u0900-\u109f\u10a0-\u10ff\u1200-\u137f\u1780-\u17ff\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]/g;
async function toPdf(file, o, on) {
  let u; if (ext(file.name) === 'docx') u = new Uint8Array(await file.arrayBuffer()); else u = (await run(file, 'docx', o)).out;
  const z = await unzip(u.buffer.slice(u.byteOffset, u.byteOffset + u.byteLength)).catch(() => { throw bad('file'); }), x = z['word/document.xml'] ? new TextDecoder().decode(await z['word/document.xml']()).replace(/<[^>]*>/g, '') : ''; if (!z['word/document.xml']) throw bad('file'); if ((x.match(MISSING) || []).length > Math.max(3, x.length * 0.004)) throw bad('letters');
  on('work', 0); const { toPdf: make } = await import(V.light); const r = await make(u.buffer.slice(u.byteOffset, u.byteOffset + u.byteLength), base(file.name), (a, b) => on('work', b ? a / b : 0)); return r.data;
}
async function fromPdf(file, on) {
  const lib = await import('/assets/vendor/pdfjs/pdf.min.mjs'); lib.GlobalWorkerOptions.workerSrc = '/assets/vendor/pdfjs/pdf.worker.min.mjs'; let pdf; try { pdf = await lib.getDocument({ data: await file.arrayBuffer(), fontExtraProperties: true, standardFontDataUrl: '/assets/vendor/pdfjs/standard_fonts/' }).promise; } catch (e) { throw bad(e.name === 'PasswordException' ? 'locked' : 'file'); }
  const { scan, toWord, picture } = await import(V.pdfword), P = await scan(pdf, lib.OPS, { picture, on: (i) => on('work', i / pdf.numPages) }); if (P.reduce((n, p) => n + p.items.reduce((m, t) => m + t.s.trim().length, 0), 0) < 25 * P.length) throw bad('scan');
  const r = await toWord(P, { title: base(file.name) }); return new Uint8Array(await new Response(r.blob).arrayBuffer());
}
export const targets = (kind, e) => (kind === 'doc' ? ['docx', 'pdf', 'md', 'html', 'txt', 'epub', 'fb2', 'odt', 'rtf', 'tex', 'pptx'].filter((t) => t !== e && !(t === 'pptx' && !['md', 'markdown', 'html', 'org', 'rst'].includes(e))) : kind === 'tab' ? ['xlsx', 'ods', 'csv', 'json', 'md', 'html', 'tsv'].filter((t) => t !== e) : kind === 'pdf' ? ['docx', 'md', 'html', 'epub', 'odt', 'rtf'] : []);
/** Programs often save a new workbook, a web page or plain text under the name .xls. */
async function oldTable(file, lang, name) {
  const buf = await file.arrayBuffer(), h = new Uint8Array(buf); if (h[0] === 0xd0 && h[1] === 0xcf) return xls(buf); if (h[0] === 0x50 && h[1] === 0x4b) return T.xlsx(buf);
  const s = decode(h, lang).replace(/^\ufeff/, ''); if (!/^\s*</.test(s)) return T.csv(s, name);
  const d = new DOMParser().parseFromString(s, /<\?mso-application|urn:schemas-microsoft-com:office:spreadsheet"/.test(s.slice(0, 2000)) && !/<html/i.test(s.slice(0, 2000)) ? 'text/xml' : 'text/html'), sheets = d.getElementsByTagName('Worksheet');
  if (sheets.length) return [...sheets].map((w, i) => ({ name: w.getAttribute('ss:Name') || `Sheet${i + 1}`, rows: T.tidy([...w.getElementsByTagName('Row')].map((r) => { const row = []; for (const c of r.getElementsByTagName('Cell')) { const k = +c.getAttribute('ss:Index'), x = c.getElementsByTagName('Data')[0]; if (k) while (row.length < k - 1) row.push(''); const t = x?.textContent ?? ''; row.push(x?.getAttribute('ss:Type') === 'Number' && t !== '' ? +t : t); } return row; })) }));
  const tables = [...d.querySelectorAll('table')].filter((t) => !t.querySelector('table')); if (!tables.length) throw new Error('bad');
  return tables.map((t, i) => ({ name: tables.length > 1 ? `Table ${i + 1}` : name, text: true, rows: T.tidy([...t.rows].map((r) => [...r.cells].flatMap((c) => [c.textContent.replace(/\s+/g, ' ').trim(), ...Array(Math.max(0, Math.min(c.colSpan, 200) - 1)).fill('')]))) }));
}
/** One file into one format. Returns [{ name, blob }]. */
export async function convert(file, to, { lang = 'en', pics = [], on = () => {} } = {}) {
  tell = on; const name = base(file.name), e = ext(file.name), give = (u, x = to, n = name) => ({ name: `${n}.${x}`, blob: new Blob([u], { type: MIME[x] || 'text/plain;charset=utf-8' }) });
  if (TAB[e]) {
    const kind = TAB[e]; let S; try { S = kind === 'xls' ? await oldTable(file, lang, name) : kind === 'xlsx' ? await T.xlsx(await file.arrayBuffer()) : kind === 'ods' ? await T.ods(await file.arrayBuffer()) : T[kind](decode(new Uint8Array(await file.arrayBuffer()), lang).replace(/^\ufeff/, ''), name); } catch (x) { console.info(x); const h = new Uint8Array(await file.slice(0, 2).arrayBuffer()); throw bad(x.message === 'json' ? 'json' : x.message === 'locked' || (h[0] === 0xd0 && h[1] === 0xcf && kind !== 'xls') ? 'locked' : 'file'); }
    if (!S.some((s) => s.rows.length)) throw bad('empty'); if (to === 'xlsx') return [give(await T.toXlsx(S))]; if (to === 'ods') return [give(await T.toOds(S))]; if (to === 'json') return [give(T.toJson(S))]; if (to === 'md') return [give(T.toMd(S))]; if (to === 'html') return [give(T.toHtml(S, name))];
    const full = S.filter((s) => s.rows.length), d = to === 'tsv' ? '\t' : ','; return full.map((s) => give(`\ufeff${T.toCsv(s, d)}`, to, full.length > 1 ? `${name} - ${s.name.replace(/[\\/:*?"<>|]/g, ' ')}` : name));
  }
  if (e === 'pdf') { const w = await fromPdf(file, on); if (to === 'docx') return [give(w)]; file = new File([w], `${name}.docx`); }
  if (to === 'pdf') return [give(await toPdf(file, { lang, pics }, on))];
  const r = await run(file, to, { lang, pics }); if (to === 'md') r.out = new TextEncoder().encode(new TextDecoder().decode(r.out).replace(/\\\[([^\[\]\n]{1,80}?)\\\](?![(\[:])/g, '[$1]')); /* [46, p. 172] is a reference, not a link */ const media = Object.keys(r.media);
  if (to === 'md' && media.length) { const files = { [`${name}.md`]: r.out }; for (const k of media) files[k] = r.media[k]; return [{ name: `${name}.zip`, blob: new Blob([await (await zip(files)).arrayBuffer()], { type: MIME.zip }) }]; }
  return [give(r.out)];
}
