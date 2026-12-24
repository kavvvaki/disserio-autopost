(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var D = window.CUTOUT_I18N, L = D[document.documentElement.lang] || D.en, T = function (k, a) { var s = L[k] || D.en[k] || k; return a ? s.replace(/\{(\w+)\}/g, function (_, n) { return a[n]; }) : s; };
  var FREE_PER_DAY = 5, PACKS = [10, 50, 100, 1000, 10000], MAXSIDE = 4096, MODELS = { hd: { url: "/assets/cutout/isnet.onnx", parts: 5, size: 90628816, S: 1024, mean: [0.5, 0.5, 0.5], sd: [1, 1, 1] }, fast: { url: "/assets/cutout/u2netp.onnx", S: 320, mean: [0.485, 0.456, 0.406], sd: [0.229, 0.224, 0.225] } };
  var IMG_RE = /\.(jpe?g|png|webp|avif|gif|bmp)$/i;
  var st = { items: [], cur: null, sessions: {}, busy: false, cancel: false, bg: "transparent", compare: true };
  var ui = { drop: $("#drop"), file: $("#file"), studio: $("#studio"), sheet: $("#sheet"), view: $("#view"), status: $("#status"), prog: $("#prog i"), live: $("#live") };

  // ---------- лимит бесплатных фото на устройстве ----------
  function today() { return new Date().toISOString().slice(0, 10); }
  function used() { try { var o = JSON.parse(localStorage.getItem("cutout_free") || "{}"); return o.d === today() ? o.n : 0; } catch (e) { return 0; } }
  function addUsed(n) { try { localStorage.setItem("cutout_free", JSON.stringify({ d: today(), n: used() + n })); } catch (e) {} showQuota(); }
  function left() { return Math.max(0, FREE_PER_DAY - used()); }
  function showQuota() { $("#quota").textContent = T("quota", { n: left(), m: FREE_PER_DAY }); }

  // ---------- вспомогательное ----------
  function say(t) { ui.status.textContent = t; ui.live.textContent = t; }
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function cv(w, h) { var c = document.createElement("canvas"); c.width = w; c.height = h; return c; }
  function download(blob, name) { var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 4000); }
  function baseName(n) { return n.replace(/\.[^.]+$/, "").replace(/[^\w.\-]+/g, "_").slice(0, 80) || "image"; }

  // ---------- ввод: файлы и ZIP ----------
  async function addFiles(list) {
    var files = Array.prototype.slice.call(list), n0 = st.items.length, skipped = 0;
    for (var i = 0; i < files.length; i++) {
      var f = files[i];
      if (/\.zip$/i.test(f.name) || f.type === "application/zip" || f.type === "application/x-zip-compressed") {
        say(T("unzip", { n: f.name }));
        try {
          var z = await JSZip.loadAsync(f);
          var names = Object.keys(z.files).filter(function (k) { return !z.files[k].dir && IMG_RE.test(k) && !/(^|\/)(__MACOSX|\.)/.test(k); });
          for (var j = 0; j < names.length; j++) { var b = await z.files[names[j]].async("blob"); pushItem(new File([b], names[j].split("/").pop(), { type: mime(names[j]) })); }
          if (!names.length) skipped++;
        } catch (e) { skipped++; }
      } else if (IMG_RE.test(f.name) || /^image\//.test(f.type)) pushItem(f); else skipped++;
    }
    if (skipped) say(T("skipped", { n: skipped }));
    if (st.items.length > n0) { ui.studio.classList.add("on"); if (st.cur == null) select(0); renderSheet(); if (!skipped) say(T("added", { n: st.items.length - n0 })); ui.studio.scrollIntoView({ behavior: "smooth", block: "start" }); }
  }
  function mime(n) { var e = (n.match(/\.(\w+)$/) || [])[1]; e = (e || "").toLowerCase(); return e === "jpg" ? "image/jpeg" : "image/" + e; }
  function pushItem(f) { st.items.push({ file: f, name: f.name, state: "new", bmp: null, w: 0, h: 0, raw: null, mask: null, edited: false, thumb: null, err: "" }); }

  // ---------- модель ----------
  (function () { var m = document.getElementById("model"); if (m && (/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent) || (navigator.deviceMemory && navigator.deviceMemory < 4))) m.value = "fast"; })();
  function curModel() { var e = $("#model"); return e && MODELS[e.value] ? e.value : "fast"; }
  // Большая модель лежит частями (предел Cloudflare — 25 МиБ на файл): isnet.onnx.part0, part1…
  async function loadModel(m) {
    var urls = m.parts ? Array.from({ length: m.parts }, function (_, i) { return m.url + ".part" + i; }) : [m.url];
    var bufs = await Promise.all(urls.map(async function (u) { var r = await fetch(u); if (!r.ok) throw new Error("model " + r.status); return r.arrayBuffer(); }));
    if (bufs.length === 1) return bufs[0];
    var n = bufs.reduce(function (a, b) { return a + b.byteLength; }, 0); if (n !== m.size) throw new Error("model size " + n);
    var out = new Uint8Array(n), at = 0; bufs.forEach(function (b) { out.set(new Uint8Array(b), at); at += b.byteLength; });
    return out.buffer;
  }
  async function getSession(key) {
    if (st.sessions[key]) return st.sessions[key];
    say(T(key === "hd" ? "modelhd" : "model"));
    ort.env.wasm.wasmPaths = "/assets/cutout/lib/"; ort.env.wasm.numThreads = (self.crossOriginIsolated ? Math.min(4, navigator.hardwareConcurrency || 2) : 1); ort.env.wasm.proxy = false;
    var buf = await loadModel(MODELS[key]);
    st.sessions[key] = await ort.InferenceSession.create(buf, { executionProviders: ["wasm"], graphOptimizationLevel: "all" });
    return st.sessions[key];
  }
  async function decode(it) {
    if (it.bmp) return;
    var b = await createImageBitmap(it.file, { imageOrientation: "from-image" });
    var s = Math.min(1, MAXSIDE / Math.max(b.width, b.height));
    if (s < 1) { var c = cv(Math.round(b.width * s), Math.round(b.height * s)); c.getContext("2d").drawImage(b, 0, 0, c.width, c.height); b.close(); it.bmp = c; }
    else { var c2 = cv(b.width, b.height); c2.getContext("2d").drawImage(b, 0, 0); b.close(); it.bmp = c2; }
    it.w = it.bmp.width; it.h = it.bmp.height;
  }
  async function infer(it) {
    var key = curModel(), sess;
    try { sess = await getSession(key); }
    catch (e) { if (key === "hd") { $("#model").value = "fast"; say(T("hdfail")); key = "fast"; sess = await getSession(key); } else throw e; }
    var M = MODELS[key], S = M.S, c = cv(S, S), g = c.getContext("2d", { willReadFrequently: true });
    g.imageSmoothingQuality = "high"; g.drawImage(it.bmp, 0, 0, S, S);
    var d = g.getImageData(0, 0, S, S).data, a = new Float32Array(3 * S * S), P = S * S;
    var mx = 1; for (var i = 0; i < P; i++) { var v = Math.max(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]); if (v > mx) mx = v; }
    for (var k = 0; k < P; k++) for (var ch = 0; ch < 3; ch++) a[ch * P + k] = (d[k * 4 + ch] / mx - M.mean[ch]) / M.sd[ch];
    var out = await sess.run((function () { var o = {}; o[sess.inputNames[0]] = new ort.Tensor("float32", a, [1, 3, S, S]); return o; })());
    var m = out[sess.outputNames[0]].data, lo = Infinity, hi = -Infinity;
    for (var q = 0; q < P; q++) { if (m[q] < lo) lo = m[q]; if (m[q] > hi) hi = m[q]; }
    var mc = cv(S, S), mg = mc.getContext("2d"), im = mg.createImageData(S, S), r = hi - lo || 1;
    for (var p = 0; p < P; p++) { var u = Math.round(255 * (m[p] - lo) / r); im.data[p * 4] = im.data[p * 4 + 1] = im.data[p * 4 + 2] = 255; im.data[p * 4 + 3] = u; }
    mg.putImageData(im, 0, 0); it.raw = mc;
  }

  // ---------- маска и композиция ----------
  function opts() {
    return { th: +$("#th").value, soft: +$("#soft").value, shrink: +$("#shr").value, bg: st.bg, color: $("#color").value, shadow: $("#shadow").checked, crop: $("#crop").checked, pad: +$("#pad").value,
      sq: $("#sq").checked, fmt: $("#fmt").value, q: +$("#q").value / 100, size: +$("#size").value };
  }
  // полноразмерная альфа: растянутая сырая маска + кривая порога/мягкости, без правок кистью
  function buildMask(it) {
    var o = opts(), W = it.w, H = it.h, m = cv(W, H), g = m.getContext("2d", { willReadFrequently: true });
    g.imageSmoothingQuality = "high"; g.drawImage(it.raw, 0, 0, W, H);
    var im = g.getImageData(0, 0, W, H), d = im.data, t = o.th / 100, sf = Math.max(0.01, o.soft / 100) / 2, lo = t - sf, hi = t + sf, shr = o.shrink / 100;
    for (var i = 3; i < d.length; i += 4) {
      var v = d[i] / 255 - shr * 0.25, x = (v - lo) / (hi - lo); x = x < 0 ? 0 : x > 1 ? 1 : x; x = x * x * (3 - 2 * x);
      d[i - 3] = d[i - 2] = d[i - 1] = 255; d[i] = Math.round(x * 255);
    }
    g.putImageData(im, 0, 0); it.mask = m; it.edited = false;
  }
  function bbox(m) { var W = m.width, H = m.height, d = m.getContext("2d").getImageData(0, 0, W, H).data, x0 = W, y0 = H, x1 = -1, y1 = -1; for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3] > 20) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } return x1 < 0 ? { x: 0, y: 0, w: W, h: H } : { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 }; }
  function cutoutCanvas(it) { // исходник с альфой
    var c = cv(it.w, it.h), g = c.getContext("2d"); g.drawImage(it.bmp, 0, 0); g.globalCompositeOperation = "destination-in"; g.drawImage(it.mask, 0, 0); return c;
  }
  function compose(it, o, maxSide) {
    var cut = cutoutCanvas(it), box = o.crop ? bbox(it.mask) : { x: 0, y: 0, w: it.w, h: it.h };
    var pad = Math.round(Math.max(box.w, box.h) * o.pad / 100), cw = box.w + pad * 2, ch = box.h + pad * 2;
    if (o.sq) { var s = Math.max(cw, ch); cw = ch = s; }
    var sc = 1; if (o.size > 0) sc = o.size / Math.max(cw, ch); if (maxSide) sc = Math.min(sc || 1, maxSide / Math.max(cw, ch)); if (!o.size && !maxSide) sc = 1;
    var W = Math.max(1, Math.round(cw * sc)), H = Math.max(1, Math.round(ch * sc)), out = cv(W, H), g = out.getContext("2d");
    var needBg = o.fmt === "jpg" || o.bg !== "transparent";
    if (needBg) { g.fillStyle = o.bg === "black" ? "#000" : o.bg === "color" ? o.color : "#fff"; g.fillRect(0, 0, W, H); }
    var dx = (cw - box.w) / 2 * sc, dy = (ch - box.h) / 2 * sc;
    if (o.shadow) { g.save(); g.shadowColor = "rgba(0,0,0,.35)"; g.shadowBlur = Math.max(6, W * 0.02); g.shadowOffsetY = Math.max(4, H * 0.012); g.drawImage(cut, box.x, box.y, box.w, box.h, dx, dy, box.w * sc, box.h * sc); g.restore(); }
    g.drawImage(cut, box.x, box.y, box.w, box.h, dx, dy, box.w * sc, box.h * sc);
    return out;
  }
  function toBlob(c, o) { var type = o.fmt === "png" ? "image/png" : o.fmt === "webp" ? "image/webp" : "image/jpeg"; return new Promise(function (r) { c.toBlob(r, type, o.q); }); }

  // ---------- обработка ----------
  async function processItem(it) {
    it.state = "work"; it.err = ""; renderSheet();
    try { await decode(it); await infer(it); buildMask(it); it.state = "done"; makeThumb(it); }
    catch (e) { it.state = "err"; it.err = (e && e.message) || String(e); }
    renderSheet();
  }
  function makeThumb(it) { var o = opts(), c = compose(it, Object.assign({}, o, { fmt: "png", size: 0, crop: true, sq: true }), 220); it.thumb = c; }
  async function runAll() {
    if (st.busy) return; var todo = st.items.filter(function (i) { return i.state === "new" || i.state === "err"; });
    if (!todo.length) return say(T("nothing"));
    var allow = left();
    if (todo.length > allow) { if (allow === 0) { openPaywall(todo.length); return; } todo = todo.slice(0, allow); openPaywall(st.items.filter(function (i) { return i.state === "new"; }).length - allow, true); }
    st.busy = true; st.cancel = false; $("#run").disabled = true; $("#stop").classList.remove("hide"); var n = 0;
    for (var i = 0; i < todo.length; i++) {
      if (st.cancel) break; say(T("work", { i: i + 1, n: todo.length })); ui.prog.style.width = (100 * i / todo.length) + "%";
      await processItem(todo[i]); if (todo[i].state === "done") { n++; addUsed(1); if (st.cur === st.items.indexOf(todo[i]) || st.cur == null) select(st.items.indexOf(todo[i])); }
    }
    ui.prog.style.width = "100%"; st.busy = false; $("#run").disabled = false; $("#stop").classList.add("hide"); say(T("finished", { n: n })); setTimeout(function () { ui.prog.style.width = "0"; }, 1500);
    updateButtons();
  }

  // ---------- просмотр, сравнение, кисть ----------
  function select(i) { st.cur = i; renderSheet(); draw(); updateButtons(); }
  function draw() {
    ui.view.innerHTML = ""; var it = st.items[st.cur]; if (!it) return;
    ui.view.classList.remove("edit");
    if (it.state !== "done") { var c0 = cv(1, 1); if (it.bmp) { c0 = it.bmp; } else { var im = new Image(); im.alt = it.name; im.src = URL.createObjectURL(it.file); im.style.maxWidth = "100%"; im.style.maxHeight = "100%"; ui.view.appendChild(im); return; } var cc = cv(c0.width, c0.height); cc.getContext("2d").drawImage(c0, 0, 0); ui.view.appendChild(cc); return; }
    var o = opts(), res = compose(it, o, 1600); res.setAttribute("role", "img"); res.setAttribute("aria-label", it.name); ui.view.appendChild(res);
    if (st.compare) {
      var orig = cv(res.width, res.height), g = orig.getContext("2d"), bx = o.crop ? bbox(it.mask) : { x: 0, y: 0, w: it.w, h: it.h };
      var pad = Math.round(Math.max(bx.w, bx.h) * o.pad / 100), cw = bx.w + pad * 2, ch = bx.h + pad * 2; if (o.sq) cw = ch = Math.max(cw, ch);
      var sc = res.width / cw;
      g.fillStyle = "#808080"; g.fillRect(0, 0, orig.width, orig.height);
      g.drawImage(it.bmp, bx.x, bx.y, bx.w, bx.h, (cw - bx.w) / 2 * sc, (ch - bx.h) / 2 * sc, bx.w * sc, bx.h * sc);
      orig.className = "orig"; ui.view.appendChild(orig);
      var dv = el("div", "divider"); ui.view.appendChild(dv); var move = function (x) { var r = ui.view.getBoundingClientRect(), p = Math.min(1, Math.max(0, (x - r.left) / r.width)); orig.style.clipPath = "inset(0 " + (100 - p * 100) + "% 0 0)"; dv.style.left = (p * 100) + "%"; };
      ui.view.onpointermove = function (e) { if (e.buttons || e.pointerType === "mouse") move(e.clientX); }; ui.view.onpointerdown = function (e) { move(e.clientX); };
    } else { ui.view.onpointermove = ui.view.onpointerdown = null; }
  }
  // кисть работает на полноразмерной маске выбранного фото; предпросмотр — уменьшенный холст
  var brush = { on: false, mode: "erase", size: 40 };
  function enterEdit() {
    var it = st.items[st.cur]; if (!it || it.state !== "done") return; brush.on = true; ui.view.innerHTML = ""; ui.view.classList.add("edit");
    var S = Math.min(1, 1100 / Math.max(it.w, it.h)), vw = Math.round(it.w * S), vh = Math.round(it.h * S), c = cv(vw, vh), g = c.getContext("2d"); ui.view.appendChild(c); $("#edit").classList.remove("hide");
    function paintView() { g.clearRect(0, 0, vw, vh); var tmp = cv(vw, vh), tg = tmp.getContext("2d"); tg.drawImage(it.bmp, 0, 0, vw, vh); tg.globalCompositeOperation = "destination-in"; tg.drawImage(it.mask, 0, 0, vw, vh); g.globalAlpha = 0.28; g.drawImage(it.bmp, 0, 0, vw, vh); g.globalAlpha = 1; g.drawImage(tmp, 0, 0); }
    paintView(); var down = false, last = null;
    function stroke(e) { var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * it.w, y = (e.clientY - r.top) / r.height * it.h, mg = it.mask.getContext("2d"), rad = brush.size / 2 * (it.w / r.width);
      mg.save(); if (brush.mode === "erase") { mg.globalCompositeOperation = "destination-out"; } else { mg.globalCompositeOperation = "source-over"; }
      mg.fillStyle = "#fff"; mg.strokeStyle = "#fff"; mg.lineCap = "round"; mg.lineWidth = rad * 2; mg.beginPath(); if (last) { mg.moveTo(last.x, last.y); mg.lineTo(x, y); mg.stroke(); } mg.arc(x, y, rad, 0, 6.3); mg.fill(); mg.restore(); last = { x: x, y: y }; it.edited = true; paintView(); }
    c.onpointerdown = function (e) { down = true; last = null; c.setPointerCapture(e.pointerId); stroke(e); }; c.onpointermove = function (e) { if (down) stroke(e); }; c.onpointerup = function () { down = false; last = null; };
  }
  function exitEdit() { brush.on = false; $("#edit").classList.add("hide"); var it = st.items[st.cur]; if (it) makeThumb(it); renderSheet(); draw(); }

  // ---------- список ----------
  function renderSheet() {
    ui.sheet.innerHTML = "";
    st.items.forEach(function (it, i) {
      var b = el("button", "card" + (it.state === "err" ? " err" : "")); b.type = "button"; b.setAttribute("aria-label", it.name); if (i === st.cur) b.setAttribute("aria-current", "true");
      if (it.thumb) b.appendChild(it.thumb); else { var im = new Image(); im.alt = ""; im.loading = "lazy"; im.src = URL.createObjectURL(it.file); b.appendChild(im); }
      b.appendChild(el("span", "st", it.state === "done" ? T("s_done") : it.state === "work" ? T("s_work") : it.state === "err" ? T("s_err") : T("s_new")));
      var x = el("button", "x", "×"); x.type = "button"; x.setAttribute("aria-label", T("remove")); x.onclick = function (e) { e.stopPropagation(); st.items.splice(i, 1); if (st.cur >= st.items.length) st.cur = st.items.length - 1; if (!st.items.length) { st.cur = null; ui.studio.classList.remove("on"); } renderSheet(); draw(); updateButtons(); };
      b.appendChild(x); b.onclick = function () { if (!brush.on) select(i); }; ui.sheet.appendChild(b);
    });
  }
  function updateButtons() { var done = st.items.filter(function (i) { return i.state === "done"; }).length; $("#dl-one").disabled = !(st.items[st.cur] && st.items[st.cur].state === "done"); $("#dl-zip").disabled = !done; $("#edit-btn").disabled = $("#dl-one").disabled; $("#cnt").textContent = T("cnt", { d: done, n: st.items.length }); }

  // ---------- скачивание ----------
  async function dlOne() { var it = st.items[st.cur], o = opts(); if (!it) return; var c = compose(it, o), b = await toBlob(c, o); download(b, baseName(it.name) + "-cutout." + (o.fmt === "jpg" ? "jpg" : o.fmt)); }
  async function dlZip() {
    var o = opts(), z = new JSZip(), done = st.items.filter(function (i) { return i.state === "done"; }), used = {};
    for (var i = 0; i < done.length; i++) { say(T("zipping", { i: i + 1, n: done.length })); ui.prog.style.width = (100 * i / done.length) + "%"; var c = compose(done[i], o), b = await toBlob(c, o), nm = baseName(done[i].name), k = nm, j = 1; while (used[k]) k = nm + "_" + (++j); used[k] = 1; z.file(k + "." + (o.fmt === "jpg" ? "jpg" : o.fmt), b); await new Promise(function (r) { setTimeout(r, 0); }); }
    var zb = await z.generateAsync({ type: "blob", compression: "STORE" }); ui.prog.style.width = "0"; download(zb, "cutout-" + today() + ".zip"); say(T("zipped", { n: done.length }));
  }

  // ---------- платные пакеты ----------
  function openPaywall(n, partial) {
    $("#pw-text").textContent = partial ? T("pw_part", { n: n }) : T("pw_none", { n: n });
    $("#modal").classList.add("on"); $("#pw-close").focus();
  }
  function packLinks() {
    var box = $("#packs"); PACKS.forEach(function (n) {
      var d = el("div", "pack"), b = el("b", "mono", n.toLocaleString(document.documentElement.lang)); d.appendChild(b); d.appendChild(el("span", null, T("photos")));
      var a = el("a", "btn", T("ask")); a.style.marginTop = "12px"; a.href = "mailto:soavtorapp@gmail.com?subject=" + encodeURIComponent("Cutout: " + n) + "&body=" + encodeURIComponent(T("mailbody", { n: n })); d.appendChild(el("div")); d.appendChild(a); box.appendChild(d);
    });
  }

  // ---------- события ----------
  ui.drop.addEventListener("click", function () { ui.file.click(); });
  ui.drop.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); ui.file.click(); } });
  ["dragenter", "dragover"].forEach(function (n) { document.addEventListener(n, function (e) { e.preventDefault(); ui.drop.classList.add("on"); }); });
  ["dragleave", "drop"].forEach(function (n) { document.addEventListener(n, function (e) { e.preventDefault(); if (n === "drop" || e.target === document.documentElement) ui.drop.classList.remove("on"); }); });
  document.addEventListener("drop", function (e) { if (e.dataTransfer && e.dataTransfer.files.length) addFiles(e.dataTransfer.files); });
  document.addEventListener("paste", function (e) { var f = []; (e.clipboardData && e.clipboardData.files ? Array.prototype.slice.call(e.clipboardData.files) : []).forEach(function (x) { f.push(x); }); if (f.length) addFiles(f); });
  ui.file.addEventListener("change", function () { if (ui.file.files.length) addFiles(ui.file.files); ui.file.value = ""; });
  $("#more").addEventListener("click", function () { ui.file.click(); });
  $("#run").addEventListener("click", runAll); $("#stop").addEventListener("click", function () { st.cancel = true; });
  $("#dl-one").addEventListener("click", dlOne); $("#dl-zip").addEventListener("click", dlZip);
  $("#edit-btn").addEventListener("click", enterEdit); $("#edit-done").addEventListener("click", exitEdit);
  $("#b-erase").addEventListener("click", function () { brush.mode = "erase"; $("#b-erase").setAttribute("aria-pressed", "true"); $("#b-keep").setAttribute("aria-pressed", "false"); });
  $("#b-keep").addEventListener("click", function () { brush.mode = "keep"; $("#b-keep").setAttribute("aria-pressed", "true"); $("#b-erase").setAttribute("aria-pressed", "false"); });
  $("#b-size").addEventListener("input", function (e) { brush.size = +e.target.value; });
  $("#cmp").addEventListener("change", function (e) { st.compare = e.target.checked; draw(); });
  ["th", "soft", "shr"].forEach(function (id) { $("#" + id).addEventListener("input", function () { var it = st.items[st.cur]; if (it && it.state === "done" && !it.edited) { buildMask(it); draw(); } }); $("#" + id).addEventListener("change", function () { st.items.forEach(function (it) { if (it.state === "done" && !it.edited) { buildMask(it); makeThumb(it); } }); renderSheet(); }); });
  ["crop", "pad", "sq", "shadow", "size", "fmt", "color"].forEach(function (id) { $("#" + id).addEventListener("input", function () { draw(); var f = $("#fmt").value; $("#qrow").classList.toggle("hide", f === "png"); }); });
  document.querySelectorAll("#sw button").forEach(function (b) { b.addEventListener("click", function () { st.bg = b.dataset.bg; document.querySelectorAll("#sw button").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); }); $("#color").classList.toggle("hide", st.bg !== "color"); draw(); }); });
  $("#pw-close").addEventListener("click", function () { $("#modal").classList.remove("on"); });
  $("#modal").addEventListener("click", function (e) { if (e.target === $("#modal")) $("#modal").classList.remove("on"); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") $("#modal").classList.remove("on"); });
  $("#theme").addEventListener("click", function () { var r = document.documentElement, n = r.dataset.theme === "light" ? "dark" : "light"; r.dataset.theme = n; try { localStorage.setItem("cutout_theme", n); } catch (e) {} });
  try { var th = localStorage.getItem("cutout_theme"); if (th) document.documentElement.dataset.theme = th; } catch (e) {}
  packLinks(); showQuota(); updateButtons();
  window.__cutout = { st: st, addFiles: addFiles, runAll: runAll };
})();
