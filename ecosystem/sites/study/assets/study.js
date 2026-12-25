/* study.disserio.com — интерфейс. Сеть: только запросы браузера к api.crossref.org и openlibrary.org по нажатию «Найти». */
(() => {
  "use strict";
  const St = window.Study, C = window.__S || { s: {} }, T = C.s, $ = (s) => document.querySelector(s);
  if (!St) return;
  const store = window.__kit?.store || { get: () => null, set: () => {} };
  const getJ = (k, d) => { try { const v = store.get(k); return v ? JSON.parse(v) : d; } catch { return d; } };
  const setJ = (k, v) => store.set(k, JSON.stringify(v));
  const flash = (btn, txt) => { const o = btn.textContent; btn.textContent = txt; setTimeout(() => (btn.textContent = o), 1400); };
  function copyRich(btn, text, html) {
    const done = () => flash(btn, T.copied);
    if (navigator.clipboard && window.ClipboardItem && html) {
      navigator.clipboard.write([new ClipboardItem({ "text/plain": new Blob([text], { type: "text/plain" }), "text/html": new Blob([html], { type: "text/html" }) })]).then(done, () => navigator.clipboard.writeText(text).then(done));
    } else if (navigator.clipboard) navigator.clipboard.writeText(text).then(done); else done();
  }
  const download = (name, text, type = "text/plain") => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type: type + ";charset=utf-8" })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); };

  // ================= библиография =================
  const form = $("#s-form");
  if (form) {
    const out = $("#s-out"), status = $("#s-status"), addB = $("#s-add"), copyB = $("#s-copy"), q = $("#s-q");
    let style = store.get("study:style") || (!/^(ru|kk)$/.test(C.lang) ? "apa" : "gost");
    let editing = null; // индекс в списке
    let list = getJ("study:refs", []);
    const F = form.elements;
    const setStatus = (msg, kind) => { status.textContent = msg || ""; status.className = "s-status " + (kind || ""); };
    function showFields() { const t = F.type.value; form.querySelectorAll("[data-show]").forEach((l) => (l.hidden = !l.dataset.show.split(" ").includes(t))); }
    function read() {
      const r = { type: F.type.value, authors: St.parseNames(F.authors.value) };
      for (const k of ["title", "journal", "site", "url", "degree", "city", "publisher", "year", "volume", "issue", "pages", "doi", "isbn", "accessed"]) r[k] = F[k].value.trim();
      return r;
    }
    function fill(r) {
      form.reset(); F.type.value = r.type || "article"; F.authors.value = St.namesToText(r.authors);
      for (const k of ["title", "journal", "site", "url", "degree", "city", "publisher", "year", "volume", "issue", "pages", "doi", "isbn", "accessed"]) if (r[k]) F[k].value = r[k];
      showFields(); render();
    }
    const ready = (r) => !!r.title;
    function render() {
      const r = read();
      if (!ready(r)) { out.textContent = T.card_empty; out.classList.add("empty"); addB.disabled = copyB.disabled = true; return; }
      out.innerHTML = St.html(St.format(style, r)); out.classList.remove("empty");
      addB.disabled = copyB.disabled = false; addB.textContent = editing !== null ? "✓ " + T.edit : T.add;
    }
    function openForm(on) { form.hidden = !on; $("#s-manual").setAttribute("aria-expanded", String(on)); }
    document.querySelectorAll("[data-style]").forEach((b) => {
      b.setAttribute("aria-selected", String(b.dataset.style === style));
      b.addEventListener("click", () => { style = b.dataset.style; store.set("study:style", style); document.querySelectorAll("[data-style]").forEach((x) => x.setAttribute("aria-selected", String(x === b))); render(); renderList(); });
    });
    form.addEventListener("input", render); F.type.addEventListener("change", () => { showFields(); render(); });
    $("#s-manual").addEventListener("click", () => { openForm(form.hidden); if (!form.hidden) F.title.focus(); });
    copyB.onclick = () => { const s = St.format(style, read()); copyRich(copyB, St.plain(s), St.html(s)); };
    addB.onclick = () => {
      const r = read(); if (!ready(r)) return;
      if (editing !== null) list[editing] = r; else list.push(r);
      editing = null; setJ("study:refs", list); renderList(); render();
      document.getElementById("list").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "nearest" });
    };

    async function lookup(e) {
      e && e.preventDefault();
      const d = St.detect(q.value);
      editing = null;
      if (d.kind === "empty") return;
      if (d.kind === "doi") {
        setStatus(T.st_search, "busy");
        try {
          const res = await fetch("https://api.crossref.org/works/" + encodeURIComponent(d.value), { headers: { Accept: "application/json" } });
          if (res.status === 404) { fill({ type: "article", doi: d.value }); openForm(true); return setStatus(T.st_nf, "warn"); }
          if (!res.ok) throw new Error(res.status);
          fill(St.fromCrossref(await res.json())); openForm(true); setStatus(T.st_ok, "ok");
        } catch { fill({ type: "article", doi: d.value }); openForm(true); setStatus(T.st_net, "warn"); }
        return;
      }
      if (d.kind === "isbn") {
        if (!St.isbnValid(d.value)) return setStatus(T.st_bisbn, "warn");
        setStatus(T.st_search, "busy");
        try {
          const res = await fetch(`https://openlibrary.org/api/books?bibkeys=ISBN:${d.value}&format=json&jscmd=data`);
          if (!res.ok) throw new Error(res.status);
          const r = St.fromOpenLibrary(d.value, await res.json());
          if (!r) { fill({ type: "book", isbn: d.value }); openForm(true); return setStatus(T.st_nisbn, "warn"); }
          fill(r); openForm(true); setStatus(T.st_ok, "ok");
        } catch { fill({ type: "book", isbn: d.value }); openForm(true); setStatus(T.st_net, "warn"); }
        return;
      }
      if (d.kind === "url") {
        let host = ""; try { host = new URL(d.value).hostname.replace(/^www\./, ""); } catch {}
        fill({ type: "web", url: d.value, site: host, accessed: new Date().toISOString().slice(0, 10) }); openForm(true); F.title.focus();
        return setStatus(T.st_url, "warn");
      }
      fill({ type: "article", title: d.value }); openForm(true); setStatus(T.st_text, "warn");
    }
    $("#s-look").addEventListener("submit", lookup);

    // список
    const refs = $("#s-refs");
    function sorted() { return St.sortList(list.map((r, i) => ({ ...r, _i: i })), style); }
    function renderList() {
      refs.textContent = "";
      for (const r of sorted()) {
        const li = document.createElement("li");
        const s = St.format(style, r);
        li.innerHTML = `<p class="ref">${St.html(s)}</p><div class="ref-act"><button type="button" class="s-mini" data-a="copy">${T.copy}</button><button type="button" class="s-mini" data-a="edit">${T.edit}</button><button type="button" class="s-mini" data-a="del">${T.remove}</button></div>`;
        li.querySelector("[data-a=copy]").onclick = (e) => copyRich(e.currentTarget, St.plain(s), St.html(s));
        li.querySelector("[data-a=edit]").onclick = () => { editing = r._i; fill(list[r._i]); openForm(true); document.getElementById("cite").scrollIntoView({ block: "start" }); };
        li.querySelector("[data-a=del]").onclick = () => { list.splice(r._i, 1); setJ("study:refs", list); editing = null; renderList(); };
        refs.append(li);
      }
      const n = list.length;
      $("#s-empty").hidden = n > 0; ["#s-copyall", "#s-txt", "#s-docx", "#s-clear"].forEach((id) => ($(id).disabled = !n));
    }
    const allText = () => sorted().map((r, i) => `${i + 1}. ${St.plain(St.format(style, r))}`).join("\n");
    const allHtml = () => "<ol>" + sorted().map((r) => `<li>${St.html(St.format(style, r))}</li>`).join("") + "</ol>";
    $("#s-copyall").onclick = (e) => copyRich(e.currentTarget, allText(), allHtml());
    $("#s-txt").onclick = () => download("references-" + style + ".txt", allText());
    // .docx: собирается в браузере (JSZip грузится по кнопке), Times New Roman 14, интервал 1,5, абзацный отступ 1,25 см, курсив сохраняется
    const xe = (t) => t.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
    const runs = (s) => s.split(/(\*[^*]+\*)/).filter(Boolean).map((part) => { const it = /^\*[^*]+\*$/.test(part); const t = it ? part.slice(1, -1) : part;
      return `<w:r><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman"/>${it ? "<w:i/>" : ""}<w:sz w:val="28"/></w:rPr><w:t xml:space="preserve">${xe(t)}</w:t></w:r>`; }).join("");
    const para = (inner) => `<w:p><w:pPr><w:spacing w:line="360" w:lineRule="auto" w:after="0"/><w:ind w:firstLine="709"/><w:jc w:val="both"/></w:pPr>${inner}</w:p>`;
    function docxXml() {
      const head = `<w:p><w:pPr><w:spacing w:line="360" w:lineRule="auto" w:after="0"/><w:jc w:val="center"/></w:pPr>${runs(T.docx_title || "Список литературы")}</w:p>`;
      const body = sorted().map((r, i) => para(runs(`${i + 1}. ` + St.format(style, r)))).join("");
      return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${head}${body}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="567" w:bottom="1134" w:left="1701" w:header="709" w:footer="709" w:gutter="0"/></w:sectPr></w:body></w:document>`;
    }
    const loadZip = () => window.JSZip ? Promise.resolve(window.JSZip) : new Promise((ok, no) => { const sc = document.createElement("script"); sc.src = "/assets/vendor/jszip.min.js"; sc.onload = () => ok(window.JSZip); sc.onerror = no; document.head.append(sc); });
    $("#s-docx").onclick = async () => {
      const Z = new (await loadZip())();
      Z.file("[Content_Types].xml", '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>');
      Z.file("_rels/.rels", '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>');
      Z.file("word/document.xml", docxXml());
      const blob = await Z.generateAsync({ type: "blob", mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" });
      const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "references-" + style + ".docx"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    };
    $("#s-clear").onclick = () => { if (confirm(T.confirm_clear)) { list = []; setJ("study:refs", list); renderList(); } };
    showFields(); renderList();
    if (!form.hidden) { F.type.value = "book"; showFields(); }
    else fill({ type: "article", authors: [{ family: "LeCun", given: "Yann" }, { family: "Bengio", given: "Yoshua" }, { family: "Hinton", given: "Geoffrey" }], title: "Deep learning", journal: "Nature", year: "2015", volume: "521", issue: "7553", pages: "436-444", doi: "10.1038/nature14539" });
    if (matchMedia("(min-width: 1001px)").matches) openForm(true);
    render();
  }

  // ================= карточки =================
  if (document.querySelector("[data-page=cards]")) {
    let deck = getJ("study:deck", []), queue = [], cur = null, review = false;
    const meta = $("#fc-meta"), qEl = $("#fc-q"), aEl = $("#fc-a"), show = $("#fc-show"), yes = $("#fc-yes"), no = $("#fc-no"), again = $("#fc-again");
    const save = () => setJ("study:deck", deck);
    function boxes() {
      const b = $("#fc-boxes"); b.textContent = "";
      St.BOX_DAYS.forEach((_, i) => { const n = deck.filter((c) => c.box === i).length; const el = document.createElement("span"); el.innerHTML = `<i style="--h:${deck.length ? n / deck.length : 0}"></i><b>${n}</b><small>${T.fc_box} ${i + 1}</small>`; b.append(el); });
    }
    function next() {
      queue = review ? queue : St.dueCards(deck).sort(() => Math.random() - 0.5);
      cur = queue.shift() || null;
      const due = St.dueCards(deck).length;
      meta.textContent = deck.length ? `${due} ${T.fc_due} · ${deck.length} ${T.fc_total}` : "";
      aEl.hidden = true; yes.hidden = no.hidden = true;
      qEl.classList.toggle("note", !cur);
      if (!deck.length) { qEl.textContent = T.fc_empty; show.hidden = true; again.hidden = true; }
      else if (!cur) { qEl.textContent = T.fc_done; show.hidden = true; again.hidden = false; review = false; }
      else { qEl.textContent = cur.q; aEl.textContent = cur.a; show.hidden = false; again.hidden = true; }
      boxes();
    }
    function reveal() { if (!cur) return; aEl.hidden = false; show.hidden = true; yes.hidden = no.hidden = false; yes.focus({ preventScroll: true }); }
    function answer(knew) {
      if (!cur) return; const i = deck.findIndex((c) => c.q === cur.q && c.a === cur.a);
      if (i >= 0) deck[i] = St.grade(deck[i], knew); save();
      if (!knew && review) queue.push(deck[i]);
      next();
    }
    show.onclick = reveal; yes.onclick = () => answer(true); no.onclick = () => answer(false);
    again.onclick = () => { review = true; queue = [...deck].sort(() => Math.random() - 0.5); next(); };
    $("#fc-card").addEventListener("click", () => (aEl.hidden ? reveal() : null));
    document.addEventListener("keydown", (e) => {
      if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
      if (e.key === " " && !show.hidden) { e.preventDefault(); reveal(); } else if (e.key === "1" && !no.hidden) answer(false); else if (e.key === "2" && !yes.hidden) answer(true);
    });
    $("#fc-create").onclick = () => { const d = St.parseDeck($("#fc-in").value); if (!d.length) return; deck = d; review = false; save(); next(); };
    $("#fc-add").onclick = () => { const d = St.parseDeck($("#fc-in").value).filter((c) => !deck.some((x) => x.q === c.q)); deck = deck.concat(d); save(); next(); };
    $("#fc-csv").onclick = () => download("flashcards.csv", "\ufeff" + deck.map((c) => [c.q, c.a, c.box + 1].map((x) => `"${String(x).replace(/"/g, '""')}"`).join(";")).join("\n"), "text/csv");
    $("#fc-reset").onclick = () => { deck = deck.map((c) => ({ ...c, box: 0, due: 0, seen: 0 })); save(); review = false; next(); };
    if (!deck.length && store.get("study:deck") === null) { deck = St.parseDeck($("#fc-in").value); save(); }   // первый визит: колода из примера
    if (deck.length) $("#fc-create").textContent = T.fc_replace;
    next();
  }

  // ================= статистика =================
  if (document.querySelector("[data-page=stats]")) {
    const res = $("#st-res"), ver = $("#st-verdict"), err = $("#st-err");
    const loc = !/^(ru|kk)$/.test(C.lang) ? "en" : "ru";
    const f = (x, d = 3) => (x === null || x === undefined || !Number.isFinite(x) ? "—" : Math.abs(x) < 1e-4 && x !== 0 ? x.toExponential(2) : x.toLocaleString(loc, { maximumFractionDigits: d }));
    const fp = (p) => (p < 0.001 ? "< 0,001".replace(",", loc === "en" ? "." : ",") : f(p, 3));
    const mode = () => document.querySelector("input[name=mode]:checked").value;
    function calc() {
      const m = mode(); $("#st-bwrap").hidden = m === "desc"; err.textContent = ""; ver.textContent = ""; res.textContent = "";
      const A = St.num($("#st-a").value), B = St.num($("#st-b").value);
      if (A === null || (m !== "desc" && B === null)) return (err.textContent = T.e_nan);
      if (!A.length || (m !== "desc" && !B.length)) return (err.textContent = T.e_empty);
      let rows = [];
      if (m === "desc") { const d = St.describe(A); rows = [[T.r_n, d.n], [T.r_mean, f(d.mean)], [T.r_median, f(d.median)], [T.r_sd, f(d.sd)], [T.r_se, f(d.se)], [T.r_min, f(d.min)], [T.r_max, f(d.max)], [T.r_q, `${f(d.q1)} – ${f(d.q3)}`]]; }
      else {
        const r = St.ttest(m === "corr" ? "corr" : m, A, B);
        if (r.error) return (err.textContent = T["e_" + r.error]);
        if (m === "corr") { rows = [[T.r_n, r.n], [T.r_r, f(r.r)], [T.r_r2, f(r.r2)], [T.r_df, r.df], [T.r_p, fp(r.p)], [T.r_line, `y = ${f(r.slope)}·x ${r.intercept < 0 ? "−" : "+"} ${f(Math.abs(r.intercept))}`]]; ver.textContent = `${r.p < 0.05 ? T.w_csig : T.w_cns} (r = ${f(r.r, 2)}, p ${r.p < 0.001 ? "" : "= "}${fp(r.p)}).`; }
        else { rows = [[m === "paired" ? "Δ" : `${T.r_mean} A / B`, m === "paired" ? f(r.meanD) : `${f(r.meanA)} / ${f(r.meanB)}`], [T.r_t, f(r.t)], [T.r_df, f(r.df, 2)], [T.r_p, fp(r.p)], [T.r_d, f(r.d, 2)]]; ver.textContent = `${r.p < 0.05 ? T.w_sig : T.w_ns} (t(${f(r.df, 1)}) = ${f(r.t, 2)}, p ${r.p < 0.001 ? "" : "= "}${fp(r.p)}).`; }
      }
      for (const [k, v] of rows) { const dt = document.createElement("dt"), dd = document.createElement("dd"); dt.textContent = k; dd.textContent = v; res.append(dt, dd); }
    }
    document.querySelectorAll("input[name=mode]").forEach((r) => r.addEventListener("change", calc));
    $("#st-a").addEventListener("input", calc); $("#st-b").addEventListener("input", calc); calc();
  }

  // ================= оформление .docx =================
  if (document.querySelector("[data-page=thesis]")) {
    const NS = "http://schemas.openxmlformats.org/wordprocessingml/2006/main";
    const W = (el, n) => { if (!el) return null; for (const c of el.children) if (c.localName === n) return c; return null; };
    const A = (el, n) => (el ? el.getAttributeNS(NS, n) || el.getAttribute("w:" + n) : null);
    const mm = (t) => t / 56.6929, cm = (t) => t / 566.929;
    const PRE = { vuz: { rl: 30, rr: 10, rt: 20, rb: 20, rf: "Times New Roman", rs1: 12, rs2: 14, ri: 1.5, rn: 1.25 }, gost: { rl: 30, rr: 15, rt: 20, rb: 20, rf: "Times New Roman", rs1: 12, rs2: 14, ri: 1.5, rn: 1.25 } };
    let last = null;
    function styles(xml) {
      const d = new DOMParser().parseFromString(xml, "application/xml"), map = {}, def = {};
      const dd = d.getElementsByTagNameNS(NS, "docDefaults")[0];
      if (dd) { def.rPr = dd.getElementsByTagNameNS(NS, "rPrDefault")[0]?.getElementsByTagNameNS(NS, "rPr")[0]; def.pPr = dd.getElementsByTagNameNS(NS, "pPrDefault")[0]?.getElementsByTagNameNS(NS, "pPr")[0]; }
      for (const s of d.getElementsByTagNameNS(NS, "style")) { const id = A(s, "styleId"); map[id] = { id, type: A(s, "type"), name: A(W(s, "name"), "val") || "", based: A(W(s, "basedOn"), "val"), def: A(s, "default") === "1", pPr: W(s, "pPr"), rPr: W(s, "rPr") }; }
      return { map, def };
    }
    const chain = (S, id) => { const o = []; let g = 0; while (id && S.map[id] && g++ < 10) { o.push(S.map[id]); id = S.map[id].based; } return o; };
    const pick = (els, n) => { for (const e of els) { const x = W(e, n); if (x) return x; } return null; };
    function analyze(doc, S) {
      const body = doc.getElementsByTagNameNS(NS, "body")[0], r = { margins: null, size: null, paras: 0, fonts: {}, sizes: {}, spacing: {}, indent: {}, align: {} };
      const sect = [...doc.getElementsByTagNameNS(NS, "sectPr")], ls = sect[sect.length - 1];
      if (ls) { const m = W(ls, "pgMar"), z = W(ls, "pgSz"); if (m) r.margins = { l: mm(+A(m, "left")), r: mm(+A(m, "right")), t: mm(+A(m, "top")), b: mm(+A(m, "bottom")) }; if (z) r.size = { w: +A(z, "w"), h: +A(z, "h") }; }
      const defStyle = Object.values(S.map).find((s) => s.type === "paragraph" && s.def);
      for (const p of body.children) {
        if (p.localName !== "p") continue;
        const txt = [...p.getElementsByTagNameNS(NS, "t")].map((t) => t.textContent).join(""); if (txt.length < 60) continue;
        const pPr = W(p, "pPr"), sid = (pPr && A(W(pPr, "pStyle"), "val")) || (defStyle && defStyle.id), ch = chain(S, sid);
        if (/heading|заголовок|title|toc|оглавление|caption|list|список/.test((ch[0]?.name || "").toLowerCase()) || (pPr && W(pPr, "numPr"))) continue;
        r.paras++;
        const pp = [pPr, ...ch.map((c) => c.pPr), S.def.pPr];
        const sp = pick(pp, "spacing"); let line = null; if (sp && A(sp, "line") && (A(sp, "lineRule") || "auto") === "auto") line = +A(sp, "line") / 240;
        const lk = line === null ? "—" : line.toFixed(2); r.spacing[lk] = (r.spacing[lk] || 0) + 1;
        const ind = pick(pp, "ind"), fl = ind && A(ind, "firstLine") ? cm(+A(ind, "firstLine")) : 0, ik = fl.toFixed(2); r.indent[ik] = (r.indent[ik] || 0) + 1;
        const jc = A(pick(pp, "jc"), "val") || "left"; r.align[jc] = (r.align[jc] || 0) + 1;
        for (const run of p.getElementsByTagNameNS(NS, "r")) {
          const t = [...run.getElementsByTagNameNS(NS, "t")].map((x) => x.textContent).join(""); if (!t.trim()) continue;
          const rp0 = W(run, "rPr"), rs = A(W(rp0, "rStyle"), "val"), rc = rs ? chain(S, rs) : [];
          const rp = [rp0, ...rc.map((c) => c.rPr), ...ch.map((c) => c.rPr), S.def.rPr];
          const fo = pick(rp, "rFonts"), fn = (fo && (A(fo, "ascii") || A(fo, "hAnsi") || A(fo, "cs"))) || "—";
          const sz = pick(rp, "sz"), sv = sz ? String(+A(sz, "val") / 2) : "—";
          r.fonts[fn] = (r.fonts[fn] || 0) + t.length; r.sizes[sv] = (r.sizes[sv] || 0) + t.length;
        }
      }
      return r;
    }
    const tot = (o) => Object.values(o).reduce((a, b) => a + b, 0), top = (o) => (Object.entries(o).sort((a, b) => b[1] - a[1])[0] || ["—"])[0];
    const share = (o, fn) => (tot(o) ? Math.round(Object.entries(o).filter(([k]) => fn(k)).reduce((a, [, v]) => a + v, 0) / tot(o) * 100) : 0);
    function show(r) {
      const out = $("#th-out"); out.textContent = ""; const v = (i) => parseFloat($("#" + i).value), loc = !/^(ru|kk)$/.test(C.lang) ? "en" : "ru";
      const row = (ok, t, d) => { const li = document.createElement("li"); li.className = ok === null ? "muted" : ok ? "ok" : "bad"; li.innerHTML = "<b></b><span></span>"; li.firstChild.textContent = t; li.lastChild.textContent = d || ""; out.append(li); };
      const n1 = (x) => x.toLocaleString(loc, { maximumFractionDigits: 1 });
      if (r.size) { const a4 = Math.abs(r.size.w - 11906) < 60 && Math.abs(r.size.h - 16838) < 60; row(a4, T.th_a4, a4 ? "" : `${Math.round(mm(r.size.w))}×${Math.round(mm(r.size.h))} mm`); }
      if (r.margins) [["l", T.th_ml, "rl"], ["r", T.th_mr, "rr"], ["t", T.th_mt, "rt"], ["b", T.th_mb, "rb"]].forEach(([k, nm, id]) => row(r.margins[k] + 0.6 >= v(id), `${T.th_margin} ${nm} ${T.th_min} ${v(id)} мм`.replace("мм", !/^(ru|kk)$/.test(C.lang) ? "mm" : "мм"), `${T.th_in}: ${n1(r.margins[k])}`));
      else row(null, T.th_nomargin);
      if (!r.paras) return row(null, T.th_nopara);
      row(null, `${T.th_paras}: ${r.paras}`);
      const font = $("#rf").value.trim().toLowerCase();
      const fp = share(r.fonts, (k) => k.toLowerCase() === font); row(fp >= 95, `${T.th_fontok} ${$("#rf").value}`, `${T.th_share} ${fp}% · ${T.th_most}: ${top(r.fonts)}`);
      const sp = share(r.sizes, (k) => k !== "—" && +k >= v("rs1") && +k <= v("rs2")); row(sp >= 95, `${T.th_size} ${v("rs1")}–${v("rs2")} pt`, `${T.th_share} ${sp}% · ${T.th_most}: ${top(r.sizes)}`);
      const ip = share(r.spacing, (k) => k !== "—" && Math.abs(+k - v("ri")) < 0.06); row(ip >= 90, `${T.th_spacing} ${v("ri")}`, `${ip}% ${T.th_of} · ${T.th_most}: ${top(r.spacing)}`);
      const np = share(r.indent, (k) => Math.abs(+k - v("rn")) < 0.06); row(np >= 90, `${T.th_indent} ${v("rn")} cm`, `${np}% ${T.th_of} · ${T.th_most}: ${top(r.indent)}`);
      const jp = share(r.align, (k) => k === "both"); row(jp >= 90, T.th_just, `${jp}% ${T.th_of}`);
    }
    async function run(file) {
      const err = $("#th-err"); err.textContent = "";
      if (!file) return; $("#th-name").textContent = file.name;
      if (!/\.docx$/i.test(file.name)) return (err.textContent = T.th_err_type);
      try {
        const z = await JSZip.loadAsync(await file.arrayBuffer());
        const dx = await z.file("word/document.xml").async("string");
        const sx = z.file("word/styles.xml") ? await z.file("word/styles.xml").async("string") : `<w:styles xmlns:w="${NS}"/>`;
        last = analyze(new DOMParser().parseFromString(dx, "application/xml"), styles(sx)); show(last);
      } catch { $("#th-out").textContent = ""; err.textContent = T.th_err_read; }
    }
    $("#th-file").addEventListener("change", (e) => run(e.target.files[0]));
    const drop = $("#th-drop");
    ["dragenter", "dragover"].forEach((t) => drop.addEventListener(t, (e) => { e.preventDefault(); drop.classList.add("over"); }));
    ["dragleave", "drop"].forEach((t) => drop.addEventListener(t, () => drop.classList.remove("over")));
    drop.addEventListener("drop", (e) => { e.preventDefault(); run(e.dataTransfer.files[0]); });
    document.querySelectorAll(".s-th-fields input").forEach((i) => i.addEventListener("input", () => last && show(last)));
    $("#th-preset").addEventListener("change", (e) => { const p = PRE[e.target.value]; for (const k in p) $("#" + k).value = p[k]; last && show(last); });
  }
})();
