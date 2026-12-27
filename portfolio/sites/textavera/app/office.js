// LibreOffice inside the page: it is brought once, stays in the cache of the browser, and the document never leaves the device.
let engine = null, B = '';
/** Threads and enough memory. Phones get the light converter: the whole of LibreOffice takes about a gigabyte. */
export const able = () => typeof crossOriginIsolated !== 'undefined' && crossOriginIsolated && typeof SharedArrayBuffer === 'function' && typeof DecompressionStream === 'function' && !/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent) && !(navigator.maxTouchPoints > 1 && /Mac/.test(navigator.platform)) && !(navigator.deviceMemory < 4);
async function bring(o, type, on) {
  let i = 0, rd = null; const src = new ReadableStream({ async pull(c) { for (;;) { if (!rd) { if (i >= o.parts.length) return c.close(); const r = await fetch(`${B}${o.parts[i++]}`); if (!r.ok) throw new Error(`office ${r.status}`); rd = r.body.getReader(); } const { done, value } = await rd.read(); if (done) { rd = null; continue; } on(value.length); return c.enqueue(value); } } });
  const buf = await new Response(src.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); if (buf.byteLength !== o.full) throw new Error('office cut'); return URL.createObjectURL(new Blob([buf], { type }));
}
async function start(on) {
  B = new URL('/office/', location.origin).href; const L = await (await fetch(`${B}office.json`)).json(), all = L.wasm.size + L.data.size; let got = 0; const step = (n) => { got += n; on(Math.min(99, Math.floor(got / all * 100)), Math.round(all / 1048576)); };
  const [wasm, data] = await Promise.all([bring(L.wasm, 'application/wasm', step), bring(L.data, 'application/octet-stream', step)]), { WorkerBrowserConverter } = await import(`${B}browser.js`);
  const c = new WorkerBrowserConverter({ sofficeJs: `${B}soffice.js`, sofficeWasm: wasm, sofficeData: data, sofficeWorkerJs: `${B}soffice.worker.js`, browserWorkerJs: `${B}worker.js` }); let t; try { await Promise.race([c.initialize(), new Promise((_, no) => { t = setTimeout(() => no(new Error('office start')), 45000); })]); } catch (e) { try { c.destroy?.(); } catch { /* gone */ } throw e; } finally { clearTimeout(t); } URL.revokeObjectURL(data); return c;
}
/** A file into another format. on(percent, megabytes) while the engine is coming. A document that hangs is given up after three minutes. */
export async function convert(buf, name, to, on = () => {}) {
  engine ||= start(on).catch((e) => { engine = null; throw e; }); const c = await engine; let t;
  try { const r = await Promise.race([c.convert(new Uint8Array(buf.slice(0)), { outputFormat: to }, name), new Promise((_, no) => { t = setTimeout(() => no(new Error('office slow')), 180000); })]); if (!r?.data?.length) throw new Error('office empty'); return new Uint8Array(r.data); }
  catch (e) { engine = null; try { c.destroy?.(); } catch { /* gone */ } throw e; } finally { clearTimeout(t); }
}
