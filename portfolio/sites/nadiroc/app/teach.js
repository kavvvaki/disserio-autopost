import { C, T, $, $$, nf, fill } from './common.js';
import { decode } from './code.js';
const pick = () => $$('#mk [type=checkbox]:checked').map((x) => +x.value), lnk = $('#lnk'); $('#mk').onsubmit = (e) => { e.preventDefault(); const s = pick(); if (!s.length) return; lnk.value = `${location.origin}${C.quiz}?q=${s.join()}`; $('#lk').hidden = false; lnk.select(); }; $('#mk').onchange = () => { $('#lk').hidden = true; }; $('#cp').onclick = async (e) => { try { await navigator.clipboard.writeText(lnk.value); e.target.textContent = T.copied; } catch { lnk.select(); } };
$('#ck').onsubmit = (e) => { e.preventDefault(); const s = pick(), n = decode(s, $('#cd').value); $('#ok').textContent = n === null ? T.bad : fill(T.good, { n: nf(n), all: nf(s.length) }); };
