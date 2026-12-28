// The PDF engine in a thread of its own, so that the page answers while a file is being worked on. Nothing is sent anywhere: it only takes PDFium and the open fonts from this site.
import { init } from '@embedpdf/pdfium';
import { start } from '../engine/pdfedit.mjs';
const get = async (u) => { const r = await fetch(u); if (!r.ok) throw new Error('net'); return new Uint8Array(await r.arrayBuffer()); };
let E = null, line = Promise.resolve(); const ready = () => (E ||= get('/vendor/pdfium.wasm').then((w) => start(init, w.buffer, (f) => get(`/vendor/fonts/${f}`))).catch((e) => { E = null; throw e; }));
onmessage = ({ data: { n, f, a } }) => { line = line.then(async () => { try { const e = await ready(), r = f === 'ready' ? true : await e[f](...a), move = r?.data?.buffer ? [r.data.buffer] : r instanceof Uint8Array ? [r.buffer] : []; postMessage({ n, r }, move); } catch (e) { postMessage({ n, e: e.message || String(e) }); } }); };
