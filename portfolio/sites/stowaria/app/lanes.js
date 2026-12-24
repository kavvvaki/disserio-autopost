import { $, C, base, calm, lane, ways } from './common.js';
import { chart } from './map.js';
base().then((D) => { const M = chart($('#map'), D.land, { calm, names: C.names }), by = {}; for (const [a, b, g, c, t] of C.lanes) (by[b] ||= []).push([a, g, c, t]); const L = []; for (const b in by) { const w = ways(D, b, by[b].map(([a, g]) => [a, g])); by[b].forEach(([a, , c, t], i) => { const l = lane(w[i], { w: 3, color: c, box: c, iso: a, tag: t }); if (l) L.push(l); }); } M.show({ to: C.to, cap: C.to && D.W[C.to].cap, lanes: L }); window.sw = { M }; document.body.classList.add('live'); });
