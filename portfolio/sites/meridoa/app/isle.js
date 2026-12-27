import { C, $$ } from './base.js';
import { place } from './place.js';
import { go } from './go.js';
go();
place(C.city); const m = +new URLSearchParams(location.search).get('m') || new Date().getMonth() + 1; $$('.yr button').forEach((b, i) => { b.setAttribute('aria-pressed', i === m - 1); b.onclick = () => $$('.yr button').forEach((x) => x.setAttribute('aria-pressed', x === b)); });
