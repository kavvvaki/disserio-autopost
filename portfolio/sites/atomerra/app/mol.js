import { C, $, $$ } from './common.js';
import { svg2d, molfile } from '../engine/flat.mjs'; import { save, picture } from './files.js'; import { models } from './model.js';
let g = '', M; const draw = () => { const mark = new Set(C.g.filter((x) => x[0] === g).flatMap((x) => x[1])); $('#v2').innerHTML = svg2d(C.flat, { mark, max: 2.4 }); };
$$('.chip').forEach((b) => b.addEventListener('click', () => { g = g === b.dataset.g ? '' : b.dataset.g; $$('.chip').forEach((x) => x.setAttribute('aria-pressed', x.dataset.g === g)); if (g) see('2'); draw(); }));
const see = (v) => { $$('[data-v]').forEach((x) => x.setAttribute('aria-pressed', x.dataset.v === v)); $('#v2').hidden = v !== '2'; $('#v3').hidden = v !== '3'; if (v === '3' && !M) M = models(); };
$$('[data-v]').forEach((b) => b.addEventListener('click', () => see(b.dataset.v))); $$('[data-l]').forEach((b) => b.addEventListener('click', () => { $$('[data-l]').forEach((x) => x.setAttribute('aria-pressed', x === b)); $('#v3 .v3').J?.look(b.dataset.l); }));
$('#svg').addEventListener('click', () => save(`${C.slug}.svg`, picture(C.flat), 'image/svg+xml')); $('#file').addEventListener('click', () => { const m = C.m[C.slug]; save(`${C.slug}.mol`, molfile(m, C.slug), 'chemical/x-mdl-molfile'); }); document.body.classList.add('live');
