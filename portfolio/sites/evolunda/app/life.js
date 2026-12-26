const $ = (s) => document.querySelector(s), q = $('#q'), low = (s) => s.toLowerCase().replace(/ё/g, 'е').trim();
if (q) q.addEventListener('input', () => { const v = low(q.value); let n = 0; for (const s of document.querySelectorAll('.shelf')) { let k = 0; for (const l of s.querySelectorAll('li')) { l.hidden = !low(l.dataset.q).includes(v); k += !l.hidden; } s.hidden = !k; n += k; } $('#none').hidden = n > 0; });
for (const b of document.querySelectorAll('[data-seg]')) b.addEventListener('click', () => { for (const x of document.querySelectorAll('[data-seg]')) x.setAttribute('aria-pressed', x === b); for (const l of document.querySelectorAll('.tl>li')) l.hidden = !!b.dataset.seg && !l.classList.contains(b.dataset.seg); });
document.body.classList.add('live');
