/** Latitude and longitude to metres of a city map. Dutch cities use the national grid. */
export const rd = (lat, lon) => { const f = .36 * (lat - 52.1551744), l = .36 * (lon - 5.38720621); return [155000 + 190094.945 * l - 11832.228 * f * l - 114.221 * f * f * l - 32.391 * l ** 3 - .705 * f - 2.34 * f ** 3 * l - .608 * f * l ** 3 - .008 * l * l + .148 * f * f * l ** 3, 463000 + 309056.544 * f + 3638.893 * l * l + 73.077 * f * f - 157.984 * f * l * l + 59.788 * f ** 3 + .433 * l - 6.439 * f * f * l * l - .032 * f * l + .092 * l ** 4 - .054 * f * l ** 4]; };
const flat = (lon, lat) => { const k = Math.PI / 180 * 6371008.8, c = Math.cos(lat * Math.PI / 180); return (a, b) => [(b - lon) * k * c, (a - lat) * k]; }, dutch = (x, y) => (a, b) => { const p = rd(a, b); return [p[0] - x, p[1] - y]; };
export const TO = { amsterdam: dutch(121600, 486900), rotterdam: dutch(92500, 436900), 'new-york': flat(-73.975, 40.775), paris: flat(2.3385, 48.859) };
/** First look at each city: point, distance, turn and tilt. */
export const VIEW = { amsterdam: [150, 250, 2500, .25, .72], rotterdam: [150, 0, 2700, -.35, .66], 'new-york': [-2050, -5600, 4300, .52, .56], paris: [100, 100, 3100, .3, .72] };
