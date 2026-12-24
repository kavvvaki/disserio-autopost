// Wording of "Will it fit?" answers, shared by the server render and the browser.
const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const fill = (s, v) => String(s).replace(/\{(\w+)\}/g, (m, k) => (v[k] != null ? v[k] : m));
export const fitText = {
  door(F, r, u, cv) {
    if (r.ok) return { cls: 'ok', html: `<b>${esc(fill(F.doorOk, { p: cv(r.face[0]), q: cv(r.face[1]), gap: cv(r.gap), u }))}</b>${r.tilt ? ` <span>${esc(F.doorSide)}</span>` : ''}` };
    return { cls: 'no', html: `<b>${esc(fill(F.doorNo, { miss: cv(r.miss), u }))}</b>` };
  },
  corner(F, r, u, cv) {
    if (r.ok) { const m = r.way; return { cls: 'ok', html: `<b>${esc(m.onEnd ? fill(F.cornerEnd, { up: cv(m.up), u }) : fill(F.cornerFlat, { w: cv(m.w), lim: cv(m.lim), L: cv(m.L), u }))}</b>` }; }
    if (!r.ways.length) return { cls: 'no', html: `<b>${esc(F.cornerLow)}</b>` };
    if (r.wide) return { cls: 'no', html: `<b>${esc(fill(F.cornerWide, { w: cv(r.wide), u }))}</b>` };
    return { cls: 'no', html: `<b>${esc(fill(F.cornerNo, { miss: cv(Math.max(1, r.miss)), u }))}</b>` };
  },
  stand(F, r, u, cv, ceiling) {
    const main = r.ceilOk ? fill(F.standOk, { diag: cv(r.diag), spare: cv(Math.max(0, r.spare)), u }) : fill(F.standNo, { min: cv(r.minCeiling), ceiling: cv(ceiling), short: cv(r.minCeiling - ceiling), u });
    const niche = r.nicheOk == null ? '' : ` <span>${esc(r.nicheOk ? fill(F.nicheOk, { gap: cv(r.nicheGap), u }) : fill(F.nicheNo, { gap: cv(-r.nicheGap), u }))}</span>`;
    return { cls: r.ceilOk && r.nicheOk !== false ? 'ok' : 'no', html: `<b>${esc(main)}</b>${niche}` };
  },
};
