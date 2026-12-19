/* passport.disserio.com — интерфейс CMMS Lite. Реестр — в localStorage, файлы документов — в IndexedDB этого браузера. */
(function () {
  "use strict";
  const P = window.PassportEngine, D = JSON.parse(document.getElementById("pp-data").textContent), s = D.s, lang = D.lang;
  const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
  const esc = (x) => String(x ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const tpl = (k, o) => String(s[k] || "").replace(/\{(\w+)\}/g, (_, x) => o[x]);
  const loc = lang === "kk" ? "kk-KZ" : lang === "en" ? "en-GB" : "ru-RU";
  const today = () => new Date().toISOString().slice(0, 10);
  const fd = (iso) => iso ? new Date(iso + "T12:00:00Z").toLocaleDateString(loc) : "—";
  const ICON = { ok: "●", warn: "▲", down: "■", off: "○" };
  if (window.qrcode) window.qrcode.stringToBytes = window.qrcode.stringToBytesFuncs["UTF-8"];
  function dl(name, data, type) { const a = document.createElement("a"); a.href = URL.createObjectURL(data instanceof Blob ? data : new Blob([data], { type })); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 800); }
  function qrSvg(text, size = 200) {
    const q = window.qrcode(0, "M"); q.addData(text); q.make(); const n = q.getModuleCount(), m = 2, c = size / (n + m * 2); let d = "";
    for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) if (q.isDark(r, k)) d += `M${((k + m) * c).toFixed(2)} ${((r + m) * c).toFixed(2)}h${c.toFixed(2)}v${c.toFixed(2)}h-${c.toFixed(2)}z`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}"><rect width="${size}" height="${size}" fill="#fff"/><path d="${d}" fill="#000"/></svg>`;
  }
  const page = ($("[data-page]") || {}).dataset?.page;

  // =================== просмотр из QR ===================
  if (page === "view") {
    const c = P.unpackCard(location.hash.slice(1)); if (!c) return;
    const row = (k, v) => v ? `<div><dt>${esc(s["f_" + k])}</dt><dd>${esc(v)}</dd></div>` : "";
    const nx = c.interval && c.last ? P.addDays(c.last, +c.interval) : "";
    $("#pp-vcard").innerHTML = `<header><span class="pp-st" data-st="${esc(c.status || "ok")}">${ICON[c.status] || "●"} ${esc(s["st_" + (c.status || "ok")])}</span><small>${esc(c.inv || "")}</small><h2 class="pp-vname">${esc(c.name || "")}</h2></header>
<dl class="pp-dl">${row("model", c.model)}${row("serial", c.serial)}${row("maker", c.maker)}${row("year", c.year)}${row("place", c.place)}${row("owner", c.owner)}${row("last", fd(c.last))}${nx ? `<div><dt>${esc(s.c_next)}</dt><dd>${esc(fd(nx))}</dd></div>` : ""}</dl>
${c.events.length ? `<h2>${esc(s.v_log)}</h2><ul class="pp-log">${c.events.map((e) => `<li data-t="${e.type}"><time>${esc(fd(e.date))}</time><b>${esc(s["ev_" + e.type])}</b><p>${esc(e.text)}</p></li>`).join("")}</ul>` : ""}`;
    document.title = (c.name || s.v_title) + " | DISSERIO";
    return;
  }
  if (page !== "app") return;

  // =================== хранение ===================
  const KEY = "disserio-passport-v1";
  let db; try { db = JSON.parse(localStorage.getItem(KEY)); } catch { /* */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch { msg("⚠ localStorage"); } };
  function demo() {
    db = P.empty(); db.demo = true; const t = today();
    D.demo.forEach(([inv, name, model, serial, place, owner, status, interval, ago]) => db.assets.push({ id: P.uid("a"), inv, name, model, serial, maker: "", year: "", place, owner, status, interval, last: P.addDays(t, ago), notes: "" }));
    const [a0, , a2, a3] = db.assets;
    P.addEvent(db, { assetId: a0.id, date: a0.last, type: "service", text: D.demo_ev[0], by: a0.owner });
    P.addEvent(db, { assetId: a3.id, date: P.addDays(t, -5), type: "inspection", text: D.demo_ev[2], by: a3.owner });
    P.addOrder(db, { assetId: a2.id, title: D.demo_ev[1], priority: "urgent", due: P.addDays(t, 1) }, P.addDays(t, -1));
    save();
  }
  if (!db || !P.validBackup(db)) demo();
  const files = {
    open() { return new Promise((res, rej) => { const r = indexedDB.open("disserio-passport", 1); r.onupgradeneeded = () => r.result.createObjectStore("f"); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }); },
    async put(k, v) { const d = await this.open(); return new Promise((res) => { const t = d.transaction("f", "readwrite"); t.objectStore("f").put(v, k); t.oncomplete = res; }); },
    async get(k) { const d = await this.open(); return new Promise((res) => { const g = d.transaction("f").objectStore("f").get(k); g.onsuccess = () => res(g.result); }); },
    async del(k) { const d = await this.open(); return new Promise((res) => { const t = d.transaction("f", "readwrite"); t.objectStore("f").delete(k); t.oncomplete = res; }); },
  };
  const msg = (t) => { $("#pp-msg").textContent = t; clearTimeout(msg.t); msg.t = setTimeout(() => ($("#pp-msg").textContent = ""), 5000); };
  const byId = (id) => db.assets.find((a) => a.id === id);
  const dueText = (d) => d.state === "none" ? `<span class="pp-mute">${esc(s.no_plan)}</span>` : `${esc(fd(d.next))} <small class="pp-due" data-due="${d.state}">${d.left < 0 ? esc(tpl("over", { n: -d.left })) : d.left === 0 ? esc(s.today) : esc(tpl("in_", { n: d.left }))}</small>`;

  // =================== таблица и сводка ===================
  function render() {
    const t = today(), st = P.stats(db, t);
    $("#pp-kpi").innerHTML = [["total", st.total], ["down", st.down], ["over", st.over], ["soon", st.soon], ["open", st.open]].map(([k, v]) => `<div class="pp-k" data-k="${k}"${v && k !== "total" ? ' data-hot="1"' : ""}><b>${v}</b><span>${esc(s["k_" + k])}</span></div>`).join("");
    $("#pp-demo").hidden = !db.demo; $("#pp-demo-t").textContent = tpl("demo", { n: db.assets.length });
    const rows = P.rows(db, t, { q: $("#pp-q").value, status: $("#pp-st").value });
    $("#pp-rows").innerHTML = rows.map(({ a, d, open }) => `<tr data-id="${a.id}" tabindex="0"><td><span class="pp-st" data-st="${a.status}" title="${esc(s["st_" + a.status])}">${ICON[a.status]}<span class="pp-sr"> ${esc(s["st_" + a.status])}</span></span></td><td class="pp-mono">${esc(a.inv)}</td><td><b>${esc(a.name)}</b><small>${esc(a.model || "")}</small></td><td>${esc(a.place || "")}</td><td>${dueText(d)}</td><td>${open ? `<span class="pp-badge">${open}</span>` : ""}</td></tr>`).join("");
    $("#pp-empty").hidden = db.assets.length > 0;
    $("#pp-ocount").textContent = st.open || "";
    orders(); plan();
  }
  $("#pp-q").addEventListener("input", render); $("#pp-st").addEventListener("change", render);
  $("#pp-rows").addEventListener("click", (e) => { const tr = e.target.closest("tr[data-id]"); if (tr) openAsset(tr.dataset.id); });
  $("#pp-rows").addEventListener("keydown", (e) => { if (e.key === "Enter") { const tr = e.target.closest("tr[data-id]"); if (tr) openAsset(tr.dataset.id); } });
  $$("[data-tab]").forEach((b) => b.addEventListener("click", () => { $$("[data-tab]").forEach((x) => x.setAttribute("aria-selected", String(x === b))); ["assets", "orders", "plan"].forEach((k) => ($("#pane-" + k).hidden = k !== b.dataset.tab)); }));
  $("#pp-demo-clear").onclick = () => { db = P.empty(); save(); closeDrawer(); render(); };
  $("#pp-demo-load").onclick = () => { demo(); render(); };

  function orders() {
    const list = db.orders.filter((w) => w.status !== "done").sort((a, b) => (a.priority === "urgent" ? -1 : 0) - (b.priority === "urgent" ? -1 : 0) || (a.due || "9").localeCompare(b.due || "9"));
    $("#pp-orders").innerHTML = list.length ? list.map((w) => { const a = byId(w.assetId) || {}; return `<div class="pp-order" data-prio="${w.priority}"><div><b>${esc(w.title)}</b><small>${esc(a.inv || "")} · ${esc(a.name || "")}${w.due ? " · " + esc(s.o_due) + ": " + esc(fd(w.due)) : ""}</small></div><span class="pp-tag">${esc(w.priority === "urgent" ? s.o_urgent : w.kind === "service" ? s.o_kind_service : s.o_kind_repair)}</span><button type="button" class="pp-btn pp-sm" data-open="${w.assetId}" data-otab="orders">${esc(s.edit)}</button></div>`; }).join("") : `<p class="pp-mute">${esc(s.o_none)}</p>`;
  }
  $("#pp-orders").addEventListener("click", (e) => { const b = e.target.closest("[data-open]"); if (b) openAsset(b.dataset.open, b.dataset.otab); });
  function plan() {
    const t = today(), list = P.plan(db, t, 90);
    $("#pp-plan").innerHTML = list.length ? list.map((x) => `<div class="pp-order" data-due="${x.state}"><div><b>${esc(x.a.inv)} · ${esc(x.a.name)}</b><small>${dueText(x)}</small></div><button type="button" class="pp-btn pp-sm" data-plan="${x.a.id}">${esc(s.make_order)}</button></div>`).join("") : `<p class="pp-mute">${esc(s.plan_none)}</p>`;
  }
  $("#pp-plan").addEventListener("click", (e) => { const b = e.target.closest("[data-plan]"); if (!b) return; const a = byId(b.dataset.plan); P.addOrder(db, { assetId: a.id, title: s.ev_service, kind: "service", due: P.due(a, today()).next }, today()); save(); render(); openAsset(a.id, "orders"); });
  $("#pp-ics").onclick = () => dl("plan-to.ics", P.ics(db, today(), s.ev_service), "text/calendar");

  // =================== боковая панель ===================
  let cur = null, dtab = "card";
  function closeDrawer() { $("#pp-drawer").hidden = true; document.body.classList.remove("pp-open"); cur = null; }
  $("#pp-dclose").onclick = closeDrawer;
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && cur) closeDrawer(); });
  function openAsset(id, tab = "card") { cur = id; dtab = tab; $("#pp-drawer").hidden = false; document.body.classList.add("pp-open"); drawer(); $("#pp-dclose").focus(); }
  $$("[data-d]").forEach((b) => b.addEventListener("click", () => { dtab = b.dataset.d; drawer(); }));
  const FIELDS = [["inv"], ["name"], ["model"], ["serial"], ["maker"], ["year"], ["place"], ["owner"], ["status", "select"], ["interval", "number"], ["last", "date"], ["notes", "textarea"]];
  function form(a) {
    return `<form class="pp-form" id="pp-form">${FIELDS.map(([k, t]) => `<label class="pp-f pp-f-${k}"><span>${esc(s["f_" + k])}</span>${t === "select" ? `<select name="${k}">${P.STATUSES.map((x) => `<option value="${x}"${a[k] === x ? " selected" : ""}>${esc(s["st_" + x])}</option>`).join("")}</select>` : t === "textarea" ? `<textarea name="${k}" rows="3">${esc(a[k] || "")}</textarea>` : `<input name="${k}" type="${t || "text"}" value="${esc(a[k] ?? "")}"${k === "name" ? " required" : ""}${t === "number" ? ' min="0"' : ""}>`}</label>`).join("")}
<div class="pp-row"><button class="pp-btn pp-primary" type="submit">${esc(s.save)}</button>${a.id ? `<button class="pp-btn pp-danger" type="button" id="pp-del">${esc(s.delete)}</button>` : `<button class="pp-btn" type="button" id="pp-cancel">${esc(s.cancel)}</button>`}</div></form>`;
  }
  function bindForm(a, isNew) {
    $("#pp-form").addEventListener("submit", (e) => { e.preventDefault(); const f = new FormData(e.target); FIELDS.forEach(([k]) => (a[k] = String(f.get(k) ?? "").trim())); a.interval = a.interval ? +a.interval : ""; if (isNew) { a.id = P.uid("a"); db.assets.push(a); cur = a.id; } delete db.demo; save(); render(); drawer(); });
    const del = $("#pp-del"); if (del) del.onclick = () => { if (!confirm(tpl("confirm_del", { n: a.name }))) return; for (const d of a.docs || []) files.del(d.id); db.assets = db.assets.filter((x) => x.id !== a.id); db.events = db.events.filter((x) => x.assetId !== a.id); db.orders = db.orders.filter((x) => x.assetId !== a.id); save(); closeDrawer(); render(); };
    const c = $("#pp-cancel"); if (c) c.onclick = closeDrawer;
  }
  $("#pp-add").onclick = () => { cur = null; $("#pp-drawer").hidden = false; document.body.classList.add("pp-open"); $("#pp-dinv").textContent = ""; $("#pp-dtitle").textContent = s.add; $(".pp-dtabs").hidden = true; const a = { status: "ok" }; $("#pp-dbody").innerHTML = form(a); bindForm(a, true); $("#pp-form input[name=inv]").focus(); };
  function drawer() {
    const a = byId(cur); if (!a) return closeDrawer();
    $(".pp-dtabs").hidden = false; $$("[data-d]").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.d === dtab)));
    $("#pp-dinv").innerHTML = `<span class="pp-st" data-st="${a.status}">${ICON[a.status]} ${esc(s["st_" + a.status])}</span> ${esc(a.inv || "")}`; $("#pp-dtitle").textContent = a.name;
    const b = $("#pp-dbody"), t = today(); b.onclick = null;
    if (dtab === "card") { b.innerHTML = `<div class="pp-duebox">${esc(s.c_next)}: ${dueText(P.due(a, t))}</div>` + form(a); bindForm(a, false); }
    if (dtab === "log") {
      const ev = db.events.filter((e) => e.assetId === a.id).sort((x, y) => (y.date > x.date ? 1 : -1));
      b.innerHTML = `<form class="pp-form pp-inline" id="pp-evf"><label class="pp-f"><span>${esc(s.ev_date)}</span><input type="date" name="date" value="${t}" required></label><label class="pp-f"><span>${esc(s.ev_type)}</span><select name="type">${["service", "repair", "inspection", "note"].map((k) => `<option value="${k}">${esc(s["ev_" + k])}</option>`).join("")}</select></label>
<label class="pp-f pp-wide"><span>${esc(s.ev_text)}</span><input name="text" required></label><label class="pp-f"><span>${esc(s.ev_by)}</span><input name="by" value="${esc(a.owner || "")}"></label><button class="pp-btn pp-primary" type="submit">${esc(s.ev_add)}</button></form>
<ul class="pp-log">${ev.map((e) => `<li data-t="${e.type}"><time>${esc(fd(e.date))}</time><b>${esc(s["ev_" + e.type])}</b><p>${esc(e.text)}</p>${e.by ? `<small>${esc(e.by)}</small>` : ""}</li>`).join("") || `<li class="pp-mute">${esc(s.ev_none)}</li>`}</ul>`;
      $("#pp-evf").addEventListener("submit", (e) => { e.preventDefault(); const f = new FormData(e.target); P.addEvent(db, { assetId: a.id, date: f.get("date"), type: f.get("type"), text: f.get("text"), by: f.get("by") }); delete db.demo; save(); render(); drawer(); });
    }
    if (dtab === "orders") {
      const os = db.orders.filter((w) => w.assetId === a.id).sort((x, y) => (x.status === "done") - (y.status === "done") || (y.created > x.created ? 1 : -1));
      b.innerHTML = `<form class="pp-form pp-inline" id="pp-of"><label class="pp-f pp-wide"><span>${esc(s.o_title)}</span><input name="title" required></label><label class="pp-f"><span>${esc(s.o_kind)}</span><select name="kind"><option value="repair">${esc(s.o_kind_repair)}</option><option value="service">${esc(s.o_kind_service)}</option></select></label>
<label class="pp-f"><span>${esc(s.o_prio)}</span><select name="priority"><option value="normal">${esc(s.o_normal)}</option><option value="urgent">${esc(s.o_urgent)}</option></select></label><label class="pp-f"><span>${esc(s.o_due)}</span><input type="date" name="due"></label><button class="pp-btn pp-primary" type="submit">${esc(s.o_new)}</button></form>
<div class="pp-olist">${os.map((w) => `<div class="pp-order" data-prio="${w.priority}" data-done="${w.status === "done"}"><div><b>${esc(w.title)}</b><small>${esc(w.status === "done" ? s.o_done + " " + fd(w.closed) + (w.result ? " — " + w.result : "") : s.o_open + (w.due ? " · " + s.o_due + ": " + fd(w.due) : ""))}</small></div>${w.status === "done" ? "" : `<form class="pp-close" data-w="${w.id}"><input name="result" placeholder="${esc(s.o_result)}" aria-label="${esc(s.o_result)}"><button class="pp-btn pp-sm" type="submit">${esc(s.o_close)}</button></form>`}</div>`).join("") || `<p class="pp-mute">${esc(s.o_none)}</p>`}</div>`;
      $("#pp-of").addEventListener("submit", (e) => { e.preventDefault(); const f = new FormData(e.target); P.addOrder(db, { assetId: a.id, title: f.get("title"), kind: f.get("kind"), priority: f.get("priority"), due: f.get("due") }, t); if (f.get("priority") === "urgent") a.status = "down"; delete db.demo; save(); render(); drawer(); });
      $$(".pp-close", b).forEach((fm) => fm.addEventListener("submit", (e) => { e.preventDefault(); P.closeOrder(db, fm.dataset.w, t, new FormData(fm).get("result"), a.owner); save(); render(); drawer(); }));
    }
    if (dtab === "docs") {
      const docs = a.docs || [];
      b.innerHTML = `<label class="pp-drop">${esc(s.d_add)}<input type="file" id="pp-files" multiple hidden></label><p class="pp-mute">${esc(s.d_none)}</p><ul class="pp-docs">${docs.map((d) => `<li><span>${esc(d.name)} <small>${(d.size / 1024).toFixed(0)} KB</small></span><button type="button" class="pp-btn pp-sm" data-dopen="${d.id}">${esc(s.d_open)}</button><button type="button" class="pp-btn pp-sm pp-danger" data-ddel="${d.id}">${esc(s.d_del)}</button></li>`).join("")}</ul>`;
      $("#pp-files").addEventListener("change", async (e) => { a.docs = a.docs || []; for (const f of e.target.files) { const id = P.uid("d"); await files.put(id, f); a.docs.push({ id, name: f.name, size: f.size, type: f.type }); } save(); drawer(); });
      b.onclick = async (e) => {
        const o = e.target.closest("[data-dopen]"), x = e.target.closest("[data-ddel]");
        if (o) { const f = await files.get(o.dataset.dopen); const d = a.docs.find((y) => y.id === o.dataset.dopen); if (f) dl(d.name, f, d.type); }
        if (x) { await files.del(x.dataset.ddel); a.docs = a.docs.filter((y) => y.id !== x.dataset.ddel); save(); drawer(); }
      };
    }
    if (dtab === "qr") {
      const url = `${location.origin}${D.view}#${P.packCard(db, a)}`;
      b.innerHTML = `<div class="pp-qr"><div class="pp-label" id="pp-label"><div class="pp-qrimg">${qrSvg(url, 220)}</div><div><small>${esc(a.inv || "")}</small><b>${esc(a.name)}</b><span>${esc(a.place || "")}</span></div></div><h3>${esc(s.qr_h)}</h3><p class="pp-mute">${esc(s.qr_p)}</p>
<div class="pp-row"><button type="button" class="pp-btn pp-primary" id="pp-qprint">${esc(s.qr_print)}</button><button type="button" class="pp-btn" id="pp-qsvg">${esc(s.qr_svg)}</button><a class="pp-btn" href="${esc(url)}" target="_blank" rel="noopener" id="pp-qlink">${esc(s.qr_link)}</a></div></div>`;
      $("#pp-qsvg").onclick = () => dl(`qr-${a.inv || a.id}.svg`, qrSvg(url, 400), "image/svg+xml");
      $("#pp-qprint").onclick = () => window.print();
    }
  }

  // =================== импорт и экспорт ===================
  $("#pp-csv").addEventListener("change", async (e) => { const f = e.target.files[0]; if (!f) return; if (db.demo) db = P.empty(); const n = P.importCsv(db, await f.text()); save(); render(); msg(n ? tpl("imported", { n }) : s.bad_file); e.target.value = ""; });
  $$("[data-x]").forEach((b) => b.addEventListener("click", () => {
    const head = P.CSV_FIELDS.map((k) => s["f_" + k]);
    if (b.dataset.x === "csv") dl("passport.csv", P.toCsv(db, head), "text/csv"); else dl(`passport-backup-${today()}.json`, JSON.stringify(db, null, 1), "application/json");
    b.closest("details").open = false;
  }));
  $("#pp-restore").addEventListener("change", async (e) => { const f = e.target.files[0]; if (!f) return; try { const o = JSON.parse(await f.text()); if (!P.validBackup(o)) throw 0; db = o; save(); closeDrawer(); render(); msg(tpl("restored", { n: db.assets.length })); } catch { msg(s.bad_file); } e.target.value = ""; e.target.closest("details").open = false; });
  render();
})();
