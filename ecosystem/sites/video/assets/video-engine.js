/* video.disserio.com — чистые функции: субтитры SRT/VTT, тайминги, пики для волны, WAV, обрезка и нормализация звука.
   Работает в браузере и в Node (тесты). */
(function (root) {
  "use strict";
  const pad = (n, w = 2) => String(Math.floor(n)).padStart(w, "0");
  function fmt(sec, sep = ",") {
    if (!isFinite(sec) || sec < 0) sec = 0;
    let ms = Math.round(sec * 1000); const h = Math.floor(ms / 3600000); ms -= h * 3600000; const m = Math.floor(ms / 60000); ms -= m * 60000; const s = Math.floor(ms / 1000); ms -= s * 1000;
    return `${pad(h)}:${pad(m)}:${pad(s)}${sep}${pad(ms, 3)}`;
  }
  const short = (sec) => { const t = fmt(sec, "."); return t.startsWith("00:") ? t.slice(3) : t; };
  function parseTime(t) {
    const m = String(t).trim().match(/^(?:(\d+):)?(\d{1,2}):(\d{1,2})(?:[.,](\d{1,3}))?$/);
    if (!m) return NaN;
    return (+(m[1] || 0)) * 3600 + (+m[2]) * 60 + (+m[3]) + (m[4] ? +m[4].padEnd(3, "0") / 1000 : 0);
  }
  // SRT и VTT: номер необязателен, NOTE/STYLE пропускаются, переносы строк сохраняются
  function parse(text) {
    const src = String(text).replace(/^\ufeff/, "").replace(/\r\n?/g, "\n");
    const blocks = src.split(/\n{2,}/); const out = [];
    for (const b of blocks) {
      const lines = b.split("\n").filter((l, i, a) => !(i === a.length - 1 && l === ""));
      const ti = lines.findIndex((l) => l.includes("-->"));
      if (ti < 0) continue;
      const [a, rest] = lines[ti].split("-->"); const z = rest.trim().split(/\s+/)[0];
      const start = parseTime(a), end = parseTime(z);
      if (!isFinite(start) || !isFinite(end)) continue;
      out.push({ start, end: Math.max(end, start), text: lines.slice(ti + 1).join("\n").trim() });
    }
    return out.sort((x, y) => x.start - y.start);
  }
  const toSrt = (cues) => cues.map((c, i) => `${i + 1}\n${fmt(c.start)} --> ${fmt(c.end)}\n${c.text}`).join("\n\n") + "\n";
  const toVtt = (cues) => "WEBVTT\n\n" + cues.map((c) => `${fmt(c.start, ".")} --> ${fmt(c.end, ".")}\n${c.text}`).join("\n\n") + "\n";
  const toTxt = (cues) => cues.map((c) => c.text).join("\n");
  function shift(cues, d) { return cues.map((c) => ({ ...c, start: Math.max(0, c.start + d), end: Math.max(0, c.end + d) })); }
  // растяжение: линейное преобразование по двум опорным точкам (для частоты кадров 25↔23.976)
  function scale(cues, k) { return cues.map((c) => ({ ...c, start: c.start * k, end: c.end * k })); }
  // проверка: пересечения, слишком быстрое чтение (символов в секунду), длинные строки, пустые
  function lint(cues, { cps = 17, line = 42 } = {}) {
    const issues = [];
    cues.forEach((c, i) => {
      const dur = c.end - c.start, n = c.text.replace(/\s+/g, " ").length;
      if (!c.text.trim()) issues.push({ i, k: "empty" });
      if (dur <= 0) issues.push({ i, k: "zero" });
      else if (n / dur > cps) issues.push({ i, k: "fast", v: Math.round(n / dur) });
      if (c.text.split("\n").some((l) => l.length > line)) issues.push({ i, k: "long" });
      if (i && c.start < cues[i - 1].end - 0.001) issues.push({ i, k: "overlap" });
    });
    return issues;
  }
  function split(cues, i, at) {
    const c = cues[i]; if (!c || at <= c.start || at >= c.end) return cues;
    const words = c.text.split(/\s+/); const k = Math.max(1, Math.round(words.length * (at - c.start) / (c.end - c.start)));
    return [...cues.slice(0, i), { ...c, end: at, text: words.slice(0, k).join(" ") }, { ...c, start: at, text: words.slice(k).join(" ") }, ...cues.slice(i + 1)];
  }
  function merge(cues, i) {
    if (i < 0 || i >= cues.length - 1) return cues;
    const a = cues[i], b = cues[i + 1];
    return [...cues.slice(0, i), { ...a, end: b.end, text: (a.text + " " + b.text).trim() }, ...cues.slice(i + 2)];
  }
  // разбить длинный текст распознавания на реплики по ~42 символа, не длиннее maxDur
  function fromChunks(chunks, { line = 42, maxDur = 6 } = {}) {
    const out = [];
    for (const ch of chunks) {
      const [s, e] = ch.timestamp || [ch.start, ch.end]; const text = String(ch.text || "").trim();
      if (!text) continue;
      const end = e == null ? s + Math.min(maxDur, Math.max(1.5, text.length / 15)) : e;
      if (text.length <= line * 2 && end - s <= maxDur) { out.push({ start: s, end, text: wrap(text, line) }); continue; }
      const words = text.split(/\s+/); const parts = []; let cur = [];
      for (const w of words) { if ((cur.join(" ") + " " + w).trim().length > line * 2 && cur.length) { parts.push(cur.join(" ")); cur = []; } cur.push(w); }
      if (cur.length) parts.push(cur.join(" "));
      const total = parts.reduce((a, p) => a + p.length, 0); let t = s;
      for (const p of parts) { const d = (end - s) * p.length / total; out.push({ start: t, end: t + d, text: wrap(p, line) }); t += d; }
    }
    return out;
  }
  function wrap(text, line = 42) {
    if (text.length <= line) return text;
    const mid = text.length / 2; let best = -1;
    for (let i = 0; i < text.length; i++) if (text[i] === " " && (best < 0 || Math.abs(i - mid) < Math.abs(best - mid))) best = i;
    return best < 0 ? text : text.slice(0, best) + "\n" + text.slice(best + 1);
  }

  // ---------- звук ----------
  function peaks(ch, n) {
    const out = new Float32Array(n * 2), step = ch.length / n;
    for (let i = 0; i < n; i++) {
      let mn = 1, mx = -1; const a = Math.floor(i * step), b = Math.min(ch.length, Math.floor((i + 1) * step) || a + 1);
      for (let j = a; j < b; j++) { const v = ch[j]; if (v < mn) mn = v; if (v > mx) mx = v; }
      if (a >= b) { mn = 0; mx = 0; }
      out[i * 2] = mn; out[i * 2 + 1] = mx;
    }
    return out;
  }
  function peak(chs) { let m = 0; for (const c of chs) for (let i = 0; i < c.length; i++) { const v = Math.abs(c[i]); if (v > m) m = v; } return m; }
  // обработка: обрезка [a,b), нормализация к пику (дБFS), плавные вход/выход (с), моно
  function process(chs, rate, { a = 0, b = Infinity, normDb = null, fadeIn = 0, fadeOut = 0, mono = false } = {}) {
    const i0 = Math.max(0, Math.floor(a * rate)), i1 = Math.min(chs[0].length, Math.floor(Math.min(b, chs[0].length / rate) * rate));
    let out = chs.map((c) => c.slice(i0, Math.max(i0, i1)));
    if (mono && out.length > 1) { const m = new Float32Array(out[0].length); for (const c of out) for (let i = 0; i < m.length; i++) m[i] += c[i] / out.length; out = [m]; }
    if (normDb != null) { const p = peak(out); if (p > 0) { const g = Math.pow(10, normDb / 20) / p; for (const c of out) for (let i = 0; i < c.length; i++) c[i] *= g; } }
    const len = out[0].length, fi = Math.min(len, Math.floor(fadeIn * rate)), fo = Math.min(len, Math.floor(fadeOut * rate));
    for (const c of out) { for (let i = 0; i < fi; i++) c[i] *= i / fi; for (let i = 0; i < fo; i++) c[len - 1 - i] *= i / fo; }
    return out;
  }
  function wav(chs, rate) {
    const n = chs.length, len = chs[0].length, buf = new ArrayBuffer(44 + len * n * 2), v = new DataView(buf);
    const w = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
    w(0, "RIFF"); v.setUint32(4, 36 + len * n * 2, true); w(8, "WAVE"); w(12, "fmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, n, true);
    v.setUint32(24, rate, true); v.setUint32(28, rate * n * 2, true); v.setUint16(32, n * 2, true); v.setUint16(34, 16, true); w(36, "data"); v.setUint32(40, len * n * 2, true);
    let o = 44; for (let i = 0; i < len; i++) for (let c = 0; c < n; c++) { const s = Math.max(-1, Math.min(1, chs[c][i])); v.setInt16(o, s < 0 ? s * 0x8000 : s * 0x7fff, true); o += 2; }
    return buf;
  }
  // 16 кГц моно для распознавания речи
  function resample(ch, from, to = 16000) {
    if (from === to) return ch;
    const r = from / to, out = new Float32Array(Math.floor(ch.length / r));
    for (let i = 0; i < out.length; i++) { const x = i * r, j = Math.floor(x), f = x - j; out[i] = ch[j] * (1 - f) + (ch[j + 1] ?? ch[j]) * f; }
    return out;
  }

  const api = { fmt, short, parseTime, parse, toSrt, toVtt, toTxt, shift, scale, lint, split, merge, fromChunks, wrap, peaks, peak, process, wav, resample };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.VideoEngine = api;
})(typeof window !== "undefined" ? window : globalThis);
