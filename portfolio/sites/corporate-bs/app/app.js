// Corporate BS tools. Everything runs locally; nothing typed is sent anywhere.
import { initTheme } from '../../../tools/theme.mjs';
import { PHRASES as CORE } from '../phrases.mjs';
import { MORE } from '../phrases-more.mjs';
import { addPack } from '../words/pack.mjs';
import { BUZZ, REPLIES, BINGO, KPI, REVIEW, CRISES, INTERVIEW } from '../tools.mjs';
import { grow } from '../tools-more.mjs';
import { startStack } from './stack.js';
import { drawCard, speaker, dailySeed } from './extras.js';
initTheme('cbs.theme3', { dark: '#0b1022', light: '#f4f5fb' });

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const cfg = JSON.parse($('#cbs-config').textContent); const { loc, L } = cfg; if (cfg.pack) addPack(loc, cfg.pack); if (cfg.more) MORE.forEach((p) => { p[loc] = cfg.more[p.slug]; });
grow(loc, { BINGO, KPI, INTERVIEW, CRISES });
const PHRASES = [...CORE, ...MORE].filter((p) => p[loc]);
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
// text pages of translated languages come without the phrase pack: they need only the menu, the theme and the search
const BZ = (BUZZ[loc] || []).map(([p, w, m]) => [norm(p), w, m, p]);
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
const drawRank = () => { const k = rankOf(used().size); $$('[data-rank]').forEach((b) => { b.textContent = cfg.plus.ranks[k]; }); const box = $('[data-ladder]'); if (!box) return; $$('li', box).forEach((li, i) => li.classList.toggle('on', i <= k)); };
function mark(tool) {
  const u = used(); if (u.has(tool)) return; const before = rankOf(u.size); u.add(tool); try { localStorage.setItem(USED, JSON.stringify([...u])); } catch {} const now = rankOf(u.size); drawRank(); if (now <= before) return;
  const t = document.createElement('div'); t.className = 'promo-toast'; t.setAttribute('role', 'status'); t.innerHTML = `<small>${esc(cfg.plus.pos)}</small><b>${esc(cfg.plus.ranks[now])}</b>`; document.body.append(t); confetti(); setTimeout(() => t.remove(), 4200);
}
drawRank();
const say = speaker(loc); const link = async (b, q) => { const u = `${location.origin}${location.pathname}${q}`; try { await navigator.clipboard.writeText(u); const t = b.textContent; b.textContent = L.tr.copied; setTimeout(() => { b.textContent = t; }, 1600); } catch { history.replaceState(null, '', u); } };

// ---------- translator ----------
const U = L.ui; const packs = new Map();
const packOf = async (l) => { if (l === loc) return null; if (!packs.has(l)) packs.set(l, fetch(cfg.packs?.[l]).then((r) => (r.ok ? r.json() : null)).catch(() => null)); return packs.get(l); };
// the text with every recognised phrase and buzzword underlined
function markup(text, buzz, hits) {
  let out = esc(text); const q = (p) => p.split(' ').map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('[\\s\\-’\'.,!?…«»“”"]+');
  for (const [p, m] of [...hits.map((h) => [norm(h[loc].p), h[loc].m]), ...buzz.map(([p, , m]) => [p, m])].sort((a, b) => b[0].length - a[0].length)) out = out.replace(new RegExp(`(?<![\\p{L}>])(${q(p)}[\\p{L}-]*)(?![^<]*>)`, 'giu'), (all) => `<mark title="${esc(m)}">${all}</mark>`);
  return out;
}
// plain words → the corporate phrases whose real meaning is closest to them
const stem = (w) => (w.length > 6 ? w.slice(0, 5) : w.length > 4 ? w.slice(0, 4) : w); const stems = (t) => new Set(norm(t).split(' ').filter((w) => w.length > 2 || /[\u3040-\u9fff]/.test(w)).map(stem));
const common = new Map(); PHRASES.filter((p) => p[loc]).forEach((p) => stems(p[loc].m).forEach((w) => common.set(w, (common.get(w) || 0) + 1)));
const closest = (text) => { const want = stems(text); return PHRASES.map((p) => { const m = stems(p[loc].m); let s = 0; want.forEach((w) => { if (m.has(w)) s += 1 / Math.sqrt(common.get(w) || 1); }); return [p, s]; }).filter(([, s]) => s >= 0.35).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([p]) => p); };

$$('[data-translator]').forEach((box) => {
  const T = L.tr, X = U.tr; const $b = (s) => $(s, box); const ta = $b('[data-tr-text]'), out = $b('[data-tr-out]'), corp = $b('[data-tr-corp]'), hint = $b('[data-tr-hint]'), cat = $b('[data-tr-cat]'), langSel = $b('[data-tr-lang]'), clear = $b('[data-tr-clear]');
  let dir = 'human', state = null, byHand = true;
  const count = () => { $b('[data-tr-count]').textContent = fill(X.count, { n: ta.value.length, max: 2000 }); clear.hidden = !ta.value; };
  const place = () => { const c = cat.value; $b('[data-tr-when]').textContent = L.more.when[c]; $b('[data-tr-ask]').innerHTML = L.more.ask[c].map((q) => `<li>${esc(q)}</li>`).join(''); };
  const answer = () => { if (!state) return; const tone = $b('input[name=ans]:checked').value, c = cat.value; $b('[data-tr-reply]').textContent = tone === 'polite' ? L.more.safe : tone === 'firm' ? L.more.ask[c].slice(0, 2).join(' ') : state.reply; };
  const run = async () => {
    const text = ta.value.trim(); if (!text) { ta.focus(); return; } if (byHand) mark('translator'); hint.hidden = true;
    if (dir === 'corp') { const best = closest(text); out.hidden = true; corp.hidden = false; $b('[data-tr-corplist]').innerHTML = best.length ? best.map((p) => `<li><a href="/${loc}/phrase/${p.slug}/">“${esc(p[loc].p)}”<small>${esc(p[loc].m)}</small></a></li>`).join('') : `<li>${esc(X.corpNone)}</li>`; return; }
    corp.hidden = true; const r = analyse(text), l = langSel.value, pack = await packOf(l); let meaning;
    if (r.hits.length) meaning = r.hits.map((p) => pack?.[p.slug]?.[1] || p[loc].m).join(' ');
    else if (r.buzz.length) { meaning = text; for (const [p, , m] of r.buzz) meaning = meaning.replace(new RegExp(p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'), `[${m}]`); if (meaning === text) meaning = T.generic; } else meaning = text.length > 25 ? T.generic : T.none;
    out.hidden = false; const m = $b('[data-tr-meaning]'); m.textContent = meaning; m.lang = pack?.[r.hits[0]?.slug] ? l : loc; m.dir = /^(ar|he|fa)$/.test(m.lang) ? 'rtl' : 'ltr';
    countTo($b('[data-tr-tox]'), $b('[data-tr-toxbar]'), r.tox); countTo($b('[data-tr-bs]'), $b('[data-tr-bsbar]'), r.bs); $b('[data-tr-level]').textContent = T.levels[Math.min(4, Math.floor(r.tox / 20))];
    state = { reply: pack?.[r.hits[0]?.slug]?.[2] || r.hits[0]?.[loc].r || L.more.safe }; if (r.hits[0]) cat.value = r.hits[0].cat; place(); answer();
    $b('[data-tr-marked]').innerHTML = r.hits.length || r.buzz.length ? markup(text, r.buzz, r.hits) : esc(X.whyNone);
    $b('[data-tr-found]').innerHTML = r.hits.length ? `<p class="tr-label">${esc(T.found)}</p><ul class="found">${r.hits.map((p) => `<li><a href="/${loc}/phrase/${p.slug}/">“${esc(p[loc].p)}”<small>${esc(p[loc].m)}</small></a></li>`).join('')}</ul>` : '';
    if (!still) out.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 260 });
  };
  const turn = (d) => { dir = d; $$('[data-dir]', box).forEach((b) => b.setAttribute('aria-pressed', b.dataset.dir === d)); ta.placeholder = d === 'corp' ? X.corpPh : T.ph; $b('[data-tr-golabel]').textContent = d === 'corp' ? X.toCorpGo : T.go; $b('[data-tr-pick]').hidden = d === 'corp'; out.hidden = true; corp.hidden = true; hint.hidden = d === 'corp'; };
  $$('[data-dir]', box).forEach((b) => b.addEventListener('click', () => { if (b.dataset.dir !== dir) turn(b.dataset.dir); }));
  $b('[data-tr-go]').addEventListener('click', run); ta.addEventListener('input', count); ta.addEventListener('keydown', (e) => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) run(); });
  clear.addEventListener('click', () => { ta.value = ''; count(); out.hidden = true; corp.hidden = true; hint.hidden = dir === 'corp'; state = null; ta.focus(); });
  const paste = $b('[data-tr-paste]'); if (navigator.clipboard?.readText) { paste.hidden = false; paste.addEventListener('click', async () => { try { ta.value = (await navigator.clipboard.readText()).slice(0, 2000); count(); } catch {} ta.focus(); }); }
  $$('[data-tr-example]', box).forEach((b) => b.addEventListener('click', () => { const p = pick(PHRASES); ta.value = dir === 'corp' ? p[loc].m : b.closest('[data-tr-hint]') ? PHRASES.find((x) => x.slug === 'we-are-a-family')[loc].p : `${p[loc].p} ${pick(PHRASES)[loc].p}`; count(); run(); }));
  $$('input[name=ans]', box).forEach((i) => i.addEventListener('change', answer)); cat.addEventListener('change', () => { place(); answer(); }); langSel.addEventListener('change', () => { if (!out.hidden) run(); });
  $b('[data-tr-copy]').addEventListener('click', (e) => copy($b('[data-tr-reply]').textContent, e.currentTarget, T.copied));
  const listen = $b('[data-tr-listen]'); if (say) { listen.hidden = false; listen.addEventListener('click', () => say([ta.value.trim(), $b('[data-tr-meaning]').textContent])); }
  // the text travels after the # sign: browsers never send that part to a server
  $b('[data-tr-link]').addEventListener('click', (e) => link(e.currentTarget, `#q=${encodeURIComponent(ta.value.trim().slice(0, 400))}`));
  $b('[data-tr-pic]').addEventListener('click', () => drawCard({ loc, said: ta.value.trim(), means: $b('[data-tr-meaning]').textContent, tox: +$b('[data-tr-tox]').textContent, T }));
  const q = new URLSearchParams(location.hash.slice(1)).get('q') || new URLSearchParams(location.search).get('q'); if (q) { ta.value = q.slice(0, 400); count(); byHand = false; run(); byHand = true; }
});
$('[data-start]')?.addEventListener('click', () => setTimeout(() => $('[data-tr-text]')?.focus({ preventScroll: true }), still ? 0 : 350));
$('[data-langs]')?.addEventListener('click', () => $('.lang summary')?.click());
// menus close when the visitor clicks elsewhere or presses Escape
const pops = $$('[data-pop]'); addEventListener('click', (e) => pops.forEach((d) => { if (d.open && !d.contains(e.target)) d.open = false; })); addEventListener('keydown', (e) => { if (e.key === 'Escape') pops.forEach((d) => { if (d.open) { d.open = false; $('summary', d).focus(); } }); });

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
  const C = L.cost; const $c = (s) => $(s, cost); const pIn = $c('[data-cost-p]'), sIn = $c('[data-cost-s]'), mIn = $c('[data-cost-m]'), fIn = $c('[data-cost-f]'), curIn = $c('[data-cost-cur]'), out = $c('[data-cost-out]'), per = $c('[data-cost-per]'), btn = $c('[data-cost-go]'), things = $c('[data-cost-things]');
  // rough size of a price in each currency against the dollar (for the coffee and pizza list) and a usual starting salary for the field
  const CUR = { USD: [1, 75000], EUR: [0.9, 55000], GBP: [0.8, 42000], KZT: [500, 5400000], RUB: [90, 1800000], UAH: [42, 480000], TRY: [40, 960000], PLN: [3.8, 110000], INR: [88, 1200000], JPY: [150, 5000000], CNY: [7.2, 160000], BRL: [5.5, 70000] };
  const HOME = { kk: 'KZT', ru: 'RUB', uk: 'UAH', tr: 'TRY', pl: 'PLN', hi: 'INR', ja: 'JPY', zh: 'CNY', pt: 'BRL', de: 'EUR', fr: 'EUR', es: 'EUR', it: 'EUR', nl: 'EUR', fi: 'EUR', el: 'EUR', sk: 'EUR', lt: 'EUR', lv: 'EUR', et: 'EUR', hr: 'EUR' };
  const region = { GB: 'GBP', KZ: 'KZT', RU: 'RUB', UA: 'UAH', US: 'USD', IN: 'INR', PL: 'PLN', TR: 'TRY', BR: 'BRL', PT: 'EUR', JP: 'JPY', CN: 'CNY' }[(navigator.language || '').split('-')[1]];
  let saved; try { saved = localStorage.getItem('cbs.cur'); } catch {} curIn.value = CUR[saved] ? saved : region || HOME[loc] || 'USD'; sIn.value = CUR[curIn.value][1];
  const money = (v) => v.toLocaleString(loc, { style: 'currency', currency: curIn.value, maximumFractionDigits: v < 100 ? 2 : 0 });
  let t0 = 0, timer = 0, spent = 0; const people = () => Math.max(1, +pIn.value || 1), rate = () => (people() * Math.max(0, +sIn.value || 0)) / (52 * 40 * 3600);
  const draw = () => {
    const k = CUR[curIn.value][0], one = rate() * 60 * Math.max(0, +mIn.value || 0); $c('[data-cost-one]').textContent = money(one); $c('[data-cost-each]').textContent = money(one / people()); $c('[data-cost-year]').textContent = money(one * +fIn.value);
    out.textContent = money(spent); per.textContent = `${money(rate() * 60)} ${C.per}`; const sum = spent || one; things.innerHTML = C.things.map(([n, p]) => `<li><b>${Math.floor(sum / (p * k)).toLocaleString(loc)}</b> ${esc(n)}</li>`).join('');
  };
  // banknotes leave the room while the meeting goes on; bigger salaries, more notes
  let beat = 0; const note = () => { for (let i = 0; i < Math.min(4, 1 + Math.floor((rate() * 20) / CUR[curIn.value][0])); i++) { const n = document.createElement('i'); n.className = 'bill'; n.style.cssText = `inset-inline-start:${Math.random() * 100}%;--d:${(Math.random() * 1.6 + 2.4).toFixed(2)}s;--r:${Math.round(Math.random() * 500 - 250)}deg;--x:${Math.round(Math.random() * 120 - 60)}px`; cost.append(n); setTimeout(() => n.remove(), 4200); } };
  const stop = () => { clearInterval(timer); timer = 0; btn.textContent = C.start; cost.classList.remove('live'); };
  draw(); [pIn, sIn, mIn, fIn].forEach((i) => i.addEventListener('input', draw)); curIn.addEventListener('change', () => { try { localStorage.setItem('cbs.cur', curIn.value); } catch {} sIn.value = CUR[curIn.value][1]; stop(); spent = 0; draw(); });
  $c('[data-cost-reset]').addEventListener('click', () => { stop(); spent = 0; draw(); });
  btn.addEventListener('click', () => { if (timer) return stop(); if (!rate()) return sIn.focus(); mark('meeting-cost'); t0 = performance.now() - (spent / rate()) * 1000; timer = setInterval(() => { spent = ((performance.now() - t0) / 1000) * rate(); draw(); if (!still && ++beat % 4 === 0) note(); }, 100); btn.textContent = C.stop; cost.classList.add('live'); });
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
  const deck = () => shuffle(INTERVIEW[loc]).slice(0, 8); let Q = deck(); const I = L.interview; let i = 0, score = 0;
  const show = () => {
    if (i >= Q.length) { mark('interview'); const pct = Math.round((score / (Q.length * 5)) * 100); const res = I.results[Math.min(3, Math.floor(pct / 25.01))]; iv.innerHTML = `<div class="iv-result"><p class="tr-label">${esc(I.result)}</p><p class="iv-pct">${pct}%</p><h3>${esc(res[0])}</h3><p>${esc(res[1])}</p><button class="btn primary" type="button" data-iv-again>${esc(I.again)}</button></div>`; $('[data-iv-again]', iv).onclick = () => { i = 0; score = 0; Q = deck(); show(); }; if (pct >= 75) confetti(); return; }
    const [q, ans] = Q[i]; iv.innerHTML = `<p class="tr-label">${esc(fill(I.q, { n: i + 1, t: Q.length }))}</p><div class="iv-bar"><i style="width:${(i / Q.length) * 100}%"></i></div><h3 class="iv-q">${esc(q)}</h3><div class="iv-answers">${shuffle(ans).map(([a, s]) => `<button class="btn ghost" type="button" data-s="${s}">${esc(a)}</button>`).join('')}</div>`;
    $$('[data-s]', iv).forEach((b) => b.addEventListener('click', () => { score += +b.dataset.s; i++; show(); }));
  };
  $('[data-iv-start]', iv).addEventListener('click', show);
}

// ---------- crisis of the day ----------
$$('[data-crisis]').forEach((box) => {
  const d = new Date(); const day = Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(2026, 0, 1)) / 864e5); const text = CRISES[loc][((day % CRISES[loc].length) + CRISES[loc].length) % CRISES[loc].length];
  $('[data-crisis-text]', box).textContent = text; const at = $('[data-crisis-date]', box); if (at) at.textContent = d.toLocaleDateString(loc, { day: 'numeric', month: 'long' });
  const next = $('[data-crisis-next]', box); if (next) { const tick = () => { const n = new Date(); const m = Math.ceil((new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1) - n) / 60000); next.textContent = fill(U.crisis.next, { t: `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}` }); }; tick(); setInterval(tick, 20000); }
  const old = $('[data-crisis-old]'); if (old) old.innerHTML = Array.from({ length: Math.min(11, CRISES[loc].length - 1) }, (_, i) => { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate() - i - 1), n = day - i - 1, c = CRISES[loc]; return `<li><time>${x.toLocaleDateString(loc, { day: 'numeric', month: 'long' })}</time><span>${esc(c[((n % c.length) + c.length) % c.length])}</span></li>`; }).join('');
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

// ---------- phrase pages: listen and save ----------
const card = $('[data-card]');
if (card) {
  const b = $('[data-card-listen]', card); if (say) { b.hidden = false; b.addEventListener('click', () => say([card.dataset.say, card.dataset.mean])); }
  $('[data-card-pic]', card).addEventListener('click', () => drawCard({ loc, said: card.dataset.say, means: card.dataset.mean, tox: +card.dataset.tox, T: L.tr }));
}

// ---------- Meeting Stack ----------
const st = $('[data-stack]'); if (st) startStack(st, { loc, words: BINGO[loc], P: cfg.plus, again: L.interview.again, still, onPlay: () => mark('meeting-stack'), onClear: confetti });

// ---------- phrase of the day, search in the phrasebook, questions for an interview ----------
const pod = $('[data-pod]'); if (pod) { const d = new Date(), n = Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5), p = PHRASES[(n * 31) % PHRASES.length]; $('[data-pod-p]', pod).textContent = p[loc].p; $('[data-pod-m]', pod).textContent = p[loc].m; $('[data-pod-a]', pod).href = `/${loc}/phrase/${p.slug}/`; }
const find = $('[data-book]'); if (find) find.addEventListener('input', () => { const q = norm(find.value); let any = false; $$('section.band').forEach((sec) => { let n = 0; $$('.phrases > li', sec).forEach((li) => { const ok = !q || norm(li.textContent).includes(q); li.hidden = !ok; n += ok; }); sec.hidden = !n; any = any || n > 0; }); $('[data-book-none]').hidden = any; });
$('[data-jobs-copy]')?.addEventListener('click', (e) => copy(L.jobs.ask.join('\n'), e.currentTarget, L.tr.copied));
