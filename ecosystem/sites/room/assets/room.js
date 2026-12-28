/* room.disserio.com — репетиция: вопросы по очереди, таймер, ответ текстом или голосом, разбор по измеримым признакам.
   Микрофон — только после нажатия «Начать» в голосовом режиме и разрешения браузера; запись живёт в памяти страницы. */
(function () {
  "use strict";
  const R = window.RoomEngine, D = JSON.parse(document.getElementById("r-data").textContent), s = D.s, lang = D.lang;
  const $ = (q) => document.querySelector(q);
  const esc = (x) => String(x ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const tpl = (k, o) => String(s[k] || "").replace(/\{(\w+)\}/g, (_, x) => o[x]);
  const loc = ({ kk: "kk-KZ", en: "en-GB", ru: "ru-RU" }[lang] || lang);
  const KEY = "disserio-room-v1";
  let st = null, timer = 0, stream = null, rec = null, chunks = [], seed = Date.now() % 100000;
  const cfg = () => ({ sc: (document.querySelector("[name=sc]:checked") || {}).value || "defense", count: +$("#r-count").value, limit: +$("#r-limit").value, mat: $("#r-mat").value, points: $("#r-points").value.split("\n").map((x) => x.trim()).filter(Boolean), voice: (document.querySelector("[name=mode]:checked") || {}).value === "voice" });
  try { const saved = JSON.parse(localStorage.getItem(KEY)) || {}; if (saved.cfg) { const c = saved.cfg; const r = document.querySelector(`[name=sc][value="${c.sc}"]`); if (r) r.checked = true; $("#r-count").value = c.count; $("#r-limit").value = c.limit; $("#r-mat").value = c.mat || ""; $("#r-points").value = (c.points || []).join("\n"); } } catch { /* */ }
  document.querySelectorAll("[name=mode]").forEach((r) => r.addEventListener("change", () => ($("#r-vnote").hidden = !cfg().voice)));
  { const q = new URLSearchParams(location.search).get("sc"), r = q && document.querySelector(`[name=sc][value="${CSS.escape(q)}"]`); if (r) r.checked = true; }
  const show = (id) => ["#r-setup", "#r-session", "#r-report"].forEach((q) => ($(q).hidden = q !== id));

  async function micOn() {
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }); }
    catch { stream = null; $("#r-msg").textContent = s.rec_denied; return false; }
    $("#r-mic").hidden = false; return true;
  }
  function micOff() {
    if (rec && rec.state !== "inactive") rec.stop();
    if (stream) stream.getTracks().forEach((t) => t.stop()); stream = null; $("#r-mic").hidden = true; st && (st.voice = false); $("#r-answrap").hidden = false;
  }
  $("#r-micoff").onclick = micOff;
  addEventListener("pagehide", micOff);

  $("#r-form").addEventListener("submit", async (e) => {
    e.preventDefault(); const c = cfg();
    try { localStorage.setItem(KEY, JSON.stringify({ ...(JSON.parse(localStorage.getItem(KEY)) || {}), cfg: c })); } catch { /* */ }
    const qs = R.pick(D.bank[c.sc], { count: c.count, material: c.mat, seed });
    st = { ...c, qs, i: 0, answers: [] };
    show("#r-session"); $("#r-msg").textContent = "";
    if (c.voice) { const okm = await micOn(); st.voice = okm; }
    $("#r-answrap").hidden = !!st.voice; ask();
  });
  function ask() {
    clearInterval(timer); const q = st.qs[st.i];
    $("#r-qn").textContent = tpl("q", { i: st.i + 1, n: st.qs.length }); $("#r-q").textContent = q; $("#r-ans").value = ""; $("#r-next").textContent = st.i === st.qs.length - 1 ? s.finish : s.next_;
    st.t0 = performance.now(); const ring = $("#r-ring"), L = 2 * Math.PI * 54; ring.style.strokeDasharray = L;
    const tick = () => { const el = (performance.now() - st.t0) / 1000, left = Math.max(0, st.limit - el); $("#r-time").textContent = Math.ceil(left); ring.style.strokeDashoffset = L * (1 - left / st.limit); $(".r-qwrap").classList.toggle("is-over", left === 0); if (left === 0) $("#r-msg").textContent = s.time_up; };
    tick(); timer = setInterval(tick, 250);
    if (st.voice && stream) { chunks = []; rec = new MediaRecorder(stream); rec.ondataavailable = (ev) => ev.data.size && chunks.push(ev.data); rec.start(); }
    else if (!st.voice) setTimeout(() => $("#r-ans").focus(), 50);
  }
  async function stopRec() { if (!rec || rec.state === "inactive") return null; return new Promise((res) => { rec.onstop = () => res(new Blob(chunks, { type: rec.mimeType || "audio/webm" })); rec.stop(); }); }
  async function next(skip) {
    clearInterval(timer); const sec = Math.round((performance.now() - st.t0) / 100) / 10, q = st.qs[st.i];
    const a = { q, sec, text: skip ? "" : $("#r-ans").value.trim(), skipped: !!skip };
    if (st.voice) a.audio = await stopRec();
    if (!skip && a.text) a.m = R.metrics(a.text, sec, { fillers: s.fillers, points: st.points });
    st.answers.push(a); $("#r-msg").textContent = "";
    if (++st.i < st.qs.length) ask(); else finish();
  }
  $("#r-next").onclick = () => next(false); $("#r-skip").onclick = () => next(true);
  $("#r-ans").addEventListener("keydown", (e) => { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) next(false); });

  async function finish() {
    if (stream) micOff();
    // паузы и длительность речи — по громкости записи
    for (const a of st.answers) if (a.audio && a.audio.size) {
      try { const ctx = new (window.AudioContext || window.webkitAudioContext)({ sampleRate: 16000 }); const ab = await ctx.decodeAudioData(await a.audio.arrayBuffer()); a.pcm = ab.getChannelData(0); a.rate = ab.sampleRate; a.vad = R.vad(a.pcm, a.rate); ctx.close(); } catch { /* */ }
    }
    report(); show("#r-report");
  }
  function report() {
    const sum = R.summary(st.answers), voice = st.answers.some((a) => a.vad);
    let prev = null; try { prev = (JSON.parse(localStorage.getItem(KEY)) || {})["last_" + st.sc]; } catch { /* */ }
    const pauses = st.answers.reduce((x, a) => x + (a.vad ? a.vad.pauses : 0), 0), speech = st.answers.reduce((x, a) => x + (a.vad ? a.vad.speech : 0), 0);
    const tiles = [[s.r_answers, `${sum.answers} / ${st.answers.length}`], [s.r_wpm, sum.wpm || "—"], [s.r_fill, sum.answers ? sum.fillersPer100 : "—"], [s.r_points, sum.points ? `${sum.covered} / ${sum.points}` : "—"]];
    if (voice) tiles.push([s.r_pauses, pauses], [s.r_speech, `${Math.round(speech)} ${s.sec}`]);
    $("#r-kpi").innerHTML = tiles.map(([k, v]) => `<div><b>${esc(v)}</b><span>${esc(k)}</span></div>`).join("");
    const cmp = sum.answers ? R.compare(prev, sum) : null;
    $("#r-vs").textContent = cmp ? `${s.r_vs}: ${s.r_wpm} ${cmp.wpm >= 0 ? "+" : ""}${cmp.wpm}; ${s.r_fill} ${cmp.fillersPer100 >= 0 ? "+" : ""}${cmp.fillersPer100.toLocaleString(loc)}` : "";
    if (sum.answers) try { const o = JSON.parse(localStorage.getItem(KEY)) || {}; o["last_" + st.sc] = sum; localStorage.setItem(KEY, JSON.stringify(o)); } catch { /* */ }
    $("#r-trbox").hidden = !st.answers.some((a) => a.pcm && !a.text);
    $("#r-items").innerHTML = st.answers.map((a) => {
      const adv = a.m ? R.advice(a.m, st.limit) : [];
      return `<li><h3>${esc(a.q)}</h3>${a.skipped ? `<p class="r-mute">${esc(s.skip)}</p>` : a.text ? `<blockquote>${esc(a.text)}</blockquote>` : ""}
<div class="r-meta">${a.m ? `<span>${esc(D.u.words)}: ${a.m.words}</span><span>${esc(s.r_wpm)}: ${a.m.wpm}</span>` : ""}<span>${a.sec} ${s.sec}</span>${a.vad ? `<span>${esc(s.r_pauses)}: ${a.vad.pauses}</span>` : ""}${a.m && a.m.fillersTotal ? `<span class="r-warn">${Object.entries(a.m.fillers).map(([k, v]) => `«${esc(k)}» ×${v}`).join(", ")}</span>` : ""}</div>
${a.m && a.m.coverage.length ? `<ul class="r-cov">${a.m.coverage.map((c) => `<li class="${c.ok ? "ok" : "no"}">${c.ok ? "✓" : "—"} ${esc(c.p)} <small>${esc(c.ok ? s.heard : s.missed)}</small></li>`).join("")}</ul>` : ""}
${a.m ? `<p class="r-adv">${(adv.length ? adv : ["good"]).map((k) => esc(s["a_" + k])).join(" ")}</p>` : ""}${D.tips[a.q] ? `<p class="r-tip"><b>${esc(D.u.tip)}.</b> ${esc(D.tips[a.q])}</p>` : ""}</li>`;
    }).join("");
  }
  // распознавание голосовых ответов — Whisper в отдельном потоке, по кнопке
  $("#r-tr").onclick = async () => {
    const todo = st.answers.filter((a) => a.pcm && !a.text); if (!todo.length) return;
    const w = new Worker($("script[src*='room.js']").src.replace(/room\.js.*$/, "asr-worker.js"), { type: "module" }), files = {}; const msg = $("#r-trmsg"); $("#r-tr").disabled = true;
    const run = (a) => new Promise((res, rej) => { w.onmessage = (e) => { const m = e.data; if (m.type === "load") { files[m.file] = m; const t = Object.values(files).reduce((x, f) => [x[0] + f.loaded, x[1] + f.total], [0, 0]); msg.textContent = tpl("tr_load", { p: Math.round(100 * t[0] / t[1]) }); } if (m.type === "ready") msg.textContent = s.tr_run; if (m.type === "done") res(m.text); if (m.type === "error") rej(new Error(m.message)); };
      w.postMessage({ type: "run", model: "onnx-community/whisper-base", language: D.wl, audio: a.pcm }); });
    try { for (const a of todo) { a.text = (await run(a)).trim(); a.m = R.metrics(a.text, a.vad ? Math.max(a.vad.speech, 1) : a.sec, { fillers: s.fillers, points: st.points }); } msg.textContent = ""; report(); }
    catch (err) { msg.textContent = tpl("tr_err", { e: err.message }); } finally { w.terminate(); $("#r-tr").disabled = false; }
  };
  $("#r-again").onclick = () => { st.i = 0; st.answers = []; show("#r-session"); st.voice = cfg().voice; (st.voice ? micOn() : Promise.resolve(false)).then((ok) => { st.voice = ok; $("#r-answrap").hidden = !!st.voice; ask(); }); };
  $("#r-new").onclick = () => { seed++; show("#r-setup"); };
  $("#r-dl").onclick = () => {
    const sum = R.summary(st.answers), lines = [s.report, new Date().toLocaleString(loc), "", `${s.r_wpm}: ${sum.wpm}`, `${s.r_fill}: ${sum.fillersPer100}`, `${s.r_points}: ${sum.covered}/${sum.points}`, ""];
    st.answers.forEach((a, i) => { lines.push(`${i + 1}. ${a.q}`, a.text || "—", a.m ? R.advice(a.m, st.limit).map((k) => "• " + s["a_" + k]).join("\n") : "", ""); });
    const b = new Blob([lines.join("\n")], { type: "text/plain" }), x = document.createElement("a"); x.href = URL.createObjectURL(b); x.download = "rehearsal.txt"; document.body.appendChild(x); x.click(); setTimeout(() => { URL.revokeObjectURL(x.href); x.remove(); }, 800);
  };
})();
