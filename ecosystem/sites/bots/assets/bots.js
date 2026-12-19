/* bots.disserio.com — конструктор: схема, редактор шага, живой чат, проверка, экспорт. */
(function () {
  "use strict";
  const B = window.BotsEngine, C = window.__B || {}, s = C.s || {};
  const $ = (q, r = document) => r.querySelector(q);
  const esc = (x) => String(x ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const TPL = JSON.parse($("#b-templates").textContent);
  const KEY = "disserio-bot-v1";
  let sc = null; try { sc = JSON.parse(localStorage.getItem(KEY)); } catch { /* */ }
  if (!sc || !sc.steps) sc = structuredClone(TPL.book);
  let sel = sc.start, run = null;
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(sc)); } catch { /* */ } };
  const titleOf = (id) => (sc.steps[id] && (sc.steps[id].title || id)) || id;

  // ---------- схема ----------
  function scheme() {
    const pos = B.layout(sc), box = $("#b-scheme"), nodes = $("#b-nodes"), W = 176, H = 64, GX = 64, GY = 22;
    const cols = Math.max(...Object.values(pos).map((p) => p.col)) + 1, rows = Math.max(...Object.values(pos).map((p) => p.row)) + 1;
    const issues = B.validate(sc), bad = new Set(issues.map((i) => i.id));
    nodes.innerHTML = Object.entries(sc.steps).map(([id, st]) => {
      const p = pos[id]; const kind = st.input ? "in" : (st.buttons || []).length ? "btn" : "end";
      return `<button type="button" class="b-node${id === sel ? " is-on" : ""}${id === sc.start ? " is-start" : ""}${bad.has(id) ? " is-bad" : ""}" data-id="${esc(id)}" data-kind="${kind}" style="left:${p.col * (W + GX)}px;top:${p.row * (H + GY)}px"><b>${esc(titleOf(id))}</b><span>${esc((st.text || "").slice(0, 46))}</span>${st.notify ? '<i class="b-bell" aria-hidden="true">✉</i>' : ""}</button>`;
    }).join("");
    const w = cols * (W + GX) - GX + 2, h = rows * (H + GY) - GY + 2; nodes.style.width = w + "px"; nodes.style.height = h + "px";
    const svg = $("#b-wires"); svg.setAttribute("width", w); svg.setAttribute("height", h); svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
    let d = "";
    for (const [id, st] of Object.entries(sc.steps)) {
      const a = pos[id]; const tos = [...(st.buttons || []).map((b) => b.to), st.input && st.input.next].filter((t) => t && pos[t]);
      for (const t of tos) {
        const b = pos[t], x1 = a.col * (W + GX) + W, y1 = a.row * (H + GY) + H / 2, x2 = b.col * (W + GX), y2 = b.row * (H + GY) + H / 2;
        if (b.col > a.col) d += `<path d="M${x1} ${y1}C${x1 + GX / 2} ${y1} ${x2 - GX / 2} ${y2} ${x2} ${y2}" class="w"/><path d="M${x2 - 6} ${y2 - 4}L${x2} ${y2}L${x2 - 6} ${y2 + 4}" class="w"/>`;
        else { const xa = a.col * (W + GX) + W / 2, xb = b.col * (W + GX) + W / 2, ya = a.row * (H + GY) + H, yb = b.row * (H + GY) + H; const low = Math.max(ya, yb) + 16; d += `<path d="M${xa} ${ya}C${xa} ${low} ${xb} ${low} ${xb} ${yb}" class="w back"/>`; }
      }
    }
    svg.innerHTML = d; box.dataset.empty = String(!Object.keys(sc.steps).length);
  }
  $("#b-nodes").addEventListener("click", (e) => { const n = e.target.closest("[data-id]"); if (n) { sel = n.dataset.id; scheme(); editor(); } });

  // ---------- редактор шага ----------
  function opts(cur) { return `<option value="">${esc(s.none)}</option>` + Object.keys(sc.steps).map((id) => `<option value="${esc(id)}"${id === cur ? " selected" : ""}>${esc(titleOf(id))}</option>`).join(""); }
  function editor() {
    const st = sc.steps[sel], ed = $("#b-edit");
    if (!st) { ed.innerHTML = ""; return; }
    const isIn = !!st.input;
    ed.innerHTML = `<div class="b-eh"><h2>${esc(s.step)}: ${esc(titleOf(sel))}</h2>${sel !== sc.start ? `<button type="button" class="b-btn b-danger b-sm" id="e-del">${esc(s.del_)}</button>` : ""}</div>
<label class="b-f"><span>${esc(s.title_)}</span><input id="e-title" value="${esc(st.title || "")}"></label>
<label class="b-f"><span>${esc(s.text)} <small>${esc(s.text_h)}</small></span><textarea id="e-text" rows="4">${esc(st.text || "")}</textarea></label>
<fieldset class="b-kind"><legend>${esc(s.kind)}</legend><label><input type="radio" name="e-kind" value="btn"${isIn ? "" : " checked"}> ${esc(s.k_btn)}</label><label><input type="radio" name="e-kind" value="in"${isIn ? " checked" : ""}> ${esc(s.k_in)}</label></fieldset>
${isIn ? `<div class="b-two"><label class="b-f"><span>${esc(s.var)}</span><input id="e-var" value="${esc(st.input.var)}" spellcheck="false"></label><label class="b-f"><span>${esc(s.next)}</span><select id="e-next">${opts(st.input.next)}</select></label></div>`
  : `<div class="b-btns">${(st.buttons || []).map((b, i) => `<div class="b-brow" data-i="${i}"><input data-k="label" value="${esc(b.label)}" aria-label="${esc(s.add_btn)} ${i + 1}"><span>${esc(s.to)}</span><select data-k="to">${opts(b.to)}</select><button type="button" class="b-x" data-del="${i}" aria-label="${esc(s.del_)}">✕</button></div>`).join("")}<button type="button" class="b-btn b-sm" id="e-addb">+ ${esc(s.add_btn)}</button></div>`}
<label class="b-chk"><input type="checkbox" id="e-notify"${st.notify ? " checked" : ""}> ${esc(s.notify)}</label>`;
    const upd = () => { save(); scheme(); issues(); clearTimeout(upd.t); upd.t = setTimeout(restart, 400); };
    $("#e-title").oninput = (e) => { st.title = e.target.value; upd(); };
    $("#e-text").oninput = (e) => { st.text = e.target.value; upd(); };
    $("#e-notify").onchange = (e) => { st.notify = e.target.checked; upd(); };
    ed.querySelectorAll("[name=e-kind]").forEach((r) => (r.onchange = () => { if (r.value === "in") { st.input = { var: "answer", next: "" }; st.buttons = []; } else { st.input = null; st.buttons = st.buttons || []; } upd(); editor(); }));
    if (isIn) { $("#e-var").oninput = (e) => { st.input.var = e.target.value.trim(); upd(); }; $("#e-next").onchange = (e) => { st.input.next = e.target.value; upd(); }; }
    else {
      ed.querySelectorAll(".b-brow").forEach((row) => { const i = +row.dataset.i; row.querySelector("[data-k=label]").oninput = (e) => { st.buttons[i].label = e.target.value; upd(); }; row.querySelector("[data-k=to]").onchange = (e) => { st.buttons[i].to = e.target.value; upd(); }; row.querySelector("[data-del]").onclick = () => { st.buttons.splice(i, 1); upd(); editor(); }; });
      $("#e-addb").onclick = () => { st.buttons.push({ label: s.add_btn + " " + (st.buttons.length + 1), to: "" }); upd(); editor(); ed.querySelector(".b-brow:last-of-type input")?.focus(); };
    }
    const del = $("#e-del"); if (del) del.onclick = () => {
      delete sc.steps[sel]; for (const x of Object.values(sc.steps)) { (x.buttons || []).forEach((b) => { if (b.to === sel) b.to = ""; }); if (x.input && x.input.next === sel) x.input.next = ""; }
      sel = sc.start; upd(); editor();
    };
  }
  $("#b-add").onclick = () => { const id = B.newId(sc); sc.steps[id] = { title: s.step + " " + Object.keys(sc.steps).length, text: "", buttons: [] }; const from = sc.steps[sel]; if (from && !from.input) from.buttons.push({ label: s.add_btn + " " + (from.buttons.length + 1), to: id }); sel = id; save(); scheme(); editor(); issues(); $("#e-text").focus(); };

  // ---------- проверка ----------
  function issues() {
    const is = B.validate(sc), ul = $("#b-issues");
    ul.innerHTML = is.length ? is.map((x) => `<li><button type="button" data-go="${esc(x.id || sc.start)}">${esc(titleOf(x.id || sc.start))}</button> ${esc(s["i_" + x.k] || x.k)}</li>`).join("") : `<li class="b-ok">${esc(s.ok_all)}</li>`;
  }
  $("#b-issues").addEventListener("click", (e) => { const b = e.target.closest("[data-go]"); if (b) { sel = b.dataset.go; scheme(); editor(); $("#b-edit").scrollIntoView({ block: "nearest" }); } });

  // ---------- чат ----------
  function chat(state) {
    const box = $("#b-chat"); run = state;
    box.innerHTML = state.log.map((m, i) => `<div class="b-msg ${m.from}">${esc(m.text).replace(/\n/g, "<br>")}${m.from === "bot" && m.buttons && m.buttons.length && i === state.log.length - 1 ? `<div class="b-kb">${m.buttons.map((t) => `<button type="button" data-btn="${esc(t)}">${esc(t)}</button>`).join("")}</div>` : ""}${m.notify ? `<small class="b-adm">✉ ${esc(s.admin)}</small>` : ""}</div>`).join("");
    box.scrollTop = box.scrollHeight; $("#b-bname").textContent = sc.name || "Bot";
  }
  const restart = () => { try { chat(B.start(sc)); } catch { $("#b-chat").innerHTML = ""; } };
  $("#b-chat").addEventListener("click", (e) => { const b = e.target.closest("[data-btn]"); if (b && run) chat(B.press(sc, run, b.dataset.btn)); });
  $("#b-sayf").addEventListener("submit", (e) => { e.preventDefault(); const t = $("#b-say").value.trim(); if (!t || !run) return; chat(B.type(sc, run, t)); $("#b-say").value = ""; });
  $("#b-restart").onclick = restart;

  // ---------- шаблоны, экспорт, импорт ----------
  $("#b-tpl").onchange = (e) => { const k = e.target.value; sc = k === "empty" ? { name: "Bot", start: "start", steps: { start: { title: "Start", text: "", buttons: [] } } } : structuredClone(TPL[k]); sel = sc.start; save(); all(); };
  function dl(name, text, type) { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 800); }
  document.querySelectorAll("[data-exp]").forEach((b) => b.addEventListener("click", () => {
    const k = b.dataset.exp; if (k === "py") dl("bot.py", B.toAiogram(sc), "text/x-python"); if (k === "js") dl("worker.js", B.toWorker(sc), "text/javascript"); if (k === "json") dl("bot-scenario.json", JSON.stringify(sc, null, 2), "application/json");
  }));
  $("#b-imp").addEventListener("change", async (e) => { const f = e.target.files[0]; if (!f) return; try { const x = JSON.parse(await f.text()); if (x && x.steps && x.start) { sc = x; sel = sc.start; save(); all(); } } catch { /* */ } e.target.value = ""; });

  function all() { scheme(); editor(); issues(); restart(); }
  all();
})();
