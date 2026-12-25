import { unpack } from '../engine/games.mjs';
import { bestOf, cfg, fill, load, say } from './store.js';
import { play } from './play.js';
import { finish } from './finish.js';
import { access } from '../../mechanica/app/pro.js';
const C = cfg(), g = C.game, $ = (s) => document.querySelector(s), R = C.res; let rival = null;
const rec = () => { const b = bestOf(load().runs, g); $('#rec').textContent = b === null ? '' : fill(R.best, { n: say(C, g, b) }); };
const read = () => { rival = location.hash.startsWith('#d=') ? unpack(location.hash.slice(3)) : null; const c = $('#came'); c.hidden = !rival; if (rival) { c.querySelector('b').textContent = fill(R.came, { a: rival.name || R.someone }); c.querySelector('p').textContent = fill(R.cameT, { n: say(C, g, rival.v) }); } };
const paid = g === 'iq' && C.plus?.on ? access(C.plus).then((a) => a.ok) : Promise.resolve(true); // the full logic test and its explanations belong to Plus
async function start(short = false) { C.open = await paid; if (!short && !C.open) { location.href = C.plus.url; return; } const seed = rival ? rival.seed : crypto.getRandomValues(new Uint32Array(1))[0] >>> 1, out = await play(g, { seed, C, short }); if (!out) return; finish($('#done'), C, g, seed, out, rival, () => start(short), short); rec(); }
$('#start').onclick = () => start(); if ($('#short')) $('#short').onclick = () => start(true); addEventListener('hashchange', read); read(); rec(); paid.then((ok) => { const n = $('#need'); if (n) n.hidden = ok; });
