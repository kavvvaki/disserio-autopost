// Excel 97–2003 (.xls): values of all sheets, dates by the format of the cell. Record numbers: [MS-XLS].
import { streams } from '../../../../portfolio/sites/textavera/engine/old.mjs'; import { day, isDate, tidy } from './table.mjs';
const ERR = { 0: '#NULL!', 7: '#DIV/0!', 15: '#VALUE!', 23: '#REF!', 29: '#NAME?', 36: '#NUM!', 42: '#N/A' };
export function xls(buf) {
  const get = streams(buf), b = get('Workbook') || get('Book'); if (!b) throw new Error('bad');
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength), u16 = (p) => v.getUint16(p, true), u32 = (p) => v.getUint32(p, true), wide = new TextDecoder('utf-16le'), new8 = u16(4) >= 0x600;
  let narrow = new TextDecoder('windows-1252'), old = false; const latin = new TextDecoder('latin1'), sheets = [], sst = [], xf = [], own = {}, out = [];
  // Text inside one record: length of 1 or 2 bytes, then in Excel 97+ a byte that says how the letters are stored.
  const str = (p, end, two) => { const n = two ? u16(p) : b[p]; p += two ? 2 : 1; if (!new8) return narrow.decode(b.subarray(p, Math.min(end, p + n))); const w = b[p++] & 1; return (w ? wide : latin).decode(b.subarray(p, Math.min(end, p + n * (w ? 2 : 1)))); };
  // The shared table of texts goes on in CONTINUE records; a text cut in two starts there with its storage byte again.
  const shared = (parts, total) => { let k = 0, p = parts[0][0] + 8; const left = () => parts[k][1] - p, go = () => { if (++k >= parts.length) throw new Error('end'); p = parts[k][0]; }, byte = () => { while (left() <= 0) go(); return b[p++]; }, two = () => byte() | (byte() << 8), skip = (n) => { while (n > 0) { while (left() <= 0) go(); const m = Math.min(n, left()); p += m; n -= m; } };
    try { for (let i = 0; i < total; i++) { let n = two(), f = byte(), s = ''; const runs = f & 8 ? two() : 0, ext = f & 4 ? two() + two() * 65536 : 0;
      while (n > 0) { if (left() <= 0) { go(); f = (f & ~1) | (b[p++] & 1); } const w = f & 1 ? 2 : 1, m = Math.min(n, Math.floor(left() / w)); if (!m) throw new Error('end'); s += (w === 2 ? wide : latin).decode(b.subarray(p, p + m * w)); p += m * w; n -= m; }
      sst.push(s); skip(runs * 4 + ext); } } catch (e) { if (e.message !== 'end') throw e; } };
  const each = (p, f) => { while (p + 4 <= b.length) { const id = u16(p), a = p + 4, end = Math.min(b.length, a + u16(p + 2)); if (f(id, a, end) === false) return; p = a + u16(p + 2); } };
  let parts = null;
  each(0, (id, a, end) => { if (parts && id !== 0x3c) { shared(parts, u32(parts[0][0] + 4)); parts = null; }
    if (id === 0x2f) throw new Error('locked'); if (id === 0x0a) return false;
    if (id === 0x42) { const c = u16(a); try { narrow = new TextDecoder(c === 10000 ? 'macintosh' : c === 932 ? 'shift_jis' : c === 936 ? 'gbk' : c === 949 ? 'euc-kr' : c === 950 ? 'big5' : `windows-${c}`); } catch { /* 1200 is for new files, their texts say it themselves */ } }
    else if (id === 0x22) old = u16(a) === 1; else if (id === 0x85) { if (b[a + 5] === 0) sheets.push([u32(a), str(a + 6, end)]); } else if (id === 0xfc) parts = [[a, end]]; else if (id === 0x3c) parts?.push([a, end]);
    else if (id === 0x41e) own[u16(a)] = str(a + 2, end, new8); else if (id === 0xe0) xf.push(u16(a + 2)); });
  const num = (x, n) => (isDate(xf[x] || 0, own[xf[x]]) && n >= 0 && n < 2958466 ? day(n, old) : n), t = new DataView(new ArrayBuffer(8)), rk = (k) => { let n; if (k & 2) n = k >> 2; else { t.setUint32(0, k & 0xfffffffc); t.setUint32(4, 0); n = t.getFloat64(0); } return k & 1 ? n / 100 : n; };
  for (const [pos, name] of sheets) { const rows = [], put = (r, c, x) => { (rows[r] ||= [])[c] = x; }; let deep = 0, wait = null;
    each(pos, (id, a, end) => { if (id === 0x809) { deep++; return; } if (id === 0x0a) return --deep > 0; if (deep > 1) return; /* a chart inside the sheet */
      const r = id !== 0x207 && end - a >= 6 ? u16(a) : 0, c = r || end - a >= 6 ? u16(a + 2) : 0;
      if (id === 0xfd) put(r, c, sst[u32(a + 6)] ?? ''); else if (id === 0x203) put(r, c, num(u16(a + 4), v.getFloat64(a + 6, true))); else if (id === 0x27e) put(r, c, num(u16(a + 4), rk(u32(a + 6) | 0)));
      else if (id === 0xbd) { for (let i = 0; a + 4 + i * 6 + 6 <= end - 2; i++) put(r, c + i, num(u16(a + 4 + i * 6), rk(u32(a + 6 + i * 6) | 0))); }
      else if (id === 0x204 || id === 0xd6) put(r, c, str(a + 6, end, true)); else if (id === 0x205) put(r, c, b[a + 7] ? ERR[b[a + 6]] || '#ERR' : b[a + 6] === 1);
      else if (id === 0x06) { if (u16(a + 12) !== 0xffff) put(r, c, num(u16(a + 4), v.getFloat64(a + 6, true))); else if (b[a + 6] === 0) wait = [r, c]; else if (b[a + 6] === 1) put(r, c, b[a + 8] === 1); else if (b[a + 6] === 2) put(r, c, ERR[b[a + 8]] || '#ERR'); }
      else if (id === 0x207 && wait) { put(...wait, str(a, end, true)); wait = null; } });
    out.push({ name, rows: tidy(Array.from(rows, (r) => r || [])) }); }
  return out;
}
