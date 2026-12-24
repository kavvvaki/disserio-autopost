import { $, $$, C, COLOR, N, T, base, book, calm, esc, fill, lane, mine, store, trade, up, ways } from './common.js';
import { chart } from './map.js';
const h = () => location.hash.slice(1).split('-'); let D, M, to = '', good = 'coffee';
async function draw(first) {
  const me = `${good}${to}`, t = await trade(to).catch(() => null); if (me !== `${good}${to}`) return; if (!t) return; const r = t[good]; $('#good').textContent = up(C.g[good]); $('#fact').textContent = C.f[good]; $$('.box').forEach((b) => b.setAttribute('aria-pressed', b.dataset.g === good)); $('#more').href = `${C.goods}${good}/`; $('#all').href = `${C.country}${to.toLowerCase()}/`; $('#sum').hidden = $('#fromh').hidden = !r; $('#no').hidden = !!r;
  const S = r ? r[2].slice(0, 3) : [], w = ways(D, to, S.map(([c]) => [c, good])); if (r) $('#sum').innerHTML = `<b>${esc(N.usd(r[0]))}</b> <span>${esc(N.tons(r[1]))}, ${esc(N.head(r[1], D.W[to].pop))}</span>`;
  $('#from').innerHTML = S.map(([c, p], i) => `<li style="--p:${p}"><b>${esc(C.names[c])}</b><em>${esc(N.pct(p))}</em><i></i><small>${w[i].mode === 'none' ? esc(C.u.none) : `${esc(C.u[w[i].mode])}, ${esc(N.km(w[i].km))}, ${esc(N.time(w[i]))}`}</small></li>`).join('');
  const g = C.group[good]; M.show({ to, cap: D.W[to].cap, lanes: S.map(([c, p], i) => lane(w[i], { w: Math.max(2.5, Math.min(9, p / 7)), color: i ? '#fff6ea' : '#ff4a2b', box: COLOR[g], iso: c, tag: `${C.names[c]} ${N.pct(p)}` })).filter(Boolean) }); if (!first) history.replaceState(null, '', `#${good}-${to}`);
}
$$('.box').forEach((b) => b.onclick = () => { good = b.dataset.g; draw(); }); $('#to').onchange = (e) => { to = e.target.value; store.set('to', to); draw(); };
$('#copy').onclick = async (e) => { const u = `${location.origin}${location.pathname}#${good}-${to}`; try { await navigator.clipboard.writeText(u); } catch { prompt('', u); } e.target.textContent = T.done; setTimeout(() => { e.target.textContent = T.copy; }, 1800); };
addEventListener('hashchange', () => { const [g, c] = h(); if (C.g[g]) good = g; if (C.names[c]) $('#to').value = to = c; draw(true); });
Promise.all([base(), mine()]).then(async ([d, c]) => { D = d; const [g, k] = h(); if (C.g[g]) good = g; to = C.names[k] ? k : c; $('#to').value = to; M = chart($('#map'), D.land, { calm, names: C.names, onpick: (x) => { $('#to').value = to = x; store.set('to', x); draw(); } }); window.sw = { M, D, now: () => [good, to], book }; await draw(true); document.body.classList.add('live'); });
