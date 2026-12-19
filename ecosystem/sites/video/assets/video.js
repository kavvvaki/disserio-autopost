/* video.disserio.com — интерфейс: редактор субтитров на таймлайне, распознавание речи, запись экрана, обрезка звука.
   Медиа открываются локально (object URL) и никуда не загружаются. */
(function () {
  "use strict";
  const V = window.VideoEngine, C = window.__V || {}, s = C.s || {}, lang = C.lang || "ru";
  const $ = (q, r = document) => r.querySelector(q);
  const esc = (x) => String(x ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const tpl = (k, o) => String(s[k] || "").replace(/\{(\w+)\}/g, (_, x) => o[x]);
  const page = ($("[data-page]") || {}).dataset?.page;
  function download(name, data, type) { const a = document.createElement("a"); a.href = URL.createObjectURL(data instanceof Blob ? data : new Blob([data], { type })); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000); }
  function dropzone(input, zone, cb) {
    input.addEventListener("change", () => input.files[0] && cb(input.files[0]));
    ["dragenter", "dragover"].forEach((t) => zone.addEventListener(t, (e) => { e.preventDefault(); zone.classList.add("is-over"); }));
    ["dragleave", "drop"].forEach((t) => zone.addEventListener(t, () => zone.classList.remove("is-over")));
    zone.addEventListener("drop", (e) => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) cb(f); });
  }
  // передача записи экрана в редактор — через IndexedDB этого сайта
  const idb = {
    open() { return new Promise((res, rej) => { const r = indexedDB.open("disserio-video", 1); r.onupgradeneeded = () => r.result.createObjectStore("h"); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }); },
    async put(k, v) { const db = await this.open(); return new Promise((res) => { const t = db.transaction("h", "readwrite"); t.objectStore("h").put(v, k); t.oncomplete = () => res(); }); },
    async take(k) { const db = await this.open(); return new Promise((res) => { const t = db.transaction("h", "readwrite"), st = t.objectStore("h"), g = st.get(k); g.onsuccess = () => { st.delete(k); res(g.result); }; }); },
  };
  async function decode(file, rate) {
    const buf = await file.arrayBuffer();
    const Ctx = window.AudioContext || window.webkitAudioContext;
    let ctx; try { ctx = rate ? new Ctx({ sampleRate: rate }) : new Ctx(); } catch { ctx = new Ctx(); }
    try { return await ctx.decodeAudioData(buf); } finally { ctx.close && ctx.close(); }
  }

  // =================== редактор субтитров ===================
  if (page === "sub") {
    const KEY = "disserio-subs-v1";
    let cues = []; try { cues = JSON.parse(localStorage.getItem(KEY)) || []; } catch { /* */ }
    let pps = 60, dur = 0, mono = null, gain = 1, rate = 16000, name = "subtitles", sel = -1, worker = null;
    const vid = $("#v-video"), track = $("#v-track"), inner = $("#v-inner"), cv = $("#v-wave"), cueBox = $("#v-cues"), head = $("#v-head"), list = $("#v-list");
    const save = () => { try { localStorage.setItem(KEY, JSON.stringify(cues)); } catch { /* */ } };
    const total = () => Math.max(dur, cues.length ? cues[cues.length - 1].end + 2 : 0, 10);
    const sort = () => { const cur = cues[sel]; cues.sort((a, b) => a.start - b.start); sel = cur ? cues.indexOf(cur) : -1; };

    function drawWave() {
      const w = track.clientWidth, h = cv.height, dpr = devicePixelRatio || 1;
      cv.width = Math.round(w * dpr); cv.height = Math.round(88 * dpr); cv.style.width = w + "px"; cv.style.left = track.scrollLeft + "px";
      const g = cv.getContext("2d"); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, 88);
      const cs = getComputedStyle(track), fg = cs.getPropertyValue("--wave").trim() || "#888", tick = cs.getPropertyValue("--tick").trim() || "#999";
      const t0 = track.scrollLeft / pps;
      // шкала
      g.fillStyle = tick; g.font = "10px " + (cs.getPropertyValue("--mono") || "monospace");
      const step = pps >= 120 ? 1 : pps >= 40 ? 5 : pps >= 15 ? 10 : 30;
      for (let t = Math.floor(t0 / step) * step; t < t0 + w / pps; t += step) { const x = (t - t0) * pps; g.fillRect(x, 0, 1, 6); g.fillText(V.short(t).replace(/\.\d+$/, ""), x + 3, 10); }
      if (!mono) return;
      g.fillStyle = fg; const mid = 50, amp = 34 * gain;
      for (let x = 0; x < w; x++) {
        const a = Math.floor((t0 + x / pps) * rate), b = Math.min(mono.length, Math.floor((t0 + (x + 1) / pps) * rate));
        if (a >= mono.length) break;
        let mn = 0, mx = 0; const st = Math.max(1, Math.floor((b - a) / 400));
        for (let j = a; j < b; j += st) { const v = mono[j]; if (v < mn) mn = v; if (v > mx) mx = v; }
        g.fillRect(x, mid - mx * amp, 1, Math.max(1, (mx - mn) * amp));
      }
    }
    function layout() { inner.style.width = Math.ceil(total() * pps) + "px"; drawWave(); drawCues(); moveHead(); }
    function drawCues() {
      cueBox.innerHTML = cues.map((c, i) => `<div class="v-cue${i === sel ? " is-on" : ""}" data-i="${i}" style="left:${c.start * pps}px;width:${Math.max(4, (c.end - c.start) * pps)}px"><i data-h="l"></i><span>${esc(c.text.replace(/\n/g, " ")) || "…"}</span><i data-h="r"></i></div>`).join("");
    }
    function moveHead() {
      const t = vid.currentTime || 0; head.style.left = t * pps + "px";
      $("#v-tc").textContent = `${V.short(t)} / ${V.short(dur)}`;
      const c = cues.find((x) => t >= x.start && t < x.end); $("#v-cap").textContent = c ? c.text : ""; $("#v-cap").hidden = !c;
      const ai = c ? cues.indexOf(c) : -1;
      list.querySelectorAll(".is-play").forEach((x) => x.classList.remove("is-play"));
      if (ai >= 0) { const li = list.children[ai]; if (li) { li.classList.add("is-play"); if (!vid.paused && !li.contains(document.activeElement)) li.scrollIntoView({ block: "nearest" }); } }
      if (!vid.paused) { const x = t * pps - track.scrollLeft; if (x < 0 || x > track.clientWidth - 40) track.scrollLeft = t * pps - 60; }
    }
    function renderList() {
      $("#v-empty").hidden = cues.length > 0;
      list.innerHTML = cues.map((c, i) => `<li data-i="${i}" class="${i === sel ? "is-on" : ""}"><div class="v-lh"><b>${i + 1}</b><input aria-label="start" data-k="start" value="${V.short(c.start)}" spellcheck="false"><span>→</span><input aria-label="end" data-k="end" value="${V.short(c.end)}" spellcheck="false">
<span class="v-la"><button type="button" class="v-ic" data-a="seek" title="▶">▶</button><button type="button" class="v-ic" data-a="split" title="${esc(s.split)}">⫽</button><button type="button" class="v-ic" data-a="merge" title="${esc(s.merge)}">⇣</button><button type="button" class="v-ic" data-a="del" title="${esc(s.del_)}">✕</button></span></div>
<textarea data-k="text" rows="2" aria-label="${i + 1}">${esc(c.text)}</textarea></li>`).join("");
      lint();
    }
    function lint() {
      const is = V.lint(cues); $("#v-icount").textContent = is.length;
      $("#v-ilist").innerHTML = is.length ? is.slice(0, 200).map((x) => `<li><button type="button" data-i="${x.i}">#${x.i + 1}</button> ${esc(tpl("i_" + x.k, { v: x.v }))}</li>`).join("") : `<li>${esc(s.ok_all)}</li>`;
      list.querySelectorAll("li").forEach((li) => li.classList.toggle("has-issue", is.some((x) => x.i === +li.dataset.i)));
    }
    function all() { sort(); save(); renderList(); layout(); }
    function select(i, seek) { sel = i; list.querySelectorAll("li").forEach((li) => li.classList.toggle("is-on", +li.dataset.i === i)); cueBox.querySelectorAll(".v-cue").forEach((d) => d.classList.toggle("is-on", +d.dataset.i === i)); if (seek && cues[i] && dur) vid.currentTime = cues[i].start + 0.001; }

    list.addEventListener("input", (e) => {
      const li = e.target.closest("li"); if (!li) return; const i = +li.dataset.i, k = e.target.dataset.k;
      if (k === "text") { cues[i].text = e.target.value; save(); drawCues(); lint(); moveHead(); }
    });
    list.addEventListener("change", (e) => {
      const li = e.target.closest("li"); if (!li) return; const i = +li.dataset.i, k = e.target.dataset.k;
      if (k === "start" || k === "end") { const t = V.parseTime(e.target.value); if (isFinite(t)) { cues[i][k] = t; if (cues[i].end < cues[i].start) cues[i].end = cues[i].start; } all(); }
    });
    list.addEventListener("focusin", (e) => { const li = e.target.closest("li"); if (li && +li.dataset.i !== sel) select(+li.dataset.i, false); });
    list.addEventListener("click", (e) => {
      const b = e.target.closest("[data-a]"); if (!b) return; const i = +b.closest("li").dataset.i, t = vid.currentTime || 0;
      if (b.dataset.a === "seek") { select(i, true); if (dur) vid.play(); }
      if (b.dataset.a === "split") { const at = t > cues[i].start && t < cues[i].end ? t : (cues[i].start + cues[i].end) / 2; cues = V.split(cues, i, at); all(); }
      if (b.dataset.a === "merge") { cues = V.merge(cues, i); all(); }
      if (b.dataset.a === "del") { cues.splice(i, 1); sel = -1; all(); }
    });
    $("#v-ilist").addEventListener("click", (e) => { const b = e.target.closest("[data-i]"); if (b) { select(+b.dataset.i, true); list.children[+b.dataset.i]?.querySelector("textarea")?.focus(); } });
    $("#v-add").onclick = () => {
      const t = vid.currentTime || 0, next = cues.find((c) => c.start > t); const c = { start: t, end: Math.min(t + 2, next ? next.start : t + 2, dur || t + 2), text: "" };
      if (c.end - c.start < 0.3) c.end = c.start + 0.3; cues.push(c); sort(); sel = cues.indexOf(c); all(); list.children[sel]?.querySelector("textarea")?.focus();
    };

    // перетаскивание реплик по дорожке и края — изменение длительности
    let drag = null;
    cueBox.addEventListener("pointerdown", (e) => {
      const d = e.target.closest(".v-cue"); if (!d) return; e.preventDefault(); const i = +d.dataset.i;
      drag = { i, mode: e.target.dataset.h || "move", x: e.clientX, s: cues[i].start, e: cues[i].end, moved: false }; d.setPointerCapture(e.pointerId); select(i, false);
    });
    cueBox.addEventListener("pointermove", (e) => {
      if (!drag) return; const dt = (e.clientX - drag.x) / pps; if (Math.abs(e.clientX - drag.x) > 2) drag.moved = true; const c = cues[drag.i];
      if (drag.mode === "move") { c.start = Math.max(0, drag.s + dt); c.end = c.start + (drag.e - drag.s); }
      else if (drag.mode === "l") c.start = Math.max(0, Math.min(drag.e - 0.1, drag.s + dt));
      else c.end = Math.max(drag.s + 0.1, drag.e + dt);
      const el = cueBox.children[drag.i]; el.style.left = c.start * pps + "px"; el.style.width = (c.end - c.start) * pps + "px";
    });
    cueBox.addEventListener("pointerup", () => { if (!drag) return; const d = drag; drag = null; if (d.moved) all(); else select(d.i, true); });
    track.addEventListener("pointerdown", (e) => { if (e.target.closest(".v-cue") || !dur) return; const r = inner.getBoundingClientRect(); vid.currentTime = Math.max(0, Math.min(dur, (e.clientX - r.left) / pps)); moveHead(); });
    track.addEventListener("scroll", drawWave, { passive: true });
    $("#v-zoom").addEventListener("input", (e) => { const t = vid.currentTime || 0, off = t * pps - track.scrollLeft; pps = +e.target.value; layout(); track.scrollLeft = t * pps - off; });
    addEventListener("resize", () => drawWave());

    // плеер
    const tick = () => { moveHead(); if (!vid.paused) requestAnimationFrame(tick); };
    vid.addEventListener("play", () => { $("#v-play").textContent = "❚❚"; requestAnimationFrame(tick); });
    vid.addEventListener("pause", () => { $("#v-play").textContent = "▶"; moveHead(); });
    vid.addEventListener("seeked", moveHead);
    $("#v-play").onclick = () => (vid.paused ? vid.play() : vid.pause());
    document.addEventListener("keydown", (e) => { if (e.code === "Space" && dur && !e.target.closest("input,textarea,select,button,summary,[contenteditable]")) { e.preventDefault(); vid.paused ? vid.play() : vid.pause(); } });

    async function openMedia(file) {
      name = (file.name || "media").replace(/\.[^.]+$/, "");
      vid.src = URL.createObjectURL(file); vid.hidden = false; $("#v-file-drop").hidden = true; $("#v-screen").classList.toggle("is-audio", /^audio\//.test(file.type));
      await new Promise((r) => { vid.onloadedmetadata = r; vid.onerror = r; });
      dur = isFinite(vid.duration) ? vid.duration : 0; $("#v-play").disabled = false; $("#v-add").disabled = false; layout();
      try { const ab = await decode(file, 16000); rate = ab.sampleRate; mono = ab.numberOfChannels > 1 ? V.process([ab.getChannelData(0), ab.getChannelData(1)], rate, { mono: true })[0] : ab.getChannelData(0); if (!dur) dur = ab.duration; gain = 0.9 / Math.max(0.05, V.peak([mono])); layout(); }
      catch { mono = null; $("#stt-msg").textContent = s.decode_err; }
    }
    dropzone($("#v-file"), $("#v-file-drop"), openMedia);
    $("#v-subfile").addEventListener("change", async (e) => { const f = e.target.files[0]; if (!f) return; cues = V.parse(await f.text()); sel = -1; all(); e.target.value = ""; });
    document.querySelectorAll("[data-exp]").forEach((b) => b.addEventListener("click", () => {
      const k = b.dataset.exp; download(`${name}.${k}`, k === "srt" ? V.toSrt(cues) : k === "vtt" ? V.toVtt(cues) : V.toTxt(cues), k === "vtt" ? "text/vtt" : "text/plain");
    }));
    $("#v-shift-go").onclick = () => { const ms = +$("#v-shift").value || 0; cues = V.shift(cues, ms / 1000); all(); };

    // распознавание речи (Whisper в Web Worker)
    const prog = $("#stt-prog"), msg = $("#stt-msg");
    $("#stt-go").onclick = () => {
      if (!mono) { msg.textContent = dur ? s.decode_err : s.no_media; return; }
      const audio = V.resample(mono, rate, 16000), files = {};
      worker = new Worker($("script[src*='video.js']").src.replace(/video\.js.*$/, "asr-worker.js"), { type: "module" });
      $("#stt-go").disabled = true; $("#stt-stop").hidden = false; prog.hidden = false; prog.firstElementChild.style.width = "0%"; msg.textContent = tpl("stt_load", { p: 0 });
      worker.onmessage = (e) => {
        const m = e.data;
        if (m.type === "load") { files[m.file] = m; const a = Object.values(files).reduce((x, f) => [x[0] + f.loaded, x[1] + f.total], [0, 0]); const p = Math.round(100 * a[0] / a[1]); prog.firstElementChild.style.width = p + "%"; msg.textContent = tpl("stt_load", { p }); }
        if (m.type === "ready") { prog.classList.add("is-busy"); msg.textContent = s.stt_run; }
        if (m.type === "done") { try { localStorage.setItem(KEY + "-prev", JSON.stringify(cues)); } catch { /* */ } cues = V.fromChunks(m.chunks.length ? m.chunks : [{ timestamp: [0, dur], text: m.text }]); sel = -1; all(); msg.textContent = tpl("stt_done", { n: cues.length }); stop(); }
        if (m.type === "error") { msg.textContent = tpl("stt_err", { e: m.message }); stop(); }
      };
      worker.onerror = (e) => { msg.textContent = tpl("stt_err", { e: e.message || "worker" }); stop(); };
      worker.postMessage({ type: "run", model: $("#stt-model").value, language: $("#stt-lang").value, audio });
    };
    function stop() { if (worker) { worker.terminate(); worker = null; } $("#stt-go").disabled = false; $("#stt-stop").hidden = true; prog.hidden = true; prog.classList.remove("is-busy"); }
    $("#stt-stop").onclick = () => { stop(); msg.textContent = ""; };

    renderList(); layout();
    if (new URLSearchParams(location.search).get("from") === "rec") idb.take("rec").then((b) => b && openMedia(new File([b], "screen.webm", { type: b.type || "video/webm" }))).catch(() => {});
  }

  // =================== запись экрана ===================
  if (page === "rec") {
    let rec, chunks = [], stream, t0 = 0, timer = 0, blob = null;
    const msg = $("#r-msg");
    if (!navigator.mediaDevices?.getDisplayMedia || !window.MediaRecorder) { msg.textContent = s.r_nosup; $("#r-start").disabled = true; }
    $("#r-start").onclick = async () => {
      try { stream = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: $("#r-audio").checked }); } catch { msg.textContent = s.r_denied; return; }
      const mt = ["video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm", "video/mp4"].find((t) => MediaRecorder.isTypeSupported(t)) || "";
      rec = new MediaRecorder(stream, mt ? { mimeType: mt } : {}); chunks = [];
      rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
      rec.onstop = () => {
        stream.getTracks().forEach((t) => t.stop()); clearInterval(timer); $("#r-dot").hidden = true; $("#r-screen").classList.remove("is-rec");
        blob = new Blob(chunks, { type: rec.mimeType || "video/webm" }); const u = URL.createObjectURL(blob), ext = /mp4/.test(blob.type) ? "mp4" : "webm";
        const v = $("#r-video"); v.src = u; v.hidden = false; const a = $("#r-dl"); a.href = u; a.download = "zapis-ekrana." + ext; a.textContent = `${s.r_dl.replace("WebM", ext.toUpperCase())} · ${(blob.size / 1048576).toFixed(1)} MB`;
        $("#r-out").hidden = false; msg.textContent = ""; $("#r-start").disabled = false; $("#r-stop").disabled = true;
      };
      stream.getVideoTracks()[0].addEventListener("ended", () => rec.state !== "inactive" && rec.stop());
      rec.start(1000); t0 = Date.now(); $("#r-dot").hidden = false; $("#r-screen").classList.add("is-rec"); $("#r-video").hidden = true; $("#r-out").hidden = true;
      timer = setInterval(() => { const sec = (Date.now() - t0) / 1000; $("#r-time").textContent = V.short(sec).replace(/\.\d+$/, ""); }, 250);
      $("#r-start").disabled = true; $("#r-stop").disabled = false; msg.textContent = s.r_rec;
    };
    $("#r-stop").onclick = () => rec && rec.state !== "inactive" && rec.stop();
    $("#r-sub").onclick = async () => { if (!blob) return; await idb.put("rec", blob); location.href = $(".v-tabs a").getAttribute("href") + "?from=rec"; };
  }

  // =================== звук ===================
  if (page === "audio") {
    let ab = null, chs = [], a = 0, b = 0, ctx = null, src = null, fname = "audio";
    const cv = $("#a-wave"), tr = $("#a-track"), selEl = $("#a-sel"), msg = $("#a-msg");
    const opts = () => ({ a: +$("#a-from").value || 0, b: +$("#a-to").value || ab.duration, normDb: $("#a-norm").value === "" ? null : +$("#a-norm").value, fadeIn: +$("#a-fin").value || 0, fadeOut: +$("#a-fout").value || 0, mono: $("#a-mono").checked });
    function draw() {
      if (!ab) return; const w = tr.clientWidth, dpr = devicePixelRatio || 1, H = 120; cv.width = w * dpr; cv.height = H * dpr; cv.style.width = w + "px";
      const g = cv.getContext("2d"); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, H); g.fillStyle = getComputedStyle(tr).getPropertyValue("--wave").trim() || "#888";
      const pk = V.peaks(chs[0], w); for (let x = 0; x < w; x++) { const mn = pk[x * 2], mx = pk[x * 2 + 1]; g.fillRect(x, H / 2 - mx * H * 0.45, 1, Math.max(1, (mx - mn) * H * 0.45)); }
      a = Math.max(0, Math.min(ab.duration, +$("#a-from").value || 0)); b = Math.max(a, Math.min(ab.duration, +$("#a-to").value || ab.duration));
      selEl.style.left = (a / ab.duration) * 100 + "%"; selEl.style.width = ((b - a) / ab.duration) * 100 + "%";
      const o = opts(), out = V.process(chs, ab.sampleRate, o), p = V.peak(out);
      $("#a-info").textContent = tpl("a_info", { d: V.short(b - a), p: p > 0 ? (20 * Math.log10(p)).toFixed(1) : "−∞" });
    }
    dropzone($("#a-file"), $("#a-file-drop"), async (f) => {
      msg.textContent = ""; fname = (f.name || "audio").replace(/\.[^.]+$/, "");
      try { ab = await decode(f); } catch { msg.textContent = s.decode_err; return; }
      chs = [...Array(ab.numberOfChannels)].map((_, i) => ab.getChannelData(i));
      $("#a-to").value = ab.duration.toFixed(2); $("#a-from").value = "0"; $("#a-work").hidden = false; $("#a-file-drop").classList.add("is-small"); draw();
    });
    ["#a-from", "#a-to", "#a-norm", "#a-fin", "#a-fout", "#a-mono"].forEach((q) => $(q).addEventListener("input", draw));
    let dsel = null;
    tr.addEventListener("pointerdown", (e) => { if (!ab) return; const r = tr.getBoundingClientRect(); dsel = (e.clientX - r.left) / r.width * ab.duration; tr.setPointerCapture(e.pointerId); });
    tr.addEventListener("pointermove", (e) => { if (dsel == null) return; const r = tr.getBoundingClientRect(), t = Math.max(0, Math.min(ab.duration, (e.clientX - r.left) / r.width * ab.duration)); $("#a-from").value = Math.min(dsel, t).toFixed(2); $("#a-to").value = Math.max(dsel, t).toFixed(2); draw(); });
    tr.addEventListener("pointerup", () => { dsel = null; });
    addEventListener("resize", draw);
    $("#a-play").onclick = () => {
      if (!ab) return; if (src) { try { src.stop(); } catch { /* */ } src = null; return; }
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); const out = V.process(chs, ab.sampleRate, opts());
      const buf = ctx.createBuffer(out.length, out[0].length || 1, ab.sampleRate); out.forEach((c, i) => buf.copyToChannel(c, i));
      src = ctx.createBufferSource(); src.buffer = buf; src.connect(ctx.destination); src.onended = () => { src = null; $("#a-head").hidden = true; };
      const st = ctx.currentTime, A = opts().a, D = buf.duration, hd = $("#a-head"); hd.hidden = false; src.start();
      const mv = () => { if (!src) return; const t = A + Math.min(D, ctx.currentTime - st); hd.style.left = (t / ab.duration) * 100 + "%"; requestAnimationFrame(mv); }; mv();
    };
    $("#a-dl").onclick = () => { if (!ab) return; const out = V.process(chs, ab.sampleRate, opts()); download(fname + "-cut.wav", new Blob([V.wav(out, ab.sampleRate)], { type: "audio/wav" })); };
  }
})();
