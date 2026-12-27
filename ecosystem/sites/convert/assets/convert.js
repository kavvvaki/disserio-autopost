/* convert.disserio.com — лоток файлов: документы, книги, таблицы, PDF и картинки, всё в браузере (Pandoc, pdf-lib, PDF.js, JSZip). */
(() => {
  "use strict";
  const S = window.__C.s, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const fmt = (t, o = {}) => t.replace(/\{(\w+)\}/g, (_, k) => o[k] ?? "");
  const nf = new Intl.NumberFormat(window.__K.lang);
  const size = (b) => (b >= 1048576 ? nf.format(Math.round(b / 104857.6) / 10) + " MB" : nf.format(Math.max(1, Math.round(b / 1024))) + " KB");
  const st = { files: [], action: null, results: [], busy: false, cancel: false, auto: !!window.__C.auto };
  let uid = 0;
  const EXT = { pdf: /\.pdf$/i, img: /\.(jpe?g|jfif|png|webp|gif|bmp|avif|svg|heic|heif|tiff?|ico)$/i, tab: /\.(xlsx|xlsm|xls|ods|csv|tsv|tab|json|jsonl|ndjson)$/i,
    doc: /\.(docx|docm|dotx|odt|ott|fodt|rtf|doc|html?|xhtml|md|markdown|mdown|mkd|txt|text|log|epub|fb2|fb2\.zip|tex|latex|rst|org|ipynb|pptx|typ|adoc|asciidoc|textile|wiki|opml)$/i };
  const kind = (f) => Object.keys(EXT).find((k) => EXT[k].test(f.name)) || (f.type === "application/pdf" ? "pdf" : f.type.startsWith("image/") ? "img" : /^text\//.test(f.type) ? "doc" : "other");
  const ext = (f) => (f.name.split(".").pop() || "").toUpperCase().slice(0, 5), low = (f) => (/\.fb2\.zip$/i.test(f.name) ? "fb2" : (f.name.split(".").pop() || "").toLowerCase());
  const base = (n) => n.replace(/\.[^.]+$/, "");

  // ---- библиотеки (подключаются по требованию) ----
  const loaded = {};
  const script = (src) => loaded[src] || (loaded[src] = new Promise((ok, no) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = no; document.head.append(s); }));
  const pdfLib = () => script("/assets/vendor/pdf-lib.min.js").then(() => window.PDFLib);
  const zipLib = () => script("/assets/vendor/jszip.min.js").then(() => window.JSZip);
  let pdfjsP;
  const pdfjs = () => pdfjsP || (pdfjsP = import("/assets/vendor/pdfjs/pdf.min.mjs").then((m) => { m.GlobalWorkerOptions.workerSrc = "/assets/vendor/pdfjs/pdf.worker.min.mjs"; return m; }));

  let docsP; const docs = () => docsP || (docsP = import(window.__C.lib.docs).catch((e) => { docsP = null; throw e; }));
  const picsLib = () => import(window.__C.lib.pics);
  /** Любая картинка — одно или несколько полотен: HEIC и TIFF бывают многостраничными, у SVG может не быть размера. */
  async function open(file) {
    const e = low(file);
    if (/^hei[cf]$/.test(e)) { try { return [await createImageBitmap(file)]; } catch { return (await picsLib()).heic(await file.arrayBuffer()); } }
    if (/^tiff?$/.test(e)) return (await picsLib()).tiff(await file.arrayBuffer());
    if (e === "svg") {
      let t = await file.text(); const d = new DOMParser().parseFromString(t, "image/svg+xml").documentElement; if (d.nodeName !== "svg") throw new Error("svg");
      const vb = (d.getAttribute("viewBox") || "").split(/[\s,]+/).map(Number), w = parseFloat(d.getAttribute("width")), h = parseFloat(d.getAttribute("height")), pc = /%/.test(d.getAttribute("width") || "");
      let W = !pc && w || vb[2] || 512, H = !pc && h || vb[3] || W; const z = Math.max(1, Math.min(8, 1024 / Math.max(W, H))); W = Math.round(W * z); H = Math.round(H * z);
      if (!vb[3]) d.setAttribute("viewBox", `0 0 ${w || 512} ${h || w || 512}`); d.setAttribute("width", W); d.setAttribute("height", H); d.setAttribute("xmlns", "http://www.w3.org/2000/svg");
      const im = new Image(), u = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(d)], { type: "image/svg+xml" })); im.src = u; await im.decode(); const c = document.createElement("canvas"); c.width = W; c.height = H; c.getContext("2d").drawImage(im, 0, 0, W, H); URL.revokeObjectURL(u); return [c];
    }
    return [await createImageBitmap(file, { imageOrientation: "from-image" })];
  }

  // ---- файлы ----
  async function add(list) {
    for (const f of list) {
      const k = kind(f);
      const it = { id: ++uid, file: f, kind: k, name: f.name, size: f.size, info: "", error: "" };
      if (k === "other") it.error = fmt(S.e_type, { f: f.name });
      st.files.push(it);
      describe(it);
    }
    if (!st.action || !actions().some((a) => a.id === st.action)) st.action = first();
    render();
    if (st.auto && !["split", "rotate", "merge"].includes(st.action) && (window.__C.prefer || []).includes(st.action) && st.files.some((x) => !x.error)) { st.auto = window.__C.auto || false; run(); }
  }
  async function describe(it) {
    try {
      if (it.kind === "pdf") {
        const { PDFDocument } = await pdfLib();
        const d = await PDFDocument.load(await it.file.arrayBuffer(), { ignoreEncryption: false });
        it.pages = d.getPageCount(); it.info = fmt(S.pages_n, { n: it.pages });
      } else if (it.kind === "img") {
        if (/^(hei[cf]|tiff?|svg)$/.test(low(it.file))) { it.info = low(it.file).toUpperCase(); return render(); }
        const b = await createImageBitmap(it.file, { imageOrientation: "from-image" }); it.info = `${b.width}×${b.height}`; b.close && b.close();
      }
    } catch { it.error = it.kind === "pdf" ? fmt(S.e_pdf, { f: it.name }) : fmt(S.e_img, { f: it.name }); }
    render();
  }

  // ---- действия по составу файлов ----
  const TO = { doc: ["docx", "pdf", "md", "html", "txt", "epub", "fb2", "odt", "rtf", "tex"], tab: ["xlsx", "ods", "csv", "json", "md", "html", "tsv"], pdf: ["docx", "md", "html", "epub"] };
  const ALIAS = { htm: "html", xhtml: "html", markdown: "md", mdown: "md", mkd: "md", latex: "tex", text: "txt", log: "txt", tab: "tsv", xlsm: "xlsx", jpeg: "jpg", jfif: "jpg", ndjson: "jsonl" }, norm = (f) => ALIAS[low(f)] || low(f);
  const fits = (it, to) => TO[it.kind]?.includes(to) && norm(it.file) !== to || (to === "pptx" && it.kind === "doc" && /^(md|html|org|rst)$/.test(norm(it.file)));
  function actions() {
    const ok = st.files.filter((x) => !x.error), n = (k) => ok.filter((x) => x.kind === k).length, pdf = n("pdf"), img = n("img"), a = [];
    // Картинки рядом с Markdown или HTML — это вложения документа.
    for (const to of ["docx", "pdf", "xlsx", "ods", "csv", "json", "md", "html", "txt", "epub", "fb2", "odt", "rtf", "tsv", "tex", "pptx"]) if (ok.some((x) => fits(x, to))) a.push({ id: "to:" + to, t: to.toUpperCase(), g: 0 });
    if (img >= 1) a.push({ id: "jpg", t: "JPG", g: 0 }, { id: "png", t: "PNG", g: 0 }, { id: "webp", t: "WEBP", g: 0 }, { id: "ico", t: "ICO", g: 0 }, { id: "img2pdf", t: a.some((x) => x.id === "to:pdf") ? S.a_img2pdf : "PDF", g: a.some((x) => x.id === "to:pdf") ? 1 : 0 });
    if (pdf >= 1) a.push({ id: "pdf2img", t: "JPG · PNG", g: 0 }, { id: "pdf2txt", t: "TXT", g: 0 }, ...(pdf >= 2 ? [{ id: "merge", t: S.a_merge, g: 1 }] : []), { id: "compress", t: S.a_compress, g: 1 }, { id: "split", t: S.a_split, g: 1 }, { id: "rotate", t: S.a_rotate, g: 1 });
    const pref = window.__C.prefer || [], at = (x) => (pref.indexOf(x.id) < 0 ? 99 : pref.indexOf(x.id));
    return a.sort((x, y) => x.g - y.g || at(x) - at(y));
  }
  const first = () => { const a = actions(), p = (window.__C.prefer || []).find((id) => a.some((x) => x.id === id)); return p || (a.find((x) => x.id === "merge") || a[0])?.id || null; };
  const OPTS = {
    split: ["pages", "each"], rotate: ["pages", "angle"], pdf2img: ["pages", "imgfmt", "scale"], pdf2txt: ["pages"], compress: ["level"],
    img2pdf: ["page"], jpg: ["quality", "maxside"], png: ["maxside"], webp: ["quality", "maxside"], ico: [], merge: [],
  };

  function parseRange(s, n) {
    if (!s.trim()) return [...Array(n).keys()];
    const r = [];
    for (const part of s.split(",")) {
      const m = part.trim().match(/^(\d+)(?:\s*[-–]\s*(\d+))?$/);
      if (!m) throw Object.assign(new Error(fmt(S.e_badrange, { r: part.trim() })), { range: 1 });
      const a = +m[1], b = m[2] ? +m[2] : a;
      if (a < 1 || b < a || b > n) throw Object.assign(new Error(fmt(S.e_range, { n, r: part.trim() })), { range: 1 });
      for (let i = a; i <= b; i++) r.push(i - 1);
    }
    return r;
  }
  const opt = (id) => $(`#o-${id}`);
  const blobOf = (bytes, type) => new Blob([bytes], { type });
  const canvasBlob = (c, type, q) => new Promise((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error("encode"))), type, q));
  const tick = () => new Promise((r) => setTimeout(r, 0));

  async function run() {
    if (st.busy || !st.action) return;
    const act = st.action, good = st.files.filter((x) => !x.error);
    st.busy = true; st.cancel = false; st.results = []; render(); prog(0, 1);
    for (const x of st.files) x.fail = "";
    const out = (name, blob, note = "") => st.results.push({ name, blob, note, url: URL.createObjectURL(blob) });
    try {
      if (act.startsWith("to:")) {
        const to = act.slice(3), list = good.filter((x) => fits(x, to)), pics = good.filter((x) => x.kind === "img").map((x) => x.file), D = await docs().catch(() => { throw Object.assign(new Error(S.e_net), { said: true }); });
        for (let i = 0; i < list.length; i++) {
          if (st.cancel) break; const it = list[i], at = (p) => prog(i + p, list.length); say(`${S.working} ${it.name}`);
          try { for (const r of await D.convert(it.file, to, { lang: window.__K.lang, pics, on: (w, p) => { if (w === "load") { say(fmt(S.loading, { p: Math.round(p * 100) })); prog(p, 1); } else { say(`${S.working} ${it.name}`); at(p); } } })) out(r.name, r.blob); }
          catch (e) { if (e.code === "stop") break; console.info(e); it.fail = fmt(S["e_" + e.code] || S.e_file, { f: it.name }); }
          at(1); await tick();
        }
      } else if (act === "compress") {
        const L = await pdfLib(), list = good.filter((x) => x.kind === "pdf"), [side, q] = { low: [2400, 0.82], mid: [1700, 0.7], high: [1100, 0.55] }[opt("level").value];
        for (let i = 0; i < list.length; i++) { if (st.cancel) break; const it = list[i], b = await squeeze(L, await it.file.arrayBuffer(), side, q, (p) => prog(i + p, list.length)); if (b && b.length < it.size * 0.97) out(`${base(it.name)}-min.pdf`, blobOf(b, "application/pdf"), `−${Math.round(100 - b.length / it.size * 100)} %`); else it.fail = S.e_small; }
      } else if (act === "merge") {
        const { PDFDocument } = await pdfLib(); const doc = await PDFDocument.create(); const list = good.filter((x) => x.kind === "pdf");
        for (let i = 0; i < list.length; i++) { if (st.cancel) break; const d = await PDFDocument.load(await list[i].file.arrayBuffer()); (await doc.copyPages(d, d.getPageIndices())).forEach((p) => doc.addPage(p)); prog(i + 1, list.length); }
        if (!st.cancel) out("merged.pdf", blobOf(await doc.save(), "application/pdf"));
      } else if (act === "split" || act === "rotate") {
        const { PDFDocument, degrees } = await pdfLib(); const list = good.filter((x) => x.kind === "pdf");
        for (let i = 0; i < list.length; i++) {
          if (st.cancel) break;
          const it = list[i], d = await PDFDocument.load(await it.file.arrayBuffer()), idx = parseRange(opt("pages").value, d.getPageCount());
          if (act === "split" && opt("each").checked) {
            for (const p of idx) { if (st.cancel) break; const n = await PDFDocument.create(); const [pg] = await n.copyPages(d, [p]); n.addPage(pg); out(`${base(it.name)}-p${p + 1}.pdf`, blobOf(await n.save(), "application/pdf")); await tick(); }
          } else {
            const n = await PDFDocument.create(); const r = act === "rotate" ? +opt("angle").value : 0;
            (await n.copyPages(d, idx)).forEach((pg) => { if (r) pg.setRotation(degrees((pg.getRotation().angle + r) % 360)); n.addPage(pg); });
            out(`${base(it.name)}-${act === "rotate" ? "rotated" : "pages"}.pdf`, blobOf(await n.save(), "application/pdf"));
          }
          prog(i + 1, list.length);
        }
      } else if (act === "pdf2img" || act === "pdf2txt") {
        const lib = await pdfjs(); const list = good.filter((x) => x.kind === "pdf");
        const type = opt("imgfmt") ? opt("imgfmt").value : "image/jpeg", scale = opt("scale") ? +opt("scale").value : 2;
        let total = 0, done = 0; const plans = [];
        for (const it of list) { const pdf = await lib.getDocument({ data: new Uint8Array(await it.file.arrayBuffer()), standardFontDataUrl: "/assets/vendor/pdfjs/standard_fonts/" }).promise; const idx = parseRange(opt("pages").value, pdf.numPages); plans.push({ it, pdf, idx }); total += idx.length; }
        for (const { it, pdf, idx } of plans) {
          let text = "";
          for (const i of idx) {
            if (st.cancel) break;
            const page = await pdf.getPage(i + 1);
            if (act === "pdf2txt") { const tc = await page.getTextContent(); let last = null, line = ""; for (const x of tc.items) { if (last !== null && Math.abs(x.transform[5] - last) > 2) { text += line.trimEnd() + "\n"; line = ""; } line += x.str + (x.hasEOL ? "\n" : ""); last = x.transform[5]; } text += line + `\n\n— ${i + 1} —\n\n`; }
            else { const vp = page.getViewport({ scale }); const c = document.createElement("canvas"); c.width = Math.ceil(vp.width); c.height = Math.ceil(vp.height); const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); await page.render({ canvasContext: g, viewport: vp }).promise; out(`${base(it.name)}-p${i + 1}.${type === "image/png" ? "png" : "jpg"}`, await canvasBlob(c, type, 0.92)); c.width = c.height = 0; }
            page.cleanup(); prog(++done, total);
          }
          if (act === "pdf2txt" && !st.cancel) out(`${base(it.name)}.txt`, new Blob([text.replace(/\n{4,}/g, "\n\n\n")], { type: "text/plain;charset=utf-8" }));
          pdf.destroy();
        }
      } else if (act === "img2pdf") {
        const { PDFDocument } = await pdfLib(); const doc = await PDFDocument.create(); const list = good.filter((x) => x.kind === "img"); const a4 = opt("page").value === "a4";
        for (let i = 0; i < list.length; i++) {
          if (st.cancel) break;
          const it = list[i]; let set; try { set = await open(it.file); } catch (e) { console.info(e); it.fail = fmt(S.e_img, { f: it.name }); continue; }
          for (const bmp of set) { const c = document.createElement("canvas"); c.width = bmp.width; c.height = bmp.height;
          const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(bmp, 0, 0); bmp.close && bmp.close();
          const jpg = await doc.embedJpg(await (await canvasBlob(c, "image/jpeg", 0.92)).arrayBuffer());
          if (a4) { const W = 595.28, H = 841.89, m = 28, s = Math.min((W - 2 * m) / jpg.width, (H - 2 * m) / jpg.height); const p = doc.addPage([W, H]); p.drawImage(jpg, { x: (W - jpg.width * s) / 2, y: (H - jpg.height * s) / 2, width: jpg.width * s, height: jpg.height * s }); }
          else { const s = 72 / 96, p = doc.addPage([jpg.width * s, jpg.height * s]); p.drawImage(jpg, { x: 0, y: 0, width: jpg.width * s, height: jpg.height * s }); }
          c.width = c.height = 0; }
          prog(i + 1, list.length);
        }
        if (!st.cancel && doc.getPageCount()) out(list.length === 1 ? `${base(list[0].name)}.pdf` : "images.pdf", blobOf(await doc.save(), "application/pdf"));
      } else {
        const type = { jpg: "image/jpeg", png: "image/png", webp: "image/webp", ico: "image/png" }[act], q = opt("quality") ? +opt("quality").value / 100 : 0.92, max = +(opt("maxside")?.value || 0);
        const list = good.filter((x) => x.kind === "img");
        for (let i = 0; i < list.length; i++) {
          if (st.cancel) break;
          const it = list[i]; let set; try { set = await open(it.file); } catch (e) { console.info(e); it.fail = fmt(S.e_img, { f: it.name }); continue; }
          for (let k = 0; k < set.length; k++) {
            const bmp = set[k], name = set.length > 1 ? `${base(it.name)}-${k + 1}` : base(it.name); if (act === "ico") { out(`${name}.ico`, await icon(bmp)); continue; }
            let w = bmp.width, h = bmp.height;
            if (max && Math.max(w, h) > max) { const s = max / Math.max(w, h); w = Math.round(w * s); h = Math.round(h * s); }
            const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d"); g.imageSmoothingQuality = "high";
            if (type === "image/jpeg") { g.fillStyle = "#fff"; g.fillRect(0, 0, w, h); }
            g.drawImage(bmp, 0, 0, w, h); bmp.close && bmp.close();
            const b = await canvasBlob(c, type, q); if (b.type !== type) { it.fail = S.e_webp; continue; } out(`${name}.${act}`, b); c.width = c.height = 0;
          }
          prog(i + 1, list.length);
        }
      }
      const lost = st.files.filter((x) => x.fail);
      if (st.cancel) say(S.cancelled); else if (!st.results.length && lost.length) say(lost[0].fail, "err"); else say(fmt(S.done_n, { n: st.results.length }) + (lost.length ? " " + fmt(S.lost_n, { n: lost.length }) : ""), lost.length ? "err" : "ok");
    } catch (e) { console.info(e); say(e && (e.said || e.range) ? e.message : fmt(S.e_pdf, { f: "" }).replace(/\s?(«»|“”|""|„“|„”|« ?»|\u201c\u201d)/, ""), "err"); }
    st.busy = false; prog(0, 0); render();
    if (st.results.length) $("#c-results").scrollIntoView({ behavior: "smooth", block: "nearest" });
  }
  function prog(n, t) { const p = $("#c-prog"); p.hidden = !t; p.value = t ? n / t : 0; }
  const say = (m, cls) => { const el = $("#c-live"); el.textContent = m; el.className = "c-live " + (cls || ""); };
  const apple = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Mac/.test(navigator.platform));
  /** На айфоне внутри чужих приложений обычное скачивание уходит в никуда: там файл отдаётся окну системы «Сохранить в Файлы». */
  async function save(blob, name) {
    if (apple) { const f = new File([blob], name, { type: blob.type || "application/octet-stream" }); if (navigator.canShare && navigator.canShare({ files: [f] })) try { await navigator.share({ files: [f] }); return; } catch (e) { if (e.name === "AbortError") return; } }
    pull(blob, name);
  }
  /** Значок из PNG 16, 32, 48 и 256 точек. */
  async function icon(bmp) {
    const sizes = [16, 32, 48, 256], png = []; for (const n of sizes) { const c = document.createElement("canvas"); c.width = c.height = n; const g = c.getContext("2d"), z = Math.min(n / bmp.width, n / bmp.height), w = bmp.width * z, h = bmp.height * z; g.imageSmoothingQuality = "high"; g.drawImage(bmp, (n - w) / 2, (n - h) / 2, w, h); png.push(new Uint8Array(await (await canvasBlob(c, "image/png")).arrayBuffer())); }
    const v = new DataView(new ArrayBuffer(6 + 16 * sizes.length)); v.setUint16(2, 1, true); v.setUint16(4, sizes.length, true); let at = v.byteLength; sizes.forEach((n, i) => { const o = 6 + 16 * i; v.setUint8(o, n % 256); v.setUint8(o + 1, n % 256); v.setUint16(o + 4, 1, true); v.setUint16(o + 6, 32, true); v.setUint32(o + 8, png[i].length, true); v.setUint32(o + 12, at, true); at += png[i].length; });
    return new Blob([v, ...png], { type: "image/x-icon" });
  }
  /** PDF меньше: фотографии внутри пересохраняются, текст и рисунки из линий не трогаются. */
  async function squeeze(L, buf, side, q, on) {
    const { PDFName: N, PDFRawStream: Raw, PDFArray } = L, d = await L.PDFDocument.load(buf), all = d.context.enumerateIndirectObjects().filter(([, o]) => o instanceof Raw && String(o.dict.get(N.of("Subtype"))) === "/Image"); let n = 0;
    for (const [ref, o] of all) {
      on(n++ / all.length); if (st.cancel) return null; const D = o.dict, get = (k) => { try { return D.lookup(N.of(k)); } catch { return undefined; } }, f = get("Filter"), filter = String(f instanceof PDFArray && f.size() === 1 ? f.lookup(0) : f || ""); if (get("ImageMask") || get("Decode") || get("Mask") || o.contents.length < 20000) continue;
      let cs = get("ColorSpace"), comps = String(cs) === "/DeviceRGB" ? 3 : String(cs) === "/DeviceGray" ? 1 : 0; if (cs instanceof PDFArray && /^\/(ICCBased|CalRGB)/.test(String(cs.lookup(0)))) comps = String(cs.lookup(0)) === "/CalRGB" ? 3 : +String(cs.lookup(1).dict.get(N.of("N"))) || 0; if (comps !== 3 && comps !== 1) continue;
      const w = +String(get("Width")), h = +String(get("Height")); let src;
      try {
        if (filter === "/DCTDecode") src = await createImageBitmap(new Blob([o.contents], { type: "image/jpeg" }));
        else if (filter === "/FlateDecode" && !get("DecodeParms") && +String(get("BitsPerComponent")) === 8 && w * h < 6e7) { const px = L.decodePDFRawStream(o).decode(); if (px.length < w * h * comps) continue; const im = new ImageData(w, h); for (let i = 0, j = 0; j < im.data.length; j += 4) { const r = px[i++], g = comps === 3 ? px[i++] : r, b = comps === 3 ? px[i++] : r; im.data[j] = r; im.data[j + 1] = g; im.data[j + 2] = b; im.data[j + 3] = 255; } src = await createImageBitmap(im); }
        else continue;
        const z = Math.min(1, side / Math.max(w, h)), c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w * z)); c.height = Math.max(1, Math.round(h * z)); const g = c.getContext("2d"); g.imageSmoothingQuality = "high"; g.drawImage(src, 0, 0, c.width, c.height); src.close && src.close();
        const b = new Uint8Array(await (await canvasBlob(c, "image/jpeg", q)).arrayBuffer()); if (b.length > o.contents.length * 0.92) continue;
        const nd = D.clone(d.context); for (const k of ["DecodeParms", "Length", "Intent"]) nd.delete(N.of(k)); nd.set(N.of("Filter"), N.of("DCTDecode")); nd.set(N.of("ColorSpace"), N.of("DeviceRGB")); nd.set(N.of("BitsPerComponent"), L.PDFNumber.of(8)); nd.set(N.of("Width"), L.PDFNumber.of(c.width)); nd.set(N.of("Height"), L.PDFNumber.of(c.height)); d.context.assign(ref, Raw.of(nd, b)); c.width = 1;
      } catch (e) { console.info("image", e); }
    }
    return d.save({ useObjectStreams: true });
  }
  function pull(blob, name) { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }

  // ---- отрисовка ----
  function render() {
    const has = st.files.length > 0;
    document.body.classList.toggle("c-has", has);
    const ul = $("#c-files"); ul.textContent = "";
    st.files.forEach((it, i) => {
      const li = document.createElement("li"); li.className = "c-file" + (it.error || it.fail ? " bad" : "");
      li.innerHTML = `<span class="c-badge"></span><span class="c-fname"></span><span class="c-fmeta"></span><span class="c-fbtns"><button type="button" data-up aria-label="↑">↑</button><button type="button" data-down aria-label="↓">↓</button><button type="button" data-rm aria-label="×">×</button></span>`;
      $(".c-badge", li).textContent = it.kind === "pdf" ? "PDF" : ext(it.file); $(".c-badge", li).dataset.k = it.kind;
      $(".c-fname", li).textContent = it.name; $(".c-fmeta", li).textContent = it.error || it.fail || [size(it.size), it.info].filter(Boolean).join(" · ");
      $("[data-up]", li).disabled = i === 0; $("[data-down]", li).disabled = i === st.files.length - 1;
      $("[data-up]", li).onclick = () => { [st.files[i - 1], st.files[i]] = [st.files[i], st.files[i - 1]]; render(); };
      $("[data-down]", li).onclick = () => { [st.files[i + 1], st.files[i]] = [st.files[i], st.files[i + 1]]; render(); };
      $("[data-rm]", li).onclick = () => { st.files.splice(i, 1); if (!actions().some((a) => a.id === st.action)) st.action = first(); render(); };
      ul.append(li);
    });
    const acts = actions(), box = $("#c-actions"); box.textContent = "";
    $("#c-noact").hidden = acts.length > 0;
    for (const a of acts) {
      if (a.g && !box.querySelector(".c-line")) { const h = document.createElement("span"); h.className = "c-line"; h.textContent = S.more; box.append(h); }
      const b = document.createElement("button"); b.type = "button"; b.className = "c-act" + (a.g ? "" : " c-fmt"); b.dataset.act = a.id; b.textContent = a.t; b.setAttribute("aria-pressed", String(a.id === st.action));
      b.onclick = () => { st.action = a.id; render(); }; box.append(b);
    }
    const need = OPTS[st.action] || [];
    $$(".c-opt").forEach((el) => (el.hidden = !need.includes(el.dataset.opt)));
    $("#c-opts").hidden = !st.action;
    $("#c-run").disabled = st.busy || !st.action; $("#c-cancel").hidden = !st.busy;
    const rs = $("#c-reslist"); rs.textContent = "";
    for (const r of st.results) {
      const li = document.createElement("li"); li.innerHTML = `<span class="c-fname"></span><span class="c-fmeta"></span><button type="button" class="c-dl"></button>`;
      $(".c-fname", li).textContent = r.name; $(".c-fmeta", li).textContent = [size(r.blob.size), r.note].filter(Boolean).join(" · "); $(".c-dl", li).textContent = S.download; $(".c-dl", li).onclick = () => save(r.blob, r.name);
      rs.append(li);
    }
    $("#c-results").hidden = !st.results.length;
    $("#c-zip").hidden = st.results.length < 2;
  }

  function init() {
    const tray = $("#c-tray"), input = $("#c-input"), all = input.accept;
    input.addEventListener("change", () => { add([...input.files]); input.value = ""; });
    ["dragenter", "dragover"].forEach((e) => document.addEventListener(e, (ev) => { if ([...(ev.dataTransfer?.types || [])].includes("Files")) { ev.preventDefault(); tray.classList.add("over"); } }));
    ["dragleave", "drop"].forEach((e) => document.addEventListener(e, (ev) => { if (e === "dragleave" && ev.relatedTarget) return; tray.classList.remove("over"); }));
    document.addEventListener("drop", (ev) => { if (ev.dataTransfer?.files?.length) { ev.preventDefault(); add([...ev.dataTransfer.files]); } });
    window.addEventListener("paste", (ev) => { const f = [...(ev.clipboardData?.files || [])]; if (f.length) add(f); });
    $("#c-run").onclick = run;
    $("#c-cancel").onclick = () => { st.cancel = true; docsP && docsP.then((D) => D.stop()); };
    $("#c-clear").onclick = () => { st.files = []; st.results.forEach((r) => URL.revokeObjectURL(r.url)); st.results = []; st.action = null; render(); say(""); };
    $("#c-zip").onclick = async () => { const JSZip = await zipLib(); const z = new JSZip(); const seen = {}; for (const r of st.results) { let n = r.name; if (seen[n]) n = base(n) + "-" + ++seen[n] + "." + n.split(".").pop(); else seen[n] = 1; z.file(n, r.blob); } save(await z.generateAsync({ type: "blob" }), "disserio-convert.zip"); };
    $("#o-quality") && ($("#o-quality").oninput = (e) => ($("#o-qv").value = e.target.value));
    $$("[data-quick]").forEach((b) => b.addEventListener("click", () => { window.__C.prefer = [b.dataset.quick]; st.auto = true; const ac = b.dataset.accept; if (ac) input.accept = ac; input.click(); input.accept = all; }));
    render();
  }
  window.__convert = { st, actions, parseRange, add };
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", init) : init();
})();
