/* DISSERIO Изображения — проверка и подготовка фото под площадку. Всё выполняется в браузере: файлы никуда не отправляются. */
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const MB = 1024 * 1024;

  // Требования площадок. src — откуда взято и когда проверено; official=false — сторонний источник, сверяйте в кабинете.
  const PRESETS = {
    kaspi: { name: "Kaspi.kz", minW: 500, minH: 500, maxW: 5000, maxH: 5000, maxBytes: 25 * MB, ratio: null,
      out: { mode: "keep", w: null, h: null, type: "image/jpeg", q: 0.9 },
      note: "от 500×500 до 5000×5000 пикселей, до 25 МБ, до 15 фото в карточке",
      src: "guide.kaspi.kz, обновлено 10.04.2026", official: true },
    wb: { name: "Wildberries", minW: 900, minH: 1200, maxW: null, maxH: null, maxBytes: 10 * MB, ratio: 3 / 4,
      out: { mode: "pad", w: 1200, h: 1600, type: "image/jpeg", q: 0.9 },
      note: "вертикально 3:4, от 900×1200, до 10 МБ",
      src: "справочные статьи Skillbox и Checkroi, 2026 — сверьте в кабинете продавца", official: false },
    ozon: { name: "Ozon", minW: 600, minH: 600, maxW: null, maxH: null, maxBytes: 10 * MB, ratio: 3 / 4,
      out: { mode: "pad", w: 900, h: 1200, type: "image/jpeg", q: 0.9 },
      note: "цветное фото от 600×600; для большинства категорий 3:4, до 10 МБ (Ozon Fresh — 1:1)",
      src: "docs.ozon.ru (минимум 600×600); 3:4 и 10 МБ — по базе знаний Ozon в пересказе tochka.com, 2026", official: false },
    limit: { name: "Лимит веса", minW: 1, minH: 1, maxW: null, maxH: null, maxBytes: null, ratio: null,
      out: { mode: "keep", w: null, h: null, type: "image/jpeg", q: 0.92 }, custom: "kb",
      note: "для форм, которые не принимают тяжёлые файлы: задайте лимит в КБ", src: "", official: true },
    custom: { name: "Свой размер", minW: 1, minH: 1, maxW: null, maxH: null, maxBytes: null, ratio: null,
      out: { mode: "pad", w: 1080, h: 1080, type: "image/jpeg", q: 0.9 }, custom: "size",
      note: "точный размер в пикселях, поля или обрезка", src: "", official: true },
  };

  const state = { preset: "kaspi", items: [], sel: null, busy: false, cancel: false, opt: {} };
  let uid = 0;

  const fmtBytes = (b) => (b >= MB ? (b / MB).toFixed(1).replace(".", ",") + " МБ" : Math.max(1, Math.round(b / 1024)) + " КБ");
  const typeName = (t) => ({ "image/jpeg": "JPEG", "image/png": "PNG", "image/webp": "WebP", "image/avif": "AVIF", "image/gif": "GIF", "image/heic": "HEIC" }[t] || (t || "?").replace("image/", "").toUpperCase());
  const ext = (t) => ({ "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" }[t] || "jpg");
  const live = (msg) => { $("#live").textContent = msg; };

  function options() {
    const p = PRESETS[state.preset];
    const o = { ...p.out };
    o.mode = $("#fit").value || o.mode;
    o.type = $("#fmt").value || o.type;
    o.q = Number($("#quality").value) / 100;
    o.bg = $("#bg").value;
    if (p.custom === "size" || o.mode !== "keep") {
      o.w = Number($("#w").value) || o.w; o.h = Number($("#h").value) || o.h;
    }
    o.maxBytes = p.maxBytes;
    if (p.custom === "kb") o.maxBytes = (Number($("#kb").value) || 200) * 1024;
    return o;
  }

  // ---- проверка файла по требованиям ----
  function check(it, p, o) {
    const out = [];
    if (it.error) return [{ ok: false, t: it.error }];
    const { w, h } = it;
    if (w < p.minW || h < p.minH) out.push({ ok: false, t: `${w}×${h}: меньше минимума ${p.minW}×${p.minH}. Увеличение не добавит деталей — лучше переснять или взять оригинал.` });
    else if ((p.maxW && w > p.maxW) || (p.maxH && h > p.maxH)) out.push({ ok: false, t: `${w}×${h}: больше максимума ${p.maxW}×${p.maxH} — уменьшу.` });
    else out.push({ ok: true, t: `${w}×${h} — размер подходит` });
    if (p.ratio) {
      const r = w / h, d = Math.abs(r - p.ratio) / p.ratio;
      out.push(d < 0.01 ? { ok: true, t: "пропорции 3:4" } : { ok: false, t: `пропорции ${r.toFixed(2).replace(".", ",")}, нужно 3:4 — добавлю поля или обрежу` });
    }
    const lim = o.maxBytes;
    if (lim) out.push(it.size <= lim ? { ok: true, t: `${fmtBytes(it.size)} — в пределах ${fmtBytes(lim)}` } : { ok: false, t: `${fmtBytes(it.size)} — больше лимита ${fmtBytes(lim)}, сожму` });
    if (!/^image\/(jpeg|png|webp)$/.test(it.type)) out.push({ ok: false, t: `формат ${typeName(it.type)} — переведу в ${typeName(o.type)}` });
    return out;
  }

  // ---- обработка ----
  function targetSize(it, p, o) {
    if (o.mode === "keep") {
      let s = 1;
      if (p.maxW && it.w > p.maxW) s = Math.min(s, p.maxW / it.w);
      if (p.maxH && it.h > p.maxH) s = Math.min(s, p.maxH / it.h);
      if (it.w * s < p.minW || it.h * s < p.minH) s = Math.max(p.minW / it.w, p.minH / it.h);
      return { W: Math.round(it.w * s), H: Math.round(it.h * s) };
    }
    return { W: o.w, H: o.h };
  }

  function draw(bmp, W, H, o) {
    const c = document.createElement("canvas"); c.width = W; c.height = H;
    const g = c.getContext("2d", { alpha: o.type === "image/png" });
    g.imageSmoothingQuality = "high";
    if (o.type !== "image/png" || o.mode === "pad") { g.fillStyle = o.bg; g.fillRect(0, 0, W, H); }
    let dw, dh;
    if (o.mode === "keep") { dw = W; dh = H; }
    else {
      const s = o.mode === "cover" ? Math.max(W / bmp.width, H / bmp.height) : Math.min(W / bmp.width, H / bmp.height);
      dw = bmp.width * s; dh = bmp.height * s;
    }
    g.drawImage(bmp, (W - dw) / 2, (H - dh) / 2, dw, dh);
    return c;
  }
  const encode = (c, type, q) => new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error("браузер не смог сохранить файл"))), type, q));

  async function fit(c, o) {
    let blob = await encode(c, o.type, o.q);
    if (!o.maxBytes || blob.size <= o.maxBytes) return { blob, c };
    if (o.type === "image/png") o = { ...o, type: "image/jpeg" };   // PNG без потерь не сжать до лимита
    let cur = c;
    for (let pass = 0; pass < 8; pass++) {
      let lo = 0.35, hi = Math.min(o.q, 0.95), best = null;
      for (let i = 0; i < 7; i++) {
        const q = (lo + hi) / 2, b = await encode(cur, o.type, q);
        if (b.size <= o.maxBytes) { best = b; lo = q; } else hi = q;
      }
      if (best) return { blob: best, c: cur };
      const n = document.createElement("canvas"); n.width = Math.max(1, Math.round(cur.width * 0.85)); n.height = Math.max(1, Math.round(cur.height * 0.85));
      const g = n.getContext("2d"); g.imageSmoothingQuality = "high"; g.drawImage(cur, 0, 0, n.width, n.height); cur = n;
    }
    throw new Error("не получилось уложиться в лимит — уменьшите размер вручную");
  }

  async function processOne(it) {
    const p = PRESETS[state.preset], o = options();
    if (o.maxBytes && o.type === "image/png") o.type = "image/jpeg";   // PNG без потерь до лимита веса не ужать
    it.status = "work"; render();
    try {
      const bmp = await createImageBitmap(it.file, { imageOrientation: "from-image" });
      const { W, H } = targetSize(it, p, o);
      const { blob, c } = await fit(draw(bmp, W, H, o), o);
      bmp.close && bmp.close();
      if (it.outUrl) URL.revokeObjectURL(it.outUrl);
      it.out = blob; it.outUrl = URL.createObjectURL(blob); it.outW = c.width; it.outH = c.height;
      it.outName = it.file.name.replace(/\.[^.]+$/, "") + "-" + state.preset + "." + ext(blob.type);
      it.status = "done";
    } catch (e) { it.status = "fail"; it.fail = e.message || String(e); }
    render();
  }

  async function processAll() {
    if (state.busy) return;
    const todo = state.items.filter((x) => !x.error);
    if (!todo.length) { live("Сначала добавьте фото."); return; }
    state.busy = true; state.cancel = false; render();
    let n = 0;
    for (const it of todo) {
      if (state.cancel) break;
      await processOne(it); n++;
      $("#progress").value = n / todo.length; live(`Готово ${n} из ${todo.length}`);
    }
    state.busy = false;
    live(state.cancel ? `Остановлено: готово ${n} из ${todo.length}` : `Готово: ${n} из ${todo.length}. Можно скачивать.`);
    render();
  }

  // ---- добавление файлов ----
  async function add(files) {
    const list = [...files].filter((f) => f.type.startsWith("image/") || /\.(heic|heif)$/i.test(f.name));
    const skipped = files.length - list.length;
    for (const f of list) {
      const it = { id: ++uid, file: f, name: f.name, size: f.size, type: f.type || "image/heic", status: "new" };
      it.url = URL.createObjectURL(f);
      try {
        const b = await createImageBitmap(f, { imageOrientation: "from-image" });
        it.w = b.width; it.h = b.height; b.close && b.close();
      } catch { it.error = `${f.name}: браузер не открывает этот формат (${typeName(it.type)}). Сохраните фото в JPEG и добавьте снова.`; }
      state.items.push(it);
      if (!state.sel) state.sel = it.id;
    }
    render();
    live(`Добавлено: ${list.length}` + (skipped ? `, пропущено не-изображений: ${skipped}` : ""));
  }

  // ---- ZIP без сжатия (фото уже сжаты), формат PKZIP store ----
  const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  const crc32 = (u8) => { let c = 0xffffffff; for (let i = 0; i < u8.length; i++) c = CRC[(c ^ u8[i]) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  async function zip(files) {
    const enc = new TextEncoder(), parts = [], central = []; let off = 0;
    for (const f of files) {
      const data = new Uint8Array(await f.blob.arrayBuffer()), name = enc.encode(f.name), crc = crc32(data);
      const h = new DataView(new ArrayBuffer(30));
      h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true);
      h.setUint32(14, crc, true); h.setUint32(18, data.length, true); h.setUint32(22, data.length, true); h.setUint16(26, name.length, true);
      parts.push(h, name, data);
      const c = new DataView(new ArrayBuffer(46));
      c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true);
      c.setUint32(16, crc, true); c.setUint32(20, data.length, true); c.setUint32(24, data.length, true); c.setUint16(28, name.length, true); c.setUint32(42, off, true);
      central.push(c, name); off += 30 + name.length + data.length;
    }
    const size = central.reduce((s, x) => s + x.byteLength, 0);
    const e = new DataView(new ArrayBuffer(22));
    e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, size, true); e.setUint32(16, off, true);
    return new Blob([...parts, ...central, e], { type: "application/zip" });
  }
  function save(blob, name) {
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name;
    document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }

  // ---- интерфейс ----
  function render() {
    const p = PRESETS[state.preset], o = options();
    $$("[data-preset]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.preset === state.preset)));
    $("#spec").textContent = p.note;
    $("#spec-src").textContent = p.src ? `Источник: ${p.src}` : "";
    $("#spec-src").classList.toggle("warn", !p.official);
    $("#row-kb").hidden = p.custom !== "kb";
    $("#row-size").hidden = !(p.custom === "size" || $("#fit").value !== "keep");
    $("#bg-row").hidden = $("#fit").value !== "pad";
    const q = $("#queue"); q.textContent = "";
    for (const it of state.items) {
      const li = document.createElement("li"); li.className = "q-item"; li.dataset.id = it.id;
      if (it.id === state.sel) li.setAttribute("aria-current", "true");
      const res = check(it, p, o), bad = res.filter((r) => !r.ok).length;
      const verdict = it.status === "done" ? "done" : it.status === "fail" ? "fail" : it.status === "work" ? "work" : it.error ? "fail" : bad ? "fix" : "ok";
      const label = { done: "Готово", fail: "Ошибка", work: "Обработка…", fix: `Исправить: ${bad}`, ok: "Подходит" }[verdict];
      li.innerHTML = `<button type="button" class="q-pick"><img alt="" src="${it.error ? "" : it.url}" width="56" height="56"><span class="q-name"></span><span class="q-meta"></span><span class="q-v v-${verdict}">${label}</span></button>`;
      $(".q-name", li).textContent = it.name;
      $(".q-meta", li).textContent = it.error ? "не открывается" : `${it.w}×${it.h} · ${fmtBytes(it.size)}` + (it.status === "done" ? ` → ${it.outW}×${it.outH} · ${fmtBytes(it.out.size)}` : "");
      $(".q-pick", li).onclick = () => { state.sel = it.id; render(); };
      q.append(li);
    }
    $("#empty").hidden = state.items.length > 0;
    $("#count").textContent = state.items.length ? `${state.items.length} фото` : "";
    const done = state.items.filter((x) => x.status === "done");
    $("#run").disabled = state.busy || !state.items.some((x) => !x.error);
    $("#stop").hidden = !state.busy;
    $("#zip").disabled = state.busy || !done.length;
    $("#zip").textContent = done.length > 1 ? `Скачать всё (${done.length}) ZIP` : "Скачать";
    $("#clear").disabled = state.busy || !state.items.length;
    $("#progress").hidden = !state.busy;
    const it = state.items.find((x) => x.id === state.sel);
    const view = $("#view");
    view.hidden = !it;
    if (it) {
      const res = check(it, p, o);
      const ul = $("#checks"); ul.textContent = "";
      for (const r of res) { const li = document.createElement("li"); li.className = r.ok ? "c-ok" : "c-bad"; li.textContent = r.t; ul.append(li); }
      if (it.status === "fail") { const li = document.createElement("li"); li.className = "c-bad"; li.textContent = it.fail; ul.append(li); }
      $("#before").src = it.error ? "" : it.url;
      $("#after").src = it.outUrl || (it.error ? "" : it.url);
      $("#compare").classList.toggle("has-after", !!it.outUrl);
      $("#cap-after").textContent = it.outUrl ? `После: ${it.outW}×${it.outH}, ${fmtBytes(it.out.size)}, ${typeName(it.out.type)}` : "После: нажмите «Подготовить»";
      $("#cap-before").textContent = it.error ? "Не открывается" : `До: ${it.w}×${it.h}, ${fmtBytes(it.size)}, ${typeName(it.type)}`;
      $("#one").disabled = !it.out; $("#one").onclick = () => it.out && save(it.out, it.outName);
    }
  }

  function setPreset(k) {
    state.preset = k; const o = PRESETS[k].out;
    $("#fit").value = o.mode; $("#fmt").value = o.type; $("#quality").value = Math.round(o.q * 100); $("#q-out").value = Math.round(o.q * 100);
    if (o.w) { $("#w").value = o.w; $("#h").value = o.h; }
    for (const it of state.items) if (it.status === "done") { it.status = "new"; }
    render();
  }

  function init() {
    const drop = $("#drop"), input = $("#file");
    $$("[data-preset]").forEach((b) => (b.onclick = () => setPreset(b.dataset.preset)));
    input.onchange = () => { add(input.files); input.value = ""; };
    ["dragenter", "dragover"].forEach((e) => drop.addEventListener(e, (ev) => { ev.preventDefault(); drop.classList.add("over"); }));
    ["dragleave", "drop"].forEach((e) => drop.addEventListener(e, (ev) => { ev.preventDefault(); drop.classList.remove("over"); }));
    drop.addEventListener("drop", (ev) => add(ev.dataTransfer.files));
    window.addEventListener("paste", (ev) => { const f = [...(ev.clipboardData?.files || [])]; if (f.length) add(f); });
    $("#run").onclick = processAll;
    $("#stop").onclick = () => { state.cancel = true; live("Останавливаю после текущего фото…"); };
    $("#clear").onclick = () => { state.items.forEach((x) => { URL.revokeObjectURL(x.url); x.outUrl && URL.revokeObjectURL(x.outUrl); }); state.items = []; state.sel = null; render(); live("Список очищен"); };
    $("#zip").onclick = async () => {
      const done = state.items.filter((x) => x.status === "done");
      if (done.length === 1) return save(done[0].out, done[0].outName);
      save(await zip(done.map((x) => ({ name: x.outName, blob: x.out }))), `disserio-${state.preset}-${done.length}.zip`);
    };
    $("#quality").oninput = () => { $("#q-out").value = $("#quality").value; };
    ["#fit", "#fmt", "#quality", "#w", "#h", "#kb", "#bg"].forEach((s) => $(s).addEventListener("change", () => { state.items.forEach((x) => { if (x.status === "done") x.status = "new"; }); render(); }));
    $("#slider").oninput = (e) => $("#compare").style.setProperty("--cut", e.target.value + "%");
    setPreset(new URLSearchParams(location.search).get("p") in PRESETS ? new URLSearchParams(location.search).get("p") : "kaspi");
  }
  window.__studio = { PRESETS, check, targetSize, crc32 };   // для автотестов
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", init) : init();
})();
