/* studio.disserio.com — пульт поста, стена превью, проверка, пакет и доска согласования. Всё в этом браузере. */
(function () {
  "use strict";
  const X = window.StudioEngine, D = JSON.parse(document.getElementById("st-data").textContent), s = D.s, lang = D.lang;
  const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
  const esc = (x) => String(x ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const tpl = (k, o) => String(s[k] || "").replace(/\{(\w+)\}/g, (_, x) => o[x]);
  const KEY = "disserio-studio-v1";
  let st; try { st = JSON.parse(localStorage.getItem(KEY)); } catch { /* */ }
  if (!st || !st.brand) st = { brand: { name: s.sample_brand, voice: "", banned: "", cta: D.cta, tags: "", link: D.linknote }, text: s.sample_text, link: s.sample_link, sample: true, board: [], nets: null, who: "" };
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch { /* */ } };
  let img = null, focus = [0.5, 0.5];
  const BF = { "st-b-name": "name", "st-b-voice": "voice", "st-b-banned": "banned", "st-b-cta": "cta", "st-b-tags": "tags", "st-b-link": "link" };
  for (const [id, k] of Object.entries(BF)) { $("#" + id).value = st.brand[k] || ""; $("#" + id).addEventListener("input", (e) => { st.brand[k] = e.target.value; save(); render(); }); }
  $("#st-text").value = st.text; $("#st-link").value = st.link || ""; $("#st-who").value = st.who || "";
  if (st.nets) $$(".st-chip input").forEach((c) => (c.checked = st.nets.includes(c.value)));
  $("#st-text").addEventListener("input", (e) => { st.text = e.target.value; st.sample = false; save(); render(); });
  $("#st-link").addEventListener("input", (e) => { st.link = e.target.value.trim(); save(); render(); });
  $("#st-who").addEventListener("input", (e) => { st.who = e.target.value; save(); });
  $$(".st-chip input").forEach((c) => c.addEventListener("change", () => { st.nets = $$(".st-chip input:checked").map((x) => x.value); save(); render(); }));
  const nets = () => $$(".st-chip input:checked").map((x) => x.value);
  const opts = () => ({ link: st.link, linkNote: st.brand.link, extraTags: (st.brand.tags || "").split(/\s+/).filter(Boolean), hasMedia: !!img });

  // картинка и точка интереса
  $("#st-file").addEventListener("change", (e) => { const f = e.target.files[0]; if (!f) return; const u = URL.createObjectURL(f); const im = new Image(); im.onload = () => { img = im; focus = [0.5, 0.5]; $("#st-imgsrc").src = u; $("#st-imgbox").hidden = false; $("#st-imgh").hidden = false; dot(); render(); }; im.src = u; });
  const dot = () => { const f = $("#st-focus"); f.style.left = focus[0] * 100 + "%"; f.style.top = focus[1] * 100 + "%"; };
  $("#st-imgbox").addEventListener("click", (e) => { const r = e.currentTarget.getBoundingClientRect(); focus = [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; dot(); render(); });
  function cropCanvas(net, maxW = 1080) {
    const n = X.NETS[net], c = X.crop(img.naturalWidth, img.naturalHeight, n.ratio, focus[0], focus[1]), k = Math.min(1, maxW / c.w);
    const cv = document.createElement("canvas"); cv.width = Math.round(c.w * k); cv.height = Math.round(c.h * k); cv.getContext("2d").drawImage(img, c.x, c.y, c.w, c.h, 0, 0, cv.width, cv.height); return cv;
  }

  function render() {
    $("#st-bname").textContent = st.brand.name || "—"; $("#st-sample").hidden = !st.sample;
    const is = X.check(st.text, { banned: (st.brand.banned || "").split(","), cta: st.brand.cta });
    $("#st-checks").innerHTML = is.length ? is.map((x) => `<li>${esc(tpl("c_" + x.k, x))}</li>`).join("") : `<li class="ok">${esc(s.c_ok)}</li>`;
    $("#st-wall").innerHTML = nets().map((net) => {
      const n = X.NETS[net], a = X.adapt(st.text, net, opts()), url = X.share(net, a.text, st.link);
      return `<article class="st-pv" data-net="${net}"><header><b>${esc(n.name)}</b><span class="${a.limit && a.len > a.limit ? "bad" : ""}">${a.limit ? `${a.len} / ${a.limit} ${esc(s.len)}` : esc(s.nolim)}</span></header>
${img ? `<div class="st-pimg" style="aspect-ratio:${n.ratio[0]}/${n.ratio[1]}"><img data-crop="${net}" alt=""></div>` : ""}
<div class="st-ptext">${esc(a.text).replace(/(#[\p{L}\p{N}_]+)/gu, "<em>$1</em>").replace(/\n/g, "<br>")}</div>${a.cut ? `<p class="st-cut">${esc(s.cut)}</p>` : ""}
<footer><button type="button" class="st-btn st-sm" data-copy="${net}">${esc(s.copy)}</button>${url ? `<a class="st-btn st-sm" href="${esc(url)}" target="_blank" rel="noopener" title="${esc(s.share_h)}">${esc(s.share)}</a>` : ""}</footer></article>`;
    }).join("");
    if (img) $$("[data-crop]").forEach((im) => { im.src = cropCanvas(im.dataset.crop, 600).toDataURL("image/jpeg", 0.85); });
    board();
  }
  $("#st-wall").addEventListener("click", async (e) => { const b = e.target.closest("[data-copy]"); if (!b) return; try { await navigator.clipboard.writeText(X.adapt(st.text, b.dataset.copy, opts()).text); b.textContent = s.copied; setTimeout(() => (b.textContent = s.copy), 1200); } catch { /* */ } });

  // пакет: тексты по площадкам и кадры
  $("#st-pack").onclick = async () => {
    const z = new window.JSZip(), base = (st.brand.name || "post").replace(/[^\p{L}\p{N}]+/gu, "-").toLowerCase().slice(0, 30) || "post";
    for (const net of nets()) { const a = X.adapt(st.text, net, opts()); z.file(`${net}.txt`, a.text); if (img) { const blob = await new Promise((r) => cropCanvas(net).toBlob(r, "image/jpeg", 0.92)); z.file(`${net}-${X.NETS[net].ratio.join("x")}.jpg`, blob); } }
    const bytes = await z.generateAsync({ type: "blob" }); const a = document.createElement("a"); a.href = URL.createObjectURL(bytes); a.download = `${base}-pack.zip`; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 800);
  };

  // доска согласования
  const now = () => new Date().toISOString().slice(0, 16).replace("T", " ");
  $("#st-save").onclick = () => { const p = X.move({ id: "p" + Date.now().toString(36), text: st.text, link: st.link, nets: nets(), stage: "draft", log: [] }, "draft", st.who || "—", now()); st.board.push(p); save(); board(); $("#st-msg").textContent = s.saved; setTimeout(() => ($("#st-msg").textContent = ""), 3000); };
  function board() {
    const S2 = X.STAGES; $("#st-bempty").hidden = st.board.length > 0;
    for (const stage of S2) {
      const col = $(`.st-col[data-stage="${stage}"]`), items = st.board.filter((p) => p.stage === stage); $("h3 b", col).textContent = items.length || "";
      $(".st-cards", col).innerHTML = items.map((p) => { const i = S2.indexOf(stage); return `<div class="st-card" data-id="${p.id}"><p>${esc(p.text.split("\n")[0].slice(0, 90))}</p><small>${p.nets.map((n) => esc(X.NETS[n].name)).join(" · ")}</small>
<details><summary>${esc(s.log)}</summary><ul>${p.log.map((l) => `<li>${esc(l.at)} — ${esc(l.who)}: ${esc(s["st_" + l.to])}</li>`).join("")}</ul></details>
<div class="st-row">${i > 0 ? `<button type="button" class="st-btn st-sm" data-mv="${S2[i - 1]}">${esc(s.to_back)}</button>` : ""}${i < S2.length - 1 ? `<button type="button" class="st-btn st-sm st-primary" data-mv="${S2[i + 1]}">${esc(s.to_next)}</button>` : ""}<button type="button" class="st-btn st-sm" data-load="1">${esc(s.open)}</button><button type="button" class="st-x" data-del="1" aria-label="${esc(s.del_)}">✕</button></div></div>`; }).join("");
    }
  }
  $("#board").addEventListener("click", (e) => {
    const card = e.target.closest(".st-card"); if (!card) return; const i = st.board.findIndex((p) => p.id === card.dataset.id); const p = st.board[i];
    const mv = e.target.closest("[data-mv]"); if (mv) { st.board[i] = X.move(p, mv.dataset.mv, st.who || "—", now()); save(); board(); }
    if (e.target.closest("[data-del]")) { st.board.splice(i, 1); save(); board(); }
    if (e.target.closest("[data-load]")) { st.text = p.text; st.link = p.link; $("#st-text").value = p.text; $("#st-link").value = p.link || ""; $$(".st-chip input").forEach((c) => (c.checked = p.nets.includes(c.value))); st.nets = p.nets; save(); render(); scrollTo({ top: $(".st-desk").offsetTop - 70, behavior: "smooth" }); }
  });
  render();
})();
