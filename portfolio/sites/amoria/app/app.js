// Amoria in the browser: the seam between "together" and "apart", the ten-year marriage simulator,
// the love calculator and the "which pro matters most" votes.
import { animate } from 'motion';
const $ = (s, r = document) => r.querySelector(s); const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const cfg = JSON.parse($('#am-config').textContent); const { loc, L } = cfg;
const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const fill = (s, v) => String(s).replace(/\{(\w+)\}/g, (m, k) => (v[k] != null ? v[k] : m));
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem(`am.${k}`)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem(`am.${k}`, JSON.stringify(v)); } catch {} } };

// ---------- the seam: drag between the love letter and the divorce decree ----------
const split = $('[data-split]'); const seam = $('[data-seam]');
if (split && seam) {
  const set = (v) => { split.style.setProperty('--x', `${v}%`); split.dataset.lean = v < 40 ? 'apart' : v > 60 ? 'together' : ''; };
  seam.addEventListener('input', () => set(+seam.value));
  // a small nudge on load shows the seam moves; it stops as soon as the visitor touches it
  if (!still) { let t = 0; const nudge = setInterval(() => { t += 1; const v = 50 + Math.sin(t / 6) * 6; seam.value = v; set(v); if (t > 38) { clearInterval(nudge); seam.value = 50; set(50); } }, 40); seam.addEventListener('pointerdown', () => clearInterval(nudge), { once: true }); }
}

// ---------- ten years together ----------
const G = L.game;
function game(root) {
  let st, year, deck;
  const shuffle = (a) => a.map((x) => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map((x) => x[1]);
  const scales = () => `<div class="g-scales">${['love', 'money', 'calm'].map((k, i) => `<div class="g-scale s-${k}${st[i] < 25 ? ' low' : ''}"><span>${esc(G.stats[k])}</span><i style="--v:${Math.max(0, st[i])}%"></i></div>`).join('')}</div>`;
  const start = () => { st = [60, 60, 60]; year = 0; deck = shuffle(cfg.scenes).slice(0, 10); next(); };
  function next() {
    const dead = st.findIndex((v) => v <= 0);
    if (dead >= 0 || year >= 10) return end(dead);
    const s = deck[year];
    root.innerHTML = `${scales()}<p class="g-year">${esc(fill(G.year, { n: year + 1 }))}</p><p class="g-q">${esc(s.q)}</p><div class="g-answers">${s.a.map((a, i) => `<button type="button" class="g-a" data-a="${i}">${esc(a[0])}</button>`).join('')}</div>`;
    if (!still) animate($('.g-q', root), { opacity: [0, 1], transform: ['translateY(10px)', 'none'] }, { duration: 0.35, ease: [0.22, 1, 0.36, 1] });
    $$('.g-a', root).forEach((b) => b.addEventListener('click', () => {
      const fx = s.a[+b.dataset.a][1]; st = st.map((v, i) => Math.min(100, v + fx[i])); year += 1;
      fx.forEach((d, i) => { if (!d) return; const el = $$('.g-scale', root)[i]; const t = document.createElement('em'); t.className = d > 0 ? 'up' : 'down'; t.textContent = d > 0 ? `+${d}` : d; el.append(t); });
      $$('.g-scale i', root).forEach((el, i) => { el.style.setProperty('--v', `${Math.max(0, st[i])}%`); });
      $$('.g-a', root).forEach((x) => { x.disabled = true; }); b.classList.add('picked');
      setTimeout(next, still ? 0 : 750);
    }));
  }
  function end(dead) {
    const E = cfg.endings; const [l, m, c] = st;
    const k = dead >= 0 ? ['love', 'money', 'calm'][dead] : l >= 75 && c >= 50 ? 'golden' : m >= 80 ? 'rich' : c >= 80 ? 'zen' : 'fine';
    const [h, t] = E[k]; const win = dead < 0;
    const years = dead >= 0 ? year : 10; store.set('best', Math.max(store.get('best', 0), years));
    root.innerHTML = `${scales()}<div class="g-end ${win ? 'win' : 'lose'}"><p class="g-year">${esc(fill(G.lasted, { n: years }))}</p><h3>${esc(h)}</h3><p>${esc(t)}</p><div class="tr-row"><button class="btn rose" type="button" data-g-again>${esc(G.again)}</button><button class="btn ghost" type="button" data-g-share>${esc(G.share)}</button><button class="btn ghost" type="button" data-g-png>${esc(G.png)}</button></div></div>`;
    if (win && !still) hearts(root);
    $('[data-g-again]', root).addEventListener('click', start);
    $('[data-g-share]', root).addEventListener('click', async () => { const url = `${location.origin}/${loc}/game/`; const text = `${h} — ${fill(G.lasted, { n: years })}`; try { if (navigator.share) await navigator.share({ title: 'Amoria', text, url }); else { await navigator.clipboard.writeText(`${text} ${url}`); toast(G.copied); } } catch {} });
    $('[data-g-png]', root).addEventListener('click', () => card(h, t, years));
  }
  root.addEventListener('click', (e) => { if (e.target.closest('[data-g-start]')) start(); });
}
$$('[data-game]').forEach(game);

function hearts(root) {
  const r = root.getBoundingClientRect();
  for (let i = 0; i < 18; i++) { const h = document.createElement('span'); h.className = 'heart-p'; h.textContent = '♥'; h.style.left = `${r.left + r.width / 2}px`; h.style.top = `${r.top + 80}px`; document.body.append(h);
    const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.2, d = 80 + Math.random() * 160; animate(h, { transform: ['translate(-50%,-50%) scale(.4)', `translate(calc(-50% + ${Math.cos(a) * d}px), calc(-50% + ${Math.sin(a) * d}px)) scale(1.2)`], opacity: [1, 0] }, { duration: 1.2 + Math.random() * 0.5, ease: [0.2, 0.8, 0.3, 1] }).then(() => h.remove()); }
}
function card(h, t, years) {
  const W = 1080, H = 1080, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  const grd = g.createLinearGradient(0, 0, W, 0); grd.addColorStop(0, '#3a1420'); grd.addColorStop(1, '#13233a'); g.fillStyle = grd; g.fillRect(0, 0, W, H);
  g.strokeStyle = '#ff6b8b'; g.lineWidth = 10; g.beginPath(); g.arc(470, 260, 90, 0, 7); g.stroke(); g.strokeStyle = '#9cc4ec'; g.beginPath(); g.arc(610, 260, 90, 0, 7); g.stroke();
  g.fillStyle = '#f8e8e0'; g.textAlign = 'center'; g.font = '400 40px Nunito, sans-serif'; g.fillText(fill(G.lasted, { n: years }), W / 2, 460);
  g.font = '400 88px Prata, serif'; g.fillText(h, W / 2, 580);
  g.font = '400 34px Nunito, sans-serif'; const words = t.split(' '); let line = '', y = 680; for (const w of words) { if (g.measureText(`${line}${w} `).width > 880) { g.fillText(line, W / 2, y); line = ''; y += 48; } line += `${w} `; } g.fillText(line, W / 2, y);
  g.fillStyle = '#ff6b8b'; g.font = '400 36px Prata, serif'; g.fillText('amoria.disserio.com', W / 2, 1000);
  c.toBlob((b) => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'amoria-ten-years.png'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); });
}

// ---------- love calculator: deterministic, so the same names always give the same answer ----------
$$('[data-calc]').forEach((f) => f.addEventListener('submit', (e) => {
  e.preventDefault(); const a = f.a.value.trim().toLowerCase(), b = f.b.value.trim().toLowerCase(); if (!a || !b) return;
  const key = [a, b].sort().join('♥'); let h = 7; for (const ch of key) h = (h * 31 + ch.codePointAt(0)) >>> 0; const pct = 12 + (h % 89);
  const out = $('[data-calc-out]', f); const v = L.calc.verdicts[Math.min(4, Math.floor(pct / 20))];
  out.innerHTML = `<b data-pct>0%</b><span>${esc(v)}</span>`; out.classList.add('on');
  const el = $('[data-pct]', out); const t0 = performance.now(); const tick = (t) => { const p = Math.min(1, (t - t0) / (still ? 1 : 1400)); el.textContent = `${Math.round(pct * (1 - (1 - p) ** 3))}%`; if (p < 1) requestAnimationFrame(tick); }; requestAnimationFrame(tick);
}));

// ---------- votes on topic pages: kept per browser, with a seeded crowd so the bars mean something ----------
const votes = $('[data-votes]');
if (votes) {
  const slug = votes.dataset.votes; const mine = store.get(`vote.${slug}`, null);
  const seed = $$('[data-vote]', votes).map((_, i) => { let h = 3; for (const ch of slug + i) h = (h * 33 + ch.charCodeAt(0)) >>> 0; return 20 + Math.round(((h % 100) ** 2) / 18); });
  const show = (pick) => { const tot = seed.reduce((s, v) => s + v, 0) + (pick != null ? 1 : 0); $$('[data-v]', votes).forEach((el, i) => { const n = seed[i] + (pick === i ? 1 : 0); el.style.setProperty('--w', `${(n / tot) * 100 * 3}%`); el.textContent = `${Math.round((n / tot) * 100)}%`; }); votes.classList.add('shown'); };
  if (mine != null) { show(mine); $(`[data-vote="${mine}"]`, votes)?.classList.add('mine'); }
  votes.addEventListener('click', (e) => { const b = e.target.closest('[data-vote]'); if (!b || store.get(`vote.${slug}`, null) != null) return; const i = +b.dataset.vote; store.set(`vote.${slug}`, i); b.classList.add('mine'); show(i); toast(L.topic.voted); });
}
$('[data-share]')?.addEventListener('click', async () => { try { if (navigator.share) await navigator.share({ title: document.title, url: location.href }); else { await navigator.clipboard.writeText(location.href); toast(L.topic.copied); } } catch {} });

function toast(t) { const el = document.createElement('div'); el.className = 'toast'; el.textContent = t; document.body.append(el); setTimeout(() => el.classList.add('out'), 2200); setTimeout(() => el.remove(), 2700); }
