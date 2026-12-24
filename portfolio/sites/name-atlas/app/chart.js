// Line chart for official births (browser version of render.lineChart) with hover read-out and peak labels.
import { esc, nf, U, fill } from './core.js';

export function drawChart(el, series, { y0, y1, metric = 's', label = '' } = {}) {
  const all = series.flatMap((s) => s.pts.filter((p) => p[1] != null && p[0] >= y0 && p[0] <= y1));
  if (!all.length) { el.innerHTML = ''; return; }
  const w = Math.max(320, el.clientWidth - 40), h = Math.max(220, Math.min(420, w * 0.42));
  const vmax = Math.max(...all.map((p) => p[1])) * 1.1 || 1;
  const L = 52, R = 16, T = 18, B = 28; const W = w - L - R, H = h - T - B;
  const X = (y) => L + ((y - y0) / Math.max(1, y1 - y0)) * W, Y = (v) => T + H - (v / vmax) * H;
  const span = y1 - y0; const step = span > 90 ? 20 : span > 40 ? 10 : span > 15 ? 5 : 1;
  const ticks = []; for (let y = Math.ceil(y0 / step) * step; y <= y1; y += step) ticks.push(y);
  const vt = [0, vmax / 2, vmax];
  const path = (pts) => { let d = '', pen = false; for (const [y, v] of pts) { if (y < y0 || y > y1) continue; if (v == null) { pen = false; continue; } d += `${pen ? 'L' : 'M'}${X(y).toFixed(1)},${Y(v).toFixed(1)}`; pen = true; } return d; };
  const peaks = series.map((s) => { let b = null; for (const p of s.pts) if (p[1] != null && p[0] >= y0 && p[0] <= y1 && (!b || p[1] > b[1])) b = p; return b; });
  el.innerHTML = `<svg class="chart" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)}">
${vt.map((v) => `<line class="gy" x1="${L}" x2="${w - R}" y1="${Y(v)}" y2="${Y(v)}"/><text class="ty" x="${L - 6}" y="${Y(v) + 4}">${nf.format(Math.round(v))}</text>`).join('')}
${ticks.map((y) => `<text class="tx" x="${X(y)}" y="${h - 8}">${y}</text>`).join('')}
${series.map((s) => `<path class="ln" d="${path(s.pts)}" stroke="${s.color}" pathLength="1" style="stroke-dasharray:1;animation:draw .7s cubic-bezier(.2,.8,.2,1)"/>`).join('')}
${peaks.map((p, i) => (p ? `<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="4" fill="${series[i].color}"/><text class="pk" x="${Math.min(w - 60, X(p[0]) + 6)}" y="${Math.max(12, Y(p[1]) - 8)}">${esc(fill(U.trends.peak, { y: p[0] }))}</text>` : '')).join('')}
<line class="hov" x1="0" x2="0" y1="${T}" y2="${T + H}" visibility="hidden"/>
</svg><style>@keyframes draw{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}</style>`;
  const svg = el.querySelector('svg'); const hov = svg.querySelector('.hov'); let tip = el.querySelector('.ttip');
  if (!tip) { tip = document.createElement('div'); tip.className = 'ttip'; tip.hidden = true; el.append(tip); }
  svg.addEventListener('pointermove', (e) => {
    const r = svg.getBoundingClientRect(); const x = ((e.clientX - r.left) / r.width) * w; const yr = Math.round(y0 + ((x - L) / W) * (y1 - y0));
    if (yr < y0 || yr > y1) return; hov.setAttribute('x1', X(yr)); hov.setAttribute('x2', X(yr)); hov.setAttribute('visibility', 'visible');
    const rows = series.map((s) => { const p = s.pts.find((q) => q[0] === yr); return p && p[1] != null ? `<div><i style="background:${s.color}"></i>${esc(s.name)}: <b>${nf.format(p[1])}</b></div>` : ''; }).join('');
    tip.innerHTML = `<b>${yr}</b>${rows || ''}`; tip.hidden = !rows; const px = (X(yr) / w) * r.width; tip.style.left = `${Math.min(r.width - 180, px + 26)}px`; tip.style.top = '20px';
  });
  svg.addEventListener('pointerleave', () => { hov.setAttribute('visibility', 'hidden'); tip.hidden = true; });
}
