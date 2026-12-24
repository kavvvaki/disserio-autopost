import { C, $, $$ } from './common.js';
import { jelly } from './jelly.js';
const cv = $('#mol'), tall = () => cv.clientWidth < 900, J = jelly(cv, { shift: () => (tall() ? [0, 0] : [.2, 0]), pad: 1.08, zoom: () => (tall() ? 1 : 1.02) });
J.tint(getComputedStyle(document.body).getPropertyValue('--c').trim()); J.set(C.m, { front: true });
$$('.look button').forEach((b) => b.addEventListener('click', () => { J.look(b.dataset.l); $$('.look button').forEach((x) => x.setAttribute('aria-pressed', x === b)); }));
document.body.classList.add('live');
