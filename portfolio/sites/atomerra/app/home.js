// The small models wait until they are seen; the heavy part comes only then.
import { C, $, $$ } from './common.js';
import { models } from './model.js';
models();
if (C.day && $('#day')) { const d = C.day[Math.floor(Date.now() / 864e5) % C.day.length], a = $('#day a'); a.href = d[2]; a.querySelector('.pic').innerHTML = d[3]; a.querySelector('b').textContent = d[0]; a.querySelector('small').textContent = d[1]; a.querySelector('i').textContent = d[4]; }
document.body.classList.add('live'); void $$;
