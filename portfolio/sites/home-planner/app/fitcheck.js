// "Will it fit?" geometry. All sizes in cm. Boxes only: real furniture with soft backs or removable legs
// usually gains a few centimetres, so results are an estimate and the UI says so.
const M = 1; // working margin on each check, cm

const sort3 = (d) => [...d].sort((a, b) => a - b);

// Straight through a doorway. dims = [width, depth, height]. First try carrying it upright (height stays
// vertical, narrow side first), then laid on a side or its back.
export function throughDoor(dims, door) {
  const [w, d, h] = dims; const W = door.w - M, H = door.h - M;
  const p0 = Math.min(w, d);
  if (p0 <= W && h <= H) return { ok: true, face: [p0, h], upright: true, tilt: false, gap: Math.floor(Math.min(W - p0, H - h)) };
  const [a, b, c] = sort3(dims);
  for (const [p, q] of [[a, b], [a, c], [b, c]]) {
    if (p <= W && q <= H) return { ok: true, face: [p, q], tilt: true, gap: Math.floor(Math.min(W - p, H - q)) };
    if (q <= W && p <= H) return { ok: true, face: [q, p], tilt: true, gap: Math.floor(Math.min(W - q, H - p)) };
  }
  const miss = Math.min(...[[a, b], [a, c], [b, c]].map(([p, q]) => Math.min(Math.max(0, p - W) + Math.max(0, q - H), Math.max(0, q - W) + Math.max(0, p - H))));
  return { ok: false, miss: Math.ceil(miss) };
}

// Longest box of plan width w that can be carried horizontally round a right-angle turn
// between corridors of widths A and B (the "moving sofa" estimate for a rigid rectangle).
export function maxLenAroundCorner(A, B, w) {
  if (w >= Math.min(A, B)) return 0;
  let best = Infinity;
  for (let i = 1; i < 900; i++) {
    const t = (i / 900) * (Math.PI / 2); const s = Math.sin(t), c = Math.cos(t);
    const L = A / c + B / s - w / (s * c);
    if (L < best) best = L;
  }
  return Math.max(0, best);
}

// Corner check. Tries carrying flat (each side up, if it fits the clear height) and standing on end.
export function aroundCorner(dims, { a, b, h }) {
  const [x, y, z] = sort3(dims); const A = a - M, B = b - M, Hh = h - M;
  const ways = [];
  for (const [up, p, q] of [[x, y, z], [y, x, z], [z, x, y]]) { // up = side pointing to the ceiling
    if (up > Hh) continue;
    const w = Math.min(p, q), L = Math.max(p, q);
    const noTurn = (w <= A && L <= B) || (w <= B && L <= A && false);
    const lim = maxLenAroundCorner(A, B, w);
    ways.push({ up, w, L, lim: Math.floor(lim), ok: noTurn || L <= lim, onEnd: up === z });
  }
  const ok = ways.find((m) => m.ok);
  if (ok) return { ok: true, way: ok, ways };
  const narrow = ways.filter((m) => m.lim > 0);
  if (ways.length && !narrow.length) return { ok: false, ways, wide: Math.min(...ways.map((m) => m.w)) };
  return { ok: false, ways, miss: narrow.length ? Math.ceil(Math.min(...narrow.map((m) => m.L - m.lim))) : null };
}

// Standing a tall cabinet up: a piece assembled lying on its back sweeps its side diagonal.
export function standUp({ h, d, w }, { ceiling, niche }) {
  const diag = Math.sqrt(h * h + d * d);
  const ceilOk = diag <= ceiling - M;
  const nicheOk = niche ? w <= niche - M : null;
  return { diag: Math.ceil(diag), ceilOk, spare: Math.floor(ceiling - diag), nicheOk, nicheGap: niche ? Math.floor(niche - w) : null, minCeiling: Math.ceil(diag + M) };
}

// Typical pieces for the quick picks (W × D × H, cm), checked against common catalogues' ranges.
export const PRESETS = [
  ['sofa3', [220, 95, 85]], ['sofa2', [170, 90, 85]], ['wardrobe', [150, 60, 236]], ['fridge', [60, 65, 185]],
  ['bed160', [170, 210, 40]], ['mattress', [160, 200, 25]], ['piano', [150, 60, 125]], ['washer', [60, 60, 85]],
];
