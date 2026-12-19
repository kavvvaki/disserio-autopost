/* dev.disserio.com — интерфейс рабочего места. Сеть не используется: всё считает dev-engine.js. */
(() => {
  "use strict";
  const D = window.DevEngine, C = window.__D || { s: {} }, T = C.s, $ = (s) => document.querySelector(s);
  const bench = $("#bench"); if (!D || !bench) return;
  const store = window.__kit?.store || { get: () => null, set: () => {} };
  const esc = (t) => String(t).replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]);
  const inp = $("#d-in"), inB = $("#d-in-b"), out = $("#d-out"), opts = $("#d-opts"), stMsg = $("#d-st-msg"), stR = $("#d-st-r"), status = $("#d-status");
  const TZ = Intl.DateTimeFormat().resolvedOptions().timeZone;

  // параметры инструментов: [ключ, тип, подпись, значения]
  const OPT = {
    json: [["indent", "seg", T.o_indent, [["2", "2"], ["4", "4"], ["tab", "Tab"]]], ["sort", "chk", T.o_sort], ["minify", "chk", T.o_minify]],
    yaml: [["dir", "seg", T.o_dir, [["j2y", "JSON → YAML"], ["y2j", "YAML → JSON"]]]],
    csv: [["dir", "seg", T.o_dir, [["c2j", "CSV → JSON"], ["j2c", "JSON → CSV"]]]],
    base64: [["mode", "seg", "", [["encode", T.o_encode], ["decode", T.o_decode]]], ["url", "chk", T.o_urlsafe]],
    url: [["mode", "seg", "", [["encode", T.o_encode], ["decode", T.o_decode], ["parse", T.o_parse]]]],
    hash: [["alg", "seg", T.o_alg, [["SHA-256", "SHA-256"], ["SHA-1", "SHA-1"], ["SHA-384", "SHA-384"], ["SHA-512", "SHA-512"]]], ["b64", "chk", T.o_b64]],
    regex: [["pattern", "txt", T.o_pattern, "([A-Z])-(\\d+)"], ["flags", "txt", T.o_flags, "g"], ["replace", "txt", T.o_replace, ""]],
    time: [["tz", "sel", T.o_tz, [[TZ, T.o_local + " · " + TZ], ["UTC", "UTC"], ["Asia/Almaty", "Asia/Almaty"], ["Europe/Moscow", "Europe/Moscow"], ["Asia/Ho_Chi_Minh", "Asia/Ho_Chi_Minh"], ["Europe/Berlin", "Europe/Berlin"], ["America/New_York", "America/New_York"]]]],
    uuid: [["v", "seg", T.o_version, [["4", "v4"], ["7", "v7"]]], ["count", "num", T.o_count, "5"], ["upper", "chk", T.o_upper]],
    xml: [["minify", "chk", T.o_minify]],
    sql: [["dialect", "sel", T.o_dialect, [["sql", "SQL"], ["postgresql", "PostgreSQL"], ["mysql", "MySQL"], ["sqlite", "SQLite"], ["tsql", "T-SQL"]]], ["upper", "chk", T.o_upper, true]],
  };
  let tool = location.hash.slice(1) && C.tools.includes(location.hash.slice(1)) ? location.hash.slice(1) : bench.dataset.start;
  let state = {}, lastText = "", seq = 0;

  function renderOpts() {
    opts.textContent = "";
    for (const [k, type, label, vals] of OPT[tool] || []) {
      const wrap = document.createElement(type === "seg" ? "div" : "label"); wrap.className = "d-opt d-" + type;
      if (type === "seg") {
        wrap.setAttribute("role", "radiogroup"); if (label) wrap.setAttribute("aria-label", label);
        if (label) { const l = document.createElement("span"); l.className = "d-ol"; l.textContent = label; wrap.append(l); }
        if (state[k] === undefined) state[k] = vals[0][0];
        for (const [v, t] of vals) { const b = document.createElement("button"); b.type = "button"; b.textContent = t; b.setAttribute("role", "radio"); b.setAttribute("aria-checked", String(state[k] === v)); b.onclick = () => { state[k] = v; renderOpts(); run(); }; wrap.append(b); }
      } else if (type === "chk") {
        if (state[k] === undefined) state[k] = !!vals; const c = document.createElement("input"); c.type = "checkbox"; c.checked = state[k]; c.onchange = () => { state[k] = c.checked; run(); }; wrap.append(c, document.createTextNode(label));
      } else if (type === "sel") {
        if (state[k] === undefined) state[k] = vals[0][0]; const l = document.createElement("span"); l.className = "d-ol"; l.textContent = label; const s = document.createElement("select");
        for (const [v, t] of vals) { const o = document.createElement("option"); o.value = v; o.textContent = t; s.append(o); } s.value = state[k]; s.onchange = () => { state[k] = s.value; run(); }; wrap.append(l, s);
      } else {
        if (state[k] === undefined) state[k] = vals; const l = document.createElement("span"); l.className = "d-ol"; l.textContent = label; const i = document.createElement("input"); i.value = state[k]; i.spellcheck = false; i.size = k === "flags" ? 3 : 14;
        i.oninput = () => { state[k] = i.value; run(); }; wrap.append(l, i);
      }
      opts.append(wrap);
    }
  }
  function setStatus(kind, msg, right) { status.dataset.kind = kind; stMsg.textContent = msg; stR.textContent = right || ""; }
  const errText = (e) => T["e_" + (e || "").split(":")[0].replace("array-of-objects", "array").replace("diff-size", "diff")] || e;
  const counts = (t) => `${t ? t.split("\n").length : 0} ${T.lines} · ${[...t].length} ${T.chars}`;

  async function run() {
    const my = ++seq, src = inp.value, o = state;
    store.set("dev:in:" + tool, src);
    let r;
    try {
      switch (tool) {
        case "json": r = D.json(src, o); break;
        case "yaml": r = o.dir === "y2j" ? D.yaml2json(src) : D.json2yaml(src); break;
        case "csv": r = o.dir === "j2c" ? D.json2csv(src) : D.csv2json(src); break;
        case "base64": r = D.base64(src, o); break;
        case "url": r = D.url(src, o); break;
        case "jwt": r = D.jwt(src); break;
        case "hash": r = await D.hash(src, o); break;
        case "regex": r = D.regex(src, o); break;
        case "time": r = D.unixtime(src, o); break;
        case "uuid": r = D.uuid(src, { count: +o.count, v: +o.v, upper: o.upper }); break;
        case "cron": r = D.cron(src); break;
        case "xml": r = D.xml(src, o); break;
        case "sql": r = D.sql(src, o); break;
        case "diff": r = D.diff(src, inB.value); break;
        case "case": r = D.cases(src); break;
        case "base": r = D.bases(src); break;
      }
    } catch (e) { r = { error: String(e.message || e) }; }
    if (my !== seq) return;
    if (r.error) {
      out.classList.add("err"); lastText = "";
      const where = r.at ? ` — ${T.line} ${r.at.line}, ${T.col} ${r.at.col}` : "";
      out.textContent = errText(r.error) + where; return setStatus("err", T.error + where, "");
    }
    out.classList.remove("err"); lastText = r.out || "";
    if (tool === "regex" && r.matches) {
      let h = "", pos = 0; for (const m of r.matches) { h += esc(src.slice(pos, m.i)) + `<mark>${esc(m.s) || "∅"}</mark>`; pos = m.i + m.s.length; } h += esc(src.slice(pos));
      out.innerHTML = (o.replace ? esc(r.out) : h) + (r.matches.length && !o.replace ? "\n\n<span class=\"d-c\">" + esc(r.out) + "</span>" : "");
      return setStatus("ok", `${r.matches.length} ${T.matches}`, `/${esc(o.pattern || "")}/${esc(o.flags || "")}`);
    }
    if (tool === "diff" && r.ops) {
      out.innerHTML = r.ops.map(([k, s]) => `<span class="dl ${k === "+" ? "add" : k === "-" ? "del" : ""}">${k} ${esc(s)}</span>`).join("\n");
      return setStatus("ok", r.info, counts(src));
    }
    if (tool === "cron" && r.fields) {
      out.innerHTML = `<span class="d-c">${esc(r.fields.join("  "))}\n${esc(T.cron_fields)}\n\n${esc(T.cron_next)}</span>\n` + esc(r.out);
      return setStatus("ok", T.ready, r.fields.join(" "));
    }
    out.textContent = r.out;
    if (tool === "jwt" && r.out) { out.innerHTML = esc(r.out) + `\n\n<span class="d-c">// ${esc(T.jwt_note)}</span>`; return setStatus(r.info === "expired" ? "warn" : "ok", T["jwt_" + r.info] || T.ready, r.alg || ""); }
    setStatus("ok", r.info && !/^[\d+−]/.test(r.info) && r.info.length < 12 ? r.info : T.ready, r.info && /B$|×|\+/.test(r.info) ? r.info : counts(r.out || ""));
  }

  function select(t, push) {
    tool = t; state = {};
    document.querySelectorAll("[data-tool]").forEach((b) => { b.toggleAttribute("aria-current", b.dataset.tool === t); if (b.dataset.tool === t) { const l = b.closest("ol"); l.scrollLeft = b.offsetLeft - 8; } });
    $("#d-title").textContent = T["tool_" + t]; $("#d-desc").textContent = T["desc_" + t];
    $("#d-bwrap").hidden = t !== "diff";
    const saved = store.get("dev:in:" + t);
    inp.value = saved !== null && saved !== "" ? saved : C.samples[t] || "";
    if (t === "diff" && !inB.value) inB.value = C.diffB;
    inp.placeholder = t === "uuid" ? "—" : "";
    renderOpts(); run();
    if (push) history.replaceState(null, "", "#" + t);
  }
  document.querySelectorAll("[data-tool]").forEach((b) => b.addEventListener("click", () => select(b.dataset.tool, true)));
  document.querySelectorAll("[data-go]").forEach((a) => a.addEventListener("click", (e) => { if (location.pathname.endsWith("/toolkit/") || document.getElementById("bench")) { e.preventDefault(); select(a.dataset.go, true); bench.scrollIntoView({ block: "start" }); } }));
  let deb; inp.addEventListener("input", () => { clearTimeout(deb); deb = setTimeout(run, 60); }); inB.addEventListener("input", () => { clearTimeout(deb); deb = setTimeout(run, 60); });
  inp.addEventListener("keydown", (e) => { if (e.key === "Tab" && !e.shiftKey && tool !== "uuid") { e.preventDefault(); const s = inp.selectionStart; inp.setRangeText("  ", s, inp.selectionEnd, "end"); run(); } });
  $("#d-sample").onclick = () => { inp.value = C.samples[tool] || ""; if (tool === "diff") inB.value = C.diffB; run(); };
  $("#d-clear").onclick = () => { inp.value = ""; if (tool === "diff") inB.value = ""; run(); inp.focus(); };
  $("#d-copy").onclick = (e) => { const b = e.currentTarget, o = b.textContent; navigator.clipboard?.writeText(lastText).then(() => { b.textContent = T.copied; setTimeout(() => (b.textContent = o), 1200); }); };
  $("#d-swap").onclick = () => { if (!lastText) return; if (tool === "yaml") state.dir = state.dir === "y2j" ? "j2y" : "y2j"; if (tool === "csv") state.dir = state.dir === "j2c" ? "c2j" : "j2c"; if (tool === "base64" || tool === "url") state.mode = state.mode === "decode" ? "encode" : "decode"; inp.value = lastText; renderOpts(); run(); };
  $("#d-dl").onclick = () => {
    if (!lastText) return; const ext = { json: "json", yaml: state.dir === "y2j" ? "json" : "yaml", csv: state.dir === "j2c" ? "csv" : "json", xml: "xml", sql: "sql" }[tool] || "txt";
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([lastText], { type: "text/plain;charset=utf-8" })); a.download = `${tool}.${ext}`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  };

  // палитра команд
  const pal = $("#d-pal"), pq = $("#d-pal-q"), pl = $("#d-pal-list");
  let hi = 0;
  function palList() {
    const q = pq.value.trim().toLowerCase();
    const items = C.tools.filter((t) => !q || (t + " " + T["tool_" + t] + " " + T["desc_" + t]).toLowerCase().includes(q));
    hi = Math.min(hi, Math.max(0, items.length - 1));
    pl.innerHTML = items.map((t, i) => `<li role="option" aria-selected="${i === hi}" data-t="${t}"><b>${esc(T["tool_" + t])}</b><span>${esc(T["desc_" + t])}</span></li>`).join("");
    pl.querySelectorAll("li").forEach((li) => li.addEventListener("click", () => { select(li.dataset.t, true); pal.close(); inp.focus(); }));
    return items;
  }
  function openPal() { if (pal.open) return; pq.value = ""; hi = 0; palList(); pal.showModal(); pq.focus(); }
  $("#d-pal-open").onclick = openPal;
  pq.addEventListener("input", () => { hi = 0; palList(); });
  pq.addEventListener("keydown", (e) => {
    const items = palList();
    if (e.key === "ArrowDown") { e.preventDefault(); hi = Math.min(hi + 1, items.length - 1); palList(); }
    else if (e.key === "ArrowUp") { e.preventDefault(); hi = Math.max(hi - 1, 0); palList(); }
    else if (e.key === "Enter" && items[hi]) { e.preventDefault(); select(items[hi], true); pal.close(); inp.focus(); }
  });
  pal.addEventListener("click", (e) => { if (e.target === pal) pal.close(); });
  document.addEventListener("keydown", (e) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); openPal(); } });

  const boot = () => select(tool, false);
  window.jsyaml && window.sqlFormatter ? boot() : window.addEventListener("load", boot);
})();
