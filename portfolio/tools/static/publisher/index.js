// r2-publisher: write-only gateway from CI into R2 site buckets (bindings avoid the REST API rate limit).
// Auth: a random per-run key set as a Worker secret by the CI job itself; never stored anywhere else.
const eq = (a, b) => { if (!a || !b || a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; };
export default {
  async fetch(req, env) {
    if (!env.PUBLISH_KEY || !eq(req.headers.get('authorization') || '', `Bearer ${env.PUBLISH_KEY}`)) return new Response('forbidden', { status: 403 });
    const u = new URL(req.url); const b = env[(u.searchParams.get('bucket') || '').toUpperCase().replace(/-/g, '_')];
    if (!b) return new Response('unknown bucket', { status: 400 });
    if (req.method === 'GET' && u.pathname === '/get') { const o = await b.get(u.searchParams.get('key')); return o ? new Response(o.body) : new Response('', { status: 404 }); }
    if (req.method === 'POST' && u.pathname === '/put') {
      // Body: 4-byte big-endian header length, JSON header [[key, size, contentType, cacheControl, encoding]], then concatenated bodies.
      const buf = new Uint8Array(await req.arrayBuffer()); const hl = new DataView(buf.buffer).getUint32(0);
      const head = JSON.parse(new TextDecoder().decode(buf.subarray(4, 4 + hl))); let off = 4 + hl;
      await Promise.all(head.map(([key, size, type, cc, enc]) => { const body = buf.subarray(off, off + size); off += size; return b.put(key, body, { httpMetadata: { contentType: type, cacheControl: cc, ...(enc ? { contentEncoding: enc } : {}) } }); }));
      return Response.json({ ok: head.length });
    }
    if (req.method === 'POST' && u.pathname === '/del') { const keys = await req.json(); for (let i = 0; i < keys.length; i += 1000) await b.delete(keys.slice(i, i + 1000)); return Response.json({ ok: keys.length }); }
    return new Response('not found', { status: 404 });
  },
};
