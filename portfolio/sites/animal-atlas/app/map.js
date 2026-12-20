// Range map: Natural Earth countries (public domain) + present/former range + GBIF record grid. Loaded on demand.
import { geoNaturalEarth1, geoPath, geoGraticule10 } from 'd3-geo';
import { select } from 'd3-selection';
import { zoom, zoomIdentity } from 'd3-zoom';
import 'd3-transition';

export async function mount(el, D) {
  const canvas = el.querySelector('.map-canvas'); const tip = el.querySelector('.map-tip');
  const geo = await (await fetch('/assets/geo/countries.json')).json();
  const W = 1200, H = 640;
  const proj = geoNaturalEarth1().fitExtent([[10, 10], [W - 10, H - 10]], { type: 'Sphere' });
  const path = geoPath(proj);
  const present = new Set(D.present); const former = D.former || {};
  let names; try { names = new Intl.DisplayNames([D.loc, 'en'], { type: 'region' }); } catch { names = null; }
  const nameOf = (f) => { try { return (names && f.properties.iso && f.properties.iso !== '-99' && names.of(f.properties.iso)) || f.properties.name; } catch { return f.properties.name; } };
  const svg = select(canvas).append('svg').attr('viewBox', `0 0 ${W} ${H}`).attr('preserveAspectRatio', 'xMidYMid meet').attr('tabindex', 0).attr('aria-label', el.getAttribute('aria-label'));
  svg.append('defs').html('<pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="rgba(224,96,58,.16)"/><line x1="0" y1="0" x2="0" y2="6" stroke="rgba(224,96,58,.85)" stroke-width="2"/></pattern><radialGradient id="glow"><stop offset="0" stop-color="#38d9e8" stop-opacity=".9"/><stop offset="1" stop-color="#38d9e8" stop-opacity="0"/></radialGradient>');
  const g = svg.append('g');
  g.append('path').attr('class', 'graticule').attr('d', path(geoGraticule10()));
  g.append('path').attr('d', path({ type: 'Sphere' })).attr('fill', 'none').attr('stroke', 'rgba(56,217,232,.18)');
  const lands = g.append('g').selectAll('path').data(geo.features).join('path')
    .attr('class', (f) => `land${present.has(f.properties.iso) ? ' present' : former[f.properties.iso] ? ' former' : ''}`)
    .attr('d', path).attr('data-iso', (f) => f.properties.iso);
  const cells = D.cells || { recent: [], old: [], byIso: {} };
  const maxN = Math.max(1, ...cells.recent.map((c) => c[2]));
  const rad = (n, k) => (1.4 + Math.sqrt(n / maxN) * 7) * k;
  const hexes = g.append('g').selectAll('circle').data(cells.recent).join('circle').attr('class', 'hex')
    .attr('cx', (c) => proj([c[0], c[1]])[0]).attr('cy', (c) => proj([c[0], c[1]])[1]).attr('r', (c) => rad(c[2], 1)).attr('opacity', (c) => 0.35 + 0.55 * Math.sqrt(c[2] / maxN));
  const olds = g.append('g').selectAll('circle').data(cells.old).join('circle').attr('class', 'old')
    .attr('cx', (c) => proj([c[0], c[1]])[0]).attr('cy', (c) => proj([c[0], c[1]])[1]).attr('r', 2.2).attr('opacity', 0.85);
  el.querySelector('.map-skel')?.remove();

  // zoom & pan
  let k = 1;
  const z = zoom().scaleExtent([1, 14]).translateExtent([[-200, -100], [W + 200, H + 100]]).on('zoom', (e) => {
    g.attr('transform', e.transform); k = e.transform.k;
    hexes.attr('r', (c) => rad(c[2], 1 / Math.sqrt(k))); olds.attr('r', 2.2 / Math.sqrt(k));
  });
  svg.call(z).on('dblclick.zoom', null);
  const fly = ([[x0, y0], [x1, y1]], ms = 900) => {
    const [a, b] = [proj([x0, y1]), proj([x1, y0])];
    const s = Math.min(14, 0.92 / Math.max((b[0] - a[0]) / W, (b[1] - a[1]) / H));
    const t = zoomIdentity.translate(W / 2, H / 2).scale(s).translate(-(a[0] + b[0]) / 2, -(a[1] + b[1]) / 2);
    svg.transition().duration(matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : ms).call(z.transform, t);
    el.querySelectorAll('[data-focus]').forEach((x) => x.classList.toggle('on', x.dataset.focus === cur));
  };
  let cur = 'africa';
  el.querySelectorAll('[data-focus]').forEach((b) => b.addEventListener('click', () => { cur = b.dataset.focus; fly(D.focus[cur]); }));
  el.querySelectorAll('[data-zoom]').forEach((b) => b.addEventListener('click', () => svg.transition().duration(350).call(z.scaleBy, +b.dataset.zoom > 0 ? 1.6 : 1 / 1.6)));
  svg.on('keydown', (e) => { const d = { ArrowLeft: [40, 0], ArrowRight: [-40, 0], ArrowUp: [0, 40], ArrowDown: [0, -40] }[e.key]; if (d) { e.preventDefault(); svg.transition().duration(200).call(z.translateBy, d[0] / k, d[1] / k); } if (e.key === '+' || e.key === '=') svg.call(z.scaleBy, 1.4); if (e.key === '-') svg.call(z.scaleBy, 1 / 1.4); });
  setTimeout(() => fly(D.focus.africa, 1400), 150);

  // layers
  el.querySelectorAll('[data-layer]').forEach((c) => { const set = () => el.classList.toggle(`hide-${c.dataset.layer}`, !c.checked); c.addEventListener('change', set); set(); });

  // tooltip
  const fmt = (n) => { try { return new Intl.NumberFormat(D.loc).format(n); } catch { return String(n); } };
  const place = (e) => { const b = el.getBoundingClientRect(); let x = e.clientX - b.left, y = e.clientY - b.top; if (x > b.width - 280) x -= 290; if (y > b.height - 140) y -= 150; tip.style.left = `${x}px`; tip.style.top = `${y}px`; };
  lands.on('pointermove', function (e, f) {
    const iso = f.properties.iso; const st = present.has(iso) ? `<span class="st"><i class="sw present"></i>${D.t.present}</span>` : former[iso] ? `<span class="st"><i class="sw former"></i>${D.t.former}</span><span>${former[iso]}</span>` : '';
    const n = cells.byIso?.[iso]; const rec = n ? `<span class="st"><i class="sw recent"></i>${fmt(n[0])} ${D.t.records}${n[1] ? ` · <i class="sw old"></i>${fmt(n[1])}` : ''}</span>` : '';
    tip.innerHTML = `<b>${nameOf(f)}</b>${st}${rec}`; tip.hidden = false; place(e);
  }).on('pointerleave', () => { tip.hidden = true; });
  hexes.on('pointermove', (e, c) => { tip.innerHTML = `<b>${fmt(c[2])} ${D.t.records}</b><span class="st"><i class="sw recent"></i>${D.t.recent}</span>`; tip.hidden = false; place(e); }).on('pointerleave', () => { tip.hidden = true; });
}
