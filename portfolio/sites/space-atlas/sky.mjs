// Astronomy for Stellary: time, coordinates, Sun, Moon and planets. No dependencies; runs at build time and in the browser.
// Planets: JPL "Approximate Positions of the Planets" (Standish), Keplerian elements valid 1800–2050 (arcminute accuracy).
// Moon: main terms of the lunar theory (Meeus, ch. 47), about 0.3° — enough to find it in the sky and to time phases.
const K = Math.PI / 180;
const sin = (d) => Math.sin(d * K), cos = (d) => Math.cos(d * K), tan = (d) => Math.tan(d * K);
const asin = (x) => Math.asin(Math.max(-1, Math.min(1, x))) / K, acos = (x) => Math.acos(Math.max(-1, Math.min(1, x))) / K, atan2 = (y, x) => Math.atan2(y, x) / K;
export const norm = (x, m = 360) => ((x % m) + m) % m;

export const jd = (date) => date.getTime() / 86400000 + 2440587.5;
export const fromJd = (j) => new Date((j - 2440587.5) * 86400000);
/** Greenwich mean sidereal time, hours */
export const gmst = (j) => norm(280.46061837 + 360.98564736629 * (j - 2451545) + 0.000387933 * ((j - 2451545) / 36525) ** 2) / 15;
export const lst = (j, lonDeg) => norm(gmst(j) + lonDeg / 15, 24);
const obliq = (j) => 23.439291 - 0.0130042 * (j - 2451545) / 36525;

/** Equatorial (RA hours, Dec deg) → horizontal {alt, az} (deg; az from north through east) */
export function toHorizon(raH, dec, lat, lstH) {
  const H = (lstH - raH) * 15;
  const alt = asin(sin(lat) * sin(dec) + cos(lat) * cos(dec) * cos(H));
  const az = norm(atan2(-cos(dec) * sin(H), sin(dec) * cos(lat) - cos(dec) * sin(lat) * cos(H)));
  return { alt, az };
}
/** Horizontal → equatorial (for the sky map under the pointer) */
export function fromHorizon(alt, az, lat, lstH) {
  const dec = asin(sin(lat) * sin(alt) + cos(lat) * cos(alt) * cos(az));
  const H = atan2(-sin(az) * cos(alt), cos(lat) * sin(alt) - sin(lat) * cos(alt) * cos(az));
  return { ra: norm(lstH - H / 15, 24), dec };
}
const eclToEq = (lam, beta, j) => { const e = obliq(j); return { ra: norm(atan2(sin(lam) * cos(e) - tan(beta) * sin(e), cos(lam)), 360) / 15, dec: asin(sin(beta) * cos(e) + cos(beta) * sin(e) * sin(lam)) }; };

// a, e, I, L, varpi, Omega and rates per Julian century
const EL = {
  mercury: [0.38709927, 0.20563593, 7.00497902, 252.2503235, 77.45779628, 48.33076593, 0.00000037, 0.00001906, -0.00594749, 149472.67411175, 0.16047689, -0.12534081],
  venus: [0.72333566, 0.00677672, 3.39467605, 181.9790995, 131.60246718, 76.67984255, 0.0000039, -0.00004107, -0.0007889, 58517.81538729, 0.00268329, -0.27769418],
  earth: [1.00000261, 0.01671123, -0.00001531, 100.46457166, 102.93768193, 0, 0.00000562, -0.00004392, -0.01294668, 35999.37244981, 0.32327364, 0],
  mars: [1.52371034, 0.0933941, 1.84969142, -4.55343205, -23.94362959, 49.55953891, 0.00001847, 0.00007882, -0.00813131, 19140.30268499, 0.44441088, -0.29257343],
  jupiter: [5.202887, 0.04838624, 1.30439695, 34.39644051, 14.72847983, 100.47390909, -0.00011607, -0.00013253, -0.00183714, 3034.74612775, 0.21252668, 0.20469106],
  saturn: [9.53667594, 0.05386179, 2.48599187, 49.95424423, 92.59887831, 113.66242448, -0.0012506, -0.00050991, 0.00193609, 1222.49362201, -0.41897216, -0.28867794],
  uranus: [19.18916464, 0.04725744, 0.77263783, 313.23810451, 170.9542763, 74.01692503, -0.00196176, -0.00004397, -0.00242939, 428.48202785, 0.40805281, 0.04240589],
  neptune: [30.06992276, 0.00859048, 1.77004347, -55.12002969, 44.96476227, 131.78422574, 0.00026291, 0.00005105, 0.00035372, 218.45945325, -0.32241464, -0.00508664],
};
export const PLANETS = ['mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune'];
export function helio(name, j) {
  const T = (j - 2451545) / 36525; const p = EL[name].slice(0, 6).map((v, i) => v + EL[name][i + 6] * T);
  const [a, e, I, L, w, O] = p; const M = norm(L - w + 180) - 180; const om = w - O;
  let E = M + (e / K) * Math.sin(M * K); for (let i = 0; i < 8; i++) E -= (E - (e / K) * Math.sin(E * K) - M) / (1 - e * Math.cos(E * K));
  const xp = a * (cos(E) - e), yp = a * Math.sqrt(1 - e * e) * sin(E);
  return [ (cos(om) * cos(O) - sin(om) * sin(O) * cos(I)) * xp + (-sin(om) * cos(O) - cos(om) * sin(O) * cos(I)) * yp,
    (cos(om) * sin(O) + sin(om) * cos(O) * cos(I)) * xp + (-sin(om) * sin(O) + cos(om) * cos(O) * cos(I)) * yp,
    sin(om) * sin(I) * xp + cos(om) * sin(I) * yp ];
}
/** Geocentric position of a planet or the Sun: {ra, dec, dist (AU), lam (ecliptic longitude), elong (deg from Sun), phase (0..1 lit)} */
export function planet(name, j) {
  const E = helio('earth', j);
  const P = name === 'sun' ? [0, 0, 0] : helio(name, j);
  const x = P[0] - E[0], y = P[1] - E[1], z = P[2] - E[2]; const dist = Math.hypot(x, y, z);
  const lam = norm(atan2(y, x)), beta = asin(z / dist);
  const sunLam = norm(atan2(-E[1], -E[0]));
  const eq = eclToEq(lam, beta, j);
  const r = Math.hypot(...P), R = Math.hypot(...E);
  const phase = name === 'sun' ? 1 : (1 + (r * r + dist * dist - R * R) / (2 * r * dist)) / 2;
  return { ...eq, dist, lam, beta, elong: acos(cos(beta) * cos(lam - sunLam)), east: norm(lam - sunLam) < 180, phase };
}
/** Moon: {ra, dec, dist (km), lam, elong, phase (0..1 lit), age (days since new), waxing} */
export function moon(j) {
  const d = j - 2451545;
  const L = norm(218.3164477 + 13.17639648 * d), D = norm(297.8501921 + 12.19074912 * d), M = norm(357.5291092 + 0.98560028 * d), Mp = norm(134.9633964 + 13.06499295 * d), F = norm(93.272095 + 13.22935024 * d);
  const lam = norm(L + 6.288774 * sin(Mp) + 1.274027 * sin(2 * D - Mp) + 0.658314 * sin(2 * D) + 0.213618 * sin(2 * Mp) - 0.185116 * sin(M) - 0.114332 * sin(2 * F) + 0.058793 * sin(2 * D - 2 * Mp) + 0.057066 * sin(2 * D - M - Mp) + 0.053322 * sin(2 * D + Mp) + 0.045758 * sin(2 * D - M) - 0.040923 * sin(M - Mp) - 0.03472 * sin(D) - 0.030383 * sin(M + Mp));
  const beta = 5.128122 * sin(F) + 0.280602 * sin(Mp + F) + 0.277693 * sin(Mp - F) + 0.173237 * sin(2 * D - F) + 0.055413 * sin(2 * D - Mp + F) + 0.046271 * sin(2 * D - Mp - F);
  const dist = 385000.56 - 20905.355 * cos(Mp) - 3699.111 * cos(2 * D - Mp) - 2955.968 * cos(2 * D) - 569.925 * cos(2 * Mp);
  const sun = planet('sun', j); const el = norm(lam - sun.lam);
  return { ...eclToEq(lam, beta, j), dist, lam, elong: el, phase: (1 - cos(el)) / 2, age: el / 360 * 29.530589, waxing: el < 180 };
}
/** Next times (Date) when the Moon reaches elongation `target` (0 new, 90 first quarter, 180 full, 270 last quarter) after date */
export function nextPhase(date, target) {
  let j = jd(date); const f = (x) => norm(moon(x).elong - target + 180) - 180;
  let a = j, fa = f(a); for (let i = 0; i < 40; i++) { const b = a + 1, fb = f(b); if (fa < 0 && fb >= 0 && fb - fa < 90) { let lo = a, hi = b; for (let k = 0; k < 30; k++) { const m = (lo + hi) / 2; if (f(m) < 0) lo = m; else hi = m; } return fromJd((lo + hi) / 2); } a = b; fa = fb; }
  return null;
}
/** Rise, transit and set (Date) for a fixed object at RA/Dec seen from lat/lon on the given day; h0 = altitude of rise (deg) */
export function riseSet(raH, dec, lat, lon, date, h0 = -0.5667) {
  const j0 = Math.floor(jd(date) - 0.5) + 0.5; // 0h UT
  const transitUT = norm(raH - gmst(j0) - lon / 15, 24) / 1.0027379;
  const cosH = (sin(h0) - sin(lat) * sin(dec)) / (cos(lat) * cos(dec));
  const transit = fromJd(j0 + transitUT / 24);
  if (cosH < -1) return { transit, always: true };
  if (cosH > 1) return { transit, never: true };
  const H = acos(cosH) / 15 / 1.0027379;
  return { transit, rise: fromJd(j0 + (transitUT - H) / 24), set: fromJd(j0 + (transitUT + H) / 24) };
}
/** Latitude band from which a star at `dec` ever rises, and where it never sets */
export function visibility(dec) {
  return { from: Math.max(-90, dec - 90), to: Math.min(90, dec + 90), circumpolarN: dec > 0 ? 90 - dec : null, circumpolarS: dec < 0 ? -90 - dec : null };
}
/** Day of year (1..365) when an object of RA (hours) is highest at local midnight */
export const midnightDay = (raH) => Math.round(norm(raH - 6.6, 24) / 24 * 365.25) % 365 + 1;
/** Effective temperature (K) from B−V colour (Ballesteros 2012) */
export const tempFromBV = (bv) => Math.round(4600 * (1 / (0.92 * bv + 1.7) + 1 / (0.92 * bv + 0.62)));
/** Approximate sRGB colour of a star of temperature T (K) — for drawing only */
export function starColor(T) {
  const t = Math.max(1000, Math.min(40000, T)) / 100; let r, g, b;
  if (t <= 66) { r = 255; g = 99.47 * Math.log(t) - 161.12; b = t <= 19 ? 0 : 138.52 * Math.log(t - 10) - 305.04; }
  else { r = 329.7 * (t - 60) ** -0.1332; g = 288.12 * (t - 60) ** -0.0755; b = 255; }
  const c = (v) => Math.round(Math.max(0, Math.min(255, v)));
  return `rgb(${c(r)},${c(g)},${c(b)})`;
}
/** Angular separation in degrees */
export const separation = (ra1, d1, ra2, d2) => acos(sin(d1) * sin(d2) + cos(d1) * cos(d2) * cos((ra1 - ra2) * 15));
/** Stereographic projection centred on (ra0, dec0); returns [x, y] in degrees-ish units, east to the left as on the sky */
export function project(raH, dec, ra0, dec0) {
  const dl = (raH - ra0) * 15; const c = sin(dec0) * sin(dec) + cos(dec0) * cos(dec) * cos(dl);
  if (c < -0.2) return null; const k = 2 / (1 + c) / K;
  return [-k * cos(dec) * sin(dl), -k * (cos(dec0) * sin(dec) - sin(dec0) * cos(dec) * cos(dl))];
}
