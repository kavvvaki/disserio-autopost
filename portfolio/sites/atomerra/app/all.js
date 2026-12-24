import { $, $$ } from './common.js';
const q = $('#q'), low = (s) => s.toLowerCase().replace(/ё/g, 'е').replace(/[₀-₉]/g, (d) => d.charCodeAt(0) - 8320).trim();
q.addEventListener('input', () => { const v = low(q.value); let n = 0; for (const s of $$('.shelfs')) { let k = 0; for (const l of s.querySelectorAll('li')) { l.hidden = !low(l.dataset.q).includes(v); k += !l.hidden; } s.hidden = !k; n += k; } $('#none').hidden = n > 0; });
document.body.classList.add('live');
