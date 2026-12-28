// The PDF editor's engine: PDFium (the engine of Chrome's viewer) with what an editor needs on top of it.
// It finds paragraphs, pictures and drawings on a page, rewrites text in the font of the document, moves parts and carries them into another file.
// Everything outside of the change stays as it was. The same code runs in the page's worker and in the tests.
const near = (a, b, t) => Math.abs(a - b) <= t, med = (a) => [...a].sort((x, y) => x - y)[a.length >> 1];
const mul = (m, n) => [m[0] * n[0] + m[1] * n[2], m[0] * n[1] + m[1] * n[3], m[2] * n[0] + m[3] * n[2], m[2] * n[1] + m[3] * n[3], m[4] * n[0] + m[5] * n[2] + n[4], m[4] * n[1] + m[5] * n[3] + n[5]]; // first m, then n
const inv = ([a, b, c, d, e, f]) => { const k = a * d - b * c; return [d / k, -b / k, -c / k, a / k, (c * f - d * e) / k, (b * e - a * f) / k]; };
const at = (m, x, y) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
const boxOf = (m, l, b, r, t) => { const p = [at(m, l, b), at(m, r, b), at(m, l, t), at(m, r, t)], x = p.map((q) => q[0]), y = p.map((q) => q[1]); return [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)]; };
const join = (bs) => bs.reduce((a, b) => [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])]);
const area = (b) => Math.max(0, b[2] - b[0]) * Math.max(0, b[3] - b[1]), inside = (a, b, t = 1.5) => a[0] >= b[0] - t && a[1] >= b[1] - t && a[2] <= b[2] + t && a[3] <= b[3] + t;
const OURS = /^(Liberation(Serif|Sans|Mono)|Carlito)/, LETTER = /\p{L}/u;

/** Which open font draws like the font of the document. `twin`: the letters are the same in shape and width. */
export function lookalike(name, flags = 0) {
  const n = name.replace(/^[A-Z]{6}\+/, '').toLowerCase().replace(/[\s_-]/g, '');
  if (/courier|liberationmono|cousine/.test(n)) return { file: 'LiberationMono', twin: true }; if (/mono|consol|menlo|cmtt|lmtt|lmmono|typewriter/.test(n) || flags & 1) return { file: 'LiberationMono', twin: false };
  if (/calibri|carlito/.test(n)) return { file: 'Carlito', twin: true }; if (/timesnew|^times|liberationserif|tinos|nimbusrom/.test(n)) return { file: 'LiberationSerif', twin: true };
  if (/arial(?!narrow|black)|helvetica(?!neue)|liberationsans(?!narrow)|arimo|nimbussan/.test(n)) return { file: 'LiberationSans', twin: true };
  if (/sans/.test(n)) return { file: 'LiberationSans', twin: false }; if (/serif|roman|georgia|cambria|garamond|book|palatino|minion|^cm[rbt]|^sf[rbt]|lmr|century/.test(n) || flags & 2) return { file: 'LiberationSerif', twin: false }; return { file: 'LiberationSans', twin: false };
}

export class Pdf {
  /** @param P the PDFium module; @param fonts async (file) => Uint8Array of an open font */
  constructor(P, fonts) { this.P = P; this.M = P.pdfium; this.fonts = fonts; this.docs = new Map(); this.n = 0; this.raw = {}; this.t = this.M._malloc(64); }
  /* ---------- memory ---------- */
  f32(n) { return [...this.M.HEAPF32.subarray(this.t >> 2, (this.t >> 2) + n)]; }
  put(u) { const p = this.M._malloc(u.length); this.M.HEAPU8.set(u, p); return p; }
  mat(m) { this.M.HEAPF32.set(m, this.t >> 2); return this.t; }
  wide(s) { const p = this.M._malloc((s.length + 1) * 2); for (let i = 0; i < s.length; i++) this.M.HEAPU16[(p >> 1) + i] = s.charCodeAt(i); this.M.HEAPU16[(p >> 1) + s.length] = 0; return p; }

  /* ---------- documents ---------- */
  load(bytes, pw = '') { const p = this.put(bytes), h = this.P.FPDF_LoadMemDocument(p, bytes.length, pw); if (!h) { const e = this.P.FPDF_GetLastError(); this.M._free(p); throw new Error(e === 4 ? 'password' : 'broken'); } return { h, p }; }
  unload(d) { for (const f of Object.values(d.cid || {})) { this.P.FPDFFont_Close(f.h); this.M._free(f.p); } this.P.FPDF_CloseDocument(d.h); if (d.p) this.M._free(d.p); }
  open(bytes, name = '', pw = '') {
    const d = this.load(bytes, pw), perm = this.P.FPDF_GetDocPermissions(d.h) >>> 0; if (!(perm & 8)) { this.unload(d); throw new Error('locked'); } // the author's ban on changes is kept: the owner's password opens the file
    const id = ++this.n, doc = { ...d, id, name, back: [], fwd: [], seen: new Map(), signed: this.P.FPDF_GetSignatureCount(d.h) > 0 }; if (this.P.EPDF_IsEncrypted(d.h)) { this.P.EPDF_RemoveEncryption(d.h); doc.bytes = this.bytes(doc); this.fresh(doc, doc.bytes); } else doc.bytes = bytes.slice(); this.docs.set(id, doc); return this.info(id);
  }
  blank(name, w = 595.28, h = 841.89) { const x = this.P.FPDF_CreateNewDocument(), pg = this.P.FPDFPage_New(x, 0, w, h); this.P.FPDFPage_GenerateContent(pg); this.P.FPDF_ClosePage(pg); const b = this.bytes({ h: x }); this.P.FPDF_CloseDocument(x); return this.open(b, name); }
  close(id) { const d = this.docs.get(id); if (d) { this.unload(d); this.docs.delete(id); } }
  fresh(d, bytes) { this.unload(d); Object.assign(d, this.load(bytes), { cid: {}, seen: new Map(), scanned: 0 }); d.bytes = bytes; }
  info(id) { const d = this.docs.get(id), n = this.P.FPDF_GetPageCount(d.h), pages = []; for (let i = 0; i < n; i++) { this.P.FPDF_GetPageSizeByIndexF(d.h, i, this.t); const [w, h] = this.f32(2); pages.push({ w, h }); } return { id, name: d.name, pages, undo: d.back.length, redo: d.fwd.length, signed: d.signed, size: d.bytes.length }; }
  bytes(d) { const w = this.P.PDFiumExt_OpenFileWriter(); this.P.PDFiumExt_SaveAsCopy(d.h, w); const n = this.P.PDFiumExt_GetFileWriterSize(w), q = this.M._malloc(n); this.P.PDFiumExt_GetFileWriterData(w, q, n); const u = this.M.HEAPU8.slice(q, q + n); this.M._free(q); this.P.PDFiumExt_CloseFileWriter(w); return u; }
  save(id) { return this.docs.get(id).bytes.slice(); }
  /** One step of work: the state before it is kept, and after a failure the document is as it was. */
  async step(id, fn) {
    const d = this.docs.get(id), was = d.bytes; let r; try { r = await fn(d); const now = this.bytes(d); if (!now.length) throw new Error('save'); d.bytes = now; } catch (e) { this.fresh(d, was); throw e; }
    d.back.push(was); d.fwd = []; let sum = 0; for (let i = d.back.length - 1; i >= 0; i--) { sum += d.back[i].length; if (sum > 3e8 || d.back.length - i > 60) { d.back.splice(0, i); break; } } return { ...this.info(id), ...(r || {}) };
  }
  undo(id, to = 'back') { const d = this.docs.get(id), o = to === 'back' ? 'fwd' : 'back', b = d[to].pop(); if (b) { d[o].push(d.bytes); this.fresh(d, b); } return this.info(id); }

  /* ---------- a page ---------- */
  page(d, i, fn) { const pg = this.P.FPDF_LoadPage(d.h, i); if (!pg) throw new Error('page'); try { return fn(pg); } finally { this.P.FPDF_ClosePage(pg); } }
  /** From the numbers of the page to points on the screen: from the top left corner, turned as the reader sees it. */
  view(pg) { const P = this.P, t = this.t; P.FPDF_GetPageBoundingBox(pg, t); const [l, top, r, b] = this.f32(4), q = P.FPDFPage_GetRotation(pg); return { m: [[1, 0, 0, -1, -l, top], [0, 1, 1, 0, -b, -l], [-1, 0, 0, 1, r, -b], [0, -1, -1, 0, top, r]][q], w: P.FPDF_GetPageWidthF(pg), h: P.FPDF_GetPageHeightF(pg) }; }
  render(id, i, scale, hide = null) {
    const d = this.docs.get(id), P = this.P; return this.page(d, i, (pg) => {
      if (hide) { const all = this.objects(pg); for (const p of hide) { const o = all.byPath.get(p.join('.')); if (o) P.FPDFPageObj_SetIsActive(o.h, false); } }
      const w = Math.max(1, Math.round(P.FPDF_GetPageWidthF(pg) * scale)), h = Math.max(1, Math.round(P.FPDF_GetPageHeightF(pg) * scale)), b = P.FPDFBitmap_Create(w, h, 0); if (!b) throw new Error('memory'); P.FPDFBitmap_FillRect(b, 0, 0, w, h, 0xffffffff); P.FPDF_RenderPageBitmap(b, pg, 0, 0, w, h, 0, 0x01 | 0x10);
      const q = P.FPDFBitmap_GetBuffer(b), data = this.M.HEAPU8.slice(q, q + w * h * 4); P.FPDFBitmap_Destroy(b); return { w, h, data: new Uint8ClampedArray(data.buffer) };
    });
  }
  objects(pg) {
    const P = this.P, list = [], byPath = new Map(), byH = new Map(), walk = (h, path, F, dim = 1) => { const type = P.FPDFPageObj_GetType(h), o = { h, path, type, F, dim, kids: [] }; list.push(o); byPath.set(path.join('.'), o); byH.set(h, o); if (type === 5 && path.length < 6) { P.FPDFPageObj_GetMatrix(h, this.t); const m = mul(this.f32(6), F), n = P.FPDFFormObj_CountObjects(h), t = this.t, al = P.FPDFPageObj_GetFillColor(h, t, t + 4, t + 8, t + 12) ? this.M.HEAPU32[(t >> 2) + 3] / 255 : 1; for (let k = 0; k < n; k++) o.kids.push(walk(P.FPDFFormObj_GetObject(h, k), [...path, k], m, dim * al)); } return o; };
    const n = P.FPDFPage_CountObjects(pg), top = []; for (let k = 0; k < n; k++) top.push(walk(P.FPDFPage_GetObject(pg, k), [k], [1, 0, 0, 1, 0, 0])); return { list, top, byPath, byH };
  }
  bounds(o) { const t = this.t; if (!this.P.FPDFPageObj_GetBounds(o.h, t, t + 4, t + 8, t + 12)) return null; const [l, b, r, u] = this.f32(4); return boxOf(o.F, l, b, r, u); }
  fontName(f) { const n = this.P.FPDFFont_GetBaseFontName(f, 0, 0); if (n < 2) return ''; const p = this.M._malloc(n); this.P.FPDFFont_GetBaseFontName(f, p, n); const s = new TextDecoder().decode(this.M.HEAPU8.slice(p, p + n - 1)); this.M._free(p); return s; }
  styleOf(o) {
    const P = this.P, t = this.t, f = P.FPDFTextObj_GetFont(o.h), name = this.fontName(f), flags = P.FPDFFont_GetFlags(f), w = P.FPDFFont_GetWeight(f); P.FPDFTextObj_GetFontSize(o.h, t); const fs = this.f32(1)[0]; P.FPDFPageObj_GetMatrix(o.h, t); const m = mul(this.f32(6), o.F), up = Math.hypot(m[2], m[3]) || 1, size = fs * up, u = [m[0] / up, m[1] / up, m[2] / up, m[3] / up], hs = Math.hypot(u[0], u[1]), skew = (u[0] * u[2] + u[1] * u[3]) / (hs || 1);
    const color = P.FPDFPageObj_GetFillColor(o.h, t, t + 4, t + 8, t + 12) ? [...this.M.HEAPU32.subarray(t >> 2, (t >> 2) + 4)] : [0, 0, 0, 255]; color[3] = Math.round(color[3] * o.dim); const mode = P.FPDFTextObj_GetTextRenderMode(o.h);
    return { font: name, fk: `${name}:${f}`, path: o.path, size: Math.abs(size), color, mode, u, hs, bold: /bold|black|heavy|semibold|demi|^([A-Z]{6}\+)?(cmbx|sfbx)/i.test(name) || w >= 600 || !!(flags & 262144), italic: /italic|oblique|[-,]it\b|slanted|^([A-Z]{6}\+)?(cmti|sfti)/i.test(name) || !!(flags & 64) || skew > 0.12, ...lookalike(name, flags), sub: /^[A-Z]{6}\+/.test(name), emb: !!P.FPDFFont_GetIsEmbedded(f) };
  }
  /** Letters of the page in order, each with its place, its object and its look. */
  letters(d, pg, objs) {
    const P = this.P, t = this.t, tp = P.FPDFText_LoadPage(pg), n = P.FPDFText_CountChars(tp), out = [], styles = [], key = new Map(), ofObj = new Map();
    for (let i = 0; i < n; i++) {
      let c = P.FPDFText_GetUnicode(tp, i); if (c >= 0xd800 && c < 0xdc00 && i + 1 < n) { const l = P.FPDFText_GetUnicode(tp, i + 1); if (l >= 0xdc00 && l < 0xe000) c = 0x10000 + ((c - 0xd800) << 10) + (l - 0xdc00); } if (c >= 0xdc00 && c < 0xe000) continue;
      const gen = P.FPDFText_IsGenerated(tp, i) === 1; if (c === 13 || c === 10 || c === 0) continue; if (gen) { if (out.length) out.push({ c: ' ', gen }); continue; }
      const h = P.FPDFText_GetTextObject(tp, i), o = objs.byH.get(h); if (!o) continue; let s = ofObj.get(h); if (s === undefined) { const S = this.styleOf(o), k = JSON.stringify([S.font, S.size.toFixed(1), S.color, S.mode, S.bold, S.italic, S.u.map((x) => x.toFixed(2))]); s = key.get(k); if (s === undefined) { s = styles.length; styles.push(S); key.set(k, s); } ofObj.set(h, s); }
      P.FPDFText_GetCharOrigin(tp, i, t, t + 8); const [x, y] = [...this.M.HEAPF64.subarray(t >> 3, (t >> 3) + 2)]; P.FPDFText_GetLooseCharBox(tp, i, t); const [l, top, r, b] = this.f32(4), ch = c === 2 || c === 0xfffe ? '-' : c === 0xa0 ? ' ' : String.fromCodePoint(c); // PDFium marks the hyphen of a broken word with 2
      out.push({ c: ch, x, y, o, s, b: [l, Math.min(b, top), r, Math.max(b, top)], hy: c === 2 || c === 0xfffe, gw: this.wide1(P.FPDFTextObj_GetFont(h), ch) }); const S = styles[s]; if (!d.seen.has(S.fk)) d.seen.set(S.fk, new Set()); d.seen.get(S.fk).add(ch);
    }
    P.FPDFText_ClosePage(tp); return { out, styles };
  }
  /** Lines, then paragraphs, then pictures and drawings. */
  layout(d, pg) {
    const V = this.view(pg), objs = this.objects(pg), { out, styles } = this.letters(d, pg, objs), lines = []; let L = null;
    for (const c of out) {
      if (c.gen) { if (L) L.sp = true; continue; } const S = styles[c.s], hs = S.hs || 1, u = [S.u[0] / hs, S.u[1] / hs], ang = Math.atan2(u[1], u[0]);
      if (L) { const dx = c.x - L.x0, dy = c.y - L.y0, s = dx * L.u[0] + dy * L.u[1], v = -dx * L.u[1] + dy * L.u[0], gap = s - L.end, z = Math.max(L.size, S.size), small = S.size < L.size * 0.85 || L.size < S.size * 0.85; if (near(ang, L.ang, 0.02) && Math.abs(v) < (small ? 0.62 : 0.3) * z && gap < z * (L.last === c.o ? 2.5 : S.file === 'LiberationMono' ? 1.45 : /[.?!:;]/.test(L.cs.findLast((q) => q.c !== ' ')?.c) ? 1.2 : 0.85) && gap > -z * 0.6) { if (S.size > L.size * 1.15) { L.size = S.size; if (Math.abs(v) > 0.05 * z) { for (const q of L.cs) q.v -= v; L.x0 -= L.u[1] * v; L.y0 += L.u[0] * v; } } this.add(L, c, S); continue; } }
      if (c.c === ' ') continue; L = { ang, u, x0: c.x, y0: c.y, size: S.size, cs: [], end: 0, sp: false, objs: new Set() }; lines.push(L); this.add(L, c, S);
    }
    for (const l of lines) { while (l.cs.length && l.cs.at(-1).c === ' ') l.cs.pop(); }
    const good = this.mend(lines.filter((l) => l.cs.length)); for (const l of good) this.close2(l, V);
    const blocks = this.paragraphs(good, V, styles), items = this.parts(objs, blocks, V, new Set(good.flatMap((l) => [...l.objs])));
    return { V, objs, styles, blocks, items };
  }
  add(L, c, S) { const dx = c.x - L.x0, dy = c.y - L.y0, s = dx * L.u[0] + dy * L.u[1], v = -dx * L.u[1] + dy * L.u[0], flat = Math.abs(L.u[0]) > 0.999 ? c.b[2] - c.b[0] : Math.abs(L.u[1]) > 0.999 ? c.b[3] - c.b[1] : 0, w = flat > 0 && flat < S.size * 2.2 ? flat : c.gw * S.size * S.hs; if (L.sp && c.c !== ' ' && L.cs.length && L.cs.at(-1).c !== ' ') L.cs.push({ c: ' ', s: L.cs.at(-1).s, at: L.end, w: Math.max(0, s - L.end), v: 0 }); L.sp = false; L.cs.push({ c: c.c, s: c.s, at: s, w, v, hy: c.hy }); L.end = Math.max(L.end, s + w); L.objs.add(c.o); L.last = c.o; }
  /** Pieces of one line that stand in the file apart from each other. */
  mend(lines) { const out = []; for (const l of lines) { const m = out.slice(-40).find((q) => { if (!near(q.ang, l.ang, 0.02) || Math.abs(q.size - l.size) > 0.2 * q.size) return false; const dx = l.x0 - q.x0, dy = l.y0 - q.y0, s = dx * q.u[0] + dy * q.u[1], v = -dx * q.u[1] + dy * q.u[0]; return Math.abs(v) < 0.08 * q.size && s - q.end < 0.45 * q.size && s - q.end > -0.12 * q.size; }); if (!m) { out.push(l); continue; } const s = (l.x0 - m.x0) * m.u[0] + (l.y0 - m.y0) * m.u[1]; if (s - m.end > 0.12 * m.size && m.cs.at(-1).c !== ' ') m.cs.push({ c: ' ', s: m.cs.at(-1).s, at: m.end, w: s - m.end, v: 0 }); for (const c of l.cs) m.cs.push({ ...c, at: c.at + s }); m.end = l.end + s; for (const o of l.objs) m.objs.add(o); } return out; }
  close2(l, V) { l.text = l.cs.map((c) => c.c).join(''); const a = 0.8 * l.size, b = 0.24 * l.size, p = (s, v) => at(V.m, l.x0 + l.u[0] * s - l.u[1] * v, l.y0 + l.u[1] * s + l.u[0] * v), q = [p(0, -b), p(l.end, -b), p(0, a), p(l.end, a)]; l.box = [Math.min(...q.map((x) => x[0])), Math.min(...q.map((x) => x[1])), Math.max(...q.map((x) => x[0])), Math.max(...q.map((x) => x[1]))]; }
  paragraphs(lines, V, styles) {
    const blocks = [], first = (l) => { const i = l.cs.findIndex((q) => q.c === ' '), c = i < 1 ? l.cs.at(-1) : l.cs[i - 1]; return c.at + c.w; }, st = (l) => styles[l.cs[l.cs.length >> 1].s];
    for (const l of lines) {
      const B = blocks.at(-1); let ok = false;
      if (B && near(B.ang, l.ang, 0.01) && Math.abs(B.size - l.size) < 0.12 * B.size) {
        const p = B.lines.at(-1), dx = l.x0 - B.x0, dy = l.y0 - B.y0, s = dx * B.u[0] + dy * B.u[1], v = -dx * B.u[1] + dy * B.u[0], lead = p.v - v, one = B.lines.length === 1, wide = B.right - Math.min(...B.lines.map((q) => q.s)), z = B.size, a = st(p), b = st(l);
        const left = one ? s - p.s < 0.6 * z && s - p.s > -4.5 * z : near(s, B.left, 0.6 * z), mid = near(s + l.end / 2, p.s + p.end / 2, 0.8 * z) && !near(s, p.s, 0.6 * z), right = near(s + l.end, p.s + p.end, 0.5 * z) && !near(s, p.s, 0.6 * z), pitch = lead > 0.85 * z && lead < 2.1 * z && (one || near(lead, B.lead, 0.12 * B.lead));
        const col = Math.max(B.right, s + l.end, ...lines.filter((q) => near(q.ang, l.ang, 0.01) && Math.abs(q.y0 - l.y0) + Math.abs(q.x0 - l.x0) < 14 * lead && Math.abs(q.size - z) < 0.12 * z).map((q) => { const s2 = (q.x0 - B.x0) * B.u[0] + (q.y0 - B.y0) * B.u[1], v2 = -(q.x0 - B.x0) * B.u[1] + (q.y0 - B.y0) * B.u[0]; return Math.abs(s2 - Math.min(p.s, s)) < 4.5 * z && Math.abs(v2 - v) < 12 * lead ? s2 + q.end : -1e9; })), full = p.s + p.end + 0.25 * z + first(l) > col - 0.9 * z;
        const list = /^\s*(?:[\ue000-\uf8ff]|[•●▪◦–—-]|\(?\d{1,3}[.)]|\(?[a-zа-я][.)])\s/iu.test(l.text), same = a.font === b.font || a.bold === b.bold;
        if (pitch && same && !list && wide > 0) { if (left && full && (B.al === undefined || B.al === 'l')) { ok = true; B.al = 'l'; B.left = one ? s : B.left; } else if ((mid && (B.al === undefined || B.al === 'c')) || (right && !mid && (B.al === undefined || B.al === 'r'))) { ok = full || mid; if (ok) B.al = mid ? 'c' : 'r'; } if (ok) { B.col = Math.max(B.col || 0, col); B.lead = one ? lead : B.lead; B.lines.push(Object.assign(l, { s, v })); B.right = Math.max(B.right, s + l.end); } }
      }
      if (!ok) blocks.push({ ang: l.ang, u: l.u, x0: l.x0, y0: l.y0, size: l.size, lines: [Object.assign(l, { s: 0, v: 0 })], left: 0, right: l.end });
    }
    for (const b of blocks) {
      b.box = join(b.lines.map((l) => l.box)); b.objs = new Set(b.lines.flatMap((l) => [...l.objs])); b.lead ??= b.size * 1.2; const n = b.lines.length; b.al ??= 'l'; if (b.al === 'l' && n > 1) { b.left = med(b.lines.slice(1).map((l) => l.s)); if (n > 2 && b.lines.slice(0, -1).every((l) => near(l.s + l.end, b.right, 0.12 * b.size))) b.al = 'j'; } else if (n > 1) b.left = Math.min(...b.lines.map((l) => l.s));
      b.cs = []; b.lines.forEach((l, k) => { l.from = b.cs.length; const nx = b.lines[k + 1], hy = nx && /[\u002d\u00ad\u2010]$/.test(l.text) && l.cs.length > 2 && LETTER.test(l.cs.at(-2).c) && (l.cs.at(-1).hy || /^\p{Ll}/u.test(nx.text)); l.cs.forEach((c, i) => { if (!(hy && i === l.cs.length - 1)) b.cs.push({ c: c.c, s: c.s, r: Math.abs(c.v) > 0.12 * b.size ? c.v : 0 }); }); if (nx && !hy) b.cs.push({ c: ' ', s: l.cs.at(-1).s, r: 0 }); });
    }
    // How far a single line may grow: to the next thing on its right, or to where the text of the page ends.
    const flat = blocks.filter((b) => this.up(b, V)), edge = Math.max(0, ...flat.map((b) => b.box[2])); for (const b of blocks) { if (!flat.includes(b)) { b.max = Math.max(b.right, 40 * b.size); continue; } const mate = flat.filter((q) => q !== b && q.box[0] > b.box[2] - 1 && q.box[1] < b.box[3] && q.box[3] > b.box[1]).map((q) => q.box[0] - 0.8 * b.size); b.max = Math.max(b.right, Math.min(Math.max(edge, V.w - Math.max(28, Math.min(...flat.map((q) => q.box[0])))), ...mate) - b.box[0]); }
    return blocks;
  }
  up(b, V) { const x = b.u[0] * V.m[0] + b.u[1] * V.m[2], y = b.u[0] * V.m[1] + b.u[1] * V.m[3]; return near(x, 1, 0.01) && near(y, 0, 0.01); }
  parts(objs, blocks, V, textObjs) {
    const items = blocks.map((b, i) => ({ kind: 'text', block: i, box: b.box, objs: [...b.objs].map((o) => o.path) })), rest = [], page = V.w * V.h;
    for (const o of objs.top) { if (o.type === 1) continue; if (o.type === 5) { const all = [], go = (q) => (q.kids.length ? q.kids.forEach(go) : all.push(q)); go(o); if (all.length && all.every((q) => q.type === 1)) continue; } const b = this.bounds(o); if (!b) continue; const v = boxOf(V.m, ...b), c = [Math.max(0, v[0]), Math.max(0, v[1]), Math.min(V.w, v[2]), Math.min(V.h, v[3])]; if (c[2] < c[0] || c[3] < c[1]) continue; if (o.type === 2) { const t = this.t; if (this.P.FPDFPath_GetDrawMode(o.h, t, t + 4) && !this.M.HEAP32[t >> 2] && !this.M.HEAP32[(t >> 2) + 1]) continue; } rest.push({ o, box: c, big: area(c) > 0.85 * page }); }
    const pics = rest.filter((r) => [3, 5].includes(r.o.type)), draw = rest.filter((r) => [2, 4].includes(r.o.type) && !r.big).sort((a, b) => a.box[0] - b.box[0]), up = draw.map((_, i) => i), root = (i) => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; };
    for (let i = 0; i < draw.length; i++) for (let j = i + 1, a = draw[i].box; j < draw.length && draw[j].box[0] <= a[2] + 0.8; j++) { const b = draw[j].box; if (b[1] <= a[3] + 0.8 && b[3] >= a[1] - 0.8) up[root(j)] = root(i); }
    const sets = new Map(); draw.forEach((r, i) => { const k = root(i); if (!sets.has(k)) sets.set(k, []); sets.get(k).push(r); });
    for (const r of pics) if (!r.big || r.o.type === 3) items.push({ kind: r.o.type === 3 ? 'pic' : 'part', box: r.box, objs: [r.o.path], big: r.big || undefined });
    for (const s of sets.values()) items.push({ kind: 'draw', box: join(s.map((r) => r.box)), objs: s.map((r) => r.o.path) });
    // A table or a card takes what lies in it along.
    items.forEach((it) => { if (it.kind !== 'draw' && it.kind !== 'part') return; it.with = items.flatMap((q, k) => (q !== it && !q.big && inside(q.box, it.box) && area(q.box) <= area(it.box) ? [k] : [])); }); return items;
  }
  /** What the page shows, for the screen. */
  read(id, i) {
    const d = this.docs.get(id); return this.page(d, i, (pg) => { const { V, styles, blocks, items } = this.layout(d, pg); return { w: V.w, h: V.h, scan: !blocks.length && items.some((x) => x.kind === 'pic' && x.big), styles: styles.map(({ font, size, color, bold, italic, file }) => ({ font: font.replace(/^[A-Z]{6}\+/, ''), size: Math.round(size * 10) / 10, color, bold, italic, file })), items: items.map((it, k) => ({ id: k, kind: it.kind, box: it.box, objs: it.objs, big: it.big, with: it.with, ...(it.kind === 'text' ? this.shown(blocks[it.block], V) : {}) })) }; });
  }
  shown(b, V) { const runs = []; for (const c of b.cs) { const r = runs.at(-1); if (r && r.s === c.s && (r.r || 0) === c.r) r.t += c.c; else runs.push({ t: c.c, s: c.s, ...(c.r ? { r: c.r } : {}) }); } const k = b.lines[0], [x, y] = at(V.m, b.x0, b.y0); return { runs, al: b.al, lead: b.lead, size: b.size, lines: b.lines.length, ang: Math.atan2(b.u[0] * V.m[1] + b.u[1] * V.m[3], b.u[0] * V.m[0] + b.u[1] * V.m[2]), org: [x + b.left * (this.up(b, V) ? 1 : 0), y], ind: b.al === 'l' || b.al === 'j' ? k.s - b.left : 0, wide: (b.lines.length > 1 ? b.right : b.max) - b.left }; }

  /* ---------- fonts ---------- */
  /** A font handle and what it can write. The font of the document comes first; if it lacks a letter, its open twin or the nearest open font. */
  async face(d, objs, S, text) {
    const own = S.path ? objs.byPath.get(S.path.join('.')) : null, chars = [...new Set(text)].filter((c) => c !== ' '); let h = 0; if (own) { h = this.P.FPDFTextObj_GetFont(own.h); const seen = d.seen.get(S.fk) || new Set(), can = (c) => seen.has(c) || (OURS.test(S.font) && this.drawn(h, c)) || (!S.emb && /^[\x21-\x7e]$/.test(c)); /* a font inside a file is nearly always cut: only the letters met in the text are sure */ const miss = chars.filter((c) => !can(c)); if (!miss.length) return { of: () => ({ h, own: true }), miss: [] }; if (!S.twin) { const alt = await this.spare(d, S, miss); return { of: (c, word) => ([...(word || c)].every((q) => q === ' ' || can(q)) ? { h, own: true } : alt(c)), miss }; } const alt = await this.spare(d, S, chars); return { of: (c) => alt(c), miss: [] }; /* the twin draws the same letters: nothing to tell */ }
    const alt = await this.spare(d, S, chars); return { of: (c) => alt(c), miss: [] };
  }
  drawn(h, c) { return !!this.P.FPDFFont_GetGlyphPath(h, c.codePointAt(0), 12) && this.wide1(h, c) > 0; }
  async spare(d, S, chars) {
    const cut = S.bold ? (S.italic ? 'BoldItalic' : 'Bold') : S.italic ? 'Italic' : 'Regular', list = [...new Set([S.file, 'Carlito', 'LiberationSans'])].map((f) => `${f}-${cut}`), got = []; d.cid ||= {};
    for (const f of list) { if (!d.cid[f]) { const u = (this.raw[f] ||= await this.fonts(`${f}.ttf`)), p = this.put(u); d.cid[f] = { h: this.P.FPDFText_LoadFont(d.h, p, u.length, 2, true), p }; if (!d.cid[f].h) throw new Error('font'); } got.push(d.cid[f].h); if (chars.every((c) => got.some((h) => this.wide1(h, c) > 0 && this.drawn(h, c)))) break; }
    return (c) => ({ h: got.find((h) => c === ' ' || this.drawn(h, c)) || 0 });
  }
  wide1(h, c) { this.P.FPDFFont_GetGlyphWidth(h, c.codePointAt(0), 1000, this.t); return this.f32(1)[0] / 1000; }

  /* ---------- changing text ---------- */
  /** @param runs [{ t, s, b, i, z, c, r }]: text, number of the look on this page and what the reader changed in it. A line break in the text is a line break on the page. */
  async setText(id, i, k, runs, { push = true } = {}) { return this.step(id, async (d) => { const pg = this.P.FPDF_LoadPage(d.h, i); try { this.scan(d, i); const A = this.layout(d, pg), it = A.items[k]; if (it?.kind !== 'text') throw new Error('gone'); const r = await this.rewrite(d, pg, A, A.blocks[it.block], runs, push); if (!this.P.FPDFPage_GenerateContent(pg)) throw new Error('write'); return r; } finally { this.P.FPDF_ClosePage(pg); } }); }
  /** Letters that the fonts of this file have: a cut font holds only what the document uses. */
  scan(d, i) { if (d.scanned === d.h) return; d.scanned = d.h; const n = this.P.FPDF_GetPageCount(d.h); for (let k = Math.max(0, i - 15); k < Math.min(n, i + 16); k++) if (k !== i) this.page(d, k, (pg) => this.letters(d, pg, this.objects(pg))); }
  look(A, r) { const S = { ...A.styles[r.s ?? 0] }; let alien = false; if (r.b !== undefined && r.b !== S.bold) { S.bold = r.b; alien = true; } if (r.i !== undefined && r.i !== S.italic) { S.italic = r.i; alien = true; } if (r.f && r.f !== S.file) { S.file = r.f; alien = true; } if (alien) { const twin = A.styles.find((q) => q.bold === S.bold && q.italic === S.italic && q.file === S.file && !r.f && q.font.replace(/^[A-Z]{6}\+/, '').slice(0, 5) === S.font.replace(/^[A-Z]{6}\+/, '').slice(0, 5)); S.path = twin?.path || null; if (twin) { S.font = twin.font; S.fk = twin.fk; S.sub = twin.sub; S.emb = twin.emb; S.twin = twin.twin; } const l = Math.hypot(S.u[0], S.u[1]), u = [S.u[0] / l, S.u[1] / l]; S.u = twin && twin.path ? twin.u : [u[0], u[1], -u[1], u[0]]; S.hs = 1; } if (r.z) S.size = r.z; if (r.c) S.color = [...r.c.slice(0, 3), r.c[3] ?? S.color[3]]; return S; }
  async rewrite(d, pg, A, B, runs, push) {
    const P = this.P, looks = [], key = new Map(), cs = []; for (const r of runs) { const id = JSON.stringify([r.s ?? 0, r.b, r.i, r.z, r.c, r.f]); let q = key.get(id); if (q === undefined) { q = looks.length; looks.push({ S: this.look(A, r), plain: [r.b, r.i, r.z, r.c, r.f].every((x) => x === undefined) ? r.s ?? 0 : -1 }); key.set(id, q); } for (const c of r.t.replace(/\r/g, '').replace(/[\t\u00a0]/g, ' ')) cs.push({ c, q, r: r.r || 0 }); }
    while (cs.length && /\s/.test(cs.at(-1).c)) cs.pop(); const old = B.cs, eq = (a, b) => a && b && a.c === b.c && looks[a.q].plain === b.s && near(a.r, b.r, 0.01); let p = 0; while (p < cs.length && p < old.length && eq(cs[p], old[p])) p++; if (p === cs.length && p === old.length) return { same: true }; let q = 0; while (q < cs.length - p && q < old.length - p && eq(cs[cs.length - 1 - q], old[old.length - 1 - q])) q++;
    const faces = []; let miss = []; for (const [n, l] of looks.entries()) { const text = cs.filter((c) => c.q === n && c.c !== '\n').map((c) => c.c).join(''), own = text && (cs.some((c, k) => c.q === n && k >= p && k < cs.length - q)) ? text : cs.filter((c) => c.q === n && c.c !== '\n').map((c) => c.c).join(''); const f = await this.face(d, A.objs, l.S, own); faces.push(f); miss = miss.concat(f.miss); }
    const none = cs.filter((c, k) => c.c !== '\n' && c.c !== ' ' && !faces[c.q].of(c.c, c.c).h).map((c) => c.c); if (none.length) throw new Error(`glyph:${[...new Set(none)].slice(0, 6).join('')}`);
    // the lines before the change stay, and so do the ones after it as soon as a new line begins where an old one began
    const N = B.lines.length; let k0 = B.lines.findLastIndex((l) => l.from <= Math.min(p, old.length - 1)); if (k0 < 0) k0 = 0; if (k0 > 0) { const w = old.slice(B.lines[k0].from).findIndex((c) => c.c === ' '); if (w < 0 || p <= B.lines[k0].from + w) k0--; } const from = Math.min(B.lines[k0].from, cs.length), keep = new Map(B.lines.slice(0, k0).map((l) => [l, 0]));
    const wordsAt = (a) => { let b = a; while (b < cs.length && cs[b].c !== ' ' && cs[b].c !== '\n') b++; return b; }, W = (a, b) => { let w = 0; const word = cs.slice(a, b).map((c) => c.c).join(''); for (let j = a; j < b; j++) { const c = cs[j], S = looks[c.q].S; let x = this.wide1(faces[c.q].of(c.c, word).h, c.c); if (c.c === ' ' && x < 0.12) x = 0.27; w += x * S.size * S.hs; } return w; };
    const just = B.al === 'j', limit = N > 1 ? (B.al === 'l' ? Math.max(B.right, Math.min(B.col || 0, B.max)) + 0.5 * B.size : B.right + 0.02 * B.size) : Math.max(B.max, B.right), ind = B.lines[0].s, rows = []; let a = from, hard = true, sync = null; const shift = cs.length - old.length;
    while (a <= cs.length) {
      const row = k0 + rows.length; if (rows.length && a >= cs.length - q) { const l = B.lines.findIndex((x) => x.from === a - shift); if (l > k0 && !(just && l === N - 1 && false)) { sync = [l, row]; break; } } if (a === cs.length) { if (!rows.length) rows.push([a, a, true]); break; }
      const s0 = row === 0 ? ind : B.left; let b = a, e = a; for (;;) { const w = wordsAt(b); if (e > a && s0 + W(a, w) > limit) break; e = b = w; if (b >= cs.length || cs[b].c === '\n') break; while (b < cs.length && cs[b].c === ' ') b++; } hard = e >= cs.length || cs[e].c === '\n'; rows.push([a, e, hard]); a = e; if (hard && a < cs.length) { a++; if (a === cs.length) rows.push([a, a, true]); } else while (a < cs.length && cs[a].c === ' ') a++; if (a >= cs.length) break;
    }
    const dt = sync ? sync[1] - sync[0] : 0; if (sync) for (const l of B.lines.slice(sync[0])) keep.set(l, dt); const stay = new Set([...keep].filter(([, n]) => n === 0).flatMap(([l]) => [...l.objs])), gone = new Set(), total = k0 + rows.length + (sync ? N - sync[0] : 0);
    const lead = B.lead, vOf = (n) => (n < N && !B.lines.slice(0, n + 1).some((l) => l.v === undefined) ? B.lines[n].v : B.lines[N - 1].v - (n - N + 1) * lead), before = B.lines.slice(0, k0).flatMap((l) => [...l.objs].map((o) => o.path[0])); // objects shared by a line that stays and a line that goes cannot stay
    for (const l of B.lines) if (!keep.has(l)) for (const o of l.objs) { if (stay.has(o)) { stay.delete(o); } gone.add(o); } const redo = [...keep].filter(([l]) => [...l.objs].some((o) => gone.has(o) || o.path.length > 1 && keep.get(l) !== 0)).map(([l, n]) => ({ l, n }));
    for (const { l } of redo) for (const o of l.objs) gone.add(o); const moved = new Set(); for (const [l, n] of keep) if (n !== 0) for (const o of l.objs) if (!gone.has(o) && !moved.has(o)) { moved.add(o); const j = B.lines.indexOf(l), dv = vOf(j + n) - l.v; P.FPDFPageObj_Transform(o.h, 1, 0, 0, 1, -B.u[1] * dv, B.u[0] * dv); P.FPDFPageObj_TransformClipPath(o.h, 1, 0, 0, 1, -B.u[1] * dv, B.u[0] * dv); }
    const news = []; const emit = (text, S, face, s, v) => { if (!text.trim()) return; const o = P.FPDFPageObj_CreateTextObj(d.h, face.h, S.size), w = this.wide(text); if (!P.FPDFText_SetText(o, w)) throw new Error('text'); this.M._free(w); const x = B.x0 + B.u[0] * s - B.u[1] * v, y = B.y0 + B.u[1] * s + B.u[0] * v, l = Math.hypot(S.u[0], S.u[1]) || 1, m = face.own ? S.u : [S.u[0], S.u[1], -S.u[1] / l, S.u[0] / l]; P.FPDFPageObj_SetMatrix(o, this.mat([...m, x, y])); P.FPDFPageObj_SetFillColor(o, ...S.color); if (S.mode > 0 && S.mode !== 7) P.FPDFTextObj_SetTextRenderMode(o, S.mode); if (S.mode === 3) P.FPDFTextObj_SetTextRenderMode(o, 3); news.push(o); };
    const write = (list, s, v, gap) => { let i = 0; while (i < list.length) { const c = list[i], S = c.S; const wordOf = (n) => { let x = n, y = n; while (x > 0 && list[x - 1].c !== ' ') x--; while (y < list.length && list[y].c !== ' ') y++; return list.slice(x, y).map((z) => z.c).join(''); }; const f = c.F.of(c.c, wordOf(i)); let j = i, w = 0, str = '', sp = 0; for (; j < list.length; j++) { const e = list[j], g = e.F.of(e.c, wordOf(j)); if (e.S !== S || e.r !== c.r || (g.h !== f.h && e.c !== ' ')) break; const raw = this.wide1(f.h, e.c); if (e.c === ' ') { const natural = raw * S.size * S.hs, need = (raw < 0.12 ? 0.27 * S.size * S.hs : natural) + gap; if (Math.abs(need - natural) > 0.004 * S.size) { w += need; sp = 1; j++; break; } } str += e.c; w += raw * S.size * S.hs; } emit(str, S, f, s, v + c.r); s += w; i = j; if (!sp && j === i && !str && w === 0) i++; } return s; };
    const line = (x, y) => cs.slice(x, y).map((c) => ({ c: c.c, r: c.r, S: looks[c.q].S, F: faces[c.q] }));
    rows.forEach(([x, y, end], n) => { const row = k0 + n, w = W(x, y), s0 = row === 0 ? ind : B.left, v = vOf(row); let s = s0, gap = 0; if (B.al === 'c') s = (N > 1 ? med(B.lines.map((l) => l.s + l.end / 2)) : B.right / 2) - w / 2; else if (B.al === 'r') s = B.right - w; else if (just && !end) { const n2 = cs.slice(x, y).filter((c) => c.c === ' ').length; if (n2) gap = Math.min((B.right - s0 - w) / n2, 0.9 * B.size); } write(line(x, y), s, v, gap); });
    // lines that had to be written anew only because they shared an object with a changed one
    for (const { l, n } of redo) { const j = B.lines.indexOf(l), v = vOf(j + n); let g = []; const flush = () => { if (g.length) write(g.map((c) => ({ c: c.c, r: Math.abs(c.v) > 0.12 * B.size ? c.v : 0, S: A.styles[c.s], F: g.F[c.s] })), l.s + g[0].at, v, 0); g = []; }; const F = {}; for (const c of l.cs) if (!F[c.s]) F[c.s] = await this.face(d, A.objs, A.styles[c.s], l.cs.filter((x) => x.s === c.s).map((x) => x.c).join('')); for (const c of l.cs) { if (c.c === ' ') { flush(); continue; } if (!g.length) { g = []; g.F = F; } g.push(c); g.F = F; } flush(); }
    let under = 0, tight = false; const grow = (total - N) * lead; if (push && grow > 0.5 && this.up(B, A.V)) { const r = this.room(A, B, grow); if (r) { under = r.length; for (const it of r) this.shift(A, it, 0, grow); } else tight = r === null; }
    for (const o of gone) this.drop(pg, A, o); const last = [...B.objs].filter((o) => !gone.has(o)).map((o) => o.path[0]), cut = [...gone].filter((o) => o.path.length === 1).map((o) => o.path[0]), low = Math.min(...[...B.objs].map((o) => o.path[0])), after = before.filter((x) => last.includes(x)), base = after.length ? Math.max(...after) + 1 : low, slot = base - cut.filter((x) => x < base).length; /* the new lines stand in the file after the ones above them: that is the order in which a text is read aloud and copied */ news.forEach((o, n) => P.FPDFPage_InsertObjectAtIndex(pg, o, Math.min(slot + n, P.FPDFPage_CountObjects(pg)))); return { miss: [...new Set(miss)].join(''), under, tight };
  }
  drop(pg, A, o) { if (o.path.length === 1) { this.P.FPDFPage_RemoveObject(pg, o.h); } else { const f = A.objs.byPath.get(o.path.slice(0, -1).join('.')); this.P.FPDFFormObj_RemoveObject(f.h, o.h); } this.P.FPDFPageObj_Destroy(o.h); }
  /** What stands under a paragraph and may go down with it. null: no room, or a frame around the paragraph. */
  room(A, B, by) {
    const { items, V } = A, me = items.findIndex((x) => x.kind === 'text' && A.blocks[x.block] === B), bot = B.box[3], over = (x) => x.box[0] < B.box[2] && x.box[2] > B.box[0], under = items.filter((x, k) => k !== me && !x.big && x.box[1] >= bot - 1 && over(x)).sort((a, b) => a.box[1] - b.box[1]), foot = under.filter((x) => x.box[1] > V.h * 0.915), body = under.filter((x) => !foot.includes(x)), frame = items.filter((x, k) => k !== me && !x.big && x.box[1] < bot - 1 && x.box[3] > bot + 1 && over(x)), wall = Math.min(body.length ? body[0].box[1] : Infinity, ...frame.map((x) => x.box[3] - 0.3 * B.size), foot.length ? foot[0].box[1] : V.h - 18);
    if (wall - bot > by) return []; if (frame.length || !body.length) return null; const low = Math.max(...body.map((x) => x.box[3])), end = foot.length ? Math.min(...foot.map((x) => x.box[1])) - 4 : V.h - 24; if (low + by > end) return null;
    const all = new Set(body); for (const x of body) for (const k of x.with || []) all.add(items[k]); const tops = new Set([...all].flatMap((x) => x.objs.map((p) => p[0]))); if (items.some((x) => !all.has(x) && x.objs.some((p) => tops.has(p[0])))) return null; return [...all]; // a layer goes as a whole or not at all
  }
  shift(A, it, dx, dy) { const T = mul(mul(A.V.m, [1, 0, 0, 1, dx, dy]), inv(A.V.m)); for (const p of it.objs) { const o = A.objs.top[p[0]]; if (o && !o.done) { o.done = true; this.P.FPDFPageObj_Transform(o.h, ...T); this.P.FPDFPageObj_TransformClipPath(o.h, ...T); } } }
  /** New text on a page: x and y are the left end of the first line on the screen. */
  addText(id, i, x, y, text, S) { return this.step(id, async (d) => { const pg = this.P.FPDF_LoadPage(d.h, i); try { const V = this.view(pg), back = inv(V.m), look = { font: '', path: null, size: S.size, color: [...S.color, 255].slice(0, 4), bold: !!S.bold, italic: !!S.italic, file: S.file || 'LiberationSans', hs: 1 }, face = await this.face(d, { byPath: new Map() }, look, text.replace(/\n/g, '')), r = [1, 0, 0, -1, 0, 0]; let n = 0; const none = [...text].filter((c) => c !== '\n' && !face.of(c).h); if (none.length) throw new Error(`glyph:${[...new Set(none)].slice(0, 6).join('')}`);
    for (const row of text.replace(/\r/g, '').split('\n')) { let dx = 0; for (let a = 0; a < row.length;) { const chars = [...row.slice(a)], h = face.of(chars[0]).h; let s = '', w = 0; for (const c of chars) { if (c !== ' ' && face.of(c).h !== h) break; s += c; w += this.wide1(h, c) * S.size; } if (s.trim()) { const o = this.P.FPDFPageObj_CreateTextObj(d.h, h, S.size), p = this.wide(s); this.P.FPDFText_SetText(o, p); this.M._free(p); this.P.FPDFPageObj_SetMatrix(o, this.mat(mul(mul(r, [1, 0, 0, 1, x + dx, y + n * S.size * 1.25]), back))); this.P.FPDFPageObj_SetFillColor(o, ...look.color); this.P.FPDFPage_InsertObject(pg, o); } dx += w; a += s.length; } n++; } this.P.FPDFPage_GenerateContent(pg); } finally { this.P.FPDF_ClosePage(pg); } }); }

  /* ---------- moving, deleting, carrying ---------- */
  /** Chosen parts as one layer of another document: fonts, gradients, cut-outs and transparency come along. */
  layer(d, i, paths, to) {
    const P = this.P, tmp = this.load(d.bytes); try {
      return this.page(tmp, i, (pg) => { const H = P.FPDF_GetPageHeightF(pg); if (paths) this.only(pg, paths); if (paths && !P.FPDFPage_GenerateContent(pg)) throw new Error('write'); const x = P.FPDF_NewXObjectFromPage(to.h, tmp.h, i); if (!x) throw new Error('layer'); const f = P.FPDF_NewFormObjectFromXObject(x); P.FPDF_CloseXObject(x); return { f, H }; });
    } finally { this.unload(tmp); }
  }
  /** Takes everything but the chosen parts off a page. */
  only(pg, paths) { const P = this.P; { const A = this.objects(pg), want = new Set(paths.map((p) => p.join('.'))), held = (o) => want.has(o.path.join('.')) || o.kids.some(held), cut = (list, rm) => { for (const o of list) { if (want.has(o.path.join('.'))) continue; if (o.kids.some(held)) cut(o.kids, (q) => P.FPDFFormObj_RemoveObject(o.h, q.h)); else { rm(o); P.FPDFPageObj_Destroy(o.h); } } }; cut(A.top, (o) => P.FPDFPage_RemoveObject(pg, o.h)); } }
  /** @param how { dx, dy, k, x, y }: shift on the screen in points and growth k around the point x, y */
  move(id, i, paths, how) {
    return this.step(id, (d) => this.page(d, i, (pg) => {
      const P = this.P, V = this.view(pg), A = this.objects(pg), k = how.k || 1, S = [k, 0, 0, k, (how.x || 0) * (1 - k) + (how.dx || 0), (how.y || 0) * (1 - k) + (how.dy || 0)], list = paths.map((p) => A.byPath.get(p.join('.'))).filter(Boolean), T = mul(mul(V.m, S), inv(V.m));
      if (list.every((o) => o.path.length === 1 && [1, 3, 5].includes(o.type))) for (const o of list) { P.FPDFPageObj_Transform(o.h, ...T); P.FPDFPageObj_TransformClipPath(o.h, ...T); }
      else { const { f, H } = this.layer(d, i, paths, d), slot = Math.max(...list.map((o) => o.path[0])); P.FPDFPageObj_Transform(f, ...mul(mul([1, 0, 0, -1, 0, H], S), inv(V.m))); let at0 = slot + 1; for (const o of list.sort((a, b) => b.path.length - a.path.length)) { if (o.path.length === 1) at0--; this.drop(pg, { objs: A }, o); } P.FPDFPage_InsertObjectAtIndex(pg, f, Math.max(0, at0)); }
      if (!P.FPDFPage_GenerateContent(pg)) throw new Error('write');
    }));
  }
  remove(id, i, paths) { return this.step(id, (d) => this.page(d, i, (pg) => { const A = this.objects(pg); for (const p of paths) { const o = A.byPath.get(p.join('.')); if (o) this.drop(pg, { objs: A }, o); } if (!this.P.FPDFPage_GenerateContent(pg)) throw new Error('write'); })); }
  /** Parts of page i of one document onto page j of another (or of the same one). x0, y0: their corner there; x, y: the corner here; k: the scale. */
  carry(from, i, paths, to, j, { x0, y0, x, y, k = 1 }) { return this.step(to, (d) => this.page(d, j, (pg) => { const { f, H } = this.layer(this.docs.get(from), i, paths, d), V = this.view(pg); this.P.FPDFPageObj_Transform(f, ...mul(mul([1, 0, 0, -1, 0, H], [k, 0, 0, k, x - x0 * k, y - y0 * k]), inv(V.m))); this.P.FPDFPage_InsertObject(pg, f); if (!this.P.FPDFPage_GenerateContent(pg)) throw new Error('write'); })); }
  /** A picture, w and h in points of the screen. */
  addImage(id, i, u, { x, y, w, h, png }) { return this.step(id, (d) => this.page(d, i, (pg) => { const P = this.P, o = P.FPDFPageObj_NewImageObj(d.h), p = this.put(u), V = this.view(pg); const ok = png ? P.EPDFImageObj_SetPng(0, 0, o, p, u.length) : P.EPDFImageObj_SetJpeg(0, 0, o, p, u.length); this.M._free(p); if (!ok) throw new Error('image'); P.FPDFPageObj_SetMatrix(o, this.mat(mul([w, 0, 0, -h, x, y + h], inv(V.m)))); P.FPDFPage_InsertObject(pg, o); if (!P.FPDFPage_GenerateContent(pg)) throw new Error('write'); })); }

  /* ---------- the clipboard ---------- */
  /** Copied blocks live as a PDF of their own, so later changes of the document do not touch them. */
  copy(id, i, paths, box) { const d = this.docs.get(id), tmp = this.load(d.bytes); try { this.page(tmp, i, (pg) => { this.only(pg, paths); this.P.FPDFPage_GenerateContent(pg); }); const one = { h: this.P.FPDF_CreateNewDocument() }, p = this.ints([i]); this.P.FPDF_ImportPagesByIndex(one.h, tmp.h, p, 1, 0); this.M._free(p); this.clip = { bytes: this.bytes(one), box }; this.P.FPDF_CloseDocument(one.h); return { box }; } finally { this.unload(tmp); } }
  paste(to, j, { x, y, k = 1 }) { const { bytes, box } = this.clip; return this.step(to, (d) => this.page(d, j, (pg) => { const { f, H } = this.layer({ bytes }, 0, null, d), V = this.view(pg); this.P.FPDFPageObj_Transform(f, ...mul(mul([1, 0, 0, -1, 0, H], [k, 0, 0, k, x - box[0] * k, y - box[1] * k]), inv(V.m))); this.P.FPDFPage_InsertObject(pg, f); if (!this.P.FPDFPage_GenerateContent(pg)) throw new Error('write'); })); }
  /** Several changes as one step for «undo». */
  async many(id, fn) { const d = this.docs.get(id), n = d.back.length, was = d.bytes; try { const r = await fn(); if (d.back.length > n + 1) d.back.splice(n + 1); return { ...r, ...this.info(id) }; } catch (e) { d.back.splice(n); if (d.bytes !== was) this.fresh(d, was); throw e; } }
  /** Parts go to another page of the same document: one step. */
  over(id, i, paths, j, how) { return this.many(id, async () => { await this.carry(id, i, paths, id, j, how); return this.remove(id, i, paths); }); }
  /** The copied block takes the place of another one: a text by its corner, a picture or a drawing by the size of the place. */
  swap(id, i, paths, box, fit) { const c = this.clip.box, k = fit ? Math.min((box[2] - box[0]) / (c[2] - c[0]), (box[3] - box[1]) / (c[3] - c[1])) : 1; return this.many(id, async () => { await this.remove(id, i, paths); return this.paste(id, i, { x: fit ? (box[0] + box[2] - (c[2] - c[0]) * k) / 2 : box[0], y: fit ? (box[1] + box[3] - (c[3] - c[1]) * k) / 2 : box[1], k }); }); }
  /** A new picture in the place of an old one, inside its frame. */
  repaint(id, i, paths, box, u, { w, h, png }) { const k = Math.min((box[2] - box[0]) / w, (box[3] - box[1]) / h); return this.many(id, async () => { await this.remove(id, i, paths); return this.addImage(id, i, u, { x: (box[0] + box[2] - w * k) / 2, y: (box[1] + box[3] - h * k) / 2, w: w * k, h: h * k, png }); }); }
  /** Find and replace in the whole document. The new words take the look of the old ones. */
  async replaceAll(id, find, to, exact) {
    let n = 0, miss = ''; const f = (x) => (exact ? x : x.toLowerCase()), want = f(find); if (!want) return { ...this.info(id), n }; const r = await this.many(id, async () => { const N = this.info(id).pages.length; for (let i = 0; i < N; i++) { const page = this.read(id, i); for (const it of page.items) { if (it.kind !== 'text') continue; const cs = it.runs.flatMap((q) => [...q.t].map((c) => ({ ...q, t: c }))), text = f(cs.map((c) => c.t).join('')); if (text.length !== cs.length || !text.includes(want)) continue; const out = []; for (let a = 0; a < cs.length;) { if (text.startsWith(want, a)) { for (const c of to) out.push({ ...cs[a], t: c }); a += want.length; n++; } else out.push(cs[a++]); } const now = this.read(id, i).items.find((x) => x.kind === 'text' && f(x.runs.map((q) => q.t).join('')) === text && near(x.box[0], it.box[0], 2)); if (!now) continue; const runs = []; for (const { t, s, r: up } of out) { const l = runs.at(-1); if (l && l.s === s && l.r === up) l.t += t; else runs.push({ t, s, r: up }); } if (!runs.length) await this.remove(id, i, now.objs); else { const q = await this.setText(id, i, now.id, runs); miss += q.miss || ''; } } } return {}; }); return { ...r, n, miss: [...new Set(miss)].join('') };
  }
  /** Where the words are: for the count and the marks. */
  find(id, find, exact) { const f = (x) => (exact ? x : x.toLowerCase()), want = f(find), out = []; if (!want) return out; for (let i = 0; i < this.info(id).pages.length; i++) for (const it of this.read(id, i).items) if (it.kind === 'text') { const n = f(it.runs.map((q) => q.t).join('')).split(want).length - 1; if (n) out.push({ page: i, box: it.box, n }); } return out; }

  /* ---------- whole pages ---------- */
  ints(a) { const p = this.M._malloc(a.length * 4 || 4); this.M.HEAP32.set(a, p >> 2); return p; }
  pagesTo(from, list, to, where) { return this.step(to, (d) => { const s = from === to ? this.load(this.docs.get(from).bytes) : this.docs.get(from), p = this.ints(list); try { if (!this.P.FPDF_ImportPagesByIndex(d.h, s.h, p, list.length, where)) throw new Error('pages'); } finally { this.M._free(p); if (from === to) this.unload(s); } }); }
  /** @param where the place in the document without the moved pages */
  movePages(id, list, where) { return this.step(id, (d) => { const p = this.ints(list); const ok = this.P.FPDF_MovePages(d.h, p, list.length, where); this.M._free(p); if (!ok) throw new Error('pages'); }); }
  deletePages(id, list) { return this.step(id, (d) => { if (list.length >= this.P.FPDF_GetPageCount(d.h)) throw new Error('last'); for (const i of [...list].sort((a, b) => b - a)) this.P.FPDFPage_Delete(d.h, i); }); }
  turn(id, list, by = 1) { return this.step(id, (d) => { for (const i of list) this.page(d, i, (pg) => { this.P.FPDFPage_SetRotation(pg, (this.P.FPDFPage_GetRotation(pg) + by + 4) % 4); this.P.FPDFPage_GenerateContent(pg); }); }); }
  addPage(id, where, w, h) { return this.step(id, (d) => { const pg = this.P.FPDFPage_New(d.h, where, w, h); this.P.FPDFPage_GenerateContent(pg); this.P.FPDF_ClosePage(pg); }); }
}
/** Starts PDFium. */
export async function start(init, wasm, fonts) { const P = await init({ wasmBinary: wasm }); P.PDFiumExt_Init(); return new Pdf(P, fonts); }
