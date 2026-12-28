/* room.disserio.com — инструменты подготовки: время выступления, телесуфлёр с записью, экзаменационные билеты.
   Текст, список вопросов и видео остаются в браузере. */
(function () {
  "use strict";
  const R = window.RoomEngine, D = JSON.parse(document.getElementById("r-data").textContent), u = D.u, $ = (q) => document.querySelector(q);
  const esc = (x) => String(x ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const tpl = (k, o) => u[k].replace(/\{(\w+)\}/g, (_, x) => o[x]);
  const get = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* */ } };
  const T = "disserio-room-talk", X = "disserio-room-tickets", clock = R.clock;
  const talk = { text: "", wpm: 130, min: 5, size: 56, ...get(T, {}) };
  const num = (el, lo, hi, d) => { const v = parseFloat(String(el.value).replace(",", ".")); return v > 0 ? Math.min(hi, Math.max(lo, v)) : d; };

  function timer() {
    const box = $("#s-text"), pace = $("#s-wpm"), min = $("#s-min"), chips = [...document.querySelectorAll("[data-wpm]")];
    box.value = talk.text; pace.value = talk.wpm; min.value = talk.min;
    const draw = () => {
      talk.text = box.value; talk.wpm = num(pace, 40, 300, 130); talk.min = num(min, 0.5, 240, 5); put(T, talk);
      chips.forEach((b) => b.setAttribute("aria-pressed", +b.dataset.wpm === talk.wpm));
      const p = R.plan(talk.text, talk.wpm, talk.min * 60); $("#s-out").hidden = !p.words; $("#s-measure").disabled = p.words < 20; if (!p.words) return;
      $("#s-time").textContent = clock(p.seconds); $("#s-words").textContent = p.words;
      const v = $("#s-verdict"); v.className = "r-verdict " + (p.extra > 0 ? "is-over" : "is-ok"); v.textContent = p.extra > 0 ? tpl("over", { n: p.extra }) : tpl("under", { t: clock(p.left), n: -p.extra });
      const most = Math.max(...p.parts.map((x) => x.seconds)); $("#s-parts").innerHTML = p.parts.map((x) => `<li><span>${esc(x.text.slice(0, 90))}${x.text.length > 90 ? "…" : ""}</span><i style="--w:${Math.round(x.seconds / most * 100)}%"></i><b>${clock(x.seconds)}</b></li>`).join("");
    };
    [box, pace, min].forEach((e) => e.addEventListener("input", draw)); chips.forEach((b) => (b.onclick = () => { pace.value = b.dataset.wpm; draw(); }));
    let t0 = 0, n = 0; const m = $("#s-mbox");
    $("#s-measure").onclick = () => { const s = R.excerpt(talk.text, 60); n = R.words(s).length; $("#s-read").textContent = s; m.hidden = false; $("#s-measure").hidden = true; t0 = performance.now(); $("#s-done").focus(); };
    $("#s-done").onclick = () => { const sec = (performance.now() - t0) / 1000; m.hidden = true; $("#s-measure").hidden = false; if (sec >= 3) { pace.value = Math.min(300, Math.max(40, Math.round(n / sec * 60))); draw(); } };
    draw();
  }

  function prompter() {
    const box = $("#p-text"), wpm = $("#p-wpm"), size = $("#p-size"), stage = $("#p-stage"), roll = $("#p-roll"), go = $("#p-go"), cam = $("#p-cam"), vid = $("#p-video"), msg = $("#p-msg"), main = $("#p-main");
    box.value = talk.text; wpm.value = talk.wpm; size.value = talk.size;
    const save = () => { talk.text = box.value; talk.wpm = num(wpm, 40, 300, 130); talk.size = +size.value; put(T, talk); go.disabled = !R.words(talk.text).length; };
    [box, wpm, size].forEach((e) => e.addEventListener("input", save)); save();
    let y = 0, last = 0, raf = 0, run = false, count = 0, stream = null, rec = null, chunks = [], href = "";
    const len = () => roll.offsetHeight, total = () => R.words(talk.text).length / talk.wpm * 60;
    const paint = () => { roll.style.transform = `translateY(${-y}px)`; $("#p-left").textContent = tpl("left", { t: clock(Math.max(0, total() * (1 - y / len()))) }); $("#p-now").textContent = talk.wpm; };
    const step = (t) => { if (!run) return; const dt = Math.min(0.1, (t - last) / 1000); last = t; y = Math.min(len(), y + len() / total() * dt); paint(); if (y >= len()) return toggle(false); raf = requestAnimationFrame(step); };
    const toggle = (on = !run) => { if (count) return; if (on && y >= len()) y = 0; run = on; main.textContent = on ? u.pause : u.resume; cancelAnimationFrame(raf); if (on) { last = performance.now(); raf = requestAnimationFrame(step); } };
    const speed = (d) => { talk.wpm = Math.min(300, Math.max(40, talk.wpm + d)); wpm.value = talk.wpm; put(T, talk); paint(); };
    async function open() {
      save(); msg.textContent = ""; $("#p-out").hidden = true; roll.textContent = talk.text; roll.style.fontSize = talk.size + "px"; stage.classList.toggle("is-mirror", $("#p-mirror").checked);
      if (cam.checked) { try { stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" }, audio: true }); vid.srcObject = stream; vid.hidden = false; } catch { stream = null; msg.textContent = u.cam_no; } }
      stage.hidden = false; document.body.style.overflow = "hidden"; y = 0; paint(); main.focus(); stage.requestFullscreen?.().catch(() => {});
      count = 3; const c = $("#p-count"); c.hidden = false; c.textContent = count; main.textContent = u.pause;
      const tick = setInterval(() => { if (stage.hidden) return clearInterval(tick); if (--count > 0) { c.textContent = count; return; } clearInterval(tick); count = 0; c.hidden = true; if (stream) film(); toggle(true); }, 1000);
    }
    function film() {
      chunks = []; try { const type = ["video/mp4", "video/webm"].find((x) => window.MediaRecorder && MediaRecorder.isTypeSupported(x)); rec = new MediaRecorder(stream, type ? { mimeType: type } : {}); } catch { rec = null; msg.textContent = u.cam_no; return; }
      rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
      rec.onstop = () => { const type = rec.mimeType || "video/webm", b = new Blob(chunks, { type }); off(); if (!b.size) return; URL.revokeObjectURL(href); href = URL.createObjectURL(b); $("#p-res").src = href; const a = $("#p-dl"); a.href = href; a.download = "video." + (type.includes("mp4") ? "mp4" : "webm"); $("#p-out").hidden = false; $("#p-out").scrollIntoView({ block: "center" }); };
      rec.start(1000);
    }
    const off = () => { if (stream) stream.getTracks().forEach((t) => t.stop()); stream = null; vid.srcObject = null; vid.hidden = true; };
    function close() { if (stage.hidden) return; count = 0; run = false; cancelAnimationFrame(raf); stage.hidden = true; $("#p-count").hidden = true; document.body.style.overflow = ""; if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); if (rec && rec.state !== "inactive") rec.stop(); else off(); go.focus(); }
    go.onclick = open; main.onclick = () => toggle(); $("#p-close").onclick = close; $("#p-slow").onclick = () => speed(-5); $("#p-fast").onclick = () => speed(5);
    document.addEventListener("fullscreenchange", () => { if (!document.fullscreenElement) close(); });
    addEventListener("keydown", (e) => { if (stage.hidden) return; const k = e.key; if (k === " ") { if (e.target.closest("#p-close,#p-slow,#p-fast")) return; e.preventDefault(); toggle(); } else if (k === "Escape") close(); else if (k === "ArrowUp") { e.preventDefault(); speed(5); } else if (k === "ArrowDown") { e.preventDefault(); speed(-5); } });
    let from = null; stage.addEventListener("wheel", (e) => { y = Math.max(0, Math.min(len(), y + e.deltaY)); paint(); }, { passive: true });
    stage.addEventListener("touchstart", (e) => (from = e.touches[0].clientY), { passive: true }); stage.addEventListener("touchmove", (e) => { const c = e.touches[0].clientY; y = Math.max(0, Math.min(len(), y + from - c)); from = c; paint(); }, { passive: true });
    addEventListener("pagehide", off);
  }

  function tickets() {
    const box = $("#e-list"), per = $("#e-per"), prep = $("#e-prep"), msg = $("#e-msg"), st = { list: "", per: 2, prep: 10, known: [], weak: [], n: 0, last: [], ...get(X, {}) };
    box.value = st.list; per.value = st.per; prep.value = st.prep; let iv = 0;
    const items = () => R.lines(st.list), save = () => { st.list = box.value; st.per = Math.round(num(per, 1, 10, 2)); st.prep = num(prep, 1, 180, 10); put(X, st); rest(); };
    const rest = () => { const all = items(), left = all.filter((q) => !st.known.includes(q)).length; $("#e-rest").textContent = all.length ? (left ? tpl("rest", { n: left, m: all.length }) : u.finished) : ""; $("#e-bar").style.setProperty("--w", all.length ? Math.round((all.length - left) / all.length * 100) + "%" : "0%"); $("#e-reset").hidden = !st.known.length; $("#e-draw").disabled = $("#e-print").disabled = !all.length; $("#e-demo").hidden = !!all.length; };
    [box, per, prep].forEach((e) => e.addEventListener("input", save)); $("#e-demo").onclick = () => { box.value = D.demo.join("\n"); save(); };
    $("#e-draw").onclick = () => {
      save(); const all = items(); msg.textContent = ""; if (all.length < st.per) { msg.textContent = tpl("few", { n: st.per }); return; }
      const got = R.draw(all, { n: st.per, known: st.known, weak: st.weak, last: st.last }); if (!got.length) return rest();
      st.last = got; st.n++; put(X, st); $("#e-card").hidden = false; $("#e-no").textContent = tpl("ticket", { n: st.n });
      $("#e-qs").innerHTML = got.map((q, i) => `<li><p>${esc(q)}</p><div class="r-row"><button type="button" class="r-btn r-sm" data-i="${i}" data-k="known">${esc(u.know)}</button><button type="button" class="r-btn r-sm" data-i="${i}" data-k="weak">${esc(u.shaky)}</button></div></li>`).join("");
      const end = Date.now() + st.prep * 60000, tick = () => { const s = Math.max(0, Math.round((end - Date.now()) / 1000)); $("#e-clock").textContent = clock(s); $("#e-clock").classList.toggle("is-over", !s); if (!s) clearInterval(iv); }; clearInterval(iv); tick(); iv = setInterval(tick, 500); $("#e-card").scrollIntoView({ block: "nearest" });
    };
    $("#e-qs").onclick = (e) => { const b = e.target.closest("[data-k]"); if (!b) return; const q = st.last[+b.dataset.i]; st.known = st.known.filter((x) => x !== q); st.weak = st.weak.filter((x) => x !== q); st[b.dataset.k].push(q); put(X, st); b.parentNode.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b)); rest(); };
    $("#e-reset").onclick = () => { st.known = []; st.weak = []; st.last = []; st.n = 0; put(X, st); clearInterval(iv); $("#e-card").hidden = true; msg.textContent = ""; rest(); };
    $("#e-print").onclick = () => { save(); const d = R.deal(items(), st.per); $("#e-sheet").innerHTML = d.map((t, i) => `<section><h3>${esc(tpl("ticket", { n: i + 1 }))}</h3><ol>${t.map((q) => `<li>${esc(q)}</li>`).join("")}</ol></section>`).join(""); print(); };
    rest();
  }
  ({ "speech-timer": timer, teleprompter: prompter, "exam-tickets": tickets })[D.tool]?.();
})();
