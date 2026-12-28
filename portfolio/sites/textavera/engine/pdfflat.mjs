// Many programs put the content of a page into layers inside layers (form XObjects). A block inside such a layer cannot be taken out or moved on its own.
// Here the layers are unfolded: their content becomes the content of the page, with the same place, look and order. A layer whose look depends on being whole (group transparency, blending) stays as it is.
import { PDFArray, PDFDict, PDFDocument, PDFName, PDFNumber, PDFRawStream, PDFRef, PDFStream, decodePDFRawStream } from 'pdf-lib';
const N = (s) => PDFName.of(s), mul = (m, n) => [m[0] * n[0] + m[1] * n[2], m[0] * n[1] + m[1] * n[3], m[2] * n[0] + m[3] * n[2], m[2] * n[1] + m[3] * n[3], m[4] * n[0] + m[5] * n[2] + n[4], m[4] * n[1] + m[5] * n[3] + n[5]], ONE = [1, 0, 0, 1, 0, 0];
const enc = (s) => { const u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; }, num = (x) => (Number.isInteger(x) ? String(x) : (+x.toFixed(6)).toString().replace(/e-\d+$/, ''));
const WS = new Set([0, 9, 10, 12, 13, 32]), DEL = new Set([40, 41, 60, 62, 91, 93, 123, 125, 47, 37]);
/** Pieces of a content stream: operands stay as bytes, operators are named. */
export function* tokens(b) {
  let i = 0; const n = b.length, text = (a, z) => { let s = ''; for (let k = a; k < z; k++) s += String.fromCharCode(b[k]); return s; };
  while (i < n) {
    const c = b[i]; if (WS.has(c)) { i++; continue; } const a = i; if (c === 37) { while (i < n && b[i] !== 10 && b[i] !== 13) i++; continue; }
    if (c === 40) { let d = 0; do { if (b[i] === 92) i++; else if (b[i] === 40) d++; else if (b[i] === 41) d--; i++; } while (d && i < n); yield { t: 's', a, z: i }; continue; }
    if (c === 60 && b[i + 1] === 60) { let d = 0; do { if (b[i] === 40) { let e = 0; do { if (b[i] === 92) i++; else if (b[i] === 40) e++; else if (b[i] === 41) e--; i++; } while (e && i < n); continue; } if (b[i] === 60 && b[i + 1] === 60) { d++; i += 2; } else if (b[i] === 62 && b[i + 1] === 62) { d--; i += 2; } else i++; } while (d && i < n); yield { t: 'd', a, z: i }; continue; }
    if (c === 60) { while (i < n && b[i] !== 62) i++; i++; yield { t: 's', a, z: i }; continue; } if (c === 91 || c === 93) { i++; yield { t: 'p', a, z: i }; continue; }
    if (c === 47) { i++; while (i < n && !WS.has(b[i]) && !DEL.has(b[i])) i++; yield { t: 'n', a, z: i, v: text(a + 1, i) }; continue; } if (DEL.has(c)) { i++; continue; }
    while (i < n && !WS.has(b[i]) && !DEL.has(b[i])) i++; const v = text(a, i); if (/^[+-]?(\d|\.)/.test(v) || /^[+-]+[\d.]/.test(v)) { yield { t: '#', a, z: i, v: parseFloat(v.replace(/^-+/, '-')) || 0 }; continue; }
    if (v === 'BI') { let e = i; for (; e < n; e++) if (b[e] === 73 && b[e + 1] === 68 && WS.has(b[e - 1]) && WS.has(b[e + 2])) break; for (e += 3; e < n; e++) if (b[e] === 69 && b[e + 1] === 73 && WS.has(b[e - 1]) && (e + 2 >= n || WS.has(b[e + 2]))) { let bad = false; for (let k = e + 3; k < Math.min(n, e + 24); k++) if (b[k] > 126 || (b[k] < 32 && !WS.has(b[k]))) bad = true; if (!bad) break; } i = Math.min(n, e + 2); yield { t: 'i', a, z: i }; continue; }
    yield { t: 'o', a, z: i, v };
  }
}
const GROUP = { Tf: 'Font', gs: 'ExtGState', cs: 'ColorSpace', CS: 'ColorSpace', scn: 'Pattern', SCN: 'Pattern', sh: 'Shading', Do: 'XObject', BDC: 'Properties', DP: 'Properties' }, PLAIN = new Set(['DeviceGray', 'DeviceRGB', 'DeviceCMYK', 'Pattern', 'G', 'RGB', 'CMYK']);

export function unfold(doc, page) {
  const ctx = doc.context, get = (o) => (o instanceof PDFRef ? ctx.lookup(o) : o), dict = (o) => { const x = get(o); return x instanceof PDFDict ? x : x instanceof PDFStream ? x.dict : null; }, nums = (o) => { const a = get(o); return a instanceof PDFArray ? a.asArray().map((x) => get(x)?.asNumber?.() ?? 0) : null; }, bytesOf = (s) => (s instanceof PDFRawStream ? decodePDFRawStream(s).decode() : s.getUnencodedContents ? s.getUnencodedContents() : s.getContents());
  const resOf = (n) => dict(n.get(N('Resources'))), pageRes = page.node.Resources() || ctx.obj({}), kinds = ['Font', 'ExtGState', 'ColorSpace', 'Pattern', 'Shading', 'XObject', 'Properties'], out = [], res = {}, taken = {}; let size = 0, done = 0, seq = 0; const put = (u) => { out.push(u, SP); size += u.length + 1; if (size > 2.4e7) throw new Error('big'); }, SP = enc('\n');
  for (const k of kinds) { res[k] = new Map(); taken[k] = new Map(); const d = dict(pageRes.get(N(k))); if (d) for (const [n, v] of d.entries()) res[k].set(n.decodeText?.() ?? n.asString().slice(1), v); }
  const raw = (d) => { const m = new Map(); if (d) for (const [n, v] of d.entries()) m.set(n.asString().slice(1), v); return m; }; for (const k of kinds) res[k] = raw(dict(pageRes.get(N(k))));
  /** The name on the page for a thing of a layer. A pattern hangs on the page, so it gets the layer's place into its own matrix. */
  const lend = (kind, v, M) => { const key = `${v instanceof PDFRef ? v.toString() : `x${seq++}`}|${kind === 'Pattern' ? M.map((x) => x.toFixed(4)).join() : ''}`; if (taken[kind].has(key)) return taken[kind].get(key); let val = v; if (kind === 'Pattern') { const p = get(v); if (p instanceof PDFStream || p instanceof PDFDict) { const d = p instanceof PDFStream ? p.dict : p, c = d.clone(ctx), m = nums(d.get(N('Matrix'))) || ONE; c.set(N('Matrix'), ctx.obj(mul(m, M))); val = ctx.register(p instanceof PDFStream ? PDFRawStream.of(c, p.getContents()) : c); } } let n; do n = `Tx${kind[0]}${seq++}`; while (res[kind].has(n)); res[kind].set(n, val); taken[kind].set(key, n); return n; };
  const plainState = (g) => { const d = dict(g); if (!d) return null; const bm = get(d.get(N('BM'))), sm = get(d.get(N('SMask'))); return { ca: get(d.get(N('ca')))?.asNumber?.(), CA: get(d.get(N('CA')))?.asNumber?.(), bm: bm ? (bm instanceof PDFArray ? get(bm.get(0)) : bm).asString() : undefined, sm: sm ? !(sm instanceof PDFName) : undefined }; };
  const mixes = (r, deep = 0) => { if (!r || deep > 6) return false; for (const v of raw(dict(r.get(N('ExtGState')))).values()) { const s = plainState(v); if (s?.bm && !/Normal|Compatible/.test(s.bm)) return true; } for (const v of raw(dict(r.get(N('XObject')))).values()) { const x = get(v); if (x instanceof PDFStream && x.dict.get(N('Subtype')) === N('Form') && mixes(resOf(x.dict), deep + 1)) return true; } return false; };
  /** @param own names of this layer → things; null: the page itself */
  function run(bytes, own, M, depth, path, S0) {
    let S = { m: M, ...S0 }; const st = [], args = []; let from = -1;
    for (const k of tokens(bytes)) {
      if (k.t !== 'o' && k.t !== 'i') { if (from < 0) from = k.a; args.push(k); continue; } if (k.t === 'i') { put(bytes.subarray(k.a, k.z)); args.length = 0; from = -1; continue; }
      const op = k.v; let end = k.z, a = from < 0 ? k.a : from; if (op === 'q') st.push(S), S = { ...S }; else if (op === 'Q') { if (st.length) S = st.pop(); else if (own) { args.length = 0; from = -1; continue; } } else if (op === 'cm' && args.length >= 6) S.m = mul(args.slice(-6).map((x) => x.v), S.m); const kind = GROUP[op], last = args.at(-1);
      if (op === 'gs' && last?.t === 'n') { const s = plainState((own ? own.ExtGState : res.ExtGState).get(last.v)); if (s) { if (s.ca !== undefined) S.ca = s.ca; if (s.CA !== undefined) S.CA = s.CA; if (s.bm) S.bm = s.bm; if (s.sm !== undefined) S.sm = s.sm; } }
      if (op === 'Do' && last?.t === 'n') { const v = (own ? own.XObject : res.XObject).get(last.v), x = get(v); if (x instanceof PDFStream && x.dict.get(N('Subtype')) === N('Form') && depth < 10 && !path.includes(x)) { const d = x.dict, g = dict(d.get(N('Group'))), soft = S.ca < 1 || S.CA < 1 || S.sm || (S.bm && !/Normal|Compatible/.test(S.bm)), r = resOf(d); const whole = d.has(N('OC')) || d.has(N('Ref')) || (g && (soft || get(g.get(N('K')))?.asBoolean?.() || mixes(r))) || (!g && S.sm);
        if (!whole) { const m = nums(d.get(N('Matrix'))) || ONE, b = nums(d.get(N('BBox'))) || [0, 0, 1e4, 1e4], mine = r ? Object.fromEntries(kinds.map((q) => [q, raw(dict(r.get(N(q))))])) : own || res; put(enc(`q ${m.map(num).join(' ')} cm ${[Math.min(b[0], b[2]), Math.min(b[1], b[3]), Math.abs(b[2] - b[0]), Math.abs(b[3] - b[1])].map(num).join(' ')} re W n`)); done++; run(bytesOf(x), mine, mul(m, S.m), depth + 1, [...path, x], { ca: S.ca, CA: S.CA, bm: S.bm, sm: S.sm }); put(enc('Q')); args.length = 0; from = -1; continue; } } }
      if (own && op === 'BDC' && last?.t === 'd') { put(bytes.subarray(args[0].a, args[0].z)); put(enc('BMC')); args.length = 0; from = -1; continue; } // marks of a layer have numbers of their own: only the tag is kept
      if (own && kind) { const at = op === 'Tf' ? args.at(-2) : last; if (at?.t === 'n' && !(kind === 'ColorSpace' && PLAIN.has(at.v) && !own.ColorSpace.has(at.v))) { const v = own[kind].get(at.v); if (v) { const n = own === res ? at.v : lend(kind, v, M); if (at.a > a) put(bytes.subarray(a, at.a)); put(enc(`/${n}`)); a = at.z; } } }
      put(bytes.subarray(a, end)); args.length = 0; from = -1;
    }
    for (let i = st.length; i > 0; i--) put(enc('Q'));
  }
  const C = get(page.node.get(N('Contents'))), parts = C instanceof PDFArray ? C.asArray().map(get) : C ? [C] : [], all = []; for (const p of parts) if (p instanceof PDFStream) all.push(bytesOf(p), SP); const len = all.reduce((s, u) => s + u.length, 0), flat = new Uint8Array(len); let o = 0; for (const u of all) { flat.set(u, o); o += u.length; }
  run(flat, null, ONE, 0, [], { ca: 1, CA: 1, bm: '', sm: false }); if (!done) return 0; const body = new Uint8Array(size); o = 0; for (const u of out) { body.set(u, o); o += u.length; }
  const R = pageRes.clone(ctx); for (const k of kinds) { if (!res[k].size) continue; const d = ctx.obj({}); for (const [n, v] of res[k]) d.set(PDFName.of(n.replace(/#([0-9a-f]{2})/gi, (_, h) => String.fromCharCode(parseInt(h, 16)))), v); R.set(N(k), d); } page.node.set(N('Resources'), R); page.node.set(N('Contents'), ctx.register(ctx.flateStream(body))); return done;
}
const has = (doc, page) => { const ctx = doc.context, r = page.node.Resources(), x = r && ctx.lookup(r.get(N('XObject'))); if (!(x instanceof PDFDict)) return false; return x.values().some((v) => { const s = ctx.lookup(v); return s instanceof PDFStream && s.dict.get(N('Subtype')) === N('Form'); }); };
/** @param skip numbers of pages that must stay as they are; @returns { bytes, pages } or null when there is nothing to unfold */
export async function flatten(bytes, { only = null, skip = [] } = {}) {
  const doc = await PDFDocument.load(bytes, { updateMetadata: false, throwOnInvalidObject: false }), pages = []; doc.getPages().forEach((p, i) => { if ((only && !only.includes(i)) || skip.includes(i) || !has(doc, p)) return; try { if (unfold(doc, p)) pages.push(i); } catch (e) { if (e.message !== 'big') console.info(e.message); } }); if (!pages.length) return null; return { bytes: await doc.save({ useObjectStreams: true, addDefaultPage: false, updateFieldAppearances: false }), pages };
}
