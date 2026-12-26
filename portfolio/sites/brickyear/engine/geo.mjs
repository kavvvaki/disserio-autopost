/** Latitude and longitude to metres of a city map. Dutch cities use the national grid. */
export const rd = (lat, lon) => { const f = .36 * (lat - 52.1551744), l = .36 * (lon - 5.38720621); return [155000 + 190094.945 * l - 11832.228 * f * l - 114.221 * f * f * l - 32.391 * l ** 3 - .705 * f - 2.34 * f ** 3 * l - .608 * f * l ** 3 - .008 * l * l + .148 * f * f * l ** 3, 463000 + 309056.544 * f + 3638.893 * l * l + 73.077 * f * f - 157.984 * f * l * l + 59.788 * f ** 3 + .433 * l - 6.439 * f * f * l * l - .032 * f * l + .092 * l ** 4 - .054 * f * l ** 4]; };
const flat = (lon, lat) => { const k = Math.PI / 180 * 6371008.8, c = Math.cos(lat * Math.PI / 180); return (a, b) => [(b - lon) * k * c, (a - lat) * k]; }, dutch = (x, y) => (a, b) => { const p = rd(a, b); return [p[0] - x, p[1] - y]; };
export const TO = { amsterdam: dutch(121600, 486900), rotterdam: dutch(92500, 436900), 'new-york': flat(-73.975, 40.775), paris: flat(2.3385, 48.859) };
/** First look at each city: point, distance, turn and tilt. */
export const VIEW = { amsterdam: [150, 250, 2500, .25, .72], rotterdam: [150, 0, 2700, -.35, .66], 'new-york': [-2050, -5600, 4300, .52, .56], paris: [100, 100, 3100, .3, .72] };
/** Centre of each city map (latitude, longitude) and half the side of the square with data, metres. */
export const MID = { amsterdam: [52.3686, 4.8935], rotterdam: [51.9168, 4.4783], 'new-york': [40.775, -73.975], paris: [48.859, 2.3385] };
export const REACH = { amsterdam: 3400, rotterdam: 3400, 'new-york': 11500, paris: 3600 };
/** Turns metres of a city map back into longitude and latitude. */
export function back(id, x, y) { let [a, b] = MID[id]; for (let i = 0; i < 6; i++) { const [u, v] = TO[id](a, b), e = 1e-4, p = TO[id](a + e, b), q = TO[id](a, b + e), A = (p[0] - u) / e, B = (q[0] - u) / e, C = (p[1] - v) / e, D = (q[1] - v) / e, k = A * D - B * C, dx = x - u, dy = y - v; a += (D * dx - B * dy) / k; b += (A * dy - C * dx) / k; } return [b, a]; }
const merc = ([lon, lat]) => [(180 + lon) / 360, (180 - 180 / Math.PI * Math.log(Math.tan(Math.PI / 4 + lat * Math.PI / 360))) / 360];
/** Matrix from metres of a city map to the unit square of web maps. Flat: over seven kilometres the error stays under a metre. */
export function lay(id) { const o = merc(back(id, 0, 0)), s = REACH[id] / 2, ex = merc(back(id, s, 0)), wx = merc(back(id, -s, 0)), ny = merc(back(id, 0, s)), sy = merc(back(id, 0, -s)), k = 1 / (40075016.686 * Math.cos(MID[id][0] * Math.PI / 180)); return [(ex[0] - wx[0]) / 2 / s, (ex[1] - wx[1]) / 2 / s, 0, 0, (ny[0] - sy[0]) / 2 / s, (ny[1] - sy[1]) / 2 / s, 0, 0, 0, 0, k, 0, o[0], o[1], 0, 1]; }
export const inCity = (lon, lat) => Object.keys(MID).find((id) => { const [x, y] = TO[id](lat, lon); return Math.abs(x) < REACH[id] && Math.abs(y) < REACH[id]; }) || '';
/** Adds a city that is packed around its own centre, metres to the east and north of it. */
export function place(id, lat, lon, reach = 2450) { TO[id] = flat(lon, lat); MID[id] = [lat, lon]; REACH[id] = reach; VIEW[id] = [0, 0, 2600, 0, .7]; }
