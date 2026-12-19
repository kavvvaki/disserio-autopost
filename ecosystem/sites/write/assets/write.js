/* write.disserio.com — интерфейс поверх engine.js. Текст не покидает браузер. */
(() => {
  "use strict";
  const W = window.WriteEngine, C = window.__W || { s: {} }, S = C.s, $ = (s) => document.querySelector(s);
  const ta = $("#w-text"); if (!W || !ta) return;
  const page = (document.querySelector("[data-page]") || {}).dataset?.page;
  const esc = (t) => t.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]);
  const store = window.__kit?.store || { get: () => null, set: () => {} };
  const KEY = "write:" + page;
  const saved = store.get(KEY); if (saved !== null && saved !== "" && page !== "translit") ta.value = saved;
  const n = (x) => new Intl.NumberFormat(C.lang === "en" ? "en" : C.lang === "kk" ? "kk" : "ru").format(x);
  function copy(btn, text) {
    const done = () => { const o = btn.textContent; btn.textContent = S.copied; setTimeout(() => (btn.textContent = o), 1400); };
    (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).then(done, () => { ta.select(); document.execCommand("copy"); done(); });
  }

  // ---------- корректор ----------
  if (page === "check") {
    const back = $("#w-back"), list = $("#w-notes"), meta = $("#w-meta"), clean = $("#w-clean");
    let res = { issues: [], lang: C.lang }, skipped = new Set(), timer;
    const sig = (x) => x.key + "|" + x.src + "|" + x.s;
    function render() {
      const t = ta.value;
      res = W.check(t, C.lang);
      const iss = res.issues.filter((x) => !skipped.has(sig(x)));
      // подложка: метки по тексту (длинные предложения — фоном, остальное — подчёркиванием)
      const pts = []; iss.forEach((x) => { pts.push([x.s, 1, x]); pts.push([x.e, 0, x]); });
      pts.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
      let h = "", pos = 0; const open = [];
      const tag = (x) => `<mark class="m ${x.type}${x.wide ? " wide" : ""}" data-id="${x.id}">`;
      for (const [p, isOpen, x] of pts) {
        h += esc(t.slice(pos, p)); pos = p;
        if (isOpen) { h += tag(x); open.push(x); }
        else { // закрыть, переоткрыть оставшиеся
          const idx = open.indexOf(x); const rest = open.splice(idx);
          h += "</mark>".repeat(rest.length); rest.shift(); rest.forEach((r) => { h += tag(r); open.push(r); });
        }
      }
      h += esc(t.slice(pos)) + "\n";
      back.innerHTML = h;
      // поля
      list.textContent = "";
      for (const x of iss) {
        const li = document.createElement("li"); li.className = "note " + x.type; li.dataset.id = x.id;
        const shown = x.src.length > 60 ? x.src.slice(0, 57).trimEnd() + "…" : x.src;
        const canFix = x.fix !== null && x.fix !== undefined && !x.wide;
        li.innerHTML = `<p class="nt"></p><p class="nq">${canFix ? "<del></del><ins></ins>" : "<q></q>"}</p><div class="nb"></div>`;
        li.querySelector(".nt").textContent = S["k_" + x.key] || x.key;
        li.querySelector(canFix ? "del" : "q").textContent = canFix ? (shown.replace(/ /g, "·").replace(/\u00A0/g, "·") || "␣") : shown;
        const ins = li.querySelector("ins"); if (ins) ins.textContent = (x.fix || "⌫").replace(/\u00A0/g, "·").replace(/ /g, "·");
        const nb = li.querySelector(".nb");
        if (ins) { const a = document.createElement("button"); a.type = "button"; a.className = "na"; a.textContent = S.fix; a.onclick = () => accept(x); nb.append(a); }
        const sk = document.createElement("button"); sk.type = "button"; sk.className = "ns"; sk.textContent = S.skip; sk.onclick = () => { skipped.add(sig(x)); render(); }; nb.append(sk);
        li.addEventListener("mouseenter", () => hi(x.id, true)); li.addEventListener("mouseleave", () => hi(x.id, false));
        li.addEventListener("click", (e) => { if (e.target.closest("button")) return; ta.focus(); ta.setSelectionRange(x.s, x.e); });
        list.append(li);
      }
      clean.hidden = iss.length > 0 || !t.trim();
      const st = W.stats(t);
      meta.textContent = `${n(st.words)} ${S.count_words} · ${n(st.chars)} ${S.count_chars} · ${n(iss.length)} ${S.count_issues} · ${S.lang_detected}: ${res.lang.toUpperCase()}`;
      $("#w-fixall").disabled = !iss.some((x) => x.type === "typo");
      sync();
    }
    function hi(id, on) { back.querySelectorAll(`[data-id="${id}"]`).forEach((m) => m.classList.toggle("hot", on)); }
    function setText(v, caret) { ta.value = v; store.set(KEY, v); render(); if (caret !== undefined) { ta.focus({ preventScroll: true }); ta.setSelectionRange(caret, caret); } }
    function accept(x) { const t = ta.value; setText(t.slice(0, x.s) + x.fix + t.slice(x.e), x.s + x.fix.length); }
    function sync() { back.scrollTop = ta.scrollTop; autosize(); }
    function autosize() { ta.style.height = "auto"; const h = Math.max(ta.scrollHeight, 260); ta.style.height = h + "px"; back.style.height = h + "px"; }
    ta.addEventListener("input", () => { store.set(KEY, ta.value); clearTimeout(timer); timer = setTimeout(render, 120); });
    ta.addEventListener("scroll", sync);
    window.addEventListener("resize", autosize);
    $("#w-fixall").onclick = () => setText(W.apply(ta.value, res.issues.filter((x) => x.type === "typo" && !skipped.has(sig(x)))));
    $("#w-clear").onclick = () => { skipped.clear(); setText(""); ta.focus(); };
    $("#w-ex").onclick = () => { skipped.clear(); setText(ta.defaultValue); };
    $("#w-copy").onclick = (e) => copy(e.currentTarget, ta.value);
    document.fonts?.ready.then(render); render();
  }

  // ---------- счётчик ----------
  if (page === "counter") {
    const fmtT = (m) => (m < 1 ? `${Math.max(0, Math.round(m * 60))} ${S.s_sec}` : `${Math.round(m * 10) / 10} ${S.s_min}`.replace(".", C.lang === "en" ? "." : ","));
    function upd() {
      const st = W.stats(ta.value);
      const v = { chars: n(st.chars), nospace: n(st.charsNoSpace), words: n(st.words), sent: n(st.sentences), para: n(st.paragraphs), read: fmtT(st.readMin), speak: fmtT(st.speakMin), avg: st.avgSentence, ease: st.readability ?? "—" };
      for (const k in v) $("#st-" + k).textContent = v[k];
      const len = [...ta.value].length;
      document.querySelectorAll("#w-limits li").forEach((li) => {
        let max = +li.dataset.max; if (max === 70 && !/[^\x00-\x7F]/.test(ta.value)) max = 160;
        const p = Math.min(1, len / max); li.querySelector("em").style.width = p * 100 + "%"; li.classList.toggle("over", len > max);
        li.querySelector("small").textContent = `${n(len)} / ${n(max)}`;
      });
      const top = $("#w-top"); top.textContent = "";
      for (const [w, c] of st.top) { const li = document.createElement("li"); li.innerHTML = "<span></span><b></b>"; li.firstChild.textContent = w; li.lastChild.textContent = c; top.append(li); }
    }
    ta.addEventListener("input", () => { store.set(KEY, ta.value); upd(); }); upd();
  }

  // ---------- регистр ----------
  if (page === "case") {
    const hist = [], undo = $("#w-undo"), meta = $("#w-meta");
    const info = () => { const st = W.stats(ta.value); meta.textContent = `${n(st.words)} ${S.count_words} · ${n(st.chars)} ${S.count_chars}`; };
    document.querySelectorAll("[data-op]").forEach((b) => b.addEventListener("click", () => {
      const nv = W.CASE[b.dataset.op](ta.value); if (nv === ta.value) return;
      hist.push(ta.value); if (hist.length > 50) hist.shift(); ta.value = nv; store.set(KEY, nv); undo.disabled = false; info();
    }));
    undo.onclick = () => { if (!hist.length) return; ta.value = hist.pop(); store.set(KEY, ta.value); undo.disabled = !hist.length; info(); };
    $("#w-copy").onclick = (e) => copy(e.currentTarget, ta.value);
    ta.addEventListener("input", () => { store.set(KEY, ta.value); info(); }); info();
  }

  // ---------- транслит ----------
  if (page === "translit") {
    const out = $("#w-out");
    const sys = () => (document.querySelector("input[name=sys]:checked") || {}).value || "icao";
    const upd = () => { out.textContent = W.translit(ta.value, sys()); };
    ta.addEventListener("input", upd); document.querySelectorAll("input[name=sys]").forEach((r) => r.addEventListener("change", upd));
    $("#w-copy").onclick = (e) => copy(e.currentTarget, out.textContent); upd();
  }
})();
