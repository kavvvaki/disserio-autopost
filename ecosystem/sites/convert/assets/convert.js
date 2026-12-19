/* convert.disserio.com — лоток файлов: PDF и картинки, всё в браузере (pdf-lib, PDF.js, JSZip). */
(() => {
  "use strict";
  const S = window.__C.s, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const fmt = (t, o = {}) => t.replace(/\{(\w+)\}/g, (_, k) => o[k] ?? "");
  const nf = new Intl.NumberFormat(window.__K.lang);
  const size = (b) => (b >= 1048576 ? nf.format(Math.round(b / 104857.6) / 10) + " MB" : nf.format(Math.max(1, Math.round(b / 1024))) + " KB");
  const st = { files: [], action: null, results: [], busy: false, cancel: false };
  let uid = 0;
  const kind = (f) => (f.type === "application/pdf" || /\.pdf$/i.test(f.name) ? "pdf" : f.type.startsWith("image/") || /\.(jpe?g|png|webp|gif|bmp|avif)$/i.test(f.name) ? "img" : "other");
  const ext = (f) => (f.name.split(".").pop() || "").toUpperCase().slice(0, 4);
  const base = (n) => n.replace(/\.[^.]+$/, "");

  // ---- библиотеки (подключаются по требованию) ----
  const loaded = {};
  const script = (src) => loaded[src] || (loaded[src] = new Promise((ok, no) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = no; document.head.append(s); }));
  const pdfLib = () => script("/assets/vendor/pdf-lib.min.js").then(() => window.PDFLib);
  const zipLib = () => script("/assets/vendor/jszip.min.js").then(() => window.JSZip);
  let pdfjsP;
  const pdfjs = () => pdfjsP || (pdfjsP = import("/assets/vendor/pdfjs/pdf.min.mjs").then((m) => { m.GlobalWorkerOptions.workerSrc = "/assets/vendor/pdfjs/pdf.worker.min.mjs"; return m; }));

  // ---- файлы ----
  async function add(list) {
    for (const f of list) {
      const k = kind(f);
      const it = { id: ++uid, file: f, kind: k, name: f.name, size: f.size, info: "", error: "" };
      if (k === "other") it.error = fmt(S.e_type, { f: f.name });
      st.files.push(it);
      describe(it);
    }
    if (!st.action || !actions().some((a) => a.id === st.action)) st.action = actions()[0]?.id || null;
    render();
  }
  async function describe(it) {
    try {
      if (it.kind === "pdf") {
        const { PDFDocument } = await pdfLib();
        const d = await PDFDocument.load(await it.file.arrayBuffer(), { ignoreEncryption: false });
        it.pages = d.getPageCount(); it.info = fmt(S.pages_n, { n: it.pages });
      } else if (it.kind === "img") {
        const b = await createImageBitmap(it.file); it.w = b.width; it.h = b.height; it.info = `${b.width}×${b.height}`; b.close && b.close();
      }
    } catch { it.error = it.kind === "pdf" ? fmt(S.e_pdf, { f: it.name }) : fmt(S.e_img, { f: it.name }); }
    render();
  }

  // ---- действия по составу файлов ----
  function actions() {
    const pdf = st.files.filter((x) => x.kind === "pdf" && !x.error).length, img = st.files.filter((x) => x.kind === "img" && !x.error).length;
    const a = [];
    if (pdf >= 2) a.push({ id: "merge", t: S.a_merge });
    if (pdf >= 1) a.push({ id: "pdf2img", t: S.a_pdf2img }, { id: "split", t: S.a_split }, { id: "rotate", t: S.a_rotate }, { id: "pdf2txt", t: S.a_pdf2txt });
    if (img >= 1) a.push({ id: "img2pdf", t: S.a_img2pdf }, { id: "jpg", t: S.a_jpg }, { id: "png", t: S.a_png }, { id: "webp", t: S.a_webp });
    const pref = (window.__C.prefer || []);
    return a.sort((x, y) => (pref.indexOf(x.id) < 0 ? 99 : pref.indexOf(x.id)) - (pref.indexOf(y.id) < 0 ? 99 : pref.indexOf(y.id)));
  }
  const OPTS = {
    split: ["pages", "each"], rotate: ["pages", "angle"], pdf2img: ["pages", "imgfmt", "scale"], pdf2txt: ["pages"],
    img2pdf: ["page"], jpg: ["quality", "maxside"], png: ["maxside"], webp: ["quality", "maxside"], merge: [],
  };

  function parseRange(s, n) {
    if (!s.trim()) return [...Array(n).keys()];
    const r = [];
    for (const part of s.split(",")) {
      const m = part.trim().match(/^(\d+)(?:\s*[-–]\s*(\d+))?$/);
      if (!m) throw new Error(fmt(S.e_badrange, { r: part.trim() }));
      const a = +m[1], b = m[2] ? +m[2] : a;
      if (a < 1 || b < a || b > n) throw new Error(fmt(S.e_range, { n, r: part.trim() }));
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
    const out = (name, blob) => st.results.push({ name, blob, url: URL.createObjectURL(blob) });
    try {
      if (act === "merge") {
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
          const it = list[i], bmp = await createImageBitmap(it.file), c = document.createElement("canvas"); c.width = bmp.width; c.height = bmp.height;
          const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(bmp, 0, 0); bmp.close && bmp.close();
          const jpg = await doc.embedJpg(await (await canvasBlob(c, "image/jpeg", 0.92)).arrayBuffer());
          if (a4) { const W = 595.28, H = 841.89, m = 28, s = Math.min((W - 2 * m) / jpg.width, (H - 2 * m) / jpg.height); const p = doc.addPage([W, H]); p.drawImage(jpg, { x: (W - jpg.width * s) / 2, y: (H - jpg.height * s) / 2, width: jpg.width * s, height: jpg.height * s }); }
          else { const s = 72 / 96, p = doc.addPage([jpg.width * s, jpg.height * s]); p.drawImage(jpg, { x: 0, y: 0, width: jpg.width * s, height: jpg.height * s }); }
          c.width = c.height = 0; prog(i + 1, list.length);
        }
        if (!st.cancel) out("images.pdf", blobOf(await doc.save(), "application/pdf"));
      } else {
        const type = { jpg: "image/jpeg", png: "image/png", webp: "image/webp" }[act], q = opt("quality") ? +opt("quality").value / 100 : 0.92, max = +(opt("maxside")?.value || 0);
        const list = good.filter((x) => x.kind === "img");
        for (let i = 0; i < list.length; i++) {
          if (st.cancel) break;
          const it = list[i], bmp = await createImageBitmap(it.file); let w = bmp.width, h = bmp.height;
          if (max && Math.max(w, h) > max) { const s = max / Math.max(w, h); w = Math.round(w * s); h = Math.round(h * s); }
          const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d"); g.imageSmoothingQuality = "high";
          if (type === "image/jpeg") { g.fillStyle = "#fff"; g.fillRect(0, 0, w, h); }
          g.drawImage(bmp, 0, 0, w, h); bmp.close && bmp.close();
          out(`${base(it.name)}.${act}`, await canvasBlob(c, type, q)); c.width = c.height = 0; prog(i + 1, list.length);
        }
      }
      say(st.cancel ? S.cancelled : fmt(S.done_n, { n: st.results.length }), st.cancel ? "" : "ok");
    } catch (e) {
      say(e && e.message && /диапазон|range|аралық|Страницы|Pages|Беттер/i.test(e.message) ? e.message : fmt(S.e_pdf, { f: "" }).replace("«»", "").replace("“”", ""), "err");
    }
    st.busy = false; prog(0, 0); render();
    if (st.results.length) $("#c-results").scrollIntoView({ behavior: "smooth", block: "nearest" });
  }
  function prog(n, t) { const p = $("#c-prog"); p.hidden = !t; p.value = t ? n / t : 0; }
  const say = (m, cls) => { const el = $("#c-live"); el.textContent = m; el.className = "c-live " + (cls || ""); };
  function save(blob, name) { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }

  // ---- отрисовка ----
  function render() {
    const has = st.files.length > 0;
    document.body.classList.toggle("c-has", has);
    const ul = $("#c-files"); ul.textContent = "";
    st.files.forEach((it, i) => {
      const li = document.createElement("li"); li.className = "c-file" + (it.error ? " bad" : "");
      li.innerHTML = `<span class="c-badge"></span><span class="c-fname"></span><span class="c-fmeta"></span><span class="c-fbtns"><button type="button" data-up aria-label="↑">↑</button><button type="button" data-down aria-label="↓">↓</button><button type="button" data-rm aria-label="×">×</button></span>`;
      $(".c-badge", li).textContent = it.kind === "pdf" ? "PDF" : ext(it.file); $(".c-badge", li).dataset.k = it.kind;
      $(".c-fname", li).textContent = it.name; $(".c-fmeta", li).textContent = it.error || [size(it.size), it.info].filter(Boolean).join(" · ");
      $("[data-up]", li).disabled = i === 0; $("[data-down]", li).disabled = i === st.files.length - 1;
      $("[data-up]", li).onclick = () => { [st.files[i - 1], st.files[i]] = [st.files[i], st.files[i - 1]]; render(); };
      $("[data-down]", li).onclick = () => { [st.files[i + 1], st.files[i]] = [st.files[i], st.files[i + 1]]; render(); };
      $("[data-rm]", li).onclick = () => { st.files.splice(i, 1); if (!actions().some((a) => a.id === st.action)) st.action = actions()[0]?.id || null; render(); };
      ul.append(li);
    });
    const acts = actions(), box = $("#c-actions"); box.textContent = "";
    $("#c-noact").hidden = acts.length > 0;
    for (const a of acts) {
      const b = document.createElement("button"); b.type = "button"; b.className = "c-act"; b.dataset.act = a.id; b.textContent = a.t; b.setAttribute("aria-pressed", String(a.id === st.action));
      b.onclick = () => { st.action = a.id; render(); }; box.append(b);
    }
    const need = OPTS[st.action] || [];
    $$(".c-opt").forEach((el) => (el.hidden = !need.includes(el.dataset.opt)));
    $("#c-opts").hidden = !st.action;
    $("#c-run").disabled = st.busy || !st.action; $("#c-cancel").hidden = !st.busy;
    const rs = $("#c-reslist"); rs.textContent = "";
    for (const r of st.results) {
      const li = document.createElement("li"); li.innerHTML = `<span class="c-fname"></span><span class="c-fmeta"></span><button type="button" class="c-dl"></button>`;
      $(".c-fname", li).textContent = r.name; $(".c-fmeta", li).textContent = size(r.blob.size); $(".c-dl", li).textContent = S.download; $(".c-dl", li).onclick = () => save(r.blob, r.name);
      rs.append(li);
    }
    $("#c-results").hidden = !st.results.length;
    $("#c-zip").hidden = st.results.length < 2;
  }

  function init() {
    const tray = $("#c-tray"), input = $("#c-input");
    input.addEventListener("change", () => { add([...input.files]); input.value = ""; });
    ["dragenter", "dragover"].forEach((e) => document.addEventListener(e, (ev) => { if ([...(ev.dataTransfer?.types || [])].includes("Files")) { ev.preventDefault(); tray.classList.add("over"); } }));
    ["dragleave", "drop"].forEach((e) => document.addEventListener(e, (ev) => { if (e === "dragleave" && ev.relatedTarget) return; tray.classList.remove("over"); }));
    document.addEventListener("drop", (ev) => { if (ev.dataTransfer?.files?.length) { ev.preventDefault(); add([...ev.dataTransfer.files]); } });
    window.addEventListener("paste", (ev) => { const f = [...(ev.clipboardData?.files || [])]; if (f.length) add(f); });
    $("#c-run").onclick = run;
    $("#c-cancel").onclick = () => { st.cancel = true; };
    $("#c-clear").onclick = () => { st.files = []; st.results.forEach((r) => URL.revokeObjectURL(r.url)); st.results = []; st.action = null; render(); say(""); };
    $("#c-zip").onclick = async () => { const JSZip = await zipLib(); const z = new JSZip(); const seen = {}; for (const r of st.results) { let n = r.name; if (seen[n]) n = base(n) + "-" + ++seen[n] + "." + n.split(".").pop(); else seen[n] = 1; z.file(n, r.blob); } save(await z.generateAsync({ type: "blob" }), "disserio-convert.zip"); };
    $("#o-quality") && ($("#o-quality").oninput = (e) => ($("#o-qv").value = e.target.value));
    $$("[data-quick]").forEach((b) => b.addEventListener("click", () => { window.__C.prefer = [b.dataset.quick, ...(window.__C.prefer || [])]; input.click(); }));
    render();
  }
  window.__convert = { st, actions, parseRange, add };
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", init) : init();
})();
