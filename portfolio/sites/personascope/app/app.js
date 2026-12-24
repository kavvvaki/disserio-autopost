// PersonaScope in the browser: one statement at a time, results, the personal map and comparison by link.
// Everything is kept in this browser (localStorage). A comparison link carries only the packed scores.
import { AXES, COLORS, N, score, band, pack, unpack, compare, rosette } from '../engine/axes.mjs';

const CFG = window.PS || {}; const C = CFG.c || {};
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const fill = (s, v) => String(s).replace(/\{(\w+)\}/g, (m, k) => (v[k] != null ? v[k] : m));
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } }, del(k) { try { localStorage.removeItem(k); } catch { /* */ } } };
const myMap = () => store.get('ps.map', {});
const ARROW = '<svg class="arr" viewBox="0 0 20 20" aria-hidden="true"><path d="M3 10h13M11 5l5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const toast = (t) => { let el = $('.toast'); if (!el) { el = document.createElement('div'); el.className = 'toast'; el.setAttribute('role', 'status'); document.body.append(el); } el.textContent = t; el.classList.add('on'); clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('on'), 2200); };
const shareLink = () => `${location.origin}/${CFG.loc}/compare/?m=${pack(myMap())}`;
async function copy(url) { try { if (navigator.share && matchMedia('(pointer:coarse)').matches) { await navigator.share({ url }); return; } await navigator.clipboard.writeText(url); toast(C.copied); } catch { prompt(C.copy, url); } }

// Marks taken tests on every test card.
function cards() { const m = myMap(); $$('.tcard[data-axis]').forEach((c) => { if (m[c.dataset.axis] != null) { c.classList.add('done'); const d = $('.tc-done', c); if (d) d.hidden = false; } }); }

// The home rosette breathes only while it is on screen, and never with reduced motion.
function breathe() { const r = $('.rosette.demo'); if (!r || reduce) return; new IntersectionObserver(([e]) => r.classList.toggle('alive', e.isIntersecting)).observe(r); }

// ---------- test ----------
function quiz() {
  const box = $('[data-quiz]'); if (!box) return; const a = CFG.axis, A = CFG.A, T = CFG.T; const ans = Array(N).fill(0); let i = 0;
  const draw = () => {
    box.innerHTML = `<div class="q-top"><span class="q-step">${esc(fill(C.step, { n: i + 1, total: N }))}</span><div class="q-bar"><i style="width:${(i / N) * 100}%"></i></div></div>
<p class="q-text" id="q${i}">${esc(A.items[i])}</p>
<div class="scale" role="radiogroup" aria-labelledby="q${i}">${C.scale.map((s, k) => `<button type="button" class="sc sc${k + 1}${ans[i] === k + 1 ? ' on' : ''}" data-v="${k + 1}" role="radio" aria-checked="${ans[i] === k + 1}"><i aria-hidden="true"></i><span>${esc(s)}</span></button>`).join('')}</div>
<p class="q-nav">${i ? `<button type="button" class="linkbtn" data-back>${esc(C.back)}</button>` : ''}</p>`;
    $$('.sc', box).forEach((b) => b.addEventListener('click', () => { ans[i] = +b.dataset.v; b.classList.add('on'); setTimeout(() => { if (i < N - 1) { i++; draw(); $('.sc', box)?.focus({ preventScroll: true }); } else finish(); }, reduce ? 0 : 160); }));
    $('[data-back]', box)?.addEventListener('click', () => { i--; draw(); });
  };
  const finish = () => { const s = score(a, ans); const m = myMap(); m[a] = s; store.set('ps.map', m); box.hidden = true; result(s); };
  // The first statement is on screen at once: no extra "start" step.
  const intro = $('.q-intro', box)?.textContent || ''; const restart = () => { ans.fill(0); i = 0; draw(); };
  box.restart = restart; draw(); box.insertAdjacentHTML('afterbegin', `<p class="q-intro">${esc(intro)}</p>`);
  const prev = myMap()[a]; if (prev != null) result(prev, true);
}

function result(s, old = false) {
  const el = $('[data-result]'); if (!el) return; const A = CFG.A, T = CFG.T; const b = band(s); const P = A.profiles[b];
  const head = b === 'mid' ? T.balanced : fill(T.lean, { p: A.poles[b === 'a' ? 0 : 1] });
  const next = CFG.next.find(([x]) => myMap()[x] == null) || CFG.next[0];
  el.hidden = false;
  el.innerHTML = `<p class="r-kicker">${esc(T.result)}</p><h2>${esc(P.name)}</h2>
<div class="r-scale" style="--x:${s}%"><span>${esc(A.poles[0])}</span><div class="r-track"><i class="r-dot"></i></div><span>${esc(A.poles[1])}</span></div>
<p class="r-head">${esc(head)} · ${s}/100</p><p class="lead">${esc(P.summary)}</p>
<div class="pgrid"><div><h3>${esc(T.strengths)}</h3><ul>${P.strengths.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div><div><h3>${esc(T.watch)}</h3><ul>${P.watch.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div><div><h3>${esc(T.tips)}</h3><ul>${P.tips.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div></div>
<p class="r-act"><a class="btn ink" href="${next[1]}">${esc(T.nextTest)}${ARROW}</a><a class="btn line" href="${CFG.urls.map}">${esc(T.toMap)}</a><button type="button" class="btn line" data-cmp>${esc(T.compareCta)}</button><button type="button" class="linkbtn" data-again>${esc(C.again)}</button></p>
<p class="hint">${esc(T.saved)} · ${esc(C.honest)}</p>`;
  // Invited by a friend: go back to their comparison; otherwise share your own link.
  $('[data-cmp]', el).addEventListener('click', () => { const f = store.get('ps.friend', null); if (f) location.href = `${CFG.urls.compare}?m=${f}`; else copy(shareLink()); });
  $('[data-again]', el).addEventListener('click', () => { el.hidden = true; const q = $('[data-quiz]'); q.hidden = false; q.restart?.(); q.scrollIntoView({ block: 'start', behavior: reduce ? 'auto' : 'smooth' }); });
  if (!old) el.scrollIntoView({ block: 'start', behavior: reduce ? 'auto' : 'smooth' });
  cards();
}

// ---------- map ----------
function mapView() {
  const fig = $('[data-map]'); if (!fig) return; const m = myMap(); const X = CFG.axes; const M = CFG.M;
  fig.innerHTML = rosette(m, { size: 420, label: M.h1 });
  const n = AXES.filter((a) => m[a] != null).length;
  $('[data-count]').textContent = n ? fill(M.taken, { n, total: AXES.length }) : M.empty;
  $$('[data-list] li').forEach((li, i) => { const a = AXES[i]; if (m[a] == null) return; const b = band(m[a]); $('span', li).textContent = `${X[a].p[b]} · ${m[a]}/100`; li.classList.add('done'); });
  const share = $('[data-share]'); share.disabled = !n; share.addEventListener('click', () => copy(shareLink()));
  $('[data-png]').disabled = !n; $('[data-png]').addEventListener('click', () => png(m));
  $('[data-clear]').addEventListener('click', () => { store.del('ps.map'); toast(M.cleared); setTimeout(() => location.reload(), 600); });
}

// The map as a picture to share: the rosette, the axis names and the site name, drawn on a canvas.
async function png(m) {
  const X = CFG.axes; const W = 1080, H = 1350; const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
  g.fillStyle = '#F4F5F9'; g.fillRect(0, 0, W, H);
  const svg = rosette(m, { size: 900 }).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="900" height="900" ').replace('var(--ink, #15172E)', '#15172E');
  const img = new Image(); img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`; await img.decode();
  g.drawImage(img, 90, 90, 900, 900);
  await document.fonts.ready; g.textBaseline = 'top';
  AXES.forEach((a, i) => { const col = i % 2, row = Math.floor(i / 2); const x = 90 + col * 470, y = 1030 + row * 62; g.fillStyle = COLORS[a]; g.beginPath(); g.arc(x + 12, y + 14, 12, 0, 7); g.fill(); g.fillStyle = '#15172E'; g.font = '600 30px Manrope, system-ui, sans-serif'; const v = m[a]; g.fillText(`${X[a].name}${v != null ? ` · ${X[a].p[band(v)]}` : ''}`.slice(0, 34), x + 38, y); });
  g.font = '700 34px Unbounded, system-ui, sans-serif'; g.fillStyle = '#15172E'; g.fillText('PersonaScope', 90, 40);
  const a = document.createElement('a'); a.download = 'personascope-map.png'; a.href = cv.toDataURL('image/png'); a.click();
}

// ---------- compare ----------
function compareView() {
  const box = $('[data-compare]'); if (!box) return; const X = CFG.axes, K = CFG.C;
  const them = unpack(new URLSearchParams(location.search).get('m')); const me = myMap();
  const hasThem = Object.keys(them).length, hasMe = Object.keys(me).length;
  if (!hasThem) { if (hasMe) { box.hidden = false; box.innerHTML = `<p class="cmp-share"><button type="button" class="btn ink" data-share>${esc(CFG.M.share)}</button></p><p class="hint">${esc(CFG.M.shareLead)}</p>`; $('[data-share]', box).addEventListener('click', () => copy(shareLink())); } return; }
  box.hidden = false; const st = $('.steps'); if (st) st.hidden = true; const cs = $('.cmp-start'); if (cs && hasMe) cs.hidden = true;
  const rows = compare(me, them).map((r) => { const x = X[r.axis]; return `<div class="crow" style="--c:${x.color}"><div class="crow-h"><b>${esc(x.name)}</b>${r.kind ? `<span class="tag ${r.kind}">${esc(K[r.kind])}</span>` : ''}</div>
<div class="r-scale two"><span>${esc(x.poles[0])}</span><div class="r-track">${r.x != null ? `<i class="r-dot me" style="--x:${r.x}%" title="${esc(K.you)}"></i>` : ''}${r.y != null ? `<i class="r-dot them" style="--x:${r.y}%" title="${esc(K.them)}"></i>` : ''}</div><span>${esc(x.poles[1])}</span></div>
<p>${r.kind ? esc(x.cmp[r.kind]) : `${esc(K.needBoth)} <a href="${CFG.urls.tests[r.axis]}">${esc(K.start)}</a>`}</p></div>`; }).join('');
  box.innerHTML = `${hasMe ? '' : `<p class="invite">${esc(K.invite)}</p>`}
<div class="cmp-maps"><figure>${rosette(me, { size: 300, label: K.you })}<figcaption>${esc(K.you)}</figcaption></figure><figure>${rosette(them, { size: 300, label: K.them })}<figcaption>${esc(K.them)}</figcaption></figure></div>
<p class="cmp-legend"><span class="me">${esc(K.you)}</span><span class="them">${esc(K.them)}</span></p>
<div class="crows">${rows}</div>${hasMe ? `<p class="cmp-share"><button type="button" class="btn line" data-share>${esc(CFG.M.share)}</button></p>` : ''}`;
  $('[data-share]', box)?.addEventListener('click', () => copy(shareLink()));
  if (!hasMe) store.set('ps.friend', pack(them));
}

(() => {
  document.documentElement.classList.add('js');
  document.addEventListener('click', (e) => { $$('details.lang[open],details.burger[open]').forEach((d) => { if (!d.contains(e.target)) d.removeAttribute('open'); }); });
  cards(); breathe(); quiz(); mapView(); compareView();
})();
