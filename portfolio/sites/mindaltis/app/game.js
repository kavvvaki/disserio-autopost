import { unpack } from '../engine/games.mjs';
import { bestOf, cfg, fill, load, say } from './store.js';
import { play } from './play.js';
import { finish } from './finish.js';
const C = cfg(), g = C.game, $ = (s) => document.querySelector(s), R = C.res; let rival = null;
const rec = () => { const b = bestOf(load().runs, g); $('#rec').textContent = b === null ? '' : fill(R.best, { n: say(C, g, b) }); };
const read = () => { rival = location.hash.startsWith('#d=') ? unpack(location.hash.slice(3)) : null; const c = $('#came'); c.hidden = !rival; if (rival) { c.querySelector('b').textContent = fill(R.came, { a: rival.name || R.someone }); c.querySelector('p').textContent = fill(R.cameT, { n: say(C, g, rival.v) }); } };
async function start(short = false) { const seed = rival ? rival.seed : crypto.getRandomValues(new Uint32Array(1))[0] >>> 1, out = await play(g, { seed, C, short }); if (!out) return; finish($('#done'), C, g, seed, out, rival, () => start(short), short); rec(); }
$('#start').onclick = () => start(); if ($('#short')) $('#short').onclick = () => start(true); addEventListener('hashchange', read); read(); rec();
