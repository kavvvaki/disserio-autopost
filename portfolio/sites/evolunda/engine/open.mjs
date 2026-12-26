// The tree of the site: topology of the Open Tree of Life, ages of our own list of papers. Works the same on the server and in the browser.
import { NODES } from './tree.mjs';
export function forest(D) {
  const N = D.n.map((x) => x.slice()), S = { ...D.s }, kids = N.map(() => []); N.forEach((x, i) => { if (x[0] >= 0) kids[x[0]].push(i); }); const tips = N.map(() => []); for (const k in S) tips[S[k][0]].push(k);
  const path = (k) => { const o = []; let x = typeof k === 'number' ? k : S[k][0]; while (x >= 0) { o.push(x); x = N[x][0]; } return o; };
  const meet = (l) => { const A = [...new Set(l)].map(path); return A[0].find((x) => A.every((p) => p.includes(x))); };
  const own = (i) => N[i][1], date = (i) => (own(i) ? NODES[own(i)] : null); // [parent, least, most, source]
  const under = (i) => { const o = [...tips[i]]; for (const c of kids[i]) o.push(...under(c)); return o; };
  const low = (i) => { let m = null; const go = (x) => { for (const c of kids[x]) { const d = date(c); if (d && d[1] != null) m = Math.max(m ?? 0, d[1]); else go(c); } }; go(i); return m; };
  /** [least, most, source or '', dated by its own paper] in millions of years */
  const age = (i) => { const d = date(i); if (d) return [d[1], d[2], d[3], d[3] !== 'N']; const up = path(i).slice(1).find((x) => date(x)); return [low(i), up === undefined ? 4519 : date(up)[2], '', false]; };
  const mid = (i) => { const M = (mid.c ||= {}); if (M[i]) return M[i]; const [a, b] = age(i), p = N[i][0]; let m = a == null ? b * .6 : (a + b) / 2; if (p >= 0) m = Math.min(m, mid(p) * .95); return (M[i] = m); };
  const clade = (i) => { if (N[i][2]) return [N[i][2], true]; for (const x of path(i)) { if (x !== i && N[x][2]) return [N[i][4] || N[x][2], false]; if (N[x][4]) return [N[x][4], false]; } return ['', false]; };
  /** The nearest relatives: living things sorted by how soon the lines meet. */
  const kin = (k, n = 6) => { const o = []; for (const x of path(k)) { for (const s of under(x)) if (s !== k && !o.includes(s)) o.push(s); if (o.length >= n) break; } return o.slice(0, n); };
  /** A species that is not on the list: its lineage as numbers of the Open Tree. It is put on the edge where its nearest known clade lies. */
  const guest = (key, sci, lineage, ott) => { if (S[key]) return true; const o = lineage.find((x) => x in D.e); if (o === undefined) return false; let b = D.e[o]; if (typeof b === 'string') { if (!S[b]) return false; const p = S[b][0]; N.push([p, '', '', 0, '']); const i = N.length - 1; kids.push([]); tips.push([b]); tips[p] = tips[p].filter((x) => x !== b); kids[p].push(i); S[b] = [i, ...S[b].slice(1)]; b = i; } else if (N[b][3] !== o) { const p = N[b][0]; if (p >= 0) { N.push([p, '', '', 0, '']); const i = N.length - 1; kids.push([b]); tips.push([]); kids[p] = kids[p].filter((x) => x !== b).concat(i); N[b][0] = i; b = i; } } S[key] = [b, sci, ott, 0, '', 2]; tips[b].push(key); mid.c = {}; return true; };
  return { N, S, kids, tips, path, meet, date, own, under, age, mid, clade, kin, guest };
}
const T0 = 4300; /** 0 = today, 1 = the first cells: a compressed scale. */
export const deep = (t) => Math.log(1 + t / 30) / Math.log(1 + T0 / 30);
/** Company for the picture: well-known living things from the branches that leave the chosen lines. */
const STAR = 'chimp mouse dog elephant chicken lizard frog tuna shark starfish octopus bee spider jellyfish mushroom yeast oak wheat pine moss archaeon bacterium whale kangaroo crocodile sunflower amoeba cow bat rabbit'.split(' ');
export function cast(F, pick, n = 9) {
  const o = [...pick], used = new Set(), lca = pick.length > 1 ? F.meet(pick) : null, add = (at, k) => { if (used.has(at) || o.includes(k) || !F.S[k]) return false; used.add(at); o.push(k); return true; };
  const sides = pick.map((k) => { const p = F.path(k), i = p.indexOf(lca), own = i > 0 ? p.slice(0, i) : p, L = []; for (const s of STAR) { if (o.includes(s) || !F.S[s]) continue; const at = F.path(s).find((x) => own.includes(x)); if (at !== undefined && !L.some((y) => y[0] === at)) L.push([at, s, own.indexOf(at)]); } L.sort((x, y) => x[2] - y[2]); const want = Math.max(1, Math.floor((n - 2) / pick.length)); return L.length <= want ? L : Array.from({ length: want }, (_, q) => L[Math.round(q * (L.length - 1) / Math.max(1, want - 1))]); });
  for (const L of sides) for (const [at, k] of L) add(at, k); if (lca != null) for (const s of STAR) { if (o.length >= pick.length + n) break; const at = F.path(s).find((x) => F.path(lca).includes(x)); if (at !== undefined && at !== lca) add(at, s); } return o;
}
/** Places of everything for a picture W × H: tips on top, time goes down. */
export function draw(F, show, pick, W, H, P = [118, 34, 34, 34]) {
  const [t, r, b, l] = P, set = new Set(show), sub = {}, count = (i) => { const s = F.tips[i].filter((k) => set.has(k)), c = F.kids[i].map((x) => [x, count(x)]).filter((x) => x[1]); sub[i] = [s, c.map((x) => x[0])]; return s.length + c.reduce((a, x) => a + x[1], 0); }, root = F.path(show[0]).at(-1); count(root);
  const size = (x) => (typeof x === 'string' ? 1 : [...sub[x][0], ...sub[x][1]].reduce((a, y) => a + size(y), 0)), has = (x) => (typeof x === 'string' ? pick.includes(x) : [...sub[x][0], ...sub[x][1]].some(has)), order = [], node = {}, edge = [];
  const skip = (i) => { let x = i; for (;;) { const [s, c] = sub[x]; if (s.length + c.length !== 1) return x; if (s.length) return s[0]; x = c[0]; } };
  const tip = (k) => { order.push(k); }; const walk = (x) => { if (typeof x === 'string') { tip(x); return; } const L = [...sub[x][0], ...sub[x][1].map(skip)]; L.sort((p, q) => size(p) - size(q)); const M = []; L.forEach((y, i) => (i % 2 ? M.push(y) : M.unshift(y))); node[x] = { ch: M }; M.forEach(walk); }; const top = skip(root); walk(top);
  const step = (W - l - r) / Math.max(1, order.length - 1), pos = {}; order.forEach((k, i) => { pos[k] = [order.length > 1 ? l + step * i : W / 2, t]; }); const put = (x) => { if (typeof x === 'string') return pos[x]; const c = node[x].ch.map(put); const xs = c.map((q) => q[0]); return (pos[x] = [(Math.min(...xs) + Math.max(...xs)) / 2, t + (H - t - b) * deep(F.mid(x))]); }; put(top);
  const lines = Object.fromEntries(pick.map((k) => [k, new Set([k, ...F.path(k)])])), lca = pick.length > 1 ? F.meet(pick) : null, below = lca == null ? new Set() : new Set(F.path(lca)); for (const x in node) for (const c of node[x].ch) { const on = pick.filter((k) => lines[k].has(typeof c === 'string' ? c : +c)); edge.push({ from: +x, to: c, a: pos[x], b: pos[c], on: lca != null && (below.has(+x) && below.has(+c)) ? ['trunk'] : on }); }
  return { order, pos, nodes: Object.keys(node).map(Number), edge, lca, top, y: (m) => t + (H - t - b) * deep(m), step };
}
