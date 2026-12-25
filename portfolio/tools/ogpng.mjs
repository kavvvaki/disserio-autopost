// Share pictures without a picture library: 1200×630 indexed PNG made of plain areas. Under a kilobyte each, so every color or page can have its own.
import { deflateSync } from 'node:zlib';
const T = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc = (b) => { let c = 0xffffffff; for (const x of b) c = T[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
const chunk = (t, d) => { const n = Buffer.alloc(4), e = Buffer.alloc(4), b = Buffer.concat([Buffer.from(t), d]); n.writeUInt32BE(d.length); e.writeUInt32BE(crc(b)); return Buffer.concat([n, b, e]); };
// areas: [x, y, width, height, [r, g, b]] painted in order; the first one is the ground.
export function ogPng(areas, w = 1200, h = 630) {
  const px = new Uint8Array(w * h); areas.forEach(([x, y, aw, ah], i) => { for (let r = Math.round(y); r < Math.min(h, Math.round(y + ah)); r++) px.fill(i, r * w + Math.round(x), r * w + Math.min(w, Math.round(x + aw))); });
  const raw = Buffer.alloc((w + 1) * h); for (let r = 0; r < h; r++) Buffer.from(px.buffer, r * w, w).copy(raw, r * (w + 1) + 1);
  const head = Buffer.alloc(13); head.writeUInt32BE(w, 0); head.writeUInt32BE(h, 4); head[8] = 8; head[9] = 3;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('PLTE', Buffer.from(areas.flatMap((a) => a[4].map((v) => Math.max(0, Math.min(255, Math.round(v))))))), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}
