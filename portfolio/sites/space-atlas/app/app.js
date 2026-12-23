// Stellary client: theme, search, location, live times, the sky map, Moon and planets. Location never leaves the browser.
import { jd, lst, toHorizon, fromHorizon, planet, moon, nextPhase, riseSet, PLANETS, tempFromBV, starColor, helio } from '../sky.mjs';

const C = JSON.parse(document.getElementById('st-config').textContent);
const L = C.L; const loc = C.loc; const $ = (s, r = document) => r.querySelector(s); const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const store = { get: (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };
const fmtT = (d) => d.toLocaleTimeString(loc, { hour: '2-digit', minute: '2-digit' });
const fmtD = (d, o) => d.toLocaleDateString(loc, o);
const fill = (s, v) => String(s).replace(/\{(\w+)\}/g, (m, k) => (v[k] != null ? v[k] : m));
const dir = (az) => L.live.dirs[Math.round(az / 45) % 8];
const nfmt = (v, d = 0) => new Intl.NumberFormat(loc, { maximumFractionDigits: d }).format(v);

// ---------- theme: dark → red night vision → paper ----------
const THEMES = ['dark', 'red', 'paper'];
$('[data-theme-toggle]')?.addEventListener('click', () => {
  const t = THEMES[(THEMES.indexOf(document.documentElement.dataset.theme) + 1) % THEMES.length];
  document.documentElement.dataset.theme = t; try { localStorage.setItem('st.theme', t); } catch {}
  window.dispatchEvent(new Event('st-theme'));
});
const css = (v) => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
const red = () => document.documentElement.dataset.theme === 'red';

// ---------- location: saved, else a guess from the time zone ----------
const TZ = { 'Europe/Moscow': [55.75, 37.62, 'Moscow'], 'Europe/Kiev': [50.45, 30.52, 'Kyiv'], 'Europe/Kyiv': [50.45, 30.52, 'Kyiv'], 'Asia/Almaty': [43.24, 76.89, 'Almaty'], 'Asia/Qyzylorda': [44.85, 65.5, 'Kyzylorda'], 'Asia/Aqtau': [43.65, 51.2, 'Aktau'], 'Asia/Aqtobe': [50.28, 57.17, 'Aktobe'], 'Asia/Oral': [51.23, 51.37, 'Oral'], 'Asia/Atyrau': [47.1, 51.9, 'Atyrau'], 'Asia/Ho_Chi_Minh': [10.82, 106.63, 'Ho Chi Minh City'], 'Asia/Bangkok': [13.75, 100.5, 'Bangkok'], 'Asia/Jakarta': [-6.2, 106.85, 'Jakarta'], 'Asia/Makassar': [-5.14, 119.42, 'Makassar'], 'Europe/Istanbul': [41.01, 28.98, 'Istanbul'], 'Europe/Berlin': [52.52, 13.4, 'Berlin'], 'Europe/Vienna': [48.21, 16.37, 'Vienna'], 'Europe/Zurich': [47.37, 8.54, 'Zürich'], 'Europe/Paris': [48.86, 2.35, 'Paris'], 'Europe/Madrid': [40.42, -3.7, 'Madrid'], 'Europe/Lisbon': [38.72, -9.14, 'Lisbon'], 'Europe/Rome': [41.9, 12.5, 'Rome'], 'Europe/Amsterdam': [52.37, 4.9, 'Amsterdam'], 'Europe/Brussels': [50.85, 4.35, 'Brussels'], 'Europe/Warsaw': [52.23, 21.01, 'Warsaw'], 'Europe/London': [51.51, -0.13, 'London'], 'America/New_York': [40.71, -74.01, 'New York'], 'America/Chicago': [41.88, -87.63, 'Chicago'], 'America/Denver': [39.74, -104.99, 'Denver'], 'America/Los_Angeles': [34.05, -118.24, 'Los Angeles'], 'America/Mexico_City': [19.43, -99.13, 'Mexico City'], 'America/Bogota': [4.71, -74.07, 'Bogotá'], 'America/Lima': [-12.05, -77.04, 'Lima'], 'America/Santiago': [-33.45, -70.67, 'Santiago'], 'America/Argentina/Buenos_Aires': [-34.6, -58.38, 'Buenos Aires'], 'America/Sao_Paulo': [-23.55, -46.63, 'São Paulo'], 'Asia/Tokyo': [35.68, 139.69, 'Tokyo'], 'Asia/Shanghai': [31.23, 121.47, 'Shanghai'], 'Asia/Kolkata': [28.61, 77.21, 'Delhi'], 'Asia/Dubai': [25.2, 55.27, 'Dubai'], 'Australia/Sydney': [-33.87, 151.21, 'Sydney'], 'Africa/Cairo': [30.04, 31.24, 'Cairo'], 'Africa/Lagos': [6.52, 3.38, 'Lagos'], 'Africa/Johannesburg': [-26.2, 28.05, 'Johannesburg'] };
let place = store.get('st.place') || (() => { let tz = ''; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch {} const g = TZ[tz]; return g ? { lat: g[0], lon: g[1], name: g[2], guess: true } : { lat: 45, lon: Math.round(-new Date().getTimezoneOffset() / 4) , name: `45°, ${Math.round(-new Date().getTimezoneOffset() / 4)}°`, guess: true }; })();
const listeners = [];
const onPlace = (f) => { listeners.push(f); f(); };
function setWhere() { $$('[data-where]').forEach((el) => { el.textContent = place.guess ? L.home.default : `${L.home.located}: ${place.lat.toFixed(2)}°, ${place.lon.toFixed(2)}°`; }); }
$$('[data-locate]').forEach((b) => b.addEventListener('click', () => {
  navigator.geolocation?.getCurrentPosition((p) => { place = { lat: p.coords.latitude, lon: p.coords.longitude, name: '' }; store.set('st.place', place); setWhere(); listeners.forEach((f) => f()); }, () => {}, { timeout: 10000, maximumAge: 3600000 });
}));
setWhere();

// ---------- search ----------
(() => {
  const form = $('[data-find]'); if (!form) return; const input = $('input', form), out = $('.find-res', form);
  let idx = null, sel = -1;
  const norm = (s) => String(s).toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '');
  const load = () => idx || fetch(C.index).then((r) => r.json()).then((d) => (idx = d.map((r) => ({ t: r[0], s: r[1], m: r[2], n: r.slice(3), k: r.slice(3).map(norm) }))));
  const path = { s: 'star', c: 'constellation', m: 'messier' };
  const show = async () => {
    const q = norm(input.value.trim()); if (q.length < 2) { out.classList.remove('open'); return; } await load();
    const hits = []; for (const r of idx) { let best = 9; r.k.forEach((k, i) => { const p = k.startsWith(q) ? 0 : k.includes(q) ? 1 : 9; if (p < best) { best = p; r.hit = r.n[i]; } }); if (best < 9) hits.push([best, r.t === 'c' ? -2 : r.m, r]); }
    hits.sort((a, b) => a[0] - b[0] || a[1] - b[1]); sel = -1;
    out.innerHTML = hits.length ? hits.slice(0, 9).map(([, , r]) => `<li><a href="/${loc}/${path[r.t]}/${r.s}/"><span>${r.hit.replace(/</g, '&lt;')}</span><small>${C.tl?.[r.t] || ''}</small></a></li>`).join('') : `<li><a>${C.none}</a></li>`;
    out.classList.add('open');
  };
  input.addEventListener('focus', load, { once: true }); input.addEventListener('input', show);
  input.addEventListener('keydown', (e) => { const a = $$('a', out); if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + a.length) % a.length; a.forEach((x, i) => x.setAttribute('aria-selected', i === sel)); } if (e.key === 'Enter') { e.preventDefault(); (a[sel] || a[0])?.href && (location.href = (a[sel] || a[0]).href); } if (e.key === 'Escape') out.classList.remove('open'); });
  document.addEventListener('click', (e) => { if (!form.contains(e.target)) out.classList.remove('open'); });
})();

// ---------- positions of solar-system bodies ----------
const H0 = { sun: -0.833, moon: 0.125 };
function bodyPos(b, j) { return b === 'moon' ? moon(j) : planet(b, j); }
function bodyTimes(b, date) {
  // two passes so fast movers (the Moon) use their position near the event
  const j = jd(date); let p = bodyPos(b, j); let t = riseSet(p.ra, p.dec, place.lat, place.lon, date, H0[b] ?? -0.5667);
  if (b === 'moon' && t.transit) { p = bodyPos(b, jd(t.transit)); t = riseSet(p.ra, p.dec, place.lat, place.lon, date, H0.moon); }
  return t;
}
const conOf = (lam) => { const ab = C.ecl?.[Math.floor(((lam % 360) + 360) % 360)]; return ab && C.cons[ab] ? C.cons[ab] : null; };
function visNote(b, p) { if (b === 'sun' || b === 'moon') return ''; if (p.elong < 15) return L.planets.lost; if (p.elong > 150) return L.planets.allNight; return p.east ? L.planets.evening : L.planets.morning; }
const conLink = (c) => (c ? `<a href="/${loc}/constellation/${c[1]}/">${c[0]}</a>` : '—');

// ---------- live boxes on object pages ----------
function fillTimes(el, t, altaz) {
  const s = (k, v) => { const d = $(`[data-${k}]`, el); if (d) d.textContent = v; };
  if (t.always) { s('rise', '—'); s('set', '—'); } else if (t.never) { s('rise', '—'); s('set', '—'); } else { s('rise', fmtT(t.rise)); s('set', fmtT(t.set)); }
  s('transit', t.never ? '—' : fmtT(t.transit));
  if (altaz) s('alt', altaz.alt > 0 ? `${Math.round(altaz.alt)}° ${dir(altaz.az)}` : L.live.down);
  const note = $('[data-note]', el); if (note) note.textContent = t.always ? L.live.always : t.never ? L.live.never : L.live.today;
}
onPlace(() => $$('[data-live]').forEach((el) => {
  const ra = +el.dataset.ra, dec = +el.dataset.dec; const now = new Date();
  fillTimes(el, riseSet(ra, dec, place.lat, place.lon, now), toHorizon(ra, dec, place.lat, lst(jd(now), place.lon)));
}));
onPlace(() => $$('[data-body]').forEach((el) => {
  const b = el.dataset.body; const now = new Date(); const j = jd(now); const p = bodyPos(b, j);
  fillTimes(el, bodyTimes(b, now), toHorizon(p.ra, p.dec, place.lat, lst(j, place.lon)));
  const parts = [];
  const c = conOf(p.lam); if (c && b !== 'sun') parts.push(fill(L.planets.inCon, { con: conLink(c) }));
  if (b !== 'sun' && b !== 'moon') parts.push(fill(L.planets.elong, { deg: Math.round(p.elong) }), visNote(b, p));
  $('[data-body-text]', el).innerHTML = parts.filter(Boolean).join(' ') || '—';
  if (b === 'moon') { $('[data-phase]', el).textContent = `${Math.round(p.phase * 100)}%`; $('[data-age]', el).textContent = `${nfmt(p.age, 1)} ${L.units.d}`; }
}));

// ---------- Moon disc ----------
function drawMoon(cv, phase, waxing) {
  const g = cv.getContext('2d'); const s = cv.width, r = s / 2 - 2, c = s / 2; g.clearRect(0, 0, s, s);
  const lit = red() ? '#ff6b57' : css('--text') || '#ece6da'; const dark = red() ? '#2a0807' : 'rgba(127,140,190,.18)';
  g.fillStyle = dark; g.beginPath(); g.arc(c, c, r, 0, Math.PI * 2); g.fill();
  g.fillStyle = lit; g.beginPath();
  const k = 1 - 2 * phase; // terminator ellipse x-radius factor
  g.arc(c, c, r, -Math.PI / 2, Math.PI / 2, !waxing);
  g.ellipse(c, c, Math.abs(k) * r, r, 0, Math.PI / 2, -Math.PI / 2, waxing ? k > 0 : k < 0);
  g.fill();
}
function moonNow() { const m = moon(jd(new Date())); $$('[data-moon-disc]').forEach((cv) => drawMoon(cv, m.phase, m.waxing)); const t = $('[data-moon-text]'); if (t) t.textContent = `${Math.round(m.phase * 100)}% · ${nfmt(m.age, 1)} ${L.units.d}`; }
moonNow(); window.addEventListener('st-theme', moonNow);
(() => { const list = $('[data-phase-list]'); if (!list) return; const now = new Date(); const ev = [0, 90, 180, 270].map((t) => [t, nextPhase(now, t)]).filter((x) => x[1]).sort((a, b) => a[1] - b[1]);
  list.innerHTML = ev.map(([t, d]) => `<li><canvas width="44" height="44" data-ph="${t}"></canvas><div><b>${L.planets.ph[t]}</b><small>${fmtD(d, { day: 'numeric', month: 'long' })}, ${fmtT(d)}</small></div></li>`).join('');
  $$('canvas[data-ph]', list).forEach((cv) => { const t = +cv.dataset.ph; drawMoon(cv, (1 - Math.cos(t * Math.PI / 180)) / 2, t < 180); }); })();

// When the Sun is up, 'tonight' means 21:00 local time today (or now if it is already dark).
function evening() { const now = new Date(); const sun = planet('sun', jd(now)); if (toHorizon(sun.ra, sun.dec, place.lat, lst(jd(now), place.lon)).alt < -6) return now; const e = new Date(now); e.setHours(21, 0, 0, 0); return e < now ? now : e; }
// ---------- tonight panel and planet tables ----------
onPlace(() => {
  const ul = $('[data-tn-planets]'); const table = $('[data-planet-table]'); if (!ul && !table) return;
  const now = ul ? evening() : new Date(); const j = jd(now); const T = lst(j, place.lon);
  const rows = ['sun', 'moon', ...PLANETS].map((b) => { const p = bodyPos(b, j); return { b, p, h: toHorizon(p.ra, p.dec, place.lat, T), t: bodyTimes(b, now) }; });
  if (ul) { const up = rows.filter((r) => PLANETS.includes(r.b) && r.h.alt > 0 && r.b !== 'uranus' && r.b !== 'neptune');
    ul.innerHTML = up.length ? up.map((r) => `<li><span class="planet p-${r.b}" style="width:14px;height:14px"></span><a href="/${loc}/planets/${r.b}/">${L.planets.names[r.b]}</a><small>${Math.round(r.h.alt)}° ${dir(r.h.az)}</small></li>`).join('') : `<li class="empty">${ul.dataset.empty}</li>`; }
  if (table) table.innerHTML = `<thead><tr><th></th><th>${L.live.rise}</th><th>${L.live.transit}</th><th>${L.live.set}</th><th>${L.live.alt}</th></tr></thead><tbody>${rows.map((r) => { const c = conOf(r.p.lam); return `<tr><td><a href="/${loc}/planets/${r.b}/">${L.planets.names[r.b]}</a><br><small>${r.b === 'sun' ? '' : conLink(c)} ${visNote(r.b, r.p)}</small></td><td class="num">${r.t.rise ? fmtT(r.t.rise) : '—'}</td><td class="num">${r.t.never ? '—' : fmtT(r.t.transit)}</td><td class="num">${r.t.set ? fmtT(r.t.set) : '—'}</td><td class="num">${r.h.alt > 0 ? `${Math.round(r.h.alt)}° ${dir(r.h.az)}` : L.live.down}</td></tr>`; }).join('')}</tbody>`;
});

// ---------- Moon calendar ----------
(() => {
  const tool = $('[data-tool="moon"]'); if (!tool) return; let cur = new Date(); cur = new Date(cur.getFullYear(), cur.getMonth(), 1);
  const draw = () => {
    $('[data-month]', tool).textContent = fmtD(cur, { month: 'long', year: 'numeric' });
    const y = cur.getFullYear(), m = cur.getMonth(); const days = new Date(y, m + 1, 0).getDate(); const lead = (new Date(y, m, 1).getDay() + 6) % 7;
    const heads = Array.from({ length: 7 }, (_, i) => new Date(2024, 0, 1 + i).toLocaleDateString(loc, { weekday: 'short' }));
    const key = {}; for (const t of [0, 90, 180, 270]) { let d = new Date(y, m, 1); for (let k = 0; k < 3; k++) { const e = nextPhase(d, t); if (!e || e.getMonth() !== m || e.getFullYear() !== y) break; key[e.getDate()] = [t, e]; d = new Date(e.getTime() + 86400000 * 2); } }
    const today = new Date();
    $('[data-cal]', tool).innerHTML = heads.map((h) => `<li class="head">${h}</li>`).join('') + '<li class="blank"></li>'.repeat(lead) + Array.from({ length: days }, (_, i) => { const d = i + 1; const k = key[d]; const isT = today.getFullYear() === y && today.getMonth() === m && today.getDate() === d; return `<li class="${k ? 'key' : ''}${isT ? ' today' : ''}"><b>${d}</b><canvas width="80" height="80" data-d="${d}"></canvas><small>${k ? `${L.planets.ph[k[0]]} ${fmtT(k[1])}` : ''}</small></li>`; }).join('') + '<li class="blank"></li>'.repeat((7 - ((lead + days) % 7)) % 7);
    $$('canvas[data-d]', tool).forEach((cv) => { const mo = moon(jd(new Date(y, m, +cv.dataset.d, 21))); drawMoon(cv, mo.phase, mo.waxing); cv.parentElement.title = `${Math.round(mo.phase * 100)}%`; });
  };
  $('[data-prev]', tool).addEventListener('click', () => { cur = new Date(cur.getFullYear(), cur.getMonth() - 1, 1); draw(); });
  $('[data-next]', tool).addEventListener('click', () => { cur = new Date(cur.getFullYear(), cur.getMonth() + 1, 1); draw(); });
  draw(); window.addEventListener('st-theme', draw);
})();

// ---------- the sky map ----------
(() => {
  const box = $('[data-sky]'); if (!box) return; const cv = $('[data-sky-canvas]', box); const g = cv.getContext('2d');
  const slider = $('[data-sky-time]', box), clock = $('[data-sky-clock]', box); let data = null, hits = [], size = 0;
  const when = () => new Date(Date.now() + (+slider.value) * 60000);
  fetch(C.sky).then((r) => r.json()).then((d) => { data = d; draw(); });
  function resize() { const w = cv.clientWidth; const dpr = Math.min(2, window.devicePixelRatio || 1); size = w; cv.width = w * dpr; cv.height = w * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0); draw(); }
  function draw() {
    if (!size) return; const t = when(); clock.value = fmtT(t); const j = jd(t); const T = lst(j, place.lat === undefined ? 0 : place.lon);
    const c = size / 2, R = c - 22; const P = (alt, az) => { const r = R * (90 - alt) / 90; return [c - r * Math.sin(az * Math.PI / 180), c - r * Math.cos(az * Math.PI / 180)]; };
    const sun = planet('sun', j); const sAlt = toHorizon(sun.ra, sun.dec, place.lat, T).alt; const day = Math.max(0, Math.min(1, (sAlt + 12) / 12));
    const R_ = red(), paper = document.documentElement.dataset.theme === 'paper';
    const txt = R_ ? '#ff6b57' : paper ? '#1c2142' : '#ece6da', mute = R_ ? '#9c3a30' : paper ? '#5c6285' : '#9aa3c7', brass = R_ ? '#ff4936' : paper ? '#8a5a22' : '#d9a76a';
    g.clearRect(0, 0, size, size);
    const sky = g.createRadialGradient(c, c, 0, c, c, R);
    const night = R_ ? ['#160404', '#0d0202'] : paper ? ['#1a2350', '#0f1636'] : ['#141d4a', '#080d22'];
    const dayc = ['#3a6db5', '#7fa8d8'];
    const mix = (a, b) => { const h = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16)); const x = h(a), y = h(b); return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * (R_ ? 0 : day * 0.85))).join(',')})`; };
    sky.addColorStop(0, mix(night[0], dayc[0])); sky.addColorStop(1, mix(night[1], dayc[1]));
    g.fillStyle = sky; g.beginPath(); g.arc(c, c, R, 0, Math.PI * 2); g.fill();
    g.save(); g.beginPath(); g.arc(c, c, R, 0, Math.PI * 2); g.clip();
    hits = []; const labels = [];
    // altitude rings
    g.strokeStyle = R_ ? 'rgba(255,80,60,.15)' : 'rgba(159,179,255,.13)'; g.lineWidth = 1; for (const a of [30, 60]) { g.beginPath(); g.arc(c, c, R * (90 - a) / 90, 0, Math.PI * 2); g.stroke(); }
    if (data) {
      const hz = (ra, dec) => toHorizon(ra, dec, place.lat, T);
      // constellation figures
      g.strokeStyle = R_ ? 'rgba(255,73,54,.45)' : 'rgba(217,167,106,.5)'; g.lineWidth = 1.1; g.beginPath();
      for (const lines of Object.values(data.lines)) for (const line of lines) { let pen = false; for (const [a, dec] of line) { const h = hz(((a + 360) % 360) / 15, dec); if (h.alt < -2) { pen = false; continue; } const [x, y] = P(h.alt, h.az); pen ? g.lineTo(x, y) : g.moveTo(x, y); pen = true; } }
      g.stroke();
      // stars
      for (const [ra, dec, mag, ci] of data.stars) { const h = hz(ra, dec); if (h.alt < 0) continue; const [x, y] = P(h.alt, h.az); const r = Math.max(0.6, 3.6 - mag * 0.62); g.globalAlpha = Math.max(0.15, 1 - day * (mag + 1.5) / 3); g.fillStyle = R_ ? '#ff6b57' : starColor(tempFromBV(ci)); g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); }
      g.globalAlpha = 1;
      // labels: constellations, bright named stars
      g.font = `italic 11px Literata, Georgia, serif`; g.fillStyle = mute; g.textAlign = 'center';
      for (const [ab, [ra, dec]] of Object.entries(data.centers)) { const h = hz(ra, dec); if (h.alt < 12) continue; const [x, y] = P(h.alt, h.az); const n = C.cons[ab]; if (!n) continue; labels.push([3, n[0], x, y, `italic 11px Literata, Georgia, serif`, mute, 'center']); hits.push([x, y, `/${loc}/constellation/${n[1]}/`, 26]); }
      g.font = `12px 'IBM Plex Sans', system-ui, sans-serif`; g.textAlign = 'left'; g.fillStyle = txt;
      for (const [hr, ra, dec, mag, slug] of data.named) { const h = hz(ra, dec); if (h.alt < 0) continue; const [x, y] = P(h.alt, h.az); hits.push([x, y, `/${loc}/star/${slug}/`, 9]); if (mag < 1.3 && C.names?.[hr]) labels.push([2 + mag / 10, C.names[hr], x + 6, y - 5, `12px 'IBM Plex Sans', system-ui, sans-serif`, txt, 'left']); }
    }
    // Moon, Sun, planets
    const bodies = [['sun', sun], ['moon', moon(j)], ...PLANETS.map((b) => [b, planet(b, j)])];
    for (const [b, p] of bodies) { const h = toHorizon(p.ra, p.dec, place.lat, T); if (h.alt < -1) continue; const [x, y] = P(h.alt, h.az);
      if (b === 'sun') { g.fillStyle = R_ ? '#ff4936' : '#ffd25a'; g.beginPath(); g.arc(x, y, 9, 0, Math.PI * 2); g.fill(); }
      else if (b === 'moon') { const s = document.createElement('canvas'); s.width = s.height = 40; drawMoon(s, p.phase, p.waxing); g.drawImage(s, x - 10, y - 10, 20, 20); }
      else { g.fillStyle = R_ ? '#ff8a70' : { mercury: '#cfc7ba', venus: '#fff1c9', mars: '#ff8a5c', jupiter: '#f1dcb6', saturn: '#e8cf8d', uranus: '#a6e3ea', neptune: '#7f9cf0' }[b]; g.beginPath(); g.arc(x, y, b === 'uranus' || b === 'neptune' ? 2.5 : 4, 0, Math.PI * 2); g.fill(); }
      labels.push([b === 'moon' || b === 'sun' ? 0 : 1, L.planets.names[b], x + 12, y + 4, `600 12px 'IBM Plex Sans', system-ui, sans-serif`, brass, 'left']); hits.push([x, y, `/${loc}/planets/${b}/`, 12]);
    }
    // Labels by priority (Sun/Moon, planets, bright stars, constellations); one that would overlap a placed label tries
    // a few other spots around its point and is skipped if none is free.
    const boxes = [];
    for (const [, t, x, y, font, color, align] of labels.sort((a, b) => a[0] - b[0])) {
      g.font = font; const w = g.measureText(t).width, h = 13;
      for (const [dx, dy] of [[0, 0], [0, 14], [0, -14], [align === 'left' ? -w - 16 : 0, 0]]) {
        const x0 = (align === 'center' ? x - w / 2 : x) + dx, y0 = y + dy - h + 2;
        if (boxes.some(([a, b, c2, d]) => x0 < c2 && x0 + w > a && y0 < d && y0 + h > b)) continue;
        boxes.push([x0 - 2, y0 - 1, x0 + w + 2, y0 + h + 1]); g.fillStyle = color; g.textAlign = 'left'; g.fillText(t, x0, y0 + h - 2); break;
      }
    }
    g.restore();
    // horizon ring and directions
    g.strokeStyle = brass; g.lineWidth = 1.5; g.beginPath(); g.arc(c, c, R, 0, Math.PI * 2); g.stroke();
    g.fillStyle = brass; g.font = `600 13px 'IBM Plex Sans', system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
    [[0, 0], [2, 90], [4, 180], [6, 270]].forEach(([i, az]) => { const [x, y] = P(-14, az); g.fillText(L.live.dirs[i], x, y); });
    g.textBaseline = 'alphabetic';
  }
  cv.addEventListener('click', (e) => { const r = cv.getBoundingClientRect(); const x = e.clientX - r.left, y = e.clientY - r.top; let best = null, bd = 1e9; for (const [hx, hy, href, rad] of hits) { const d = Math.hypot(hx - x, hy - y); if (d < rad && d < bd) { bd = d; best = href; } } if (best) location.href = best; });
  cv.addEventListener('pointermove', (e) => { const r = cv.getBoundingClientRect(); const x = e.clientX - r.left, y = e.clientY - r.top; cv.style.cursor = hits.some(([hx, hy, , rad]) => Math.hypot(hx - x, hy - y) < rad) ? 'pointer' : 'grab'; });
  slider.addEventListener('input', draw); $('[data-sky-now]', box).addEventListener('click', () => { slider.value = 0; draw(); });
  window.addEventListener('resize', resize); window.addEventListener('st-theme', draw); onPlace(draw);
  setInterval(() => { if (+slider.value === 0) draw(); }, 60000);
  slider.value = Math.min(720, Math.round((evening() - Date.now()) / 300000) * 5);
  resize();
})();
export { fromHorizon };

// Behind every page: a quiet field of stars that twinkle and drift a little with scrolling.
(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches; const cv = document.createElement('canvas'); cv.className = 'starfield'; cv.setAttribute('aria-hidden', 'true'); document.body.prepend(cv);
  const g = cv.getContext('2d'); let W = 0, H = 0, stars = [];
  const size = () => { const d = Math.min(devicePixelRatio || 1, 2); W = cv.width = innerWidth * d; H = cv.height = innerHeight * d; stars = Array.from({ length: Math.round((innerWidth * innerHeight) / 7000) }, () => ({ x: Math.random() * W, y: Math.random() * H * 1.6, r: (Math.random() ** 3 * 1.4 + 0.35) * d, p: Math.random() * 6.3, s: 0.6 + Math.random() * 1.8, z: 0.15 + Math.random() * 0.6 })); };
  const frame = (t) => {
    g.clearRect(0, 0, W, H); const sy = scrollY * (devicePixelRatio || 1); const red = document.documentElement.dataset.theme === 'red', paper = document.documentElement.dataset.theme === 'paper';
    if (!paper) for (const s of stars) { const y = ((s.y - sy * s.z) % (H * 1.6) + H * 1.6) % (H * 1.6); if (y > H) continue; const a = still ? 0.6 : 0.28 + 0.24 * Math.sin(t / 1000 * s.s + s.p); g.globalAlpha = a; g.fillStyle = red ? '#ff5a46' : '#dfe6ff'; g.beginPath(); g.arc(s.x, y, s.r, 0, 6.3); g.fill(); }
    g.globalAlpha = 1;
  };
  // Twinkling is cheap but not free: about 24 frames a second, and none at all while the tab is hidden.
  let last = 0, raf = 0; const loop = (t) => { raf = 0; if (document.hidden) return; if (t - last > 41) { last = t; frame(t); } raf = requestAnimationFrame(loop); };
  const wake = () => { if (!still && !raf && !document.hidden) raf = requestAnimationFrame(loop); };
  size(); addEventListener('resize', () => { size(); frame(performance.now()); }); addEventListener('scroll', () => still && frame(0), { passive: true }); addEventListener('st-theme', () => frame(performance.now()));
  document.addEventListener('visibilitychange', wake); frame(0); wake();
})();

// The Solar System from above. Angles are true heliocentric longitudes for the chosen day; distances are compressed
// (log scale) so Neptune and Mercury fit on one screen. Tap a planet to open its page.
$$('[data-orrery]').forEach((box) => {
  const cv = $('[data-orrery-canvas]', box), g = cv.getContext('2d'), slider = $('[data-orrery-days]', box), out = $('[data-orrery-date]', box), play = $('[data-orrery-play]', box);
  const focus = box.dataset.focus, here = box.dataset.here, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ORB = [['mercury', 0.387, 7], ['venus', 0.723, 10], ['earth', 1, 10.5], ['mars', 1.524, 8], ['jupiter', 5.203, 19], ['saturn', 9.537, 24], ['uranus', 19.19, 13], ['neptune', 30.07, 13]];
  const TINT = { mercury: '#b9b2a7', venus: '#f3e3bd', earth: '#6fa8ff', mars: '#e07a4d', jupiter: '#e5cfa8', saturn: '#e8d39a', uranus: '#a6e3ea', neptune: '#6f8df0' };
  const have = new Set((box.dataset.photos || '').split(' ')); const img = {}; for (const b of ['sun', ...ORB.map((o) => o[0])]) { if (!have.has(b)) { img[b] = {}; continue; } const i = new Image(); i.src = `/img/planets/${b}-200.webp`; i.onload = () => draw(); img[b] = i; }
  const bg = Array.from({ length: 160 }, () => [Math.random(), Math.random(), Math.random() * 0.9 + 0.2, Math.random()]);
  let W = 0, H = 0, d = 1, hits = [], playing = false;
  const size = () => { d = Math.min(devicePixelRatio || 1, 2); const r = cv.getBoundingClientRect(); W = r.width; H = Math.round(W * (W < 640 ? 1 : 0.56)); cv.style.height = `${H}px`; cv.width = W * d; cv.height = H * d; draw(); };
  const rad = (a, R) => R * (0.13 + 0.87 * Math.log1p(a * 2.4) / Math.log1p(30.07 * 2.4));
  function draw() {
    if (!W) return; const day = +slider.value, j = jd(new Date()) + day;
    g.setTransform(d, 0, 0, d, 0, 0); g.fillStyle = '#070918'; g.fillRect(0, 0, W, H);
    for (const [x, y, r, a] of bg) { g.globalAlpha = 0.25 + a * 0.5; g.fillStyle = '#dfe6ff'; g.fillRect(x * W, y * H, r, r); } g.globalAlpha = 1;
    const cx = W / 2, cy = H / 2, R = Math.min(W, H) / 2 - 18, squash = W < 640 ? 1 : 0.62; hits = [];
    const glow = g.createRadialGradient(cx, cy, 0, cx, cy, R * 0.5); glow.addColorStop(0, 'rgba(255,190,90,.22)'); glow.addColorStop(1, 'rgba(255,190,90,0)'); g.fillStyle = glow; g.fillRect(0, 0, W, H);
    for (const [b, a] of ORB) { const r = rad(a, R); g.beginPath(); g.ellipse(cx, cy, r * (W < 640 ? 1 : 1.55), r * squash * (W < 640 ? 1 : 1.55), 0, 0, Math.PI * 2); g.strokeStyle = b === focus || b === 'earth' ? 'rgba(244,181,106,.42)' : 'rgba(170,190,255,.14)'; g.lineWidth = b === focus ? 1.6 : 1; g.stroke(); }
    const sun = img.sun; const ss = 30; if (sun && sun.complete && sun.naturalWidth) { g.globalCompositeOperation = 'screen'; g.drawImage(sun, cx - ss, cy - ss, ss * 2, ss * 2); g.globalCompositeOperation = 'source-over'; }
    hits.push([cx, cy, ss, 'sun']);
    const kx = W < 640 ? 1 : 1.55, ky = squash * kx;
    const placed = ORB.map(([b, a, s]) => { const p = helio(b, j); const ang = Math.atan2(p[1], p[0]); const r = rad(a, R); return [b, cx + Math.cos(ang) * r * kx, cy - Math.sin(ang) * r * ky, s * (W < 640 ? 0.8 : 1)]; }).sort((p, q) => p[2] - q[2]);
    for (const [b, x, y, s] of placed) {
      const i = img[b]; const big = b === 'saturn' ? s * 1.9 : s;
      if (i.complete && i.naturalWidth) { g.globalCompositeOperation = 'screen'; g.drawImage(i, x - big, y - big, big * 2, big * 2); g.globalCompositeOperation = 'source-over'; }
      else { const gr = g.createRadialGradient(x - s / 3, y - s / 3, 1, x, y, s); gr.addColorStop(0, '#fff'); gr.addColorStop(0.25, TINT[b]); gr.addColorStop(1, '#1a0f0a'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, s, 0, 7); g.fill(); }
      if (b === focus || b === 'earth') { g.strokeStyle = b === 'earth' ? '#7fb2ff' : '#f4b56a'; g.lineWidth = 1.5; g.beginPath(); g.arc(x, y, s + 6, 0, 7); g.stroke(); }
      g.font = `${b === 'earth' || b === focus ? 600 : 500} 12px 'IBM Plex Sans', system-ui, sans-serif`; g.textAlign = 'center'; g.fillStyle = b === 'earth' ? '#cfe0ff' : 'rgba(236,230,218,.85)';
      g.fillText(L.planets.names[b], x, y + s + 17); if (b === 'earth' && here) { g.fillStyle = '#7fb2ff'; g.font = `600 11px 'IBM Plex Sans', system-ui, sans-serif`; g.fillText(here, x, y - s - 10); }
      hits.push([x, y, Math.max(s + 6, 16), b]);
    }
    out.textContent = fmtD(new Date(Date.now() + day * 86400000), { day: 'numeric', month: 'short', year: 'numeric' });
  }
  cv.addEventListener('click', (e) => { const r = cv.getBoundingClientRect(); const x = e.clientX - r.left, y = e.clientY - r.top; const h = hits.filter(([hx, hy, rr]) => Math.hypot(hx - x, hy - y) < rr).sort((a, b) => a[2] - b[2])[0]; if (h) location.href = `/${loc}/planets/${h[3]}/`; });
  cv.addEventListener('pointermove', (e) => { const r = cv.getBoundingClientRect(); const x = e.clientX - r.left, y = e.clientY - r.top; cv.style.cursor = hits.some(([hx, hy, rr]) => Math.hypot(hx - x, hy - y) < rr) ? 'pointer' : 'default'; });
  slider.addEventListener('input', draw); $('[data-orrery-today]', box).addEventListener('click', () => { slider.value = 0; draw(); });
  const tick = () => { if (!playing) return; let v = +slider.value + 3; if (v > +slider.max) v = +slider.min; slider.value = v; draw(); requestAnimationFrame(tick); };
  play.addEventListener('click', () => { playing = !playing; play.setAttribute('aria-pressed', playing); play.textContent = playing ? play.dataset.pause : play.dataset.play; if (playing) requestAnimationFrame(tick); });
  if (still) play.hidden = true;
  new ResizeObserver(size).observe(cv);
});

// Earth page: today's distance from the Sun (it swings between 0.983 AU in early January and 1.017 AU in early July).
$$('[data-earth]').forEach((el) => { const p = helio('earth', jd(new Date())); $('[data-earth-dist]', el).textContent = el.dataset.tpl.replace('%d', nfmt(Math.hypot(...p), 4)); });
