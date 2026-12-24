// Figures as SVG text: the same code draws them on the server, in the test and in the printed report.
const one = (s, x, y, z, st) => [`<circle cx="${x}" cy="${y}" r="${z}" ${st}/>`, `<rect x="${x - z * 0.9}" y="${y - z * 0.9}" width="${z * 1.8}" height="${z * 1.8}" rx="${z * 0.08}" ${st}/>`, `<path d="M${x} ${y - z}L${x + z} ${y + z * 0.8}H${x - z}Z" ${st}/>`, `<path d="M${x} ${y - z * 1.15}L${x + z * 1.15} ${y}L${x} ${y + z * 1.15}L${x - z * 1.15} ${y}Z" ${st}/>`][s];
const AT = { 1: [[50, 50, 23]], 2: [[33, 50, 14], [67, 50, 14]], 3: [[50, 33, 12.500], [33, 65, 12.500], [67, 65, 12.500]] }, BAR = ['M34 9H66', 'M91 34V66', 'M34 91H66', 'M9 34V66'];
export function figure(c) {
  const st = `fill="currentColor" fill-opacity="${[0, 0.28, 1][c.fill]}" stroke="currentColor" stroke-width="4" stroke-linejoin="round"`;
  return `<svg viewBox="0 0 100 100" aria-hidden="true">${AT[c.n].map((p) => one(c.shape, ...p, st)).join('')}${c.bar >= 0 ? `<path d="${BAR[c.bar]}" stroke="currentColor" stroke-width="6" stroke-linecap="round"/>` : ''}</svg>`;
}
export function blocks(cells, { m = 0, deg = 0 } = {}) {
  const cx = (Math.min(...cells.map((c) => c[0])) + Math.max(...cells.map((c) => c[0])) + 1) / 2, cy = (Math.min(...cells.map((c) => c[1])) + Math.max(...cells.map((c) => c[1])) + 1) / 2;
  const far = Math.max(...cells.flatMap(([x, y]) => [[x, y], [x + 1, y], [x, y + 1], [x + 1, y + 1]].map(([a, b]) => Math.hypot(a - cx, b - cy)))), k = 46 / far;
  return `<svg viewBox="0 0 100 100" aria-hidden="true"><g transform="translate(50 50) rotate(${deg}) scale(${m ? -k : k} ${k}) translate(${-cx} ${-cy})">${cells.map(([x, y]) => `<rect x="${x + 0.04}" y="${y + 0.04}" width=".92" height=".92" rx=".14" fill="currentColor"/>`).join('')}</g></svg>`;
}
