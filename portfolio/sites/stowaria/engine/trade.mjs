// What the numbers say: price at the border, dependence, change, families of the way a product goes.
export const KIND = { crop: 'coffee tea cocoa banana orange apple avocado grape almond tomato rice wheat pepper cotton flower', animal: 'honey beef chicken cheese', fish: 'salmon shrimp', wear: 'tshirt jeans sneakers coat', tech: 'phone laptop tv headphones chip battery solar bulb fridge washer car ev bike tyre piano watch medicine', mine: 'oil diamond' };
const OF = Object.fromEntries(Object.entries(KIND).flatMap(([k, l]) => l.split(' ').map((g) => [g, k]))); export const kind = (g) => OF[g] || 'make';
/** Dollars per kilogram from millions of dollars and tonnes. Too light a volume gives no price. */
export const price = (v, q) => (v > 0 && q > 0.5 ? v * 1000 / q : null);
/** The share of the three largest sellers and its level. */
export const depend = (ex) => { const s = ex.slice(0, 3).reduce((a, x) => a + x[1], 0); return { s, l: s >= 65 ? 'hi' : s >= 40 ? 'mid' : 'low' }; };
/** How shares moved between two years, in percentage points, the largest first. */
export const shift = (was, now, n = 5) => { if (!was || !now) return []; const a = Object.fromEntries(was), b = Object.fromEntries(now); return [...new Set([...now.map((x) => x[0]), ...was.map((x) => x[0])])].filter((c) => a[c] !== undefined && b[c] !== undefined).map((c) => [c, Math.round((b[c] - a[c]) * 10) / 10]).filter((x) => Math.abs(x[1]) >= .5).sort((x, y) => Math.abs(y[1]) - Math.abs(x[1])).slice(0, n); };
/** Two lines of a chart as path data; missing years break the line. */
export function lines(years, rows, W = 640, H = 260, P = [18, 16, 30, 16]) { const [t, r, b, l] = P, x = (i) => l + (W - l - r) * i / Math.max(1, years.length - 1); return rows.map((v) => { const m = Math.max(...v.filter((n) => n !== null)), y = (n) => H - b - (H - t - b) * (m ? n / m : 0); let d = '', on = false; const dots = []; v.forEach((n, i) => { if (n === null || n === undefined) { on = false; return; } d += `${on ? 'L' : 'M'}${x(i).toFixed(1)} ${y(n).toFixed(1)}`; on = true; dots.push([x(i), y(n), n, i]); }); return { d, dots, max: m }; }); }
