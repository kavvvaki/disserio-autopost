// Normal Life Office in the browser: the ticket kiosk, forms, stamped decisions, appeals, certificates, the queue
// and hold music. Nothing typed here leaves the browser except through a link the visitor chooses to share.

import { initTheme } from '../../../tools/theme.mjs';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const cfg = JSON.parse($('#nlo-config').textContent); const { loc, L } = cfg; const D = L.doc;
// this page's language pack (render.mjs pack()): the client never downloads other languages
const P = cfg.D; const { APPS, DEPTS, CERTS, TEST, LEVELS, MAZE } = P;
const REASONS = { [loc]: P.reasons }, CLAUSES = { [loc]: P.clauses }, NEXT = { [loc]: P.next }, APPEAL_LEVELS = { [loc]: P.appeal }, STEPS = { [loc]: P.steps };
const XS = { [loc]: P.x, en: P.x }; const XL0 = P.x;
initTheme('nlo.theme', { dark: '#0c1f19', light: '#f1f5ec' });
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const tr = (o) => (o && (o[loc] ?? o.en ?? Object.values(o)[0])) || '';
const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const fill = (s, v) => String(s).replace(/\{(\w+)\}/g, (m, k) => (v[k] != null ? v[k] : m));
const store = { get: (k, d) => { try { return JSON.parse(localStorage.getItem(`nlo.${k}`)) ?? d; } catch { return d; } }, set: (k, v) => { try { localStorage.setItem(`nlo.${k}`, JSON.stringify(v)); } catch {} } };
const APP = new Map(APPS.map((a) => [a.slug, a])); const DEPT = new Map(DEPTS.map((d) => [d.slug, d])); const CERT = new Map(CERTS.map((c) => [c.slug, c]));
// Seeded randomness: a reference number always gives the same decision, so shared links show what the visitor saw.
const hash = (s) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
const rng = (seed) => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t ^= t + Math.imul(t ^ (t >>> 7), 61 | t); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const pick = (r, list) => list[Math.floor(r() * list.length)];
const fmtDate = (d) => d.toLocaleDateString(loc, { day: 'numeric', month: 'long', year: 'numeric' });
const pad = (n, w) => String(n).padStart(w, '0');

// ---------- sound: a tiny synth, nothing downloaded ----------
let ac = null; const audio = () => (ac ||= new (window.AudioContext || window.webkitAudioContext)());
function thud() { try { const a = audio(), t = a.currentTime, o = a.createOscillator(), g = a.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(40, t + 0.18); g.gain.setValueAtTime(0.6, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.25); o.connect(g).connect(a.destination); o.start(t); o.stop(t + 0.26); } catch {} }
function printer() { try { const a = audio(), t = a.currentTime, n = a.createBufferSource(), b = a.createBuffer(1, a.sampleRate * 0.5, a.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (0.5 + 0.5 * Math.sin(i / 90)) * 0.12; n.buffer = b; const f = a.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 2400; n.connect(f).connect(a.destination); n.start(t); } catch {} }
// Hold music: an endless, slightly out-of-tune bossa loop. Original melody.
let music = null;
function toggleMusic(btn) {
  if (music) { music.stop(); music = null; btn.setAttribute('aria-pressed', 'false'); btn.title = L.music[0]; return; }
  const a = audio(); const out = a.createGain(); out.gain.value = 0.07; out.connect(a.destination);
  const notes = [0, 4, 7, 11, 9, 7, 4, 2, 0, 4, 7, 12, 11, 7, 9, 5]; const bass = [0, 0, -3, -3, -7, -7, -5, -5]; let step = 0, alive = true;
  const tone = (semi, t, len, type, vol) => { const o = a.createOscillator(), g = a.createGain(); o.type = type; o.frequency.value = 261.6 * 2 ** (semi / 12) * (1 + (Math.random() - 0.5) * 0.004); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.02); g.gain.exponentialRampToValueAtTime(0.001, t + len); o.connect(g).connect(out); o.start(t); o.stop(t + len + 0.05); };
  const tick = () => { if (!alive) return; const t = a.currentTime + 0.05; tone(notes[step % 16], t, 0.32, 'triangle', 0.9); if (step % 2 === 0) tone(bass[(step / 2) % 8] - 12, t, 0.5, 'sine', 1); step++; music.timer = setTimeout(tick, 280); };
  music = { stop: () => { alive = false; clearTimeout(music?.timer); out.disconnect(); } }; tick();
  btn.setAttribute('aria-pressed', 'true'); btn.title = L.music[1];
}
$('[data-music]')?.addEventListener('click', (e) => toggleMusic(e.currentTarget));

// ---------- the kiosk on the home page and the board in the queue ----------
const servingEls = $$('[data-serving]');
let serving = store.get('serving', 3);
const showServing = () => servingEls.forEach((el) => { el.textContent = `A-${pad(serving, 4)}`; el.classList.remove('flipping'); void el.offsetWidth; el.classList.add('flipping'); });
if (servingEls.length) { showServing(); setInterval(() => { const r = Math.random(); serving = Math.max(1, serving + (r < 0.6 ? 1 : r < 0.85 ? 0 : -1)); store.set('serving', serving); showServing(); }, 6500); }
const waitEl = $('[data-wait]');
if (waitEl) { let s = 14 * 365 * 86400 + 3 * 86400 + 27 * 3600; const draw = () => { const y = Math.floor(s / 31536000), d = Math.floor((s % 31536000) / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60), x = s % 60; waitEl.textContent = `\u2068${y}${XL0.u.y}\u2069 \u2068${pad(d, 3)}${XL0.u.d}\u2069 ${pad(h, 2)}:${pad(m, 2)}:${pad(x, 2)}`; }; draw(); setInterval(() => { s += 1 + Math.floor(Math.random() * 3); draw(); }, 1000); }
$('[data-take]')?.addEventListener('click', () => {
  const t = $('[data-ticket]'); const no = `B-${pad(40000 + Math.floor(Math.random() * 59999), 5)}`; store.set('ticket', no);
  $('[data-ticket-no]').textContent = no; t.hidden = false; t.classList.remove('printing'); void t.offsetWidth; t.classList.add('printing'); printer();
});

// ---------- forms → decision ----------
// g: answers from the application wizard. Every document enclosed → rejected as suspicious (reason 8);
// waiting since birth → postponed. Same reference + same answers always give the same decision.
function decide(app, ref, g) {
  const r = rng(hash(ref)); const roll = r();
  let kind = app.slug === 'monday-cancellation' ? 'rejected' : roll < 0.86 ? 'rejected' : roll < 0.97 ? 'pending' : 'approved';
  const v = { kind, year: 2041 + Math.floor(r() * 59), reason: pick(r, REASONS[loc]), clause: pick(r, CLAUSES[loc]), next: pick(r, NEXT[loc]), officer: pick(r, D.officers) };
  if (g && g.d === 'all') { v.kind = 'rejected'; v.reason = REASONS[loc][7] || v.reason; } else if (g && g.w === 3) v.kind = 'pending';
  return v;
}
// anonymous counters for the Global Normality Index (no name, no cookie); silent if offline
const ping = (path, body) => { try { fetch(path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body), keepalive: true }).catch(() => {}); } catch {} };
const verdictText = (v) => (v.kind === 'rejected' ? D.rejected : v.kind === 'pending' ? fill(D.pending, { y: v.year }) : D.approved);
const newRef = (form) => `NLO-${new Date().getFullYear()}-${form.replace('-', '')}-${pad(Math.floor(Math.random() * 1e6), 6)}`;
const sealSvg = (size = 150) => `<svg class="doc-seal" viewBox="0 0 120 120" width="${size}" height="${size}" aria-hidden="true"><defs><path id="dsp" d="M60 60m-43 0a43 43 0 1 1 86 0a43 43 0 1 1-86 0"/></defs><circle cx="60" cy="60" r="56" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="60" cy="60" r="31" fill="none" stroke="currentColor" stroke-width="2.5"/><text font-family="Sora,Manrope,sans-serif" font-size="11.5" font-weight="600" letter-spacing="1" fill="currentColor"><textPath href="#dsp" textLength="268" lengthAdjust="spacingAndGlyphs">${esc(D.stampText)} ★ ${esc(D.stampText)} ★</textPath></text><path d="M60 41l5.6 11.4 12.6 1.8-9.1 8.9 2.1 12.5L60 69.7l-11.2 5.9 2.1-12.5-9.1-8.9 12.6-1.8z" fill="currentColor"/></svg>`;
// A barcode made from the reference number: decorative, but every document gets its own.
const barcode = (ref) => { const r = rng(hash(ref)); let x = 0, bars = ''; while (x < 200) { const w = 1 + Math.floor(r() * 3); if (r() > 0.4) bars += `<rect x="${x}" y="0" width="${w}" height="34"/>`; x += w + 1; } return `<svg class="barcode" viewBox="0 0 200 34" width="200" height="34" aria-hidden="true" fill="currentColor">${bars}</svg>`; };

function docHtml(s) {
  const app = APP.get(s.a); const dept = DEPT.get(app.dept); const v = decide(app, s.r, s.g);
  const appeals = (s.p || 0) > 0 ? `<section class="doc-appeals">${Array.from({ length: s.p }, (_, i) => { const rr = rng(hash(`${s.r}#${i}`)); return `<p><b>${esc(fill(D.appealed, { level: APPEAL_LEVELS[loc][Math.min(i, APPEAL_LEVELS[loc].length - 1)] }))}</b><br>${esc(fill(D.appealResult, { reason: pick(rr, REASONS[loc]) }))}</p>`; }).join('')}</section>` : '';
  return `<article class="paper doc doc-${v.kind}" data-doc>
<header class="doc-head"><div>${sealSvg(64)}</div><div><p class="paper-kicker">${esc(tr(dept.t))}</p><h2>${esc(D.heading)}</h2></div><div class="doc-ref"><small>${esc(D.ref)}</small><b>${esc(s.r)}</b><small>${esc(D.date)}</small><b>${esc(fmtDate(new Date(s.d || Date.now())))}</b></div></header>
<dl class="doc-grid"><div><dt>${esc(D.applicant)}</dt><dd>${esc(s.n)}</dd></div><div><dt>${esc(D.request)}</dt><dd>${esc(tr(app.t))} (${app.form})</dd></div></dl>
<p class="doc-lead">${esc(D.rejectedLead)}</p>
<p class="verdict">${esc(verdictText(v))}</p>
${v.kind === 'approved' ? `<img class="miracle" src="/img/approved.webp" alt="" width="896" height="896" onerror="this.classList.add('img-off')"><p class="doc-note">${esc(L.fx?.approvedRare || D.approvedNote)}</p>` : v.kind === 'pending' ? `<p class="doc-note">${esc(D.pendingNote)}</p>` : ''}
<dl class="doc-list"><div><dt>${esc(D.reason)}</dt><dd>${esc(v.reason.charAt(0).toUpperCase() + v.reason.slice(1))}.</dd></div><div><dt>${esc(D.basis)}</dt><dd>${esc(v.clause)}</dd></div><div><dt>${esc(D.next)}</dt><dd>${esc(v.next)}</dd></div></dl>
${appeals}
<footer class="doc-foot"><div><small>${esc(D.officer)}</small><b>${esc(v.officer)}</b><svg class="signature" viewBox="0 0 220 60" width="180" height="50" aria-hidden="true"><path d="M5 40c18-28 30-30 26-6-3 18 12-30 24-22 9 6-8 26 4 22s20-30 30-24c8 5-6 22 6 20 14-3 18-22 32-18 10 3-2 18 10 16s22-12 40-10 30 6 38 0" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg><small>${esc(D.sign)}</small></div>${barcode(s.r)}</footer>
<div class="stamp stamp-${v.kind}" aria-hidden="true"><span>${esc(verdictText(v))}</span>${sealSvg(0).replace('width="0" height="0"', '')}</div>
</article>`;
}
const shareUrl = (s) => `${location.origin}/${loc}/decision/#${btoa(unescape(encodeURIComponent(JSON.stringify(s))))}`;
async function shareLink(url, title) { try { if (navigator.share) { await navigator.share({ title, url }); return; } } catch { return; } try { await navigator.clipboard.writeText(url); toast(L.form.copied); } catch { prompt('', url); } }
function toast(t) { const el = document.createElement('div'); el.className = 'toast'; el.textContent = t; document.body.append(el); setTimeout(() => el.remove(), 2200); }

// ---------- documents as pictures ----------
// The page's own fonts, any script: words are split by Intl.Segmenter (Chinese, Japanese and Thai have no spaces), Arabic, Hebrew
// and Persian run from the right, long verdicts shrink to fit and the sheet grows when the text needs it.
const cssv = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim() || 'sans-serif';
const RTL = document.documentElement.dir === 'rtl';
const words = (t) => { try { return [...new Intl.Segmenter(loc, { granularity: 'word' }).segment(t)].map((x) => x.segment); } catch { return t.split(/(?<= )/); } };
const START = /^[,.;:!?…%)\]»”’、。，；：！？）」』ー۔؟،।]+$/;
function lines(g, text, max) { const out = []; let line = ''; for (const w of words(String(text))) { if (line && g.measureText(line + w).width > max && w.trim() && !START.test(w)) { out.push(line.trim()); line = w; } else line += w; } if (line.trim()) out.push(line.trim()); return out; }
const fitFont = (g, text, max, size, css) => { let n = size; do { g.font = css(n); n -= 2; } while (n > 10 && g.measureText(text).width > max); };
async function ready(text) { const fams = [cssv('--sign'), cssv('--sans'), cssv('--mono')]; await Promise.all(fams.flatMap((f) => ['400', '700'].map((w) => document.fonts?.load(`${w} 40px ${f}`, text).catch(() => {})))); return { sign: fams[0], sans: fams[1], mono: fams[2] }; }
const toBlob = (c) => new Promise((res) => c.toBlob(res, 'image/png'));
async function docPng(s) {
  const app = APP.get(s.a), dept = DEPT.get(app.dept), v = decide(app, s.r, s.g), title = D.heading, verdict = verdictText(v), red = v.kind === 'approved' ? '#1f6b3a' : v.kind === 'pending' ? '#a4531a' : '#c4232c';
  const F = await ready(`${tr(dept.t)}${title}${s.n}${v.reason}${verdict}`), W = 1240, M = 120, IN = W - 2 * M, x = RTL ? W - M : M, cap = (t) => (RTL ? t : t.toLocaleUpperCase(loc));
  const draw = (g, H) => {
    g.direction = RTL ? 'rtl' : 'ltr'; g.textAlign = 'start'; g.fillStyle = '#f6f3e8'; g.fillRect(0, 0, W, H);
    const r = rng(hash(s.r)); for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(60,80,60,${r() * 0.05})`; g.fillRect(r() * W, r() * H, 2, 2); }
    g.strokeStyle = '#1d4a38'; g.lineWidth = 4; g.strokeRect(60, 60, W - 120, H - 120); g.lineWidth = 1; g.strokeRect(74, 74, W - 148, H - 148);
    const para = (t, y, lh, max = IN) => { for (const l of lines(g, t, max)) { g.fillText(l, x, y); y += lh; } return y; };
    g.fillStyle = '#1d4a38'; g.font = `600 28px ${F.sign}`; let y = para(cap(tr(dept.t)), 165, 38); fitFont(g, title, IN, 72, (n) => `700 ${n}px ${F.sign}`); y = para(title, y + 52, 80) - 22;
    g.font = `500 25px ${F.mono}`; g.fillText(`${D.ref}: \u2066${s.r}\u2069`, x, y + 14); g.fillText(`${D.date}: ${fmtDate(new Date(s.d || Date.now()))}`, x, y + 52); y += 124;
    const row = (k, val) => { g.font = `600 22px ${F.sign}`; g.fillStyle = '#5b6a5e'; y = para(cap(k), y, 30) + 10; g.font = `500 31px ${F.sans}`; g.fillStyle = '#15241d'; y = para(val, y, 43) + 20; };
    row(D.applicant, s.n); row(D.request, `${tr(app.t)} (\u2066${app.form}\u2069)`); g.font = `400 29px ${F.sans}`; y = para(D.rejectedLead, y + 4, 41);
    fitFont(g, verdict, IN, 92, (n) => `800 ${n}px ${F.sign}`); g.fillStyle = red; g.fillText(verdict, x, y + 74); y += 140;
    row(D.reason, `${v.reason.charAt(0).toUpperCase()}${v.reason.slice(1)}.`); row(D.basis, v.clause); row(D.next, v.next);
    if (v.kind !== 'rejected') { g.font = `400 24px ${F.sans}`; g.fillStyle = '#5b6a5e'; y = para(v.kind === 'approved' ? D.approvedNote : D.pendingNote, y, 34) + 12; }
    for (let i = Math.max(0, (s.p || 0) - 3); i < (s.p || 0); i++) { const rr = rng(hash(`${s.r}#${i}`)); g.font = `700 23px ${F.sans}`; g.fillStyle = '#c4232c'; y = para(fill(D.appealed, { level: APPEAL_LEVELS[loc][Math.min(i, APPEAL_LEVELS[loc].length - 1)] }), y + 6, 32); g.font = `400 24px ${F.sans}`; g.fillStyle = '#15241d'; y = para(fill(D.appealResult, { reason: pick(rr, REASONS[loc]) }), y, 33) + 10; }
    const end = y; if (!H) return end;
    const fx = RTL ? W - M : M, dir = RTL ? -1 : 1; y = H - 270; g.font = `600 22px ${F.sign}`; g.fillStyle = '#5b6a5e'; g.fillText(cap(D.officer), x, y); g.font = `500 31px ${F.sans}`; g.fillStyle = '#15241d'; para(v.officer, y + 44, 38, 620);
    g.strokeStyle = '#1d4a38'; g.lineWidth = 3; g.beginPath(); g.moveTo(fx, H - 140); for (let i = 0; i < 18; i++) g.quadraticCurveTo(fx + dir * (20 + i * 22), H - 180 + (i % 2) * 60, fx + dir * (30 + i * 22), H - 140 - (i % 3) * 12); g.stroke();
    g.save(); g.translate(RTL ? 300 : W - 300, H - 290); g.rotate(-0.2); g.globalAlpha = 0.82; g.strokeStyle = g.fillStyle = red; g.lineWidth = 9; g.beginPath(); g.arc(0, 0, 165, 0, 7); g.stroke(); g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 138, 0, 7); g.stroke(); g.textAlign = 'center';
    fitFont(g, verdict, 262, 48, (n) => `800 ${n}px ${F.sign}`); g.fillText(verdict, 0, 14); g.lineWidth = 3; g.beginPath(); g.moveTo(-120, -44); g.lineTo(120, -44); g.moveTo(-120, 40); g.lineTo(120, 40); g.stroke(); fitFont(g, D.stampText, 176, 22, (n) => `600 ${n}px ${F.sign}`); g.fillText(D.stampText, 0, -62); g.font = `500 24px ${F.mono}`; g.fillText(s.r.slice(-6), 0, 78); g.restore();
    g.font = `400 20px ${F.sans}`; g.fillStyle = '#6b776d'; g.textAlign = 'center'; g.fillText(location.host, W / 2, H - 86); return end;
  };
  const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = W; c.height = 10; const H = Math.max(1754, Math.ceil(draw(g, 0) + 520)); c.height = H; draw(g, H); return toBlob(c);
}
async function certPng(c, cur) {
  const title = tr(c.t), F = await ready(`${title}${cur.n}${tr(c.b)}`), W = 1754, H = 1240, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d'); g.direction = RTL ? 'rtl' : 'ltr';
  g.fillStyle = '#fbf6e2'; g.fillRect(0, 0, W, H); g.strokeStyle = '#a8893a'; g.lineWidth = 14; g.strokeRect(50, 50, W - 100, H - 100); g.lineWidth = 3; g.strokeRect(84, 84, W - 168, H - 168); g.textAlign = 'center';
  const mid = (t, y, lh, max) => { for (const l of lines(g, t, max)) { g.fillText(l, W / 2, y); y += lh; } return y; };
  g.fillStyle = '#1d4a38'; g.font = `600 32px ${F.sign}`; g.fillText(D.stampText, W / 2, 200); g.font = `700 68px ${F.sign}`; let y = mid(title, 320, 84, W - 320) + 24;
  g.font = `400 32px ${F.sans}`; g.fillStyle = '#334'; g.fillText(L.cert.certifies, W / 2, y); y += 104; g.fillStyle = '#15241d'; fitFont(g, cur.n, W - 360, 84, (n) => `800 ${n}px ${F.sign}`); g.fillText(cur.n, W / 2, y); y += 76; g.font = `400 31px ${F.sans}`; g.fillStyle = '#334'; mid(tr(c.b), y, 45, W - 460);
  g.save(); g.translate(RTL ? 330 : W - 330, H - 270); g.rotate(-0.18); g.strokeStyle = g.fillStyle = '#1f6b3a'; g.globalAlpha = 0.85; g.lineWidth = 9; g.beginPath(); g.arc(0, 0, 130, 0, 7); g.stroke(); fitFont(g, L.cert.granted, 220, 48, (n) => `800 ${n}px ${F.sign}`); g.fillText(L.cert.granted, 0, 16); g.restore();
  g.font = `500 25px ${F.mono}`; g.fillStyle = '#556'; g.textAlign = 'start'; const x = RTL ? W - 150 : 150; g.fillText(`\u2066${cur.r}\u2069`, x, H - 150); g.fillText(fmtDate(new Date()), x, H - 112); return toBlob(cv);
}
async function download(blob, name) { const u = URL.createObjectURL(blob); const a = Object.assign(document.createElement('a'), { href: u, download: name }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); }

function showDecision(box, s, animate) {
  box.hidden = false; box.innerHTML = `${docHtml(s)}<div class="doc-actions"><button class="btn" type="button" data-dl>${esc(L.form.download)}</button><button class="btn ghost" type="button" data-share>${esc(L.form.share)}</button><button class="btn ghost" type="button" data-appeal>${esc(L.form.appeal)}</button></div>`;
  const [dl, sh, ap] = [$('[data-dl]', box), $('[data-share]', box), $('[data-appeal]', box)];
  dl.onclick = async () => download(await docPng(s), `${s.r}.png`);
  sh.onclick = () => shareLink(shareUrl(s), D.heading);
  ap.onclick = () => { s.p = (s.p || 0) + 1; showDecision(box, s, true); $('.doc-appeals p:last-child', box)?.scrollIntoView({ block: 'center', behavior: still ? 'auto' : 'smooth' }); };
  if (animate && !still) { const st = $('.stamp', box); st.classList.add('slam'); setTimeout(() => { thud(); box.querySelector('.doc').classList.add('shake'); }, 380); }
}

const deskEl = $('[data-app]');
if (deskEl) {
  const app = APP.get(deskEl.dataset.app); const form = $('[data-form-el]'); const result = $('[data-result]', deskEl);
  const why = $('textarea[name=why]', form), counter = $('[data-counter]');
  why.addEventListener('input', () => { counter.textContent = fill(L.form.fLeft, { n: Math.min(3, why.value.length) }); });
  form.addEventListener('submit', async (e) => {
    e.preventDefault(); const name = form.name.value.trim(); const err = $('[data-err]', form);
    if (!name) { err.hidden = false; form.name.focus(); return; } err.hidden = true;
    const s = { a: app.slug, n: name, r: newRef(app.form), d: Date.now() };
    // the "processing" overlay: steps, a progress bar that goes backwards once, then the stamp
    const ov = document.createElement('div'); ov.className = 'processing'; ov.innerHTML = `<div class="proc-card"><img class="proc-ph" src="/img/clerk.webp" alt="" width="896" height="896" onerror="this.classList.add('img-off')"><p class="proc-title">${esc(L.form.processing)}</p><p class="proc-step" data-step></p><div class="proc-bar"><i data-bar></i></div><p class="proc-ref">${esc(s.r)}</p></div>`; document.body.append(ov);
    const stepEl = $('[data-step]', ov), bar = $('[data-bar]', ov); const seq = STEPS[loc]; const pct = [8, 19, 4, 46, 71, 63, 99];
    for (let i = 0; i < seq.length; i++) { stepEl.textContent = seq[i]; bar.style.width = `${pct[i]}%`; await new Promise((r) => setTimeout(r, still ? 120 : 650 + Math.random() * 450)); }
    ov.remove(); form.hidden = true; showDecision(result, s, true); result.scrollIntoView({ block: 'start', behavior: still ? 'auto' : 'smooth' });
    const again = document.createElement('button'); again.className = 'btn ghost'; again.type = 'button'; again.textContent = L.form.again; again.onclick = () => { result.hidden = true; form.hidden = false; form.scrollIntoView({ block: 'start' }); }; $('.doc-actions', result).append(again);
    const n = store.get('filed', 0) + 1; store.set('filed', n); ping('/api/file', { form: app.slug });
    try { const v = decide(app, s.r); keep({ k: 'decision', id: s.r, t: tr(app.t), v: verdictText(v), d: s.d, u: shareUrl(s) }); } catch {}
  });
}
const shared = $('[data-shared]');
if (shared && location.hash.length > 2) { try { const s = JSON.parse(decodeURIComponent(escape(atob(location.hash.slice(1))))); if (APP.has(s.a) && s.r && s.n) { if (s.g && typeof s.g !== 'object') delete s.g; } if (APP.has(s.a) && s.r && s.n) showDecision($('[data-result]', shared), s, true); } catch {} }

// ---------- certificates ----------
const certDesk = $('[data-cert]');
if (certDesk) {
  const c = CERT.get(certDesk.dataset.cert); const f = $('[data-cert-form]'); const doc = $('[data-cert-doc]');
  const setName = (name, ref) => { $('[data-cert-name]').textContent = name; $('[data-cert-ref]').textContent = ref; $('[data-cert-date]').textContent = fmtDate(new Date()); $('[data-cert-actions]').hidden = false; doc.classList.remove('granted'); void doc.offsetWidth; doc.classList.add('granted'); if (!still) setTimeout(thud, 300); };
  let cur = null;
  const pre = new URLSearchParams(location.hash.slice(1)).get('n'); if (pre) { f.name.value = pre; cur = { n: pre, r: new URLSearchParams(location.hash.slice(1)).get('r') || `NLO-C-${pad(hash(pre) % 1e6, 6)}` }; setName(cur.n, cur.r); }
  f.addEventListener('submit', (e) => { e.preventDefault(); const n = f.name.value.trim(); if (!n) return; cur = { n, r: `NLO-C-${pad(Math.floor(Math.random() * 1e6), 6)}` }; setName(n, cur.r); });
  $('[data-cert-share]').onclick = () => cur && shareLink(`${location.origin}${location.pathname}#n=${encodeURIComponent(cur.n)}&r=${cur.r}`, tr(c.t));
  $('[data-cert-dl]').onclick = async () => cur && download(await certPng(c, cur), `${c.slug}.png`);
}

// ---------- the queue ----------
// the ticket's stages: it moves forward when the queue moves, and gets sent back when something goes wrong
const stEl = $('[data-stages]'); let stage = Math.min(store.get('stage', 0), 5);
const drawStages = (back) => { if (!stEl) return; $$('li', stEl).forEach((li, k) => { li.classList.toggle('on', k === stage); li.classList.toggle('done', k < stage); }); if (back) toast((XL0.stage || {}).back || ''); };
function stageStep(ev) { if (!stEl) return; const prev = stage; if (ev === 6 && stage < 4) stage++; else if ((ev === 3 || ev === 5) && stage > 0) stage = stage - 1; store.set('stage', stage); drawStages(stage < prev); }
drawStages();
const q = $('[data-queue]');
if (q) {
  const tk = store.get('ticket', `B-${pad(48291, 5)}`); $('[data-q-ticket]').textContent = tk;
  let ahead = store.get('ahead', 48288); const aheadEl = $('[data-q-ahead]'), estEl = $('[data-q-est]'), log = $('[data-q-log]');
  const draw = () => { aheadEl.textContent = ahead.toLocaleString(loc); const yrs = (ahead * 4.7) / 60 / 24 / 365; estEl.textContent = fill(XL0.u.years, { n: yrs.toLocaleString(loc, { maximumFractionDigits: 1 }) }); };
  draw();
  $('[data-q-check]').addEventListener('click', () => {
    const r = Math.random(); const ev = L.queue; let i;
    if (r < 0.45) { ahead -= 1; i = 6; } else if (r < 0.6) { ahead += 1; i = 0; } else if (r < 0.7) { ahead += 1200; i = 3; } else if (r < 0.8) { i = 1; } else if (r < 0.88) { ahead += 1; i = 2; } else if (r < 0.95) { i = 4; } else { ahead += 48000; i = 5; }
    store.set('ahead', ahead); draw(); stageStep(i); const li = document.createElement('li'); li.textContent = ev[i]; log.prepend(li); while (log.children.length > 6) log.lastChild.remove();
  });
}

// office hours: the sign is honest


// ---------- complaint book: every complaint is stamped NOTED and flies into the archive ----------
const cf = document.querySelector('[data-complaint]');
if (cf) {
  const X = L.fx; const box = document.querySelector('[data-filed]'); const cnt = document.querySelector('[data-archive]');
  let n = 0; try { n = +localStorage.getItem('nlo.complaints') || 0; } catch {}
  const XC = XS[loc]?.complaint || XS.en.complaint; const show = () => { cnt.textContent = n ? fill(XC.mine, { n: n.toLocaleString(loc) }) : XC.mine0; }; show();
  cf.addEventListener('submit', (e) => {
    e.preventDefault(); const ta = cf.querySelector('textarea'); if (!ta.value.trim()) { ta.focus(); return; }
    const sheet = document.createElement('div'); sheet.className = 'c-sheet'; sheet.innerHTML = `<p>${esc(ta.value.trim().slice(0, 200))}</p><span class="c-stamp">${esc(X.filedStamp)}</span>`; cf.after(sheet);
    try { thud(); } catch {}
    setTimeout(() => sheet.classList.add('stamped'), 350); setTimeout(() => sheet.classList.add('gone'), 1500); setTimeout(() => sheet.remove(), 2400);
    n++; try { localStorage.setItem('nlo.complaints', n); } catch {}
    box.textContent = X.filedStamp; show(); ta.value = '';
  });
}
// notices: one paper flutters now and then, as if someone opened the door
const notes = [...document.querySelectorAll('[data-notes] li')];
if (notes.length && !matchMedia('(prefers-reduced-motion: reduce)').matches) setInterval(() => { if (document.hidden) return; const el = notes[Math.floor(Math.random() * notes.length)]; el.classList.remove('flutter'); void el.offsetWidth; el.classList.add('flutter'); }, 3200);

// ================= second wave: archive, case of the day, test, labyrinth, board =================
const XL = XS[loc] || XS.en;
function keep(item) { const list = store.get('archive', []); if (list.some((x) => x.id === item.id)) return; list.unshift(item); store.set('archive', list.slice(0, 200)); }

// certificates go to the archive too
$('[data-cert-form]')?.addEventListener('submit', () => { setTimeout(() => { const ref = $('[data-cert-ref]')?.textContent || `C-${Date.now()}`; const name = $('[data-cert-name]')?.textContent || ''; keep({ k: 'cert', id: ref, t: $('h1')?.textContent || '', v: name, d: Date.now(), u: location.pathname }); }, 50); });

// home: case of the day by local date, and the visitor's own numbers
const caseEl = $('[data-cases]');
if (caseEl) { try { const list = JSON.parse(caseEl.dataset.cases); const now = new Date(); const day = Math.floor((now - now.getTimezoneOffset() * 6e4) / 864e5); const [no, t, v] = list[day % list.length]; $('[data-case-no]').textContent = `№ ${no}`; $('[data-case-t]').textContent = t; $('[data-case-v]').textContent = v; } catch {} }
const mineEl = $('[data-mine="filed"]');
if (mineEl) { mineEl.textContent = store.get('filed', 0).toLocaleString(loc); $('[data-mine="docs"]').textContent = store.get('archive', []).length.toLocaleString(loc); const tk = store.get('ticket', null); if (tk) $('[data-mine="ticket"]').textContent = tk; $('[data-take]')?.addEventListener('click', () => setTimeout(() => { $('[data-mine="ticket"]').textContent = store.get('ticket', ''); }, 30)); }

// the normality test
const testEl = $('[data-test]');
if (testEl) {
  const T = XL.test; let i = 0, score = 0;
  const step = () => {
    if (i >= TEST.length) return result();
    const q = TEST[i];
    testEl.innerHTML = `<div class="q-card"><p class="q-n">${esc(fill(T.q, { n: i + 1, t: TEST.length }))}</p><div class="q-bar"><i style="width:${(i / TEST.length) * 100}%"></i></div><h2>${esc(tr(q.q))}</h2><div class="q-opts">${q.a.map(([t, v], k) => `<button type="button" class="q-opt" data-v="${v}"><span>${'ABCD'[k]}</span>${esc(tr(t))}</button>`).join('')}</div></div>`;
    $$('.q-opt', testEl).forEach((b) => b.addEventListener('click', () => { score += +b.dataset.v; i++; b.classList.add('picked'); setTimeout(step, still ? 0 : 220); }));
    $('.q-opt', testEl)?.focus({ preventScroll: true });
  };
  const result = () => {
    const lv = LEVELS.find((l) => score <= l.max); const ref = `NLO-T-${pad(hash(`${score}-${Date.now()}`) % 1e6, 6)}`;
    testEl.innerHTML = `<article class="paper q-result"><p class="paper-kicker">${esc(L.doc.heading)} · ${esc(ref)}</p><h2>${esc(T.cert)}</h2><p class="q-verdict">${esc(tr(lv.t))}</p><p>${esc(tr(lv.d))}</p><p class="q-score">${esc(fill(T.score, { n: score }))}</p>${sealSvg(110)}</article>
<div class="doc-actions"><button class="btn stamp-btn" type="button" data-t-save>${esc(T.save)}</button><button class="btn ghost" type="button" data-t-share>${esc(T.share)}</button><button class="btn ghost" type="button" data-t-again>${esc(T.again)}</button></div>`;
    if (!still) thud(); ping('/api/test', { level: LEVELS.indexOf(lv), score });
    $('[data-t-save]', testEl).onclick = (e) => { keep({ k: 'test', id: ref, t: T.cert, v: tr(lv.t), d: Date.now(), u: location.pathname }); e.target.disabled = true; toast(T.saved); };
    $('[data-t-share]', testEl).onclick = () => shareLink(location.href, `${T.cert}: ${tr(lv.t)}`);
    $('[data-t-again]', testEl).onclick = () => { i = 0; score = 0; step(); };
  };
  step();
}

// the appeals labyrinth
const mazeEl = $('[data-maze]');
if (mazeEl) {
  const M = XL.maze; let at = 'start', steps = 0, loops = 0; const seen = new Set(['start']);
  const card = $('[data-maze-card]', mazeEl), meta = $('[data-maze-meta]', mazeEl), map = $('[data-maze-map]', mazeEl);
  const ids = Object.keys(MAZE);
  const draw = () => {
    const n = MAZE[at];
    card.innerHTML = `<p class="maze-room">${esc(at === 'start' ? '0' : String(ids.indexOf(at)).padStart(2, '0'))}</p><p class="maze-t">${esc(tr(n.t))}</p><div class="maze-opts">${n.o.map(([t, to]) => `<button type="button" class="btn${n.end ? ' stamp-btn' : ' ghost'}" data-to="${to}">${esc(tr(t))}</button>`).join('')}</div>`;
    map.innerHTML = ids.map((id) => `<i class="${id === at ? 'here' : seen.has(id) ? 'seen' : ''}"></i>`).join('');
    meta.textContent = `${fill(M.steps, { n: steps })} · ${fill(M.loops, { n: loops })}`;
    if (n.end) { keep({ k: 'maze', id: `NLO-A-${Date.now()}`, t: XL.nav.appeal, v: tr(n.t), d: Date.now(), u: location.pathname }); toast(M.win); if (!still) thud(); }
    $$('[data-to]', card).forEach((b) => b.addEventListener('click', () => { const to = b.dataset.to; if (to === 'start' && at !== 'exit') loops++; if (at === 'exit') { steps = 0; loops = 0; seen.clear(); } at = to; steps++; seen.add(to); draw(); card.classList.remove('turn'); void card.offsetWidth; card.classList.add('turn'); }));
  };
  draw();
}

// the citizen archive
const archEl = $('[data-archive-list]');
if (archEl) {
  const A = XL.archive;
  const draw = () => {
    const list = store.get('archive', []);
    if (!list.length) { archEl.innerHTML = `<p class="empty">${esc(A.empty)}</p><p><a class="btn stamp-btn" href="/${loc}/apply/">${esc(A.go)}</a></p>`; return; }
    archEl.innerHTML = `<ul class="arch-list">${list.map((x) => `<li class="arch-item k-${esc(x.k)}"><span class="arch-kind">${esc(A.kinds[x.k] || x.k)}</span><b>${esc(x.t)}</b><span class="arch-v">${esc(x.v || '')}</span><span class="arch-meta">${esc(x.id)} · ${esc(fmtDate(new Date(x.d)))}</span>${x.u ? `<a href="${esc(x.u)}">${esc(A.open)}</a>` : ''}</li>`).join('')}</ul><p><button class="btn ghost" type="button" data-arch-clear>${esc(A.clear)}</button></p>`;
    $('[data-arch-clear]', archEl).onclick = () => { if (confirm(A.confirm)) { store.set('archive', []); toast(A.cleared); draw(); } };
  };
  draw();
}

// the full-screen queue board
const qb = $('[data-board]');
if (qb) {
  const B = XL.board; let sound = false; let n = store.get('serving', 3); const called = [];
  const nowEl = $('[data-board-now]'), winEl = $('[data-board-win]'), listEl = $('[data-board-list]'), clock = $('[data-board-clock]'), tick = $('[data-board-ticker]');
  const ding = () => { if (!sound) return; try { const a = audio(), t = a.currentTime; [[659.3, 0], [523.3, 0.42]].forEach(([f, d]) => { const o = a.createOscillator(), g = a.createGain(); o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0, t + d); g.gain.linearRampToValueAtTime(0.22, t + d + 0.02); g.gain.exponentialRampToValueAtTime(0.001, t + d + 1.1); o.connect(g).connect(a.destination); o.start(t + d); o.stop(t + d + 1.2); }); } catch {} };
  const call = () => { called.unshift(`A-${pad(n, 4)} → ${B.window} ${winEl.textContent}`); called.length = Math.min(called.length, 6); n += 1; store.set('serving', n); nowEl.textContent = `A-${pad(n, 4)}`; winEl.textContent = String([1, 2, 3, 5, 6][n % 5]); listEl.innerHTML = called.map((c) => `<li>${esc(c)}</li>`).join(''); nowEl.classList.remove('flipping'); void nowEl.offsetWidth; nowEl.classList.add('flipping'); ding(); };
  nowEl.textContent = `A-${pad(n, 4)}`; for (let k = 1; k <= 4; k++) called.push(`A-${pad(Math.max(1, n - k), 4)} → ${B.window} ${[1, 2, 3, 5, 6][(n - k + 5) % 5]}`); listEl.innerHTML = called.map((c) => `<li>${esc(c)}</li>`).join('');
  const clk = () => { clock.textContent = new Date().toLocaleTimeString(loc, { hour: '2-digit', minute: '2-digit' }); }; clk(); setInterval(clk, 10000);
  let ti = 0; setInterval(() => { if (document.hidden) return; ti = (ti + 1) % B.ticker.length; tick.textContent = B.ticker[ti]; }, 9000);
  setInterval(() => { if (!document.hidden) call(); }, 14000 + Math.random() * 6000);
  const sb = $('[data-board-sound]'); sb.onclick = () => { sound = !sound; sb.setAttribute('aria-pressed', String(sound)); sb.textContent = sound ? B.sound : B.soundOff; if (sound) ding(); };
  const fb = $('[data-board-full]'); fb.onclick = () => { if (document.fullscreenElement) document.exitFullscreen(); else qb.requestFullscreen?.(); };
  document.addEventListener('fullscreenchange', () => { fb.textContent = document.fullscreenElement ? B.exit : B.full; });
}

// ================= third wave: application wizard, Global Normality Index, public complaint book =================
// The wizard branches: department → its forms → documents you have. All documents → "how?" (the office gets
// suspicious); none → how long you have waited, then mood; some → straight to mood. Then a name and the letter.
const wizEl = $('[data-wiz]');
if (wizEl) {
  const W = XL.wiz; const F = L.form; const st = {}; const hist = [];
  const card = (n, q, inner) => `<div class="q-card"><p class="q-n">${esc(fill(W.step, { n }))}</p><h2>${esc(q)}</h2>${inner}${hist.length ? `<p class="wiz-nav"><button type="button" class="btn ghost" data-back>${esc(W.back)}</button></p>` : ''}</div>`;
  const opts = (list) => `<div class="q-opts">${list.map(([v, t], k) => `<button type="button" class="q-opt" data-v="${esc(String(v))}"><span>${k < 26 ? String.fromCharCode(65 + k) : ''}</span>${esc(t)}</button>`).join('')}</div>`;
  const go = (step) => { hist.push(step); render(); };
  const bind = (fn) => { $$('.q-opt', wizEl).forEach((b) => b.addEventListener('click', () => { b.classList.add('picked'); setTimeout(() => fn(b.dataset.v), still ? 0 : 180); })); const bk = $('[data-back]', wizEl); if (bk) bk.onclick = () => { hist.pop(); render(); }; $('.q-opt, input, textarea', wizEl)?.focus({ preventScroll: true }); };
  const letter = () => { const app = APP.get(st.app); const dept = DEPT.get(app.dept); const req = tr(app.req) || [];
    const docs = (st.docs || []).map((i) => req[i]).filter(Boolean);
    return [fill(W.to, { dept: tr(dept.t) }), fill(W.l1, { name: st.name, form: `${tr(app.t)} (${app.form})` }), docs.length ? fill(W.l2docs, { docs: docs.join('; ') }) : W.l2none, st.since != null ? fill(W.l3, { since: F.since[st.since] }) : '', st.opt4a != null ? W.q4aOpts[st.opt4a] + '.' : '', st.mood != null ? fill(W.l4, { mood: F.moods[st.mood] }) : '', W.l5].filter(Boolean); };
  function render() {
    const step = hist.at(-1) || 'dept'; const n = hist.length || 1;
    if (step === 'dept') { wizEl.innerHTML = card(n, W.q1, opts(DEPTS.map((d) => [d.slug, tr(d.t)]))); bind((v) => { st.dept = v; st.mood = null; go('app'); }); }
    else if (step === 'app') { wizEl.innerHTML = card(n, W.q2, opts(APPS.filter((a) => a.dept === st.dept).map((a) => [a.slug, tr(a.t)]))); bind((v) => { st.app = v; go('docs'); }); }
    else if (step === 'docs') {
      const req = tr(APP.get(st.app).req) || [];
      wizEl.innerHTML = card(n, W.q3, `<form class="wiz-docs">${req.map((r, i) => `<label class="q-opt chk"><input type="checkbox" value="${i}"> ${esc(r)}</label>`).join('')}<div class="wiz-row"><button type="button" class="btn ghost" data-none>${esc(W.none)}</button><button type="submit" class="btn stamp-btn">${esc(W.next)}</button></div></form>`);
      bind(() => {}); const f = $('.wiz-docs', wizEl);
      const after = (list) => { st.docs = list; st.since = null; st.opt4a = null; go(list.length === req.length && req.length ? 'how' : list.length ? 'mood' : 'wait'); };
      f.onsubmit = (e) => { e.preventDefault(); after($$('input:checked', f).map((x) => +x.value)); };
      $('[data-none]', f).onclick = () => after([]);
    }
    else if (step === 'how') { wizEl.innerHTML = card(n, W.q4a, opts(W.q4aOpts.map((t, i) => [i, t]))); bind((v) => { st.opt4a = +v; go('name'); }); }
    else if (step === 'wait') { wizEl.innerHTML = card(n, W.q4b, opts(F.since.map((t, i) => [i, t]))); bind((v) => { st.since = +v; go('mood'); }); }
    else if (step === 'mood') { wizEl.innerHTML = card(n, W.q5, opts(F.moods.map((t, i) => [i, t]))); bind((v) => { st.mood = +v; go('name'); }); }
    else if (step === 'name') {
      wizEl.innerHTML = card(n, W.qName, `<form class="wiz-name"><input name="n" required maxlength="80" placeholder="${esc(W.namePh)}" value="${esc(st.name || '')}"><button class="btn stamp-btn" type="submit">${esc(W.next)}</button></form>`);
      bind(() => {}); $('.wiz-name', wizEl).onsubmit = (e) => { e.preventDefault(); const v = e.target.n.value.trim(); if (!v) return; st.name = v; go('letter'); };
    }
    else if (step === 'letter') {
      wizEl.innerHTML = `<article class="paper wiz-letter"><p class="paper-kicker">${esc(W.letter)}</p>${letter().map((l) => `<p>${esc(l)}</p>`).join('')}<p class="wiz-sign">${esc(st.name)} · ${esc(fmtDate(new Date()))}</p></article><div class="doc-actions"><button class="btn stamp-btn" type="button" data-send>${esc(W.submit)}</button><button class="btn ghost" type="button" data-back>${esc(W.back)}</button><button class="btn ghost" type="button" data-restart>${esc(W.restart)}</button></div>`;
      $('[data-back]', wizEl).onclick = () => { hist.pop(); render(); };
      $('[data-restart]', wizEl).onclick = () => { hist.length = 0; for (const k of Object.keys(st)) delete st[k]; $('[data-result]').hidden = true; render(); };
      $('[data-send]', wizEl).onclick = async (e) => {
        e.target.disabled = true; const app = APP.get(st.app); const req = tr(app.req) || [];
        const g = { d: st.docs.length && st.docs.length === req.length ? 'all' : st.docs.length ? 'some' : 'none' }; if (st.since != null) g.w = st.since;
        const s = { a: app.slug, n: st.name, r: newRef(app.form), d: Date.now(), g };
        const ov = document.createElement('div'); ov.className = 'processing'; ov.innerHTML = `<div class="proc-card"><p class="proc-title">${esc(F.processing)}</p><p class="proc-step" data-step></p><div class="proc-bar"><i data-bar></i></div><p class="proc-ref">${esc(s.r)}</p></div>`; document.body.append(ov);
        const seq = STEPS[loc]; const pct = [8, 19, 4, 46, 71, 63, 99];
        for (let i = 0; i < seq.length; i++) { $('[data-step]', ov).textContent = seq[i]; $('[data-bar]', ov).style.width = `${pct[i]}%`; await new Promise((r) => setTimeout(r, still ? 80 : 520)); }
        ov.remove(); const box = $('[data-result]'); showDecision(box, s, true); box.scrollIntoView({ block: 'start', behavior: still ? 'auto' : 'smooth' });
        store.set('filed', store.get('filed', 0) + 1); ping('/api/file', { form: app.slug });
        try { keep({ k: 'decision', id: s.r, t: tr(app.t), v: verdictText(decide(app, s.r, g)), d: s.d, u: shareUrl(s) }); } catch {}
      };
    }
  }
  render();
}

// Global Normality Index: real aggregates from /api/index. Below 30 test results the office shows no averages.
const gniEl = $('[data-gni]');
if (gniEl) {
  const G = XL.gni; const forms = JSON.parse($('#gni-forms').textContent); const nf = (n) => Number(n).toLocaleString(loc);
  const fillBars = (key, get) => { const lis = $$(`[data-gni-${key}] li`, gniEl); const vals = lis.map((li) => get(li.dataset.k) || 0); const max = Math.max(1, ...vals);
    lis.forEach((li, i) => { $('i', li).style.width = `${(vals[i] / max) * 100}%`; $('b', li).textContent = nf(vals[i]); }); };
  fetch('/api/index').then((r) => (r.ok ? r.json() : Promise.reject())).then((x) => {
    $('[data-gni-v="tests"]', gniEl).textContent = nf(x.tests); $('[data-gni-v="filings"]', gniEl).textContent = nf(x.filings);
    const enough = x.tests >= 30; const msg = $('[data-gni-msg]', gniEl);
    if (enough) $('[data-gni-v="avg"]', gniEl).textContent = `${x.avg.toLocaleString(loc)} / 30`; else { msg.hidden = false; msg.textContent = fill(G.collecting, { n: nf(x.tests) }); }
    fillBars('levels', (k) => x.levels[+k]); fillBars('depts', (k) => x.depts[k]);
    $('[data-gni-top]', gniEl).innerHTML = x.top.filter(([f]) => forms[f]).map(([f, n]) => `<li><a href="${forms[f][1]}">${esc(forms[f][0])}</a> <b>${nf(n)}</b></li>`).join('') || '<li>—</li>';
  }).catch(() => { const msg = $('[data-gni-msg]', gniEl); msg.hidden = false; msg.textContent = G.offline; });
}

// Public complaint book: approved complaints from every language; new ones wait for a person to check them.
const bookForm = $('[data-book-form]');
if (bookForm) {
  const B = XL.book; const depts = JSON.parse($('#book-depts').textContent); const list = $('[data-book-list]'); const msg = $('[data-book-msg]'); let items = [], mode = 'mine';
  const ta = bookForm.body, cnt = $('[data-book-count]'); ta.addEventListener('input', () => { cnt.textContent = `${ta.value.length}/280`; });
  const draw = () => { const show = mode === 'mine' ? items.filter((c) => c.loc === loc) : items;
    list.innerHTML = show.length ? show.map((c) => `<li class="book-item" lang="${esc(c.loc)}"><p>${esc(c.body)}</p><small>${esc(c.dept && depts[c.dept] ? depts[c.dept] : '')}${c.dept && depts[c.dept] ? ' · ' : ''}${esc(c.loc.toUpperCase())} · ${esc(c.created)}</small><button type="button" class="book-rep" data-rep="${c.id}">${esc(B.report)}</button></li>`).join('') : `<li class="book-empty">${esc(B.empty)}</li>`;
    $$('[data-rep]', list).forEach((b) => { b.onclick = () => { ping(`/api/complaints/${b.dataset.rep}/report`, {}); b.disabled = true; b.textContent = B.reported; }; }); };
  $$('[data-book-f]').forEach((b) => { b.onclick = () => { mode = b.dataset.bookF; $$('[data-book-f]').forEach((x) => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', String(x === b)); }); draw(); }; });
  fetch('/api/complaints').then((r) => r.json()).then((x) => { items = x.items || []; if (!items.some((c) => c.loc === loc) && items.length) $('[data-book-f="all"]').click(); else draw(); }).catch(() => { list.innerHTML = `<li class="book-empty">${esc(B.err.server)}</li>`; });
  bookForm.addEventListener('submit', async (e) => {
    e.preventDefault(); const btn = $('button[type=submit]', bookForm); btn.disabled = true; msg.hidden = false; msg.className = 'book-msg';
    try {
      const r = await fetch('/api/complaints', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ loc, dept: bookForm.dept.value, body: ta.value, hp: bookForm.hp.value }) });
      const x = await r.json().catch(() => ({}));
      if (x.ok) { msg.textContent = B.sent; msg.classList.add('ok'); ta.value = ''; cnt.textContent = '0/280'; try { thud(); } catch {} } else { msg.textContent = B.err[x.reason] || B.err.server; msg.classList.add('no'); }
    } catch { msg.textContent = B.err.server; msg.classList.add('no'); }
    btn.disabled = false;
  });
}
