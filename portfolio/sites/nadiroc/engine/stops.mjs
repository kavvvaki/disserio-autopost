// The twelve stops of the descent. z: depth shown, km. eye: what the camera looks at: depth of the focus, height of the picture in km, shift along the surface, movement lines.
// page: layer page of the stop, facts: numbers shown in the label (engine/facts.mjs), pic: photo, src: where the answer of the question comes from.
export const STOPS = [
  { id: 'surface', z: 0, eye: [.0045, .074, 0, 0], page: null, facts: ['radius'], tone: '#8c6a44' },
  { id: 'kola', z: 12.262, eye: [7.4, 23, 0, 0], page: 'crust', facts: ['kola', 'kolaT'], pic: 'kola', tone: '#a78c80' },
  { id: 'moho', z: 35, eye: [28, 92, 118, 0], page: 'crust', facts: ['crustC', 'crustO'], pic: 'gabbro', tone: '#5b636b' },
  { id: 'plates', z: 100, eye: [118, 400, 120, 0], page: 'upper', facts: ['plate'], pic: 'peridotite', tone: '#6d7146' },
  { id: 'zone', z: 410, eye: [455, 520, -60, 0], page: 'zone', facts: ['d410', 't410'], tone: '#467064' },
  { id: 'door', z: 660, eye: [690, 900, -120, 0], page: 'zone', facts: ['d660', 'p660'], tone: '#4a6485' },
  { id: 'lower', z: 1800, eye: [1700, 2900, 0, 1], page: 'lower', facts: ['lmVol', 'lmThick'], tone: '#7d4c33' },
  { id: 'border', z: 2891, eye: [2860, 1250, 0, .4], page: 'border', facts: ['cmb', 'cmbT', 'cmbP'], tone: '#96402a' },
  { id: 'outer', z: 4000, eye: [3950, 3300, 0, 1], page: 'outer', facts: ['ocThick', 'flow'], pic: 'aurora', tone: '#b0672f' },
  { id: 'edge', z: 5150, eye: [5080, 1150, 0, 0], page: 'inner', facts: ['icb', 'icbT', 'icbP'], pic: 'lehmann', tone: '#a97b4c' },
  { id: 'inner', z: 5800, eye: [5650, 2100, 0, 0], page: 'inner', facts: ['icR', 'icT'], pic: 'iron', tone: '#98907f' },
  { id: 'centre', z: 6371, eye: [6371, 3500, 0, 0], page: 'centre', facts: ['cP', 'cRho', 'cT'], tone: '#c4b795' },
];
/** Depth between two stops: grows faster and faster, so small depths stay readable. */
export const depth = (p, S = STOPS) => { const x = Math.max(0, Math.min(S.length - 1, p)), i = Math.min(S.length - 2, Math.floor(x)), a = S[i].z, b = S[i + 1].z, f = x - i; return a ? a * (b / a) ** f : b * f * f; };
/** Place on the stops for a depth, the inverse of depth(). */
export const placeOf = (z, S = STOPS) => { let i = 0; while (i < S.length - 2 && z >= S[i + 1].z) i++; const a = S[i].z, b = S[i + 1].z; return i + Math.max(0, Math.min(1, a ? Math.log(z / a) / Math.log(b / a) : Math.sqrt(Math.max(0, z) / b))); };
const lerp = (a, b, t) => a + (b - a) * t, ex = (a, b, t) => a * (b / a) ** t;
/** Camera between two stops: depth and size change by the same factor every moment, like a steady dive. */
export const eye = (p, S = STOPS) => { const x = Math.max(0, Math.min(S.length - 1, p)), i = Math.min(S.length - 2, Math.floor(x)), f = x - i, a = S[i].eye, b = S[i + 1].eye; return { z: ex(a[0], b[0], f), h: ex(a[1], b[1], f), x: a[2] === b[2] ? a[2] : (ex(a[1], b[1], f) - a[1]) / (b[1] - a[1]) * (b[2] - a[2]) + a[2], move: lerp(a[3], b[3], f) }; };
/** Layers in order: id of the page, top and bottom in km. */
export const LAYERS = [['crust', 0, 35], ['upper', 35, 410], ['zone', 410, 660], ['lower', 660, 2891], ['border', 2700, 2891], ['outer', 2891, 5150], ['inner', 5150, 6371], ['centre', 6371, 6371]];
/** Things at their true depth in metres. kind: sea, dig, cave, life, up (a height turned upside down). */
export const MARKS = [[116, 'dig'], [828, 'up'], [1300, 'life'], [1642, 'sea'], [2224, 'cave'], [2992, 'life'], [3800, 'sea'], [4000, 'dig'], [8849, 'up'], [10935, 'sea'], [12262, 'dig']];
