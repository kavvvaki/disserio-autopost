/* DISSERIO Images v2 — проверка и подготовка фото товара под требования площадок всего мира.
   Всё выполняется в браузере: файлы никуда не отправляются. Данные страницы — window.__IMG (язык, строки, площадки). */
(() => {
  "use strict";
  const D = window.__IMG, S = D.s, LANG = D.lang;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const KB = 1024, MB = KB * KB;
  const fmt = (t, o = {}) => t.replace(/\{(\w+)\}/g, (_, k) => (o[k] ?? ""));
  const nf = new Intl.NumberFormat(LANG);
  const store = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };
  const UNITS = D.units; // [КБ, МБ] в языке страницы
  const bytes = (b) => (b >= MB ? nf.format(Math.round((b / MB) * 10) / 10) + " " + UNITS[1] : nf.format(Math.max(1, Math.round(b / KB))) + " " + UNITS[0]);
  const typeName = (t) => ({ "image/jpeg": "JPEG", "image/png": "PNG", "image/webp": "WebP", "image/avif": "AVIF", "image/gif": "GIF", "image/heic": "HEIC", "image/tiff": "TIFF" }[t] || (t || "?").replace("image/", "").toUpperCase());
  const ext = (t) => ({ "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" }[t] || "jpg");
  const live = (m) => { $("#live").textContent = m; };
  const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

  // ---- площадки ----
  const MP = {};
  for (const m of D.mps) MP[m.id] = m;
  MP.limit = { id: "limit", name: S.limit_name, special: "kb", region: "", countries: [], out: { mode: "keep", type: "image/jpeg", q: 0.92 } };
  MP.custom = { id: "custom", name: S.custom_name, special: "size", region: "", countries: [], out: { mode: "pad", w: 1080, h: 1080, type: "image/jpeg", q: 0.9, bg: "#ffffff" } };
  const REAL = D.mps.map((m) => m.id);
  const FEATURED = ["amazon", "ebay", "etsy", "walmart", "aliexpress", "shopee", "tiktok", "google"];

  function ratioText(r) {
    for (let d = 1; d <= 20; d++) { const n = Math.round(r * d); if (n && Math.abs(n / d - r) < 0.004) return `${n}:${d}`; }
    return nf.format(Math.round(r * 100) / 100);
  }
  // правила площадки в одну строку
  function specParts(m) {
    const p = [];
    if (m.special === "kb") return [S.limit_note];
    if (m.special === "size") return [S.custom_note];
    if (m.minW && m.minH) p.push(fmt(S.s_min, { w: m.minW, h: m.minH }));
    if (m.minLong) p.push(fmt(S.s_minlong, { l: m.minLong }));
    if (m.maxW && m.maxH) p.push(fmt(S.s_max, { w: m.maxW, h: m.maxH }));
    if (m.maxLong) p.push(fmt(S.s_maxlong, { l: m.maxLong }));
    if (m.maxMP) p.push(fmt(S.s_maxmp, { v: m.maxMP }));
    if (m.ratio) p.push(fmt(S.s_ratio, { r: ratioText(m.ratio) }));
    if (m.ratioRec) p.push(fmt(S.s_rec, { v: ratioText(m.ratioRec) }));
    if (m.maxBytes) p.push(fmt(S.s_file, { s: bytes(m.maxBytes) }));
    if (m.white) p.push(S.white);
    return p;
  }
  function shortSpec(m) {
    if (m.special) return m.special === "kb" ? "KB" : "px";
    const a = [];
    if (m.ratio) a.push(ratioText(m.ratio)); else if (m.ratioRec) a.push(ratioText(m.ratioRec));
    const mn = m.minW ? `${m.minW}×${m.minH}` : m.minLong ? `${m.minLong}px` : "";
    if (mn) a.push("≥ " + mn);
    return a.join(" · ");
  }

  // ---- страна ----
  const TZ = { "Asia/Almaty": "KZ", "Asia/Qostanay": "KZ", "Asia/Aqtobe": "KZ", "Asia/Aqtau": "KZ", "Asia/Atyrau": "KZ", "Asia/Oral": "KZ", "Asia/Qyzylorda": "KZ",
    "Europe/Moscow": "RU", "Europe/Samara": "RU", "Asia/Yekaterinburg": "RU", "Asia/Novosibirsk": "RU", "Asia/Omsk": "RU", "Asia/Krasnoyarsk": "RU", "Asia/Irkutsk": "RU", "Asia/Vladivostok": "RU", "Europe/Kaliningrad": "RU",
    "Europe/Minsk": "BY", "Asia/Tashkent": "UZ", "Asia/Samarkand": "UZ", "Asia/Bishkek": "KG", "Asia/Yerevan": "AM", "Asia/Tbilisi": "GE", "Asia/Baku": "AZ", "Asia/Dushanbe": "TJ", "Europe/Kyiv": "UA", "Europe/Kiev": "UA", "Europe/Chisinau": "MD",
    "Asia/Ho_Chi_Minh": "VN", "Asia/Saigon": "VN", "Asia/Bangkok": "TH", "Asia/Jakarta": "ID", "Asia/Makassar": "ID", "Asia/Jayapura": "ID", "Asia/Kuala_Lumpur": "MY", "Asia/Singapore": "SG", "Asia/Manila": "PH", "Asia/Hong_Kong": "HK", "Asia/Taipei": "TW",
    "Asia/Shanghai": "CN", "Asia/Tokyo": "JP", "Asia/Seoul": "KR", "Asia/Kolkata": "IN", "Asia/Calcutta": "IN", "Asia/Dubai": "AE", "Asia/Riyadh": "SA", "Africa/Cairo": "EG", "Europe/Istanbul": "TR",
    "Europe/London": "GB", "Europe/Berlin": "DE", "Europe/Paris": "FR", "Europe/Madrid": "ES", "Europe/Rome": "IT", "Europe/Amsterdam": "NL", "Europe/Warsaw": "PL", "Europe/Prague": "CZ", "Europe/Bratislava": "SK", "Europe/Budapest": "HU",
    "Europe/Vienna": "AT", "Europe/Zurich": "CH", "Europe/Stockholm": "SE", "Europe/Oslo": "NO", "Europe/Copenhagen": "DK", "Europe/Helsinki": "FI", "Europe/Brussels": "BE", "Europe/Lisbon": "PT", "Europe/Dublin": "IE",
    "America/New_York": "US", "America/Chicago": "US", "America/Denver": "US", "America/Los_Angeles": "US", "America/Phoenix": "US", "America/Anchorage": "US", "Pacific/Honolulu": "US",
    "America/Toronto": "CA", "America/Vancouver": "CA", "America/Mexico_City": "MX", "America/Sao_Paulo": "BR", "America/Argentina/Buenos_Aires": "AR", "America/Bogota": "CO", "America/Santiago": "CL", "America/Lima": "PE",
    "Australia/Sydney": "AU", "Australia/Melbourne": "AU", "Australia/Perth": "AU", "Australia/Brisbane": "AU", "Pacific/Auckland": "NZ" };
  const LANG_COUNTRY = { ru: "RU", kk: "KZ", uk: "UA", zh: "CN", es: "MX", pt: "BR", id: "ID", vi: "VN", tr: "TR", ar: "AE", de: "DE", fr: "FR", ja: "JP", ko: "KR", it: "IT", pl: "PL", en: "US" };
  function guessCountry() {
    try { const z = Intl.DateTimeFormat().resolvedOptions().timeZone; if (TZ[z]) return TZ[z]; } catch {}
    for (const l of navigator.languages || []) { const m = /-([A-Z]{2})$/.exec(l); if (m) return m[1]; }
    return LANG_COUNTRY[LANG] || "US";
  }
  let regionName = (c) => c;
  try { const dn = new Intl.DisplayNames([LANG], { type: "region" }); regionName = (c) => { try { return dn.of(c) || c; } catch { return c; } }; } catch {}

  // ---- состояние ----
  const st = { country: "US", auto: true, sel: [], items: [], cur: null, view: null, busy: false, cancel: false, ov: { fit: "auto", fmt: "auto", q: 90, bg: "#ffffff", w: 1080, h: 1080, kb: 200 } };
  let uid = 0;

  function localIds(c) {
    const pref = [...((D.top || {})[c] || []), ...(D.locale || [])];
    const ids = REAL.filter((id) => MP[id].countries.includes(c));
    return ids.sort((a, b) => (pref.indexOf(a) < 0 ? 99 : pref.indexOf(a)) - (pref.indexOf(b) < 0 ? 99 : pref.indexOf(b)));
  }
  function order() {
    const loc = localIds(st.country);
    const glob = FEATURED.filter((x) => !loc.includes(x));
    return { loc, glob };
  }

  // ---- правила: проверка одного фото для одной площадки ----
  function check(it, m) {
    const out = [];
    if (it.error) return [{ k: "bad", t: it.error }];
    const { w, h } = it, long = Math.max(w, h);
    if (m.special === "kb") {
      const lim = st.ov.kb * KB;
      out.push(it.size <= lim ? { k: "ok", t: fmt(S.c_bytes_ok, { s: bytes(it.size), l: bytes(lim) }) } : { k: "bad", t: fmt(S.c_bytes_bad, { s: bytes(it.size), l: bytes(lim) }) });
      return out;
    }
    if (m.special === "size") {
      out.push(w === st.ov.w && h === st.ov.h ? { k: "ok", t: fmt(S.c_size_ok, { w, h }) } : { k: "bad", t: `${w}×${h} → ${st.ov.w}×${st.ov.h}` });
      return out;
    }
    let sized = false;
    if (m.minW && (w < m.minW || h < m.minH)) { out.push({ k: "bad", t: fmt(S.c_small, { w, h, mw: m.minW, mh: m.minH }) }); sized = true; }
    if (m.minLong && long < m.minLong) { out.push({ k: "bad", t: fmt(S.c_long_small, { l: long, min: m.minLong }) }); sized = true; }
    if ((m.maxW && w > m.maxW) || (m.maxH && h > m.maxH) || (m.maxLong && long > m.maxLong)) { out.push({ k: "bad", t: fmt(S.c_big, { w, h }) }); sized = true; }
    if (!sized) out.push({ k: "ok", t: fmt(S.c_size_ok, { w, h }) });
    if (m.maxMP && (w * h) / 1e6 > m.maxMP) out.push({ k: "bad", t: fmt(S.c_mp, { v: nf.format(Math.round((w * h) / 1e5) / 10), max: m.maxMP }) });
    if (m.ratio) {
      const r = w / h;
      out.push(Math.abs(r - m.ratio) / m.ratio < 0.01 ? { k: "ok", t: S.c_ratio_ok } : { k: "bad", t: fmt(S.c_ratio_bad, { a: ratioText(r), r: ratioText(m.ratio) }) });
    } else if (m.ratioRec && Math.abs(w / h - m.ratioRec) / m.ratioRec > 0.01) {
      out.push({ k: "warn", t: fmt(S.c_ratio_bad, { a: ratioText(w / h), r: ratioText(m.ratioRec) }) });
    }
    if (m.maxBytes) out.push(it.size <= m.maxBytes ? { k: "ok", t: fmt(S.c_bytes_ok, { s: bytes(it.size), l: bytes(m.maxBytes) }) } : { k: "bad", t: fmt(S.c_bytes_bad, { s: bytes(it.size), l: bytes(m.maxBytes) }) });
    const okTypes = (m.formats || ["jpg", "png", "webp"]).map((f) => ({ jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp", gif: "image/gif", tif: "image/tiff", tiff: "image/tiff", heic: "image/heic" }[f]));
    if (!okTypes.includes(it.type)) out.push({ k: "bad", t: fmt(S.c_format, { f: typeName(it.type), t: typeName(m.out.type) }) });
    const zl = m.zoomLong || m.zoomW;
    if (zl && long < zl) out.push({ k: "warn", t: fmt(S.c_zoom, { z: zl }) });
    if (m.soonMin && (w < m.soonMin.w || h < m.soonMin.h)) out.push({ k: "warn", t: fmt(S.c_soon, { date: new Intl.DateTimeFormat(LANG, { dateStyle: "medium" }).format(new Date(m.soonMin.date)), w: m.soonMin.w, h: m.soonMin.h }) });
    if (m.white) out.push(it.white >= 0.9 ? { k: "ok", t: S.white } : { k: "warn", t: S.c_white });
    return out;
  }
  const verdictOf = (it) => {
    if (it.error) return "fail";
    if (it.status === "work") return "work";
    if (it.status === "fail") return "fail";
    if (it.status === "done") return "done";
    const bad = st.sel.reduce((n, id) => n + check(it, MP[id]).filter((r) => r.k === "bad").length, 0);
    return bad ? "fix" : "ok";
  };
  const badCount = (it) => st.sel.reduce((n, id) => n + check(it, MP[id]).filter((r) => r.k === "bad").length, 0);

  // ---- во что приводим ----
  function plan(it, m) {
    const o = { ...m.out };
    const one = st.sel.length === 1;
    if (st.ov.fit !== "auto") o.mode = st.ov.fit;
    if (st.ov.fmt !== "auto") o.type = st.ov.fmt;
    o.q = st.ov.q / 100;
    if (o.mode === "pad") o.bg = m.out.bg && st.ov.bg === "#ffffff" ? m.out.bg : st.ov.bg;
    if (m.special === "size" || (one && st.ov.fit !== "auto" && (o.mode === "pad" || o.mode === "cover") && !m.out.w)) { o.w = st.ov.w; o.h = st.ov.h; }
    if ((o.mode === "pad" || o.mode === "cover") && !o.w) o.mode = "keep";
    o.maxBytes = m.special === "kb" ? st.ov.kb * KB : m.maxBytes || null;
    if (o.maxBytes && o.type === "image/png") o.type = "image/jpeg";
    const { w, h } = it, long = Math.max(w, h);
    let W, H;
    if (o.mode === "pad" || o.mode === "cover") { W = o.w; H = o.h; }
    else if (o.mode === "long") {
      const target = Math.max(Math.min(long, o.w || long), m.minLong || 1);
      const s = target / long; W = Math.round(w * s); H = Math.round(h * s);
    } else {
      let s = 1;
      if (m.maxW && w * s > m.maxW) s = Math.min(s, m.maxW / w);
      if (m.maxH && h * s > m.maxH) s = Math.min(s, m.maxH / h);
      if (m.maxLong && long * s > m.maxLong) s = Math.min(s, m.maxLong / long);
      if (m.maxMP && w * h * s * s > m.maxMP * 1e6) s = Math.min(s, Math.sqrt((m.maxMP * 1e6) / (w * h)));
      const need = Math.max(m.minW ? m.minW / w : 0, m.minH ? m.minH / h : 0, m.minLong ? m.minLong / long : 0);
      if (need > s) s = need;
      W = Math.round(w * s); H = Math.round(h * s);
    }
    return { o, W: Math.max(1, W), H: Math.max(1, H) };
  }

  function draw(bmp, W, H, o) {
    const c = document.createElement("canvas"); c.width = W; c.height = H;
    const g = c.getContext("2d", { alpha: o.type === "image/png" && o.mode !== "pad" });
    g.imageSmoothingQuality = "high";
    if (o.type !== "image/png" || o.mode === "pad") { g.fillStyle = o.bg || "#ffffff"; g.fillRect(0, 0, W, H); }
    let dw = W, dh = H;
    if (o.mode === "pad" || o.mode === "cover") {
      const s = o.mode === "cover" ? Math.max(W / bmp.width, H / bmp.height) : Math.min(W / bmp.width, H / bmp.height);
      dw = bmp.width * s; dh = bmp.height * s;
    }
    g.drawImage(bmp, (W - dw) / 2, (H - dh) / 2, dw, dh);
    return c;
  }
  const encode = (c, type, q) => new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error(S.v_fail))), type, q));
  async function fit(c, o) {
    let blob = await encode(c, o.type, o.q);
    if (!o.maxBytes || blob.size <= o.maxBytes) return { blob, c };
    let cur = c;
    for (let pass = 0; pass < 8; pass++) {
      let lo = 0.35, hi = Math.min(o.q, 0.95), best = null;
      for (let i = 0; i < 7; i++) { const q = (lo + hi) / 2, b = await encode(cur, o.type, q); if (b.size <= o.maxBytes) { best = b; lo = q; } else hi = q; }
      if (best) return { blob: best, c: cur };
      const n = document.createElement("canvas"); n.width = Math.max(1, Math.round(cur.width * 0.85)); n.height = Math.max(1, Math.round(cur.height * 0.85));
      const g = n.getContext("2d"); g.imageSmoothingQuality = "high"; g.drawImage(cur, 0, 0, n.width, n.height); cur = n;
    }
    throw new Error(S.v_fail);
  }

  // доля «белых» пикселей по краю кадра (для правила о белом фоне главного фото)
  function whiteness(bmp) {
    const s = 64, c = document.createElement("canvas"); c.width = s; c.height = s;
    const g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(bmp, 0, 0, s, s);
    const d = g.getImageData(0, 0, s, s).data; let n = 0, ok = 0;
    for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) {
      if (x > 1 && x < s - 2 && y > 1 && y < s - 2) continue;
      const i = (y * s + x) * 4; n++; if (d[i] >= 248 && d[i + 1] >= 248 && d[i + 2] >= 248) ok++;
    }
    return ok / n;
  }

  async function processItem(it) {
    it.status = "work"; render();
    try {
      const bmp = await createImageBitmap(it.file, { imageOrientation: "from-image" });
      it.res = {};
      for (const id of st.sel) {
        const m = MP[id], { o, W, H } = plan(it, m);
        const { blob, c } = await fit(draw(bmp, W, H, o), o);
        const base = it.name.replace(/\.[^.]+$/, "");
        it.res[id] = { blob, url: URL.createObjectURL(blob), w: c.width, h: c.height, name: `${base}-${id}.${ext(blob.type)}`, folder: slug(m.name) || id };
      }
      bmp.close && bmp.close();
      it.status = "done";
    } catch (e) { it.status = "fail"; it.fail = e.message || String(e); }
  }
  function cc(n, t) { // полоса калибровки как индикатор прогресса
    const k = t ? Math.round((n / t) * 24) : 0;
    $$(".cc i").forEach((x, i) => x.classList.toggle("lit", st.busy && i < k));
    document.documentElement.classList.toggle("busy", st.busy);
  }
  async function processAll() {
    if (st.busy) return;
    const todo = st.items.filter((x) => !x.error);
    if (!todo.length) return;
    st.busy = true; st.cancel = false; render(); cc(0, todo.length);
    let n = 0;
    for (const it of todo) {
      if (st.cancel) break;
      await processItem(it); n++; cc(n, todo.length); live(fmt(S.progress, { n, t: todo.length })); render();
    }
    st.busy = false; cc(0, 0);
    live(st.cancel ? fmt(S.stopped, { n, t: todo.length }) : fmt(S.done, { n, t: todo.length }));
    render();
  }
  function invalidate() { for (const it of st.items) if (it.status === "done" || it.status === "fail") { it.status = "new"; } }

  async function add(files) {
    const list = [...files].filter((f) => f.type.startsWith("image/") || /\.(heic|heif)$/i.test(f.name));
    const skipped = files.length - list.length;
    for (const f of list) {
      const it = { id: ++uid, file: f, name: f.name, size: f.size, type: f.type || "image/heic", status: "new", url: URL.createObjectURL(f), white: 0 };
      try {
        const b = await createImageBitmap(f, { imageOrientation: "from-image" });
        it.w = b.width; it.h = b.height; it.white = whiteness(b); b.close && b.close();
      } catch { it.error = fmt(S.unsupported, { name: f.name, f: typeName(it.type) }); }
      st.items.push(it);
      if (!st.cur) st.cur = it.id;
    }
    render();
    live(fmt(S.added, { n: list.length }) + (skipped ? "; " + fmt(S.skipped, { n: skipped }) : ""));
    if (list.length) { const r = $("#bench").getBoundingClientRect(); if (r.top > innerHeight * 0.6) $("#bench").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" }); }
  }

  // ---- ZIP (store) ----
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
    const size = central.reduce((s, x) => s + x.byteLength, 0), e = new DataView(new ArrayBuffer(22));
    e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, size, true); e.setUint32(16, off, true);
    return new Blob([...parts, ...central, e], { type: "application/zip" });
  }
  function save(blob, name) {
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name;
    document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }
  function outputs() {
    const multi = st.sel.length > 1, files = [];
    for (const it of st.items) if (it.status === "done") for (const id of st.sel) { const r = it.res[id]; if (r) files.push({ name: multi ? `${r.folder}/${r.name}` : r.name, blob: r.blob }); }
    return files;
  }

  // ---- выбор площадок ----
  function toggle(id) {
    if (MP[id].special) st.sel = [id];
    else {
      st.sel = st.sel.filter((x) => !MP[x].special);
      st.sel = st.sel.includes(id) ? st.sel.filter((x) => x !== id) : [...st.sel, id];
      if (!st.sel.length) st.sel = [id];
    }
    if (!st.sel.includes(st.view)) st.view = st.sel[0];
    store.set("img.sel", st.sel.join(","));
    invalidate(); render();
  }
  function tile(id, local) {
    const m = MP[id], b = document.createElement("button");
    b.type = "button"; b.className = "tile" + (local ? " loc" : ""); b.dataset.mp = id;
    b.setAttribute("aria-pressed", String(st.sel.includes(id)));
    b.innerHTML = `<span class="t-name"></span><span class="t-spec"></span><span class="t-tick" aria-hidden="true"></span>`;
    $(".t-name", b).textContent = m.short || m.name; b.title = m.name; $(".t-spec", b).textContent = shortSpec(m);
    b.onclick = () => toggle(id);
    return b;
  }
  function renderTiles() {
    const { loc, glob } = order();
    const L = $("#tiles-local"), G = $("#tiles-global");
    L.replaceChildren(...loc.map((id) => tile(id, true)));
    G.replaceChildren(...glob.map((id) => tile(id, false)));
    // площадку, выбранную из полного списка, показываем среди «мировых», чтобы выбор был виден
    for (const id of st.sel) if (!MP[id].special && !loc.includes(id) && !glob.includes(id)) G.append(tile(id, false));
    $("#grp-local").hidden = !loc.length;
    $("#country-name").textContent = regionName(st.country);
    $("#detected").hidden = !st.auto;
    $$("[data-special]").forEach((b) => b.setAttribute("aria-pressed", String(st.sel.includes(b.dataset.special))));
    $("#selnote").textContent = st.sel.length > 1 ? fmt(S.selected, { n: st.sel.length }) + " · " + S.multi_hint : S.multi_hint;
  }

  // ---- макет-превью (пока нет своих фото) ----
  function frameOf(m) {
    const o = m.out || {};
    if (m.special === "size") return { w: st.ov.w, h: st.ov.h };
    if (o.w && o.h) return { w: o.w, h: o.h };
    if (m.ratio) return { w: 1000, h: Math.round(1000 / m.ratio) };
    if (m.ratioRec) return { w: 1000, h: Math.round(1000 / m.ratioRec) };
    return { w: o.w || 1600, h: o.w || 1600, free: true };
  }
  function renderDemo() {
    const m = MP[st.view], f = frameOf(m), r = f.w / f.h;
    const box = $("#frame");
    box.style.width = (r >= 1 ? 74 : 74 * r) + "%";
    box.style.height = (r >= 1 ? 74 / r : 74) + "%";
    box.style.background = m.out && m.out.bg ? m.out.bg : "#ffffff";
    box.dataset.mode = m.out ? m.out.mode : "pad";
    $("#dim-w").textContent = f.free ? "≤ " + nf.format(f.w) + " px" : nf.format(f.w) + " px";
    $("#dim-h").textContent = f.free ? "" : nf.format(f.h) + " px";
    const tags = [];
    if (m.out && m.out.type) tags.push(typeName(m.out.type));
    if (m.maxBytes) tags.push("≤ " + bytes(m.maxBytes));
    if (m.special === "kb") tags.push("≤ " + bytes(st.ov.kb * KB));
    if (m.white) tags.push(S.white);
    $("#demo-tags").replaceChildren(...tags.map((t) => Object.assign(document.createElement("span"), { textContent: t })));
    $("#demo-cap").textContent = fmt(S.demo_cap, { mp: m.name });
  }

  // ---- предпросмотр «после» для выбранного фото (мгновенно, в уменьшенном виде) ----
  let pvToken = 0;
  async function preview(it, id) {
    const t = ++pvToken, m = MP[id], { o, W, H } = plan(it, m);
    const s = Math.min(1, 900 / Math.max(W, H));
    try {
      const bmp = await createImageBitmap(it.file, { imageOrientation: "from-image" });
      if (t !== pvToken) return;
      const c = draw(bmp, Math.max(1, Math.round(W * s)), Math.max(1, Math.round(H * s)), o);
      bmp.close && bmp.close();
      const a = $("#after"); a.width = c.width; a.height = c.height; a.getContext("2d").drawImage(c, 0, 0);
      fitBox(W, H);
      const r = it.res && it.res[id];
      $("#cap-after").textContent = r ? `${S.after}: ${r.w}×${r.h} · ${bytes(r.blob.size)} · ${typeName(r.blob.type)}` : `${S.after}: ${W}×${H} · ${typeName(o.type)}`;
    } catch {}
  }

  // размер кадра сравнения: вписываем пропорции результата в доступную область, «до» и «после» одного размера
  function fitBox(W, H) {
    const box = $(".cmp-box"), cs = getComputedStyle(box);
    const aw = box.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    const ah = Math.min(innerWidth <= 720 ? 360 : 520, innerHeight * 0.62);
    const s = Math.min(aw / W, ah / H), w = Math.max(1, Math.floor(W * s)), h = Math.max(1, Math.floor(H * s));
    for (const el of [$("#after"), $("#before")]) { el.style.width = w + "px"; el.style.height = h + "px"; }
    box.style.setProperty("--bw", w + "px");
  }
  addEventListener("resize", () => { const a = $("#after"); if (a.width && !$("#cmp").hidden) render(); });

  function renderQueue() {
    const q = $("#queue"); q.textContent = "";
    for (const it of st.items) {
      const v = verdictOf(it), li = document.createElement("li");
      li.className = "q"; if (it.id === st.cur) li.setAttribute("aria-current", "true");
      const label = { done: S.v_done, fail: S.v_fail, work: S.v_work, fix: fmt(S.v_fix, { n: badCount(it) }), ok: S.v_ok }[v];
      li.innerHTML = `<button type="button" class="q-pick"><span class="q-img"></span><span class="q-name"></span><span class="q-meta"></span><span class="q-v v-${v}"></span></button>`;
      if (!it.error) { const im = new Image(); im.src = it.url; im.alt = ""; im.decoding = "async"; $(".q-img", li).append(im); }
      $(".q-name", li).textContent = it.name;
      $(".q-meta", li).textContent = it.error ? "—" : `${it.w}×${it.h} · ${bytes(it.size)}`;
      $(".q-v", li).textContent = label;
      $(".q-pick", li).onclick = () => { st.cur = it.id; render(); };
      q.append(li);
    }
  }
  function renderPanel(it) {
    // требования выбранных площадок
    const spec = $("#spec"); spec.textContent = "";
    for (const id of st.sel) {
      const m = MP[id], li = document.createElement("li");
      li.innerHTML = `<b></b><span></span>`;
      $("b", li).textContent = m.name; $("span", li).textContent = specParts(m).join(" · ");
      if (m.url) {
        const a = document.createElement("a"); a.href = m.url; a.rel = "noopener nofollow"; a.target = "_blank";
        a.textContent = S.open_src + (m.official ? "" : " · " + S.unofficial); a.className = m.official ? "src" : "src warn"; li.append(a);
      }
      spec.append(li);
    }
    // вкладки площадок для сравнения и проверки
    const tabs = $("#tabs"); tabs.hidden = st.sel.length < 2; tabs.textContent = "";
    for (const id of st.sel) {
      const b = document.createElement("button"); b.type = "button"; b.textContent = MP[id].name; b.setAttribute("aria-pressed", String(id === st.view));
      b.onclick = () => { st.view = id; render(); }; tabs.append(b);
    }
    const ul = $("#checks"); ul.textContent = "";
    $("#checks-wrap").hidden = !it;
    if (it) {
      for (const r of check(it, MP[st.view])) { const li = document.createElement("li"); li.className = "c-" + r.k; li.textContent = r.t; ul.append(li); }
      if (it.status === "fail" && it.fail) { const li = document.createElement("li"); li.className = "c-bad"; li.textContent = it.fail; ul.append(li); }
    }
    // настройки
    const m = MP[st.view];
    $("#row-kb").hidden = !st.sel.includes("limit");
    $("#row-size").hidden = !(st.sel.includes("custom") || (st.sel.length === 1 && (st.ov.fit === "pad" || st.ov.fit === "cover") && !(m.out && m.out.w)));
    $("#row-bg").hidden = !(st.ov.fit === "pad" || (st.ov.fit === "auto" && st.sel.some((id) => MP[id].out.mode === "pad")));
    $("#fit-auto").textContent = st.sel.length > 1 ? S.per_mp : ({ pad: S.fit_pad, cover: S.fit_cover, keep: S.fit_keep, long: S.fit_long }[m.out.mode] || S.fit_keep);
    $("#fmt-auto").textContent = st.sel.length > 1 ? S.per_mp : typeName(m.out.type);
  }
  function renderActions() {
    const files = outputs(), done = st.items.filter((x) => x.status === "done").length;
    const can = st.items.some((x) => !x.error);
    for (const b of $$("[data-act=run]")) b.disabled = st.busy || !can;
    for (const b of $$("[data-act=stop]")) b.hidden = !st.busy;
    for (const b of $$("[data-act=zip]")) { b.disabled = st.busy || !files.length; b.textContent = files.length > 1 ? fmt(S.download_all, { n: files.length }) : S.download; }
    $("#clear").disabled = st.busy || !st.items.length;
    $("#count").textContent = st.items.length ? `${st.items.length}` : "";
    document.body.classList.toggle("has-items", st.items.length > 0);
    void done;
  }
  function render() {
    renderTiles();
    const it = st.items.find((x) => x.id === st.cur);
    $("#empty").hidden = st.items.length > 0;
    $("#demo").hidden = !!it; $("#cmp").hidden = !it;
    if (!it) renderDemo();
    else {
      $("#before").src = it.error ? "" : it.url;
      $("#cap-before").textContent = it.error ? S.v_fail : `${S.before}: ${it.w}×${it.h} · ${bytes(it.size)} · ${typeName(it.type)}`;
      if (!it.error) preview(it, st.view);
      const r = it.res && it.res[st.view];
      $("#one").disabled = !r; $("#one").onclick = () => r && save(r.blob, r.name);
    }
    renderQueue(); renderPanel(it); renderActions();
  }

  // ---- окна: все площадки и страна ----
  function openAll() {
    const dlg = $("#dlg-all"), list = $("#all-list"), q = $("#all-q");
    let region = "";
    const chips = $("#all-regions");
    const draw = () => {
      const s = q.value.trim().toLowerCase(); list.textContent = "";
      const ids = REAL.filter((id) => (!region || MP[id].region === region) && (!s || MP[id].name.toLowerCase().includes(s) || MP[id].countries.some((c) => regionName(c).toLowerCase().includes(s))));
      for (const id of ids) {
        const m = MP[id], li = document.createElement("li"), b = document.createElement("button");
        b.type = "button"; b.className = "row"; b.setAttribute("aria-pressed", String(st.sel.includes(id)));
        b.innerHTML = `<span class="r-name"></span><span class="r-where"></span><span class="r-spec"></span>`;
        $(".r-name", b).textContent = m.name;
        $(".r-where", b).textContent = m.countries.includes("*") ? S.r_global : m.countries.slice(0, 6).map(regionName).join(", ") + (m.countries.length > 6 ? " …" : "");
        $(".r-spec", b).textContent = shortSpec(m);
        b.onclick = () => { toggle(id); b.setAttribute("aria-pressed", String(st.sel.includes(id))); };
        li.append(b); list.append(li);
      }
      if (!ids.length) list.innerHTML = `<li class="none">${S.none_found}</li>`;
      $$("button", chips).forEach((c) => c.setAttribute("aria-pressed", String(c.dataset.r === region)));
    };
    chips.onclick = (e) => { const c = e.target.closest("button"); if (c) { region = c.dataset.r; draw(); } };
    q.oninput = draw; q.value = ""; draw(); dlg.showModal(); q.focus();
  }
  function openCountry() {
    const dlg = $("#dlg-country"), list = $("#c-list"), q = $("#c-q");
    const all = [...new Set([st.country, ...REAL.flatMap((id) => MP[id].countries).filter((c) => c !== "*")])].map((c) => [c, regionName(c)]).sort((a, b) => a[1].localeCompare(b[1], LANG));
    const draw = () => {
      const s = q.value.trim().toLowerCase(); list.textContent = "";
      for (const [c, n] of all.filter(([, n]) => !s || n.toLowerCase().includes(s))) {
        const li = document.createElement("li"), b = document.createElement("button"); b.type = "button"; b.className = "row";
        b.setAttribute("aria-pressed", String(c === st.country));
        b.innerHTML = `<span class="r-name"></span><span class="r-spec"></span>`;
        $(".r-name", b).textContent = n; $(".r-spec", b).textContent = localIds(c).map((id) => MP[id].name).join(", ");
        b.onclick = () => { st.country = c; st.auto = false; store.set("img.country", c); dlg.close(); render(); };
        li.append(b); list.append(li);
      }
    };
    q.oninput = draw; q.value = ""; draw(); dlg.showModal(); q.focus();
  }

  // ---- тема ----
  function theme() {
    const order = ["auto", "light", "dark"], btn = $("#theme");
    const apply = (t) => { document.documentElement.dataset.theme = t; btn.dataset.t = t; btn.setAttribute("aria-label", `${S.theme}: ${{ auto: S.theme_system, light: S.theme_light, dark: S.theme_dark }[t]}`); btn.title = btn.getAttribute("aria-label"); };
    apply(store.get("theme") || "auto");
    btn.onclick = () => { const t = order[(order.indexOf(btn.dataset.t) + 1) % 3]; store.set("theme", t); apply(t); };
  }

  // ---- язык: первое посещение корня → язык браузера; дальше — только по выбору ----
  function language() {
    $$("[data-setlang]").forEach((a) => a.addEventListener("click", () => store.set("img.lang", a.dataset.setlang)));
    if (store.get("img.lang") || /bot|crawl|spider|slurp|lighthouse|preview/i.test(navigator.userAgent)) return;
    const want = (navigator.languages || [navigator.language || ""]).map((l) => l.toLowerCase().split("-")[0]).find((l) => D.langs.includes(l));
    if (!want || want === LANG) return;
    if (D.root) { location.replace((want === "en" ? "/" : `/${want}/`) + (D.mp ? `${D.mp}/` : "") + location.hash); return; }
    const bar = $("#suggest"); if (!bar) return;
    const a = $("a", bar); a.href = (want === "en" ? "/" : `/${want}/`) + (D.mp ? `${D.mp}/` : ""); a.dataset.setlang = want;
    a.addEventListener("click", () => store.set("img.lang", want));
    $("span", bar).textContent = fmt(D.suggest[want] || S.suggest, { lang: D.native[want] });
    a.textContent = D.suggestGo[want] || S.suggest_go;
    $("button", bar).onclick = () => { store.set("img.lang", LANG); bar.hidden = true; };
    bar.hidden = false;
  }

  async function detect() {
    const saved = store.get("img.country");
    if (saved) { st.country = saved; st.auto = false; return; }
    st.country = guessCountry();
    try { // точная страна по IP от Cloudflare (тот же домен, без сторонних запросов)
      const ac = new AbortController(); const t = setTimeout(() => ac.abort(), 1500);
      const r = await fetch("/cdn-cgi/trace", { signal: ac.signal, cache: "no-store" }); clearTimeout(t);
      if (r.ok) { const m = /\nloc=([A-Z]{2})\n/.exec("\n" + (await r.text())); if (m && m[1] !== "XX" && m[1] !== "T1" && !store.get("img.country")) { st.country = m[1]; } }
    } catch {}
  }
  function initialSel() {
    if (D.mp && MP[D.mp]) return [D.mp];
    const saved = (store.get("img.sel") || "").split(",").filter((x) => MP[x]);
    if (saved.length) return saved;
    const { loc } = order();
    return [loc[0] || "amazon"];
  }

  function init() {
    theme(); language();
    st.country = store.get("img.country") || guessCountry(); st.auto = !store.get("img.country");
    st.sel = initialSel(); st.view = st.sel[0];
    const drop = $("#drop"), input = $("#file");
    input.onchange = () => { add(input.files); input.value = ""; };
    ["dragenter", "dragover"].forEach((e) => document.addEventListener(e, (ev) => { if (ev.dataTransfer && [...ev.dataTransfer.types].includes("Files")) { ev.preventDefault(); drop.classList.add("over"); } }));
    ["dragleave", "drop"].forEach((e) => document.addEventListener(e, (ev) => { if (e === "dragleave" && ev.relatedTarget) return; drop.classList.remove("over"); }));
    document.addEventListener("drop", (ev) => { if (ev.dataTransfer && ev.dataTransfer.files.length) { ev.preventDefault(); add(ev.dataTransfer.files); } });
    window.addEventListener("paste", (ev) => { const f = [...(ev.clipboardData?.files || [])]; if (f.length) add(f); });
    $$("[data-act=run]").forEach((b) => (b.onclick = processAll));
    $$("[data-act=stop]").forEach((b) => (b.onclick = () => { st.cancel = true; live(S.stopping); }));
    $$("[data-act=zip]").forEach((b) => (b.onclick = async () => {
      const files = outputs(); if (!files.length) return;
      if (files.length === 1) return save(files[0].blob, files[0].name.split("/").pop());
      save(await zip(files), `disserio-images-${st.sel.join("-")}-${files.length}.zip`);
    }));
    $("#clear").onclick = () => { st.items.forEach((x) => { URL.revokeObjectURL(x.url); for (const r of Object.values(x.res || {})) URL.revokeObjectURL(r.url); }); st.items = []; st.cur = null; render(); live(S.cleared); };
    $("#all").onclick = openAll; $("#country").onclick = openCountry;
    $$("dialog [data-close]").forEach((b) => (b.onclick = () => b.closest("dialog").close()));
    $$("dialog").forEach((d) => d.addEventListener("click", (e) => { if (e.target === d) d.close(); }));
    $$("[data-special]").forEach((b) => (b.onclick = () => toggle(b.dataset.special)));
    const bind = (sel, key, num) => { const el = $(sel); el.value = st.ov[key]; el.addEventListener("input", () => { st.ov[key] = num ? Number(el.value) || st.ov[key] : el.value; if (sel === "#quality") $("#q-out").value = el.value; invalidate(); render(); }); };
    bind("#fit", "fit"); bind("#fmt", "fmt"); bind("#quality", "q", true); bind("#bg", "bg"); bind("#w", "w", true); bind("#h", "h", true); bind("#kb", "kb", true);
    $("#slider").oninput = (e) => $("#cmp").style.setProperty("--cut", e.target.value + "%");
    document.addEventListener("keydown", (e) => {
      if (e.target.closest("input,select,textarea,dialog") || !st.items.length) return;
      const i = st.items.findIndex((x) => x.id === st.cur);
      if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); const n = st.items[Math.min(st.items.length - 1, Math.max(0, i + (e.key === "ArrowDown" ? 1 : -1)))]; st.cur = n.id; render(); }
    });
    render();
    detect().then(() => { if (st.auto && !D.mp && !store.get("img.sel")) { const { loc } = order(); st.sel = [loc[0] || "amazon"]; st.view = st.sel[0]; } render(); });
  }
  window.__studio = { MP, check, plan, crc32, ratioText, specParts, st, order, localIds, guessCountry };
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", init) : init();
})();
