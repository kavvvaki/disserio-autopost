import { BY } from '../data/species.mjs';
import { tank } from './scene.js';
const c = JSON.parse(document.getElementById('va-config').textContent), cv = document.getElementById('tank'), [l, w, h] = c.k.split('x').map(Number);
try { const t = tank(cv, BY, { calm: matchMedia('(prefers-reduced-motion: reduce)').matches }); t.size({ l, w, h }); t.stock([[c.id, c.n]]); cv.classList.add('on'); } catch { cv.hidden = true; }
