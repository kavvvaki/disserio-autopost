// Where is it good in a given month: plain comparisons with what the traveller asked for, no hidden rating.
export const RAD = Math.PI / 180;
export const WANT = { cool: [8, 18], mild: [18, 27], hot: [27, 36] };
export const DRY = 6; // wet days a month (1 mm or more) that still count as "almost no rain"
export const CHEAP = 0.45; // price level against the USA
/** How far the usual day is from the wish: 0 is a full match; every degree outside the range adds 1, every wet day over 12 adds 0.35. */
export const miss = (c, m, f) => { const [a, b] = WANT[f.want], t = c.t[m], out = t < a ? a - t : t > b ? t - b : 0; return out + Math.max(0, c.w[m] - 12) * 0.35; };
export const fits = (c, m, f) => miss(c, m, f) < 1 && (!f.dry || c.w[m] <= DRY) && (!f.cheap || (c.p && c.p <= CHEAP)) && (!f.reg || c.g === f.reg);
export const ranked = (cities, m, f) => cities.filter((c) => fits(c, m, f)).sort((x, y) => miss(x, m, f) - miss(y, m, f) || y.s - x.s);
/** Comfortable months of a city: day 18–27 °C and at most 12 wet days; if there are none, the closest ones. */
export const best = (c) => { const v = Array.from({ length: 12 }, (_, m) => [m, miss(c, m, { want: 'mild' })]), ok = v.filter((x) => x[1] < 1); return { ok: ok.length > 0, m: (ok.length ? ok : [...v].sort((a, b) => a[1] - b[1]).slice(0, 2)).map((x) => x[0]).sort((a, b) => a - b) }; };
/** Latitude where the Sun stands overhead at noon in the middle of month m (0–12, fractions allowed). */
export const sunLat = (m) => { const day = (m + 0.5) * 30.44, g = 2 * Math.PI * (day - 1) / 365.24; return (0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g)) / RAD; };
/** Hours of daylight at a latitude in the middle of month m. */
export const daylight = (lat, m) => { const x = -Math.tan(lat * RAD) * Math.tan(sunLat(m) * RAD); return x <= -1 ? 24 : x >= 1 ? 0 : 2 * Math.acos(x) / RAD / 15; };
/** Things to pack, from the month's own numbers. */
export const pack = (c, m, days, groups) => { const a = c.t[m], b = c.b[m], o = ['docs', 'card', 'meds', 'charger', 'shoes'], n = Math.min(days, 7); if (b < 0) o.push('thermal', 'coat', 'hat'); else if (b < 9) o.push('jacket', 'sweater'); else if (b < 16) o.push('sweater'); if (a >= 24) o.push('sun', 'cap', 'bottle', 'light'); if (c.w[m] >= 7) o.push('umbrella'); if (groups.includes('nature') && a >= 25) o.push('swim'); return { items: o, sets: n + 1 }; };
