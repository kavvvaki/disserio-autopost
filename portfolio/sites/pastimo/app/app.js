// Pastimo in the browser: the six-question match, list filters, "my hobbies", 30-day plan progress, light 3D tilt.
// Everything stays in localStorage; nothing is sent anywhere.
const C = window.PT || {};
const $ = (s, r = document) => r.querySelector(s); const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const fill = (s, v) => String(s).replace(/\{(\w+)\}/g, (m, k) => (v[k] != null ? v[k] : m));
const store = { get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } } };
const MY = 'pt-my'; const PLAN = 'pt-plan';
const mine = () => store.get(MY, []); const planOf = (s) => store.get(PLAN, {})[s] || [];
const usd = (v) => { try { return new Intl.NumberFormat(C.loc, { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(v); } catch { return `$${v}`; } };
const norm = (s) => s.toLocaleLowerCase(C.loc).normalize('NFD').replace(/[\u0300-\u036f]/g, '');

// ——— saved hobbies (hearts) ———
const paintSaved = () => { const m = new Set(mine());
  $$('[data-save]').forEach((b) => { const on = m.has(b.dataset.save); b.setAttribute('aria-pressed', on); const t = $('[data-save-t]', b); if (t) t.textContent = on ? C.hobby.added : C.hobby.add; });
  const n = $('[data-mycount]'); if (n) { n.hidden = !m.size; n.textContent = m.size; } };
const toggle = (s) => { const m = mine(); const i = m.indexOf(s); if (i >= 0) m.splice(i, 1); else m.unshift(s); store.set(MY, m); paintSaved(); };
document.addEventListener('click', (e) => { const b = e.target.closest('[data-save]'); if (!b) return; e.preventDefault(); toggle(b.dataset.save); });
paintSaved();

// ——— list filters ———
const ff = $('[data-filter]');
if (ff) {
  const rows = $('[data-rows]'); const cnt = $('[data-count]'); const none = $('[data-none]'); const tpl = C.list.count;
  const q0 = new URLSearchParams(location.search).get('q'); if (q0) ff.q.value = q0;
  const run = () => { const q = norm(ff.q.value.trim()); const g = (n) => ff[n]?.value || ''; const items = $$('li[data-s]', rows);
    const sort = g('sort') || 'pop';
    items.sort((a, b) => (sort === 'cheap' ? a.dataset.min - b.dataset.min : sort === 'fast' ? a.dataset.days - b.dataset.days : sort === 'easy' ? a.dataset.lvl - b.dataset.lvl || a.dataset.min - b.dataset.min : a.dataset.pop - b.dataset.pop));
    let n = 0; for (const li of items) { const d = li.dataset;
      const ok = (!q || norm(d.n).includes(q)) && (!g('cat') || d.c === g('cat')) && (!g('cost') || +d.min <= +g('cost')) && (!g('place') || d.pl === g('place')) && (!g('so') || d.so === g('so') || d.so === '3') && (!g('mode') || d.mo === g('mode'));
      li.hidden = !ok; if (ok) n++; rows.appendChild(li); }
    cnt.textContent = fill(tpl, { n }); none.hidden = n > 0; };
  ff.addEventListener('input', run); ff.addEventListener('change', run); if (q0) run();
}

// ——— the match ———
const quiz = $('[data-quiz]');
if (quiz) {
  const H = JSON.parse($('[data-hobs]').textContent).map(([s, c, min, ok, h, pl, so, mo, days, lvl, ph]) => ({ s, c, min, ok, h, pl, so, mo, days, lvl, ph }));
  const M = C.m; const Q = $$('[data-q]', quiz); const bar = $('[data-qbar]'); const back = $('[data-qback]'); const res = $('[data-qres]');
  let ans = []; let step = 0;
  const show = (i) => { step = i; Q.forEach((q, j) => { q.hidden = j !== i; }); bar.style.width = `${(i / Q.length) * 100}%`; back.hidden = i === 0; res.hidden = true; const f = $('input:checked', Q[i]) || $('input', Q[i]); setTimeout(() => f?.focus({ preventScroll: true }), 30); };
  const score = (h, a) => { const why = []; let s = 0;
    const budget = [0, 30, 100, 1e9][a[0]]; if (h.min <= budget) { s += 3; why.push('budget'); } else s -= (h.min - budget) / 20 + 3;
    const hrs = [2, 4, 99][a[1]]; if (h.h <= hrs) { s += 2; why.push('time'); } else s -= 2;
    if (a[2] === 2 || (a[2] === 0 && h.pl === 'h') || (a[2] === 1 && h.pl === 'o')) { s += 2; why.push('place'); } else if (h.pl === 's') s -= 0.5; else s -= 2;
    if (a[3] === 2 || h.so === 3 || h.so === a[3] + 1) { s += 1.5; why.push('social'); } else s -= 2;
    if (['h', 'm', 'b'][a[4]] === h.mo) { s += 3; why.push('mode'); }
    const fast = [1, 14, 99][a[5]]; if (h.days <= fast) { s += 1.5; if (a[5] < 2) why.push('fast'); } else s -= 1.5;
    return [s - h.lvl * 0.3, why]; };
  const card = (h, why) => `<article class="rc">${h.ph === 1 ? `<img src="/img/h/${h.s}.webp" alt="" loading="lazy" width="720" height="480">` : `<span class="ph-ico"><img src="/img/${h.ph === 2 ? `e/${h.s}` : `cat/${h.c}`}.webp" alt="" width="256" height="256"></span>`}
<div><h3>${esc(C.hob[h.s].n)}</h3><p class="tags"><em>${esc(h.min ? fill(C.card.from, { p: usd(h.min) }) : C.card.free)}</em><em>${esc(fill(C.card.hrs, { n: h.h }))}</em><em>${esc(fill(C.card.first, { d: C.days[h.days] || C.days[30] }))}</em></p>
<p class="why"><b>${esc(M.why)}:</b> ${why.map((w) => esc(M.fit[w])).join(', ')}</p><div class="rc-a"><a class="btn pri" href="${C.url.hobby}${h.s}/">${esc(M.open)}</a><button type="button" class="btn sec" data-save="${h.s}" aria-pressed="false"><span data-save-t>${esc(C.hobby.add)}</span></button></div></div></article>`;
  const finish = () => { bar.style.width = '100%'; Q.forEach((q) => { q.hidden = true; }); back.hidden = true;
    const ranked = H.map((h) => [h, ...score(h, ans)]).sort((a, b) => b[1] - a[1]); const picks = []; const cats = new Set();
    for (const r of ranked) { if (picks.length >= 3) break; if (cats.has(r[0].c) && ranked.indexOf(r) < 12) continue; picks.push(r); cats.add(r[0].c); }
    $('[data-res]').innerHTML = picks.map(([h, , why]) => card(h, why)).join(''); res.hidden = false; paintSaved();
    history.replaceState(null, '', `#a=${ans.join('')}`); res.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }); };
  quiz.addEventListener('change', (e) => { const i = +e.target.closest('[data-q]').dataset.q; ans[i] = +e.target.value; ans = ans.slice(0, i + 1); setTimeout(() => (i + 1 < Q.length ? show(i + 1) : finish()), 180); });
  back.onclick = () => show(Math.max(0, step - 1));
  $('[data-again]').onclick = () => { ans = []; $$('input', quiz).forEach((x) => { x.checked = false; }); history.replaceState(null, '', location.pathname); show(0); };
  $('[data-share]').onclick = async () => { const u = location.href; try { if (navigator.share) await navigator.share({ title: document.title, url: u }); else { await navigator.clipboard.writeText(u); toast(M.copied); } } catch { /* cancelled */ } };
  const h0 = location.hash.match(/a=(\d{6})/); if (h0) { ans = [...h0[1]].map(Number); ans.forEach((v, i) => { const x = $(`input[name="q${i}"][value="${v}"]`); if (x) x.checked = true; }); finish(); } else show(0);
}

// ——— 30-day plan progress ———
const plan = $('[data-plan]');
if (plan) { const s = plan.dataset.plan; const boxes = $$('[data-step]', plan); const bar = $('[data-pbar]', plan);
  const paint = () => { const done = planOf(s); boxes.forEach((b) => { b.checked = done.includes(+b.dataset.step); }); bar.style.width = `${(done.length / boxes.length) * 100}%`; };
  plan.addEventListener('change', (e) => { const i = +e.target.dataset.step; const all = store.get(PLAN, {}); const d = new Set(all[s] || []); if (e.target.checked) d.add(i); else d.delete(i); all[s] = [...d]; store.set(PLAN, all); if (e.target.checked && !mine().includes(s)) toggle(s); paint(); });
  paint(); }

// ——— my hobbies ———
const box = $('[data-mine]');
if (box) { const H = new Map(JSON.parse($('[data-hobs]').textContent).map(([s, c, min, h, ph, steps]) => [s, { s, c, min, h, ph, steps }]));
  const lim = +box.dataset.lim || 999, wrap = box.closest('[data-cont]');
  const draw = () => { let m = mine().filter((s) => H.has(s)); const em = $('[data-empty]'); if (em) em.hidden = m.length > 0; if (wrap) wrap.hidden = !m.length; m = m.slice(0, lim);
    box.innerHTML = m.map((s) => { const h = H.get(s); const d = planOf(s).length; return `<li class="hr"><a class="hr-a" href="${C.url.hobby}${s}/">${h.ph === 1 ? `<img class="ph" src="/img/h/${s}.webp" alt="" loading="lazy" width="720" height="480">` : `<span class="ph ph-ico"><img src="/img/${h.ph === 2 ? `e/${s}` : `cat/${h.c}`}.webp" alt="" width="256" height="256"></span>`}<span class="hr-b"><b>${esc(C.hob[s].n)}</b><span class="tags"><em>${esc(fill(C.my.done, { d, t: h.steps }))}</em></span><span class="pbar"><i style="width:${h.steps ? (d / h.steps) * 100 : 0}%"></i></span></span></a><button type="button" class="btn sec sm" data-rm="${s}">${esc(C.my.remove)}</button></li>`; }).join(''); };
  box.addEventListener('click', (e) => { const b = e.target.closest('[data-rm]'); if (b) { toggle(b.dataset.rm); draw(); } }); draw(); }

// ——— hobby of the day (same for everyone on a given date) ———
const td = $('[data-today]');
if (td && C.hob) { const all = JSON.parse($('[data-hobs]').textContent); const day = Math.floor(Date.now() / 864e5); const [s, c, min, hh, ph, , days] = all[(day * 37) % all.length];
  const u = `${C.url.hobby}${s}/`; $('[data-t-name]').textContent = C.hob[s].n; $('[data-t-desc]').textContent = C.hob[s].d;
  $('[data-t-tags]').innerHTML = [min ? fill(C.card.from, { p: usd(min) }) : C.card.free, fill(C.card.hrs, { n: hh }), fill(C.card.first, { d: C.days[days] || C.days[30] })].map((t) => `<em>${esc(t)}</em>`).join('');
  const im = $('[data-t-ph]'); im.href = u; $('[data-t-go]').href = u;
  im.innerHTML = ph === 1 ? `<img src="/img/h/${s}.webp" alt="" width="720" height="480" loading="lazy">` : `<span class="ph-ico"><img src="/img/${ph === 2 ? `e/${s}` : `cat/${c}`}.webp" alt="" width="256" height="256" loading="lazy"></span>`;
  td.hidden = false; }

// ——— toast ———
function toast(t) { let el = $('.toast'); if (!el) { el = document.createElement('div'); el.className = 'toast'; el.setAttribute('role', 'status'); document.body.appendChild(el); } el.textContent = t; el.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('on'), 2200); }

// ——— light 3D tilt on cards (mouse only, off for reduced motion) ———
if (!matchMedia('(prefers-reduced-motion: reduce)').matches && matchMedia('(hover: hover) and (pointer: fine)').matches) {
  let cur = null;
  document.addEventListener('pointermove', (e) => { const el = e.target.closest?.('[data-tilt]'); if (cur && cur !== el) { cur.style.transform = ''; }
    cur = el; if (!el) return; const r = el.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = `perspective(800px) rotateY(${(x * 6).toFixed(2)}deg) rotateX(${(-y * 6).toFixed(2)}deg) translateY(-3px)`; el.style.setProperty('--mx', `${(x + 0.5) * 100}%`); el.style.setProperty('--my', `${(y + 0.5) * 100}%`); }, { passive: true });
}
