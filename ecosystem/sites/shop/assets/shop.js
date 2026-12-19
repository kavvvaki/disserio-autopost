/* shop.disserio.com — интерфейс. Страна — по /cdn-cgi/trace этого же сайта (или часовому поясу); данные не уходят на сервер. */
(() => {
  "use strict";
  const H = window.ShopEngine, C = window.__H || { s: {} }, T = C.s, $ = (s) => document.querySelector(s);
  if (!H) return;
  const store = window.__kit?.store || { get: () => null, set: () => {} };
  const getJ = (k, d) => { try { const v = store.get(k); return v ? JSON.parse(v) : d; } catch { return d; } };
  const setJ = (k, v) => store.set(k, JSON.stringify(v));
  const loc = C.lang === "en" ? "en-US" : C.lang === "kk" ? "kk-KZ" : "ru-RU";
  const esc = (t) => String(t ?? "").replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]);
  const copy = (btn, text) => { navigator.clipboard?.writeText(text); const o = btn.textContent; btn.textContent = T.copied || "✓"; setTimeout(() => (btn.textContent = o), 1200); };
  const dl = (name, text, type) => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type: type + ";charset=utf-8" })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); };
  const CUR_BY = { KZ: "KZT", RU: "RUB", UZ: "UZS", KG: "KGS", BY: "BYN", US: "USD", GB: "GBP", DE: "EUR", TR: "TRY", VN: "VND", CN: "CNY", IN: "INR" };
  const TZ_C = { "Asia/Almaty": "KZ", "Asia/Qostanay": "KZ", "Asia/Aqtobe": "KZ", "Asia/Oral": "KZ", "Asia/Atyrau": "KZ", "Asia/Aqtau": "KZ", "Asia/Qyzylorda": "KZ", "Europe/Moscow": "RU", "Asia/Tashkent": "UZ", "Asia/Bishkek": "KG", "Europe/Minsk": "BY", "Europe/London": "GB", "Europe/Berlin": "DE", "Europe/Istanbul": "TR", "Asia/Ho_Chi_Minh": "VN", "Asia/Shanghai": "CN", "Asia/Kolkata": "IN" };
  async function country() {
    const saved = store.get("shop:country"); if (saved) return saved;
    try { const t = await (await fetch("/cdn-cgi/trace", { cache: "no-store" })).text(); const m = /loc=([A-Z]{2})/.exec(t); if (m) return m[1]; } catch {}
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone; return TZ_C[tz] || (tz.startsWith("America/") ? "US" : "*");
  }

  // ================= юнит-экономика =================
  if (document.querySelector("[data-page=calc]")) {
    const SHARED = ["price", "cost", "pack", "inbound", "ads", "returns", "returnCost", "vat", "taxrate", "target"];
    const PER = ["commission", "acquiring", "logistics", "storage"];
    const st = getJ("shop:calc", null) || { shared: {}, mkts: [], active: 0, taxmode: "revenue" };
    let cur = "KZT";
    const dn = (() => { try { return new Intl.DisplayNames([C.lang], { type: "region" }); } catch { return null; } })();
    const fmt = (x) => (x === null || !Number.isFinite(x) ? "—" : x.toLocaleString(loc, { maximumFractionDigits: Math.abs(x) >= 1000 ? 0 : 2 }));
    const money = (x) => fmt(x) + " " + cur;
    function readShared() { for (const k of SHARED) st.shared[k] = $("#f-" + k).value; st.taxmode = $("#f-taxmode").value; }
    function readPer() { const m = st.mkts[st.active]; if (m) for (const k of PER) m[k] = $("#f-" + k).value; }
    function writePer() { const m = st.mkts[st.active]; if (m) for (const k of PER) $("#f-" + k).value = m[k] ?? ""; }
    function tabs() {
      const box = $("#h-mkts"); box.textContent = "";
      st.mkts.forEach((m, i) => {
        const b = document.createElement("button"); b.type = "button"; b.setAttribute("role", "tab"); b.setAttribute("aria-selected", String(i === st.active)); b.textContent = m.name;
        b.onclick = () => { readPer(); st.active = i; writePer(); tabs(); calc(); }; box.append(b);
        if (st.mkts.length > 1 && i === st.active) { const x = document.createElement("button"); x.type = "button"; x.className = "h-x"; x.textContent = "×"; x.setAttribute("aria-label", T.remove + " " + m.name); x.onclick = () => { st.mkts.splice(i, 1); st.active = 0; writePer(); tabs(); calc(); }; box.append(x); }
      });
      if (st.mkts.length < 3) {
        const sel = document.createElement("select"); sel.className = "h-add"; sel.setAttribute("aria-label", T.add_market);
        const list = (C.markets[st.country] || C.markets["*"]).filter((n) => !st.mkts.some((m) => m.name === n));
        sel.innerHTML = `<option value="">${esc(T.add_market)}</option>` + list.map((n) => `<option>${esc(n)}</option>`).join("");
        sel.onchange = () => { if (!sel.value) return; readPer(); const base = st.mkts[st.active] || { commission: 12, acquiring: 0, logistics: 900, storage: 0 }; st.mkts.push({ ...base, name: sel.value }); st.active = st.mkts.length - 1; writePer(); tabs(); calc(); };
        box.append(sel);
      }
    }
    function params(m) {
      const s = st.shared;
      return { price: s.price, cost: s.cost, pack: s.pack, inbound: s.inbound, ads: s.ads, returns: s.returns, returnCost: s.returnCost, vat: s.vat, tax: { mode: st.taxmode, rate: s.taxrate }, commission: m.commission, acquiring: m.acquiring, logistics: m.logistics, storage: m.storage };
    }
    function calc() {
      readShared(); readPer(); setJ("shop:calc", st);
      document.querySelectorAll(".u").forEach((u) => { if (u.textContent !== "%") u.textContent = cur; });
      const box = $("#h-receipts"); box.textContent = "";
      st.mkts.forEach((m, i) => {
        const p = params(m), u = H.unit(p), be = H.priceFor(p, { target: 0 }), tp = H.priceFor(p, { targetPct: H.n(st.shared.target) }), ma = H.maxAds({ ...p, ads: 0 });
        const L = [["r_commission", u.commission], ["r_acquiring", u.acquiring], ["r_ads", u.ads], ["r_logistics", u.logistics], ["r_returnsCost", u.returnsCost], ["r_storage", u.storage], ["r_cost", u.cost], ["r_vat", u.vat], ["r_tax", u.tax]].filter(([, v]) => v > 0);
        const el = document.createElement("article"); el.className = "h-rc" + (u.profit < 0 ? " loss" : "") + (i === st.active ? " act" : "");
        el.innerHTML = `<header><b>${esc(m.name)}</b><small>${esc(T.r_title)}</small></header>
<dl><div class="pr"><dt>${esc(T.r_price)}</dt><dd>${money(u.price)}</dd></div>${L.map(([k, v]) => `<div><dt>${esc(T[k])}</dt><dd>−${fmt(v)}</dd></div>`).join("")}</dl>
<div class="tot"><span>${esc(u.profit < 0 ? T.loss : T.r_profit)}</span><strong>${money(u.profit)}</strong></div>
<dl class="kpi"><div><dt>${esc(T.r_margin)}</dt><dd>${fmt(u.margin)}%</dd></div><div><dt>${esc(T.r_roi)}</dt><dd>${fmt(u.roi)}%</dd></div>
<div><dt>${esc(T.r_be)}</dt><dd>${be === null ? "—" : money(be)}</dd></div><div><dt>${esc(T.r_target)} ${fmt(H.n(st.shared.target))}%</dt><dd>${tp === null ? "—" : money(tp)}</dd></div><div><dt>${esc(T.r_maxads)}</dt><dd>${fmt(ma)}%</dd></div></dl>`;
        if (i === st.active) { const mini = $("#h-mini"); mini.innerHTML = `<span>${esc(m.name)}</span><b class="${u.profit < 0 ? "neg" : ""}">${money(u.profit)}</b><span>${fmt(u.margin)}%</span>`; }
        el.addEventListener("click", () => { if (i !== st.active) { readPer(); st.active = i; writePer(); tabs(); calc(); } });
        box.append(el);
      });
    }
    (async () => {
      st.country = st.country || await country();
      const csel = $("#h-country"); const keys = Object.keys(C.markets).filter((k) => k !== "*");
      csel.innerHTML = keys.map((k) => `<option value="${k}">${esc(dn ? dn.of(k) : k)}</option>`).join("") + `<option value="*">🌐</option>`;
      csel.value = keys.includes(st.country) ? st.country : "*";
      cur = st.cur || CUR_BY[st.country] || "USD"; $("#h-cur").value = cur;
      if (!st.mkts.length) { const list = C.markets[csel.value] || C.markets["*"]; st.mkts = list.slice(0, 2).map((name) => ({ name, commission: 12, acquiring: 0, logistics: 900, storage: 0 })); }
      for (const k of SHARED) if (st.shared[k] !== undefined) $("#f-" + k).value = st.shared[k];
      $("#f-taxmode").value = st.taxmode || "revenue"; writePer(); tabs(); calc();
      csel.onchange = () => { st.country = csel.value; store.set("shop:country", csel.value); cur = CUR_BY[csel.value] || cur; st.cur = cur; $("#h-cur").value = cur; const list = C.markets[csel.value] || C.markets["*"]; st.mkts = list.slice(0, 2).map((name) => ({ name, commission: 12, acquiring: 0, logistics: st.mkts[0]?.logistics ?? 900, storage: 0 })); st.active = 0; writePer(); tabs(); calc(); };
      $("#h-cur").onchange = () => { cur = $("#h-cur").value; st.cur = cur; calc(); };
      document.querySelectorAll(".h-form input, .h-form select:not(#h-country):not(#h-cur):not(.h-add)").forEach((i) => i.addEventListener("input", calc));
    })();
  }

  // ================= наценка =================
  if (document.querySelector("[data-page=profit]")) {
    let mode = "markup";
    const round = (p) => { const r = $("#p-round").value; if (r === "none" || !p) return Math.round(p * 100) / 100; if (r === "10") return Math.ceil(p / 10) * 10; const end = r === "90" ? 90 : 99; return Math.ceil((p - end) / 100) * 100 + end; };
    const priceOf = (cost, v) => (mode === "markup" ? cost * (1 + v / 100) : mode === "margin" ? (v >= 100 ? NaN : cost / (1 - v / 100)) : v);
    const f = (x) => (Number.isFinite(x) ? x.toLocaleString(loc, { maximumFractionDigits: 2 }) : "—");
    function upd() {
      const cost = H.n($("#p-cost").value), v = H.n($("#p-val").value), raw = priceOf(cost, v), price = mode === "price" ? raw : round(raw);
      const markup = cost ? (price - cost) / cost * 100 : NaN, margin = price ? (price - cost) / price * 100 : NaN;
      $("#p-res").innerHTML = `<div><dt>${esc(T.p_price)}</dt><dd>${f(price)}</dd></div><div><dt>${esc(T.p_markup)}</dt><dd>${f(markup)}%</dd></div><div><dt>${esc(T.p_margin)}</dt><dd>${f(margin)}%</dd></div><div><dt>${esc(T.p_profit)}</dt><dd>${f(price - cost)}</dd></div>`;
      const rows = $("#p-list").value.split("\n").map((l) => l.split(/[;\t]/)).filter((p) => p.length >= 2 && p[0].trim()).map(([name, c]) => { const cc = H.n(c), pp = mode === "price" ? NaN : round(priceOf(cc, v)); return [name.trim(), cc, pp, pp - cc]; });
      $("#p-table tbody").innerHTML = rows.map((r) => `<tr><td>${esc(r[0])}</td><td>${f(r[1])}</td><td><b>${f(r[2])}</b></td><td>${f(r[3])}</td></tr>`).join("");
      return rows;
    }
    document.querySelectorAll("[data-m]").forEach((b) => b.addEventListener("click", () => { mode = b.dataset.m; document.querySelectorAll("[data-m]").forEach((x) => x.setAttribute("aria-checked", String(x === b))); $("#p-vlabel").textContent = b.textContent; $("#p-val").value = mode === "price" ? 1500 : mode === "margin" ? 30 : 50; upd(); }));
    document.querySelectorAll("#p-cost,#p-val,#p-round,#p-list").forEach((i) => i.addEventListener("input", upd));
    $("#p-copy").onclick = (e) => copy(e.currentTarget, upd().map((r) => `${r[0]}\t${r[2]}`).join("\n"));
    $("#p-csv").onclick = () => dl("prices.csv", "\ufeff" + [[T.p_name, T.p_cost, T.p_price, T.p_profit].join(";"), ...upd().map((r) => r.map((x) => (typeof x === "number" ? String(Math.round(x * 100) / 100).replace(".", ",") : `"${x.replace(/"/g, '""')}"`)).join(";"))].join("\n"), "text/csv");
    upd();
  }

  // ================= карточка =================
  if (document.querySelector("[data-page=card]")) {
    const v = (id) => $("#" + id).value.trim();
    function upd() {
      const lim = H.n(v("c-limit")) || 60;
      const title = H.cardTitle({ type: v("c-type"), brand: v("c-brand"), model: v("c-model"), feature: v("c-feature"), size: v("c-size"), color: v("c-color") }, lim);
      $("#c-title").textContent = title; $("#c-tlen").textContent = `${title.length} / ${lim} ${T.chars}`; $("#c-tlen").classList.toggle("over", title.length > lim);
      const ben = v("c-ben").split("\n").map((x) => x.trim()).filter(Boolean);
      const desc = [`${v("c-type")} ${v("c-brand")} ${v("c-model")}`.trim() + (v("c-feature") ? ` — ${v("c-feature")}.` : "."), v("c-use"), ben.map((b) => "• " + b).join("\n")].filter(Boolean).join("\n\n");
      $("#c-desc").textContent = desc;
      const specs = v("c-specs").split("\n").map((l) => l.split(/:\s*/)).filter((p) => p.length >= 2 && p[0].trim());
      $("#c-spec tbody").innerHTML = specs.map(([k, ...r]) => `<tr><th>${esc(k)}</th><td>${esc(r.join(": "))}</td></tr>`).join("");
      const c = H.cardCheck(title + "\n" + desc, C.lang), L = [];
      if (c.stop.length) L.push(["bad", T.ck_stop.replace("{w}", c.stop.join(", "))]);
      if (c.caps.length) L.push(["warn", T.ck_caps.replace("{w}", c.caps.join(", "))]);
      if (c.emoji) L.push(["warn", T.ck_emoji]);
      if (c.repeats.length) L.push(["warn", T.ck_rep.replace("{w}", c.repeats.join(", "))]);
      $("#c-check").innerHTML = (L.length ? L : [["ok", T.ck_ok]]).map(([k, t]) => `<li class="${k}">${esc(t)}</li>`).join("");
    }
    document.querySelectorAll("[data-page=card] input,[data-page=card] textarea").forEach((i) => i.addEventListener("input", upd));
    document.querySelectorAll("[data-copy]").forEach((b) => b.addEventListener("click", () => copy(b, $("#" + b.dataset.copy).textContent)));
    upd();
  }

  // ================= счёт =================
  if (document.querySelector("[data-page=invoice]")) {
    const st = getJ("shop:invoice", null) || { rows: [{ name: "", qty: 1, unit: T.i_unit_def, price: "" }] };
    const box = $("#i-rows");
    const F = ["kind", "no", "date", "cur", "seller", "buyer", "disc", "vat", "notes"];
    for (const k of F) if (st[k] !== undefined) $("#i-" + k).value = st[k];
    if (!$("#i-date").value) $("#i-date").value = new Date().toISOString().slice(0, 10);
    if (st.vatin) $("#i-vatin").checked = true;
    const money = (c) => (c / 100).toLocaleString(loc, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    function rows() {
      box.textContent = "";
      st.rows.forEach((r, i) => {
        const el = document.createElement("div"); el.className = "h-row";
        el.innerHTML = `<input aria-label="${esc(T.i_name)}" placeholder="${esc(T.i_name)}" data-k="name"><input aria-label="${esc(T.i_qty)}" type="number" min="0" step="any" data-k="qty"><input aria-label="${esc(T.i_unitc)}" data-k="unit"><input aria-label="${esc(T.i_price)}" placeholder="${esc(T.i_price)}" type="number" min="0" step="any" data-k="price"><button type="button" class="h-x" aria-label="×">×</button>`;
        el.querySelectorAll("input").forEach((inp) => { inp.value = r[inp.dataset.k] ?? ""; inp.addEventListener("input", () => { r[inp.dataset.k] = inp.value; draw(); }); });
        el.querySelector("button").onclick = () => { st.rows.splice(i, 1); if (!st.rows.length) st.rows.push({ name: "", qty: 1, unit: T.i_unit_def, price: "" }); rows(); draw(); };
        box.append(el);
      });
    }
    function draw() {
      for (const k of F) st[k] = $("#i-" + k).value; st.vatin = $("#i-vatin").checked; setJ("shop:invoice", st);
      const v = H.n(st.vat), r = H.invoice(st.rows, { discount: st.disc, vat: v, vatIncluded: st.vatin }), cur = st.cur;
      const d = st.date ? new Date(st.date + "T00:00").toLocaleDateString(loc) : "";
      const title = `${st.kind === "quote" ? T.k_quote : T.k_invoice} № ${esc(st.no)}${d ? " — " + d : ""}`;
      const tr = r.rows.map((x, i) => `<tr><td>${i + 1}</td><td>${esc(x.name)}</td><td>${x.qty.toLocaleString(loc)}</td><td>${esc(x.unit || "")}</td><td>${money(Math.round(x.price * 100))}</td><td>${money(x.sum)}</td></tr>`).join("");
      const tot = [[T.i_sub, r.sub], r.discount ? [`${T.i_dsc} ${H.n(st.disc)}%`, -r.discount] : null, !st.vatin && v ? [T.i_net, r.net] : null, v ? [st.vatin ? `${T.i_incl} ${v}%` : `${T.i_vatl} ${v}%`, r.vat] : [T.i_novat, null]].filter(Boolean);
      $("#i-doc").innerHTML = `<h2>${title}</h2><div class="pp"><div><small>${esc(T.i_seller.split(" (")[0])}</small><p>${esc(st.seller).replace(/\n/g, "<br>") || "—"}</p></div><div><small>${esc(T.i_buyer)}</small><p>${esc(st.buyer).replace(/\n/g, "<br>") || "—"}</p></div></div>
<table><thead><tr><th>№</th><th>${esc(T.i_name)}</th><th>${esc(T.i_qty)}</th><th>${esc(T.i_unitc)}</th><th>${esc(T.i_price)}</th><th>${esc(T.i_sum)}</th></tr></thead><tbody>${tr}</tbody></table>
<dl>${tot.map(([k, x]) => `<div><dt>${esc(k)}</dt><dd>${x === null ? "—" : money(x)}</dd></div>`).join("")}<div class="t"><dt>${esc(T.i_tot)}</dt><dd>${money(r.total)} ${esc(cur)}</dd></div></dl>
${st.notes ? `<p class="nt">${esc(st.notes).replace(/\n/g, "<br>")}</p>` : ""}<p class="sg">${esc(T.i_sign)} ____________________</p>`;
    }
    $("#i-add").onclick = () => { st.rows.push({ name: "", qty: 1, unit: T.i_unit_def, price: "" }); rows(); box.lastElementChild.querySelector("input").focus(); };
    document.querySelectorAll("[data-page=invoice] .h-form > label input, [data-page=invoice] .h-form > label select, [data-page=invoice] .h-form > label textarea").forEach((x) => x.addEventListener("input", draw));
    $("#i-print").onclick = () => window.print();
    rows(); draw();
  }

  // ================= фиды =================
  if (document.querySelector("[data-page=feed]")) {
    let fmt = "google";
    const EXT = { google: ["feed-google.xml", "application/xml"], yml: ["feed.yml", "application/xml"], meta: ["feed-meta.csv", "text/csv"] };
    function build() {
      const items = H.normalize(H.csvParse($("#f-csv").value)), o = { shop: $("#f-shop").value.trim(), url: $("#f-url").value.trim(), currency: $("#f-cur").value };
      const issues = H.validate(items);
      $("#f-count").textContent = T.ff_items.replace("{n}", items.length);
      $("#f-issues").innerHTML = issues.length ? issues.slice(0, 30).map((i) => `<li class="${i.dup ? "warn" : "bad"}">${esc(i.dup ? T.fi_dup.replace("{f}", i.dup.join(", ")) : i.miss ? T.fi_miss.replace("{row}", i.row).replace("{f}", i.miss.join(", ")) : T.fi_bad.replace("{row}", i.row).replace("{f}", i.bad))}</li>`).join("") : `<li class="ok">${esc(T.ff_ok)}</li>`;
      const out = fmt === "google" ? H.google(items, o) : fmt === "yml" ? H.yml(items, o) : H.meta(items, o);
      $("#f-out").textContent = out; $("#f-fname").textContent = EXT[fmt][0];
      return out;
    }
    document.querySelectorAll("[data-f]").forEach((b) => b.addEventListener("click", () => { fmt = b.dataset.f; document.querySelectorAll("[data-f]").forEach((x) => x.setAttribute("aria-checked", String(x === b))); build(); }));
    document.querySelectorAll("#f-csv,#f-shop,#f-url,#f-cur").forEach((i) => i.addEventListener("input", build));
    const load = async (file) => { if (!file) return; $("#f-name").textContent = file.name; const buf = await file.arrayBuffer(); let t = new TextDecoder("utf-8").decode(buf); if (t.includes("\ufffd")) t = new TextDecoder("windows-1251").decode(buf); $("#f-csv").value = t.replace(/^\ufeff/, ""); build(); };
    $("#f-file").addEventListener("change", (e) => load(e.target.files[0]));
    const drop = $("#f-drop");
    ["dragenter", "dragover"].forEach((t) => drop.addEventListener(t, (e) => { e.preventDefault(); drop.classList.add("over"); }));
    ["dragleave", "drop"].forEach((t) => drop.addEventListener(t, () => drop.classList.remove("over")));
    drop.addEventListener("drop", (e) => { e.preventDefault(); load(e.dataTransfer.files[0]); });
    $("#f-dl").onclick = () => dl(EXT[fmt][0], build(), EXT[fmt][1]);
    build();
  }
})();
