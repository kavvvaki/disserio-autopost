/** Ages of buildings: five groups with the first year of each. */
export const ERAS = [0, 1800, 1900, 1945, 1990], NOW = 2026;
export const CITIES = ['amsterdam', 'rotterdam', 'new-york', 'paris'];
export const START = { amsterdam: 1590, rotterdam: 1850, 'new-york': 1790, paris: 1590 };
export const THEMES = {
  brick: { ground: '#e5472d', line: '#d63c23', old: '#c43a22', ink: '#240a16', eras: ['#240a16', '#74123a', '#ffb06b', '#ffe6bd', '#e4fbff'], hot: '#f1ff2e' },
  night: { ground: '#0d1026', line: '#151a38', old: '#1c2148', ink: '#fff3d6', eras: ['#ff3d6e', '#ff8a3d', '#ffd84d', '#4fe3c1', '#5b8cff'], hot: '#ffffff' },
  paper: { ground: '#f4ecdd', line: '#eadfca', old: '#ddd0b8', ink: '#1d1a17', eras: ['#1d1a17', '#a62b1f', '#e98b2a', '#4f8f86', '#8fb8d8'], hot: '#ff2f7d' },
  harbour: { ground: '#0a4a5c', line: '#0c5469', old: '#0f5d73', ink: '#fdf3e1', eras: ['#062430', '#ff6f59', '#ffc15e', '#fdf3e1', '#7ee0d0'], hot: '#ff4fa3' },
};
export const era = (y) => { let i = ERAS.length - 1; while (y < ERAS[i]) i--; return i; };
/** Columns of the time line: buildings with an exact year, ten years each; everything older stands in the first one. */
export const columns = (dec, from) => { const a = Math.floor(from / 10) * 10, o = []; for (let d = a; d <= NOW; d += 10) o.push([d, dec[d] || 0]); for (const d in dec) if (+d < a) o[0][1] += dec[d]; return o; };
export const total = (dec) => Object.values(dec).reduce((a, b) => a + b, 0);
export const share = (dec, a, b) => { let s = 0; for (const d in dec) if (+d >= a && +d < b) s += dec[d]; return s / total(dec) * 100; };
/** How many buildings of a sorted list stand by the end of a year; unknown years (0) are left out. */
export const until = (year, y) => { let a = 0, b = year.length, u = 0, w = year.length; while (u < w) { const m = (u + w) >> 1; if (year[m] === 0) u = m + 1; else w = m; } while (a < b) { const m = (a + b) >> 1; if (year[m] <= y) a = m + 1; else b = m; } return Math.max(0, a - u); };
export const decades = (dec) => Object.keys(dec).map(Number).filter((d) => d >= 1600 && dec[d] >= 60).sort((a, b) => a - b);
/** Colours of the 3D stages of the site (quiz, decades): the same patina and brick as the atlas, by day and by night. */
export const STAGE = {
  light: { ground: '#a9cfc5', line: '#98c1b6', old: '#7f9c94', ink: '#15302f', eras: ['#6f1d2b', '#cf4526', '#eba23c', '#357f8d', '#2f4a9c'], hot: '#ffe14a' },
  dark: { ground: '#0f2422', line: '#16302d', old: '#35524d', ink: '#e3f1ea', eras: ['#b8465a', '#f0643c', '#ffc05c', '#5fc3cf', '#7f9bff'], hot: '#fff27a' },
};
