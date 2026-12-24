import { cfg, add, results, heights, fill, calm, brief } from './store.js';
import { TESTS, LIMIT, make, path, rng } from '../engine/items.mjs';
import { figure, blocks } from '../engine/draw.mjs';
import { relief, MAPS } from './relief.js';
const C = cfg(), U = C.ui, T = C.test, $ = (s) => document.querySelector(s), stage = $('#stage'), body = $('#s-body'), bar = $('#s-bar'), clock = $('#s-time'), head = $('#s-step'), wait = (ms) => new Promise((f) => setTimeout(f, ms));
let run, items, live = 0, tick; const now = () => performance.now(), mm = (s) => `${Math.floor(s / 60)}:${String(Math.max(0, Math.ceil(s % 60)) % 60).padStart(2, '0')}`;
const step = (i, n) => { head.textContent = fill(U.step, { i, n }); bar.style.transform = `scaleX(${(i - 1) / n})`; };
const timer = (sec, end) => { clearInterval(tick); const t = now(), f = () => { const left = sec - (now() - t) / 1000; clock.textContent = mm(Math.max(0, left)); clock.classList.toggle('low', left < 30); if (left <= 0) { clearInterval(tick); end(); } }; f(); tick = setInterval(f, 250); };
const enter = () => { if (!calm) body.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.2,.8,.2,1)' }); };

const question = { matrix: (q) => `<p class="ask">${U.askMatrix}</p><div class="mx big">${[...q.cells.map(figure), '<b>?</b>'].map((x) => `<div>${x}</div>`).join('')}</div>`, turn: (q) => `<p class="ask">${U.askTurn}</p><div class="one">${blocks(q.cells)}</div>`, series: (q) => `<p class="ask">${U.askSeries}</p><p class="row" dir="ltr">${q.shown.map((x) => `<span>${x}</span>`).join('')}<b>?</b></p>`, compare: (q) => `<p class="ask">${q.share ? U.askShare : U.askCompare}</p>` };
const face = (q, o) => (q.kind === 'matrix' ? figure(o) : q.kind === 'turn' ? blocks(q.cells, o) : q.kind === 'series' ? `<span>${o}</span>` : q.share ? `<span>${fill(U.share, { a: o[0], b: o[1] })}</span>` : `<span class="fr"><i>${o[0]}</i><i>${o[1]}</i></span>`);
function choice() { run.ans = []; const id = live; let i = 0, t;
  const end = () => id === live && finish(); timer(LIMIT[T], end);
  const next = () => { if (i >= items.length) return end(); const q = items[i]; step(i + 1, items.length); body.innerHTML = `${question[q.kind](q)}<div class="ops k-${q.kind}">${q.options.map((o, k) => `<button type="button" data-k="${k}" aria-label="${U.option} ${k + 1}${q.kind === 'series' ? `: ${o}` : ''}">${face(q, o)}</button>`).join('')}</div><button type="button" class="ghost skip-q" data-k="-1">${U.skip}</button>`; enter(); t = now(); };
  body.onclick = (e) => { const b = e.target.closest('[data-k]'); if (!b || id !== live) return; run.ans.push([+b.dataset.k, Math.round(now() - t)]); i++; next(); };
  keys = (e) => { const k = +e.key - 1; if (k >= 0 && k < items[i]?.options.length) body.querySelector(`[data-k="${k}"]`)?.click(); }; next(); }
let keys = null; addEventListener('keydown', (e) => { if (!stage.hidden && !e.repeat) { if (e.key === 'Escape') return quit(); keys?.(e); } });

async function memory() { run.trials = []; const id = live, r = rng(run.seed); let len = 3, miss = 0; clock.textContent = '';
  body.innerHTML = `<p class="ask" id="m-say"></p><div class="pads">${Array.from({ length: 16 }, (_, i) => `<button type="button" aria-label="${U.cell} ${i + 1}"></button>`).join('')}</div>`; const say = $('#m-say'), pads = [...body.querySelectorAll('.pads button')], on = (v) => pads.forEach((p) => { p.disabled = !v; });
  while (miss < 2 && len <= 12) { const seq = path(r, len); head.textContent = fill(U.len, { n: len }); bar.style.transform = `scaleX(${(len - 3) / 9})`; on(false); say.textContent = U.watch; await wait(900);
    for (const p of seq) { if (id !== live) return; pads[p].classList.add('on'); await wait(520); pads[p].classList.remove('on'); await wait(200); }
    say.textContent = U.repeat; on(true); const t = now(); let at = 0; const ok = await new Promise((f) => { pads.forEach((p, i) => { p.onpointerdown = null; p.onclick = () => { const good = i === seq[at]; p.classList.add(good ? 'good' : 'bad'); setTimeout(() => p.classList.remove('good', 'bad'), 260); if (!good) f(0); else if (++at === len) f(1); }; }); });
    if (id !== live) return; on(false); run.trials.push([len, ok, Math.round(now() - t)]); say.textContent = ok ? U.right : U.wrong; await wait(750); if (ok) { len++; miss = 0; } else miss++; }
  if (id === live) finish(); }

function attention() { run.rounds = []; const id = live; let i = 0; keys = null;
  const next = () => { if (id !== live) return; if (i >= items.length) return finish(); const g = items[i], t = now(), hit = new Set(); let bad = 0; step(i + 1, items.length);
    body.innerHTML = `<div class="want"><span>${U.want}</span><i>${figure(g.want)}</i></div><div class="field">${g.cells.map((c, k) => `<button type="button" data-c="${k}" aria-label="${U.cell} ${k + 1}">${figure(c)}</button>`).join('')}</div><button type="button" class="cta" id="a-done">${U.ready}</button>`; enter();
    const end = () => { run.rounds.push([g.n, hit.size, bad, Math.round(now() - t)]); i++; next(); }; timer(LIMIT.round, end); $('#a-done').onclick = end;
    body.querySelector('.field').onclick = (e) => { const b = e.target.closest('[data-c]'); if (!b || b.disabled) return; const k = +b.dataset.c; b.disabled = true; b.className = 'took'; if (g.hit[k]) hit.add(k); else bad++; }; };
  body.onclick = null; next(); }

function speed() { run.ms = []; run.early = 0; const id = live, N = 20; let st = 0, at, to; clock.textContent = ''; body.innerHTML = `<button type="button" class="flash" id="fl"><strong></strong><span></span></button>`; const b = $('#fl'), big = b.firstChild, sm = b.lastChild;
  const arm = () => { if (id !== live) return; st = 1; b.className = 'flash'; big.textContent = U.hold; sm.textContent = ''; step(run.ms.length + 1, N); to = setTimeout(() => { if (id !== live) return; b.className = 'flash go'; big.textContent = U.press; requestAnimationFrame(() => { at = now(); st = 2; }); }, 1200 + Math.random() * 2300); };
  const early = () => { clearTimeout(to); st = 0; run.early++; b.className = 'flash'; big.textContent = U.early; sm.textContent = U.earlyT; setTimeout(arm, 1100); }; // nobody reacts faster than 0.1 s: such a tap was a guess
  const tap = () => { if (st === 2) { const ms = Math.round(now() - at); if (ms < 100) return early(); st = 0; run.ms.push(ms); b.className = 'flash'; big.textContent = fill(U.ms, { n: ms }); if (run.ms.length === N) return setTimeout(() => id === live && finish(), 700); setTimeout(arm, 750); } else if (st === 1) early(); };
  b.onpointerdown = (e) => { e.preventDefault(); tap(); }; keys = (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); tap(); } }; b.focus(); arm(); }

function quit() { live++; clearInterval(tick); keys = null; body.onclick = null; stage.hidden = true; document.body.classList.remove('busy'); $('#start').focus(); }
function start() { live++; run = { v: 1, t: Date.now(), seed: crypto.getRandomValues(new Uint32Array(1))[0] >>> 1 }; items = make(T, run.seed); $('#done').hidden = true; stage.hidden = false; document.body.classList.add('busy'); body.onclick = null; ({ memory, attention, speed }[T] || choice)(); }
let map; function finish() { live++; clearInterval(tick); keys = null; body.onclick = null; if (T === 'speed' || T === 'memory') run.took = Math.round((Date.now() - run.t) / 1000); const kept = add(T, run); stage.hidden = true; document.body.classList.remove('busy'); const res = results(), mine = kept ? res[T] : null, box = $('#done'); box.hidden = false;
  if (!mine) { $('#d-big').textContent = ''; $('#d-text').textContent = U.nostore; return; }
  const [big, text] = brief(T, mine.r, U); $('#d-big').textContent = big; $('#d-text').textContent = text; const left = TESTS.filter((t) => !res[t]), n = $('#d-next'); if (left.length) { n.href = C.tests[left[0]].url; n.textContent = fill(U.next, { t: C.tests[left[0]].name }); } n.hidden = !left.length;
  const h = heights(res, 0.12); if (map) map.heights(h); else map = relief($('#d-map'), { ...MAPS.grid, h, sel: TESTS.indexOf(T), dark: true, still: calm }); map.select(TESTS.indexOf(T)); box.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' }); $('#d-h').focus({ preventScroll: true }); }
$('#start').onclick = start; $('#s-quit').onclick = quit; $('#d-again').onclick = start;
