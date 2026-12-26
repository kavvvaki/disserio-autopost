import { $, C, base, calm, saved } from './common.js';
import { chart } from './map.js';
base().then((D) => { const M = chart($('#map'), D.land, { calm, names: C.names, onpick: (x) => { if (x !== C.to) location.href = `../${x.toLowerCase()}/`; } }); M.show({ to: C.to, cap: D.W[C.to].cap, toTag: C.names[C.to], lanes: C.lanes.map(([a], i) => ({ pts: [D.W[a].cap, D.W[C.to].cap], mode: 'flow', w: i < 3 ? 5 : 3, color: i ? 'ink' : 'red', iso: a, tag: i < 6 ? C.names[a] : '' })) }); window.sw = { M }; document.body.classList.add('live'); });
$('#save').onclick = (e) => { saved.add({ n: e.target.dataset.n, u: e.target.dataset.u }); e.target.disabled = true; };
