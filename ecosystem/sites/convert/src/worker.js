// Pandoc in the browser (GPL-2.0-or-later, https://github.com/jgm/pandoc, build https://github.com/pandoc/pandoc-wasm). Runs in its own thread: the page never freezes and a stop is immediate.
import { createPandocInstance } from './pandoc-core.js';
import { decompress } from 'fzstd'; import strip from './strip.lua';
let ready;
async function load({ parts, size }) {
  let got = 0; const box = await self.caches?.open('dx-pandoc').catch(() => null);
  const piece = async (u) => { let r = await box?.match(u); const kept = !!r; if (!r) { r = await fetch(u); if (!r.ok) throw new Error('net'); box?.put(u, r.clone()).catch(() => {}); }
    const rd = r.body.getReader(), out = []; for (;;) { const { done, value } = await rd.read(); if (done) break; out.push(value); got += value.length; if (!kept) self.postMessage({ load: Math.min(1, got / size) }); } return out; };
  const all = (await Promise.all(parts.map(piece))).flat(), z = new Uint8Array(all.reduce((n, c) => n + c.length, 0)); let o = 0; for (const c of all) { z.set(c, o); o += c.length; }
  if (box) for (const k of await box.keys()) if (!parts.some((p) => k.url.endsWith(p))) box.delete(k);
  return createPandocInstance(decompress(z));
}
self.onmessage = async ({ data: m }) => {
  try {
    ready ||= load(m.lib); const P = await ready, files = { 'strip.lua': strip }; for (const [k, v] of Object.entries(m.files)) files[k] = new Blob([v]);
    const r = await P.convert({ ...m.options, filters: ['strip.lua'] }, null, files), name = m.options['output-file'], out = r.files[name];
    if (!out || (files[name] && out === files[name])) throw new Error((r.stderr || r.stdout || 'empty').slice(0, 400));
    const media = {}; for (const [k, b] of Object.entries(r.mediaFiles || {})) if (k !== name) media[k] = new Uint8Array(await b.arrayBuffer());
    self.postMessage({ id: m.id, out: new Uint8Array(await out.arrayBuffer()), media });
  } catch (e) { if (e.message === 'net') ready = null; self.postMessage({ id: m.id, error: String(e.message || e) }); }
};
