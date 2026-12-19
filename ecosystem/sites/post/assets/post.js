/* post.disserio.com — интерфейс. Данные планера — в localStorage этого браузера. */
(function () {
  "use strict";
  const P = window.PostEngine, C = window.__P || {}, s = C.s || {}, lang = C.lang || "ru", NETS = C.nets || {};
  const $ = (q, r = document) => r.querySelector(q);
  const KEY = "disserio-post-v1";
  const esc = (x) => String(x ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const store = {
    get() { try { return JSON.parse(localStorage.getItem(KEY)) || null; } catch { return null; } },
    set(v) { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch { /* приватный режим */ } },
  };
  let posts = store.get();
  if (!Array.isArray(posts)) { const t = new Date(); posts = [{ id: "p" + Date.now().toString(36), net: "instagram", date: P.ymd(t), time: "19:00", status: "draft", text: s.sample || "", media: true }]; store.set(posts); }
  const save = () => store.set(posts);
  const uid = () => "p" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const fmtD = (d, o) => d.toLocaleDateString(lang === "kk" ? "kk-KZ" : lang === "en" ? "en-GB" : "ru-RU", o);
  function download(name, text, type) { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500); }
  function exports() {
    const i = $("#p-ics"), c = $("#p-csv");
    if (i) i.onclick = () => download("disserio-posts.ics", P.ics(posts), "text/calendar");
    if (c) c.onclick = () => download("disserio-posts.csv", P.csv(posts), "text/csv");
  }
  const page = ($("[data-page]") || {}).dataset?.page;

  // ---------- планер недели ----------
  if (page === "plan") {
    const q = new URLSearchParams(location.search).get("d");
    let anchor = q && /^\d{4}-\d{2}-\d{2}$/.test(q) ? new Date(q + "T12:00") : new Date();
    let cur = null;
    const week = $("#p-week"), ed = $("#p-edit");
    function render() {
      const days = P.weekDays(anchor), today = P.ymd(new Date());
      $("#p-range").textContent = `${fmtD(days[0], { day: "numeric", month: "short" })} — ${fmtD(days[6], { day: "numeric", month: "short", year: "numeric" })}`;
      week.innerHTML = days.map((d, i) => {
        const k = P.ymd(d), list = posts.filter((p) => p.date === k).sort((a, b) => (a.time || "").localeCompare(b.time || ""));
        return `<div class="p-day-col${k === today ? " is-today" : ""}" data-date="${k}"><div class="p-dh"><span>${esc((s.wd || [])[i])}</span><b>${d.getDate()}</b><button type="button" class="p-add" data-add="${k}" aria-label="${esc(s.new)} ${k}">+</button></div>
<div class="p-drop">${list.map((p) => { const L = P.length(p.text, p.net, p.media); return `<div role="button" tabindex="0" class="p-card${p.id === cur ? " is-on" : ""}${L.over || L.tagsOver ? " is-over" : ""}" draggable="true" data-id="${p.id}" data-net="${p.net}" data-st="${p.status}"><span class="p-ct"><i></i>${esc(NETS[p.net] || p.net)} · ${esc(p.time || "")}</span><span class="p-cx">${esc((p.text || "").split("\n")[0].slice(0, 70)) || "…"}</span></div>`; }).join("") || `<span class="p-empty">${esc(s.empty)}</span>`}</div></div>`;
      }).join("");
    }
    function open(id) {
      cur = id; const p = posts.find((x) => x.id === id); render();
      if (!p) { ed.hidden = true; return; }
      ed.hidden = false; $("#e-net").value = p.net; $("#e-date").value = p.date; $("#e-time").value = p.time || ""; $("#e-status").value = p.status || "draft"; $("#e-text").value = p.text; $("#e-media").checked = !!p.media;
      preview(p);
    }
    function preview(p) {
      const L = P.length(p.text, p.net, p.media), fr = $("#p-prev-frame");
      fr.dataset.net = p.net; fr.classList.toggle("has-media", !!p.media);
      $("#pv-text").innerHTML = esc(p.text).replace(/(^|\s)(#[\p{L}\p{N}_]+)/gu, '$1<span class="pv-tag">$2</span>').replace(/\n/g, "<br>");
      const c = $("#e-count"); c.className = L.over || L.tagsOver ? "is-bad" : "";
      c.textContent = `${L.len} / ${L.limit} ${s.chars}` + (L.tags ? ` · ${L.tags} ${s.tags}` : "") + (L.over ? ` — ${s.over}` : L.tagsOver ? ` — ${s.tags_over}` : "");
    }
    function upd() {
      const p = posts.find((x) => x.id === cur); if (!p) return;
      Object.assign(p, { net: $("#e-net").value, date: $("#e-date").value || p.date, time: $("#e-time").value, status: $("#e-status").value, text: $("#e-text").value, media: $("#e-media").checked });
      save(); preview(p);
      const days = P.weekDays(anchor).map(P.ymd); if (!days.includes(p.date)) anchor = new Date(p.date + "T12:00");
      const ta = document.activeElement; render(); if (ta && ta.id) $("#" + ta.id)?.focus();
    }
    ["#e-net", "#e-date", "#e-time", "#e-status", "#e-media"].forEach((q) => $(q).addEventListener("change", upd));
    $("#e-text").addEventListener("input", () => { const p = posts.find((x) => x.id === cur); if (!p) return; p.text = $("#e-text").value; save(); preview(p); clearTimeout(upd.t); upd.t = setTimeout(() => { upd.t = 0; render(); }, 250); });
    // отложенная перерисовка не должна заменять карточку, пока её тянут мышью
    let late = false;
    week.addEventListener("pointerdown", () => { if (upd.t) { clearTimeout(upd.t); upd.t = 0; late = true; } });
    const flush = () => { if (late) { late = false; render(); } };
    document.addEventListener("pointerup", () => setTimeout(flush, 0)); week.addEventListener("dragend", flush);
    $("#e-del").onclick = () => { posts = posts.filter((x) => x.id !== cur); save(); cur = null; ed.hidden = true; render(); };
    week.addEventListener("click", (e) => {
      const a = e.target.closest("[data-add]"); if (a) { const p = { id: uid(), net: "instagram", date: a.dataset.add, time: "10:00", status: "draft", text: "", media: false }; posts.push(p); save(); open(p.id); $("#e-text").focus(); return; }
      const c = e.target.closest(".p-card"); if (c) { open(c.dataset.id); ed.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "nearest" }); }
    });
    // перетаскивание между днями (мышь) + Alt+←/→ с клавиатуры
    week.addEventListener("dragstart", (e) => { const c = e.target.closest(".p-card"); if (!c) return; e.dataTransfer.setData("text/plain", c.dataset.id); e.dataTransfer.effectAllowed = "move"; c.classList.add("is-drag"); });
    week.addEventListener("dragend", () => week.querySelectorAll(".is-drop").forEach((x) => x.classList.remove("is-drop")));
    week.addEventListener("dragover", (e) => { const col = e.target.closest(".p-day-col"); if (!col) return; e.preventDefault(); week.querySelectorAll(".is-drop").forEach((x) => x !== col && x.classList.remove("is-drop")); col.classList.add("is-drop"); });
    week.addEventListener("drop", (e) => { const col = e.target.closest(".p-day-col"); if (!col) return; e.preventDefault(); const p = posts.find((x) => x.id === e.dataTransfer.getData("text/plain")); if (p) { p.date = col.dataset.date; save(); cur === p.id ? open(p.id) : render(); } });
    week.addEventListener("keydown", (e) => {
      const c = e.target.closest(".p-card"); if (c && !e.altKey && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); open(c.dataset.id); week.querySelector(`[data-id="${c.dataset.id}"]`)?.focus(); return; }
      if (!c || !e.altKey || !/Arrow(Left|Right)/.test(e.key)) return;
      e.preventDefault(); const p = posts.find((x) => x.id === c.dataset.id), d = new Date(p.date + "T12:00"); d.setDate(d.getDate() + (e.key === "ArrowLeft" ? -1 : 1)); p.date = P.ymd(d); save();
      if (!P.weekDays(anchor).map(P.ymd).includes(p.date)) anchor = d; open(p.id); week.querySelector(`[data-id="${p.id}"]`)?.focus();
    });
    $("#p-prev").onclick = () => { anchor.setDate(anchor.getDate() - 7); render(); };
    $("#p-next").onclick = () => { anchor.setDate(anchor.getDate() + 7); render(); };
    $("#p-today").onclick = () => { anchor = new Date(); render(); };
    render(); exports();
    const td = week.querySelector(".is-today"); if (td && week.scrollWidth > week.clientWidth) week.scrollLeft = td.offsetLeft - 8;
    const first = posts.find((p) => P.weekDays(anchor).map(P.ymd).includes(p.date)); if (first) open(first.id);
  }

  // ---------- месяц ----------
  if (page === "cal") {
    let anchor = new Date(); anchor.setDate(1); let sel = P.ymd(new Date());
    function render() {
      const grid = P.monthGrid(anchor), m = anchor.getMonth(), today = P.ymd(new Date());
      $("#c-title").textContent = fmtD(anchor, { month: "long", year: "numeric" });
      $("#c-grid").innerHTML = (s.wd || []).map((w) => `<span class="p-wd">${esc(w)}</span>`).join("") + grid.map((d) => {
        const k = P.ymd(d), list = posts.filter((p) => p.date === k);
        return `<button type="button" class="p-mc${d.getMonth() !== m ? " is-out" : ""}${k === today ? " is-today" : ""}${k === sel ? " is-on" : ""}" data-date="${k}"><b>${d.getDate()}</b><span class="p-dots">${list.slice(0, 6).map((p) => `<i data-net="${p.net}" title="${esc(NETS[p.net] || p.net)}"></i>`).join("")}</span>${list.length ? `<small>${list.length}</small>` : ""}</button>`;
      }).join("");
      const list = posts.filter((p) => p.date === sel).sort((a, b) => (a.time || "").localeCompare(b.time || ""));
      $("#c-day").innerHTML = `<h2>${esc(s.c_day)}: ${esc(fmtD(new Date(sel + "T12:00"), { day: "numeric", month: "long" }))}</h2>` + (list.length ? `<ul>${list.map((p) => `<li data-net="${p.net}"><b>${esc(p.time || "")} · ${esc(NETS[p.net] || p.net)}</b> <span class="p-st">${esc(s["st_" + (p.status || "draft")])}</span><p>${esc((p.text || "").slice(0, 160))}</p></li>`).join("")}</ul>` : `<p>${esc(s.c_none)}</p>`) + `<a class="p-btn" href="./${lang === "ru" ? "../" : "../"}?d=${sel}">${esc(s.c_open)}</a>`;
    }
    $("#c-grid").addEventListener("click", (e) => { const b = e.target.closest("[data-date]"); if (b) { sel = b.dataset.date; render(); } });
    $("#c-prev").onclick = () => { anchor.setMonth(anchor.getMonth() - 1); render(); };
    $("#c-next").onclick = () => { anchor.setMonth(anchor.getMonth() + 1); render(); };
    $("#c-today").onclick = () => { anchor = new Date(); anchor.setDate(1); sel = P.ymd(new Date()); render(); };
    render(); exports();
  }

  // ---------- хештеги ----------
  if (page === "tags") {
    const run = () => {
      const tags = P.hashtags($("#h-words").value, { lang });
      $("#h-chips").innerHTML = tags.map((t) => `<span>${esc(t)}</span>`).join("");
      $("#h-count").textContent = (s.h_count || "{n}").replace("{n}", tags.length);
      $("#h-out").textContent = [$("#h-hook").value.trim(), "", "…", "", $("#h-cta").value.trim(), "", tags.join(" ")].join("\n").replace(/\n{3,}/g, "\n\n").trim();
    };
    ["#h-words", "#h-hook", "#h-cta"].forEach((q) => $(q).addEventListener("input", run));
    $("#h-copy").onclick = async () => { try { await navigator.clipboard.writeText($("#h-out").textContent); $("#h-copy").textContent = s.h_copied; setTimeout(() => ($("#h-copy").textContent = s.h_copy), 1500); } catch { /* нет доступа к буферу */ } };
    run();
  }

  // ---------- страница ссылок ----------
  if (page === "bio") {
    const data = () => ({ name: $("#b-name").value, bio: $("#b-bio").value, dark: $("#b-dark").checked, accent: $("#b-acc").value, lang,
      links: $("#b-links").value.split("\n").map((l) => { const i = l.lastIndexOf("|"); return i < 0 ? null : { title: l.slice(0, i).trim(), url: l.slice(i + 1).trim() }; }).filter(Boolean) });
    const run = () => { $("#b-frame").srcdoc = P.bioPage(data()); };
    ["#b-name", "#b-bio", "#b-links", "#b-dark", "#b-acc"].forEach((q) => $(q).addEventListener("input", run));
    $("#b-dl").onclick = () => download("index.html", P.bioPage(data()), "text/html");
    run();
  }

  // ---------- UTM ----------
  if (page === "utm") {
    const HK = "disserio-utm-v1";
    let hist = []; try { hist = JSON.parse(localStorage.getItem(HK)) || []; } catch { /* */ }
    const showHist = () => { $("#u-hist").innerHTML = hist.map((h) => `<li><code>${esc(h)}</code></li>`).join(""); };
    const run = () => {
      const r = P.utm($("#u-url").value, { source: $("#u-src").value, medium: $("#u-med").value, campaign: $("#u-camp").value, term: $("#u-term").value, content: $("#u-cont").value });
      const w = $("#u-warn");
      if (r.error) { $("#u-out").textContent = ""; w.textContent = s.u_bad; return null; }
      $("#u-out").textContent = r.url; w.textContent = r.miss.length ? (s.u_miss || "").replace("{m}", r.miss.map((m) => "utm_" + m).join(", ")) : ""; return r.url;
    };
    document.querySelectorAll("[data-page=utm] input").forEach((i) => i.addEventListener("input", run));
    $("#u-copy").onclick = async () => { const u = run(); if (!u) return; try { await navigator.clipboard.writeText(u); } catch { /* */ } hist = [u, ...hist.filter((x) => x !== u)].slice(0, 5); try { localStorage.setItem(HK, JSON.stringify(hist)); } catch { /* */ } showHist(); $("#u-copy").textContent = s.h_copied; setTimeout(() => ($("#u-copy").textContent = s.h_copy), 1500); };
    run(); showHist();
  }
})();
