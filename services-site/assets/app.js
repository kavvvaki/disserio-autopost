// Disserio: меню, калькулятор, заявка (в бота владельца), WhatsApp/Telegram, поиск, аналитика.
(function () {
  const body = document.body;
  const lang = body.dataset.lang || 'ru';
  const WA = body.dataset.wa, TG = body.dataset.tg, API = body.dataset.api;
  const lead = (o) => { try { navigator.sendBeacon(API + '/lead', new Blob([JSON.stringify(Object.assign({ lang, page: location.pathname }, o))], { type: 'text/plain' })); } catch (e) {} };
  const L = {
    ru: { free: 'Расчёт стоимости — бесплатно за 15 минут', from: 'от', none: '—', days: 'дн.', hello: 'Здравствуйте! Хочу рассчитать стоимость работы.', svc: 'Вид работы', spec: 'Специальность', term: 'Срочность', vol: 'Объём', topic: 'Тема/задание', name: 'Имя', contact: 'Контакт', est: 'Ориентировочная оценка', time: 'срок от', copied: 'Текст заявки скопирован. Вставьте его в чат Telegram и прикрепите файл задания.', manual: 'Скопируйте текст и вставьте в чат Telegram:', pick: 'Сначала выберите вид работы', nores: 'Ничего не найдено. Напишите нам — подскажем.' },
    kk: { free: 'Құнын 15 минутта тегін есептейміз', from: 'бастап', none: '—', days: 'күн', hello: 'Сәлеметсіз бе! Жұмыс құнын есептегім келеді.', svc: 'Жұмыс түрі', spec: 'Мамандық', term: 'Шұғылдығы', vol: 'Көлемі', topic: 'Тақырып', name: 'Аты', contact: 'Байланыс', est: 'Шамамен баға', time: 'мерзімі', copied: 'Өтінім мәтіні көшірілді. Оны Telegram чатына қойып, файлды тіркеңіз.', manual: 'Мәтінді көшіріп, Telegram-ға қойыңыз:', pick: 'Алдымен жұмыс түрін таңдаңыз', nores: 'Ештеңе табылмады. Бізге жазыңыз.' },
    en: { free: 'Free quote within 15 minutes', from: 'from', none: '—', days: 'days', hello: 'Hello! I’d like a price estimate.', svc: 'Type', spec: 'Field', term: 'Urgency', vol: 'Size', topic: 'Topic', name: 'Name', contact: 'Contact', est: 'Estimate', time: 'time from', copied: 'Request copied. Paste it into Telegram and attach your task file.', manual: 'Copy the text and paste it into Telegram:', pick: 'Choose the type of work first', nores: 'Nothing found. Message us and we’ll help.' },
  }[lang];

  // ---- аналитика (только обезличенные события) ----
  const track = (ev, params) => {
    const p = Object.assign({ lang: lang, page: location.pathname }, params || {});
    try { if (window.gtag) window.gtag('event', ev, p); } catch (e) {}
    try { if (window.ym && window.YM_ID) window.ym(window.YM_ID, 'reachGoal', ev, p); } catch (e) {}
  };
  document.addEventListener('click', (e) => { const a = e.target.closest('[data-ev]'); if (a) track(a.dataset.ev, { src: a.className.split(' ')[0] }); });

  // ---- toast ----
  const toast = document.querySelector('.toast');
  const show = (html, ms) => { if (!toast) return; toast.innerHTML = html; toast.hidden = false; clearTimeout(show.t); show.t = setTimeout(() => { toast.hidden = true; }, ms || 6000); };
  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // ---- копирование с запасным вариантом (без async перед открытием окна) ----
  // Сначала синхронное копирование (execCommand). Если не вышло — Clipboard API, а сообщение «скопировано» показываем только после реального успеха.
  const copyAndNotify = (text) => {
    let ok = false;
    try {
      const ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select(); ok = document.execCommand('copy'); document.body.removeChild(ta);
    } catch (e) { ok = false; }
    if (ok) { tgNotice(text, true); return; }
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(() => tgNotice(text, true), () => tgNotice(text, false));
    else tgNotice(text, false);
  };
  const tgNotice = (text, ok) => show(ok ? esc(L.copied) : `${esc(L.manual)}<textarea readonly rows="5">${esc(text)}</textarea>`, ok ? 6000 : 20000);

  // Ссылки Telegram: обычная ссылка открывает чат (никаких window.open после Promise); заодно копируем текст.
  document.querySelectorAll('a[data-tg-copy]').forEach((a) => a.addEventListener('click', () => {
    copyAndNotify(a.dataset.tgCopy);
  }));

  // ---- верхняя полоса «Срочно» (можно закрыть) ----
  const tb = document.getElementById('topbar');
  if (tb) {
    try { if (sessionStorage.getItem('tb-closed')) tb.hidden = true; } catch (e) {}
    const x = tb.querySelector('.tb-x');
    if (x) x.addEventListener('click', () => { tb.hidden = true; try { sessionStorage.setItem('tb-closed', '1'); } catch (e) {} });
  }

  // ---- всплывающее предложение: через 25 с или после 30% прокрутки, один раз за сессию ----
  const promo = document.getElementById('promo');
  if (promo) {
    const key = 'promo-' + promo.dataset.kind;
    let seen = false;
    try { seen = !!sessionStorage.getItem(key); } catch (e) {}
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const open = () => {
      if (seen || body.classList.contains('menu-open') || document.activeElement && /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) return;
      seen = true; promo.hidden = false; requestAnimationFrame(() => promo.classList.add('in'));
      try { sessionStorage.setItem(key, '1'); } catch (e) {}
      track('promo_shown', { kind: promo.dataset.kind });
    };
    const close = () => { promo.classList.remove('in'); setTimeout(() => { promo.hidden = true; }, reduce ? 0 : 300); };
    if (!seen) {
      const timer = setTimeout(open, 25000);
      const onScroll = () => { const h = document.documentElement; if ((h.scrollTop + innerHeight) / h.scrollHeight > 0.3) { clearTimeout(timer); open(); removeEventListener('scroll', onScroll); } };
      addEventListener('scroll', onScroll, { passive: true });
    }
    promo.querySelector('.promo-x').addEventListener('click', close);
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !promo.hidden) close(); });
    promo.addEventListener('click', (e) => { if (e.target.closest('a')) close(); });
  }

  // ---- мобильное меню ----
  const btn = document.querySelector('.menu-btn'), nav = document.getElementById('nav');
  if (btn && nav) {
    const set = (open) => { if (open) { const h = document.querySelector('.top'); if (h) nav.style.top = h.offsetHeight + 'px'; } nav.classList.toggle('open', open); btn.setAttribute('aria-expanded', String(open)); body.classList.toggle('menu-open', open); };
    btn.addEventListener('click', () => set(!nav.classList.contains('open')));
    nav.addEventListener('click', (e) => { if (e.target.closest('a')) set(false); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && nav.classList.contains('open')) { set(false); btn.focus(); } });
  }

  // ---- калькулятор ----
  const fmt = (n) => (Math.round(n / 500) * 500).toLocaleString('ru-RU').replace(/ |,/g, ' ') + ' ';
  document.querySelectorAll('form.calc').forEach((f) => {
    const out = f.querySelector('[data-est]'), daysEl = f.querySelector('[data-days]'), unitEl = f.querySelector('[data-unit-label]');
    let started = false;
    const calc = () => {
      const o = f.svc.selectedOptions[0];
      if (!o || !o.value) { out.textContent = L.none; daysEl.textContent = ''; unitEl.textContent = ''; return; }
      unitEl.textContent = `(${o.dataset.unit})`;
      const base = Number(o.dataset.price), incl = Number(o.dataset.incl), per = Number(o.dataset.per);
      const vol = Number(f.vol.value || 0);
      const extra = vol > incl ? (vol - incl) * per : 0;
      const k = Number(f.term.value || 1), div = Number(f.term.selectedOptions[0].dataset.div || 1);
      const total = (base + extra) * k;
      const days = Math.max(1, Math.ceil(Number(o.dataset.days) / div));
      out.textContent = L.free;
      daysEl.textContent = `· ${L.time} ${days} ${L.days}`;
      track('calculator_estimate_shown', { service: o.value });
    };
    f.addEventListener('input', (e) => { if (!started) { started = true; track('calculator_start'); } if (e.target.name === 'svc') track('calculator_service_selected', { service: f.svc.value }); calc(); });
    f.addEventListener('change', calc); calc();
    const text = () => {
      const pick = (el) => (el.selectedOptions ? el.selectedOptions[0]?.textContent : el.value) || '';
      const lines = [L.hello];
      if (f.svc.value) lines.push(`${L.svc}: ${pick(f.svc)}`);
      if (f.spec.value) lines.push(`${L.spec}: ${pick(f.spec)}`);
      lines.push(`${L.term}: ${pick(f.term)}`);
      if (f.vol.value) lines.push(`${L.vol}: ${f.vol.value} ${(f.svc.selectedOptions[0] || {}).dataset?.unit || ''}`);
      if (f.topic.value.trim()) lines.push(`${L.topic}: ${f.topic.value.trim()}`);
      if (f.name.value.trim()) lines.push(`${L.name}: ${f.name.value.trim()}`);
      if (f.contact.value.trim()) lines.push(`${L.contact}: ${f.contact.value.trim()}`);
      if (f.svc.value) lines.push(`${L.est}: ${out.textContent} ${daysEl.textContent}`);
      return lines.join('\n');
    };
    const data = () => {
      const pick2 = (el) => (el && el.selectedOptions ? el.selectedOptions[0]?.textContent : el?.value) || '';
      return { service: f.svc.value ? pick2(f.svc) : '', term: pick2(f.term), vol: f.vol.value || '',
               topic: [f.spec.value ? pick2(f.spec) : '', f.topic.value.trim()].filter(Boolean).join(' · '), name: f.name.value.trim(),
               contact: f.contact.value.trim(), est: f.svc.value ? (out.textContent + ' ' + daysEl.textContent) : '' };
    };
    // ---- «Отправить заявку»: прямо с сайта, без перехода в мессенджер ----
    f.addEventListener('submit', (e) => {
      e.preventDefault();
      const c = f.contact;
      if (!c.value.trim() || c.value.replace(/\D/g, '').length < 5 && !/@/.test(c.value)) {
        c.setCustomValidity(c.dataset.need || ''); c.reportValidity(); c.focus();
        c.addEventListener('input', () => c.setCustomValidity(''), { once: true });
        return;
      }
      const btn = f.querySelector('[data-send="form"]'); btn.disabled = true;
      const body = JSON.stringify(Object.assign({ lang, page: location.pathname, channel: 'form', msg: text() }, data()));
      const done = () => { const ok = f.querySelector('[data-form-ok]'); ok.hidden = false; f.querySelector('[data-form-err]').hidden = true; btn.hidden = true; track('form_submit', { service: f.svc.value });
                           ok.scrollIntoView({ block: 'center', behavior: 'smooth' }); };
      // «Отправлено» показываем только после ответа сервера с номером заявки; иначе предлагаем мессенджер, текст не теряется.
      const fail = () => { btn.disabled = false; const er = f.querySelector('[data-form-err]'); er.hidden = false; er.scrollIntoView({ block: 'center', behavior: 'smooth' }); track('form_error', { service: f.svc.value }); };
      const ctl = new AbortController(); const tm = setTimeout(() => ctl.abort(), 15000);
      fetch(API + '/lead', { method: 'POST', body, headers: { 'content-type': 'text/plain' }, signal: ctl.signal }).then((r) => r.json()).then((r) => (r && r.ok ? done() : fail())).catch(fail).finally(() => clearTimeout(tm));
    });
    f.querySelectorAll('[data-send="wa"],[data-send="tg"]').forEach((b) => b.addEventListener('click', () => {
      const msg = text();
      const pick2 = (el) => (el && el.selectedOptions ? el.selectedOptions[0]?.textContent : el?.value) || '';
      lead({ channel: b.dataset.send, service: f.svc.value ? pick2(f.svc) : '', term: pick2(f.term), vol: f.vol.value || '',
             topic: [f.spec.value ? pick2(f.spec) : '', f.topic.value.trim()].filter(Boolean).join(' · '), name: f.name.value.trim(),
             contact: f.contact.value.trim(), est: f.svc.value ? (out.textContent + ' ' + daysEl.textContent) : '' });
      if (b.dataset.send === 'wa') { track('click_whatsapp', { src: 'calc', service: f.svc.value }); window.open(`https://wa.me/${WA}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener'); return; }
      track('click_telegram', { src: 'calc', service: f.svc.value });
      window.open(`https://t.me/${TG}`, '_blank', 'noopener'); // синхронно в обработчике клика — не блокируется
      copyAndNotify(msg);
    }));
  });

  // ---- живые отзывы (одобренные в Telegram) ----
  const box = document.querySelector('[data-live-reviews]');
  if (box && API) {
    fetch(API + '/reviews.json').then((r) => r.json()).then((list) => {
      if (!Array.isArray(list) || !list.length) return;
      const esc = (s) => String(s || '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
      const star = box.querySelector('.stars') ? box.querySelector('.stars').innerHTML.split('</svg>')[0] + '</svg>' : '★';
      box.innerHTML = list.slice(0, 9).map((x) => `<figure class="rev"><div class="stars">${star.repeat(Math.max(1, Math.min(5, x.rating || 5)))}</div>` +
        `<blockquote>${esc(x.text)}</blockquote><figcaption><span class="av">${esc((x.name || '?')[0])}</span><span><b>${esc(x.name)}</b><small>${esc(x.who || '')}</small></span></figcaption></figure>`).join('');
    }).catch(() => {});
  }
  // ---- форма отзыва ----
  const rf = document.querySelector('[data-review-form]');
  if (rf && API) rf.addEventListener('submit', (e) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(rf).entries());
    d.consent = !!rf.consent.checked; d.z = new URLSearchParams(location.search).get('z') || '';
    const btn = rf.querySelector('button'); btn.disabled = true;
    fetch(API + '/review', { method: 'POST', body: JSON.stringify(d) }).then((r) => r.json()).then((j) => {
      const m = rf.querySelector('[data-rf-msg]'); m.hidden = false;
      if (j.ok) { rf.querySelectorAll('label,button').forEach((x) => x.remove()); track('review_sent'); }
      else { btn.disabled = false; }
    }).catch(() => { btn.disabled = false; });
  });

  // ---- поиск ----
  const q = document.getElementById('q'), res = document.getElementById('results');
  if (q && res) {
    const root = res.dataset.root || '/';
    fetch(root + 'assets/search.json').then((r) => r.json()).then((items) => {
      const own = items.filter((x) => x.l === lang);
      const run = () => {
        const s = q.value.trim().toLowerCase();
        const words = s.split(/\s+/).filter(Boolean);
        const score = (x) => { const tt = x.t.toLowerCase(), kk = (x.k || '').toLowerCase(); let s = 0; for (const w of words) { if (tt.includes(w)) s += 3; else if (kk.includes(w)) s += 1; else return 0; } return s; };
        const hit = words.length ? own.map((x) => [score(x), x]).filter((p) => p[0] > 0).sort((a, b) => b[0] - a[0]).map((p) => p[1]).slice(0, 60) : own.slice(0, 30);
        res.innerHTML = hit.length ? hit.map((x) => `<li><a href="${root.replace(/\/$/, '')}${x.u}">${esc(x.t)}</a></li>`).join('') : `<li class="muted">${esc(L.nores)}</li>`;
      };
      q.addEventListener('input', run); run();
    }).catch(() => {});
  }
})();

(function(){var o=function(){var d=document.querySelector('.calc-fold details');if(d&&location.hash==='#zayavka'){d.open=true}};o();addEventListener('hashchange',o);document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href$="#zayavka"],a[href="#zayavka"]');var d=document.querySelector('.calc-fold details');if(a&&d)d.open=true})})();
