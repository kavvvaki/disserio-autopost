// Which animals can live together: plain rules over the numbers of each species. Nothing here is a guarantee; every rule is named on the page.
export const litres = (k) => k.l * k.w * k.h / 1000;
// Fights: aggressive kinds against peaceful ones; a lone surface fish (betta) also attacks long fins and rivals at the surface.
/** Water that really fits: 3 cm under the rim, minus the layer on the bottom. */
export const water = (k) => k.l * k.w * Math.max(0, k.h - 3 - (k.sub ?? 5)) / 1000;
export const cut = (list, key) => list.reduce((r, s) => (s[key] ? [Math.max(r[0], s[key][0]), Math.min(r[1], s[key][1])] : r), [-99, 99]);
/** Load: adult centimetres per litre; big fish count more because their body grows in three directions. 100 % is one centimetre of small fish per litre. */
export const load = (k, stock, by) => stock.reduce((n, [id, c]) => { const s = by.get(id), f = s.shape === 'shrimp' || s.shape === 'snail' ? 0.15 : Math.max(1, s.cm / 8); return n + c * s.cm * f; }, 0) / Math.max(1, water(k)) * 100;
const worst = (list, key) => { const v = list.filter((s) => s[key]), hi = [...v].sort((a, b) => b[key][0] - a[key][0])[0], lo = [...v].sort((a, b) => a[key][1] - b[key][1])[0]; return [hi.id, lo.id]; };
export function judge(k, stock, by) {
  const S = stock.map(([id, n]) => ({ ...by.get(id), n })), out = [], add = (lvl, rule, a, b, v) => out.push({ lvl, rule, a, b, v }), L = litres(k), fish = (s) => s.shape !== 'shrimp' && s.shape !== 'snail';
  const t = cut(S, 't'), ph = cut(S, 'ph'); if (S.length > 1 && t[1] - t[0] < 1) add(2, 'temp', ...worst(S, 't')); if (ph[0] > ph[1]) add(2, 'ph', ...worst(S, 'ph'));
  for (const s of S) { if (s.litres && s.litres > L * 1.02) add(2, 'litres', s.id, null, s.litres); if (fish(s) && s.cm * 5 > k.l) add(2, 'length', s.id, null, Math.ceil(s.cm * 5)); if (s.group && s.n < s.group) add(1, 'group', s.id, null, s.group); if (s.tr.includes('o') && s.n > 1) add(2, 'one', s.id); }
  for (const a of S) for (const b of S) { if (a.id === b.id) continue; if ((a.tr.includes('h') && a.cm >= b.cm * 3) || (!fish(b) && b.shape === 'shrimp' && fish(a) && !a.tr.includes('g') && a.cm >= 8)) add(2, 'eats', a.id, b.id); else if (fish(b) && ((a.tr.includes('a') && !b.tr.includes('a')) || (a.tr.includes('o') && a.zone === 't' && (b.tr.includes('l') || (b.zone === 't' && b.tr.includes('t')))))) add(1, 'fights', a.id, b.id); if (a.tr.includes('n') && b.tr.includes('l')) add(1, 'nips', a.id, b.id); }
  const p = load(k, stock, by); if (p > 100) add(2, 'load', null, null, Math.round(p)); else if (p > 80) add(1, 'full', null, null, Math.round(p));
  return { out: out.sort((x, y) => y.lvl - x.lvl), t: S.some((s) => s.t) && t[0] <= t[1] ? t : null, ph: S.some((s) => s.ph) && ph[0] <= ph[1] ? ph : null, load: p, ok: S.length > 0 && !out.length };
}
/** Species that could join: they add no new warning. */
export const friends = (k, stock, all, by) => { const base = judge(k, stock, by).out.length; return all.filter((s) => !stock.some(([id]) => id === s.id)).filter((s) => judge(k, [...stock, [s.id, s.group || 1]], by).out.length <= base); };
export const pack = (k, stock) => `${k.l}x${k.w}x${k.h}~${stock.map(([i, n]) => `${i}.${n}`).join('~')}`;
export const unpack = (s, by) => { const [d, ...r] = s.split('~'), m = d.match(/^(\d{2,3})x(\d{2,3})x(\d{2,3})$/); if (!m) return null; const lim = (v, a, b) => Math.min(b, Math.max(a, +v)); return { k: { l: lim(m[1], 30, 200), w: lim(m[2], 20, 80), h: lim(m[3], 20, 80) }, stock: r.map((x) => x.split('.')).filter(([i, n]) => by.has(i) && +n > 0).map(([i, n]) => [i, Math.min(60, Math.round(+n))]) }; };
