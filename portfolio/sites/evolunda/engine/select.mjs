// Natural selection in small: moths with genes, a hunter that sees contrast, children with small random changes.
export const N = 24, KILL = 12;
/** Colour of each place: hue, saturation, lightness. */
export const PLACES = { moss: [96, 38, 31], sand: [38, 48, 70], bark: [24, 28, 27], snow: [208, 30, 92], bloom: [336, 62, 72] };
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
/** Genes: hue, saturation, lightness, size, spot size, spot lightness, stripes, wing shape. */
export const wild = (rnd) => [rnd() * 360, 25 + rnd() * 60, 18 + rnd() * 70, .8 + rnd() * .45, rnd(), 10 + rnd() * 85, rnd(), rnd()];
export function lab([h, s, l]) { s /= 100; l /= 100; const f = (n) => { const k = (n + h / 30) % 12, v = l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1)); return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }, r = f(0), g = f(8), b = f(4), L = Math.cbrt(.4122 * r + .5363 * g + .0815 * b), M = Math.cbrt(.2119 * r + .6807 * g + .1074 * b), S = Math.cbrt(.0883 * r + .2817 * g + .63 * b); return [.2105 * L + .7936 * M - .0041 * S, 1.978 * L - 2.4286 * M + .4506 * S, .026 * L + .7828 * M - .8087 * S]; }
const dist = (a, b) => { const p = lab(a), q = lab(b); return Math.hypot(p[0] - q[0], (p[1] - q[1]) * 1.6, (p[2] - q[2]) * 1.6); };
/** How well the hunter sees a moth: 0 = hidden, about 1 = shines. */
export const seen = (g, place) => { const b = PLACES[place], w = .15 + .25 * g[4]; return Math.min(1, (dist(g, b) * (1 - w) + dist([g[0], g[1], g[5]], b) * w) * 1.7 * (.7 + .3 * g[3])); };
export const average = (all, place) => all.reduce((s, g) => s + seen(g, place), 0) / all.length;
const STEP = [16, 7, 6, .06, .1, 7, .1, .1], LO = [0, 5, 6, .7, 0, 5, 0, 0], HI = [360, 95, 96, 1.3, 1, 96, 1, 1], bell = (rnd) => (rnd() + rnd() + rnd() - 1.5) * 1.3;
/** A child takes each gene from one of its parents, then the gene changes a little at random. */
export const child = (a, b, rnd) => a.map((v, i) => { const x = (rnd() < .5 ? v : b[i]) + bell(rnd) * STEP[i]; return i ? clamp(x, LO[i], HI[i]) : (x + 360) % 360; });
export function breed(alive, rnd, n = N) { const o = alive.map((g) => [...g]); while (o.length < n) { const a = Math.floor(rnd() * alive.length); let b = Math.floor(rnd() * alive.length); if (b === a) b = (b + 1) % alive.length; o.push(child(alive[a], alive[b], rnd)); } return o; }
/** The bird takes what it sees best, with mistakes. Returns the numbers of the caught moths. */
export const bird = (all, place, rnd, n = KILL) => all.map((g, i) => [i, seen(g, place) * (.55 + rnd() * .9)]).sort((a, b) => b[1] - a[1]).slice(0, n).map((x) => x[0]);
export function seeded(s) { return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
