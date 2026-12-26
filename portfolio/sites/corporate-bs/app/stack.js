// Meeting Stack: meetings fall into a working week, five days of two half-hour columns. A full row gives an hour back.
const W = 10, H = 16, S = 40;
const SHAPES = [[[0, 0], [1, 0], [2, 0], [3, 0]], [[0, 0], [1, 0], [0, 1], [1, 1]], [[0, 0], [1, 0], [2, 0], [1, 1]], [[0, 0], [1, 0], [2, 0], [0, 1]], [[0, 0], [1, 0], [2, 0], [2, 1]], [[0, 0], [1, 0]], [[0, 0], [1, 0], [0, 1]]];
const COLORS = ['#d35230', '#21a366', '#4f8ef7', '#e9b91c', '#b45cd6', '#e5484d', '#12a5b0'];
export const turned = (c) => { const h = Math.max(...c.map((p) => p[1])); const r = c.map(([x, y]) => [h - y, x]); const mx = Math.min(...r.map((p) => p[0])), my = Math.min(...r.map((p) => p[1])); return r.map(([x, y]) => [x - mx, y - my]); };
export const fits = (grid, c, x, y) => c.every(([a, b]) => x + a >= 0 && x + a < W && y + b < H && (y + b < 0 || !grid[y + b][x + a]));
export const clearRows = (grid) => { const full = grid.map((r, i) => (r.every(Boolean) ? i : -1)).filter((i) => i >= 0); for (const i of full) { grid.splice(i, 1); grid.unshift(Array(W).fill(0)); } return full; };
export const empty = () => Array.from({ length: H }, () => Array(W).fill(0));

export function startStack(box, { loc, words, P, again, still, onPlay, onClear }) {
  const $ = (s) => box.querySelector(s); const c = $('[data-st-c]'), g = c.getContext('2d'), over = $('[data-st-over]'), nOut = $('[data-st-n]'), bestOut = $('[data-st-best]'), now = $('[data-st-now]'); const dpr = Math.min(2, devicePixelRatio || 1); c.width = W * S * dpr; c.height = H * S * dpr;
  const day = new Intl.DateTimeFormat(loc, { weekday: 'short' }); $('[data-st-days]').innerHTML = [5, 6, 7, 8, 9].map((d) => `<span>${day.format(new Date(2026, 0, d))}</span>`).join('');
  let best = 0; try { best = +localStorage.getItem('cbs.stack') || 0; } catch {} bestOut.textContent = best;
  let grid = empty(), cur = null, won = 0, last = 0, wait = 0, live = false, flash = [], flashT = 0, bag = [];
  const rand = (n) => Math.floor(Math.random() * n);
  const spawn = () => { if (!bag.length) bag = SHAPES.map((_, i) => i).sort(() => Math.random() - 0.5); const k = bag.pop(); let s = SHAPES[k]; for (let i = rand(4); i; i--) s = turned(s); const w = Math.max(...s.map((p) => p[0])) + 1; cur = { s, k, x: Math.floor((W - w) / 2), y: -Math.max(...s.map((p) => p[1])) }; now.textContent = `“${words[rand(words.length)]}”`; if (!fits(grid, s, cur.x, cur.y + 1)) end(); };
  const land = () => { for (const [a, b] of cur.s) if (cur.y + b >= 0) grid[cur.y + b][cur.x + a] = cur.k + 1; else return end(); const f = clearRows(grid); if (f.length) { flash = f; flashT = performance.now(); won += f.length; nOut.textContent = won; if (won > best) { best = won; bestOut.textContent = best; try { localStorage.setItem('cbs.stack', best); } catch {} } if (f.length > 1 || won % 10 === 0) onClear(); } spawn(); };
  const step = () => { if (fits(grid, cur.s, cur.x, cur.y + 1)) cur.y++; else land(); };
  function end() { live = false; cur = null; $('[data-st-msg]').textContent = P.over; $('[data-st-go]').textContent = again; over.hidden = false; }
  const cell = (x, y, k, a = 1) => { g.globalAlpha = a; g.fillStyle = COLORS[k]; g.beginPath(); g.roundRect(x * S + 1.5, y * S + 1.5, S - 3, S - 3, 6); g.fill(); g.fillStyle = 'rgba(255,255,255,.28)'; g.fillRect(x * S + 8, y * S + 9, S - 22, 4); g.fillStyle = 'rgba(0,0,0,.16)'; g.fillRect(x * S + 8, y * S + 18, S - 16, 3); g.globalAlpha = 1; };
  const paint = (t) => {
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W * S, H * S); for (let x = 0; x < W; x++) if (Math.floor(x / 2) % 2) { g.fillStyle = 'rgba(140,165,235,.07)'; g.fillRect(x * S, 0, S, H * S); }
    g.strokeStyle = 'rgba(140,165,235,.16)'; g.lineWidth = 1; g.beginPath(); for (let y = 1; y < H; y++) { g.moveTo(0, y * S + 0.5); g.lineTo(W * S, y * S + 0.5); } g.stroke();
    grid.forEach((r, y) => r.forEach((v, x) => v && cell(x, y, v - 1))); if (cur) { let y = cur.y; while (fits(grid, cur.s, cur.x, y + 1)) y++; for (const [a, b] of cur.s) { cell(cur.x + a, y + b, cur.k, 0.18); cell(cur.x + a, cur.y + b, cur.k); } }
    const f = 1 - (t - flashT) / 380; if (f > 0 && !still) { g.fillStyle = `rgba(255,216,77,${f * 0.8})`; for (const y of flash) g.fillRect(0, y * S, W * S, S); }
  };
  const loop = (t) => { if (!live) { paint(t); return; } if (document.hidden) last = t; wait += t - last; last = t; const pace = Math.max(130, 780 - won * 24); while (wait > pace && live) { wait -= pace; step(); } paint(t); requestAnimationFrame(loop); };
  const act = (k) => { if (!live || !cur) return; if (k === 'l' && fits(grid, cur.s, cur.x - 1, cur.y)) cur.x--; if (k === 'r' && fits(grid, cur.s, cur.x + 1, cur.y)) cur.x++; if (k === 'u') { const s = turned(cur.s); for (const d of [0, -1, 1, -2, 2]) if (fits(grid, s, cur.x + d, cur.y)) { cur.s = s; cur.x += d; break; } } if (k === 's') { step(); wait = 0; } if (k === 'd') { while (fits(grid, cur.s, cur.x, cur.y + 1)) cur.y++; land(); wait = 0; } };
  const play = () => { grid = empty(); won = 0; nOut.textContent = 0; wait = 0; over.hidden = true; live = true; spawn(); last = performance.now(); requestAnimationFrame(loop); c.focus({ preventScroll: true }); const b = box.getBoundingClientRect(), head = 104; if (b.top < head || b.top > 200) scrollBy({ top: b.top - head, behavior: still ? 'auto' : 'smooth' }); onPlay(); };
  $('[data-st-go]').addEventListener('click', play); addEventListener('keydown', (e) => { const k = { ArrowLeft: 'l', ArrowRight: 'r', ArrowUp: 'u', ArrowDown: 's', ' ': 'd' }[e.key]; if (!live || !k || /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName)) return; e.preventDefault(); act(k); });
  box.querySelectorAll('[data-k]').forEach((b) => b.addEventListener('click', () => act(b.dataset.k)));
  let p = null; c.addEventListener('pointerdown', (e) => { if (!live) return; p = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, moved: false }; c.setPointerCapture(e.pointerId); });
  c.addEventListener('pointermove', (e) => { if (!p) return; const u = c.clientWidth / W; while (e.clientX - p.x > u) { act('r'); p.x += u; p.moved = true; } while (p.x - e.clientX > u) { act('l'); p.x -= u; p.moved = true; } });
  c.addEventListener('pointerup', (e) => { if (!p) return; const dy = e.clientY - p.y0, dx = Math.abs(e.clientX - p.x0); if (!p.moved && dy > 50 && dy > dx) act('d'); else if (!p.moved && dx < 12 && Math.abs(dy) < 12) act('u'); p = null; }); c.addEventListener('pointercancel', () => { p = null; });
  paint(0);
}
