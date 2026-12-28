/* video.disserio.com — обрезка, сжатие, GIF, MP4, вшитые субтитры, звук из видео, вертикальный кадр. Всё считает сам браузер (WebCodecs), файл никуда не уходит.
   Предпросмотр и готовый файл рисует одна и та же функция paint(). */
const C = window.__V || {}, s = C.s || {}, V = window.VideoEngine, KIND = C.tool, $ = (q, r = document) => r.querySelector(q), BASE = new URL("./vendor/", import.meta.url);
const tpl = (k, o) => String(s[k] || "").replace(/\{(\w+)\}/g, (_, x) => o[x]), mb = (n) => n >= 1048576 ? `${(n / 1048576).toFixed(n > 1e8 ? 0 : 1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`;
const vid = $("#t-video"), cv = $("#t-canvas"), g = cv.getContext("2d"), track = $("#t-track"), msg = $("#t-msg"), go = $("#t-go"), prog = $("#t-prog");
let file = null, name = "video", dur = 0, sw = 0, sh = 0, fps = 0, a = 0, b = 0, hasAudio = false, hasVideo = true, cues = [], M = null, job = null, out = null, url = "";
const val = (id, d) => { const e = $("#o-" + id); return e ? (e.type === "checkbox" ? e.checked : e.value) : d; };
const even = (n) => Math.max(2, Math.round(n / 2) * 2);

const lib = async () => M || (M = await import(new URL("mediabunny.min.mjs", BASE)));
const idb = { open: () => new Promise((ok, no) => { const r = indexedDB.open("disserio-video", 1); r.onupgradeneeded = () => r.result.createObjectStore("h"); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }),
  async put(k, v) { const d = await this.open(); return new Promise((ok, no) => { const t = d.transaction("h", "readwrite"); t.objectStore("h").put(v, k); t.oncomplete = ok; t.onerror = () => no(t.error); }); },
  async take(k) { const d = await this.open(); return new Promise((ok) => { const o = d.transaction("h", "readwrite").objectStore("h"), r = o.get(k); r.onsuccess = () => { o.delete(k); ok(r.result); }; r.onerror = () => ok(null); }); } };

// ---------- размер кадра и рисование ----------
function size() {
  let w = sw || 16, h = sh || 9;
  if (KIND === "vertical-video") { const [x, y] = val("ratio", "9:16").split(":").map(Number), side = Math.min(1080, Math.max(480, Math.min(w, h))); return x <= y ? [even(side), even(side * y / x)] : [even(side * x / y), even(side)]; }
  const q = +val("res", 0); if (q && Math.min(w, h) > q) { const k = q / Math.min(w, h); w *= k; h *= k; }
  if (KIND === "video-to-gif") { const k = Math.min(1, +val("gw", 480) / w); return [Math.round(w * k), Math.round(h * k)]; }
  if (KIND === "compress-video" && !q) { const p = plan(); if (p.short < Math.min(w, h)) { const k = p.short / Math.min(w, h); w *= k; h *= k; } }
  return [even(w), even(h)];
}
/** Сжатие под размер: битрейт считаем от длины, а кадр уменьшаем, только если на него не хватает битрейта. */
function plan() {
  const len = Math.max(0.2, b - a), want = Math.max(0.2, +val("mb", 10)) * 1048576, sound = hasAudio && !val("mute") ? (want * 8 / len < 7e5 ? 64e3 : 128e3) : 0;
  const video = Math.max(6e4, want * 8 * 0.965 / len - sound), px = video / Math.min(30, fps || 30) / 0.055, k = Math.min(1, Math.sqrt(px / (sw * sh || 1)));
  const full = Math.min(sw, sh) || 720, short = [full, 1080, 720, 540, 480, 360, 240].filter((x) => x <= full).find((x) => x <= full * k + 1) || Math.min(full, 240);
  return { len, want, sound, video, short };
}
const small = document.createElement("canvas"); small.width = small.height = 24;
function paint(c, img, iw, ih, W, H, t) {
  if (KIND === "vertical-video") {
    const k = Math.max(W / iw, H / ih), pos = +val("pos", 50) / 100, x = (W - iw * k) * pos, y = (H - ih * k) * pos;
    if (val("fill", "crop") === "crop") c.drawImage(img, x, y, iw * k, ih * k);
    else { const q = small.getContext("2d"), m = Math.min(W / iw, H / ih); q.drawImage(img, (24 - iw * 24 / Math.min(iw, ih)) / 2, (24 - ih * 24 / Math.min(iw, ih)) / 2, iw * 24 / Math.min(iw, ih), ih * 24 / Math.min(iw, ih)); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = "high"; c.drawImage(small, 0, 0, W, H); c.fillStyle = "rgba(0,0,0,.28)"; c.fillRect(0, 0, W, H); c.drawImage(img, (W - iw * m) / 2, (H - ih * m) / 2, iw * m, ih * m); }
  } else c.drawImage(img, 0, 0, W, H);
  if (KIND === "add-subtitles-to-video") { const q = cues.find((x) => t >= x.start && t < x.end); if (q && q.text.trim()) caption(c, q.text, W, H); }
}
function caption(c, text, W, H) {
  const fs = Math.round(Math.min(W, H) * +val("fs", 5.5) / 100), max = W * 0.88, look = val("look", "box"), color = val("color", "#ffffff"), L = [];
  c.font = `600 ${fs}px "Inter Tight",system-ui,sans-serif`; c.textAlign = "center"; c.textBaseline = "middle"; c.lineJoin = "round";
  for (const line of text.split("\n")) { let cur = ""; for (const w of line.split(/\s+/)) { const n = cur ? cur + " " + w : w; if (cur && c.measureText(n).width > max) { L.push(cur); cur = w; } else cur = n; } if (cur) L.push(cur); }
  const lh = fs * 1.32, y0 = val("place", "bottom") === "top" ? H * 0.07 + lh / 2 : val("place") === "middle" ? H / 2 - (L.length - 1) * lh / 2 : H * 0.93 - (L.length - 0.5) * lh;
  L.forEach((l, i) => { const y = y0 + i * lh; if (look === "box") { const w = c.measureText(l).width + fs * 0.7; c.fillStyle = "rgba(0,0,0,.72)"; c.fillRect(W / 2 - w / 2, y - lh / 2, w, lh + 1); } else { c.strokeStyle = "rgba(0,0,0,.92)"; c.lineWidth = fs * 0.2; c.strokeText(l, W / 2, y); } c.fillStyle = color; c.fillText(l, W / 2, y + fs * 0.04); });
}
function show() {
  if (!file) return;
  $("#t-tc").textContent = `${V.short(vid.currentTime || 0)} / ${V.short(dur)}`; $("#t-head").style.left = `${dur ? (vid.currentTime || 0) / dur * 100 : 0}%`;
  if (!hasVideo || !vid.videoWidth) return;
  const [W, H] = size(), k = Math.min(1, 1280 / Math.max(W, H)), w = Math.round(W * k), h = Math.round(H * k);
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  paint(g, vid, vid.videoWidth, vid.videoHeight, w, h, vid.currentTime);
}
function marks() {
  $("#t-sel").style.left = `${a / dur * 100}%`; $("#t-sel").style.width = `${(b - a) / dur * 100}%`; $("#t-from").value = V.short(a); $("#t-to").value = V.short(b);
  $("#t-len").textContent = tpl("len", { t: V.short(b - a) }); const i = $("#t-info"); if (!i) return;
  const [W, H] = hasVideo ? size() : [0, 0];
  if (KIND === "compress-video") { const p = plan(); i.textContent = p.want >= file.size * (p.len / dur) ? s.already : tpl("plan", { w: W, h: H, r: (p.video / 1e6).toFixed(p.video < 1e6 ? 2 : 1) }); }
  else if (KIND === "video-to-gif") i.textContent = b - a > 30.05 ? s.gif_long : tpl("gif_plan", { w: W, h: H, n: Math.ceil((b - a) * +val("gf", 12)) });
  else if (KIND === "add-subtitles-to-video") i.textContent = cues.length ? tpl("cues", { n: cues.length }) : s.no_cues;
  else if (hasVideo && KIND !== "extract-audio") i.textContent = `${W} × ${H}`;
}
const upd = () => { if (file) { marks(); show(); } };

// ---------- файл ----------
async function open(f) {
  stop(); file = f; name = (f.name || "video").replace(/\.[^.]+$/, ""); out = null; $("#t-out").hidden = true; msg.textContent = s.reading; $("#t-work").hidden = false; $("#t-file-drop").classList.add("is-small"); go.disabled = true;
  URL.revokeObjectURL(vid.src); vid.src = URL.createObjectURL(f); vid.muted = false;
  const plays = await new Promise((ok) => { vid.onloadeddata = () => ok(true); vid.onerror = () => ok(false); setTimeout(() => ok(vid.readyState > 0), 8000); });
  try {
    const { Input, ALL_FORMATS, BlobSource } = await lib(), inp = new Input({ source: new BlobSource(f), formats: ALL_FORMATS }), v = await inp.getPrimaryVideoTrack(), au = await inp.getPrimaryAudioTrack();
    hasVideo = !!v; hasAudio = !!au; dur = await inp.computeDuration(); fps = 0;
    if (v) { sw = await v.getDisplayWidth(); sh = await v.getDisplayHeight(); try { fps = (await v.computePacketStats(120)).averagePacketRate; } catch { /* */ } }
    if (!v && KIND !== "extract-audio") throw new Error("novideo"); if (!au && KIND === "extract-audio") throw new Error("nosound");
  } catch (e) { msg.textContent = e.message === "novideo" ? s.e_video : e.message === "nosound" ? s.e_sound : s.e_read; return; }
  a = 0; b = KIND === "video-to-gif" ? Math.min(dur, 6) : dur; $("#t-name").textContent = `${f.name || name} · ${mb(f.size)}${hasVideo ? ` · ${sw} × ${sh}` : ""}`; msg.textContent = plays || !hasVideo ? "" : s.e_play;
  $("#t-stage").hidden = !hasVideo || !plays; const m = $("#o-mb"); if (m) m.value = Math.max(0.5, +(f.size / 1048576 / 2).toFixed(1)); go.disabled = false; upd(); strip();
}
/** Лента кадров на дорожке. */
async function strip() {
  const c = $("#t-strip"), my = file, n = innerWidth < 700 ? 8 : 16; c.width = n * 90; c.height = 56; const q = c.getContext("2d"); if (!hasVideo) return;
  try { const { Input, ALL_FORMATS, BlobSource, CanvasSink } = await lib(), v = await new Input({ source: new BlobSource(my), formats: ALL_FORMATS }).getPrimaryVideoTrack(), sink = new CanvasSink(v, { height: 56, poolSize: 2 }), T = [...Array(n)].map((_, i) => (i + 0.5) * dur / n); let i = 0;
    for await (const w of sink.canvasesAtTimestamps(T)) { if (file !== my) return; if (w) { const k = Math.max(90 / w.canvas.width, 56 / w.canvas.height); q.save(); q.beginPath(); q.rect(i * 90, 0, 90, 56); q.clip(); q.drawImage(w.canvas, i * 90 + (90 - w.canvas.width * k) / 2, (56 - w.canvas.height * k) / 2, w.canvas.width * k, w.canvas.height * k); q.restore(); } i++; } } catch { /* лента не обязательна */ }
}

// ---------- работа ----------
const step = (p) => { prog.hidden = false; prog.firstElementChild.style.width = `${Math.round(p * 100)}%`; msg.textContent = tpl("busy", { p: Math.round(p * 100) }); };
function stop() { if (job) { job.off = true; job.conv?.cancel().catch(() => {}); job = null; } prog.hidden = true; go.hidden = false; $("#t-stop").hidden = true; }
async function mp3() { if (!(await M.canEncodeAudio("mp3"))) (await import(new URL("mp3-encoder.min.mjs", BASE))).registerMp3Encoder(); }
/** Чем кодировать звук: AAC понимают все, где его нет — MP3, в крайнем случае Opus. */
async function soundCodec(web) { if (web) return "opus"; if (await M.canEncodeAudio("aac")) return "aac"; try { await mp3(); return "mp3"; } catch { return "opus"; } }
async function convert(my, k = 1) {
  const { Input, Output, Conversion, BlobSource, BufferTarget, ALL_FORMATS, Mp4OutputFormat, WebMOutputFormat, Mp3OutputFormat, WavOutputFormat, getFirstEncodableVideoCodec } = M, input = new Input({ source: new BlobSource(file), formats: ALL_FORMATS }), target = new BufferTarget();
  let format, ext = "mp4", video, audio, trim = a > 0.02 || b < dur - 0.02 ? { start: a, end: b } : undefined;
  if (KIND === "extract-audio") {
    ext = val("fmt", "mp3"); if (ext === "mp3") await mp3(); if (ext === "m4a" && !(await M.canEncodeAudio("aac"))) { ext = "mp3"; await mp3(); }
    format = ext === "wav" ? new WavOutputFormat() : ext === "mp3" ? new Mp3OutputFormat() : new Mp4OutputFormat({ fastStart: "in-memory" }); video = { discard: true };
    audio = ext === "wav" ? { codec: "pcm-s16" } : { codec: ext === "mp3" ? "mp3" : "aac", bitrate: +val("rate", 192) * 1000, forceTranscode: ext === "mp3" };
  } else {
    const web = val("cfmt") === "webm", [W, H] = size(), draws = KIND === "add-subtitles-to-video" || KIND === "vertical-video", codec = await getFirstEncodableVideoCodec(web ? ["vp9", "vp8", "av1"] : ["avc", "hevc", "vp9", "av1"], { width: W, height: H });
    ext = web ? "webm" : "mp4"; format = web ? new WebMOutputFormat() : new Mp4OutputFormat({ fastStart: "in-memory" });
    audio = val("mute") ? { discard: true } : {};
    if (!val("mute") && hasAudio) { const src = await (await input.getPrimaryAudioTrack()).getCodec(), sc = await soundCodec(web); if (web ? !["opus", "vorbis"].includes(src) : !["aac", "mp3"].includes(src)) audio = { codec: sc, bitrate: 128e3 }; }
    video = {};
    if (KIND === "trim-video") { if (codec && val("exact")) video = { codec, forceTranscode: true, quality: M.QUALITY_HIGH, bitrate: undefined }; }
    if (KIND === "video-to-mp4") { const src = await (await input.getPrimaryVideoTrack()).getCodec(), ok = web ? ["vp8", "vp9", "av1"] : ["avc"]; if (!ok.includes(src) || +val("res", 0)) { if (!codec) throw new Error("codec"); video = { codec, bitrate: M.QUALITY_HIGH, width: W, height: H, fit: "fill" }; } }
    if (KIND === "compress-video") { if (!codec) throw new Error("codec"); const p = plan(); video = { codec, bitrate: Math.round(p.video * k), width: W, height: H, fit: "fill", forceTranscode: true, ...(fps > 31 ? { frameRate: 30 } : {}) }; if (p.sound) audio = { codec: await soundCodec(false), bitrate: p.sound, forceTranscode: true }; }
    if (draws) { if (!codec) throw new Error("codec"); const c = new OffscreenCanvas(W, H), q = c.getContext("2d", { alpha: false });
      video = { codec, bitrate: M.QUALITY_HIGH, forceTranscode: true, processedWidth: W, processedHeight: H, process: (f) => { const x = f.toCanvasImageSource(), t = f.timestamp + (trim ? a : 0); paint(q, x, x.displayWidth || x.width, x.displayHeight || x.height, W, H, t); return c; } }; }
    if (video.bitrate === undefined) delete video.bitrate;
  }
  const conv = my.conv = await Conversion.init({ input, output: new Output({ format, target }), video, audio, trim, tracks: "primary", showWarnings: false });
  if (!conv.isValid) throw new Error("codec"); if (my.off) return null;
  conv.onProgress = (p) => { if (!my.off) step(p); }; await conv.execute();
  return new File([target.buffer], `${name}${{ "trim-video": "-cut", "compress-video": "-small", "vertical-video": `-${val("ratio", "").replace(":", "x")}`, "add-subtitles-to-video": "-sub" }[KIND] || ""}.${ext}`, { type: KIND === "extract-audio" ? { mp3: "audio/mpeg", wav: "audio/wav", m4a: "audio/mp4" }[ext] : `video/${ext}` });
}
async function gif(my) {
  const { Input, BlobSource, ALL_FORMATS, CanvasSink } = M, { GIFEncoder, quantize, applyPalette } = await import(new URL("gifenc.esm.js", BASE)), [W, H] = size(), rate = +val("gf", 12), end = Math.min(b, a + 30), n = Math.max(1, Math.round((end - a) * rate)), v = await new Input({ source: new BlobSource(file), formats: ALL_FORMATS }).getPrimaryVideoTrack(), sink = new CanvasSink(v, { width: W, height: H, fit: "fill", poolSize: 2 }), enc = GIFEncoder(), c = new OffscreenCanvas(W, H), q = c.getContext("2d", { willReadFrequently: true });
  let i = 0; for await (const w of sink.canvasesAtTimestamps([...Array(n)].map((_, j) => a + j / rate))) { if (my.off) return null; i++; if (!w) continue; q.drawImage(w.canvas, 0, 0); const d = q.getImageData(0, 0, W, H).data, pal = quantize(d, 256); enc.writeFrame(applyPalette(d, pal), W, H, { palette: pal, delay: Math.round(1000 / rate) }); step(i / n); if (i % 4 === 0) await new Promise((r) => setTimeout(r)); }
  enc.finish(); return new File([enc.bytes()], `${name}.gif`, { type: "image/gif" });
}
go.onclick = async () => {
  if (!file || job) return; if (KIND === "add-subtitles-to-video" && !cues.length) { msg.textContent = s.no_cues; return; }
  vid.pause(); const my = job = {}; go.hidden = true; $("#t-stop").hidden = false; $("#t-out").hidden = true; step(0);
  try {
    await lib(); let r = KIND === "video-to-gif" ? await gif(my) : await convert(my);
    if (r && KIND === "compress-video") { const want = plan().want; if (r.size > want * 1.02 && !my.off) { const z = await convert(my, want / r.size * 0.95); if (z && z.size < r.size) r = z; } } // вышло больше, чем просили: второй проход точнее
    if (!r || my.off) return; out = r; done();
  } catch (e) { if (!my.off) { console.error(e); msg.textContent = e.message === "codec" ? s.e_codec : tpl("e_make", { e: String(e.message || e).slice(0, 120) }); } } finally { if (job === my) stop(); }
};
function done() {
  URL.revokeObjectURL(url); url = URL.createObjectURL(out); const box = $("#t-out"), d = $("#t-dl"), pv = $("#t-prev"), pct = Math.round((1 - out.size / file.size) * 100); box.hidden = false; d.href = url; d.download = out.name; d.textContent = `${s.dl} · ${mb(out.size)}`;
  const t = out.type; pv.replaceChildren(Object.assign(document.createElement(t === "image/gif" ? "img" : t.startsWith("audio") ? "audio" : "video"), { src: url, controls: true, playsInline: true, alt: "" }));
  $("#t-res").textContent = KIND === "compress-video" ? (pct > 0 ? tpl("res_small", { a: mb(file.size), b: mb(out.size), p: pct }) : s.already) : tpl("res", { n: out.name }); msg.textContent = ""; $("#t-next").hidden = !t.startsWith("video") && !t.startsWith("audio"); box.scrollIntoView({ block: "nearest", behavior: "smooth" });
}
$("#t-stop").onclick = () => { stop(); msg.textContent = ""; };
$("#t-next")?.addEventListener("click", async (e) => { const l = e.target.closest("a[data-to]"); if (!l || !out) return; e.preventDefault(); try { await idb.put("rec", out); location.href = l.getAttribute("href") + "?from=rec"; } catch { msg.textContent = s.e_pass; } });

// ---------- управление ----------
const inp = $("#t-file"), zone = $("#t-file-drop"); inp.addEventListener("change", () => { if (inp.files[0]) open(inp.files[0]); inp.value = ""; });
["dragenter", "dragover"].forEach((t) => zone.addEventListener(t, (e) => { e.preventDefault(); zone.classList.add("is-over"); })); ["dragleave", "drop"].forEach((t) => zone.addEventListener(t, () => zone.classList.remove("is-over")));
zone.addEventListener("drop", (e) => { e.preventDefault(); if (e.dataTransfer.files[0]) open(e.dataTransfer.files[0]); });
const tick = () => { if (vid.currentTime >= b && !vid.paused) { vid.pause(); vid.currentTime = a; } show(); if (!vid.paused) requestAnimationFrame(tick); };
vid.addEventListener("play", () => { $("#t-play").textContent = "❚❚"; if (vid.currentTime < a - 0.05 || vid.currentTime >= b - 0.05) vid.currentTime = a; tick(); }); vid.addEventListener("pause", () => { $("#t-play").textContent = "▶"; }); vid.addEventListener("seeked", show); vid.addEventListener("loadeddata", show);
$("#t-play").onclick = () => (vid.paused ? vid.play() : vid.pause());
document.addEventListener("keydown", (e) => { if (!file || e.target.closest("input,textarea,select,button,a,summary")) return; if (e.code === "Space") { e.preventDefault(); vid.paused ? vid.play() : vid.pause(); } if (e.key === "i" || e.key === "ш") set("l", vid.currentTime); if (e.key === "o" || e.key === "щ") set("r", vid.currentTime); });
function set(k, t) { t = Math.max(0, Math.min(dur, t)); if (k === "l") a = Math.min(t, b - 0.1); else b = Math.max(t, a + 0.1); a = Math.max(0, a); b = Math.min(dur, b); out = null; upd(); }
let drag = ""; const at = (e) => { const r = track.getBoundingClientRect(); return (e.clientX - r.left) / r.width * dur; };
track.addEventListener("pointerdown", (e) => { if (!file) return; const t = at(e), near = dur * 22 / track.clientWidth; drag = e.target.dataset.h || (Math.abs(t - a) < near ? "l" : Math.abs(t - b) < near ? "r" : "seek"); track.setPointerCapture(e.pointerId); move(e); });
const move = (e) => { if (!drag) return; const t = Math.max(0, Math.min(dur, at(e))); if (drag !== "seek") set(drag, t); vid.currentTime = t; }; track.addEventListener("pointermove", move); ["pointerup", "pointercancel"].forEach((t) => track.addEventListener(t, () => { drag = ""; }));
track.querySelectorAll("[data-h]").forEach((h) => h.addEventListener("keydown", (e) => { const d = { ArrowLeft: -0.1, ArrowRight: 0.1 }[e.key]; if (d) { e.preventDefault(); const k = h.dataset.h; set(k, (k === "l" ? a : b) + d * (e.shiftKey ? 10 : 1)); vid.currentTime = k === "l" ? a : b; } }));
for (const [id, k] of [["#t-from", "l"], ["#t-to", "r"]]) $(id).addEventListener("change", (e) => { const v = e.target.value.trim(), t = /^\d+([.,]\d+)?$/.test(v) ? +v.replace(",", ".") : V.parseTime(v); if (isFinite(t)) set(k, t); else marks(); });
$("#t-here-l").onclick = () => set("l", vid.currentTime); $("#t-here-r").onclick = () => set("r", vid.currentTime);
document.querySelectorAll("[id^='o-']").forEach((e) => e.addEventListener("input", upd)); document.querySelectorAll("[data-mb]").forEach((x) => x.addEventListener("click", () => { $("#o-mb").value = x.dataset.mb; upd(); }));
if (KIND === "add-subtitles-to-video") {
  try { cues = JSON.parse(localStorage.getItem("disserio-subs-v1")) || []; } catch { /* */ } const cell = $("#t-info"); if (cell) cell.textContent = cues.length ? tpl("cues", { n: cues.length }) : s.no_cues;
  $("#t-sub").addEventListener("change", async (e) => { const f = e.target.files[0]; if (!f) return; cues = V.parse(await f.text()); e.target.value = ""; $("#t-info").textContent = cues.length ? tpl("cues", { n: cues.length }) : s.no_cues; if (cues[0] && file) vid.currentTime = Math.min(dur, cues[0].start + 0.05); upd(); });
}
if (!("VideoDecoder" in window)) { $("#t-old").hidden = false; }
if (new URLSearchParams(location.search).get("from") === "rec") idb.take("rec").then((x) => x && open(x instanceof File ? x : new File([x], "screen.webm", { type: x.type || "video/webm" }))).catch(() => {});
window.__t = { size, plan, get cues() { return cues; }, get out() { return out; }, set };
