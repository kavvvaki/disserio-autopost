// Home page: a real calculated truss under a truck. The slider makes the truck heavier until a part fails.
import { scene, bend, height, UNITS } from './scene.js';
import { solve, wheels, cascade } from '../engine/statics.mjs';
import { RIDE, TASKS, model, EXAMPLE } from '../engine/tasks.mjs';
import { fall } from '../engine/fall.mjs';
import { T, $, nf, tons, calm } from './common.js';
const task = TASKS.find((t) => t.id === 'air'), M = model(task, EXAMPLE.air), c = $('#arch'), r = $('#load'), say = $('#say'), S = scene(c, { calm, plain: true }); let x = 2, kg = 20, down = null, wait = 0, shown = '', dir = 1;
const out = (a, b, k) => { const t = `${a}|${b}|${k}`; if (t === shown) return; shown = t; $('b', say).textContent = a; $('span', say).textContent = b; say.className = k; };
const load = (at) => wheels(M, RIDE.truck.map(([d, m]) => [d, m * kg / 20]), at, task.L), fit = () => { S.size(); S.fit([-3.5, -3.4, 27.5, 7.4], [18, 0, 4, 0]); };
S.world({ ...task, id: 'air' }); S.M = M; S.word = () => ''; new ResizeObserver(fit).observe(c); fit(); if (calm) x = 13;
S.tick = (dt) => { if (down) { wait += dt; for (let i = 0; i < 3; i++) down.step(dt / 3); S.pos = down.pos(); S.dead = down.dead; S.use = null; down.off.forEach((f) => { f.v -= 9.81 * dt; f.y = Math.max(f.y + f.v * dt, -9); f.x += f.u * dt; f.r -= dt * .4; }); S.load = { kind: 'truck', x: 0, off: down.off }; if (wait > 3) { down = null; kg = 20; r.value = 20; S.dead = null; x = 2; } return true; }
  if (!calm) { x += dt * 4 * dir; if (x > 25) dir = -1; if (x < 2) dir = 1; } const w = load(x), q = solve(M, w), pos = bend(M, q.u), h = height(M, pos), top = Math.max(...q.use); S.pos = pos; S.use = q.use; S.N = q.N; S.load = { kind: 'truck', x, h }; out(`${T.home.holds}: ${tons(kg * 1000)}`, `${nf(top * 100)}%`, top > .8 ? 'hot' : 'ok'); if (top > 1) { down = fall(M, pos, cascade(M, w, q.use.indexOf(top)), task.water - 3); down.off = UNITS.truck.map(([, f, b]) => ({ x: x - f, y: h(x - f) + .16, v: 0, u: 1.5, r: Math.atan2(h(x - f) - h(x - b), b - f) })); wait = 0; out(`${T.home.falls}: ${tons(kg * 1000)}`, '', 'bad'); } return true; };
r.addEventListener('input', () => { kg = +r.value; if (calm) S.show(); }); document.body.classList.add('live');
