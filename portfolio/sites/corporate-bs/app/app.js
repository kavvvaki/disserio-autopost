// Corporate BS tools. Everything runs locally; nothing typed is sent anywhere.
import { initTheme } from '../../../tools/theme.mjs';
import { PHRASES } from '../phrases.mjs';
import { addPack } from '../words/pack.mjs';
import { BUZZ, REPLIES, BINGO, KPI, REVIEW, CRISES, INTERVIEW } from '../tools.mjs';
import { startStack } from './stack.js';
import { drawCard, speaker, dailySeed } from './extras.js';
initTheme('cbs.theme', { dark: '#0b1533', light: '#eef1f8' });

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const cfg = JSON.parse($('#cbs-config').textContent); const { loc, L } = cfg; if (cfg.pack) addPack(loc, cfg.pack);
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const fill = (s, v) => String(s).replace(/\{(\w+)\}/g, (m, k) => (v[k] != null ? v[k] : m));
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const shuffle = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const norm = (s) => s.toLowerCase().replace(/ё/g, 'е').replace(/[’'`«»"“”.,!?…:;()—–-]/g, ' ').replace(/\s+/g, ' ').trim();
async function copy(text, btn, done) { try { await navigator.clipboard.writeText(text); const t = btn.textContent; btn.textContent = done; setTimeout(() => { btn.textContent = t; }, 1600); } catch {} }
// count-up animation for the meters
function countTo(el, bar, v) { const t0 = performance.now(), d = still ? 1 : 700; const step = (t) => { const k = Math.min(1, (t - t0) / d); const x = Math.round(v * (1 - (1 - k) ** 3)); el.textContent = x; if (bar) bar.style.width = `${x}%`; if (k < 1) requestAnimationFrame(step); }; requestAnimationFrame(step); }

// ---------- analysis shared by the translator and the job-ad decoder ----------
const BZ = BUZZ[loc].map(([p, w, m]) => [norm(p), w, m, p]);
function analyse(text) {
  const n = norm(text); const words = n.split(' ').filter(Boolean).length || 1;
  // known phrases: share of the phrase's words found in the text, in either language
  const hits = PHRASES.map((p) => { const best = Math.max(...[p[loc].p, p.en.p].map((q) => { const w = norm(q).split(' ').filter((x) => x.length > 2); if (!w.length) return 0; return w.filter((x) => n.includes(x)).length / w.length; })); return [p, best]; }).filter(([, s]) => s >= 0.75).sort((a, b) => b[1] - a[1] || b[0].tox - a[0].tox).slice(0, 4).map(([p]) => p);
  const buzz = BZ.filter(([p]) => n.includes(p));
  const bsScore = Math.min(100, Math.round(((buzz.length + hits.length * 2) / words) * 260));
  const tox = Math.min(100, Math.max(hits.length ? Math.max(...hits.map((p) => p.tox)) : 0, Math.round(buzz.reduce((s, [, w]) => s + w, 0) * 4.5)));
  return { hits, buzz, tox, bs: bsScore };
}

// ---------- career ladder: every tool that was really used counts ----------
const USED = 'cbs.used'; const used = () => { try { return new Set(JSON.parse(localStorage.getItem(USED) || '[]')); } catch { return new Set(); } };
const rankOf = (n) => Math.min(5, Math.floor((n / cfg.slugs.length) * 5 + 1e-6));
const drawRank = () => { const box = $('[data-ladder]'); if (!box) return; const k = rankOf(used().size); $('[data-rank]', box).textContent = cfg.plus.ranks[k]; $$('li', box).forEach((li, i) => li.classList.toggle('on', i <= k)); };
function mark(tool) {
  const u = used(); if (u.has(tool)) return; const before = rankOf(u.size); u.add(tool); try { localStorage.setItem(USED, JSON.stringify([...u])); } catch {} const now = rankOf(u.size); drawRank(); if (now <= before) return;
  const t = document.createElement('div'); t.className = 'promo-toast'; t.setAttribute('role', 'status'); t.innerHTML = `<small>${esc(cfg.plus.pos)}</small><b>${esc(cfg.plus.ranks[now])}</b>`; document.body.append(t); confetti(); setTimeout(() => t.remove(), 4200);
}
drawRank();
const say = speaker(loc); const link = async (b, q) => { const u = `${location.origin}${location.pathname}${q}`; try { await navigator.clipboard.writeText(u); const t = b.textContent; b.textContent = L.tr.copied; setTimeout(() => { b.textContent = t; }, 1600); } catch { history.replaceState(null, '', u); } };

// ---------- translator ----------
$$('[data-translator]').forEach((box) => {
  const T = L.tr; const ta = $('[data-tr-text]', box), out = $('[data-tr-out]', box);
  let byHand = true; const run = () => {
    const text = ta.value.trim(); if (!text) { ta.focus(); return; }
    if (byHand) mark('translator'); const r = analyse(text); out.hidden = false;
    let meaning;
    if (r.hits.length) meaning = r.hits.map((p) => p[loc].m).join(' ');
    else if (r.buzz.length) { meaning = text; for (const [p, , m] of r.buzz) meaning = meaning.replace(new RegExp(p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'), `[${m}]`); if (meaning === text) meaning = `${T.generic}`; }
    else meaning = text.length > 25 ? T.generic : T.none;
    $('[data-tr-meaning]', box).textContent = meaning;
    countTo($('[data-tr-tox]', box), $('[data-tr-toxbar]', box), r.tox); countTo($('[data-tr-bs]', box), $('[data-tr-bsbar]', box), r.bs);
    $('[data-tr-level]', box).textContent = T.levels[Math.min(4, Math.floor(r.tox / 20))];
    box.dataset.level = Math.min(4, Math.floor(r.tox / 20));
    const reply = r.hits[0]?.[loc].r || L.more.safe;
    $('[data-tr-reply]', box).textContent = reply;
    $('[data-tr-found]', box).innerHTML = r.hits.length ? `<p class="tr-label">${esc(T.found)}</p><ul class="found">${r.hits.map((p) => `<li><a href="/${loc}/phrase/${p.slug}/">«${esc(p[loc].p)}»</a></li>`).join('')}</ul>` : '';
    if (!still) out.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 300 });
  };
  $('[data-tr-go]', box).addEventListener('click', run);
  ta.addEventListener('keydown', (e) => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) run(); });
  $('[data-tr-example]', box).addEventListener('click', () => { const a = pick(PHRASES), b = pick(PHRASES); ta.value = `${a[loc].p} ${b[loc].p}`; run(); });
  $('[data-tr-copy]', box).addEventListener('click', (e) => copy($('[data-tr-reply]', box).textContent, e.currentTarget, T.copied));
  const q = new URLSearchParams(location.search).get('q'); if (q) { ta.value = q.slice(0, 400); byHand = false; run(); byHand = true; }
  const listen = $('[data-tr-listen]', box); if (say && listen) { listen.hidden = false; listen.addEventListener('click', () => say([ta.value.trim(), $('[data-tr-meaning]', box).textContent])); }
  $('[data-tr-link]', box).addEventListener('click', (e) => link(e.currentTarget, `?q=${encodeURIComponent(ta.value.trim().slice(0, 400))}`));
  $('[data-tr-pic]', box).addEventListener('click', () => drawCard({ loc, said: ta.value.trim(), means: $('[data-tr-meaning]', box).textContent, tox: +$('[data-tr-tox]', box).textContent, T }));
});

// ---------- job-ad decoder ----------
const jobs = $('[data-jobs]');
if (jobs) {
  const J = L.jobs; const ta = $('[data-jobs-text]', jobs), out = $('[data-jobs-out]', jobs);
  ta.value = L.more.sample;
  $('[data-jobs-go]', jobs).addEventListener('click', () => {
    const text = ta.value.trim(); if (!text) return; mark('job-ad-decoder'); const r = analyse(text); out.hidden = false;
    countTo($('[data-jobs-tox]', jobs), $('[data-jobs-bar]', jobs), r.tox);
    const hats = r.buzz.filter(([p]) => /звезд|ниндзя|rockstar|ninja|guru|hats|совмещ|многозадачн|self-starter|самостоятельн/.test(p)).length;
    $('[data-jobs-n]', jobs).textContent = (1 + hats + Math.floor(r.buzz.length / 4)).toString();
    let marked = esc(text); for (const [p, , m] of [...r.buzz].sort((a, b) => b[0].length - a[0].length)) marked = marked.replace(new RegExp(`(?<![\\p{L}>])(${p.split(' ').map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('[\\s-]+')}[\\p{L}-]*)`, 'giu'), `<mark title="${esc(m)}">$1</mark>`);
    $('[data-jobs-marked]', jobs).innerHTML = marked;
    $('[data-jobs-flags]', jobs).innerHTML = r.buzz.length ? r.buzz.sort((a, b) => b[1] - a[1]).map(([, w, m, o]) => `<li><b>${esc(o)}</b> → ${esc(m)} <span class="w">${'🚩'.repeat(Math.ceil(w / 3.4))}</span></li>`).join('') : `<li>${esc(J.clean)}</li>`;
  });
}

// ---------- reply generator ----------
const rep = $('[data-reply]');
if (rep) {
  const R = REPLIES[loc]; const sit = $('[data-rep-sit]', rep), txt = $('[data-rep-text]', rep);
  const draw = () => { const tone = +($('input[name=tone]:checked', rep)?.value || 0); txt.textContent = R[+sit.value].a[tone]; rep.dataset.tone = tone; if (!still) txt.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 250 }); };
  sit.addEventListener('change', draw); $$('input[name=tone]', rep).forEach((r) => r.addEventListener('change', draw));
  $('[data-rep-copy]', rep).addEventListener('click', (e) => mark('reply-generator') || copy(txt.textContent, e.currentTarget, L.rep.copied));
}

// ---------- bingo ----------
function confetti() {
  if (still) return; const c = document.createElement('canvas'); c.className = 'confetti'; c.width = innerWidth; c.height = innerHeight; document.body.append(c); const g = c.getContext('2d');
  const parts = Array.from({ length: 160 }, () => ({ x: innerWidth / 2, y: innerHeight / 3, vx: (Math.random() - 0.5) * 16, vy: Math.random() * -14 - 4, r: Math.random() * 6 + 3, c: pick(['#ffd84d', '#21a366', '#d35230', '#4f8ef7', '#fff']), a: Math.random() * 6 }));
  let t = 0; const f = () => { g.clearRect(0, 0, c.width, c.height); for (const p of parts) { p.vy += 0.35; p.x += p.vx; p.y += p.vy; p.a += 0.2; g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.fillStyle = p.c; g.fillRect(-p.r, -p.r / 2, p.r * 2, p.r); g.restore(); } if (++t < 150) requestAnimationFrame(f); else c.remove(); }; f();
}
const bingo = $('[data-bingo]');
if (bingo) {
  let seed = 0; const grid = $('[data-bingo-grid]', bingo), win = $('[data-bingo-win]', bingo);
  const deal = (n) => { seed = n || 1 + Math.floor(Math.random() * 99999); const rnd = dailySeed(seed); const w = BINGO[loc].map((x) => [rnd(), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]).slice(0, 24); w.splice(12, 0, L.bingo.free); grid.innerHTML = w.map((x, i) => `<button type="button" class="cell${i === 12 ? ' on free' : ''}" aria-pressed="${i === 12}">${esc(x)}</button>`).join(''); win.hidden = true; };
  const check = () => { const on = $$('.cell', grid).map((c) => c.classList.contains('on')); const lines = []; for (let i = 0; i < 5; i++) { lines.push([0, 1, 2, 3, 4].map((j) => i * 5 + j)); lines.push([0, 1, 2, 3, 4].map((j) => j * 5 + i)); } lines.push([0, 6, 12, 18, 24], [4, 8, 12, 16, 20]); const done = lines.some((l) => l.every((i) => on[i])); if (done && win.hidden) { win.hidden = false; confetti(); } };
  grid.addEventListener('click', (e) => { const b = e.target.closest('.cell'); if (!b || b.classList.contains('free')) return; mark('meeting-bingo'); b.classList.toggle('on'); b.setAttribute('aria-pressed', b.classList.contains('on')); check(); });
  $('[data-bingo-new]', bingo).addEventListener('click', () => deal()); deal(+new URLSearchParams(location.search).get('c') || 0);
  $('[data-bingo-link]', bingo).addEventListener('click', (e) => link(e.currentTarget, `?c=${seed}`)); $('[data-bingo-print]', bingo).addEventListener('click', () => { mark('meeting-bingo'); print(); });
}

// ---------- meeting cost ----------
const cost = $('[data-cost]');
if (cost) {
  const C = L.cost; const pIn = $('[data-cost-p]', cost), sIn = $('[data-cost-s]', cost), out = $('[data-cost-out]', cost), per = $('[data-cost-per]', cost), btn = $('[data-cost-go]', cost), things = $('[data-cost-things]', cost);
  const cur = loc === 'ru' ? 'RUB' : 'USD'; const money = (v) => v.toLocaleString(loc, { style: 'currency', currency: cur, maximumFractionDigits: v < 100 ? 2 : 0 });
  let t0 = 0, timer = 0, spent = 0; const rate = () => (Math.max(1, +pIn.value || 1) * Math.max(0, +sIn.value || 0)) / (52 * 40 * 3600);
  const k = loc === 'ru' ? 90 : 1; // the price list is written in dollars; in roubles it is scaled
  const draw = () => { out.textContent = money(spent); per.textContent = `${money(rate() * 60)} ${C.per}`; things.innerHTML = C.things.map(([n, p]) => `<li><b>${Math.floor(spent / (p * k)).toLocaleString(loc)}</b> ${esc(n)}</li>`).join(''); };
  // banknotes leave the room while the meeting goes on; bigger salaries, more notes
  let beat = 0; const note = () => { for (let i = 0; i < Math.min(4, 1 + Math.floor(rate() * 20 / k)); i++) { const n = document.createElement('i'); n.className = 'bill'; n.style.cssText = `inset-inline-start:${Math.random() * 100}%;--d:${(Math.random() * 1.6 + 2.4).toFixed(2)}s;--r:${Math.round(Math.random() * 500 - 250)}deg;--x:${Math.round(Math.random() * 120 - 60)}px`; cost.append(n); setTimeout(() => n.remove(), 4200); } };
  draw(); [pIn, sIn].forEach((i) => i.addEventListener('input', draw));
  btn.addEventListener('click', () => { if (timer) { clearInterval(timer); timer = 0; btn.textContent = C.start; cost.classList.remove('live'); return; } mark('meeting-cost'); t0 = performance.now() - (spent / rate()) * 1000; timer = setInterval(() => { spent = ((performance.now() - t0) / 1000) * rate(); draw(); if (!still && ++beat % 4 === 0) note(); }, 100); btn.textContent = C.stop; cost.classList.add('live'); });
}

// ---------- KPI generator ----------
const kpi = $('[data-kpi]');
if (kpi) {
  const K = KPI[loc]; const list = $('[data-kpi-list]', kpi);
  const spark = () => { let v = 10, d = ''; for (let i = 0; i < 10; i++) { v += Math.random() * 8 + (i > 6 ? 10 : 1); d += `${i ? 'L' : 'M'}${i * 12},${60 - v * 0.7}`; } return `<svg viewBox="0 0 110 60" width="110" height="60" aria-hidden="true"><path d="${d}" fill="none" stroke="#21a366" stroke-width="3" stroke-linecap="round"/></svg>`; };
  const gen = () => { list.innerHTML = shuffle(K.objs).slice(0, 5).map((o) => `<li><span><b>${esc(pick(K.verbs))}</b> ${esc(o)}</span><span class="kpi-num">+${Math.floor(Math.random() * 380 + 20)}${esc(pick(K.units))}</span>${spark()}</li>`).join(''); if (!still) $$('li', list).forEach((li, i) => li.animate([{ opacity: 0, transform: 'translateX(-12px)' }, { opacity: 1, transform: 'none' }], { duration: 300, delay: i * 80, fill: 'backwards' })); };
  $('[data-kpi-go]', kpi).addEventListener('click', () => { mark('kpi-generator'); gen(); }); gen();
}

// ---------- performance review ----------
const rev = $('[data-review]');
if (rev) {
  const V = REVIEW[loc];
  $('[data-review-go]', rev).addEventListener('click', () => { mark('performance-review'); const n = $('[data-review-name]', rev).value.trim() || L.more.noname; const mids = shuffle(V.mid).slice(0, 3); $('[data-review-text]', rev).textContent = `${fill(pick(V.open), { n })} ${mids[0]}, ${mids[1]} ${L.more.and} ${mids[2]}. ${pick(V.close)}`; $('[data-review-rating]', rev).textContent = pick(L.review.ratings); $('[data-review-out]', rev).hidden = false; });
}

// ---------- interview ----------
const iv = $('[data-iv]');
if (iv) {
  const Q = INTERVIEW[loc]; const I = L.interview; let i = 0, score = 0;
  const show = () => {
    if (i >= Q.length) { mark('interview'); const pct = Math.round((score / (Q.length * 5)) * 100); const res = I.results[Math.min(3, Math.floor(pct / 25.01))]; iv.innerHTML = `<div class="iv-result"><p class="tr-label">${esc(I.result)}</p><p class="iv-pct">${pct}%</p><h3>${esc(res[0])}</h3><p>${esc(res[1])}</p><button class="btn primary" type="button" data-iv-again>${esc(I.again)}</button></div>`; $('[data-iv-again]', iv).onclick = () => { i = 0; score = 0; show(); }; if (pct >= 75) confetti(); return; }
    const [q, ans] = Q[i]; iv.innerHTML = `<p class="tr-label">${esc(fill(I.q, { n: i + 1, t: Q.length }))}</p><div class="iv-bar"><i style="width:${(i / Q.length) * 100}%"></i></div><h3 class="iv-q">${esc(q)}</h3><div class="iv-answers">${shuffle(ans).map(([a, s]) => `<button class="btn ghost" type="button" data-s="${s}">${esc(a)}</button>`).join('')}</div>`;
    $$('[data-s]', iv).forEach((b) => b.addEventListener('click', () => { score += +b.dataset.s; i++; show(); }));
  };
  $('[data-iv-start]', iv).addEventListener('click', show);
}

// ---------- crisis of the day ----------
$$('[data-crisis]').forEach((box) => {
  const d = new Date(); const day = Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(2026, 0, 1)) / 864e5); const text = CRISES[loc][((day % CRISES[loc].length) + CRISES[loc].length) % CRISES[loc].length];
  $('[data-crisis-text]', box).textContent = text; $('[data-crisis-date]', box).textContent = d.toLocaleDateString(loc, { day: 'numeric', month: 'long' });
  const sh = $('[data-crisis-share]', box); if (sh) sh.addEventListener('click', async () => { mark('crisis'); const url = location.href; try { if (navigator.share) return await navigator.share({ title: L.crisis.h1, text, url }); await navigator.clipboard.writeText(`${text} ${url}`); sh.textContent = '✓'; } catch {} });
});

// ---------- LinkedIn post generator: any small event becomes a leadership lesson ----------
const li = document.querySelector('[data-li]');
if (li) {
  const X = L.fx; const pick = (a) => a[Math.floor(Math.random() * a.length)]; const post = document.querySelector('[data-li-post]'); const out = document.querySelector('[data-li-text]'); const likes = document.querySelector('[data-li-likes]');
  const go = () => {
    mark('post-generator'); const x = (li.querySelector('[data-li-in]').value.trim() || X.liPh.replace(/^[^:]*:\s*/, '')).replace(/[.!]+$/, '');
    const text = [pick(X.liOpen), '', fill(pick(X.liMid), { x }), '', pick(X.liLesson), '', pick(X.liEnd), '', X.liTags].join('\n');
    post.hidden = false; out.textContent = ''; let k = 0; const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const type = () => { k += 3; out.textContent = text.slice(0, k); if (k < text.length && !still) requestAnimationFrame(type); else out.textContent = text; }; type();
    let n = 0; const target = 900 + Math.floor(Math.random() * 9000); const t0 = performance.now(); const tick = (t) => { const p = Math.min(1, (t - t0) / 2200); n = Math.round(target * (1 - (1 - p) ** 3)); likes.textContent = n.toLocaleString(loc); if (p < 1) requestAnimationFrame(tick); }; requestAnimationFrame(tick);
  };
  li.querySelector('[data-li-go]').addEventListener('click', go); li.querySelector('[data-li-in]').addEventListener('keydown', (e) => { if (e.key === 'Enter') go(); });
  document.querySelector('[data-li-copy]')?.addEventListener('click', async () => { try { await navigator.clipboard.writeText(out.textContent); } catch {} });
}

// ---------- the opening deck really has slides: a phrase, then what it means ----------
const deck = $('[data-deck]');
if (deck) {
  const face = $('[data-deck-face]', deck), num = $('[data-deck-n]', deck), first = face.innerHTML; let n = 1, turn = 0, busy = false;
  const pics = ['crisis', 'burnout', 'meeting-cost', 'kpi-generator', 'interview', 'reply-generator', 'synergy', 'performance-review', 'job-ad-decoder', 'meeting-bingo'];
  const list = shuffle(PHRASES.filter((p) => p[loc].p.length < 60 && p[loc].m.length < 130));
  const slide = () => { if (n % 87 === 1) return first; const p = list[n % list.length]; return `<figure class="stock"><img src="/img/${pics[n % pics.length]}.webp" alt="" width="960" height="800"></figure><p class="tr-label">${esc(L.tr.in)}</p><p class="deck-say"><q>${esc(p[loc].p)}</q></p><p class="tr-label">${esc(L.tr.out)}</p><p class="deck-mean">${esc(p[loc].m)}</p><div class="meter"><span>${esc(L.tr.tox)}</span><b>${p.tox}</b><i><em style="width:${p.tox}%"></em></i></div>`; };
  const go = () => {
    if (busy) return; n = (n % 87) + 1; num.textContent = n;
    if (still) { face.innerHTML = slide(); return; }
    busy = true; face.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateX(-7%) rotateY(8deg)', opacity: 0 }], { duration: 220, easing: 'ease-in', fill: 'forwards' }).onfinish = (e) => { face.innerHTML = slide(); e.target.cancel(); face.animate([{ transform: 'translateX(9%) rotateY(-8deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 380, easing: 'cubic-bezier(.2,.9,.3,1)' }); busy = false; };
  };
  const auto = () => { clearInterval(turn); if (!still) turn = setInterval(() => { if (!document.hidden && !deck.matches(':hover') && !deck.contains(document.activeElement)) go(); }, 7000); };
  $('[data-deck-next]', deck).addEventListener('click', () => { go(); auto(); }); auto();
  if (!still && matchMedia('(hover:hover)').matches) { deck.addEventListener('pointermove', (e) => { const b = deck.getBoundingClientRect(); deck.style.transform = `perspective(1100px) rotateY(${((e.clientX - b.left) / b.width - 0.5) * 5}deg) rotateX(${(0.5 - (e.clientY - b.top) / b.height) * 4}deg)`; }); deck.addEventListener('pointerleave', () => { deck.style.transform = ''; }); }
}

// ---------- phrase pages: listen and save ----------
const card = $('[data-card]');
if (card) {
  const b = $('[data-card-listen]', card); if (say) { b.hidden = false; b.addEventListener('click', () => say([card.dataset.say, card.dataset.mean])); }
  $('[data-card-pic]', card).addEventListener('click', () => drawCard({ loc, said: card.dataset.say, means: card.dataset.mean, tox: +card.dataset.tox, T: L.tr }));
}

// ---------- Meeting Stack ----------
const st = $('[data-stack]'); if (st) startStack(st, { loc, words: BINGO[loc], P: cfg.plus, again: L.interview.again, still, onPlay: () => mark('meeting-stack'), onClear: confetti });
