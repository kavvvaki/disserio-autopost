// Water arithmetic with the sources named on the pages.
/** Free ammonia share. Emerson, Russo, Lund, Thurston 1975: pKa = 0.09018 + 2729.92 / T(K). */
export const nh3 = (tan, ph, t) => { const pka = 0.09018 + 2729.92 / (273.15 + t), f = 1 / (1 + 10 ** (pka - ph)); return { share: f * 100, mg: tan * f }; };
/** Dissolved CO2 from carbonate hardness (°dH) and pH at about 25 °C, only when carbonates are the sole buffer. HCO3⁻ = KH / 2.804 mmol/l, pK1 = 6.35, 44.01 g/mol. */
export const co2 = (kh, ph) => kh / 2.804 * 10 ** (6.35 - ph) * 44.01;
/** Concentration after one water change, and the share needed to reach a goal in one go. */
export const after = (now, tap, share) => now + (tap - now) * share / 100;
export const change = (now, tap, goal) => (now <= goal ? 0 : tap >= goal ? null : (now - goal) / (now - tap) * 100);
/** Level that repeats every week: daily growth, weekly change. */
export const steady = (tap, perDay, share) => (share <= 0 ? Infinity : tap + perDay * 7 / (share / 100));
/** Sand or gravel: volume of a layer that rises from front to back, and its mass. */
export const layer = (l, w, front, back, dens) => { const v = l * w * (front + back) / 2 / 1000; return { l: v, kg: v * dens }; };
/** Heater: heat lost through the walls and the surface. Assumed 9 W per m² and degree, a rounded value for glass and still room air. */
export const heater = (k, water, room, u = 9) => { const m2 = (2 * (k.l + k.w) * k.h + 2 * k.l * k.w) / 1e4; return Math.max(0, m2 * u * (water - room)); };
/** Mass of the full tank: water, glass 2.5 kg/l (five sheets), layer. */
export const mass = (k, glass, sub, dens) => { const W = k.l * k.w * Math.max(0, k.h - 3 - sub) / 1000, g = (2 * k.l * k.h + 2 * k.w * k.h + k.l * k.w) * glass / 10 / 1000 * 2.5, s = k.l * k.w * sub / 1000 * dens; return { water: W, glass: g, layer: s, all: W + g + s }; };
/** Exact mixing of two waters, for example tap and osmosis: share of the second one. */
export const mix = (a, b, goal) => (a === b ? null : (a - goal) / (a - b) * 100);
