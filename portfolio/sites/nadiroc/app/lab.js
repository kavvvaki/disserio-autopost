// Shared by the experiments: redraw only while the picture is on the screen.
import { $, $$, T, C, nf, fill, calm } from './common.js';
export { $, $$, T, C, nf, fill, calm };
export const S = 'http://www.w3.org/2000/svg', el = (n, a = {}, t) => { const e = document.createElementNS(S, n); for (const k in a) e.setAttribute(k, a[k]); if (t !== undefined) e.textContent = t; return e; };
export function loop(node, f) { let id = 0, on = false, was = 0; const run = (t) => { id = 0; const dt = Math.min(.1, (t - was) / 1000); was = t; if (f(dt, t) !== false && on && !document.hidden) id = requestAnimationFrame(run); }, wake = () => { if (!id && on && !document.hidden) { was = performance.now(); id = requestAnimationFrame(run); } }; new IntersectionObserver(([e]) => { on = e.isIntersecting; wake(); }).observe(node); document.addEventListener('visibilitychange', wake); return wake; }
export const css = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
export const canvas = (c, ratio) => { const x = c.getContext('2d'); const fit = () => { const r = c.getBoundingClientRect(), k = Math.min(2, devicePixelRatio || 1), h = r.width * ratio(r.width); c.style.height = `${h}px`; c.width = Math.round(r.width * k); c.height = Math.round(h * k); x.setTransform(k, 0, 0, k, 0, 0); return [r.width, h]; }; return [x, fit]; };
