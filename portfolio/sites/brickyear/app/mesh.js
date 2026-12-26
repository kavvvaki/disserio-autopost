// Worker: one city file becomes triangles.
import earcut from 'earcut';
import { open } from '../engine/pack.mjs';
export function build(C) {
    // Triangles stand in the order of 400 m squares, so squares outside the screen are not drawn at all; all faces look outwards, so the far walls are skipped.
    const P = C.xy.length / 2, buf = new Int16Array(P * 8), ix = []; const first = new Uint32Array(C.n), count = new Uint32Array(C.n), Q = 800, cells = new Map();
    for (let k = 0; k < C.n; k++) { const i = C.at[k] * 2, q = `${Math.floor(C.xy[i] / Q)},${Math.floor(C.xy[i + 1] / Q)}`; if (!cells.has(q)) cells.set(q, []); cells.get(q).push(k); } const out = [];
    for (const list of cells.values()) { const c = { a: ix.length, x0: 1e9, y0: 1e9, x1: -1e9, y1: -1e9, h: 0 };
      for (const k of list) { const a = C.at[k], n = C.at[k + 1] - a, f = new Array(n * 2), code = C.year[k] + 4096 * C.kind[k]; let turn = 0; first[k] = ix.length; c.h = Math.max(c.h, C.high[k] / 10); for (let i = 0; i < n; i++) { const j = a + i, x = C.xy[j * 2], y = C.xy[j * 2 + 1], j2 = a + (i + 1) % n; turn += x * C.xy[j2 * 2 + 1] - C.xy[j2 * 2] * y; f[i * 2] = x; f[i * 2 + 1] = y; if (x < c.x0) c.x0 = x; if (x > c.x1) c.x1 = x; if (y < c.y0) c.y0 = y; if (y > c.y1) c.y1 = y; for (const t of [0, 1]) buf.set([x, y, t ? C.high[k] : 0, code], (j * 2 + t) * 4); }
        const r = earcut(f); for (let i = 0; i < r.length; i += 3) { const [p, q, z] = [r[i], r[i + 1], r[i + 2]], s = (f[q * 2] - f[p * 2]) * (f[z * 2 + 1] - f[p * 2 + 1]) - (f[z * 2] - f[p * 2]) * (f[q * 2 + 1] - f[p * 2 + 1]); for (const v of s < 0 ? [p, z, q] : [p, q, z]) ix.push((a + v) * 2 + 1); }
        for (let i = 0; i < n; i++) { let q = (a + i) * 2, z = (a + (i + 1) % n) * 2; if (turn < 0) [q, z] = [z, q]; ix.push(q, z, z + 1, q, z + 1, q + 1); } count[k] = ix.length - first[k]; }
      c.n = ix.length - c.a; out.push(c); }
    return { buf, ix: Uint32Array.from(ix), first, count, cells: out };
}
const unzip = async (u) => { const r = await fetch(u); if (!r.ok) throw new Error(`${r.status} ${u}`); return new Uint8Array(await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()); };
self.onmessage = async ({ data }) => { try { const C = open(await unzip(data)), m = build(C); self.postMessage({ C, ...m }, [m.buf.buffer, m.ix.buffer, m.first.buffer, m.count.buffer, C.xy.buffer]); } catch (e) { self.postMessage({ error: e.message }); } };
