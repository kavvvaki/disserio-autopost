// SPEND IT ALL in the browser: the wallet, the basket and its receipt, milestones, the life simulator and the 60-second spree.
import { ITEMS, MILESTONES } from '../items.mjs';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const cfg = JSON.parse($('#sia-config').textContent); const { loc, L } = cfg; const H = L.home, RC = L.receipt;
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const fill = (s, v) => String(s).replace(/\{(\w+)\}/g, (m, k) => (v[k] != null ? v[k] : m));
const usd = (v) => v.toLocaleString(loc === 'ru' ? 'ru-RU' : 'en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
const BY = new Map(ITEMS.map((i) => [i.slug, i])); const MILLION = 1e6;
const store = { get: (k, d) => { try { return JSON.parse(localStorage.getItem(`sia.${k}`)) ?? d; } catch { return d; } }, set: (k, v) => { try { localStorage.setItem(`sia.${k}`, JSON.stringify(v)); } catch {} } };

// ---------- sound: cash register "ka-ching", synthesised ----------
let ac = null; const audio = () => (ac ||= new (window.AudioContext || window.webkitAudioContext)());
function ching() { try { const a = audio(), t = a.currentTime; [[1568, 0], [2093, 0.06]].forEach(([f, d]) => { const o = a.createOscillator(), g = a.createGain(); o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t + d); g.gain.exponentialRampToValueAtTime(0.25, t + d + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.5); o.connect(g).connect(a.destination); o.start(t + d); o.stop(t + d + 0.55); }); } catch {} }
function buzz() { try { const a = audio(), t = a.currentTime, o = a.createOscillator(), g = a.createGain(); o.type = 'square'; o.frequency.value = 110; g.gain.setValueAtTime(0.12, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.3); o.connect(g).connect(a.destination); o.start(t); o.stop(t + 0.32); } catch {} }
function toast(text, kind = '') { const z = $('[data-toasts]'); const el = document.createElement('div'); el.className = `toast ${kind}`; el.textContent = text; z.append(el); while (z.children.length > 3) z.firstChild.remove(); setTimeout(() => el.classList.add('out'), 2600); setTimeout(() => el.remove(), 3100); }

// ---------- the basket ----------
let cart = store.get('cart', {}); // slug -> qty
const total = (c = cart) => Object.entries(c).reduce((s, [k, q]) => s + (BY.get(k)?.price || 0) * q, 0);
let shown = MILLION - total();
function animateBalance(to) {
  const el = $('[data-balance]'); const bar = $('[data-wallet-bar]'); const from = shown; shown = to; const t0 = performance.now(), d = still ? 1 : 650;
  const step = (t) => { const k = Math.min(1, (t - t0) / d); const v = Math.round(from + (to - from) * (1 - (1 - k) ** 3)); el.textContent = usd(v); bar.style.width = `${(v / MILLION) * 100}%`; if (k < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step); $('[data-wallet]').classList.toggle('low', to < MILLION * 0.1);
}
function renderBasket() {
  const list = $('[data-r-items]'); if (list) {
    const rows = Object.entries(cart).filter(([, q]) => q > 0);
    list.innerHTML = rows.length ? rows.map(([k, q]) => { const i = BY.get(k); return `<li><span>${q > 1 ? `${q} × ` : ''}${esc(i[loc].n)}</span><b>${usd(i.price * q)}</b><button type="button" class="r-x" data-remove="${k}" aria-label="${esc(H.remove)}">×</button></li>`; }).join('') : `<li class="r-empty">${esc(H.empty)}</li>`;
    $('[data-r-total]').textContent = usd(total()); $('[data-r-change]').textContent = usd(MILLION - total());
  }
  $$('[data-qty]').forEach((el) => { const q = cart[el.dataset.qty] || 0; el.hidden = !q; el.textContent = `× ${q}`; });
  animateBalance(MILLION - total());
}
let said = new Set(store.get('said', []));
function milestone() { const left = (MILLION - total()) / MILLION; for (const m of MILESTONES) if (left <= m.left && !said.has(m.left)) { said.add(m.left); store.set('said', [...said]); toast(m[loc], 'gold'); break; } }
function buy(slug, btn) {
  const i = BY.get(slug); if (!i) return;
  if (total() + i.price > MILLION) { toast(MILLION - total() < 1 ? H.broke : H.maxed, 'red'); buzz(); btn?.classList.add('nope'); setTimeout(() => btn?.classList.remove('nope'), 500); return; }
  cart[slug] = (cart[slug] || 0) + 1; store.set('cart', cart); renderBasket(); ching(); toast(i[loc].j); milestone();
  if (btn && !still) { const fly = document.createElement('span'); fly.className = 'fly'; fly.textContent = `−${usd(i.price)}`; const r = btn.getBoundingClientRect(); fly.style.left = `${r.left + r.width / 2}px`; fly.style.top = `${r.top}px`; document.body.append(fly); setTimeout(() => fly.remove(), 1100); }
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-buy]'); if (b) { buy(b.dataset.buy, b); return; }
  const r = e.target.closest('[data-remove]'); if (r) { const k = r.dataset.remove; cart[k] = Math.max(0, (cart[k] || 0) - 1); if (!cart[k]) delete cart[k]; store.set('cart', cart); renderBasket(); }
});
$('[data-reset]')?.addEventListener('click', () => { cart = {}; said = new Set(); store.set('cart', cart); store.set('said', []); renderBasket(); toast(loc === 'ru' ? 'Новый миллион зачислен. Постарайтесь в этот раз.' : 'A fresh million has been deposited. Try harder this time.', 'gold'); });
renderBasket(); $('[data-balance]').textContent = usd(MILLION - total());

// department tabs on the store page
$$('[data-filter]').forEach((b) => b.addEventListener('click', () => { $$('[data-filter]').forEach((x) => x.classList.toggle('on', x === b)); const f = b.dataset.filter; $$('.prods .prod').forEach((li) => { li.hidden = f !== 'all' && li.dataset.cat !== f; }); }));

// ---------- receipts: on screen, as PNG and as a link ----------
const encode = (c) => btoa(Object.entries(c).filter(([, q]) => q > 0).map(([k, q]) => `${k}*${q}`).join(',')).replace(/=+$/, '');
const decode = (s) => { try { return Object.fromEntries(atob(s).split(',').map((x) => x.split('*')).filter(([k, q]) => BY.has(k) && +q > 0).map(([k, q]) => [k, Math.min(999, +q)])); } catch { return {}; } };
const cashier = (c) => RC.cashiers[Object.keys(c).join('').length % RC.cashiers.length];
function receiptHtml(c, no) {
  const rows = Object.entries(c); const tot = total(c);
  return `<p class="r-store">${esc(RC.store)}</p><p class="r-meta">${new Date().toLocaleString(loc)}<br>#${no} · ${esc(fill(RC.cashier, { name: cashier(c) }))}</p><p class="r-line dashed"></p>
<ol class="r-items">${rows.map(([k, q]) => { const i = BY.get(k); return `<li><span>${q > 1 ? `${q} × ` : ''}${esc(i[loc].n)}</span><b>${usd(i.price * q)}</b><small>${esc(i[loc].j)}</small></li>`; }).join('')}</ol>
<p class="r-line dashed"></p><p class="r-total"><span>${esc(RC.total)}</span><b>${usd(tot)}</b></p><p class="r-total small"><span>${esc(RC.change)}</span><b>${usd(MILLION - tot)}</b></p><p class="r-thanks">${esc(RC.thanks)}</p><div class="r-barcode" aria-hidden="true"></div>`;
}
async function receiptPng(c, no) {
  await document.fonts?.ready; const rows = Object.entries(c); const W = 760, lh = 40, H = 520 + rows.length * 86; const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
  g.fillStyle = '#f4f1e8'; g.fillRect(0, 0, W, H); for (let x = 0; x < W; x += 20) { g.fillStyle = '#08201a'; g.beginPath(); g.moveTo(x, H); g.lineTo(x + 10, H - 12); g.lineTo(x + 20, H); g.fill(); }
  g.fillStyle = '#1b1b18'; g.textAlign = 'center'; g.font = '600 30px "JetBrains Mono", monospace'; g.fillText(RC.store, W / 2, 70); g.font = '400 20px "JetBrains Mono", monospace'; g.fillText(`${new Date().toLocaleString(loc)} · #${no}`, W / 2, 106); g.fillText(fill(RC.cashier, { name: cashier(c) }), W / 2, 136);
  g.textAlign = 'left'; let y = 190; const dash = () => { g.fillText('-'.repeat(52), 40, y); y += lh; }; dash();
  for (const [k, q] of rows) { const i = BY.get(k); g.font = '500 22px "JetBrains Mono", monospace'; const name = `${q > 1 ? `${q}x ` : ''}${i[loc].n}`.slice(0, 34); g.fillText(name, 40, y); g.textAlign = 'right'; g.fillText(usd(i.price * q), W - 40, y); g.textAlign = 'left'; y += 30; g.font = 'italic 400 17px "JetBrains Mono", monospace'; g.fillStyle = '#6b665a'; g.fillText(i[loc].j.slice(0, 58), 40, y); g.fillStyle = '#1b1b18'; y += 56; }
  g.font = '400 20px "JetBrains Mono", monospace'; dash(); g.font = '700 30px "JetBrains Mono", monospace'; g.fillText(RC.total, 40, y); g.textAlign = 'right'; g.fillText(usd(total(c)), W - 40, y); y += 44; g.font = '500 24px "JetBrains Mono", monospace'; g.textAlign = 'left'; g.fillText(RC.change, 40, y); g.textAlign = 'right'; g.fillText(usd(MILLION - total(c)), W - 40, y);
  g.textAlign = 'center'; y += 70; g.font = 'italic 400 20px "JetBrains Mono", monospace'; g.fillText(RC.thanks.slice(0, 60), W / 2, y); y += 50; for (let x = 120; x < W - 120; x += 4 + (x * 7) % 5) { g.fillRect(x, y, 1 + (x % 3), 50); } g.font = '400 16px "JetBrains Mono", monospace'; g.fillText(location.host, W / 2, y + 80);
  return new Promise((r) => cv.toBlob(r, 'image/png'));
}
async function shareReceipt(c) { const url = `${location.origin}/${loc}/receipt/#${encode(c)}`; try { if (navigator.share) return await navigator.share({ title: 'Spend It All', text: `${usd(total(c))} / $1,000,000`, url }); } catch { return; } try { await navigator.clipboard.writeText(url); toast(RC.copied, 'gold'); } catch { prompt('', url); } }
const download = (blob, name) => { const u = URL.createObjectURL(blob); const a = Object.assign(document.createElement('a'), { href: u, download: name }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); };
$('[data-checkout]')?.addEventListener('click', () => {
  if (!Object.keys(cart).length) { toast(H.empty); return; }
  const no = String(Math.floor(Math.random() * 1e6)).padStart(6, '0'); const ov = document.createElement('div'); ov.className = 'overlay';
  ov.innerHTML = `<div class="ov-card"><div class="receipt-paper big printing">${receiptHtml(cart, no)}</div><div class="tr-row"><button class="btn gold" type="button" data-ov-dl>${esc(RC.dl)}</button><button class="btn ghost" type="button" data-ov-share>${esc(RC.share)}</button><button class="btn ghost" type="button" data-ov-close>×</button></div></div>`;
  document.body.append(ov); const snap = { ...cart };
  $('[data-ov-dl]', ov).onclick = async () => download(await receiptPng(snap, no), `receipt-${no}.png`); $('[data-ov-share]', ov).onclick = () => shareReceipt(snap); $('[data-ov-close]', ov).onclick = () => ov.remove(); ov.addEventListener('click', (e) => { if (e.target === ov) ov.remove(); });
});
const shared = $('[data-shared]');
if (shared) { const c = decode(location.hash.slice(1)); if (Object.keys(c).length) { const no = String(Object.keys(c).join('').length * 7919 % 1e6).padStart(6, '0'); $('[data-shared-paper]').innerHTML = receiptHtml(c, no); $('[data-r-dl]').onclick = async () => download(await receiptPng(c, no), `receipt-${no}.png`); $('[data-r-share]').onclick = () => shareReceipt(c); } }

// ---------- live on a million ----------
const live = $('[data-live]');
if (live) {
  const V = L.live; const ageIn = $('[data-age]'), ageOut = $('[data-age-out]'); ageIn.addEventListener('input', () => { ageOut.textContent = ageIn.value; });
  let timer = 0;
  $('[data-live-go]', live).addEventListener('click', () => {
    clearInterval(timer); const y = +$('input[name=style]:checked', live).dataset.y; const start = +ageIn.value; let money = MILLION, year = 0; const pts = [[0, MILLION]];
    $('[data-life]', live).hidden = false; const path = $('[data-l-path]', live); const verdict = $('[data-l-verdict]', live); verdict.textContent = '';
    const maxYears = Math.max(10, Math.ceil(MILLION / y) + 2);
    const draw = () => { $('[data-l-year]', live).textContent = year; $('[data-l-age]', live).textContent = start + year; $('[data-l-left]', live).textContent = usd(Math.max(0, money)); path.setAttribute('d', pts.map(([t, m], i) => `${i ? 'L' : 'M'}${(t / maxYears) * 600},${200 - (Math.max(0, m) / MILLION) * 190}`).join(' ')); };
    timer = setInterval(() => {
      year++; money -= y; pts.push([year, money]); draw();
      if (money <= 0 || start + year >= 100) { clearInterval(timer); verdict.textContent = money <= 0 ? `${fill(V.lasts, { y: (MILLION / y).toFixed(1) })} ${fill(V.done, { a: start + year, y: year })}` : V.forever; if (money <= 0) buzz(); else ching(); }
    }, still ? 10 : 140);
  });
}

// ---------- 60-second spree ----------
const sp = $('[data-speed]');
if (sp) {
  const V = L.speed; const clock = $('[data-s-clock]', sp), leftEl = $('[data-s-left]', sp), res = $('[data-s-result]', sp), bestEl = $('[data-s-best]', sp); let left = MILLION, t0 = 0, raf = 0, running = false;
  const best = store.get('best', null); if (best != null) bestEl.textContent = usd(best);
  const end = () => { running = false; cancelAnimationFrame(raf); $$('[data-s-item]', sp).forEach((b) => { b.disabled = true; }); const t = Math.min(60, (performance.now() - t0) / 1000).toFixed(1); res.textContent = left === 0 ? V.perfect : fill(V.result, { spent: usd(MILLION - left), t, left: usd(left) }); const b = store.get('best', null); if (b == null || left < b) { store.set('best', left); bestEl.textContent = usd(left); } $('[data-s-go]', sp).textContent = V.again; left === 0 ? ching() : buzz(); };
  const tick = () => { const t = 60 - (performance.now() - t0) / 1000; clock.textContent = Math.max(0, t).toFixed(1); clock.classList.toggle('hot', t < 10); if (t <= 0) return end(); raf = requestAnimationFrame(tick); };
  $('[data-s-go]', sp).addEventListener('click', () => { left = MILLION; leftEl.textContent = usd(left); res.textContent = ''; $$('[data-s-item]', sp).forEach((b) => { b.disabled = false; b.classList.remove('bought'); }); t0 = performance.now(); running = true; tick(); });
  sp.addEventListener('click', (e) => { const b = e.target.closest('[data-s-item]'); if (!b || !running) return; const p = +b.dataset.p; if (p > left) { b.classList.add('nope'); setTimeout(() => b.classList.remove('nope'), 400); return; } left -= p; leftEl.textContent = usd(left); b.classList.add('bought'); ching(); if (left === 0) end(); });
}
