// Words about branching points: the same on the server and in the browser.
import { when } from './when.mjs'; import { deep } from './open.mjs';
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'), fill = (s, o) => s.replace(/\{(\w+)\}/g, (_, k) => o[k] ?? ''), Up = (s) => s[0].toUpperCase() + s.slice(1);
/** o: {F, X: words of the tree, t: words of time, n: words of our nodes, s: names, cl: names of clades, nf, src: {letter: [title, address]}, v: version} */
export function talk({ F, X, t, n, s, cl, nf, src, v }) {
  const P = X.panel, span = (m) => (m >= 1000 ? `${nf(m / 1000, 1)} ${X.tree.bya}` : `${nf(m, m < 10 ? 1 : 0)} ${X.tree.mya}`), clade = (l) => cl[l] || l;
  const node = (i) => { const o = F.own(i); if (o && n[o]) return n[o][0]; const [l, exact] = F.clade(i); return exact ? Up(clade(l)) : Up(fill(P.in, { g: clade(l) })); };
  const age = (i) => { const d = F.date(i), [a, b] = F.age(i); if (d) return when([d[1], d[2]], t, nf); return a == null ? Up(fill(P.younger, { b: span(b) })) : `${Up(fill(P.older, { a: span(a) }))}, ${fill(P.younger, { b: span(b) })}`; };
  const name = (k) => s[k] || F.S[k]?.[1] || k, at = (m) => (deep(m) * 100).toFixed(2);
  const range = (i) => { const [a, b] = F.age(i), x = +at(a ?? 0), y = +at(b); return `<div class="rng" aria-hidden="true"><i style="inset-inline-start:${x}%;width:${(y - x).toFixed(2)}%"></i><span style="inset-inline-start:0">${esc(X.tree.now)}</span><span style="inset-inline-start:${at(500)}%">${esc(span(500))}</span><span style="inset-inline-start:100%">${esc(span(4300))}</span></div>`; };
  const why = (i) => { const d = F.date(i), q = d && src[d[3]]; return q ? `<p>${fill(esc(P.whyT), { s: `<a href="${q[1]}" target="_blank" rel="noopener">${esc(q[0])}</a>` })}</p><p>${esc(fill(P.topo, { v }))}</p>` : `<p>${esc(P.near)}</p><p>${esc(fill(P.whyN, { v }))}</p>`; };
  const gifts = (i, m = 3) => { const o = []; for (const x of F.path(i)) { const k = F.own(x); if (k && n[k] && !o.includes(k)) o.push(k); } return o.slice(0, m).map((k) => n[k]); };
  /** The panel at the side: the common ancestor of the chosen ones, or any branching point that was pressed. */
  const panel = (pick, i, lca) => { const main = i === lca, d = F.date(i), sure = d && src[d[3]];
    return `<p class="k">${esc(main ? P.h : P.node)}</p><h2>${esc(node(i))}</h2><p class="age">${esc(age(i))}</p>${range(i)}<p class="dot${sure ? '' : ' m'}"><span>${esc(P.trust)}: ${esc(sure ? P.hi : P.mid)}</span></p>${main ? `<p class="stp"><b>${esc(fill(P.steps, { n: '' }).trim())}</b>${pick.map((k, q) => `<span class="c${q}">${esc(Up(name(k)))}: ${F.path(k).indexOf(i)}</span>`).join('')}</p>` : `<p><button type="button" class="lk" data-a="back">${esc(P.back)}</button></p>`}
<details open><summary>${esc(P.what)}</summary>${gifts(i).map(([h, x]) => `<p><b>${esc(h)}.</b> ${esc(x)}</p>`).join('')}</details><details><summary>${esc(P.why)}</summary>${why(i)}<p>${esc(P.not)}</p></details>`; };
  return { node, age, name, range, why, gifts, panel, span, clade };
}
