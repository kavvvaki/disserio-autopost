/* Каркас семьи DISSERIO: тема, язык, меню, появление при прокрутке, отправка заявок (Supabase: файлы в приватное
   хранилище, заявка через функцию submit_lead — таблица заявок посетителям недоступна). */
(() => {
  "use strict";
  document.addEventListener("DOMContentLoaded", () => document.documentElement.classList.add("up")); // all deferred scripts have run
  const K = window.__K || {}, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const store = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };
  const L = K.t || { ru: { t: { auto: "как в системе", light: "светлая", dark: "тёмная" }, theme: "Тема", sending: "Отправляю…", upl: "Загружаю файлы…", ok: "Заявка принята", okd: "Номер заявки: {n}. Ответим на указанный контакт.", err: "Не получилось отправить. Проверьте подключение и попробуйте ещё раз — или напишите нам на главном сайте.", big: "Файл {f} больше {m} МБ.", rate: "Слишком много заявок подряд. Попробуйте через час.", need: "Заполните обязательные поля.", consent: "Нужно согласие на обработку данных." },
    kk: { t: { auto: "жүйедегідей", light: "ашық", dark: "қараңғы" }, theme: "Тақырып", sending: "Жіберілуде…", upl: "Файлдар жүктелуде…", ok: "Өтінім қабылданды", okd: "Өтінім нөмірі: {n}. Көрсетілген байланысқа жауап береміз.", err: "Жіберу мүмкін болмады. Байланысты тексеріп, қайталаңыз.", big: "{f} файлы {m} МБ-тан үлкен.", rate: "Өтінім тым көп. Бір сағаттан кейін қайталаңыз.", need: "Міндетті өрістерді толтырыңыз.", consent: "Деректерді өңдеуге келісім қажет." },
    en: { t: { auto: "system", light: "light", dark: "dark" }, theme: "Theme", sending: "Sending…", upl: "Uploading files…", ok: "Request received", okd: "Request number: {n}. We will reply to the contact you gave.", err: "Could not send. Check your connection and try again.", big: "File {f} is larger than {m} MB.", rate: "Too many requests in a row. Try again in an hour.", need: "Please fill in the required fields.", consent: "Consent to data processing is required." } }[K.lang || "ru"] || {};
  const fmt = (s, o) => s.replace(/\{(\w+)\}/g, (_, k) => o[k] ?? "");

  // тема: системная → светлая → тёмная
  const order = ["auto", "light", "dark"];
  const apply = (t) => { document.documentElement.dataset.theme = t; $$("[data-theme-toggle]").forEach((b) => { b.dataset.t = t; b.setAttribute("aria-label", `${L.theme}: ${L.t[t]}`); b.title = b.getAttribute("aria-label"); }); };
  apply(store.get("theme") || "auto");
  $$("[data-theme-toggle]").forEach((b) => b.addEventListener("click", () => { const t = order[(order.indexOf(b.dataset.t) + 1) % 3]; store.set("theme", t); apply(t); document.dispatchEvent(new CustomEvent("k:theme", { detail: t })); }));
  $$("[data-setlang]").forEach((a) => a.addEventListener("click", () => store.set("lang", a.dataset.setlang)));
  // A visitor who came from a search to a page in another language is offered the same page in the language of the phone: a button, never a forced move.
  if (!store.get("lang") && !store.get("lang-offer")) {
    const c = String((navigator.languages || [navigator.language || ""])[0]).toLowerCase().split(/[-_]/)[0].replace(/^(no|nn)$/, "nb"), a = c !== document.documentElement.lang && $(`[data-setlang="${c}"]`);
    if (a) {
      const d = document.createElement("div"); d.className = "k-offer"; d.lang = c; d.dir = /^(ar|he|fa)$/.test(c) ? "rtl" : "ltr";
      const g = a.cloneNode(true), x = document.createElement("button"); g.removeAttribute("aria-current"); g.textContent = `${a.textContent} →`; g.addEventListener("click", () => store.set("lang", c)); x.type = "button"; x.textContent = "×"; x.setAttribute("aria-label", "×"); x.onclick = () => { store.set("lang-offer", "1"); d.remove(); };
      d.append(g, x); document.body.append(d);
      document.addEventListener("pointerdown", (e) => { if (!d.contains(e.target)) d.remove(); }, { once: true, capture: true }); // already using the page: the offer steps aside
    }
  }

  // меню на телефоне
  const burger = $("[data-burger]"), nav = $(".k-nav");
  if (burger && nav) burger.addEventListener("click", () => { const o = nav.classList.toggle("open"); burger.setAttribute("aria-expanded", String(o)); });
  if (nav) nav.addEventListener("click", (e) => { if (e.target.closest("a")) { nav.classList.remove("open"); burger && burger.setAttribute("aria-expanded", "false"); } });

  // появление при прокрутке
  const io = "IntersectionObserver" in window ? new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" }) : null;
  $$(".k-reveal").forEach((el) => (io ? io.observe(el) : el.classList.add("in")));

  // ---- заявки ----
  const MAXMB = 20;
  async function upload(file, lead) {
    const safe = file.name.replace(/[^\w.\-]+/g, "_").slice(-80);
    const path = `incoming/${lead}/${Date.now()}-${safe}`;
    const r = await fetch(`${K.sb}/storage/v1/object/disserio-lead-files/${path}`, { method: "POST", headers: { apikey: K.key, Authorization: `Bearer ${K.key}`, "Content-Type": file.type || "application/octet-stream", "x-upsert": "false" }, body: file });
    if (!r.ok) throw new Error("upload " + r.status);
    return { path, name: file.name, size: file.size, type: file.type };
  }
  function bindFiles(form) {
    const inp = $("input[type=file]", form), list = $(".k-filelist", form), box = $(".k-files", form); if (!inp) return;
    const draw = () => { if (!list) return; list.textContent = ""; for (const f of inp.files) { const li = document.createElement("li"); li.innerHTML = "<span></span><span></span>"; li.firstChild.textContent = f.name; li.lastChild.textContent = Math.max(1, Math.round(f.size / 1024)) + " KB"; list.append(li); } };
    inp.addEventListener("change", draw);
    if (box) { ["dragenter", "dragover"].forEach((e) => box.addEventListener(e, (ev) => { ev.preventDefault(); box.classList.add("over"); })); ["dragleave", "drop"].forEach((e) => box.addEventListener(e, () => box.classList.remove("over"))); box.addEventListener("drop", (ev) => { ev.preventDefault(); inp.files = ev.dataTransfer.files; draw(); }); }
  }
  async function submit(form, ev) {
    ev.preventDefault();
    const st = $(".k-status", form), btn = $("[type=submit]", form);
    const say = (m, cls) => { st.textContent = m; st.className = "k-status " + (cls || ""); };
    if (!form.checkValidity()) { form.reportValidity(); say(L.need, "err"); return; }
    const fd = new FormData(form);
    if (fd.get("website")) return; // ловушка для ботов
    const cons = $("input[name=consent]", form); if (cons && !cons.checked) { say(L.consent, "err"); return; }
    const files = [...(($("input[type=file]", form) || {}).files || [])];
    for (const f of files) if (f.size > MAXMB * 1048576) { say(fmt(L.big, { f: f.name, m: MAXMB }), "err"); return; }
    btn.disabled = true;
    try {
      const token = (crypto.randomUUID ? crypto.randomUUID() : String(Date.now() + Math.random())).replace(/-/g, "").slice(0, 16);
      const up = [];
      if (files.length) { say(L.upl); for (const f of files) up.push(await upload(f, token)); }
      say(L.sending);
      const extra = {}; for (const [k, v] of fd.entries()) if (!["name", "contact", "message", "service", "deadline", "budget", "website", "consent"].includes(k) && typeof v === "string" && v) extra[k] = v.slice(0, 500);
      const body = { p_site: K.site, p_service: String(fd.get("service") || form.dataset.service || ""), p_name: String(fd.get("name") || ""), p_contact: String(fd.get("contact") || ""),
        p_message: String(fd.get("message") || ""), p_deadline: String(fd.get("deadline") || ""), p_budget: String(fd.get("budget") || ""), p_lang: K.lang, p_files: up, p_meta: { ...extra, token, page: location.pathname } };
      const r = await fetch(`${K.sb}/rest/v1/rpc/disserio_submit_lead`, { method: "POST", headers: { apikey: K.key, Authorization: `Bearer ${K.key}`, "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const txt = await r.text();
      if (!r.ok) { say(/rate/i.test(txt) ? L.rate : L.err, "err"); btn.disabled = false; return; }
      const n = JSON.parse(txt);
      const done = document.createElement("div"); done.className = "k-done"; done.setAttribute("role", "status");
      done.innerHTML = "<b></b><p></p>"; done.firstChild.textContent = L.ok; done.lastChild.textContent = fmt(L.okd, { n });
      form.replaceWith(done);
      document.dispatchEvent(new CustomEvent("k:lead", { detail: { id: n } }));
    } catch (e) { say(L.err, "err"); btn.disabled = false; }
  }
  $$("form[data-lead]").forEach((f) => { bindFiles(f); f.addEventListener("submit", (e) => submit(f, e)); });
  window.__kit = { store, apply };
})();
