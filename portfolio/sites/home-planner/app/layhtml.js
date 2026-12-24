// Markup of one layout card, shared by the server render and the browser so both look identical.
import { planSVG } from './mini.js';
import { facts, keyIndex } from './variants.js';

const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const fill = (s, v) => String(s).replace(/\{(\w+)\}/g, (m, k) => (v[k] != null ? v[k] : m));

export function layoutCardHTML(plan, lay, i, { Y, names, path, type }) {
  const f = facts(plan);
  const k = plan.items[keyIndex(plan.items, type, plan.units)];
  const name = names[k?.t] || k?.t || '';
  const chk = [[f.path, fill(Y.path, { path })], [f.door, Y.door], [f.zones, Y.zones], [f.window, Y.window]].map(([ok, t]) => `<li class="${ok ? 'ok' : 'no'}">${esc(t)}</li>`).join('');
  return `<article class="lay-card"><div class="lay-plan">${planSVG(plan, { names, a: f.a })}</div>
<div class="lay-body"><p class="lay-n">${esc(fill(Y.pick, { n: i + 1 }))} · ${esc(fill(Y.free, { n: f.free }))}</p><h3>${esc(name)} <span>${esc(Y.wall[lay.wall] || '')}</span></h3>
<ul class="lay-checks">${chk}</ul>
<div class="lay-act"><button class="btn primary sm" type="button" data-open="${i}">${esc(Y.open)}</button><button class="btn ghost sm" type="button" data-png="${i}">${esc(Y.png)}</button></div></div></article>`;
}
